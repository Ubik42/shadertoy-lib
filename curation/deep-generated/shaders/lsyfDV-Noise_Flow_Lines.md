# Noise Flow Lines

```yaml
id: lsyfDV
name: Noise Flow Lines
author: Shane
source_url: https://www.shadertoy.com/view/lsyfDV
local_folder: assets/love-top-1000/000139-lsyfDV-Noise_Flow_Lines
thumbnail: assets/love-top-1000/000139-lsyfDV-Noise_Flow_Lines/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lsyfDV-Noise_Flow_Lines.md
```

## 视觉判断

初步视觉判断：Noise Flow Lines 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：noise, line, hair, fur, flow, field, fiber。

原始描述线索：Rendering noise flow field lines in realtime.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：355
- GLSL 字节数：15322
- 主要函数名：`distLine`, `fBm`, `gradN2D`, `hash22`, `hash22G`, `mainImage`

- bufferReads: 0
- textureSamples: 3
- loops: 3
- noiseMentions: 33
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Noise Flow Lines 是一个Noise Flow Lines 相关的程序视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 procedural noise / fbm、fractal iteration / folding、lighting / material shading、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000139-lsyfDV-Noise_Flow_Lines/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsyfDV-Noise_Flow_Lines.md`
- Local folder: `assets/love-top-1000/000139-lsyfDV-Noise_Flow_Lines`
- Thumbnail: `assets/love-top-1000/000139-lsyfDV-Noise_Flow_Lines/thumbnail.jpg`
