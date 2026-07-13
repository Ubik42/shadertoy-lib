# Space Glider 2020 VR

```yaml
id: MdGfDG
name: Space Glider 2020 VR
author: scholarius
source_url: https://www.shadertoy.com/view/MdGfDG
local_folder: assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR
thumbnail: assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Space Glider 2020 VR 是一个把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程。Common 定义飞行器、行星、轨道、大气和地形数据结构；Buffer A 维护飞行/输入/状态逻辑；后续 buffer 缓存地形、大气和云层采样；Image pass 合成地形、海面、天体、座舱、夜视和 VR 视角。它适合作为“复杂 shader 工程组织 / 行星飞行模拟 / 多 buffer 状态系统”的高阶案例。

## 视觉理解

这是一个大型 Shadertoy 工程案例，本质是“小型飞行模拟器 + 行星渲染器 + VR 入口”。学习上应围绕 `VehicleState`、`PlanetState`、Kepler 轨道、地形高度、云层/大气缓存、座舱/夜视和多 buffer 状态组织展开，不应只按云、地形或太空背景归类。

原始标签包括：game, terrain, simulation, space, primitives, orbit, starfield, atmosphere, pbr, tonemap, flight, exposure, spectral, kepler。

原始描述线索：You fly the 'Super-XR 7000' spaceplane around a small planet. Select a start location by pressing the corresponding key. After watching the transfer sequence you are free to go. Accompanying article: [url]http://www.thetenthplanet.de/archives/4519[/url]

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling；interaction-state: keyboard / VR / shader state machine。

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

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png<br>3:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer03.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 3:volume /media/a/aea6b99da1d53055107966b59ac5444fc8bc7b3ce2d0bbb6a4a3cbae1d97f3aa.bin<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 3:volume /media/a/aea6b99da1d53055107966b59ac5444fc8bc7b3ce2d0bbb6a4a3cbae1d97f3aa.bin<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:XdfGR8 |

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：星空、星云、行星与宇宙尺度、云、雾、烟与体积积分、Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、地形、山谷、沙漠与自然场景。难度 5，定位：综合案例。

学习说明：

Space Glider 2020 VR 是一个把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程。Common 定义飞行器、行星、轨道、大气和地形数据结构；Buffer A 维护飞行/输入/状态逻辑；后续 buffer 缓存地形、大气和云层采样；Image pass 合成地形、海面、天体、座舱、夜视和 VR 视角。它适合作为“复杂 shader 工程组织 / 行星飞行模拟 / 多 buffer 状态系统”的高阶案例。

学习要点：
- `VehicleState`、`PlanetState`、Kepler 轨道、大气和地形结构体是大型 shader 工程可维护性的核心。
- Buffer A 维护飞行器、输入和状态机，后续 buffer 缓存地形、大气与云层，Image/HMD 只负责最终呈现。
- 体积噪声和大气采样是行星渲染的资源层，不能把整个工程简化成普通云/地形 shader。
- VR、座舱、夜视和文字 overlay 属于最终渲染层，应和底层模拟状态分开阅读。

练习方向：
- 第一阶段画 pass 架构图。把 Common、Buffer A、Buffer B、Buffer C、Buffer D、Image 和 mainVR/HMD 路径画成数据流，标清状态、地形、大气、主渲染、后期、文字 overlay 和 VR 入口的职责。
- 第二阶段只读 Buffer A 的模拟层。追 `VehicleState`、起点选择、键盘输入、地图/调试模式、Kepler/轨道推进和状态写回，先理解这个 shader 如何把持久状态塞进固定地址 buffer。
- 第三阶段只读地形/大气缓存层。分别标出 terrain elevation、cloud/atmosphere sample、transmittance、skylight、terrain/object atmosphere sample 的生成和消费关系，避免把 volume 噪声误认为单纯云贴图。
- 第四阶段进入最终渲染层。对比普通 Image 输出、VR/HMD 输出、座舱、夜视、文字 overlay 和调试 buffer 显示路径，记录哪些是底层模拟，哪些只是最终显示模式。
- 第五阶段做一个小型状态 buffer 原型。保存位置、速度、姿态、当前模式和时间戳，由渲染 pass 读取显示一个简化飞行器；这个原型能把大型工程里的状态机思想抽出来练习。
- 最后写清预览边界：默认单帧不能代表起飞点选择、自由飞行、地图模式、键盘控制和 VR 体验。它是大型 Shadertoy 工程架构案例，不是普通行星背景或云层 shader。

### 学习拆解与前端展示补充

- 这篇应作为大型 Shadertoy 工程架构案例。前端要先给 Common、Buffer A、Buffer B、Buffer C、Buffer D、Image、mainVR/HMD 的数据流图，而不是从某个云层或行星截图开始。
- 状态层要单独展示：`VehicleState`、`PlanetState`、Kepler 轨道、起点选择、键盘输入、地图/调试模式、状态写回地址。Buffer A 是 simulation/update layer，不是渲染 pass。
- 地形/大气缓存层要分清：terrain elevation、cloud/atmosphere sample、transmittance、skylight、terrain/object atmosphere sample 的生成和消费关系。体积噪声是资源层，不是单纯云贴图。
- 最终渲染层要对照普通 Image、VR/HMD、座舱、夜视、文字 overlay 和调试 buffer 显示。前端应标注默认单帧不能代表起飞点选择、转移序列、自由飞行和 VR 体验。
- 前端展示建议：做成“Space Glider 大型工程拆解页”，包含 pass 架构图、状态 buffer 原型、地形/大气缓存、最终渲染路径、VR/HMD 输出、交互预览边界和体积资源状态。

## 其他信息

### 可复用技巧

- 用结构体拆 `VehicleState`、`PlanetState`、轨道、大气和地形状态，比全局变量堆叠更适合大型 shader。
- Buffer A 维护飞行与输入逻辑，地形/大气/云层缓存拆到后续 buffer，能降低最终 pass 复杂度。
- Kepler 轨道和行星状态共用同一尺度，有助于镜头、天体、地形和大气对齐。
- VR / 座舱 / 夜视是最终渲染层，不应污染底层模拟和地形数据结构。
- 教学拆解应先画 pass 图和状态结构，再读具体的地形或云层函数。

### 局限

- 本地预览需要正确绑定体积纹理；缺失时行星、云层或空间尺度参照会明显退化。
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 二次复查记录

- 复查日期：2026-07-03
- 复查结论：这是一个把 Shadertoy 当“小型飞行模拟器 + 行星渲染器”使用的复杂案例，不应只按云层、地形或太空背景理解。`mainVR`、`VehicleState`、`PlanetState`、`Kepler` 轨道推进、地图模式、消息队列和成就检测都在 buffer 状态中持续演化。
- Pass 分工：Buffer A 负责游戏状态、飞行器状态、轨道/地形/输入处理与调试 buffer 显示；Buffer C/D 使用 volume noise 和大气采样缓存云层、散射、skylight、terrain/object atmosphere sample；Image 端通过 `render()`、`get_render_ray()`、`scene_raycast_terrain()`、`scene_raycast_objects()`、`ac_transmittance()` 等函数把地形、海面、天体、座舱/夜视和 VR 视角合成。
- 预览缺口：队列标成 visual-only 是合理的。它依赖 keyboard 启动/切换、volume 噪声、多个 buffer 的固定地址编码和可选 VR 入口；单帧默认预览只能看到某个初始状态，不能代表飞行、地图、起飞点选择和 VR 体验。
- 可复用价值：适合作为“把状态机塞进 RGBA buffer 的大型 shader 工程”样本，也适合作为行星大气散射、海面水下散射、Kepler 轨道/飞行器状态、VR ray 构造的参考。AI 生成类似效果时应拆成状态 buffer、地形/大气预计算 buffer、最终 shading 三层，不要试图压成单 pass。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已经完成质量审计，可作为“大型 Shadertoy 工程架构 / 行星飞行模拟 / VR 渲染入口”案例进入教学手册；当前 visual-only 状态是合理预览限制，不代表缺少核心资产。
- 技术定位：它不是单纯的太空背景或云层 shader，而是六段式工程。Common 定义 `VehicleState`、`PlanetState`、`Kepler`、大气和地形数据结构；Buffer A 负责 simulation/update logic；Buffer B 构建 terrain elevation model；Buffer C 处理 atmospheric scattering；Buffer D 主渲染地形、对象、海面/水下和大气；Image 做 postprocess、HMD/文字 overlay。
- 运行依赖判断：metadata 中 texture 和 volume 资源均标记为 `exists`，没有 missing media；预览限制来自 keyboard 输入、VR 入口、四个 buffer 的状态地址编码和 volume noise。它不属于 musicstream/audio 缺口。
- 预览风险：默认单帧可能只看到行星或初始菜单，不能代表起飞点选择、转移序列、自由飞行、地图/调试模式和 VR 视角。前端应把它标成“可静态视觉预览，但完整行为需交互状态驱动”。
- 教学练习：先画 pass 架构图并标出 A/B/C/D/Image 数据流；只读 Buffer A 的 `vs_pace_frame`、`ps_pace` 和 start position 逻辑理解状态机；再读 Buffer C/D 的 `scene_raycast_terrain`、`ac_transmittance`、`render` 和 `get_render_ray`；最后比较 Image 的普通输出与 `mainVR`/HMD overlay 路径。
