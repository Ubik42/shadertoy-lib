# Noise Holes

```yaml
id: XdyXz3
name: Noise Holes
author: airtight
source_url: https://www.shadertoy.com/view/XdyXz3
local_folder: assets/love-top-1000/000115-XdyXz3-Noise_Holes
thumbnail: assets/love-top-1000/000115-XdyXz3-Noise_Holes/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XdyXz3-Noise_Holes.md
```

## 视觉判断

初步视觉判断：Noise Holes 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：noise, holes, ashima。

原始描述线索：Topographical holes cut in colored paper sheets.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。

- GLSL 行数：201
- GLSL 字节数：5298
- 主要函数名：`getDepth`, `getNoise`, `hsv2rgb`, `mainImage`, `mod289`, `permute`, `snoise`, `taylorInvSqrt`

- bufferReads: 0
- textureSamples: 1
- loops: 0
- noiseMentions: 19
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 2
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png | 0:4dfGRr |

## 重写简介

Noise Holes 是一个Noise Holes 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-XdyXz3-Noise_Holes/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XdyXz3-Noise_Holes.md`
- Local folder: `assets/love-top-1000/000115-XdyXz3-Noise_Holes`
- Thumbnail: `assets/love-top-1000/000115-XdyXz3-Noise_Holes/thumbnail.jpg`
