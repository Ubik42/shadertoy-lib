# Are Gee Be

```yaml
id: MlSXzG
name: Are Gee Be
author: jasminpatry
source_url: https://www.shadertoy.com/view/MlSXzG
local_folder: assets/love-top-1000/000116-MlSXzG-Are_Gee_Be
thumbnail: assets/love-top-1000/000116-MlSXzG-Are_Gee_Be/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MlSXzG-Are_Gee_Be.md
```

## 视觉判断

初步视觉判断：Are Gee Be 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；geometry-sdf-demo: 程序几何 / SDF 示例；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：procedural, 3d, raymarching, sdf, metaballs, motionblur, dof, importancesampling, pbr, ggx。

原始描述线索：First foray into 3D SDF raymarching. See top of code to enable AA, importance sampling, DOF, motion blur, etc.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter。

- GLSL 行数：1035
- GLSL 字节数：24416
- 主要函数名：`DSCellEdge`, `FIntersectScene`, `GDotLightCone`, `GGgxVisRcp`, `GLengthSqr`, `GLuminance`, `GSign`, `GSqr`, `PosIndex`, `PosRound`, `PosWrap`, `RFog`, `RLightCone`, `RSpecularLight`, `RgbAmbient`, `RgbFog`, `RgbIntersectScene`, `RgbLight`, `RgbLightHit`, `RgbSky`, `RgbSunDisc`, `RgbTonemap`, `SSoftMinRadius01`, `SSoftMinRadius12`, `Sphere0`, `Sphere1`, `Sphere2`, `UConeTraceScene`, `UFresnel`, `UHash`, `UHashFromPos`, `UpdateLightDirection`, `VecDisc`, `VecHash2`, `VecOsc`, `VecRotateY`, `VecSubRandom`, `mainImage`, `saturate`

- bufferReads: 0
- textureSamples: 0
- loops: 4
- noiseMentions: 1
- raymarchMentions: 1
- sdfMentions: 72
- lightingMentions: 18
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
|  | image | `image.glsl` | - | - |

## 重写简介

Are Gee Be 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-MlSXzG-Are_Gee_Be/thumbnail.jpg
- no external media dependency detected
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MlSXzG-Are_Gee_Be.md`
- Local folder: `assets/love-top-1000/000116-MlSXzG-Are_Gee_Be`
- Thumbnail: `assets/love-top-1000/000116-MlSXzG-Are_Gee_Be/thumbnail.jpg`
