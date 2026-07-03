# Industry

```yaml
id: Msf3D7
name: Industry
author: srtuss
source_url: https://www.shadertoy.com/view/Msf3D7
local_folder: assets/love-top-1000/000133-Msf3D7-Industry
thumbnail: assets/love-top-1000/000133-Msf3D7-Industry/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Msf3D7-Industry.md
```

## 视觉判断

初步视觉判断：Industry 主要归入 abstract-pattern: 抽象图案 / 程序纹理；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：2d, voronoi, mechanic, technology。

原始描述线索：Beeing creative in 2D. :)

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular。

- GLSL 行数：265
- GLSL 字节数：4767
- 主要函数名：`car`, `fan`, `gear`, `hash`, `layerA`, `layerB`, `mainImage`, `mechstep`, `rotate`, `stepfunc`, `voronoi`

- bufferReads: 0
- textureSamples: 0
- loops: 3
- noiseMentions: 16
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

Industry 是一个流体、烟雾或粒子类动态效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、Voronoi / cellular。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-Msf3D7-Industry/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Msf3D7-Industry.md`
- Local folder: `assets/love-top-1000/000133-Msf3D7-Industry`
- Thumbnail: `assets/love-top-1000/000133-Msf3D7-Industry/thumbnail.jpg`
