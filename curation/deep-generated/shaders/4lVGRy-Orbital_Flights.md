# Orbital Flights

```yaml
id: 4lVGRy
name: Orbital Flights
author: blackjero
source_url: https://www.shadertoy.com/view/4lVGRy
local_folder: assets/love-top-1000/000130-4lVGRy-Orbital_Flights
thumbnail: assets/love-top-1000/000130-4lVGRy-Orbital_Flights/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4lVGRy-Orbital_Flights.md
```

## 视觉判断

初步视觉判断：Orbital Flights 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：clouds, earth, space, planet, atmosphere, keplerorbit。

原始描述线索：Mouse to look around. The camera switches every 30 seconds, there are currently 8 different paths. It is meant to be slow pace / viewed at normal speed, but right arrow lets you fast forward.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：1342
- GLSL 字节数：45786
- 主要函数名：`CornetteSingleScatteringPhaseFunction`, `HenyeyGreensteinPhaseFunction`, `Ie_ie_params_init`, `RayleighScattering`, `add_vec6`, `bounce_time`, `calcFallOff`, `calc_Fr_m`, `calc_Fr_r`, `calc_Ie_shaderfunc`, `calc_Iv`, `calc_angle`, `calc_rho`, `cloudMap`, `cloudSphereMap`, `contrast`, `earthShader`, `fbm5_tiled_clouds`, `get_earth_camera`, `get_earth_camera_path_iss`, `get_tangent_point`, `grid3`, `hash11`, `hash32`, `ie_approx_S`, `in_earth_shadow`, `in_moon_shadow`, `kepler_eq_solve`, `kepler_orbit`, `kepler_orbit_calc_p`, `key_state`, `key_toggle`, `lensqr`, `lookat`, `mainImage`, `myreflect`, `noise1s`, `perp`, `pow2`, `pow3`, `pow4`, `powerful_scurve`, `project_on_line1`, `remap`, `rotate_around`, `rotate_with_angle`, `rotate_with_unit_vector`, `saturate`

- bufferReads: 0
- textureSamples: 6
- loops: 10
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 5
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>0:keyboard /presets/tex00.jpg | 0:4dfGRr |

## 重写简介

Orbital Flights 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000130-4lVGRy-Orbital_Flights/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的地球轨道飞行/大气渲染 shader。它主要依赖 keyboard 和一张噪声/云纹理，不需要 buffer feedback。
- 关键实现：代码把地球半径、月球、太阳方向、大气层、云层高度和云影都放在同一套空间尺度里。`RayleighScattering`、`HenyeyGreensteinPhaseFunction`、`CornetteSingleScatteringPhaseFunction`、`calc_Iv`、`earthShader` 负责大气散射、日辉、地影/月影和云影；`cloudMap`、`cloudTrace`、`cloudTraceFlat` 负责贴图云层与云影投射。
- 镜头系统：`get_earth_camera` 每 30 秒切换一个 camera path，共 8 条路线，包含 ISS 轨道、Kepler orbit、远近轨道、云层近景、日出起飞和月球视角；鼠标可偏移视线，右方向键通过 `key_state(KEY_RIGHT)` 做 5 倍快进。
- 学习价值：适合作为“真实尺度行星渲染 + 轨道镜头调度”的样本。后续做地球、云层、日出边缘、轨道相机、Kepler 路线和空间 slow cinematic 时优先索引。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4lVGRy-Orbital_Flights.md`
- Local folder: `assets/love-top-1000/000130-4lVGRy-Orbital_Flights`
- Thumbnail: `assets/love-top-1000/000130-4lVGRy-Orbital_Flights/thumbnail.jpg`
