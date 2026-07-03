# Overcast Cloud

```yaml
id: tl33Rn
name: Overcast Cloud
author: blackjero
source_url: https://www.shadertoy.com/view/tl33Rn
local_folder: assets/love-top-1000/000144-tl33Rn-Overcast_Cloud
thumbnail: assets/love-top-1000/000144-tl33Rn-Overcast_Cloud/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_volumetric_raymarch
draft_source: curation/generated/shaders/tl33Rn-Overcast_Cloud.md
```

## 视觉判断

Overcast Cloud 是一个从飞机舷窗看云海的大气渲染 shader：窗框内部是厚重的低空云层、蓝天渐变、太阳方向散射，以及带 fogbow / glory 意图的云相函数效果。缩略图处于 cabin/window seat 镜头，外部云层有强烈体积感，内部舷窗边缘提供近景遮挡和尺度感。

原始标签包括：sunset, cloud, lensflare, atmosphere, glory, overcast, fogbow, alligator, windowseat, afterburner。

原始描述线索：Trying to integrate clouds and atmosphere together, and a crude attempt at a cloud phase function with fogbow/glory. 3 cameras (sunset, afterburner, window seat) look around with mouse.

原作者明确写了三个镜头：sunset、afterburner、window seat，并允许鼠标环视。这个条目应归入“大气 + 云层体积 + 机舱窗口合成”，不是水面或抽象纹理。

## 代码理解

代码结构是 common 宏入口驱动的 cloud cache + downsampled sky/cloud buffer + final composite，复杂度为 very high。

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

核心链路：

- `image.glsl`、`buffer_a.glsl`、`buffer_b.glsl` 只有宏名，真正实现都在 `common.glsl`；末尾把 `BUFFERA` 映射到 `calcCloudHeightMap_bufA`，`BUFFERB` 映射到 `calcCloudsAndSky_bufB`，`IMAGE` 映射到 `calcFinalImage`。
- `Buffer A` 生成并缓存云层高度贴图，用多层 `alligator6_12` 噪声写入 `xyz`，并通过 `Buffer B` 右上角写入的分辨率信息判断是否需要重算。
- `getCloudDist` 把世界点投到以当前坐标系为中心的 cloud texture 平面，采样高度贴图后构造 `cloud_start/cloud_end` 之间的云层距离场；`getCloudDensityAndDistance` 再把负距离转成密度。
- `getCloudTraceRange` 用地球、云层起止半径和视线求交，给云积分确定有效区间，避免无意义步进。
- `CloudPhaseFunction` 在 Henyey-Greenstein / Cornette 基础上手工叠加前向峰、trailing wave、fogbow 和 glory 色散，是视觉辨识度的关键函数。
- `Buffer B` 在降采样区域预计算 sky/cloud；`Image` pass 读取它做边缘 clamp 上采样，再叠加机舱窗口 SDF、太阳 glare / flare、Reinhard tonemap、vignette 和 ITU gamma。

## 重写简介

Overcast Cloud 可作为“高成本大气云层镜头”的综合案例。复刻时不要直接照搬 1800 行，而是拆成四层：云高度缓存、云层距离/密度函数、大气散射积分、前景窗口和镜头 flare 合成。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用 buffer 缓存云高度贴图，能把昂贵噪声从每次采样中移出去。
- 用球壳求交先给云层限定 trace range，是大气/云场性能优化的核心。
- 云 phase function 可以不只用单一 HG；手工加入 fogbow / glory 波纹能显著增强真实摄影感。
- 先低分辨率算 sky/cloud，再在 final pass clamp 上采样，是复杂云层 shader 的实用折中。
- 近景舷窗 SDF 能让大尺度云海有“人眼所在位置”的空间叙事。

## 局限

- 作者在注释里说明云层不是完整球面体积，而是按当前垂直相机位置参数化的 flat band，因此物理泛化能力有限。
- 成本很高，源码也写明总体开销 prohibitive；工程复用时需要降采样、缓存、减少积分步数或拆到 compute。
- 当前没有建模飞机对 glory 的投影阴影，高太阳高度下颜色也可能偏白/米色。
- thumbnail: assets/love-top-1000/000144-tl33Rn-Overcast_Cloud/thumbnail.jpg
- no external media dependency detected
- large shader; manual follow-up recommended

## 后续复查重点

- 可单独抽取 `CloudPhaseFunction`、`calcCloudHeightMap_bufA`、`atmEval_WithClouds` 三个技术页。
- 本地 viewer 需要验证三个 camera mode 和鼠标环视是否都能触发。
- 前端源码入口应跳到 `common.glsl` 末尾宏入口和云函数，而不是 `image.glsl` 的 `IMAGE` 占位。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tl33Rn-Overcast_Cloud.md`
- Local folder: `assets/love-top-1000/000144-tl33Rn-Overcast_Cloud`
- Thumbnail: `assets/love-top-1000/000144-tl33Rn-Overcast_Cloud/thumbnail.jpg`
