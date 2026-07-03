# Simpler dither godrays

```yaml
id: ltsyWl
name: Simpler dither godrays
author: ollj
source_url: https://www.shadertoy.com/view/ltsyWl
local_folder: assets/love-top-1000/000114-ltsyWl-Simpler_dither_godrays
thumbnail: assets/love-top-1000/000114-ltsyWl-Simpler_dither_godrays/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/ltsyWl-Simpler_dither_godrays.md
```

## 视觉判断

初步视觉判断：Simpler dither godrays 主要归入 abstract-pattern: 抽象图案 / 程序纹理；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：shadow, dither, godrays, halftone, eclipse, lightrays, dithering, crepuscular, bayer, differentiation, bufferlessdoubleimagebuffer。

原始描述线索：click for occluding crosshair fork of multi-sampling crepuscular-ity, dithered via Bayer https://www.shadertoy.com/view/4dyXWy - no buffers (Bayer matrix bitmap is very optional) - generalize to be more parametric, maybe?

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：211
- GLSL 字节数：8779
- 主要函数名：`B16`, `BA`, `GetBayerFromCoordLevel`, `bayer128`, `bayer16`, `bayer2`, `bayer32`, `bayer4`, `bayer64`, `bayer8`, `circle`, `iib`, `mainImage`, `populatePatternTable`, `sun`

- bufferReads: 0
- textureSamples: 1
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 1
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Simpler dither godrays 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding、volumetric rendering、lighting / material shading、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000114-ltsyWl-Simpler_dither_godrays/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ltsyWl-Simpler_dither_godrays.md`
- Local folder: `assets/love-top-1000/000114-ltsyWl-Simpler_dither_godrays`
- Thumbnail: `assets/love-top-1000/000114-ltsyWl-Simpler_dither_godrays/thumbnail.jpg`
