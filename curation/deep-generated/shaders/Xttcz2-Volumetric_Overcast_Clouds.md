# Volumetric Overcast Clouds

```yaml
id: Xttcz2
name: Volumetric Overcast Clouds
author: valentingalea
source_url: https://www.shadertoy.com/view/Xttcz2
local_folder: assets/love-top-1000/000130-Xttcz2-Volumetric_Overcast_Clouds
thumbnail: assets/love-top-1000/000130-Xttcz2-Volumetric_Overcast_Clouds/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Xttcz2-Volumetric_Overcast_Clouds.md
```

## 视觉判断

初步视觉判断：Volumetric Overcast Clouds 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：clouds, sky, volumetric, atmosphere。

原始描述线索：Volumetric Clouds Experiment - more info: https://github.com/valentingalea/shaderbox

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；texture-sampling: texture / media sampling。

- GLSL 行数：702
- GLSL 字节数：17781
- 主要函数名：`_name`, `band`, `checkboard_pattern`, `density_func`, `faceforward`, `fast_orthonormal_basis`, `hash`, `henyey_greenstein_phase_func`, `illuminate_volume`, `integrate_volume`, `intersect_plane`, `intersect_sphere`, `isotropic_phase_func`, `linear_to_srgb`, `main`, `mainImage`, `mod289`, `noise_iq`, `permute`, `rayleigh_phase_func`, `render`, `render_clouds`, `render_sky_color`, `rotate_2d`, `rotate_around_x`, `rotate_around_y`, `rotate_around_z`, `schlick_phase_func`, `setup_camera`, `setup_scene`, `snoise`, `srgb_to_linear`, `taylorInvSqrt`

- bufferReads: 0
- textureSamples: 1
- loops: 2
- noiseMentions: 20
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 6
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Volumetric Overcast Clouds 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、fractal iteration / folding、volumetric rendering。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000130-Xttcz2-Volumetric_Overcast_Clouds/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xttcz2-Volumetric_Overcast_Clouds.md`
- Local folder: `assets/love-top-1000/000130-Xttcz2-Volumetric_Overcast_Clouds`
- Thumbnail: `assets/love-top-1000/000130-Xttcz2-Volumetric_Overcast_Clouds/thumbnail.jpg`
