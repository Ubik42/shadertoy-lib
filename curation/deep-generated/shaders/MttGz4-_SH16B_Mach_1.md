# [SH16B] Mach 1

```yaml
id: MttGz4
name: [SH16B] Mach 1
author: P_Malin
source_url: https://www.shadertoy.com/view/MttGz4
local_folder: assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1
thumbnail: assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MttGz4-_SH16B_Mach_1.md
```

## 视觉判断

初步视觉判断：[SH16B] Mach 1 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；abstract-pattern: 抽象图案 / 程序纹理；fluid-smoke-particles: 流体 / 烟雾 / 粒子；architecture-city: 建筑 / 城市 / 室内。

原始标签包括：speed。

原始描述线索：Thrust SSC (SuperSonic Car) https://en.wikipedia.org/wiki/ThrustSSC First car to officially break the sound barrier. Youtube video here: https://www.youtube.com/watch?v=hliTD0YGq1Q

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 cubemap + buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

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

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>3:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer02.png<br>1:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 2:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg<br>1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>3:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>3:cubemap /media/a//media/previz/cubemap00.png<br>0:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>2:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 2:music /media/a/894a09f482fb9b2822c093630fc37f0ce6cfec02b652e4e341323e4b6e4a4543.mp3<br>0:buffer /media/previz/buffer02.png<br>1:buffer /media/previz/buffer03.png | 0:XdfGR8 |
| Sound | sound | `sound.glsl` | - | 0:XsfGRr |
| Cube A | cubemap | `cubemap.glsl` | 2:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg<br>1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>3:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg | 0:4dX3Rr |

## 重写简介

[SH16B] Mach 1 是一个程序化水体或海面效果。代码结构属于 cubemap + buffer + image，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 cubemap、music、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/thumbnail.jpg
- preview support limited by music input
- contains sound pass; visual-only renderer will not fully validate it
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是 Shader Showdown / demoscene 级完整工程，不是普通水体或单一场景。它包含 Cube A 环境渲染、Buffer A/B 场景渲染、Buffer C 景深/运动模糊、Buffer D bloom、Image 后处理和 Sound pass。
- 关键实现：`GetSceneState` 和 `CarInt_Update` 维护 Thrust SSC 的分段时间轴、车辆位移、速度、喷射器、尘尾和镜头；Buffer B 用 `Scene_Trace`、`Scene_GetSurfaceInfo`、`Scene_GetSurfaceLighting` 渲染沙漠、车辆、喷气、烟尘和反射，`FX_Apply`/`FX_ColDensity` 叠加速度尘雾。Buffer C 用前后相机状态做 reprojection、motion blur 和 CoC 景深，Buffer D 做低分辨率 bloom。
- 声音系统：Sound pass 不是简单背景音乐，而是程序化引擎声。`GetMixerValues` 根据摄像机和声源位置计算左右声道距离衰减与 Doppler offset；`GetSource0Sample` 用车辆速度调制噪声/锯齿发动机音，`GetSource1Sample` 用喷射器强度调制喷气音，`FBoom` 做音爆。
- 学习价值：适合作为“shader 内完整短片工程”的样本。后续研究多 pass 场景状态、程序镜头、车速物理、景深/运动模糊、bloom、程序音频和音画同步时优先索引。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MttGz4-_SH16B_Mach_1.md`
- Local folder: `assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1`
- Thumbnail: `assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/thumbnail.jpg`
