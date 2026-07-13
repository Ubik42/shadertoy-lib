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

### 二次复查记录

这篇是“程序化静物场景”章节的好样本，重点不是单个算法，而是许多小型建模技巧如何拼成一个有叙事感的画面。云中平台、橙色沙发、木地板和 path traced 软光都围绕固定构图服务；它适合教读者从 SDF primitive 逐步搭出具体物件，而不是只停留在抽象球体、盒子和分形体。

`fSofa()` 是最值得拆解的部分。扶手从 half capsule 和 smooth min/max 开始，用 `abs(p.x)` 做左右镜像，再用三重 sine 调制边缘半径和表面 fade，制造布料皱褶。坐垫用 box/capsule 类距离场、反射平面和 seam 距离切出两块 cushion，再用局部坐标里的高频 sine warp 做布纹、坐压痕和边缘皱褶。这里的技巧不是“有一个沙发函数”这么简单，而是 SDF 布尔操作、局部坐标、材质 fade 参数一起工作。

`shadeModel()` 把建模结果转成材质。木平台按 floorboard 网格切分，用 hash 给每块板不同扰动，再用同心距离和 sine 扭曲模拟木纹；沙发材质则使用 `fSofa()` 返回的颜色和 fade，让几何皱褶和颜色变化对齐。天空部分 `skyTex()` / `scatterclouds()` 用 hex/Voronoi 布局和多层 `swirl()` 扭曲云团，形成风格化卷云，而不是普通 fBm 云雾。

渲染上，`draw()` 做短路径追踪和 buffer accumulation：每次命中后根据材质选择漫反射或粗糙反射，对太阳方向做 cone sample 并用 `march()` 检查遮挡，最后由 Image pass 做 ACES/gamma。手册中应把它作为“固定构图程序资产”的案例：它不追求可任意旋转的通用沙发模型，而是把镜头、材质和采样都调到一张成片上。学习者复刻时应先搭大体块，再加 seam/皱褶/木纹，最后才调 path tracing 和色彩。

### 质量审计记录

审计结论：这是 4k executable graphics 风格的程序静物场景，应放在 composition.large-scene-organization / fixed-composition procedural still life 节点。它不是普通云背景，也不是抽象 SDF，而是围绕固定镜头把沙发、木平台、云背景和 path traced soft light 调成一张完整成片。

教学拆解应以 `fSofa()` 为核心：扶手、坐垫、靠背、缝线和布纹由 box、half capsule、smooth min/max、镜像、局部坐标和 sine warp 叠出；木平台用 floorboard 网格、hash 扰动、同心距离和 sine 扭曲生成木纹；天空用 hex/Voronoi 布局和多层 swirl 形成卷云。渲染层 `draw()` 做短路径追踪、太阳 cone sample、buffer accumulation，Image pass 再 ACES/gamma 调色。

质量边界：画质依赖多帧收敛，几何和材质围绕固定构图手调，不能当通用家具模型库。手册中应把它拆成“沙发建模、木纹材质、云背景、累积渲染”四个学习卡。
