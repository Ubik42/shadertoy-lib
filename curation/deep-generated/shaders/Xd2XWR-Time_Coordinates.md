# Time Coordinates

```yaml
id: Xd2XWR
name: Time Coordinates
author: burito
source_url: https://www.shadertoy.com/view/Xd2XWR
local_folder: assets/love-top-1000/000139-Xd2XWR-Time_Coordinates
thumbnail: assets/love-top-1000/000139-Xd2XWR-Time_Coordinates/thumbnail.png
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Xd2XWR-Time_Coordinates.md
```

## 视觉判断

初步视觉判断：Time Coordinates 主要归入 creature-character: 生物 / 角色 / 有机体。

原始标签包括：drwho, timecoordinates。

原始描述线索：An experiment on smooth lines, and making things tick. I completed this offline, so the functions have "interesting" quirks. That line drawing function in particular is... special. But it works, and I figured it out in my head.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：lighting-materials: lighting / material shading。

- GLSL 行数：238
- GLSL 字节数：6494
- 主要函数名：`EvilLine`, `circle`, `circleFill`, `line`, `mainImage`, `rot`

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
|  | image | `image.glsl` | - | - |

## 重写简介

Time Coordinates 是一个Time Coordinates 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000139-Xd2XWR-Time_Coordinates/thumbnail.png
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xd2XWR-Time_Coordinates.md`
- Local folder: `assets/love-top-1000/000139-Xd2XWR-Time_Coordinates`
- Thumbnail: `assets/love-top-1000/000139-Xd2XWR-Time_Coordinates/thumbnail.png`
