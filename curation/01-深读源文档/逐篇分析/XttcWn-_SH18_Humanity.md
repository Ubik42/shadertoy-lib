# [SH18] Humanity

```yaml
id: XttcWn
name: [SH18] Humanity
author: davidar
source_url: https://www.shadertoy.com/view/XttcWn
local_folder: assets/love-top-1000/000120-XttcWn-_SH18_Humanity
thumbnail: assets/love-top-1000/000120-XttcWn-_SH18_Humanity/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_global_ecology_simulation
```

## 简介

[SH18] Humanity 是一个全球尺度生态/气候叙事模拟。Buffer A 维护 plate id、uplift、height 和 flow accumulation；Buffer B 计算气压、温度和风场；Buffer C 做风驱动水汽、降水和 CO2 平流；Buffer D 做 soil moisture、vegetation、prey、predator 和 human colonisation；Image pass 按时间线切换地图展开、球体重包裹和多种可视化层。musicstream 是外部配乐元数据，本地 GLSL 未采样音频。

## 视觉理解

这是一个全球尺度生态/气候叙事模拟，主线是板块抬升与侵蚀、气压/温度/风场、水汽和 CO2 平流、生态种群以及人类扩张的多 buffer 系统。它应作为“科学叙事 + 多场模拟 + 交互可视化层”学习，水体、城市和生命都只是地球系统中的子层。

原始标签包括：game, simulation, global, earth, wind, human, erosion, predator, prey, ecology, climate, sh18, tectonic。

原始描述线索：A short story about humanity, from a global perspective. Followed by a minigame in the spirit of SimEarth (see below to enable). Restart to sync music. Read the comment at the top of the code for commentary and instructions.

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；keyboard-interaction: keyboard interaction；texture-sampling: texture / media sampling。

- GLSL 行数：1465
- GLSL 字节数：48668
- 主要函数名：`FBM`, `Noise`, `background`, `climate`, `craters`, `density`, `edge`, `fromlatlon`, `getPosition`, `getVelocity`, `hash11`, `hash12`, `hash13`, `hash21`, `hash22`, `hash23`, `hash31`, `hash32`, `hash33`, `hash41`, `hash42`, `hash43`, `hash44`, `in_scatter`, `mainImage`, `map`, `map_co2`, `map_flow`, `map_land`, `map_life`, `map_night`, `map_plates`, `map_rivers`, `map_sat`, `map_temp`, `marble`, `move`, `mslp`, `network`, `normpdf`, `ocean_depth`, `offset`, `optic`, `pass1`, `pass2`, `pass3`, `pass4`, `phase_mie`

- bufferReads: 3
- textureSamples: 25
- loops: 14
- noiseMentions: 28
- raymarchMentions: 0
- sdfMentions: 19
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:musicstream https://soundcloud.com/john-murphy-composer/adagio-in-d-minor-2014 | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:XdfGR8 |

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：星空、星云、行星与宇宙尺度、多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、云、雾、烟与体积积分。难度 5，定位：综合案例。

学习说明：

[SH18] Humanity 是一个全球尺度生态/气候叙事模拟。Buffer A 维护 plate id、uplift、height 和 flow accumulation；Buffer B 计算气压、温度和风场；Buffer C 做风驱动水汽、降水和 CO2 平流；Buffer D 做 soil moisture、vegetation、prey、predator 和 human colonisation；Image pass 按时间线切换地图展开、球体重包裹和多种可视化层。musicstream 是外部配乐元数据，本地 GLSL 未采样音频。

学习要点：
- Buffer A/B/C/D 分别承担地形水文、气压温度风、水汽 CO2 平流、生态种群与人类扩张，不应混成一个普通贴图 pass。
- Image pass 按时间线切换地图展开、球体重包裹、可视化层和叙事镜头，是科学模拟结果的展示层。
- 键盘可视化层适合大型模拟调试，可直接查看 CO2、wind、life、river、plates 等中间场。
- musicstream 只是外部配乐元数据，本地 GLSL 主路径未采样音频，不应归为音频响应 shader。

练习方向：
- 第一阶段先做状态字典。把 Buffer A/B/C/D 的 RGBA 含义整理成表格：plate id/uplift/height/flow、pressure/temp/wind、moisture/rain/CO2、vegetation/prey/predator/human，并为每个通道做独立调试色。
- 第二阶段单独复刻地形层。只运行 Buffer A 的板块、uplift、高度和 flow accumulation，导出高度图、河流汇流图和板块 id 图，确认地球系统叙事的基础不是最终贴图而是可持续更新的状态场。
- 第三阶段复刻气候层。让地形高度影响温度、气压和风，再让风驱动水汽或降水，观察山脉、海陆和纬度如何改变气候分布；这一步重点不是物理精确，而是跨场因果是否可解释。
- 第四阶段复刻生态层。让 soil moisture、temperature 和 rainfall 控制 vegetation，再让 prey/predator/human 在 Buffer D 中演化，记录生态变量如何从环境场派生，而不是凭空动画。
- 第五阶段做最小跨 pass 链路。地形高度影响降水，降水影响植被，植被和人口影响 CO2 或夜间灯光，用最少变量走完整条链，帮助读者理解四个 buffer 为什么要拆开。
- 第六阶段整理 Image pass 可视化层。为 CO2、wind、life、river、plates、sphere/map 等键盘层建立截图清单，用中间场反查最终叙事画面背后的数据来源。
- 第七阶段导出叙事 storyboard。按造陆、海洋、气候、生物、人类扩张、变暖、恢复等关键时间点截图或录屏，并标注对应的状态变化和时间常量。
- 第八阶段写运行边界。说明 musicstream 是外部配乐元数据，GLSL 主路径不采样音频；核心依赖是四个长期反馈 buffer 和键盘可视化层，适合作为科学叙事 shader，而不是普通地球贴图或音频响应案例。

## 其他信息

### 可复用技巧

- 把地球系统拆成 plate/height、气压温度风、水汽 CO2、生态种群四类状态，便于逐层调试。
- 每个 buffer 只负责一类状态更新，Image pass 再按时间线决定展示方式和叙事镜头。
- 键盘可视化层适合大型模拟调试，能直接切换 CO2、wind、life、river、plates 等中间场。
- 水体、城市和生命都只是系统子层，主分类应围绕地球系统模拟和科学叙事。
- 配乐不参与本地 GLSL 采样，复用时不要把它当作音频响应系统。

### 局限

- 这条记录已完成源码主路径复核，但仍需要长时间 storyboard 来覆盖从造陆、气候、生物、人类扩张到恢复的完整叙事。
- 如果后续用于 shader 生成参考，应按 Buffer A/B/C/D 的状态场分层复用，不要把它简化成普通海面或音频响应 shader。
- 预览支持： musicstream 缺失只影响原页面配乐同步感；默认源码还定义了 `DISABLE_MINIGAME` 与 `DISABLE_SCATTERING`。
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 二次复查记录

- 复查日期：2026-07-03
- 复查结论：自动副标题把它归成水体不够准确；它本质是全球尺度生态/气候叙事模拟，后段还带 SimEarth 风格 minigame。水体只是地球系统的一层。
- Pass 分工：Buffer A 是 plate tectonics + hydraulic erosion，维护 plate id、uplift、height、flow accumulation；Buffer B 在四个 quadrant 中实现 `pass1` 到 `pass4`，计算海平面气压、温度、季节变化和风场；Buffer C 做 wind advection、水汽、降水和 CO2 污染迁移；Buffer D 做 soil moisture、vegetation、prey、predator 与 human colonisation；Image pass 根据时间线在 unwrap/map/rewrap/marble 之间切换，并用键盘切换 CO2、wind、life、river、plates 等可视化层。
- 预览缺口：进入复审队列合理。页面音乐需要 restart 才能和固定时间线同步，但本地 GLSL 没有采样 musicstream；真正的预览难点是 keyboard/mouse、长时间 feedback 演化、人类扩张/变暖/恢复阶段，以及默认被宏关闭的 minigame/scattering 分支。
- 可复用价值：适合作为“把科学可视化叙事做成多 buffer CA/场模拟”的参考。AI 复用时应把地形演化、气候场、生态场和最终地图/球体渲染分层描述，不要把它当普通海面 shader。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条是 1000 条库里少见的“科学叙事 + 多场模拟 + 交互可视化层”案例，主分类应围绕地球系统模拟/生态叙事，而不是水体或音频。缩略图显示的是全球贴图、冰盖、地形、云/水汽和气候层叠加。
- 技术定位：Buffer A 维护 plate id、uplift、height、flow accumulation；Buffer B 在四个 quadrant 里算气压、温度和风场；Buffer C 做风驱动粒子/水汽/CO2 平流；Buffer D 做 soil moisture、vegetation、prey、predator、human colonisation；Image 根据 `OCEAN_START_TIME`、`HUMAN_START_TIME`、`WARMING_START_TIME` 等时间点切换 unwrap/map/rewrap/marble 和可视化层。
- 运行依赖判断：metadata 有 musicstream，但源码主路径没有音频采样；键盘输入用于 CO2、wind、life、river、plates、sphere 等可视化层。没有模型资源，核心依赖是四个 feedback buffer 的长期状态。
- 学习拆解建议：把 RGBA 状态含义逐 pass 做成表，再按 15/20/25/30/113/125/180/200/250 秒导出 storyboard；教学时重点解释“状态场如何从地形传到气候，再传到生态和人类灯光”，而不是只看最终地球贴图。
