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
```

## 简介

Orbital Flights 是一个单 Image pass 的地球轨道飞行 shader。它把地球、大气层、云层、太阳/月球遮挡和 8 条慢速镜头路径放进同一套空间尺度里，通过 Rayleigh/Mie 相位函数、云层贴图和 Kepler 轨道相机营造近地轨道电影感。

## 视觉理解

这是一个单 Image pass 的近地轨道飞行与大气渲染 shader，画面重点是地球曲率、云层、晨昏线、月球遮挡和慢速轨道镜头。学习上应归入“行星大气 / 云层贴图 / 轨道相机 / 键盘快进交互”，不是抽象太空纹理或分形图案。

原始标签包括：clouds, earth, space, planet, atmosphere, keplerorbit。

原始描述线索：Mouse to look around. The camera switches every 30 seconds, there are currently 8 different paths. It is meant to be slow pace / viewed at normal speed, but right arrow lets you fast forward.

## 代码理解与教学拆解

### 当前代码阅读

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

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：云、雾、烟与体积积分、Shader 内应用、小游戏、GUI 与文字系统、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

Orbital Flights 是一个单 Image pass 的地球轨道飞行 shader。它把地球、大气层、云层、太阳/月球遮挡和 8 条慢速镜头路径放进同一套空间尺度里，通过 Rayleigh/Mie 相位函数、云层贴图和 Kepler 轨道相机营造近地轨道电影感。

学习要点：
- 行星级空间先靠解析球体组织：地球、云层高度、大气层边界、月球和太阳方向必须处在同一尺度体系里。
- Rayleigh、Henyey-Greenstein 和 Cornette 相位函数分别服务蓝边大气、Mie 日辉和前向散射质感，不能只当作调色公式。
- 地影、月影、云影和云层贴图是独立遮挡关系，`earthShader` 的价值在于把大气、地表、云和阴影合并成可读画面。
- 镜头系统是半个作品：8 条 30 秒路径、Kepler orbit、ISS 路线、日出起飞和月球视角让算法变成轨道电影。
- 键盘右键只做时间快进，鼠标只偏移视线；交互设计服务观察慢镜头，不改变大气散射主结构。

练习方向：
- 第一阶段统一空间尺度。写地球球体、云层球壳和大气球壳的三层解析交点，用调试色显示每一层的进入/退出距离，确认地表、云层高度、大气边界、月球和太阳方向处在同一尺度体系里。
- 第二阶段拆散射相位。单独实现 Rayleigh 蓝边、Mie 日辉和 Cornette/Henyey-Greenstein 前向散射开关，比较它们对日出边缘、白色日辉和大气薄边的贡献。
- 第三阶段让云参与光照。给云层投射到地表/大气上，输出云贴图、云层遮挡、云影、地影和月影，避免云只像贴在球面上的白纹理。
- 第四阶段实现 `earthShader` 对照。分别关闭地表、云层、大气、地影/月影和曝光，观察完整行星画面由哪些遮挡与散射关系组成。
- 第五阶段写轨道相机。做一条 Kepler 轨道和一条手写 look-at 近景路径，并按 30 秒切换；加入鼠标视线偏移和快进时，确认交互只影响观察节奏。
- 第六阶段记录路径周期。录制或截图至少一个路径切换周期，标注日出边缘、云层近景、远轨道、ISS/Kepler 路径和月球视角各自展示的技术点。
- 第七阶段写工程化边界。当前是单 Image pass brute force；若做工程化，再考虑把大气或云层缓存到 buffer，但学习主线仍是空间尺度、相位函数和镜头路径。
- 第八阶段做尺度破坏测试。把云层高度、大气半径、月球距离或太阳方向故意调错，观察云贴地、厚边大气、阴影错位和镜头尺度崩坏，训练行星 shader 的单位感。
- 第九阶段做散射性能表。比较单 Image brute force、低步数散射、缓存天空/大气 LUT 三种思路，记录质量、速度和工程复杂度，作为轨道行星场景优化入口。
- 第十阶段准备前端长预览。为每条 30 秒路径抽 3 张关键帧，让静态知识库也能展示镜头系统，而不只依赖默认时刻截图。
- 增加 planetary-scale inspector。显示地球半径、云层球壳、大气边界、月球位置、太阳方向、ray 进入/退出距离和当前相机高度。
- 做散射/遮挡分层。分别展示 Rayleigh、Mie/HG、Cornette、地影、月影、云影、地表、云层贴图和最终 `earthShader` 合成。
- 建 camera-path timeline。展示 8 条 30 秒路径、Kepler/ISS/近景/日出/月球视角关键帧、鼠标 look 偏移和右键快进状态。
- 做尺度破坏对照。提供云层高度错误、大气半径错误、太阳方向错误、月球距离错误和正常值对比，帮助建立行星 shader 的单位感。
- 前端展示建议：提供 planetary shell viewer、scattering-phase graphs、earth/cloud/shadow layer toggles、camera-path keyframe strip、fast-forward/mouse state panel 和“轨道行星大气场景非抽象星云/分形图案”提示。

## 其他信息

### 可复用技巧

- 用解析球体交点、大气层高度和云层高度组织行星级空间尺度。
- 把 Rayleigh/Mie 相位函数、地影/月影和云影拆开，分别控制蓝边大气、日辉和云层遮挡。
- 用 Kepler orbit 和手写 look-at path 生成慢速轨道镜头，比自由相机更适合展示大尺度景观。
- 用键盘快进只改变时间推进，不破坏慢速镜头本身的构图节奏。
- 单 Image pass brute force 可以保留清晰结构，但如果工程化应考虑把大气或云层缓存到 buffer。

### 局限

- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的地球轨道飞行/大气渲染 shader。它主要依赖 keyboard 和一张噪声/云纹理，不需要 buffer feedback。
- 关键实现：代码把地球半径、月球、太阳方向、大气层、云层高度和云影都放在同一套空间尺度里。`RayleighScattering`、`HenyeyGreensteinPhaseFunction`、`CornetteSingleScatteringPhaseFunction`、`calc_Iv`、`earthShader` 负责大气散射、日辉、地影/月影和云影；`cloudMap`、`cloudTrace`、`cloudTraceFlat` 负责贴图云层与云影投射。
- 镜头系统：`get_earth_camera` 每 30 秒切换一个 camera path，共 8 条路线，包含 ISS 轨道、Kepler orbit、远近轨道、云层近景、日出起飞和月球视角；鼠标可偏移视线，右方向键通过 `key_state(KEY_RIGHT)` 做 5 倍快进。
- 学习价值：适合作为“真实尺度行星渲染 + 轨道镜头调度”的样本。后续做地球、云层、日出边缘、轨道相机、Kepler 路线和空间 slow cinematic 时优先索引。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“行星大气 / 云层贴图 / 轨道相机 / 键盘快进交互”。不归入 path tracing、SDF raymarch、分形折叠、流体模拟或多 pass feedback；源码注释也说明大气部分本可用 buffer 加速，但当前实现是单 Image pass brute force。
- 源码证据：`RayleighScattering`、`HenyeyGreensteinPhaseFunction` 和 `CornetteSingleScatteringPhaseFunction` 构成散射相位；`cloudMap`、`cloudTrace`、`cloudTraceFlat` 负责云层和云影；`earthShader` 汇总大气、地表、云、太阳/月影和曝光。
- 镜头证据：`kepler_eq_solve`、`kepler_orbit`、`get_earth_camera_path_kepler` 计算轨道路径，`get_earth_camera` 负责每 30 秒切换 8 条路线；`KEY_RIGHT` 只做 5 倍快进，不改变渲染算法。
- 运行要求：只有 keyboard 与一张云/噪声纹理输入，默认可预览为静态路径片段；完整学习时应观察至少一个 30 秒 path 切换周期，记录日出边缘、云层近景和月球视角的差异。
