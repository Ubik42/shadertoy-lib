# [SH16B] Mach 1

```yaml
id: MttGz4
name: "[SH16B] Mach 1"
author: "P_Malin"
source_url: https://www.shadertoy.com/view/MttGz4
local_folder: assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1
thumbnail: assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/thumbnail.jpg
likes: 114
views: 11152
pass_pattern: "cubemap + buffer + image"
complexity: high
cluster_key: "water-ocean / raymarching / buffered"
code_hash: 27900e932f51abe0
needs_deep_dive: true
```

## 重写简介

[SH16B] Mach 1 是一个程序化水体或海面效果。代码结构属于 cubemap + buffer + image，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 cubemap、music、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 视觉分类

- water-ocean: 水体 / 海面
- cloud-sky-atmosphere: 云 / 天空 / 大气
- abstract-pattern: 抽象图案 / 程序纹理
- fluid-smoke-particles: 流体 / 烟雾 / 粒子
- architecture-city: 建筑 / 城市 / 室内

## 技术分类

- raymarching: raymarching / sphere tracing
- procedural-noise-fbm: procedural noise / fbm
- volumetric-rendering: volumetric rendering
- lighting-materials: lighting / material shading
- temporal-feedback: temporal feedback / accumulation
- simulation: simulation / iterative state
- postprocess: postprocess / screen filter
- audio-reactive: audio / sound reactive
- texture-sampling: texture / media sampling

## Pass 与资源

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>3:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer02.png<br>1:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 2:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg<br>1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>3:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>3:cubemap /media/a//media/previz/cubemap00.png<br>0:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>2:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 2:music /media/a/894a09f482fb9b2822c093630fc37f0ce6cfec02b652e4e341323e4b6e4a4543.mp3<br>0:buffer /media/previz/buffer02.png<br>1:buffer /media/previz/buffer03.png | 0:XdfGR8 |
| Sound | sound | `sound.glsl` | - | 0:XsfGRr |
| Cube A | cubemap | `cubemap.glsl` | 2:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg<br>1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>3:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg | 0:4dX3Rr |

- Pass 数：7
- Pass 类型：buffer x4, cubemap x1, image x1, sound x1
- 输入类型：buffer x8, cubemap x1, music x1, texture x9

## 代码阅读摘要

- GLSL 行数：4289
- GLSL 字节数：124737
- 主要函数名：`AtAddress`, `Blueprint`, `Blueprint_Grid`, `Blueprint_SampleDepth`, `Cam_GetCameraRay`, `Cam_GetUVFromWindowCoord`, `Cam_GetViewCoordFromUV`, `Cam_GetWorldToCameraRotMatrix`, `Cam_LoadState`, `Cam_StoreState`, `Cam_WorldToWindowCoord`, `CarInt_GetDisplacement`, `CarInt_GetVelocity`, `CarInt_Update`, `ConcaveCurveSectionDist`, `ConvexCurveSectionDist`, `Cos`, `Env_AddDirectionalLightFlareToFog`, `Env_AddPointLightFlare`, `Env_ApplyAtmosphere`, `Env_GetFogColor`, `Env_GetFogFactor`, `Env_GetSkyColor`, `Envelope`, `FBM`, `FBM_DXY`, `FBoom`, `FX_Apply`, `FX_ColDensity`, `FX_Noise`, `FX_SmokeDensity`, `GetCoC`, `GetMixerValues`, `GetSceneState`, `GetSource0Pos`, `GetSource0Sample`, `GetSource1Pos`, `GetSource1Sample`, `GetWaterExtinction`, `Hash`, `Hash23`, `Light_Add`, `Light_AddDirectional`, `Light_AddPoint`, `Light_GIV`, `Light_GetFresnel`, `LoadVec3`, `LoadVec4`

- bufferReads: 0
- textureSamples: 46
- loops: 22
- noiseMentions: 43
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 3
- derivativeMentions: 0

## 可复用模式

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 渲染与复查备注

- thumbnail: assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/thumbnail.jpg
- preview support limited by music input
- contains sound pass; visual-only renderer will not fully validate it
- large shader; manual follow-up recommended

## 权利与用途标记

- license-unknown

这些标记只用于后续训练、公开数据集、再分发或商业派生流程过滤；本项目当前阶段仍可做本地 AI 辅助阅读、归纳和个人理解笔记。

## 原始描述

Thrust SSC (SuperSonic Car) https://en.wikipedia.org/wiki/ThrustSSC First car to officially break the sound barrier. Youtube video here: https://www.youtube.com/watch?v=hliTD0YGq1Q

## 原始标签

- speed

## 代码文件

| Pass | Type | File | Lines | Bytes | Read status |
|---|---|---|---:|---:|---|
| Image | image | `assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/image.glsl` | 192 | 6257 | ok |
| Buffer A | buffer | `assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/buffer_a.glsl` | 772 | 22002 | ok |
| Buffer B | buffer | `assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/buffer_b.glsl` | 1609 | 48726 | ok |
| Buffer C | buffer | `assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/buffer_c.glsl` | 282 | 8038 | ok |
| Buffer D | buffer | `assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/buffer_d.glsl` | 65 | 1731 | ok |
| Sound | sound | `assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/sound.glsl` | 570 | 15023 | ok |
| Cube A | cubemap | `assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/cubemap.glsl` | 799 | 22960 | ok |

<!-- generated by scripts/curate-shader-corpus.ts -->
