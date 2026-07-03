# SDF Tutorial 1 : box & balloon

```yaml
id: Xl2XWt
name: SDF Tutorial 1 : box & balloon
author: cabbibo
source_url: https://www.shadertoy.com/view/Xl2XWt
local_folder: assets/love-top-1000/000143-Xl2XWt-SDF_Tutorial_1_box_balloon
thumbnail: assets/love-top-1000/000143-Xl2XWt-SDF_Tutorial_1_box_balloon/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Xl2XWt-SDF_Tutorial_1_box_balloon.md
```

## 视觉判断

初步视觉判断：SDF Tutorial 1 : box & balloon 主要归入 terrain-nature: 地形 / 自然景观；geometry-sdf-demo: 程序几何 / SDF 示例；architecture-city: 建筑 / 城市 / 室内。

原始标签包括：sdf, tutorial, raytrace, humanreadable。

原始描述线索：Building a tutorial for shader toy that is understandable by mere mortals like me :) More Tutorials coming soon to http://tree.is Please comment for questions, concerns, or improvments! Also, hit me up @cabbibo, or @vrtree to chat about anything!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；audio-reactive: audio / sound reactive。

- GLSL 行数：937
- GLSL 字节数：33489
- 主要函数名：`calculateEyeRayTransformationMatrix`, `checkRayHit`, `colorTheWorld`, `doBackgroundColor`, `doBalloonColor`, `doBoxColor`, `getNormalOfSurface`, `mainImage`, `mapTheWorld`, `sdfBalloon`, `sdfBox`, `whichThingAmICloserTo`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 16
- lightingMentions: 11
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

SDF Tutorial 1 : box & balloon 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 SDF / distance field、fractal iteration / folding、lighting / material shading、path tracing / ray tracing。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000143-Xl2XWt-SDF_Tutorial_1_box_balloon/thumbnail.jpg
- no external media dependency detected
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xl2XWt-SDF_Tutorial_1_box_balloon.md`
- Local folder: `assets/love-top-1000/000143-Xl2XWt-SDF_Tutorial_1_box_balloon`
- Thumbnail: `assets/love-top-1000/000143-Xl2XWt-SDF_Tutorial_1_box_balloon/thumbnail.jpg`
