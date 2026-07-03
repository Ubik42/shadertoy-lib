# Shadertext proportional spacing

```yaml
id: 4s3XDn
name: Shadertext proportional spacing
author: Andre
source_url: https://www.shadertoy.com/view/4s3XDn
local_folder: assets/love-top-1000/000122-4s3XDn-Shadertext_proportional_spacing
thumbnail: assets/love-top-1000/000122-4s3XDn-Shadertext_proportional_spacing/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4s3XDn-Shadertext_proportional_spacing.md
```

## 视觉判断

初步视觉判断：Shadertext proportional spacing 主要归入 ui-text-game: 文字 / UI / 游戏。

原始标签包括：2d, text, distance, font。

原始描述线索：Proportional spacing version of my shadertext shader https://www.shadertoy.com/view/lddXzM

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm。

- GLSL 行数：770
- GLSL 字节数：22358
- 主要函数名：`AA`, `BB`, `CC`, `DD`, `EE`, `FF`, `GG`, `HH`, `II`, `JJ`, `KK`, `LL`, `MM`, `NN`, `OO`, `PP`, `QQ`, `RR`, `SS`, `TT`, `UU`, `VV`, `WW`, `XX`, `YY`, `ZZ`, `_00`, `_11`, `_22`, `_33`, `_44`, `_55`, `_66`, `_77`, `_88`, `_99`, `_i`, `_j`, `_l`, `_o`, `_u`, `aa`, `aa_old`, `aadd`, `and`, `bb`, `cc`, `clc`

- bufferReads: 0
- textureSamples: 0
- loops: 0
- noiseMentions: 2
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Shadertext proportional spacing 是一个文字、UI 或交互游戏类 shader。代码结构属于 single image pass，主要技术线索包括 SDF / distance field、procedural noise / fbm。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-4s3XDn-Shadertext_proportional_spacing/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4s3XDn-Shadertext_proportional_spacing.md`
- Local folder: `assets/love-top-1000/000122-4s3XDn-Shadertext_proportional_spacing`
- Thumbnail: `assets/love-top-1000/000122-4s3XDn-Shadertext_proportional_spacing/thumbnail.jpg`
