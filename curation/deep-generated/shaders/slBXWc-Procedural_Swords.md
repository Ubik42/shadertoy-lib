# Procedural Swords

```yaml
id: slBXWc
name: Procedural Swords
author: SnoopethDuckDuck
source_url: https://www.shadertoy.com/view/slBXWc
local_folder: assets/love-top-1000/000140-slBXWc-Procedural_Swords
thumbnail: assets/love-top-1000/000140-slBXWc-Procedural_Swords/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/slBXWc-Procedural_Swords.md
```

## 视觉判断

初步视觉判断：Procedural Swords 主要归入 abstract-pattern: 抽象图案 / 程序纹理；creature-character: 生物 / 角色 / 有机体；ui-text-game: 文字 / UI / 游戏。

原始标签包括：procedural, generative, sword, pixelart, cool, weapon, dawnbringer。

原始描述线索：This code forks from this: https://www.shadertoy.com/view/NlSSRV Rough explanation: https://medium.com/@snoopethduckduck/procedural-sword-generation-69b8b7bc197 Interactive version: https://snoopethduckduck.itch.io/sword-maker

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state。

- GLSL 行数：520
- GLSL 字节数：16762
- 主要函数名：`CA`, `Cell`, `chooseN`, `darkMap`, `handleMap`, `hasWhiteNeighbour`, `hash`, `hash1`, `hexTop`, `hexagon`, `isBlackOutlined`, `isExteriorCorner`, `isInteriorCorner`, `isIsolated`, `lightMap`, `mainImage`, `noise`, `prodNeighbours`, `randIndex`, `random`, `setDimGem`, `setDimHandle`, `stepHole`, `sumNeighbours`, `wasInDiagCorner`

- bufferReads: 4
- textureSamples: 0
- loops: 1
- noiseMentions: 19
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |

## 重写简介

Procedural Swords 是一个文字、UI 或交互游戏类 shader。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 procedural noise / fbm、Voronoi / cellular、temporal feedback / accumulation、simulation / iterative state。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-slBXWc-Procedural_Swords/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/slBXWc-Procedural_Swords.md`
- Local folder: `assets/love-top-1000/000140-slBXWc-Procedural_Swords`
- Thumbnail: `assets/love-top-1000/000140-slBXWc-Procedural_Swords/thumbnail.jpg`
