# Simple Greeble - Split4

```yaml
id: 4tXcRl
name: Simple Greeble - Split4
author: blackjero
source_url: https://www.shadertoy.com/view/4tXcRl
local_folder: assets/love-top-1000/000120-4tXcRl-Simple_Greeble_-_Split4
thumbnail: assets/love-top-1000/000120-4tXcRl-Simple_Greeble_-_Split4/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4tXcRl-Simple_Greeble_-_Split4.md
```

## 视觉判断

初步视觉判断：Simple Greeble - Split4 主要归入 space-astronomy: 太空 / 星云 / 行星；geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理；fire-energy: 火焰 / 能量 / 发光体。

原始标签包括：tech, tiles, greeble, split, laserbeam, deathstar, trench, shapegrammar, cineshader。

原始描述线索：Manual unroll of so called shape grammar split (for "man made" tech detail) applied to a rough procedural reconstruction of the first few seconds of the death star trench sequence. Mouse to look around (2 camera paths)

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter。

- GLSL 行数：1466
- GLSL 字节数：51434
- 主要函数名：`D_GGX`, `D_beckmann`, `D_blinn_phong`, `F_none`, `F_schlick`, `G_implicit`, `G_kelemen`, `G_neumann`, `Tprob2`, `Tprob2_int`, `Tprob2_int_inv`, `add_light_contrib`, `all_`, `black_body`, `box`, `build_onb`, `calc_angle`, `cdf`, `cdf_inv`, `chrominance`, `contrast`, `cubicstep`, `gamma_correction`, `gamma_correction_itu`, `getDist4`, `get_camera1_movie_dive`, `get_camera2`, `get_distances`, `hash21`, `hash22`, `hash32`, `hash42`, `inside`, `intersect_plane2_nx`, `intersect_plane2_nz`, `laser_heatmap`, `lasers`, `lensqr`, `linearstep`, `look_around_mouse_control`, `lookat`, `luminance`, `mainImage`, `maxcomp`, `mincomp`, `mm3`, `mm4`, `opI`

- bufferReads: 0
- textureSamples: 0
- loops: 4
- noiseMentions: 8
- raymarchMentions: 1
- sdfMentions: 0
- lightingMentions: 42
- derivativeMentions: 9

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Simple Greeble - Split4 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、fractal iteration / folding、volumetric rendering。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000120-4tXcRl-Simple_Greeble_-_Split4/thumbnail.jpg
- no external media dependency detected
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4tXcRl-Simple_Greeble_-_Split4.md`
- Local folder: `assets/love-top-1000/000120-4tXcRl-Simple_Greeble_-_Split4`
- Thumbnail: `assets/love-top-1000/000120-4tXcRl-Simple_Greeble_-_Split4/thumbnail.jpg`
