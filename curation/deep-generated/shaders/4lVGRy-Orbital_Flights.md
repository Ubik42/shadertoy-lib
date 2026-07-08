# Orbital Flights

```yaml
id: 4lVGRy
name: Orbital Flights
author: blackjero
source_url: https://www.shadertoy.com/view/4lVGRy
local_folder: assets/love-top-1000/000130-4lVGRy-Orbital_Flights
thumbnail: assets/love-top-1000/000130-4lVGRy-Orbital_Flights/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_orbital_atmosphere_camera_paths
draft_source: curation/generated/shaders/4lVGRy-Orbital_Flights.md
```

## 视觉判断

视觉判断：Orbital Flights 主要归入 planet-atmosphere: 行星 / 大气边缘；cloud-sky-atmosphere: 云层；space-astronomy: 近地轨道 / 月球 / 太阳光照。缩略图重点是地球曲率、云层、晨昏线和轨道飞行镜头，不是抽象太空纹理或分形图案。

原始标签包括：clouds, earth, space, planet, atmosphere, keplerorbit。

原始描述线索：Mouse to look around. The camera switches every 30 seconds, there are currently 8 different paths. It is meant to be slow pace / viewed at normal speed, but right arrow lets you fast forward.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：planet-atmosphere: analytic sphere / atmosphere scattering；volumetric-rendering: cloud layer / atmospheric integration；lighting-materials: Rayleigh/Mie phase functions, shadowing and exposure；camera-paths: Kepler orbit and cinematic path scheduling；texture-sampling: cloud/noise texture sampling；interaction: keyboard fast-forward and mouse look offset。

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

Orbital Flights 是一个单 Image pass 的地球轨道飞行 shader。它把地球、大气层、云层、太阳/月球遮挡和 8 条慢速镜头路径放进同一套空间尺度里，通过 Rayleigh/Mie 相位函数、云层贴图和 Kepler 轨道相机营造近地轨道电影感。

## 可复用技巧

- 用解析球体交点、大气层高度和云层高度组织行星级空间尺度。
- 把 Rayleigh/Mie 相位函数、地影/月影和云影拆开，分别控制蓝边大气、日辉和云层遮挡。
- 用 Kepler orbit 和手写 look-at path 生成慢速轨道镜头，比自由相机更适合展示大尺度景观。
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

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“行星大气 / 云层贴图 / 轨道相机 / 键盘快进交互”。不归入 path tracing、SDF raymarch、分形折叠、流体模拟或多 pass feedback；源码注释也说明大气部分本可用 buffer 加速，但当前实现是单 Image pass brute force。
- 源码证据：`RayleighScattering`、`HenyeyGreensteinPhaseFunction` 和 `CornetteSingleScatteringPhaseFunction` 构成散射相位；`cloudMap`、`cloudTrace`、`cloudTraceFlat` 负责云层和云影；`earthShader` 汇总大气、地表、云、太阳/月影和曝光。
- 镜头证据：`kepler_eq_solve`、`kepler_orbit`、`get_earth_camera_path_kepler` 计算轨道路径，`get_earth_camera` 负责每 30 秒切换 8 条路线；`KEY_RIGHT` 只做 5 倍快进，不改变渲染算法。
- 运行要求：只有 keyboard 与一张云/噪声纹理输入，默认可预览为静态路径片段；完整学习时应观察至少一个 30 秒 path 切换周期，记录日出边缘、云层近景和月球视角的差异。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4lVGRy-Orbital_Flights.md`
- Local folder: `assets/love-top-1000/000130-4lVGRy-Orbital_Flights`
- Thumbnail: `assets/love-top-1000/000130-4lVGRy-Orbital_Flights/thumbnail.jpg`
