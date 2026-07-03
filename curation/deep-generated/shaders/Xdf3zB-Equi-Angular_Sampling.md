# Equi-Angular Sampling

```yaml
id: Xdf3zB
name: Equi-Angular Sampling
author: sjb
source_url: https://www.shadertoy.com/view/Xdf3zB
local_folder: assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling
thumbnail: assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Xdf3zB-Equi-Angular_Sampling.md
```

## 视觉判断

初步视觉判断：Equi-Angular Sampling 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：raymarching, media, homogenous, equiangular。

原始描述线索：Implementation of point light case of "Importance Sampling Techniques for Path Tracing in Participating Media" by Kulla and Fajardo. 16spp by default. Left: scattering sampling, right: equi-angular sampling. Use mouse to move slider!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。

- GLSL 行数：221
- GLSL 字节数：5693
- 主要函数名：`hash`, `intersectScene`, `intersectSphere`, `mainImage`, `sampleCamera`, `sampleEquiAngular`, `sampleScattering`, `sampleUniform`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 2
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

Equi-Angular Sampling 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xdf3zB-Equi-Angular_Sampling.md`
- Local folder: `assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling`
- Thumbnail: `assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling/thumbnail.jpg`
