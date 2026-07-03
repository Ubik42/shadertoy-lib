# Snowy

```yaml
id: 4dl3R4
name: Snowy
author: HeGu
source_url: https://www.shadertoy.com/view/4dl3R4
local_folder: assets/love-top-1000/000118-4dl3R4-Snowy
thumbnail: assets/love-top-1000/000118-4dl3R4-Snowy/thumbnail.png
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4dl3R4-Snowy.md
```

## 视觉判断

初步视觉判断：Snowy 主要归入 terrain-nature: 地形 / 自然景观；space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：2dnoiseworleyperlin。

原始描述线索：To celebrate that winter is soon over.... This shader uses various noises (uses stegu simplex noise and worley) and ramps to make a 2D snow landscape scene with an out of focus moon and a snowy slope below it.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular。

- GLSL 行数：163
- GLSL 字节数：4415
- 主要函数名：`cellular2x2`, `fbm`, `mainImage`, `mod289`, `permute`, `snoise`, `taylorInvSqrt`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 7
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
|  | image | `image.glsl` | - | - |

## 重写简介

Snowy 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、Voronoi / cellular。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000118-4dl3R4-Snowy/thumbnail.png
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4dl3R4-Snowy.md`
- Local folder: `assets/love-top-1000/000118-4dl3R4-Snowy`
- Thumbnail: `assets/love-top-1000/000118-4dl3R4-Snowy/thumbnail.png`
