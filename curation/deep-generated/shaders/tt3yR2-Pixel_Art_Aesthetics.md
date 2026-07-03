# Pixel Art Aesthetics

```yaml
id: tt3yR2
name: Pixel Art Aesthetics
author: ChrisK
source_url: https://www.shadertoy.com/view/tt3yR2
local_folder: assets/love-top-1000/000122-tt3yR2-Pixel_Art_Aesthetics
thumbnail: assets/love-top-1000/000122-tt3yR2-Pixel_Art_Aesthetics/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md
```

## 视觉判断

初步视觉判断：Pixel Art Aesthetics 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：3d, retro, pixelart。

原始描述线索：Attempting to render 3d geometry in the style of hand-drawn pixel art. Rotate the shapes with the mouse.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。

- GLSL 行数：428
- GLSL 字节数：14686
- 主要函数名：`ACESFilm`, `IntersectCone`, `IntersectSphere`, `IntersectUnitCube`, `IntersectXUnitCylinder`, `SlotMask_PixelPerfect`, `curveScreen`, `discardCorners`, `getSample`, `getScanline`, `getScreenColour`, `getrendersample`, `mainImage`, `rotate`

- bufferReads: 11
- textureSamples: 0
- loops: 0
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 1
- lightingMentions: 5
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

## 重写简介

Pixel Art Aesthetics 是一个Pixel Art Aesthetics 相关的程序视觉效果。代码结构属于 buffer + image，主要技术线索包括 lighting / material shading、temporal feedback / accumulation、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-tt3yR2-Pixel_Art_Aesthetics/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md`
- Local folder: `assets/love-top-1000/000122-tt3yR2-Pixel_Art_Aesthetics`
- Thumbnail: `assets/love-top-1000/000122-tt3yR2-Pixel_Art_Aesthetics/thumbnail.jpg`
