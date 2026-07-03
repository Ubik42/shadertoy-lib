# Overcast Cloud

```yaml
id: tl33Rn
name: Overcast Cloud
author: blackjero
source_url: https://www.shadertoy.com/view/tl33Rn
local_folder: assets/love-top-1000/000144-tl33Rn-Overcast_Cloud
thumbnail: assets/love-top-1000/000144-tl33Rn-Overcast_Cloud/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/tl33Rn-Overcast_Cloud.md
```

## 视觉判断

初步视觉判断：Overcast Cloud 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；abstract-pattern: 抽象图案 / 程序纹理；fire-energy: 火焰 / 能量 / 发光体。

原始标签包括：sunset, cloud, lensflare, atmosphere, glory, overcast, fogbow, alligator, windowseat, afterburner。

原始描述线索：Trying to integrate clouds and atmosphere together, and a crude attempt at a cloud phase function with fogbow/glory. 3 cameras (sunset, afterburner, window seat) look around with mouse.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：1803
- GLSL 字节数：69962
- 主要函数名：`ApproximateSGIntegral`, `CloudPhaseFunction`, `CornetteSingleScatteringPhaseFunction`, `D_GGX`, `F_cooktorrance`, `F_schlick`, `G_neumann`, `HenyeyGreensteinPhaseFunction`, `RayleighScattering`, `SGDiffuseFitted`, `SGIrradianceFitted`, `add_light_contrib`, `add_sun_glow_and_flares`, `add_vec9`, `add_vec9_c`, `alligator6_12`, `applyFlyingCamera`, `atmEval_WithClouds`, `bump3y`, `calcCloudHeightMap_bufA`, `calcCloudsAndSky_bufB`, `calcFallOff`, `calcFinalImage`, `calc_Fr_c`, `calc_Fr_m`, `calc_Fr_r`, `calc_Isky_div_Is_approx`, `calc_Isky_div_Is_approx_per_wavelength`, `calc_alligator_noise`, `calc_alligator_noise_`, `calc_angle`, `calc_rho_atm_only`, `contrast`, `exp_decay`, `flare_noise1s`, `gForClouds`, `gPlaneCabin`, `gamma_correction`, `gamma_correction_itu`, `getCloudDensityAndDistance`, `getCloudDist`, `getCloudTraceRange`, `getFlyingCameraPath`, `getSunCenterUV`, `get_horizon_elevation`, `get_ray_elevation`, `get_view_dir`, `hash11`

- bufferReads: 0
- textureSamples: 0
- loops: 10
- noiseMentions: 9
- raymarchMentions: 0
- sdfMentions: 12
- lightingMentions: 19
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |

## 重写简介

Overcast Cloud 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、height-field / terrain tracing、procedural noise / fbm。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000144-tl33Rn-Overcast_Cloud/thumbnail.jpg
- no external media dependency detected
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tl33Rn-Overcast_Cloud.md`
- Local folder: `assets/love-top-1000/000144-tl33Rn-Overcast_Cloud`
- Thumbnail: `assets/love-top-1000/000144-tl33Rn-Overcast_Cloud/thumbnail.jpg`
