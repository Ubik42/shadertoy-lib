# Mountains & Lakes

```yaml
id: 7tSSDD
name: Mountains & Lakes
author: xjorma
source_url: https://www.shadertoy.com/view/7tSSDD
local_folder: assets/love-top-1000/000135-7tSSDD-Mountains_Lakes
thumbnail: assets/love-top-1000/000135-7tSSDD-Mountains_Lakes/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3_simulation
```

## 简介

Mountains & Lakes 是一个“可看见边界的水文模拟 diorama”。它把水流模型压缩在 256x256 高度图上，通过四方向 outflow 做湖泊和河流传播，再把模拟结果作为 heightfield 渲染。对知识库来说，它比普通山水图更适合作为“格点水流模拟 + 高度场渲染”的案例。

## 视觉理解

Mountains & Lakes 是一个微缩地形盒/水流模拟 shader：画面像一块漂浮的地形切片，山峰、湖泊、河流和水面高光都在小型 diorama 中展示。缩略图中蓝色水体围绕山地流动，中心有明显旋涡或汇流痕迹。

原始标签包括：terrain, simulation, water, fluid, liquid, river, lake, mountain, diorama。

原始描述线索：Use the mouse to turn around! Super fast even on my slow Pixel 2! Water simulation inspired by this: https://hal.inria.fr/inria-00402079/document

这篇不是无限地形，而是 256x256 高度/水量格点模拟，再把结果渲染成一个可鼠标旋转观察的盒状山湖模型。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Common + 四个 buffer 模拟 + Image 渲染，复杂度为 high。Buffer A/C 存 terrain height + water depth，Buffer B/D 存四方向 outflow；Image 读取水位高度场并做盒体内的 terrain/water height tracing。

主要技术归类为：heightfield terrain、grid water simulation、outflow hydraulic model、ping-pong buffers、diorama rendering、box intersection、heightfield raymarching、mouse orbit camera、CC BY-NC-SA 3.0。

- GLSL 行数：502
- GLSL 字节数：13230
- 主要函数名：`Render`, `Terrain`, `applyFog`, `boxIntersection`, `boxNoise`, `computeOutFlowDir`, `getHeight`, `getNormal`, `hash12`, `hash13`, `mainImage`, `readHeight`, `readOutFlow`, `rot`, `setCamera`, `terrainColor`, `undergroundColor`, `vignette`

- bufferReads: 12
- textureSamples: 2
- loops: 4
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/8979352a182bde7c3c651ba2b2f4e0615de819585cc37b7175bcefbca15a6683.jpg<br>0:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer02.png<br>1:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 1:buffer /media/previz/buffer01.png<br>0:buffer /media/previz/buffer02.png | 0:XdfGR8 |

核心链路：

- `Common` 固定模拟贴图大小为 256，并定义地形转场、水流衰减、流量强度、最小流量和初始水位。
- Buffer A 生成随时间在不同 noise seed 间平滑转场的 terrain elevation，并根据上一组 outflow 计算新的 water depth。
- Buffer B 读取当前 height/water，对东西南北四个方向计算 `(terrain+water)` 高差，得到四通道 outflow，并限制总流量不超过当前水量。
- Buffer C/D 对水位和 outflow 再做一轮同类更新，相当于每帧跑两步水流传播，提高小分辨率下的动态速度。
- Image 的 `getHeight` 从 buffer 中读 `terrain` 和 `terrain+water` 两个高度；`getNormal` 用邻近高度差估计地形或水面法线。
- `Render` 先用 `boxIntersection` 与地形盒相交，再分别 march terrain height 和 water height；水下段用蓝色 fog 混合，水面加镜面高光。
- `terrainColor` 用法线斜率区分草地/悬崖，按高度加雪，并叠加一张外部纹理；鼠标控制相机绕盒体旋转。

### 教学拆解建议

- Web 查看器应把它标为 simulation + CC BY-NC-SA 3.0。
- 可和 Fluid solver、Biological Particles、My virtual slime molds 对照，整理“连续流体 vs 格点水流 vs 粒子/黏菌”的差异。
- 如果做教学图，建议画出 Buffer A/B/C/D 的 ping-pong 数据流。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：水体与海面、高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、地形、山谷、沙漠与自然场景。难度 5，定位：参考样本。

学习说明：

Mountains & Lakes 是一个“可看见边界的水文模拟 diorama”。它把水流模型压缩在 256x256 高度图上，通过四方向 outflow 做湖泊和河流传播，再把模拟结果作为 heightfield 渲染。对知识库来说，它比普通山水图更适合作为“格点水流模拟 + 高度场渲染”的案例。

学习要点：
- 用 RGBA 存四方向 outflow，下一步用邻格反向通道累计 inflow，是网格水流模拟的直观结构。
- terrain height 和 water depth 分开存，渲染时再组合成 terrain+water，便于分别算地面和水面。
- 在低分辨率模拟上每帧跑两轮 update，可以用较低成本获得更快的水流反馈。
- 把模拟结果限制在一个 box diorama 中，能避免无限地形渲染成本，同时更容易展示水位剖面。

练习方向：
- 用两个通道存 terrain height 与 water depth，再用 RGBA 存东/北/西/南四方向 outflow，先做状态纹理调试视图。水文模拟的第一步是数据布局：地形、水深和四向流量必须能被单独查看，否则后续水位异常无法定位。
- 根据 `terrain+water` 高差计算每个方向流出量，并限制总流出不超过当前水量，避免水量被数值更新凭空放大。outflow 模型的基本约束是水只能从高处流向低处，且流出的总量不能超过当前 cell 的水量。
- 用邻格反向通道累计 inflow，分别显示 outflow、inflow 和更新后的 water depth。当前格的流入来自邻居朝向自己的流出通道，方向映射如果写错，水会逆流、丢失或凭空增加。
- 用 A/B/C/D 做一帧两次 ping-pong 更新，对比一轮和两轮传播在 256 分辨率下的动态速度。低分辨率水文模拟每帧多跑一轮能让水流反馈更快，但也会增加数值扩散和成本。
- 把状态渲染成可旋转地形盒，分别 march terrain height 和 water height，并标清这是简化 outflow 模型，不含真实侵蚀/蒸发。这个案例适合讲格点水流模拟和 heightfield 渲染的连接，不应被描述为完整水文物理。
- 增加水量守恒监控。统计全图 water depth 总量、outflow 总量和边界流失量，检查更新过程中是否凭空增减水，形成格点水文模拟的基本验证指标。
- 做雨源/排水口实验。加入固定降雨、局部水源、边界排水和封闭盆地四种场景，观察湖泊、河道和溢流如何形成，帮助理解地形和 outflow 的关系。
- 输出 diorama 剖面。沿一条横截线显示地形高度、水面高度和流量方向，让学习者看到“湖”和“河”是 water depth 状态，不只是最终渲染颜色。

### 学习拆解与前端展示补充

- 增加 water-simulation state viewer。显示 A/C 的 terrain height、water depth，以及 B/D RGBA 四方向 outflow，用箭头图表示东/北/西/南流量。
- 做 outflow-update debugger。展示 `terrain+water` 高差、潜在流量、总流出限制、邻格反向 inflow、更新后 water depth 和一帧两次 ping-pong。
- 建 conservation monitor。统计全图 water depth、outflow 总量、边界流失和水量变化，检查是否凭空增减水。
- 做 diorama-heightfield render split。显示 box intersection、terrain height march、water height march、侧面剖面、水下 fog、镜面高光和鼠标 orbit 视角。
- 前端展示建议：提供 A/B/C/D buffer graph、outflow arrow grid、terrain/water depth channels、water conservation chart、diorama cross-section view、rain/source/drain experiments、CC BY-NC-SA badge 和“格点水文 outflow 模拟非完整流体/侵蚀模型”提示。

## 其他信息

### 可复用技巧

- 用 RGBA 存四方向 outflow，下一步用邻格反向通道累计 inflow，是网格水流模拟的直观结构。
- `terrain height` 和 `water depth` 分开存，渲染时再组合成 `terrain+water`，便于分别算地面和水面。
- 在低分辨率模拟上每帧跑两轮 update，可以用较低成本获得更快的水流反馈。
- 把模拟结果限制在一个 box diorama 中，能避免无限地形渲染成本，同时更容易展示水位剖面。
- 鼠标 orbit camera 对教学很有用，可以从不同角度观察地形、水面和切面。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用时要保留非商业和相同方式共享限制。
- 模拟分辨率固定 256，水流是简化 outflow 模型，不含真实侵蚀、蒸发或复杂边界条件。
- 地形每 5 秒在 noise seed 间转场，会改变水流基础地貌；适合 demo，不是稳定地图。
- Image pass 的 terrain/water marching 只针对盒体内部高度场，不能直接变成开放世界地形 renderer。

### 二次复查记录

这篇是“用 buffer 当模拟状态表”的典型教学样本。它的画面是山水 diorama，但真正值得学习的是数据布局：A/C 的 `xy` 不是颜色，而是 `terrain elevation` 与 `water depth`；B/D 的 RGBA 不是颜色，而是东、北、西、南四个方向的 outflow。读懂这点之后，整个 shader 就从风景图变成了一个小型水文模拟器。

Buffer A 先生成地形高度，并在非首帧读取上一组 height/outflow 更新水深：当前水量减去本格四方向流出，再加上邻格反向通道流入。Buffer B 根据 `(terrain + water)` 的高度差计算四个方向的潜在流量，再把新流量写成 `attenuation * oldOutFlow + strenght * nOutFlow`，最后如果总流量超过当前水量就整体缩放，避免一个格子流出比自己拥有的水还多。Buffer C/D 对同样逻辑再跑第二轮，相当于每帧做两个小步进，让 256x256 的低分辨率模拟也有较快传播速度。

Image pass 是另一个可拆的教学层。`boxIntersection()` 先把 ray 限制在一个地形盒里；`getHeight()` 从模拟 buffer 中读出 terrain 和 `terrain+water` 两个高度；`Render()` 分别对 terrain surface 与 water surface 做高度场 marching。地面颜色用法线斜率区分草地/悬崖、用高度和法线加雪；水下段用蓝色 fog 混合，水面再加镜面高光。鼠标 orbit camera 让学习者可以从俯视、侧视和切面角度观察同一份状态。

它的独特亮点是把“模拟”和“展示”都压缩成容易画图讲解的结构：四通道 outflow 图可以画成十字箭头，A/B/C/D ping-pong 可以画成两次水位/流量更新，Image 再把高度场解释成可旋转模型。和连续流体 solver 相比，它少了压力投影和涡量细节；和普通山水 raymarch 相比，它多了真实可演化的水量状态。手册里应把它放在“格点水流/高度场模拟”章节，作为理解 river/lake/diorama 的桥梁案例。

### 质量审计记录

审计结论：这是 256x256 高度场上的四方向 outflow 水文模拟与 diorama 渲染案例，源码标注 CC BY-NC-SA 3.0。它应放在 systems.simulation-fluid-particles / grid water simulation 节点，并与 terrain heightfield 渲染交叉引用。

教学拆解应按状态布局讲：A/C 存地形高度和水深，B/D 的 RGBA 存东、北、西、南 outflow；每步根据 `terrain+water` 高差计算潜在流量，再限制总流出不超过当前水量；A/B 与 C/D 形成一帧内两轮 ping-pong 更新。Image pass 则把同一状态解释成盒状地形和水面高度场，支持鼠标 orbit 观察切面。

质量边界：分辨率固定、流量模型简化，不含侵蚀、蒸发或复杂边界；地形会按 demo 时间转场。手册中应配四通道 outflow 箭头图和 A/B/C/D 数据流图。
