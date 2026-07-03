# Abandoned Construction

```yaml
id: wdVGD3
name: Abandoned Construction
author: Shane
source_url: https://www.shadertoy.com/view/wdVGD3
local_folder: assets/love-top-1000/000124-wdVGD3-Abandoned_Construction
thumbnail: assets/love-top-1000/000124-wdVGD3-Abandoned_Construction/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/wdVGD3-Abandoned_Construction.md
```

## 视觉判断

初步视觉判断：Abandoned Construction 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：raymarching, grid, pattern, block, sand, herringbone。

原始描述线索：Flying through an extruded structure produced via an underlying herringbone block pattern.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1040
- GLSL 字节数：38706
- 主要函数名：`bumpSurf3D`, `calcAO`, `doBumpMap`, `fBm`, `getMist`, `getSky`, `gradN2D`, `hash`, `hash22`, `hash22B`, `hash31`, `herringbone3D`, `hm`, `mainImage`, `map`, `n2D`, `n2D3G`, `n2DS`, `n3D`, `noise3D`, `normal`, `opExtrusion`, `path`, `rot2`, `sBox`, `sBoxS`, `skewXY`, `smax`, `smin`, `softShadow`, `surfFunc`, `tex3D`, `trace`, `unskewXY`

- bufferReads: 0
- textureSamples: 1
- loops: 5
- noiseMentions: 31
- raymarchMentions: 0
- sdfMentions: 17
- lightingMentions: 28
- derivativeMentions: 7

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/79520a3d3a0f4d3caa440802ef4362e99d54e12b1392973e4ea321840970a88a.jpg | 0:4dfGRr |

## 重写简介

Abandoned Construction 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、height-field / terrain tracing、procedural noise / fbm。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000124-wdVGD3-Abandoned_Construction/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wdVGD3-Abandoned_Construction.md`
- Local folder: `assets/love-top-1000/000124-wdVGD3-Abandoned_Construction`
- Thumbnail: `assets/love-top-1000/000124-wdVGD3-Abandoned_Construction/thumbnail.jpg`
