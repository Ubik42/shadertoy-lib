# Where the River Goes (+ PostFX)

```yaml
id: XdG3zd
name: Where the River Goes (+ PostFX)
author: P_Malin
source_url: https://www.shadertoy.com/view/XdG3zd
local_folder: assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_
thumbnail: assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_heightfield_river_postfx
```

## 简介

Where the River Goes (+ PostFX) 是一个程序化河流漫游场景。Buffer A 负责高度场河谷、水面求交、泡沫、反射折射和 CoC 输出；Buffer B 做 golden-angle DOF；Image pass 做 bloom、tonemap 和暗角。Buffer A 使用两张纹理作为地表/天空云纹理，Image pass metadata 中带有 musicstream，但源码未采样该音频通道。

## 视觉理解

这是一个程序化河流漫游场景，画面主体是河谷高度场、浅水水面、远处天空雾气和镜头后处理。它适合归入“水体与海面 / 高度场自然场景 / 多 pass 景深后处理”，不应按 `flow` 和 `advection` 标签误归为状态流体模拟。

原始标签包括：water, flow, advection。

原始描述线索：Modification of https://www.shadertoy.com/view/Xl2XRW Now using multipass to add depth of field and (a small amount of) bloom. Plus a couple of other tweaks

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：raymarching: height-field raymarching / terrain tracing；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；water-shading: flow normal / foam / extinction；lighting-materials: lighting / material shading；postprocess: DOF / bloom / tonemap；texture-sampling: texture / media sampling。

- GLSL 行数：1084
- GLSL 字节数：29965
- 主要函数名：`AddSkyLight`, `AddSunLight`, `ApplyPostFX`, `ApplyVignetting`, `FBM`, `FBM_DXY`, `FBM_Simple`, `GIV`, `GetBaseFlow`, `GetCameraRayDir`, `GetCoC`, `GetEnvColour`, `GetFlowDistance`, `GetFlowRate`, `GetFresnel`, `GetGradient`, `GetRayColour`, `GetRiverBedOffset`, `GetRiverMeander`, `GetRiverMeanderDx`, `GetSceneColour`, `GetSceneDistance`, `GetSceneNormal`, `GetSkyColour`, `GetSunDir`, `GetSunShadow`, `GetSurfaceInfo`, `GetTerrainHeight`, `GetTerrainHeightSimple`, `GetWaterExtinction`, `GetWindowCoord`, `Hash`, `Hash2`, `RaymarchScene`, `SampleFlowingNormal`, `SampleWaterFoam`, `SampleWaterNormal`, `SmoothNoise`, `SmoothNoise_DXY`, `Tonemap`, `TraceWater`, `mainImage`, `mainVR`, `tri`, `tri3`, `triNoise`

- bufferReads: 0
- textureSamples: 8
- loops: 8
- noiseMentions: 18
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 1
- derivativeMentions: 5

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png<br>1:musicstream https://soundcloud.com/soundholder/subtle-river-flow-stereo-ms | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

Where the River Goes (+ PostFX) 是一个程序化河流漫游场景。Buffer A 负责高度场河谷、水面求交、泡沫、反射折射和 CoC 输出；Buffer B 做 golden-angle DOF；Image pass 做 bloom、tonemap 和暗角。Buffer A 使用两张纹理作为地表/天空云纹理，Image pass metadata 中带有 musicstream，但源码未采样该音频通道。

学习要点：
- `GetTerrainHeight` 与 `GetRiverBedOffset` 负责从高度场中挖出河谷，而不是做状态流体模拟。
- 用高度场求交和法线估计构造地形、河床和浅水面。
- `GetFlowRate` 和 `SampleFlowingNormal` 用河床深度、梯度和错相法线制造水流方向感。
- Buffer A 输出 CoC，Buffer B 用 golden-angle blur 做景深，Image pass 再处理 bloom、tonemap 和暗角。
- metadata 中的 musicstream 没有参与核心视觉采样；它的水流感来自地形梯度、法线动画、泡沫和吸收，不是音频驱动。
- 这条的价值在“河谷地形 + 浅水材质 + 镜头后期”组合，和开放海面类 shader 应分开学习。

练习方向：
- 先写一个基础高度场地形，再用 `GetRiverMeander` 式的弯曲中心线和 `GetRiverBedOffset` 式的河床偏移从地形中挖出河道。第一步只输出河道 mask、河床深度和地形高度，确认河流不是贴图贴上去的，而是改变了地形语义。
- 根据河床深度和高度梯度推导 flow rate，只显示流向颜色或箭头场，确认水流方向跟地形坡度、河道弯曲一致。这个练习能区分“水纹平移”与“根据地形组织水流”的差别。
- 用两组错相时间采样的水面 normal 做流动混合，比较单组平移水纹和双组混合的跳变差异。单组法线容易出现周期性滑动，错相混合可以让水面变化更连续、更像流动。
- 加入水体 extinction、Fresnel 和泡沫 mask，让浅滩、深水和激流边界能被区分。浅水应更多透出河床，深水应颜色更厚，泡沫应出现在流速变化、边界或高扰动区域。
- 把 Buffer A 的 CoC 写入 alpha，另一个 pass 做 golden-angle DOF，再和无景深版本对比镜头感。这个练习要单独显示 alpha 灰度图，理解景深半径如何从场景 pass 传给后处理 pass。
- 最后把 Image pass 的 bloom、tonemap、暗角逐项打开，记录“水体材质本身”和“镜头后期”分别贡献了什么。这样阅读时不会把后处理带来的电影感误认为水体算法本身更高级。
- 增加河道语义调试。显示 `GetRiverMeander` 中心线、河床 offset、河道 mask、地形高度和水面高度，证明河流是高度场结构的一部分。
- 做 flow rate 向量场。用箭头、HSV 方向色和强度热图显示 `GetFlowRate`，并与河床梯度、弯曲方向和泡沫位置对齐，解释水流感来自地形组织。
- 做水材质分层表。分别输出折射河床、Fresnel 反射、水体 extinction、foam mask、水面 normal 和最终水色，区分浅滩、深水和激流边缘。
- 做 PostFX pass 对照。显示 Buffer A 原图+CoC、Buffer B golden-angle DOF、Image bloom/tonemap/vignette 三阶段，确认景深和 bloom 是镜头层而非水体求解。
- 前端学习页建议把它归入“河谷地形 + 浅水材质 + 多 pass 后期”，提供场景层和后期层双面板，并标注 musicstream 未参与视觉采样。

## 其他信息

### 可复用技巧

- `GetRiverMeander` 和 `GetRiverBedOffset` 可把普通地形高度场切成弯曲河谷。
- `GetFlowRate` 从河床深度和梯度推导水流方向，比单纯平移水纹更稳定。
- `SampleFlowingNormal` 用两组错相时间采样混合法线，能减少水流纹理跳变。
- Buffer A 把 CoC 写进 alpha，后续 Buffer B 可以直接用 golden-angle blur 做景深。
- Image pass 的 musicstream 没有参与核心视觉采样，水体学习应聚焦高度场、泡沫、吸收和 DOF 链路。

### 局限

- Image pass 带有 musicstream metadata，但核心 GLSL 未采样该音频；预览重点应检查本地纹理映射、DOF 和 bloom 链路。
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是一个三段式河流场景。Buffer A 负责地形、水体、天空和景深 CoC 的主渲染；Buffer B 读取 Buffer A 做 32 taps golden-angle DOF；Image pass 再做 bloom、tonemap、暗角和最终调色。
- 关键实现：`GetTerrainHeight` / `GetTerrainHeightSimple` 构造河谷高度场，`GetRiverMeander`、`GetFlowRate` 和 `TraceWater` 负责河道弯曲、水流速度与水面求交，`SampleFlowingNormal`、`SampleWaterFoam`、`GetWaterExtinction` 用来叠加流动法线、泡沫和水体吸收。
- 资源与运行：Image pass metadata 里带 `musicstream`，但源码复查未看到它参与核心视觉采样；当前预览能力缺口主要来自运行时对 musicstream 通道的保守拦截，而不是这个水体效果本身强依赖音频。
- 学习价值：适合作为“高度场地形 + 河流水面 + 多 pass 景深后处理”的组合案例。后续生成类似河流、溪谷、水体漫游效果时，优先复用它的河道 meander、flow gradient、foam mask 和 CoC 后处理拆分。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“高度场自然场景 / 河流水面材质 / 多 pass 景深后处理 / 纹理采样”。不作为音频响应 shader，也不作为迭代流体模拟案例；`flow` 和 `advection` 标签描述的是水面法线与泡沫的程序流动感。
- 源码证据：`GetTerrainHeight` 叠加 fBM 并用 `GetRiverBedOffset` 挖出河床；`GetRiverMeander` 控制河道弯曲；`GetFlowRate` 由河床深度和梯度推导水流方向；`SampleFlowingNormal` 用两组错相时间采样混合法线，避免水波跳变。
- 材质重点：`TraceWater` 求水面平面交点，再通过折射射线采样河床，`GetWaterExtinction` 做水体吸收，Fresnel 在透射光和反射光之间混合，泡沫会压低高光并把颜色拉向浅色。
- 后处理重点：Buffer A 把 CoC 写入 alpha；Buffer B 用 32 taps golden-angle blur 按 CoC 做景深；Image pass 再做小范围 bloom、vignetting 和 tonemap。教学时应把“场景渲染”和“镜头后处理”拆成两个阶段看。
- 资源判断：Buffer A 的 `iChannel0` / `iChannel1` 是纹理输入，其中 `iChannel1` 被 `GetSkyColour` 当云纹理采样；Image pass 的 SoundCloud `musicstream` 没有在 Image 源码中读取。
