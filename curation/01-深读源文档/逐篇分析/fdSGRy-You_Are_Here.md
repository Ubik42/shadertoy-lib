# You Are Here

```yaml
id: fdSGRy
name: You Are Here
author: tdhooper
source_url: https://www.shadertoy.com/view/fdSGRy
local_folder: assets/love-top-1000/000127-fdSGRy-You_Are_Here
thumbnail: assets/love-top-1000/000127-fdSGRy-You_Are_Here/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

You Are Here 是一个程序化沙发静物场景，用 SDF 搭出橙色沙发和木平台，再用风格化云背景和多 bounce 累积渲染得到 4k executable graphics 的成片质感。知识库中它适合作为“复杂 SDF 家具建模”“程序布料皱褶”“小型 path traced still life”的参考，而不是简单云或抽象纹理条目。

## 视觉理解

本地缩略图是一个云中漂浮木平台上的橙色双人沙发，背景是浅蓝天空和风格化旋涡云。它不是普通云天空或抽象纹理，而是 4k executable graphics 风格的完整程序场景：精细 SDF 沙发、木地板、云背景和多帧路径追踪收敛共同构成画面。

原始标签包括：revision2021。

原始描述线索说明它是 Revision 2021 4k Executable Graphics entry 的 polished 版本。源码注释还解释了沙发皱褶、木纹和云的构造方式：边缘皱褶来自圆角/平滑并集半径调制，布料纹理由高频 sine warp 产生，木纹是同心圆加 sine 扭曲，云由六边形排列中的空间旋涡叠加而成。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    帧号：标量，当前帧索引
    鼠标状态：状态，按下位置控制相机并暂停历史追加
    上一帧 Buffer A：采样器，RGBA=(历帧线性 RGB 辐亮度样本和, 样本数)
    当前帧 Buffer A：采样器，供 Image 同帧读取

输出
    Buffer A 输出：RGBA 状态，RGB=辐亮度样本和，A=累计样本数
    最终颜色：RGBA 显示空间，A 固定为 1

核心数据
    模型记录：记录，含近似带符号距离<世界单位>、局部坐标<模型空间>、线性 RGB 反照率与材质编号
    命中记录：记录，含模型记录与三维位置<世界空间>；源码首次查询前使用未初始化的行进距离
    材质记录：记录，含线性 RGB 反照率、镜面分支概率<0..1>与粗糙度<0..1>
    路径吞吐：线性 RGB 权重，只连乘反照率；不除以漫反射/镜面分支概率或方向 PDF
    反馈累计：状态，Buffer A 在鼠标未按下时读取上一帧并追加当前 `(RGB,1)`

Pass/模块依赖
    Buffer A 不读取外部纹理，只读取上一帧 Buffer A 并程序化生成几何、材质、环境与路径样本
    Image 读取当前帧 Buffer A，以 A 通道归一化后完成调色

引用 公共逻辑::距离场几何与材质载荷同步合并
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f查询沙发场景(世界点: 三维位置<世界空间>) -> 模型记录:
    沙发记录 = f沙发距离局部坐标颜色与编号(世界点)
    平台记录 = f木平台距离局部坐标颜色与编号(世界点)
    脚部记录 = f黑色脚距离局部坐标颜色与编号(世界点)
    [1] 返回 f按最小距离同步选择完整模型记录(沙发记录, 平台记录, 脚部记录)

函数 f步进沙发场景(
    起点: 三维位置<世界空间>,
    方向: 单位方向<世界空间>,
    最大距离: 标量<世界单位>,
    保守系数: 权重<0..1>
) -> 命中记录:
    声明 行进距离但不初始化；另一个未使用变量被初始化为 0
    最多循环200次:
        查询点 = 起点 + 行进距离 * 方向
        模型记录 = f查询沙发场景(查询点)
        行进距离 += 模型记录.距离 * 保守系数
        [2] 如果 abs(模型记录.距离) / 行进距离 < 0.0002: 结束循环并保留当前记录
        如果 行进距离 > 最大距离: 设置 模型编号=0 并结束循环
    如果 200 次预算耗尽: 返回未验证的最后模型记录；否则返回当前记录与本轮查询点

函数 f采样六反弹沙发路径(初始射线, 随机状态) -> RGBA 路径样本:
    路径射线 = 初始射线；命中 = f步进沙发场景(路径射线, 最大距离=1, 保守系数=0.9)
    路径吞吐 = (1,1,1)；路径辐亮度 = (0,0,0)
    [3] 对 最多6次反弹:
        如果 命中.模型编号 == 0: 路径辐亮度 += 路径吞吐 * f生成程序卷云环境(路径射线.方向)；结束循环
        法线 = f用四面体四次场查询估计法线(命中.位置, 偏移=0.0001)
        材质 = f由模型记录生成布料木纹或黑脚材质(命中.模型记录, 法线)
        选择镜面 = f随机数(随机状态) < 材质.镜面概率
        路径吞吐 *= 材质.反照率
        漫反射方向 = f余弦半球采样(法线, 随机状态)
        如果 不是镜面:
            [4] 太阳样本方向 = f在太阳方向窄锥内采样(范围=0.005, 随机状态)
            如果 dot(法线, 太阳样本方向) > 0:
                阴影起点 = 命中.位置 + 法线 * 0.0002 / abs(dot(太阳样本方向, 法线))
                阴影命中 = f步进沙发场景(阴影起点, 太阳样本方向, 最大距离=1, 保守系数=1)
                如果 阴影命中.模型编号 == 0: 路径辐亮度 += 路径吞吐 * 暖色太阳辐亮度 * dot(法线, 太阳样本方向)
            新方向 = 漫反射方向
        否则:
            新方向 = normalize(mix(reflect(旧方向, 法线), 漫反射方向, 材质.粗糙度^2))
        新起点 = 命中.位置 + 法线 * 0.0002 / abs(dot(新方向, 法线))
        命中 = f步进沙发场景(新起点, 新方向, 最大距离=1, 保守系数=1)
    返回 (路径辐亮度, 1)

顶层流程
    Buffer A:
        随机状态 = f哈希(当前像素 + 帧号 * sqrt(3))
        相机位置 = 固定位置；如果 鼠标横坐标 > 0: 按鼠标位置旋转相机位置
        初始射线 = f由抖动屏幕坐标与相机基生成世界射线(当前像素, 屏幕尺寸, 相机位置)
        当前样本 = f采样六反弹沙发路径(初始射线, 随机状态)
        [5] 如果 帧号 > 0 且 鼠标未按下: 当前样本 += 读取上一帧 Buffer A 当前像素
        Buffer A 输出 = 当前样本
    Image:
        当前累计 = 读取当前帧 Buffer A 当前像素
        线性均值 = 当前累计.rgb / 当前累计.a
        调色 = f应用LiftGainOffset与1.25次幂(线性均值)
        调色 = pow(调色, 1/2.2)
        [6] 最终颜色 = (f应用ACES近似(调色), 1)
```

### 逻辑梳理

一句话心智模型：程序距离场先把高细节沙发、木台和脚合成带材质的模型记录，每帧再走一条最多六反弹的带偏路径，并把静止镜头的 RGB 样本和与计数逐帧累加。

1. **建立无外部资源的反馈管线。** Buffer A 只消费程序几何、当前帧输入和上一帧自身，输出 `(RGB 样本和, 样本数)`；Image 同帧读取该状态。鼠标按下时相机由当前位置控制且历史不追加，松开后固定视角才继续积累，避免把正在交互的旧镜头直接混入新镜头。
2. **让距离与材质载荷一起流动。** `fSofa` 用镜像、圆角盒、半胶囊、平滑布尔和高频正弦生成扶手、底座、坐垫、缝线与压痕，并同步保留局部坐标和布料色；`map` 再与木平台和黑脚比较距离。完整 `Model` 记录进入步进，保证最近几何的材质编号与着色坐标不会错配。
3. **以未定义初值启动步进。** `march` 每次最多查询 200 次，以 `abs(d)/rayLength < 0.0002` 判定足够接近，并在累计距离超过 1 时把编号置 0；预算耗尽则直接返回最后记录。关键缺陷是 `float rayLength, dist=0.` 只初始化了未使用的 `dist`，首次查询点已经读取未初始化的 `rayLength`，后续位置、除法停止条件乃至整幅画面都依赖驱动碰巧提供的值。
4. **由命中记录恢复材质与法线。** 每次有效命中用四面体四次场查询求世界法线，布料和黑脚直接使用模型反照率，木台再从局部坐标生成板缝、木纹、镜面概率 0.8 与随纹理变化的粗糙度。该材质更新路径吞吐，并给下一步的漫反射或镜面分支提供概率参数。
5. **在漫反射分支显式采一次太阳。** 漫反射命中会从太阳方向的 `0.005` 窄锥取一个样本，再以同一个最多 200 步的 marcher 测遮挡；无遮挡时把暖色太阳、余弦和当前吞吐加入辐亮度。镜面分支不采直接光，只混合理想反射与余弦方向；两分支都没有除以选择概率或方向 PDF，因此高镜面木材的能量是视觉近似而非无偏估计。
6. **让环境或固定预算终止路径。** 新射线以法线偏移后继续，最多六次反弹且没有俄罗斯轮盘赌；一旦 marcher 返回编号 0，就用程序化 hex/swirl 卷云环境乘吞吐并结束。六次都命中则只保留此前太阳贡献，路径不会补环境尾项。
7. **累计并显示运行平均。** 每帧样本的 alpha 固定为 1，Buffer A 在首帧或鼠标按下时只写当前样本，其余帧加上上一帧 RGBA。Image 用 alpha 得到均值，依次执行 lift/gain、1.25 次幂、显示 gamma 和 ACES；因此降噪来自静态逐帧平均，但 marcher 的未定义初值仍是无法由累计修复的源码风险。

### 关键算法

**1. 完整 `Model` 记录随距离同步选择。** 复用[距离场几何与材质载荷同步合并](../公共逻辑/距离场几何与材质载荷同步合并.md)。`Model` 同时携带距离 `d`、局部 `uvw`、albedo 和 id；`map` 比较沙发、平台、脚的 `d` 后替换整个结构。命中后 `shadeModel` 用获胜 `uvw/id` 生成木板格、木纹和粗糙度，沙发则直接沿用 `fSofa` 在几何阶段算出的褶皱 fade。若只保留最近距离，木板局部坐标会落到沙发布料上。

**2. 200 步 understep marcher 及未初始化风险。** 设计意图是从 `rayLength=0` 开始，每轮以 `model.d*understep` 推进，在 `abs(d)/rayLength<0.0002` 时命中、超过 `maxDist=1` 时把 id 置 0。首射线用 0.9 保守步长，反弹和阴影用 1.0；若 200 步耗尽却未越过最大距离，函数直接返回最后一个 `Model`，不会显式标成 miss。然而源码并未给 `rayLength` 赋初值，`rayPosition=origin+direction*rayLength` 首轮即读取未定义值；`dist` 被初始化却从未使用。可靠移植必须把声明改为 `float rayLength=0.;`，否则停止条件、命中点和所有路径成本都不具可移植性。

**3. 固定 6 bounce 的吞吐路径。** 复用[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)。初始路径先 march 一次；每个有效 bounce 固定用 4 次 `map` 求法线，`accum*=albedo` 更新吞吐，再按 `hash12(seed)<specular` 选择粗糙反射或余弦方向，并在末尾再 march。最坏是 7 条路径 marcher、共 1400 次 `map`，另有 6×4=24 次法线查询；没有能量阈值或 Russian roulette，只有未命中环境或 6 次预算停止。吞吐只乘 albedo，粗糙镜面用方向插值且没有显式 PDF 配对，属于风格化估计而非严格无偏积分。

**4. 漫反射分支的一样本直接光。** 每个漫反射 bounce 用 `getConeSample(lightDir,0.005,seed)` 采太阳小锥；若 `dot(n,lightSampleDir)>0`，从按夹角缩放的法线偏移点再 march 最多 200 步。无遮挡才累加 `accum*(8.1,6,4.2)/10*diffuse`。若 6 次 bounce 全为漫反射，最多再加 1200 次 `map`，于是单帧单像素上界约为 `13*200+24=2624` 次场查询；实际通常因未命中和镜面选择提前减少。

**5. RGBA 运行和与重置协议。** 复用[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)。`draw` 固定返回 alpha 1；Buffer A 在 `iFrame>0 && iMouse.z<=0` 时把上一帧 RGBA 相加，所以 alpha 正好是累计样本数。Image 的 `tex.rgb/tex.a` 是算术平均而非指数平均。按住鼠标时每帧只输出当前样本，释放后的第一帧开始在新相机上累积；首帧由 `iFrame==0` 自动重置。它没有重投影或深度验证，只适用于释放鼠标后的静态镜头；若 alpha 被后处理改写，平均颜色会整体偏亮或偏暗。

**6. 颜色管理只在显示 Pass。** Buffer A 保存线性路径和，不做曝光或 gamma；Image 先用 `uGain=1.8`、小幅 RGB lift 和 `uGamma=-0.25` 做调色，再 `pow(1/2.2)`，最后套简化 ACES 曲线。这样累计缓冲保持可加性。把 gamma 移到 Buffer A 每帧样本之前会让平均结果错误，因为非线性编码后的颜色不能直接求物理均值。

### 难点效果怎样形成

成片感来自建模、材质、环境与收敛四层配合：圆角半胶囊和布尔半径调制塑造沙发轮廓，局部高频扰动与 fade 让缝线/皱褶同时影响几何和颜色，木板程序材质给平台尺度，卷云环境与锥形太阳直接光则通过多次反弹统一软照明。逐帧随机抖动负责把单样本噪声收敛成稳定静物。

具体删层验证：关闭 Buffer A 的上一帧相加后，沙发、木纹、云和每条 6 bounce 路径仍会渲染，但每帧只剩一个高噪声 Monte Carlo 样本，Image 的 alpha 始终为 1，无法收敛。把 `MAX_BOUNCE` 替换为 1 会保留直接光与环境首命中，却失去沙发底部、坐垫缝隙和平台附近的间接染色。

## 其他信息

### 可复用技巧

- 对 SDF 圆角和平滑并集半径做细小调制，可以低成本生成布料边缘皱褶。
- 高密度 sine warp 作用在模型空间，可模拟沙发布料纹理；木纹则可用同心距离场再叠 sine 扭曲。
- 复杂静物可以用短路径追踪 + buffer 累积获得柔和光照，不必写完整离线渲染器。
- 直接光使用 cone sample，能让阴影和高光有轻微面积光质感。
- 把场景渲染和最终调色拆成 Buffer/Image，便于保存 raw accumulation 并统一做 ACES/gamma。

### 局限

- 画质依赖多帧累积，初始帧会有噪声。
- 几何参数高度手调，适合作为建模方法参考，不适合直接参数化复用。
- 沙发、木纹和云的实现都围绕固定构图优化，换相机角度时需要重新检查瑕疵。

### 当前代码阅读

代码结构为 self-feedback buffer + image，复杂度为 medium-high。`Buffer A` 做场景 SDF、路径追踪和逐帧累积；`Image` 对累积结果做曝光、gamma、ACES 和调色输出。

主要技术归类应收敛为：4k executable graphics、SDF furniture modeling、procedural sofa wrinkles、wood grain shader、stylized procedural clouds、Monte Carlo path tracing、multi-bounce accumulation、ACES color grading。

- GLSL 行数：735
- GLSL 字节数：20483
- 主要函数名：`Luma`, `aces`, `calcNormal`, `cloud`, `cloudDist`, `draw`, `env`, `erot`, `fBox`, `fBox2`, `fHalfCapsule`, `getConeSample`, `getSampleBiased`, `hash12`, `hash22`, `hash31`, `mainImage`, `ortho`, `pR`, `pReflect`, `rndunit`, `scatterclouds`, `skyTex`, `smax`, `smin`, `smoothbump`, `sum`, `swirl`, `unlerp`, `vmax`, `vmax2`, `vmin2`, `voronoi`, `warp`

- bufferReads: 2
- textureSamples: 0
- loops: 9
- noiseMentions: 2
- raymarchMentions: 4
- sdfMentions: 4
- lightingMentions: 6
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- `skyTex` 先通过多层 `swirl` 和六边形/Voronoi 布局扭曲云团，形成背景中装饰性的卷云。
- `fSofa` 是主几何：用 box、half capsule、smooth min/max、reflection 和大量 sine 调制构建扶手、坐垫、靠背、缝线、布料皱褶和颜色变化。
- `shadeModel` 根据 `model.id` 切换材质；木地板会按格子生成 floorboards，并用 hash 和同心/sine 扭曲制造木纹和粗糙度变化。
- `march` 对 `map` 做 SDF 步进，`calcNormal` 做四面体法线估计。
- `draw` 是路径追踪循环，最多 6 次 bounce；每次按材质 specular 概率选择漫反射或粗糙反射方向，并对太阳做 cone sample 直接光与遮挡测试。
- `mainImage` 在鼠标未按下时读取上一帧 buffer 累加，所以画面需要多帧收敛；最终 Image pass 用 sample count 归一化并做 color grading。

### 教学拆解建议

- 本地截图应记录 settle frame 数，避免把未收敛噪声当作布料纹理。
- 可单独整理 `fSofa` 的模块示意图：扶手、坐垫、缝线、布料调制、木平台。
- 如果做 AI 生成提示，应强调“程序化沙发静物 + 云中平台 + path traced accumulation”。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 5，定位：参考样本。

学习说明：

You Are Here 是一个程序化沙发静物场景，用 SDF 搭出橙色沙发和木平台，再用风格化云背景和多 bounce 累积渲染得到 4k executable graphics 的成片质感。知识库中它适合作为“复杂 SDF 家具建模”“程序布料皱褶”“小型 path traced still life”的参考，而不是简单云或抽象纹理条目。

学习要点：
- 这是固定构图程序静物，不是通用沙发模型库；沙发、木平台、云和路径追踪都围绕一张成片服务。
- `fSofa()` 把 half capsule、box、smooth min/max、镜像、seam 和 sine warp 组合成扶手、坐垫、靠背、缝线和布料皱褶。
- 沙发布纹来自模型空间高频 sine warp，木纹来自 floorboard 网格、hash 扰动、同心距离和 sine 扭曲。
- 背景云不是普通 fBM，而是 hex/Voronoi 布局加多层 `swirl()`，形成装饰性卷云。
- Buffer A 做短路径追踪和逐帧累积，Image 做 ACES/gamma 调色；画质依赖多帧收敛。

练习方向：
- 第一阶段先拼沙发大体块。用 box、half capsule、smooth min/max 做扶手、坐垫、靠背和靠垫，不加皱褶；用材质 ID 调试色确认每个模块命中稳定。
- 第二阶段拆 `fSofa()` 的布料细节。给坐垫加入 seam 距离、边缘圆角调制、局部 sine warp、压痕和缝线 mask，分别输出几何皱褶、颜色纹理和最终表面；比较几何皱褶与只用颜色画纹理的差别。
- 第三阶段做木平台材质。按 floorboard 网格分板，用 hash 改每块木纹相位、颜色和粗糙度，再用同心距离加 sine 扭曲生成木纹；把木地板和沙发布料分开调试。
- 第四阶段做风格化云背景。用 hex/Voronoi 点和多层 `swirl()` 生成卷云，和普通 fBM 云对比；记录装饰性云如何服务固定构图，而不是追求物理云体。
- 第五阶段组织固定构图。调相机、沙发、平台、云和空白区域，让画面像程序静物作品；保存构图网格和对象层开关，说明这是围绕一张成片设计。
- 第六阶段跑最小累积渲染。分别截图第 1、8、32、128 帧，记录噪声收敛、太阳 cone sample 阴影、软光和 ACES/gamma 调色变化。
- 第七阶段拆四张学习卡。沙发建模、木纹材质、卷云背景、累积渲染分别单独成卡，避免学习者把整幅固定构图当成通用家具模型库。
- 最后写清边界：它是固定构图程序静物，几何和材质围绕镜头手调，不能直接作为通用沙发模型或云系统。

### 学习拆解与前端展示补充

- 增加 fixed-composition asset cards。把沙发大体块、坐垫/扶手/靠背、seam 与皱褶、木平台、卷云背景、太阳 cone sample 和 Image 调色拆成独立学习卡。
- 做 fSofa construction debugger。逐步显示 box/half-capsule 基元、smooth min/max、左右镜像、坐垫 seam、边缘半径调制、sine warp 布纹和材质 fade。
- 建 wood-and-cloud material panels。分别输出 floorboard id、hash 扰动、同心木纹、sine warp、skyTex hex/Voronoi 点、swirl 层和普通 fBM 云对照。
- 做 accumulation-settle lab。对比 1/8/32/128 帧、raw Buffer A、direct light、indirect bounce、sun cone shadow、ACES/gamma 和最终成片噪声。
- 前端展示建议：提供 BufferA/Image pass split、sofa module toggles、cloth wrinkle/seam debug、wood grain map、swirl cloud layers、settle frame slider、fixed-camera composition note 和“程序静物成片非通用家具/云系统模型库”提示。

### 二次复查记录

这篇是“程序化静物场景”章节的好样本，重点不是单个算法，而是许多小型建模技巧如何拼成一个有叙事感的画面。云中平台、橙色沙发、木地板和 path traced 软光都围绕固定构图服务；它适合教读者从 SDF primitive 逐步搭出具体物件，而不是只停留在抽象球体、盒子和分形体。

`fSofa()` 是最值得拆解的部分。扶手从 half capsule 和 smooth min/max 开始，用 `abs(p.x)` 做左右镜像，再用三重 sine 调制边缘半径和表面 fade，制造布料皱褶。坐垫用 box/capsule 类距离场、反射平面和 seam 距离切出两块 cushion，再用局部坐标里的高频 sine warp 做布纹、坐压痕和边缘皱褶。这里的技巧不是“有一个沙发函数”这么简单，而是 SDF 布尔操作、局部坐标、材质 fade 参数一起工作。

`shadeModel()` 把建模结果转成材质。木平台按 floorboard 网格切分，用 hash 给每块板不同扰动，再用同心距离和 sine 扭曲模拟木纹；沙发材质则使用 `fSofa()` 返回的颜色和 fade，让几何皱褶和颜色变化对齐。天空部分 `skyTex()` / `scatterclouds()` 用 hex/Voronoi 布局和多层 `swirl()` 扭曲云团，形成风格化卷云，而不是普通 fBm 云雾。

渲染上，`draw()` 做短路径追踪和 buffer accumulation：每次命中后根据材质选择漫反射或粗糙反射，对太阳方向做 cone sample 并用 `march()` 检查遮挡，最后由 Image pass 做 ACES/gamma。手册中应把它作为“固定构图程序资产”的案例：它不追求可任意旋转的通用沙发模型，而是把镜头、材质和采样都调到一张成片上。学习者复刻时应先搭大体块，再加 seam/皱褶/木纹，最后才调 path tracing 和色彩。

### 质量审计记录

审计结论：这是 4k executable graphics 风格的程序静物场景，应放在 composition.large-scene-organization / fixed-composition procedural still life 节点。它不是普通云背景，也不是抽象 SDF，而是围绕固定镜头把沙发、木平台、云背景和 path traced soft light 调成一张完整成片。

教学拆解应以 `fSofa()` 为核心：扶手、坐垫、靠背、缝线和布纹由 box、half capsule、smooth min/max、镜像、局部坐标和 sine warp 叠出；木平台用 floorboard 网格、hash 扰动、同心距离和 sine 扭曲生成木纹；天空用 hex/Voronoi 布局和多层 swirl 形成卷云。渲染层 `draw()` 做短路径追踪、太阳 cone sample、buffer accumulation，Image pass 再 ACES/gamma 调色。

质量边界：画质依赖多帧收敛，几何和材质围绕固定构图手调，不能当通用家具模型库。手册中应把它拆成“沙发建模、木纹材质、云背景、累积渲染”四个学习卡。
