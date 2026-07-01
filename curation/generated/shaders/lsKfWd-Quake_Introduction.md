# Quake / Introduction

```yaml
id: lsKfWd
name: "Quake / Introduction"
author: "adx"
source_url: https://www.shadertoy.com/view/lsKfWd
local_folder: assets/love-top-1000/000314-lsKfWd-Quake_Introduction
thumbnail: assets/love-top-1000/000314-lsKfWd-Quake_Introduction/thumbnail.jpg
likes: 314
views: 36378
pass_pattern: "multi-buffer feedback renderer"
complexity: high
cluster_key: "cloud-sky-atmosphere / raymarching / buffered"
code_hash: 4e29ccde054d5ff4
needs_deep_dive: true
```

## 重写简介

Quake / Introduction 是一个太空、星云或天体视觉效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、Voronoi / cellular。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 视觉分类

- cloud-sky-atmosphere: 云 / 天空 / 大气
- space-astronomy: 太空 / 星云 / 行星
- abstract-pattern: 抽象图案 / 程序纹理
- fire-energy: 火焰 / 能量 / 发光体
- fluid-smoke-particles: 流体 / 烟雾 / 粒子
- architecture-city: 建筑 / 城市 / 室内
- ui-text-game: 文字 / UI / 游戏
- postprocess-image: 后处理 / 图像滤镜

## 技术分类

- raymarching: raymarching / sphere tracing
- sdf-distance-field: SDF / distance field
- procedural-noise-fbm: procedural noise / fbm
- voronoi-cellular: Voronoi / cellular
- fractal-iteration: fractal iteration / folding
- volumetric-rendering: volumetric rendering
- lighting-materials: lighting / material shading
- path-ray-tracing: path tracing / ray tracing
- temporal-feedback: temporal feedback / accumulation
- simulation: simulation / iterative state
- postprocess: postprocess / screen filter
- audio-reactive: audio / sound reactive
- texture-sampling: texture / media sampling

## Pass 与资源

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>3:buffer /media/previz/buffer02.png<br>2:buffer /media/previz/buffer03.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer00.png<br>2:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer02.png<br>2:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png<br>1:buffer /media/previz/buffer02.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 3:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer03.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:XdfGR8 |

- Pass 数：6
- Pass 类型：buffer x4, common x1, image x1
- 输入类型：buffer x12, keyboard x1, texture x3

## 代码阅读摘要

- GLSL 行数：8314
- GLSL 字节数：292843
- 主要函数名：`Cellular2D`, `Cellular_weight_samples`, `FAST32_hash_2D_tile`, `FAST32_smooth_noise`, `accumulate`, `accumulate_lightmap`, `add_bevel`, `add_effects`, `add_knob`, `add_particles`, `add_targets`, `add_teleporter_effect`, `add_to_aabb`, `add_volumetrics`, `advance_time`, `align`, `apply_material`, `apply_motion_blur`, `around`, `assign`, `atlas_chain_bounds`, `atlas_mip0_bounds`, `bake_font`, `blue_noise`, `bounding_sphere`, `burn_xfade`, `checkersGrad`, `clear`, `clip_velocity`, `closest_point_on_segment`, `cluster_index`, `cmd`, `cmd_attack`, `cmd_center_view`, `cmd_look_down`, `cmd_look_left`, `cmd_look_right`, `cmd_look_up`, `cmd_menu`, `cmd_move_backward`, `cmd_move_down`, `cmd_move_forward`, `cmd_move_left`, `cmd_move_right`, `cmd_move_up`, `cmd_press`, `cmd_respawn`, `cmd_run`

- bufferReads: 30
- textureSamples: 1
- loops: 43
- noiseMentions: 88
- raymarchMentions: 0
- sdfMentions: 452
- lightingMentions: 37
- derivativeMentions: 18

## 可复用模式

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 渲染与复查备注

- thumbnail: assets/love-top-1000/000314-lsKfWd-Quake_Introduction/thumbnail.jpg
- large shader; manual follow-up recommended

## 权利与用途标记

- copyright-noted
- mit-like

这些标记只用于后续训练、公开数据集、再分发或商业派生流程过滤；本项目当前阶段仍可做本地 AI 辅助阅读、归纳和个人理解笔记。

## 原始描述

Quake (1996) starting area, ray-traced. Key map (Buffer A):[code] menu Tab/Esc resolution 1-5, +/- perf. info P move WASD/ZQSD/arrows/space fire E/F respawn Home/Bksp tex. filter T light shafts L[/code]Aim for the sky ;)

## 原始标签

- game
- text
- logo
- raytrace
- font
- start
- tribute
- quake
- lightmap

## 代码文件

| Pass | Type | File | Lines | Bytes | Read status |
|---|---|---|---:|---:|---|
| Image | image | `assets/love-top-1000/000314-lsKfWd-Quake_Introduction/image.glsl` | 1848 | 65177 | ok |
| Common | common | `assets/love-top-1000/000314-lsKfWd-Quake_Introduction/common.glsl` | 1399 | 43183 | ok |
| Buffer A | buffer | `assets/love-top-1000/000314-lsKfWd-Quake_Introduction/buffer_a.glsl` | 2221 | 87683 | ok |
| Buffer B | buffer | `assets/love-top-1000/000314-lsKfWd-Quake_Introduction/buffer_b.glsl` | 1549 | 52836 | ok |
| Buffer C | buffer | `assets/love-top-1000/000314-lsKfWd-Quake_Introduction/buffer_c.glsl` | 460 | 15357 | ok |
| Buffer D | buffer | `assets/love-top-1000/000314-lsKfWd-Quake_Introduction/buffer_d.glsl` | 837 | 28607 | ok |

<!-- generated by scripts/curate-shader-corpus.ts -->
