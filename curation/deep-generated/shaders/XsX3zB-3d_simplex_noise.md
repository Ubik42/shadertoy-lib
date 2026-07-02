# 3d simplex noise

```yaml
id: XsX3zB
name: 3d simplex noise
author: nikat
source_url: https://www.shadertoy.com/view/XsX3zB
local_folder: assets/love-top-1000/000147-XsX3zB-3d_simplex_noise
thumbnail: assets/love-top-1000/000147-XsX3zB-3d_simplex_noise/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XsX3zB-3d_simplex_noise.md
```

## 视觉判断

初步视觉判断：3d simplex noise 主要归入 fractal-form: 分形形体；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：procedural, 2d, 3d, noise, perlin。

原始描述线索：3d version of Simplex Noise with commented code. ( http://en.wikipedia.org/wiki/Simplex_noise ) This code can't be easily extended to 4d version, because it uses vec4 to store 4 surflets. In 4d version you'll need 5 surflets.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding。

- GLSL 行数：131
- GLSL 字节数：3941
- 主要函数名：`mainImage`, `random3`, `simplex3d`, `simplex3d_fractal`

- bufferReads: 0
- textureSamples: 0
- loops: 0
- noiseMentions: 18
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 4

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

3d simplex noise 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、Voronoi / cellular、fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000147-XsX3zB-3d_simplex_noise/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XsX3zB-3d_simplex_noise.md`
- Local folder: `assets/love-top-1000/000147-XsX3zB-3d_simplex_noise`
- Thumbnail: `assets/love-top-1000/000147-XsX3zB-3d_simplex_noise/thumbnail.jpg`
