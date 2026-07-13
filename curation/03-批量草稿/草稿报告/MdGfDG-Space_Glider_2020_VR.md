# Space Glider 2020 VR

```yaml
id: MdGfDG
name: "Space Glider 2020 VR"
author: "scholarius"
source_url: https://www.shadertoy.com/view/MdGfDG
local_folder: assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR
thumbnail: assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/thumbnail.jpg
likes: 130
views: 14188
pass_pattern: "multi-buffer feedback renderer"
complexity: high
cluster_key: "cloud-sky-atmosphere / procedural-noise-fbm / buffered"
code_hash: 321433bf51957531
needs_deep_dive: true
```

## 重写简介

Space Glider 2020 VR 是一个自然景观场景，包含地形、天空或云层。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 procedural noise / fbm、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 keyboard、texture、volume 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 视觉分类

- cloud-sky-atmosphere: 云 / 天空 / 大气
- terrain-nature: 地形 / 自然景观
- space-astronomy: 太空 / 星云 / 行星
- geometry-sdf-demo: 程序几何 / SDF 示例
- abstract-pattern: 抽象图案 / 程序纹理
- ui-text-game: 文字 / UI / 游戏

## 技术分类

- procedural-noise-fbm: procedural noise / fbm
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
| Image | image | `image.glsl` | 2:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png<br>3:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer03.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 3:volume /media/a/aea6b99da1d53055107966b59ac5444fc8bc7b3ce2d0bbb6a4a3cbae1d97f3aa.bin<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 3:volume /media/a/aea6b99da1d53055107966b59ac5444fc8bc7b3ce2d0bbb6a4a3cbae1d97f3aa.bin<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:XdfGR8 |

- Pass 数：6
- Pass 类型：buffer x4, common x1, image x1
- 输入类型：buffer x14, keyboard x2, texture x2, volume x2

## 代码阅读摘要

- GLSL 行数：11456
- GLSL 字节数：408937
- 主要函数名：`B2bearing`, `Linfinity`, `NDF`, `NDFdisk`, `NDFintegral`, `NDFphase`, `aaa_box`, `aaa_cov`, `aaa_disk`, `aaa_hline`, `aaa_interval`, `aaa_interval2`, `aaa_line`, `aaa_rect`, `aaa_ring`, `aaa_step`, `aaa_step2`, `aaa_stipple`, `aaa_stipple2`, `aaa_vline`, `abs_d`, `ac_addr`, `ac_airmass_layer_a`, `ac_cvt_layer_shape`, `ac_eddington_lambda`, `ac_store`, `ac_tau50`, `ac_tau50_params`, `ac_transmittance`, `ac_transmittance_finite`, `ad_pace`, `ad_store`, `am_store`, `ap_store`, `arc_distance`, `asin2_d`, `asin_d`, `atan2_d`, `atan_d`, `atanh_d`, `atm_airmass_correction`, `atm_airmass_to_light`, `atm_box_skylight`, `atm_chapman50_h`, `atm_cloudbeta_d`, `atm_cloudnoise1`, `atm_cloudnoise1_d`, `atm_cloudnoise1_offs`

- bufferReads: 47
- textureSamples: 39
- loops: 38
- noiseMentions: 30
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 53
- derivativeMentions: 43

## 可复用模式

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 渲染与复查备注

- thumbnail: assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/thumbnail.jpg
- preview support limited by volume input
- large shader; manual follow-up recommended

## 权利与用途标记

- license-unknown

这些标记只用于后续训练、公开数据集、再分发或商业派生流程过滤；本项目当前阶段仍可做本地 AI 辅助阅读、归纳和个人理解笔记。

## 原始描述

You fly the 'Super-XR 7000' spaceplane around a small planet. Select a start location by pressing the corresponding key. After watching the transfer sequence you are free to go. Accompanying article: [url]http://www.thetenthplanet.de/archives/4519[/url]

## 原始标签

- game
- terrain
- simulation
- space
- primitives
- orbit
- starfield
- atmosphere
- pbr
- tonemap
- flight
- exposure
- spectral
- kepler

## 代码文件

| Pass | Type | File | Lines | Bytes | Read status |
|---|---|---|---:|---:|---|
| Image | image | `assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/image.glsl` | 1766 | 61796 | ok |
| Common | common | `assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/common.glsl` | 2962 | 102479 | ok |
| Buffer A | buffer | `assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/buffer_a.glsl` | 2622 | 93442 | ok |
| Buffer B | buffer | `assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/buffer_b.glsl` | 1528 | 60895 | ok |
| Buffer C | buffer | `assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/buffer_c.glsl` | 1070 | 35449 | ok |
| Buffer D | buffer | `assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/buffer_d.glsl` | 1508 | 54876 | ok |

<!-- generated by scripts/curate-shader-corpus.ts -->
