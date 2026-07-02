# Relentless

```yaml
id: lss3WS
name: Relentless
author: srtuss
source_url: https://www.shadertoy.com/view/lss3WS
local_folder: assets/love-top-1000/000148-lss3WS-Relentless
thumbnail: assets/love-top-1000/000148-lss3WS-Relentless/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lss3WS-Relentless.md
```

## 视觉判断

初步视觉判断：Relentless 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理；ui-text-game: 文字 / UI / 游戏。

原始标签包括：rings, scifi。

原始描述线索：Collecting some design ideas for a new game project. Heavily inspired by movAX13h's io shader. Thanks to iq for his ray-plane-intersection code.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：voronoi-cellular: Voronoi / cellular；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive。

- GLSL 行数：259
- GLSL 字节数：6607
- 主要函数名：`box`, `circles`, `fbm11`, `intersect`, `mainImage`, `noise11`, `noise31`, `rand11`, `rand12`, `rand21`, `rand22`, `rotate`, `shade1`, `sky`, `voronoi`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 4
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Relentless 是一个文字、UI 或交互游戏类 shader。代码结构属于 single image pass，主要技术线索包括 Voronoi / cellular、lighting / material shading、path tracing / ray tracing、temporal feedback / accumulation。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用上一帧 buffer 做时间积累、反馈或稳定采样。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000148-lss3WS-Relentless/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lss3WS-Relentless.md`
- Local folder: `assets/love-top-1000/000148-lss3WS-Relentless`
- Thumbnail: `assets/love-top-1000/000148-lss3WS-Relentless/thumbnail.jpg`
