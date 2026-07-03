# Ohanami Stipple

```yaml
id: 4tVcWR
name: Ohanami Stipple
author: fizzer
source_url: https://www.shadertoy.com/view/4tVcWR
local_folder: assets/love-top-1000/000126-4tVcWR-Ohanami_Stipple
thumbnail: assets/love-top-1000/000126-4tVcWR-Ohanami_Stipple/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4tVcWR-Ohanami_Stipple.md
```

## 视觉判断

初步视觉判断：Ohanami Stipple 主要归入 terrain-nature: 地形 / 自然景观；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：tree, paint, pointilism, blossom。

原始描述线索：This is a port of the code from the "Ohanami" 4kb demo: https://www.pouet.net/prod.php?which=71888 The code has been left in the minified state, mostly because I don't have the un-minified version of the code anymore. :) Use mouse Y to change camera tilt.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。

- GLSL 行数：220
- GLSL 字节数：6082
- 主要函数名：`f`, `hash`, `mainImage`, `noise`, `rand`, `samp`, `valnoise`

- bufferReads: 0
- textureSamples: 2
- loops: 7
- noiseMentions: 8
- raymarchMentions: 1
- sdfMentions: 2
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

Ohanami Stipple 是一个程序化自然地形或植被场景。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000126-4tVcWR-Ohanami_Stipple/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4tVcWR-Ohanami_Stipple.md`
- Local folder: `assets/love-top-1000/000126-4tVcWR-Ohanami_Stipple`
- Thumbnail: `assets/love-top-1000/000126-4tVcWR-Ohanami_Stipple/thumbnail.jpg`
