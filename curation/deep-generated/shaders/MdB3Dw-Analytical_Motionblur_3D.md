# Analytical Motionblur 3D

```yaml
id: MdB3Dw
name: Analytical Motionblur 3D
author: iq
source_url: https://www.shadertoy.com/view/MdB3Dw
local_folder: assets/love-top-1000/000145-MdB3Dw-Analytical_Motionblur_3D
thumbnail: assets/love-top-1000/000145-MdB3Dw-Analytical_Motionblur_3D/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MdB3Dw-Analytical_Motionblur_3D.md
```

## 视觉判断

初步视觉判断：Analytical Motionblur 3D 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例；architecture-city: 建筑 / 城市 / 室内；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：3d, blur, motionblur, motion, analytic。

原始描述线索：Analytic motion blur. A sphere is checked for intersection while moving linearly. The resulting equation is a quadratic in two parameters (distance and time), and returns the time coverage of the swept disk over the aperture of the camera for a given ray

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；simulation: simulation / iterative state；postprocess: postprocess / screen filter。

- GLSL 行数：156
- GLSL 字节数：5274
- 主要函数名：`getPosition`, `getVelocity`, `iSphere`, `mainImage`

- bufferReads: 0
- textureSamples: 0
- loops: 2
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

Analytical Motionblur 3D 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、path tracing / ray tracing、simulation / iterative state、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000145-MdB3Dw-Analytical_Motionblur_3D/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MdB3Dw-Analytical_Motionblur_3D.md`
- Local folder: `assets/love-top-1000/000145-MdB3Dw-Analytical_Motionblur_3D`
- Thumbnail: `assets/love-top-1000/000145-MdB3Dw-Analytical_Motionblur_3D/thumbnail.jpg`
