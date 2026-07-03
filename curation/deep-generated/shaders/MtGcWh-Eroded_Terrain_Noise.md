# Eroded Terrain Noise

```yaml
id: MtGcWh
name: Eroded Terrain Noise
author: clayjohn
source_url: https://www.shadertoy.com/view/MtGcWh
local_folder: assets/love-top-1000/000125-MtGcWh-Eroded_Terrain_Noise
thumbnail: assets/love-top-1000/000125-MtGcWh-Eroded_Terrain_Noise/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MtGcWh-Eroded_Terrain_Noise.md
```

## 视觉判断

初步视觉判断：Eroded Terrain Noise 主要归入 terrain-nature: 地形 / 自然景观；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：noise, raytrace, derivative, erosion。

原始描述线索：This is an experiment in generating noise that looks like eroded terrain. comment "#define HEIGHTMAP" to see 3D visualization. Uncomment "#define SHADED" to apply basic lighting and colour to the heightmap

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；texture-sampling: texture / media sampling。

- GLSL 行数：249
- GLSL 字节数：8816
- 主要函数名：`erosion`, `hash`, `lerp`, `mainImage`, `map`, `march`, `mountain`, `noised`

- bufferReads: 0
- textureSamples: 5
- loops: 5
- noiseMentions: 25
- raymarchMentions: 2
- sdfMentions: 2
- lightingMentions: 1
- derivativeMentions: 10

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

## 重写简介

Eroded Terrain Noise 是一个程序化自然地形或植被场景。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、Voronoi / cellular。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-MtGcWh-Eroded_Terrain_Noise/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MtGcWh-Eroded_Terrain_Noise.md`
- Local folder: `assets/love-top-1000/000125-MtGcWh-Eroded_Terrain_Noise`
- Thumbnail: `assets/love-top-1000/000125-MtGcWh-Eroded_Terrain_Noise/thumbnail.jpg`
