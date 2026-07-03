# Haunted Forest

```yaml
id: 4dl3z7
name: Haunted Forest
author: frankenburgh
source_url: https://www.shadertoy.com/view/4dl3z7
local_folder: assets/love-top-1000/000116-4dl3z7-Haunted_Forest
thumbnail: assets/love-top-1000/000116-4dl3z7-Haunted_Forest/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4dl3z7-Haunted_Forest.md
```

## 视觉判断

初步视觉判断：Haunted Forest 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；terrain-nature: 地形 / 自然景观；space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：clouds, dof, sky, fog, tree, forest, stars, moon。

原始描述线索：Some 'naked' trees in a dark, foggy moonshine with flickering stars... Sorry, trees are only 2d objects and 'hard' coded. Some DOF at front-trees.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。

- GLSL 行数：332
- GLSL 字节数：11126
- 主要函数名：`branch`, `fbm`, `fir`, `hash`, `mainImage`, `noise`, `tree1`, `tree2`, `trunk`

- bufferReads: 0
- textureSamples: 13
- loops: 4
- noiseMentions: 32
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
|  | image | `image.glsl` | 0:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg | - |

## 重写简介

Haunted Forest 是一个自然景观场景，包含地形、天空或云层。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-4dl3z7-Haunted_Forest/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4dl3z7-Haunted_Forest.md`
- Local folder: `assets/love-top-1000/000116-4dl3z7-Haunted_Forest`
- Thumbnail: `assets/love-top-1000/000116-4dl3z7-Haunted_Forest/thumbnail.jpg`
