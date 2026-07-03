# No Man's Starfield

```yaml
id: MtcGDf
name: No Man's Starfield
author: marian42
source_url: https://www.shadertoy.com/view/MtcGDf
local_folder: assets/love-top-1000/000144-MtcGDf-No_Man_s_Starfield
thumbnail: assets/love-top-1000/000144-MtcGDf-No_Man_s_Starfield/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MtcGDf-No_Man_s_Starfield.md
```

## 视觉判断

初步视觉判断：No Man's Starfield 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理；fire-energy: 火焰 / 能量 / 发光体。

原始标签包括：noise, perlin, star, space, galaxy, stars, nebula, starfield。

原始描述线索：Flight through a starfield inspired by the galactic map in No Man's Sky

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。

- GLSL 行数：380
- GLSL 字节数：14864
- 主要函数名：`atan2`, `blendColors`, `getDistance`, `getNebulaColor`, `getRayDirection`, `getStarColor`, `getStarGlowColor`, `getStarPosition`, `getStarToRayVector`, `hasBlackHole`, `hasStar`, `hsv2rgb`, `initialize`, `mainImage`, `mod289`, `move`, `moveInsideBox`, `permute`, `rand`, `snoise`, `taylorInvSqrt`, `tilingNoise`

- bufferReads: 0
- textureSamples: 5
- loops: 3
- noiseMentions: 6
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

No Man's Starfield 是一个太空、星云或天体视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 procedural noise / fbm、lighting / material shading、texture / media sampling。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000144-MtcGDf-No_Man_s_Starfield/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MtcGDf-No_Man_s_Starfield.md`
- Local folder: `assets/love-top-1000/000144-MtcGDf-No_Man_s_Starfield`
- Thumbnail: `assets/love-top-1000/000144-MtcGDf-No_Man_s_Starfield/thumbnail.jpg`
