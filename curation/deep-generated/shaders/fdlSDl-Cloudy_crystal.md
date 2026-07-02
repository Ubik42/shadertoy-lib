# Cloudy crystal

```yaml
id: fdlSDl
name: Cloudy crystal
author: mrange
source_url: https://www.shadertoy.com/view/fdlSDl
local_folder: assets/love-top-1000/000146-fdlSDl-Cloudy_crystal
thumbnail: assets/love-top-1000/000146-fdlSDl-Cloudy_crystal/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/fdlSDl-Cloudy_crystal.md
```

## 视觉判断

初步视觉判断：Cloudy crystal 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：raytracing, crystal。

原始描述线索：License CC0: Cloudy crystal Late to the party I discovered: https://www.shadertoy.com/view/MtX3Ws Played around with it for a bit and thought it looked quite nice so I shared

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing。

- GLSL 行数：255
- GLSL 字节数：7259
- 主要函数名：`cmul`, `csqr`, `effect`, `hsv2rgb`, `iraySphere4`, `mainImage`, `marble_df`, `marble_march`, `postProcess`, `rayPlane`, `raySphere4`, `render`, `render1`, `skyColor`, `sphere4Normal`, `tanh_approx`

- bufferReads: 0
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Cloudy crystal 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading、path tracing / ray tracing。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000146-fdlSDl-Cloudy_crystal/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/fdlSDl-Cloudy_crystal.md`
- Local folder: `assets/love-top-1000/000146-fdlSDl-Cloudy_crystal`
- Thumbnail: `assets/love-top-1000/000146-fdlSDl-Cloudy_crystal/thumbnail.jpg`
