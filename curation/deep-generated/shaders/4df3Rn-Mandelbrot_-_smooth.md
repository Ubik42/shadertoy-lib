# Mandelbrot - smooth

```yaml
id: 4df3Rn
name: Mandelbrot - smooth
author: iq
source_url: https://www.shadertoy.com/view/4df3Rn
local_folder: assets/love-top-1000/000141-4df3Rn-Mandelbrot_-_smooth
thumbnail: assets/love-top-1000/000141-4df3Rn-Mandelbrot_-_smooth/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4df3Rn-Mandelbrot_-_smooth.md
```

## 视觉判断

初步视觉判断：Mandelbrot - smooth 主要归入 fractal-form: 分形形体。

原始标签包括：2d, fractal, mandelbrot。

原始描述线索：A zoom in the Mandelbrot set, that showcases the difference between the regular iteration count coloring and the smooth iteration count coloring. See here: [url]https://iquilezles.org/articles/msetsmooth/[/url]

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：fractal-iteration: fractal iteration / folding。

- GLSL 行数：92
- GLSL 字节数：2912
- 主要函数名：`mainImage`, `mandelbrot`

- bufferReads: 0
- textureSamples: 0
- loops: 3
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Mandelbrot - smooth 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000141-4df3Rn-Mandelbrot_-_smooth/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4df3Rn-Mandelbrot_-_smooth.md`
- Local folder: `assets/love-top-1000/000141-4df3Rn-Mandelbrot_-_smooth`
- Thumbnail: `assets/love-top-1000/000141-4df3Rn-Mandelbrot_-_smooth/thumbnail.jpg`
