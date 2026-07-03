# Snub Polygon Raymarch Traversal

```yaml
id: W3V3zR
name: Snub Polygon Raymarch Traversal
author: Shane
source_url: https://www.shadertoy.com/view/W3V3zR
local_folder: assets/love-top-1000/000113-W3V3zR-Snub_Polygon_Raymarch_Traversal
thumbnail: assets/love-top-1000/000113-W3V3zR-Snub_Polygon_Raymarch_Traversal/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/W3V3zR-Snub_Polygon_Raymarch_Traversal.md
```

## 视觉判断

初步视觉判断：Snub Polygon Raymarch Traversal 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：sketch, draw, geometry, polygon, traversal, flyover, snub。

原始描述线索：Raymarch traversing a snub based 3,3,4,3,4 prism tessellation.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + common，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1173
- GLSL 字节数：34702
- 主要函数名：`bumpSurf3D`, `calcAO`, `cosDir`, `df`, `distLineS`, `distLineSF`, `doBumpMap`, `hash21`, `hash23`, `hm`, `mainImage`, `map`, `normal`, `opExtrusion`, `path`, `rayLine`, `render`, `rot2`, `sBoxS`, `sdOctahedron`, `sdPoly`, `sinNoise`, `smax`, `softShadow`, `tex3D`, `trace`, `uTone`

- bufferReads: 0
- textureSamples: 0
- loops: 12
- noiseMentions: 5
- raymarchMentions: 7
- sdfMentions: 22
- lightingMentions: 25
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

## 重写简介

Snub Polygon Raymarch Traversal 是一个以程序几何为核心的三维 shader。代码结构属于 image + common，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000113-W3V3zR-Snub_Polygon_Raymarch_Traversal/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/W3V3zR-Snub_Polygon_Raymarch_Traversal.md`
- Local folder: `assets/love-top-1000/000113-W3V3zR-Snub_Polygon_Raymarch_Traversal`
- Thumbnail: `assets/love-top-1000/000113-W3V3zR-Snub_Polygon_Raymarch_Traversal/thumbnail.jpg`
