# A faster triangle noise

```yaml
id: 4t2SDh
name: A faster triangle noise
author: TomF
source_url: https://www.shadertoy.com/view/4t2SDh
local_folder: assets/love-top-1000/000131-4t2SDh-A_faster_triangle_noise
thumbnail: assets/love-top-1000/000131-4t2SDh-A_faster_triangle_noise/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4t2SDh-A_faster_triangle_noise.md
```

## 视觉判断

初步视觉判断：A faster triangle noise 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：noise, random, rnd, distribution, trianglenoise。

原始描述线索：A modification of https://www.shadertoy.com/view/4ssXRX, adding a second way to do triangle noise that only does a single RNG call. Whether it's actually *faster* depends on your chosen RNG function.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：lighting-materials: lighting / material shading。

- GLSL 行数：206
- GLSL 字节数：5135
- 主要函数名：`histogram`, `mainImage`, `n1rand`, `n2rand`, `n2rand_faster`, `n3rand`, `n4rand`, `n4rand_inv`, `nrand`, `remap`, `truncate`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 2
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

A faster triangle noise 是一个A faster triangle noise 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000131-4t2SDh-A_faster_triangle_noise/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4t2SDh-A_faster_triangle_noise.md`
- Local folder: `assets/love-top-1000/000131-4t2SDh-A_faster_triangle_noise`
- Thumbnail: `assets/love-top-1000/000131-4t2SDh-A_faster_triangle_noise/thumbnail.jpg`
