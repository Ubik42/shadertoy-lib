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
draft_source: curation/generated/shaders/MdGfDG-Space_Glider_2020_VR.md
```

## 视觉判断

初步视觉判断：Space Glider 2020 VR 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；terrain-nature: 地形 / 自然景观；space-astronomy: 太空 / 星云 / 行星；geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理；ui-text-game: 文字 / UI / 游戏。

原始标签包括：game, terrain, simulation, space, primitives, orbit, starfield, atmosphere, pbr, tonemap, flight, exposure, spectral, kepler。

原始描述线索：You fly the 'Super-XR 7000' spaceplane around a small planet. Select a start location by pressing the corresponding key. After watching the transfer sequence you are free to go. Accompanying article: [url]http://www.thetenthplanet.de/archives/4519[/url]

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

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

## 重写简介

Space Glider 2020 VR 是一个自然景观场景，包含地形、天空或云层。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 procedural noise / fbm、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 keyboard、texture、volume 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/thumbnail.jpg
- preview support limited by volume input
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

- 复查日期：2026-07-03
- 复查结论：这是一个把 Shadertoy 当“小型飞行模拟器 + 行星渲染器”使用的复杂案例，不应只按云层、地形或太空背景理解。`mainVR`、`VehicleState`、`PlanetState`、`Kepler` 轨道推进、地图模式、消息队列和成就检测都在 buffer 状态中持续演化。
- Pass 分工：Buffer A 负责游戏状态、飞行器状态、轨道/地形/输入处理与调试 buffer 显示；Buffer C/D 使用 volume noise 和大气采样缓存云层、散射、skylight、terrain/object atmosphere sample；Image 端通过 `render()`、`get_render_ray()`、`scene_raycast_terrain()`、`scene_raycast_objects()`、`ac_transmittance()` 等函数把地形、海面、天体、座舱/夜视和 VR 视角合成。
- 预览缺口：队列标成 visual-only 是合理的。它依赖 keyboard 启动/切换、volume 噪声、多个 buffer 的固定地址编码和可选 VR 入口；单帧默认预览只能看到某个初始状态，不能代表飞行、地图、起飞点选择和 VR 体验。
- 可复用价值：适合作为“把状态机塞进 RGBA buffer 的大型 shader 工程”样本，也适合作为行星大气散射、海面水下散射、Kepler 轨道/飞行器状态、VR ray 构造的参考。AI 生成类似效果时应拆成状态 buffer、地形/大气预计算 buffer、最终 shading 三层，不要试图压成单 pass。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已经完成质量审计，可作为“大型 Shadertoy 工程架构 / 行星飞行模拟 / VR 渲染入口”案例进入教学手册；当前 visual-only 状态是合理预览限制，不代表缺少核心资产。
- 技术定位：它不是单纯的太空背景或云层 shader，而是六段式工程。Common 定义 `VehicleState`、`PlanetState`、`Kepler`、大气和地形数据结构；Buffer A 负责 simulation/update logic；Buffer B 构建 terrain elevation model；Buffer C 处理 atmospheric scattering；Buffer D 主渲染地形、对象、海面/水下和大气；Image 做 postprocess、HMD/文字 overlay。
- 运行依赖判断：metadata 中 texture 和 volume 资源均标记为 `exists`，没有 missing media；预览限制来自 keyboard 输入、VR 入口、四个 buffer 的状态地址编码和 volume noise。它不属于 musicstream/audio 缺口。
- 预览风险：默认单帧可能只看到行星或初始菜单，不能代表起飞点选择、转移序列、自由飞行、地图/调试模式和 VR 视角。前端应把它标成“可静态视觉预览，但完整行为需交互状态驱动”。
- 教学练习：先画 pass 架构图并标出 A/B/C/D/Image 数据流；只读 Buffer A 的 `vs_pace_frame`、`ps_pace` 和 start position 逻辑理解状态机；再读 Buffer C/D 的 `scene_raycast_terrain`、`ac_transmittance`、`render` 和 `get_render_ray`；最后比较 Image 的普通输出与 `mainVR`/HMD overlay 路径。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MdGfDG-Space_Glider_2020_VR.md`
- Local folder: `assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR`
- Thumbnail: `assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/thumbnail.jpg`
