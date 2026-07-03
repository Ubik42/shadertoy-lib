# Windows 95

```yaml
id: XstXR2
name: Windows 95
author: ungzd
source_url: https://www.shadertoy.com/view/XstXR2
local_folder: assets/love-top-1000/000117-XstXR2-Windows_95
thumbnail: assets/love-top-1000/000117-XstXR2-Windows_95/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XstXR2-Windows_95.md
```

## 视觉判断

初步视觉判断：Windows 95 主要归入 water-ocean: 水体 / 海面。

原始标签包括：logo, windows, 90s, vaporwave, aesthetics, windows95, win95。

原始描述线索：Waving logo of Windows 95

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：basic-fragment-shader: 基础片元着色。

- GLSL 行数：113
- GLSL 字节数：3620
- 主要函数名：`frame`, `logo`, `mainImage`, `square`, `trail`, `trail_piece`, `wave_phase`

- bufferReads: 0
- textureSamples: 0
- loops: 0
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

Windows 95 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000117-XstXR2-Windows_95/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XstXR2-Windows_95.md`
- Local folder: `assets/love-top-1000/000117-XstXR2-Windows_95`
- Thumbnail: `assets/love-top-1000/000117-XstXR2-Windows_95/thumbnail.jpg`
