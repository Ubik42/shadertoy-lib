# Wonderland

```yaml
id: W3fBR7
name: Wonderland
author: praveen
source_url: https://www.shadertoy.com/view/W3fBR7
local_folder: assets/love-top-1000/000128-W3fBR7-Wonderland
thumbnail: assets/love-top-1000/000128-W3fBR7-Wonderland/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/W3fBR7-Wonderland.md
```

## 视觉判断

初步视觉判断：Wonderland 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；terrain-nature: 地形 / 自然景观；fire-energy: 火焰 / 能量 / 发光体；architecture-city: 建筑 / 城市 / 室内。

原始标签包括：3d, clouds, cartoon, flower, glow, rainbow, castle, portal, trees, mushroom, character, mountain, bunny, girl, diorama, bifrost。

原始描述线索：Loosely based on Alice in Wonderland. All feedback super welcome — especially performance tips!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation。

- GLSL 行数：1712
- GLSL 字节数：50086
- 主要函数名：`_cos`, `_paintFace`, `_sin`, `calcAO`, `calcColor`, `calcNormal`, `calcSoftshadow`, `castRay`, `dot2`, `getBifrostColor`, `getGlow`, `getGroundHeight`, `getPositionInXZGrid`, `getRainbowColor`, `getSkyColor`, `hash11`, `hash12`, `hash13`, `hash22`, `iBox`, `mainImage`, `mainWorld`, `map`, `ndot`, `opElongate`, `opExtrusion`, `opLimitedRepetition`, `opRepetition`, `pMod2`, `pModPolar`, `paintBunny`, `paintCastleFacade`, `paintFace`, `paintFlowerFace`, `paintGirlDress`, `paintMushroomCap`, `portalWorld`, `portal_intersect`, `rayIntersectsBox`, `render`, `sdAlice`, `sdBattlement`, `sdBedFlower`, `sdBifrost`, `sdBox`, `sdBuidlingBlock`, `sdBunny`, `sdCapsule`

- bufferReads: 0
- textureSamples: 0
- loops: 8
- noiseMentions: 3
- raymarchMentions: 2
- sdfMentions: 141
- lightingMentions: 45
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Wonderland 是一个自然景观场景，包含地形、天空或云层。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、temporal feedback / accumulation。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000128-W3fBR7-Wonderland/thumbnail.jpg
- no external media dependency detected
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/W3fBR7-Wonderland.md`
- Local folder: `assets/love-top-1000/000128-W3fBR7-Wonderland`
- Thumbnail: `assets/love-top-1000/000128-W3fBR7-Wonderland/thumbnail.jpg`
