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
draft_source: curation/generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md
```

## 视觉判断

视觉判断：Where the River Goes (+ PostFX) 主要归入 river-lake: 河流 / 溪谷水体；terrain-nature: 地形 / 自然景观；sky-atmosphere: 天空 / 远雾；postprocess-image: 景深 / bloom / 调色。它不是状态流体模拟，而是高度场河谷、程序水面和多 pass 后处理组合。

原始标签包括：water, flow, advection。

原始描述线索：Modification of https://www.shadertoy.com/view/Xl2XRW Now using multipass to add depth of field and (a small amount of) bloom. Plus a couple of other tweaks

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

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

## 重写简介

Where the River Goes (+ PostFX) 是一个程序化河流漫游场景。Buffer A 负责高度场河谷、水面求交、泡沫、反射折射和 CoC 输出；Buffer B 做 golden-angle DOF；Image pass 做 bloom、tonemap 和暗角。Buffer A 使用两张纹理作为地表/天空云纹理，Image pass metadata 中带有 musicstream，但源码未采样该音频通道。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、河床和浅水面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_/thumbnail.jpg
- Image pass 带有 musicstream metadata，但核心 GLSL 未采样该音频；预览重点应检查本地纹理映射、DOF 和 bloom 链路。
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是一个三段式河流场景。Buffer A 负责地形、水体、天空和景深 CoC 的主渲染；Buffer B 读取 Buffer A 做 32 taps golden-angle DOF；Image pass 再做 bloom、tonemap、暗角和最终调色。
- 关键实现：`GetTerrainHeight` / `GetTerrainHeightSimple` 构造河谷高度场，`GetRiverMeander`、`GetFlowRate` 和 `TraceWater` 负责河道弯曲、水流速度与水面求交，`SampleFlowingNormal`、`SampleWaterFoam`、`GetWaterExtinction` 用来叠加流动法线、泡沫和水体吸收。
- 资源与运行：Image pass metadata 里带 `musicstream`，但源码复查未看到它参与核心视觉采样；当前预览能力缺口主要来自运行时对 musicstream 通道的保守拦截，而不是这个水体效果本身强依赖音频。
- 学习价值：适合作为“高度场地形 + 河流水面 + 多 pass 景深后处理”的组合案例。后续生成类似河流、溪谷、水体漫游效果时，优先复用它的河道 meander、flow gradient、foam mask 和 CoC 后处理拆分。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“高度场自然场景 / 河流水面材质 / 多 pass 景深后处理 / 纹理采样”。不作为音频响应 shader，也不作为迭代流体模拟案例；`flow` 和 `advection` 标签描述的是水面法线与泡沫的程序流动感。
- 源码证据：`GetTerrainHeight` 叠加 fBM 并用 `GetRiverBedOffset` 挖出河床；`GetRiverMeander` 控制河道弯曲；`GetFlowRate` 由河床深度和梯度推导水流方向；`SampleFlowingNormal` 用两组错相时间采样混合法线，避免水波跳变。
- 材质重点：`TraceWater` 求水面平面交点，再通过折射射线采样河床，`GetWaterExtinction` 做水体吸收，Fresnel 在透射光和反射光之间混合，泡沫会压低高光并把颜色拉向浅色。
- 后处理重点：Buffer A 把 CoC 写入 alpha；Buffer B 用 32 taps golden-angle blur 按 CoC 做景深；Image pass 再做小范围 bloom、vignetting 和 tonemap。教学时应把“场景渲染”和“镜头后处理”拆成两个阶段看。
- 资源判断：Buffer A 的 `iChannel0` / `iChannel1` 是纹理输入，其中 `iChannel1` 被 `GetSkyColour` 当云纹理采样；Image pass 的 SoundCloud `musicstream` 没有在 Image 源码中读取。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md`
- Local folder: `assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_`
- Thumbnail: `assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_/thumbnail.jpg`
