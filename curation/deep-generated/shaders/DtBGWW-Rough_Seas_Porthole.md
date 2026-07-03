# Rough Seas Porthole

```yaml
id: DtBGWW
name: Rough Seas Porthole
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/DtBGWW
local_folder: assets/love-top-1000/000122-DtBGWW-Rough_Seas_Porthole
thumbnail: assets/love-top-1000/000122-DtBGWW-Rough_Seas_Porthole/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/DtBGWW-Rough_Seas_Porthole.md
```

## 视觉判断

初步视觉判断：Rough Seas Porthole 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：3d, waves, raymarch, sound, sea, water, ocean, foam, rough, spray, porthole。

原始描述线索：Used my Rough Seas shader and added a cabin porthole, underwater effects, foam and distortion. Includes GPU Audio - rewind ⏪ the shader if it's not playing. The light dims when underwater, to give the impression of other portholes.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + sound，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：834
- GLSL 字节数：23679
- 主要函数名：`bubbles`, `bumpmap`, `cameraLocation`, `diffuse`, `distanceRayPoint`, `fader`, `fbm`, `getColour`, `getMaterial`, `getOffset`, `hash12i`, `hash13i`, `hash21`, `hash22i`, `hash33i`, `ihash21`, `length6`, `lightCab`, `lighting`, `mainImage`, `mainSound`, `map`, `mapCab`, `marchCabin`, `maxV2`, `minV2`, `multiFbm`, `noise`, `noise2D`, `normal`, `normalCab`, `nut`, `nutCut`, `oceanFundamental`, `rayMarchSea`, `roundedBox`, `sdTorusFlat`, `shadowCab`, `sky`, `surfFoam`, `underWaterAtTime`, `viewMat`, `waterPattern`, `waveDepth`

- bufferReads: 0
- textureSamples: 1
- loops: 11
- noiseMentions: 23
- raymarchMentions: 2
- sdfMentions: 6
- lightingMentions: 5
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | - |

## 重写简介

Rough Seas Porthole 是一个程序化水体或海面效果。代码结构属于 image + sound，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、Voronoi / cellular。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-DtBGWW-Rough_Seas_Porthole/thumbnail.jpg
- contains sound pass; visual-only renderer will not fully validate it

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/DtBGWW-Rough_Seas_Porthole.md`
- Local folder: `assets/love-top-1000/000122-DtBGWW-Rough_Seas_Porthole`
- Thumbnail: `assets/love-top-1000/000122-DtBGWW-Rough_Seas_Porthole/thumbnail.jpg`
