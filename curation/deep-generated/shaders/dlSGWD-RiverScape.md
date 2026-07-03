# RiverScape

```yaml
id: dlSGWD
name: RiverScape
author: XT95
source_url: https://www.shadertoy.com/view/dlSGWD
local_folder: assets/love-top-1000/000119-dlSGWD-RiverScape
thumbnail: assets/love-top-1000/000119-dlSGWD-RiverScape/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/dlSGWD-RiverScape.md
```

## 视觉判断

初步视觉判断：RiverScape 主要归入 water-ocean: 水体 / 海面；fractal-form: 分形形体；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：water, pathtracing, rocks, calanque。

原始描述线索：Another pathtraced Calanque!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：586
- GLSL 字节数：15271
- 主要函数名：`ACES`, `Fresnel`, `cosineSampleHemisphere`, `displacement`, `fractal`, `frand`, `frand2`, `frand3`, `hash`, `hash3`, `mainImage`, `map`, `moisture`, `noise`, `noised`, `normal`, `pathtrace`, `phaseFunction`, `rand`, `rock`, `rock_albedo`, `rot`, `sampleRockBRDF`, `sampleWaterBSDF`, `skyColor`, `slice`, `smax`, `smin`, `srand`, `trace`, `trace2`, `water`

- bufferReads: 0
- textureSamples: 2
- loops: 6
- noiseMentions: 16
- raymarchMentions: 0
- sdfMentions: 9
- lightingMentions: 4
- derivativeMentions: 6

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

RiverScape 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、procedural noise / fbm、fractal iteration / folding、volumetric rendering。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-dlSGWD-RiverScape/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dlSGWD-RiverScape.md`
- Local folder: `assets/love-top-1000/000119-dlSGWD-RiverScape`
- Thumbnail: `assets/love-top-1000/000119-dlSGWD-RiverScape/thumbnail.jpg`
