# Transparent Lattice

```yaml
id: Xd3SDs
name: Transparent Lattice
author: Shane
source_url: https://www.shadertoy.com/view/Xd3SDs
local_folder: assets/love-top-1000/000137-Xd3SDs-Transparent_Lattice
thumbnail: assets/love-top-1000/000137-Xd3SDs-Transparent_Lattice/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Xd3SDs-Transparent_Lattice.md
```

## 视觉判断

初步视觉判断：Transparent Lattice 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：transparent, lattice。

原始描述线索：Point lit, transparent lattice. Adding fake diffuse and specular lighting to the transparency formula. Kind of interesting, but not to be taken too seriously.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。

- GLSL 行数：276
- GLSL 字节数：10046
- 主要函数名：`calcNormal`, `hash33`, `mainImage`, `map`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 3
- raymarchMentions: 0
- sdfMentions: 11
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Transparent Lattice 是一个Transparent Lattice 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding、volumetric rendering、lighting / material shading、temporal feedback / accumulation。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000137-Xd3SDs-Transparent_Lattice/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xd3SDs-Transparent_Lattice.md`
- Local folder: `assets/love-top-1000/000137-Xd3SDs-Transparent_Lattice`
- Thumbnail: `assets/love-top-1000/000137-Xd3SDs-Transparent_Lattice/thumbnail.jpg`
