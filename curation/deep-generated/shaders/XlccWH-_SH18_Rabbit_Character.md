# [SH18] Rabbit Character

```yaml
id: XlccWH
name: [SH18] Rabbit Character
author: fizzer
source_url: https://www.shadertoy.com/view/XlccWH
local_folder: assets/love-top-1000/000128-XlccWH-_SH18_Rabbit_Character
thumbnail: assets/love-top-1000/000128-XlccWH-_SH18_Rabbit_Character/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XlccWH-_SH18_Rabbit_Character.md
```

## 视觉判断

初步视觉判断：[SH18] Rabbit Character 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：sdf, cartoon, character, rabbit, sh18。

原始描述线索：I tried to create some kind of character using signed distance fields, and came up with this rabbit. This wasn't originally an SH18, but I decided to put it in (actually I hadn't realised that there is a new competition happening until after I made it).

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing。

- GLSL 行数：246
- GLSL 字节数：5715
- 主要函数名：`ambientOcclusion`, `cylinder`, `f`, `floordist`, `mainImage`, `rabdist`, `rotmat`, `sceneDist`, `sceneNorm`, `smax`, `smin`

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

[SH18] Rabbit Character 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、path tracing / ray tracing。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000128-XlccWH-_SH18_Rabbit_Character/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XlccWH-_SH18_Rabbit_Character.md`
- Local folder: `assets/love-top-1000/000128-XlccWH-_SH18_Rabbit_Character`
- Thumbnail: `assets/love-top-1000/000128-XlccWH-_SH18_Rabbit_Character/thumbnail.jpg`
