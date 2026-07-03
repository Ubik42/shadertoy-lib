# Even faster procedural ocean

```yaml
id: 3scfD7
name: Even faster procedural ocean
author: jarble
source_url: https://www.shadertoy.com/view/3scfD7
local_folder: assets/love-top-1000/000122-3scfD7-Even_faster_procedural_ocean
thumbnail: assets/love-top-1000/000122-3scfD7-Even_faster_procedural_ocean/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/3scfD7-Even_faster_procedural_ocean.md
```

## 视觉判断

初步视觉判断：Even faster procedural ocean 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气。

原始标签包括：waves, sea, water, ocean, seascape, scape。

原始描述线索：This is a slightly improved version of [url=https://www.shadertoy.com/view/MdXyzX]"Very fast procedural ocean"[/url]. The precision of the rendering decreases as the distance from the camera increases.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；simulation: simulation / iterative state；postprocess: postprocess / screen filter。

- GLSL 行数：165
- GLSL 字节数：5718
- 主要函数名：`aces_tonemap`, `extra_cheap_atmosphere`, `getRay`, `getatm`, `getwaves`, `intersectPlane`, `mainImage`, `normal`, `raymarchwater`, `rotmat`, `sun`, `wavedx`

- bufferReads: 0
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 8
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Even faster procedural ocean 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading、simulation / iterative state。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-3scfD7-Even_faster_procedural_ocean/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3scfD7-Even_faster_procedural_ocean.md`
- Local folder: `assets/love-top-1000/000122-3scfD7-Even_faster_procedural_ocean`
- Thumbnail: `assets/love-top-1000/000122-3scfD7-Even_faster_procedural_ocean/thumbnail.jpg`
