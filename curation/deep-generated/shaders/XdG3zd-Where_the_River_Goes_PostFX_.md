# Where the River Goes (+ PostFX)

```yaml
id: XdG3zd
name: Where the River Goes (+ PostFX)
author: P_Malin
source_url: https://www.shadertoy.com/view/XdG3zd
local_folder: assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_
thumbnail: assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md
```

## 视觉判断

初步视觉判断：Where the River Goes (+ PostFX) 主要归入 water-ocean: 水体 / 海面；terrain-nature: 地形 / 自然景观；abstract-pattern: 抽象图案 / 程序纹理；fluid-smoke-particles: 流体 / 烟雾 / 粒子；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：water, flow, advection。

原始描述线索：Modification of https://www.shadertoy.com/view/Xl2XRW Now using multipass to add depth of field and (a small amount of) bloom. Plus a couple of other tweaks

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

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

Where the River Goes (+ PostFX) 是一个程序化水体或海面效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、lighting / material shading。它还会采样 musicstream、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_/thumbnail.jpg
- preview support limited by musicstream input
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

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md`
- Local folder: `assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_`
- Thumbnail: `assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_/thumbnail.jpg`
