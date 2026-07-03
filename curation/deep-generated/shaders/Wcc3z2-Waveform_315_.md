# Waveform [315]

```yaml
id: Wcc3z2
name: Waveform [315]
author: Xor
source_url: https://www.shadertoy.com/view/Wcc3z2
local_folder: assets/love-top-1000/000146-Wcc3z2-Waveform_315_
thumbnail: assets/love-top-1000/000146-Wcc3z2-Waveform_315_/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Wcc3z2-Waveform_315_.md
```

## 视觉判断

初步视觉判断：Waveform [315] 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；fire-energy: 火焰 / 能量 / 发光体。

原始标签包括：color, abstract, glow, golf。

原始描述线索：Please fix Soundcloud support!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：36
- GLSL 字节数：1039
- 主要函数名：`mainImage`

- bufferReads: 0
- textureSamples: 1
- loops: 2
- noiseMentions: 0
- raymarchMentions: 3
- sdfMentions: 0
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Waveform [315] 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000146-Wcc3z2-Waveform_315_/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Wcc3z2-Waveform_315_.md`
- Local folder: `assets/love-top-1000/000146-Wcc3z2-Waveform_315_`
- Thumbnail: `assets/love-top-1000/000146-Wcc3z2-Waveform_315_/thumbnail.jpg`
