# Castaway

```yaml
id: wt3XDj
name: Castaway
author: P_Malin
source_url: https://www.shadertoy.com/view/wt3XDj
local_folder: assets/love-top-1000/000150-wt3XDj-Castaway
thumbnail: assets/love-top-1000/000150-wt3XDj-Castaway/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/wt3XDj-Castaway.md
```

## 视觉判断

初步视觉判断：Castaway 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理；fire-energy: 火焰 / 能量 / 发光体。

原始标签包括：raymarch, sea, water, sky, beach。

原始描述线索：SPACE = Toggle Flycam WASD / click + mouse to move Shift = Move faster

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：2262
- GLSL 字节数：67584
- 主要函数名：`AtAddress`, `Cam_DebugOverlay`, `Cam_GetCameraRay`, `Cam_GetUVFromWindowCoord`, `Cam_GetViewCoordFromUV`, `Cam_GetWorldToCameraRotMatrix`, `Cam_LoadState`, `Cam_StoreState`, `Cam_WorldToWindowCoord`, `CloudSample`, `CylinderProjectionToDir`, `DigitBin`, `FlyCam_GetAxes`, `FlyCam_Init`, `FlyCam_LoadState`, `FlyCam_StoreState`, `FlyCam_Update`, `GIV`, `GetCoC`, `GetExtinction`, `GetInscatter`, `GetRockSample`, `GetSandCol`, `GetSceneColour`, `GetShorelineWaves`, `GetSkyColour`, `GetSunGlow`, `Key_IsPressed`, `Key_IsToggled`, `LoadVec3`, `LoadVec4`, `Map_GetNormal`, `MatFromAngles`, `Mat_FromAngles`, `PostProcessColour`, `PrintValue`, `QuatFromAxisAngle`, `QuatFromVec3`, `QuatMul`, `QuatToMat3`, `RadianceChange`, `RotateX`, `RotateY`, `RotateZ`, `SampleWithDOF`, `SmoothNoise22`, `SmoothNoise32`, `StoreVec3`

- bufferReads: 4
- textureSamples: 6
- loops: 5
- noiseMentions: 8
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 19
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer02.png<br>2:musicstream https://soundcloud.com/soundsofnaturewhitenoisesoundeffects/waves-tropical-ocean-waves | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>0:buffer /media/previz/buffer00.png<br>2:buffer /media/previz/buffer01.png | 0:4sXGR8 |

## 重写简介

Castaway 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、volumetric rendering。它还会采样 keyboard、musicstream、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000150-wt3XDj-Castaway/thumbnail.jpg
- preview support limited by musicstream input
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wt3XDj-Castaway.md`
- Local folder: `assets/love-top-1000/000150-wt3XDj-Castaway`
- Thumbnail: `assets/love-top-1000/000150-wt3XDj-Castaway/thumbnail.jpg`
