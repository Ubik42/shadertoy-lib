# Soap bubbles 2D

```yaml
id: llsSDf
name: Soap bubbles 2D
author: foxes
source_url: https://www.shadertoy.com/view/llsSDf
local_folder: assets/love-top-1000/000139-llsSDf-Soap_bubbles_2D
thumbnail: assets/love-top-1000/000139-llsSDf-Soap_bubbles_2D/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/llsSDf-Soap_bubbles_2D.md
```

## 视觉判断

初步视觉判断：Soap bubbles 2D 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：procedural, 2d, noise, sound, bubble, cells。

原始描述线索：It`s bubbles :)))

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + sound，复杂度为 medium。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。

- GLSL 行数：330
- GLSL 字节数：10143
- 主要函数名：`Cells`, `Instr1`, `Instr2`, `Instr3`, `PathPiano1`, `PathPiano2`, `booble`, `hash2`, `hash2a`, `hash4`, `hashNull`, `mainImage`, `mainSound`, `noise2`, `noise3`

- bufferReads: 0
- textureSamples: 0
- loops: 4
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
|  | image | `image.glsl` | - | - |
|  | sound | `sound.glsl` | - | - |

## 重写简介

Soap bubbles 2D 是一个Soap bubbles 2D 相关的程序视觉效果。代码结构属于 image + sound，主要技术线索包括 procedural noise / fbm、postprocess / screen filter、audio / sound reactive。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000139-llsSDf-Soap_bubbles_2D/thumbnail.jpg
- no external media dependency detected
- contains sound pass; visual-only renderer will not fully validate it

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/llsSDf-Soap_bubbles_2D.md`
- Local folder: `assets/love-top-1000/000139-llsSDf-Soap_bubbles_2D`
- Thumbnail: `assets/love-top-1000/000139-llsSDf-Soap_bubbles_2D/thumbnail.jpg`
