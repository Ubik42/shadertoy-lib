# grass field with blades

```yaml
id: dd2cWh
name: grass field with blades
author: MonterMan
source_url: https://www.shadertoy.com/view/dd2cWh
local_folder: assets/love-top-1000/000135-dd2cWh-grass_field_with_blades
thumbnail: assets/love-top-1000/000135-dd2cWh-grass_field_with_blades/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/dd2cWh-grass_field_with_blades.md
```

## 视觉判断

初步视觉判断：grass field with blades 主要归入 terrain-nature: 地形 / 自然景观；geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：grass。

原始描述线索：SDF-defined grass field. I want to make fields that are made up of solid individual grass blades. I think I got to a place where I'm happy with the result. changelog: 6/29/2023: added TAA to smooth out the aliasing.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：564
- GLSL 字节数：17511
- 主要函数名：`approxTerrainHeight`, `approxTerrainNormal`, `calcCameraMat`, `calcTerrainHeight`, `calcTerrainNormal`, `clipToBox`, `fbm`, `getSkyCol`, `halton23`, `hash12`, `hash32`, `hash42`, `mainImage`, `map`, `noise`, `opRepeat`, `opSubtraction`, `radicalInverse`, `rd2uv`, `rgb2yCoCg`, `rotate2d`, `sampleHistCatmullRom`, `sdCircle`, `sdGrassBlade`, `sdGrassBlade2d`, `sdSphere`, `yCoCg2rgb`

- bufferReads: 12
- textureSamples: 11
- loops: 9
- noiseMentions: 7
- raymarchMentions: 2
- sdfMentions: 10
- lightingMentions: 7
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer02.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |

## 重写简介

grass field with blades 是一个程序化自然地形或植被场景。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000135-dd2cWh-grass_field_with_blades/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dd2cWh-grass_field_with_blades.md`
- Local folder: `assets/love-top-1000/000135-dd2cWh-grass_field_with_blades`
- Thumbnail: `assets/love-top-1000/000135-dd2cWh-grass_field_with_blades/thumbnail.jpg`
