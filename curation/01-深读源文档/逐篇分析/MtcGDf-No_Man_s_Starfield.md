# No Man's Starfield

```yaml
id: MtcGDf
name: No Man's Starfield
author: marian42
source_url: https://www.shadertoy.com/view/MtcGDf
local_folder: assets/love-top-1000/000144-MtcGDf-No_Man_s_Starfield
thumbnail: assets/love-top-1000/000144-MtcGDf-No_Man_s_Starfield/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mit_component
```

## 简介

No Man's Starfield 是一个程序化星图飞行 shader。它先生成可平铺噪声纹理，再沿视线遍历 3D chunk grid，用噪声和 hash 决定每个 chunk 是否含星星或黑洞，并以解析方式绘制星核、辉光、黑洞扭曲和星云背景。知识库中适合作为“体素格遍历式星场”“No Man's Sky 风格银河地图”“procedural nebula/star distribution”的参考。

## 视觉理解

本地缩略图是 No Man's Sky 风格的星图飞行：深蓝背景、稀疏星云噪声和大量按网格/星团分布的亮星点，其中部分星点带十字/蝶形辉光，也有概率黑洞扰动。它应归入 procedural starfield、chunk traversal、galactic map、nebula background，而不是云、火焰或抽象纹理。

原始标签包括：noise, perlin, star, space, galaxy, stars, nebula, starfield。

原始描述线索：Flight through a starfield inspired by the galactic map in No Man's Sky。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定深度层程序场累积
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    当前时间：标量，单位=秒
    Buffer A 上一帧：采样器，R/B=平铺噪声，G=初始化时的屏幕宽度，A=1
输出
    Buffer A 当前帧：RGBA 缓存，首次或宽度变化时重建，否则逐像素复制上一帧
    最终颜色：RGBA，前景星体/黑洞与远景星云的合成结果
核心数据
    噪声缓存：状态，Buffer A 读取上一帧并写当前帧，Image 同帧读取其 R 通道
    全局飞行位置：三维位置，chunk 世界空间，随时间沿近似 +Z 方向移动
    chunk：三维整数单元标识；局部位置位于理论范围 0..1
    观察射线：单位方向，chunk 世界空间；遇黑洞时可在循环内改变
    前景累计：RGBA，当前像素按从近到远顺序积累星晕、星核或黑核
Pass/模块依赖
    Buffer A 当前帧读取 Buffer A 上一帧；只有缓存标记失效时重新计算六频噪声
    Image 当前帧读取 Buffer A 当前帧；不写回星场状态，也不读取 Image 上一帧

函数 f更新平铺噪声缓存(当前像素：二维位置<像素空间>, 历史缓存：采样器<上一帧>) -> RGBA缓存值:
    历史值 = 采样历史缓存(当前像素 / 屏幕尺寸)
    [1] 如果 历史值.g == 屏幕尺寸.x: 返回 历史值
    噪声值 = f叠加六频可平铺Simplex噪声(当前像素 / 屏幕尺寸)
    返回 (噪声值, 屏幕尺寸.x, 噪声值, 1)

函数 f遍历稀疏星场(当前像素：二维位置<像素空间>, 噪声缓存：采样器<当前帧>) -> RGBA颜色:
    飞行方向 = normalize((0.01,0,1)); 观察射线 = f由像素与视场角建立射线(当前像素, 飞行方向)
    全局飞行位置 = (π,π,0) + (当前时间 + 1000) * 8 * 飞行方向
    chunk, 局部位置 = f拆分整数单元与单元内位置(全局飞行位置)
    起始chunk = chunk; 起始局部位置 = 局部位置; 前景累计 = (0,0,0,0)
    初始方向符号 = sign(观察射线); 初始边界选择 = 0.5 + 0.5 * 初始方向符号
    [2] 对遍历号从 0 到 199:
        到三轴边界距离 = (初始边界选择 - 初始方向符号 * 局部位置) / abs(观察射线)
        沿观察射线推进最小边界距离，并按初始方向符号跨入相邻 chunk
        [3] 星存在 = 用噪声缓存 R 通道对该 chunk 最多做 2 次星团密度查询
        如果 星存在:
            星心 = f由chunk分量互除哈希生成单元内星心(chunk)
            计算观察射线到星心的最近向量、星心距离和相对起点距离
            如果 进入星核: 前景累计 = f在前景后方合成星体表面色并结束循环
            否则如果 进入星晕: 前景累计 = f在前景后方合成角向辉光并继续
        否则如果 f哈希判定chunk含黑洞(chunk):
            计算观察射线到单元中心黑洞的最近距离
            如果 距离 < 0.1: 前景累计 = f合成黑色核心并结束循环
            否则如果 距离 < 0.5: 观察射线 = f按反距离项弯向黑洞(观察射线)
        [4] 如果 length(chunk - 起始chunk) > 60: 结束循环
    [5] 如果 前景累计.a < 1: 在当前观察射线穿过的 5 个固定间隔 Z 平面采样噪声缓存，并把星云合成到前景后方
    返回 前景累计

顶层流程
    Buffer A 当前帧像素 = f更新平铺噪声缓存(当前像素, Buffer A 上一帧)
    最终颜色 = f遍历稀疏星场(当前像素, Buffer A 当前帧)
```

### 逻辑梳理

一句话心智模型：先把确定性噪声缓存一帧生成后长期复用，再用 3D 单元遍历寻找稀疏星体和黑洞，最后把五层星云放到尚未遮满的前景后方。

1. **建立可复用噪声缓存。** Buffer A 读取自身上一帧的同像素；G 通道等于当前屏幕宽度时直接复制，否则叠加六频可平铺 Simplex 噪声并写入 R/B。该状态随后由同帧 Image 消费，它是初始化缓存而不是时间平均。
2. **明确缓存失效边界。** 标记只保存并比较屏幕宽度，所以首次运行或宽度改变会重建，单独改变高度不会。噪声 UV 又依赖完整分辨率，因此“高度变化但宽度相同”会保留按旧高度生成的缓存，这是源码真实的失效缺口。
3. **把飞行位置拆成规则单元。** Image 沿近似 `+Z` 方向每秒移动 8 个单位，像素产生观察射线，全局位置再拆成整数 chunk 和单元内局部坐标。它们构成 3D DDA 式遍历的起点，供每轮边界推进使用。
4. **逐格推进并查询星团。** 每轮先选择最早到达的 x/y/z 单元面，再跨入相邻 chunk，最多执行 200 轮。当前 chunk 用 Buffer A 红通道至多采样两次判定星团；若存在星体，就用 chunk 哈希定位星心并区分星晕、星核与未命中。
5. **在核心命中或距离预算处停止。** 星核和黑洞核心会写入前景并立即结束，chunk 相对起点长度超过 `60` 也结束。`currentDistance > DRAW_DISTANCE && false` 永远关闭，所以单个星心的实际距离不触发退出；耗尽 200 格是最后一个停止条件。
6. **记录星心生成的未定义输入。** `getStarPosition()` 通过 `chunk.x/chunk.y` 等分量互除构造哈希，任一除数为零时会产生无穷或 NaN，星心位置和后续距离因此未定义。源码没有保护，这不是可理想化为普通随机哈希的实现。
7. **让黑洞近似弯折后续射线。** 没有星体的 chunk 才测试黑洞；核心外 `0.5` 范围内按反距离项修改观察方向。修改后初始 `directionSign` 与 `directionBound` 没有重算，若方向分量换号，后续 DDA 边界选择会和新射线失配。
8. **用剩余透明度补五层星云。** 前景 alpha 未满时，当前观察方向穿过 5 个间隔为 10 的 Z 平面，每层从同一缓存取密度、按深度换色并消耗 `spaceLeft`。`rayDirection.z` 进入除法，恰为零时也没有保护；正常情况下该阶段把星云放到已累计星体之后并完成 RGBA。

### 关键算法

**1. Buffer A 用宽度标记缓存六频平铺噪声。** 初始化时固定 6 个 octave，频率从 8 开始逐次翻倍、振幅按 `2^-octave`衰减；每次 `tilingNoise()`为补 X/Y 接缝调用 4 次 3D simplex，因此每个重建 texel 共 24 次 `snoise()`。对应公共逻辑[多频信号叠加](../公共逻辑/多频信号叠加.md)。缓存命中后只做一次上一帧纹理复制，边界是高度变化和噪声实现变化都不会触发失效。

**2. 单位网格遍历按下一格面精确推进。** `move()`计算三个轴到边界的参数距离并取最小值，`moveInsideBox()`按 X、Y、Z 优先级把局部坐标折回 `[0,1]`并更新整数 chunk。输入为当前位置、射线和预计算方向边界，输出为下一个被访问格；固定上限 200，另以 chunk 位移长度 60 截止。它不是固定步长密度 raymarch，空格不会被重复细分采样。

**3. chunk 坐标同时决定存在性与对象参数。** `hasStar()`最多取 2 次平铺噪声且都需大于 0.775，形成聚簇分布；若无星，`hasBlackHole()`用哈希与 0.9995 阈值插入稀有事件。星位置和颜色种子也只依赖 chunk，所以飞行时同一格稳定。`getStarPosition()`含 chunk 分量互除，当前轨迹远离零坐标，但把模板迁移到过原点场景时要防除零。

**4. 星体与黑洞由解析最近距离绘制。** `getStarToRayVector()`投影星心到当前射线，返回垂向最近向量；距离小于 `0.6×0.14`进入星核并停止，小于 0.6 则按角度生成十字/蝶形 alpha 辉光后继续遍历。近于 20 单位的核心最多额外采样一次噪声调色，远处直接白色。黑洞核心只做黑 alpha，外围只改射线方向，不计算吸积盘、视界或相对论频移。

**5. 星云是五个固定平面上的程序场合成。** 对应公共逻辑[固定深度层程序场累积](../公共逻辑/固定深度层程序场累积.md)。循环 `i=0..4`固定执行 5 次 Buffer A 采样，首尾层按当前 Z 小数位置淡入淡出，中间层全权重；`spaceLeft`按 `value*2`递减，提供经验遮挡但不是步长相关 Beer-Lambert 透射。`rayDirection.z`作为平面求交分母，当前前向相机保证远离零，侧视复用时需保护。

### 难点效果怎样形成

- **星团分布层：** 六频平铺噪声经过两次阈值查询，把均匀随机格变成有空洞、有聚集的银河地图式星群。
- **空间运动层：** chunk DDA让星体在真实三维格中稳定出现并产生视差，时间只移动相机，不重新抽取对象。
- **星体层：** 核心用近似球面位置调色，外圈按射线最近距离和角度函数生成尖锐辉光；近处有暖色变化，远处渐白。
- **特殊事件层：** 极低概率黑洞格吸黑中心并弯折后续射线，使远处星和星云发生局部扭曲。
- **背景层：** 五个随 Z 推进的彩色噪声平面填充空隙，剩余透明度保证星体处于星云之前。
- **删层验证：** 删除 `getNebulaColor()`并以黑色背景替代，chunk 星体、辉光和黑洞事件仍正常，但大尺度蓝色云带消失；保留星云而让 `hasStar()`恒为 false，则飞行背景和偶发黑洞仍在，密集星点与十字辉光全部消失，证明对象遍历与固定层背景是两套独立系统。

## 其他信息

### 可复用技巧

- 大规模星场不必真实生成数组；用 chunk 坐标 + hash/noise 即可按需决定是否存在星点。
- Ray 在 unit grid 中逐格前进，比固定步长采样更适合稀疏星场。
- 星点可以解析绘制：ray 到星心距离决定核心/辉光，避免真实 sphere raymarch。
- 可平铺噪声 atlas 既能控制星团密度，也能生成星云层。
- 黑洞可以作为少量特殊 chunk，直接修改 rayDirection 来制造引力透镜感。

### 局限

- 星体是解析 billboard/glow 表达，不是真正的 3D 天体材质。
- chunk traversal 上限 200 次，DRAW_DISTANCE 和阈值直接影响性能与星密度。
- Buffer A 的 simplex noise 是 MIT 组件；整体 shader 复用时仍应保留来源说明并核对作者许可。

+### 历史教学拆解建议

- 录制飞行过程，确认星团密度、黑洞扭曲和星云背景在运动中稳定。
- 画出 ray chunk traversal 的流程，作为稀疏程序星场教程。
- 如果后续做星图生成，应把 `hasStar` 阈值、cluster scale 和 draw distance 暴露为可调参数。

### 历史学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：体素、网格遍历与离散空间、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

No Man's Starfield 是一个程序化星图飞行 shader。它先生成可平铺噪声纹理，再沿视线遍历 3D chunk grid，用噪声和 hash 决定每个 chunk 是否含星星或黑洞，并以解析方式绘制星核、辉光、黑洞扭曲和星云背景。知识库中适合作为“体素格遍历式星场”“No Man's Sky 风格银河地图”“procedural nebula/star distribution”的参考。

学习要点：
- 大规模星场不必真实生成数组；用 chunk 坐标 + hash/noise 即可按需决定是否存在星点。
- Ray 在 unit grid 中逐格前进，比固定步长采样更适合稀疏星场。
- 星点可以解析绘制：ray 到星心距离决定核心/辉光，避免真实 sphere raymarch。
- 可平铺噪声 atlas 既能控制星团密度，也能生成星云层。
- 黑洞只是稀有特殊 chunk，对 rayDirection 做视觉扰动；这类“特殊对象概率插入”适合扩展星场事件。
- Buffer A 的可平铺 noise atlas 是星团密度和星云连续性的基础，不只是背景装饰。

练习方向：
- 第一阶段先实现 3D unit chunk traversal。把射线经过的格子编号、进入面、离开距离、深度顺序和 traversal 次数用颜色显示；先理解稀疏星场是逐格访问。
- 第二阶段用 chunk hash 生成稳定星点。根据 chunk 坐标决定是否有星、星心位置、颜色和亮度，确认相机移动时同一格星点不会闪烁或重抽。
- 第三阶段解析绘制星核和 glow。用 ray 到星心的最近距离画核心、十字/蝶形辉光和色散边，不做真实球体 raymarch；分别调核心半径、glow 半径和亮度曲线。
- 第四阶段生成可平铺 noise atlas。Buffer A 生成 tileable noise，用它控制星团密度和星云层；比较均匀随机、星团分布和过强重复痕迹。
- 第五阶段插入特殊对象。给少量 chunk 标记黑洞，只做 ray direction 扰动、吸黑核心和局部背景扭曲；和物理黑洞的透镜、吸积盘、遮挡差距分开说明。
- 第六阶段做飞行稳定性测试。暴露 `hasStar` 阈值、cluster scale、draw distance、最大 traversal 次数、相机速度，录制飞行过程检查星场密度、黑洞事件和星云背景稳定性。
- 第七阶段做稀疏对象模板迁移。把星点换成太空尘、信标、矿点或航道标记，保留 chunk traversal + hash existence + analytic draw 的结构。
- 最后把它作为稀疏空间对象按需生成案例：大规模数组不需要真实存储，chunk 坐标和 hash/noise 就能稳定生成星场。

### 历史学习拆解与前端展示补充

- 推荐学习定位：这是稀疏空间对象按需生成样本，适合放在 hash、3D grid traversal 和星云背景之后学习。
- 前端分层建议：显示 Buffer A 可平铺噪声、chunk traversal 路径、hasStar/hasBlackHole 判定、星核/glow 解析绘制、黑洞扰动和星云背景。
- 核心对照：固定步长体积采样、真实星体数组、chunk hash 按需生成三种方式应对比，说明本例为什么适合大范围星图。
- 参数面板建议：星密度阈值、cluster scale、draw distance、最大 traversal 次数、glow 半径和黑洞概率都应可调。
- 前端展示建议：做成“No Man's Starfield 稀疏生成页”，预览旁显示当前 ray 穿过的 chunk 列表和命中对象类型。

+### 二次复查记录

这条适合放入“稀疏空间按需生成”的学习节点。它没有预先生成星星数组，而是把宇宙拆成 unit chunk grid，视线在网格中逐格前进。`hasStar(chunk)` 和 `hasBlackHole(chunk)` 用 chunk 坐标、hash 和 Buffer A 里的平铺噪声决定当前格是否有对象；`getStarPosition` 再在格内给星点一个确定位置。这样星场可以无限延展，但每一帧只检查射线穿过的有限 chunk。

Buffer A 负责一个可平铺 noise atlas，既能控制星团密度，也能给星云背景提供连续层次。Image pass 的关键不是 raymarch SDF，而是 voxel traversal：`move` 找下一个格边界，`moveInsideBox` 更新 chunk 坐标，最多遍历 200 个格。星体本身是解析 billboard/glow：通过 ray 到星心的最近距离决定星核和十字/蝶形辉光；黑洞则是少量特殊 chunk，对 rayDirection 做扰动或吸黑核心。

它的教学亮点是“稀疏对象场景不用每步采样密度场”。如果要做银河地图、航行星场、粒子云、太空背景，这种 chunk + hash/noise 的按需生成比维护大数组更适合 shader。边界是星星不是真实 3D 天体，黑洞是视觉扭曲近似，密度和性能受 traversal 上限、阈值和噪声尺度强烈控制。Buffer A 的 simplex noise 组件有 MIT 来源，复用要保留来源说明。

### 质量审计记录

审计结论：这是稀疏星场的 chunk traversal 与按需生成案例，Buffer A 含 MIT simplex noise 组件。它应放在“稀疏空间对象如何按需生成”的学习节点，而不是普通星空背景图案。

教学拆解应以 3D unit chunk grid 为主：Buffer A 生成可平铺 noise atlas；Image 中视线通过 `move/moveInsideBox` 逐格穿越，`hasStar/hasBlackHole` 由 chunk 坐标、hash 和噪声决定对象是否存在，`getStarPosition` 给出确定星点位置，ray 到星心最近距离决定星核和辉光。黑洞只是特殊 chunk，对 rayDirection 做视觉扰动。

质量边界：星体是解析 billboard/glow，不是真实 3D 天体；黑洞和星云都是视觉近似，密度与性能受 traversal 上限和阈值控制。手册中应把它作为银河地图、航行星场、稀疏对象场景的程序生成模板。
