# 5.2 流体、粒子、反应扩散与元胞自动机

[返回教学手册目录](../README.md)

所属阶段：状态系统：多 Pass、反馈、模拟、音频与交互

学习如何把状态压进纹理，在 GPU 上推进动态系统。

## 学习定位

### 要掌握的概念

- advection
- velocity field
- pressure
- particle buffer
- reaction diffusion
- cellular automata

### 练习目标

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、Image pass 如何显示。状态系统不要只看最终画面，要看初始化、更新、衰减和交互输入。

### 模拟系统分层读法

模拟章节要按“状态变量是什么”来读，而不是按最终画面像水、烟还是生态系统来读：

| 类型 | 代表案例 | 学习重点 |
|---|---|---|
| 波动方程 | #304 Wave Propagation Effect | 高度/速度 buffer、邻域采样、阻尼和边界条件。 |
| 二维流体 | #682 Interactive Fluid Simulation、#215 Multistep Fluid Simulation | velocity、pressure、divergence、advection、projection 和多步 pass。 |
| SPH/粒子液体 | #917 3D Water Box、#621 Anisotropic surface reconstruct | 粒子状态打包、邻域搜索、各向异性表面重建和最终水体着色。 |
| 生态/反应系统 | #722 Biological Particles、#925 Humanity | 多物种状态、局部规则、反馈和宏观图案如何从简单更新产生。 |
| 元胞历史 | #923 Towers of Life | 把 Game of Life 的时间历史堆成三维结构，学习状态可视化。 |
| 地貌/水文 | #771 Mountains & Lakes | 地形、水位、沉积或流向状态如何服务自然场景。 |

读模拟 shader 时先列状态纹理通道：RGBA 分别存什么、每帧怎么更新、哪里注入外力、哪里做边界处理。最终渲染通常只是把状态翻译成颜色或几何。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟 | 已深读，已有二次复查记录（reviewed_visual_and_code_global_ecology_simulation） | [SH18] Humanity 是一个全球尺度生态/气候叙事模拟。代码结构属于 multi-buffer feedback renderer，主要技术线索包括板块与水力侵蚀、气压/温度/风场、水汽与 CO2 平流、生态种群迭代、键盘可视化… | [doc](../../../deep-generated/shaders/XttcWn-_SH18_Humanity.md) |
| #917 3D Water Box / 3D SPH 水箱流体模拟 | 已深读，已有二次复查记录（reviewed_visual_and_code_sph_water_box_refraction） | 3D Water Box 是一个 3D SPH 水箱流体模拟。它最有价值的地方不是单纯画出蓝色水面，而是展示了如何在二维贴图里编码三维网格、每格压缩多个粒子、分阶段计算密度和受力，再在最终 pass 中用密度追踪、法线估计、反射折射和吸收… | [doc](../../../deep-generated/shaders/dscfRf-3D_Water_Box.md) |
| #304 Wave Propagation Effect / 经典二维水波传播示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个经典二维水波传播示例。两个 buffer 交替保存波场高度，用中心像素和四邻域执行离散波方程，并通过鼠标或自动雨滴注入扰动；最终 pass 根据高度梯度偏移背景纹理并叠加简单光照。 | [doc](../../../deep-generated/shaders/Xsd3DB-Wave_Propagation_Effect.md) |
| #621 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_anisotropic_sph_surface_reconstruct） | SPH 粒子各向异性液体重建 shader。它用多 buffer 保存粒子、密度、力和协方差，把每个粒子重建成沿局部协方差拉伸的椭球，再通过密度法线、折射、吸收和 cubemap 反射得到透明液体表面。 | [doc](../../../deep-generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md) |
| #682 Interactive Fluid Simulation / Interactive Fluid Simulation 可作... | 已深读，已有二次复查记录（reviewed_visual_and_code） | Interactive Fluid Simulation 可作为“Shadertoy 多 buffer 实时流体”的基础案例。它不依赖外部纹理，只依赖反馈顺序和鼠标输入；复刻时优先保留状态打包、三次 solver 推进和鼠标 trail … | [doc](../../../deep-generated/shaders/XtGcDK-Interactive_Fluid_Simulation.md) |
| #722 Biological Particles / 高度压缩的多缓冲生态模拟 | 已深读，已有二次复查记录（reviewed_visual_and_code_simulation） | Biological Particles 是一个高度压缩的多缓冲生态模拟。它通过 feedback buffer 把“速度场、粒子传播、激素扩散、受力反馈”串成闭环，因此视觉会从自由粒子演化出类似细胞群落的竞争边界。知识库里应把它标成 s… | [doc](../../../deep-generated/shaders/3tBGzh-Biological_Particles.md) |
| #771 Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模... | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3_simulation） | Mountains & Lakes 是一个“可看见边界的水文模拟 diorama”。它把水流模型压缩在 256x256 高度图上，通过四方向 outflow 做湖泊和河流传播，再把模拟结果作为 heightfield 渲染。对知识库来说，… | [doc](../../../deep-generated/shaders/7tSSDD-Mountains_Lakes.md) |
| #855 The Chaos Factory / 太空、星云或天体视觉效果 | 已深读，已有二次复查记录（reviewed_visual_and_code） | The Chaos Factory 是一个太空、星云或天体视觉效果。代码结构属于 multi-buffer renderer，主要技术线索包括 SDF / distance field、fractal iteration / foldin… | [doc](../../../deep-generated/shaders/XfdyRX-The_Chaos_Factory.md) |

### 横向比较顺序

- 多 Pass 管线、反馈 Buffer 与时间累积：51 个。先读 #917 3D Water Box / 3D SPH 水箱流体模拟、#621 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader、#682 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 水体与海面：4 个。先读 #304 Wave Propagation Effect / 经典二维水波传播示例、#771 Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模...、#753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader，比较高度来源、求交方式、法线差分、远近 LOD、雾和水色/地表材质如何共同成立。
- 星空、星云、行星与宇宙尺度：1 个。先读 #925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟，比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。
- 体素、网格遍历与离散空间：1 个。先读 #923 Towers of Life / 把 Conway's Game of Life 历史堆叠成三维...，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。
- 云、雾、烟与体积积分：1 个。先读 #717 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...，比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。

本章学习目标：学习如何把状态压进纹理，在 GPU 上推进动态系统。

## 本章技术分布

- Shader 数量：60
- 难度范围：3-5
- 角色结构：进阶 18，参考 17，核心 16，教程 7，封顶 2
- 预览能力：完整可预览 41，视觉可预览 19
- 整理质量：初次深读 60，二次复查 60，二次审计候选 60

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/状态与模拟/多 Pass 管线 | 59 |
| 技术实现/状态与模拟/反馈 Buffer | 58 |
| 技术实现/状态与模拟/流体模拟 | 44 |
| 技术实现/运行能力/可完整预览 | 41 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 35 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 34 |
| 技术实现/程序信号/Hash_随机 | 32 |
| 技术实现/运行能力/依赖外部媒体 | 30 |
| 技术实现/渲染与材质/体积渲染 | 29 |
| 技术实现/音视频与输入/纹理采样 | 28 |
| 技术实现/几何生成/SDF_Raymarching | 27 |
| 技术实现/渲染与材质/法线_阴影_AO | 27 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 多 Pass 管线、反馈 Buffer 与时间累积（51）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/状态与模拟/多 Pass 管线、技术实现/状态与模拟/反馈 Buffer、技术实现/运行能力/可完整预览。 本章目标仍然是：学习如何把状态压进纹理，在 GPU 上推进动态系统。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #917 3D Water Box / 3D SPH 水箱流体模拟 | 5 | 参考 | 用 dim3from2 / dim2from3 把 3D 体素网格铺到 2D buffer，适合 Shadertoy 里没有 3D storage texture 时保存体数据。… |
| #621 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader | 5 | 参考 | 3D 模拟可以切片存进 2D buffer，用坐标映射函数统一读写。；每个 cell 存少量聚类粒子，比每像素只存一个粒子更适合维持密度。；先算协方差再把粒子渲染成椭球，是重建流… |
| #682 Interactive Fluid Simulation / Interactive Fluid Simulation 可作... | 5 | 参考 | 用 vec4 同时存速度、压力和密度，减少 pass 间数据搬运。；一帧内串联多个同构 solver buffer，可以在不写 compute shader 的情况下增加迭代次数… |
| #722 Biological Particles / 高度压缩的多缓冲生态模拟 | 5 | 参考 | 多 buffer 不一定需要长代码；只要每个 pass 保存清晰状态，就能形成复杂迭代系统。；用最近站点传播维护粒子归属区域，能自然得到 Voronoi-like 的细胞边界。；… |
| #855 The Chaos Factory / 太空、星云或天体视觉效果 | 5 | 参考 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把外部纹理/音频/… |
| #215 Multistep Fluid Simulation / 多步二维不可压流体模拟 shader | 5 | 进阶 | 流体管线可清晰拆成 advection、divergence、pressure solve、gradient subtraction。；RK4 回溯比一阶回溯更稳定，适合速度场平… |

### 水体与海面（4）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览、技术实现/状态与模拟/多 Pass 管线。 本章目标仍然是：学习如何把状态压进纹理，在 GPU 上推进动态系统。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #304 Wave Propagation Effect / 经典二维水波传播示例 | 3 | 教程 | A/B ping-pong 比单 buffer 更直观，适合教学和调试波场。；波场值存成 0.5 附近的偏移，传播后再乘阻尼，可以避免无限振荡。；仅用高度梯度做纹理偏移，就能让普… |
| #771 Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模... | 5 | 参考 | 用 RGBA 存四方向 outflow，下一步用邻格反向通道累计 inflow，是网格水流模拟的直观结构。；terrain height 和 water depth 分开存，渲染… |
| #753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader | 5 | 参考 | 用一个 buffer 存 advected coordinate，另一个 buffer 存物理状态，可以把半拉格朗日回溯和状态更新拆开。；焦散可以不做真实 photon trac… |
| #945 Drippy Room / 早期 multipass 水面房间示例 | 4 | 教程 | 双通道 ping-pong 状态可在单个 buffer 中近似波动传播。；高度场不必 mesh 化；沿视线扫描高度层即可做屏幕内水面求交。；用 buffer 高度差估计法线，可直… |

## 案例详解

### #925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟

- 原站：https://www.shadertoy.com/view/XttcWn
- 深读：[doc](../../../deep-generated/shaders/XttcWn-_SH18_Humanity.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 封顶，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_global_ecology_simulation）
- 技术标签：星空、星云、行星与宇宙尺度、多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、云、雾、烟与体积积分、键盘、鼠标、Bloom_Glow、色调映射
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 15，keyboard 2，musicstream 1；预览 视觉可预览

**为什么读它**

[SH18] Humanity 是一个全球尺度生态/气候叙事模拟。代码结构属于 multi-buffer feedback renderer，主要技术线索包括板块与水力侵蚀、气压/温度/风场、水汽与 CO2 平流、生态种群迭代、键盘可视化层切换，以及地图展开/球体重包裹的叙事镜头。musicstream 是外部配乐元数据，本地 GLSL 未采样音频。

**做法拆解**

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；keyboard-interaction: keyboard interaction；texture-sampling: texture / media sampling。 - GLSL 行数：1465 - GLSL 字节数：48668 - 主要函数名：FBM, Noise, background, climate, craters, density, edge, fromlatlon, getPosition, getVelocity, hash11, hash12, hash13, hash21, hash22, hash23, hash31, hash32, hash33, hash41, hash42, hash43, hash44, in_scatter, mainIm…

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#232 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#675 FFT Fluid / 在 Shadertoy 多 buffer 中实现的频域流体模拟、#917 3D Water Box / 3D SPH 水箱流体模拟

**边界与注意**

- 这条记录已完成源码主路径复核，但仍需要长时间 storyboard 来覆盖从造陆、气候、生物、人类扩张到恢复的完整叙事。
- 如果后续用于 shader 生成参考，应按 Buffer A/B/C/D 的状态场分层复用，不要把它简化成普通海面或音频响应 shader。
- thumbnail: assets/love-top-1000/000120-XttcWn-_SH18_Humanity/thumbnail.jpg

### #917 3D Water Box / 3D SPH 水箱流体模拟

- 原站：https://www.shadertoy.com/view/dscfRf
- 深读：[doc](../../../deep-generated/shaders/dscfRf-3D_Water_Box.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sph_water_box_refraction）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、体素、网格遍历与离散空间、水体与海面、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、体素_网格遍历、Cubemap、键盘
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 6，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

3D Water Box 是一个 3D SPH 水箱流体模拟。它最有价值的地方不是单纯画出蓝色水面，而是展示了如何在二维贴图里编码三维网格、每格压缩多个粒子、分阶段计算密度和受力，再在最终 pass 中用密度追踪、法线估计、反射折射和吸收衰减把模拟结果渲染成透明水体。 这类 shader 适合放在教学手册的“GPU 状态模拟”和“透明液体材质”交叉章节里：前半部分学习 SPH 数据结构与状态迭代，后半部分学习体密度如何变成可见的折射表面。

**做法拆解**

代码结构是高复杂度 multi-buffer 3D 粒子流体：Common 定义粒子数据结构和 SPH 核函数，三个 buffer 负责粒子迁移、密度计算、受力积分，Image pass 再把粒子密度追踪成透明水体。 - GLSL 行数：955 - GLSL 字节数：24260 - 主要函数名：AddDensity, ApplyForce, Background, BlendParticle, ClosestCluster, Clusterize, DE, Density, Gaussian, GaussianGrad, GaussianGrad2, InitGrid, IntegrateParticle, KernelPoly6, KernelPoly6Grad, ParticleDensity, ParticleGradient, Pressure, Shadow, SplitParticle, TraceCell, TraceCells, TraceDensity, TraceIsoSurface, border_grad, calcNormal, cub, dim2from3, dim3from2, distance2border, getCamera, getRay, hash21, hash23, hsv2rgb, iBox, iSphere, isKeyPressed, mainImage, maxv, minv, packParticles, pixel, sdBox, sqr, trilinear, udir, unpackMassPos - bufferReads: 1 - textureSam…

**独特亮点**

用 dim3from2 / dim2from3 把 3D 体素网格铺到 2D buffer，适合 Shadertoy 里没有 3D storage texture 时保存体数据。；用 packParticles / unpackParticles 在一个 texel 里编码两个粒子的局部位置、速度和质量，减少粒子状态贴图数量。；用 Buffer A 做粒子搬运和聚类，Buffer B 做密度，Buffer C 做压力、黏性、表面张力、边界力和积分，把 SPH 拆成可维护的阶段。；渲染时先用 iBox 限定水箱体积，再用 TraceCells / TraceDensity 查找液体密度，用 ParticleGradient 与 calcNormal 得到折射法线。；透明水体不是只调 alpha，而是要组合 cubemap 反射、折射路径、液体密度和 Beer-like 衰减。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#771 Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模...、#621 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader、#753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#945 Drippy Room / 早期 multipass 水面房间示例

### #304 Wave Propagation Effect / 经典二维水波传播示例

- 原站：https://www.shadertoy.com/view/Xsd3DB
- 深读：[doc](../../../deep-generated/shaders/Xsd3DB-Wave_Propagation_Effect.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、高度场追踪、纹理采样、Hash_随机、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass buffer 2，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

一个经典二维水波传播示例。两个 buffer 交替保存波场高度，用中心像素和四邻域执行离散波方程，并通过鼠标或自动雨滴注入扰动；最终 pass 根据高度梯度偏移背景纹理并叠加简单光照。

**做法拆解**

它有 Image、Buffer A、Buffer B 三个 pass。A 和 B 代码基本相同，互相读取上一帧和上一步数据，形成双 buffer 波场。每个像素读取中心高度 p11 以及上下左右 p10/p01/p21/p12，核心传播式是把中心偏离量和四邻域平均量合成，再乘 .99 做阻尼，最后映射回 0 到 1。 外部激励有两种：鼠标按下时在鼠标位置写入圆形扰动；没有鼠标时按时间伪随机落下雨滴。Image pass 从当前波场估算梯度 grad，用梯度偏移采样背景纹理，再加 diffuse/specular，得到假位移和水面高光。

**独特亮点**

A/B ping-pong 比单 buffer 更直观，适合教学和调试波场。；波场值存成 0.5 附近的偏移，传播后再乘阻尼，可以避免无限振荡。；仅用高度梯度做纹理偏移，就能让普通图片看起来像水面折射。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#945 Drippy Room / 早期 multipass 水面房间示例、#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#26 Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟、#777 Vein Melter / Vein Melter 相关的程序视觉效果

**边界与注意**

- 依赖一张背景纹理。
- 作者注释说明算法基于 Hugo Elias 的老水波教程和 PolyCube 版本，整理时应保留来源链。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #621 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader

- 原站：https://www.shadertoy.com/view/csdfD2
- 深读：[doc](../../../deep-generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_anisotropic_sph_surface_reconstruct）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、体素、网格遍历与离散空间、高度场追踪、Cubemap、键盘、PBR_BRDF、反射_折射_Fresnel
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 8，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

SPH 粒子各向异性液体重建 shader。它用多 buffer 保存粒子、密度、力和协方差，把每个粒子重建成沿局部协方差拉伸的椭球，再通过密度法线、折射、吸收和 cubemap 反射得到透明液体表面。

**做法拆解**

Common 里把 3D 体素网格切片编码到 2D buffer，定义 Particle、pack/unpack、密度核、压力、黏性、边界力和协方差结构。每个体素最多存两个聚类粒子，粒子位置、速度、质量被压进浮点 buffer，后续 pass 反复读写。 Buffer A 负责 advect 和 clusterize。它读取邻域粒子，按速度推进后落入当前 cell 的粒子会聚合进本 cell；如果只剩一个粒子还会 split 成两个，避免单点重建太稀。Buffer B 计算 SPH 密度，同时写一个体素中心密度用于表面采样。Buffer C 根据邻域密度施加压力、黏性和 spike force，再积分速度，并提供键盘控制的 emitter/void/旋转扰动。Buffer D 对粒子邻域做协方差矩阵，使用 SVD/polar 分解得到各向异性椭球的旋转和尺度。 Image pass 先在包围盒里步进 cell，TraceCell 把粒子协方差椭球当作可求交 ellipsoid。命中后再用密度场差分法线平滑表面法线，并用 GGX/Fresnel、反射、折射、Beer-Lambert 吸收和 cubemap 背景完成透明液体着色。TraceDensityMedium 还会在穿过密度等值面时改变折射方向，模拟介质内部折射。

**独特亮点**

3D 模拟可以切片存进 2D buffer，用坐标映射函数统一读写。；每个 cell 存少量聚类粒子，比每像素只存一个粒子更适合维持密度。；先算协方差再把粒子渲染成椭球，是重建流体表面的有效近似。；密度场法线可以混合几何椭球法线，减少粒子感。；透明液体材质需要把反射、折射和 Beer-Lambert 吸收一起考虑。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#917 3D Water Box / 3D SPH 水箱流体模拟、#945 Drippy Room / 早期 multipass 水面房间示例、#753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#771 Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模...

**边界与注意**

- 作者原始描述也说明实现偏慢，当前本地预览属于视觉可看但性能压力较大的样本。
- 体素分辨率由屏幕分辨率推导，画面尺寸变化会改变模拟规模。
- 键盘交互会影响 emitter 和 void，但本批只做默认状态截图。

### #682 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...

- 原站：https://www.shadertoy.com/view/XtGcDK
- 深读：[doc](../../../deep-generated/shaders/XtGcDK-Interactive_Fluid_Simulation.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、体积渲染
- Pass/Input：pass buffer 4，image 1；input buffer 6；预览 完整可预览

**为什么读它**

Interactive Fluid Simulation 可作为“Shadertoy 多 buffer 实时流体”的基础案例。它不依赖外部纹理，只依赖反馈顺序和鼠标输入；复刻时优先保留状态打包、三次 solver 推进和鼠标 trail 注入，调色可以后置替换。

**做法拆解**

代码结构是多 buffer 迭代反馈流体求解器，复杂度为 high。 主要技术归类为：fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；texture-sampling: texture / media sampling。 - GLSL 行数：309 - GLSL 字节数：13662 - 主要函数名：T, ln, mainImage, t - bufferReads: 0 - textureSamples: 8 - loops: 3 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 15 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer /media/previz/buffer01.png<br>…

**独特亮点**

用 vec4 同时存速度、压力和密度，减少 pass 间数据搬运。；一帧内串联多个同构 solver buffer，可以在不写 compute shader 的情况下增加迭代次数。；鼠标输入不要只作为圆形 splat，可以用当前点到上一帧点的线段距离注入连续笔触。；先求解物理状态，再单独用 image pass 做可视化，便于替换成墨水、烟雾、火焰等不同风格。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统、#855 The Chaos Factory / 太空、星云或天体视觉效果、#805 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本、#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟

**边界与注意**

- 这是作者自定义的流体算法，不是严格 Navier-Stokes 求解器；物理真实性应客观看作“视觉可用的压力/粒子反馈”。
- 稳定性和手感依赖分辨率、反馈顺序、注入强度和边界处理；移植到 WebGL/Three.js 时要保留 ping-pong 顺序。
- 没有鼠标输入时主要靠初始几帧中心 seed 演化，静态预览无法代表交互体验。

### #722 Biological Particles / 高度压缩的多缓冲生态模拟

- 原站：https://www.shadertoy.com/view/3tBGzh
- 深读：[doc](../../../deep-generated/shaders/3tBGzh-Biological_Particles.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simulation）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、SDF_Raymarching、鼠标、Blur_Gaussian_Bokeh、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 20；预览 完整可预览

**为什么读它**

Biological Particles 是一个高度压缩的多缓冲生态模拟。它通过 feedback buffer 把“速度场、粒子传播、激素扩散、受力反馈”串成闭环，因此视觉会从自由粒子演化出类似细胞群落的竞争边界。知识库里应把它标成 simulation，而不是普通粒子特效。

**做法拆解**

代码结构为四个 feedback buffer + Image，复杂度为 high。代码行数很短，但 pass 之间互相读取上一帧状态，实际行为来自迭代反馈。 主要技术归类为：multi-buffer simulation、fluid velocity field、particle nearest-site propagation、trail cloning、multi-channel hormone diffusion、two-pass Gaussian blur、reaction/competition visual、mouse reset/seed、no external media。 - GLSL 行数：149 - GLSL 字节数：4227 - 主要函数名：T, hash, mainImage, swap - bufferReads: 0 - textureSamples: 6 - loops: 2 - noiseMentions: 7 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/prev…

**独特亮点**

多 buffer 不一定需要长代码；只要每个 pass 保存清晰状态，就能形成复杂迭代系统。；用最近站点传播维护粒子归属区域，能自然得到 Voronoi-like 的细胞边界。；将粒子 id hash 成四通道 signature，再让扩散场反向影响速度，是模拟“个体差异/群落竞争”的简洁办法。；横向/纵向两 pass Gaussian blur 比单 pass 大核 blur 更适合 Shadertoy 反馈模拟。；鼠标重置 seed 对调试很有用，适合本地预览器暴露为“重新播种”按钮。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#787 My virtual slime molds / 二维黏菌反馈系统、#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#855 The Chaos Factory / 太空、星云或天体视觉效果、#541 Curling Smoke / curl noise 反馈烟雾 shader

**边界与注意**

- 对 feedback 顺序和 buffer 精度非常敏感；如果本地渲染器 pass 顺序或 ping-pong 处理不一致，效果会完全不同。
- 没有真实生物学模型，hormone/selection 是视觉和动力学隐喻。
- 图像可读性依赖时间演化；单张缩略图不能体现吞并、扩散和群落竞争过程。

### #771 Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模...

- 原站：https://www.shadertoy.com/view/7tSSDD
- 深读：[doc](../../../deep-generated/shaders/7tSSDD-Mountains_Lakes.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3_simulation）
- 技术标签：水体与海面、高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、地形、山谷、沙漠与自然场景、解析几何求交、高度场追踪、SDF_Raymarching、纹理采样
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 9，texture 1；预览 完整可预览

**为什么读它**

Mountains & Lakes 是一个“可看见边界的水文模拟 diorama”。它把水流模型压缩在 256x256 高度图上，通过四方向 outflow 做湖泊和河流传播，再把模拟结果作为 heightfield 渲染。对知识库来说，它比普通山水图更适合作为“格点水流模拟 + 高度场渲染”的案例。

**做法拆解**

代码结构为 Common + 四个 buffer 模拟 + Image 渲染，复杂度为 high。Buffer A/C 存 terrain height + water depth，Buffer B/D 存四方向 outflow；Image 读取水位高度场并做盒体内的 terrain/water height tracing。 主要技术归类为：heightfield terrain、grid water simulation、outflow hydraulic model、ping-pong buffers、diorama rendering、box intersection、heightfield raymarching、mouse orbit camera、CC BY-NC-SA 3.0。 - GLSL 行数：502 - GLSL 字节数：13230 - 主要函数名：Render, Terrain, applyFog, boxIntersection, boxNoise, computeOutFlowDir, getHeight, getNormal, hash12, hash13, mainImage, readHeight, readOutFlow, rot, setCamera, terrainColor, undergroundColor, vignette - bufferReads: 12 - textureSamples: 2 - loops: 4 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 0 - lightingMention…

**独特亮点**

用 RGBA 存四方向 outflow，下一步用邻格反向通道累计 inflow，是网格水流模拟的直观结构。；terrain height 和 water depth 分开存，渲染时再组合成 terrain+water，便于分别算地面和水面。；在低分辨率模拟上每帧跑两轮 update，可以用较低成本获得更快的水流反馈。；把模拟结果限制在一个 box diorama 中，能避免无限地形渲染成本，同时更容易展示水位剖面。；鼠标 orbit camera 对教学很有用，可以从不同角度观察地形、水面和切面。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#917 3D Water Box / 3D SPH 水箱流体模拟、#753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#670 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程、#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用时要保留非商业和相同方式共享限制。
- 模拟分辨率固定 256，水流是简化 outflow 模型，不含真实侵蚀、蒸发或复杂边界条件。
- 地形每 5 秒在 noise seed 间转场，会改变水流基础地貌；适合 demo，不是稳定地图。

### #855 The Chaos Factory / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/XfdyRX
- 深读：[doc](../../../deep-generated/shaders/XfdyRX-The_Chaos_Factory.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、鼠标、纹理采样、分形_空间折叠、Hash_随机
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 6，texture 1；预览 完整可预览

**为什么读它**

The Chaos Factory 是一个太空、星云或天体视觉效果。代码结构属于 multi-buffer renderer，主要技术线索包括 SDF / distance field、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 multi-buffer renderer，复杂度为 high。 主要技术归类为：sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：1502 - GLSL 字节数：49739 - 主要函数名：addBody, address, address2D, applyContactImpulse, applyJointImpulse, bodyAddress, bodyMax, bodyStartAddress, bufferAddress, bufferAddress2D, clipSegmentToLine, collide, computeIncidentEdge, computeInvI, computeJointImpulse, contac…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#682 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...、#958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统、#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#917 3D Water Box / 3D SPH 水箱流体模拟

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory/thumbnail.jpg

### #923 Towers of Life / 把 Conway's Game of Life 历史堆叠成三维...

- 原站：https://www.shadertoy.com/view/MsXfRH
- 深读：[doc](../../../deep-generated/shaders/MsXfRH-Towers_of_Life.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_towers_of_life_keyboard_feedback）
- 技术标签：体素、网格遍历与离散空间、多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、体素_网格遍历、键盘、鼠标、Hash_随机、Voronoi_Cellular
- Pass/Input：pass buffer 2，image 1；input buffer 5，keyboard 2；预览 视觉可预览

**为什么读它**

Towers of Life 是一个把 Conway's Game of Life 历史堆叠成三维体素塔的 shader。Buffer B 控制 tick/reset，Buffer A 用 bit packing 保存 64x64 棋盘和多代历史，Image pass 通过 DDA 遍历体素体并提供鼠标/二维视图切换。适合作为“元胞自动机可视化”“feedback buffer”“voxel 时间体”的学习样本。

**做法拆解**

结构是 Buffer A、Buffer B 和 Image。Buffer A 保存 Life board 以及过去多代状态，Buffer B 管理 tick/time/reset，Image 用体素遍历渲染堆叠历史。 Buffer A 的棋盘大小为 64x64，历史高度约 96 层。它把每个 cell 的多代状态压缩进 RGBA 的 24-bit bit stacks：当 Buffer B 的 tick 标记为 1 时，check() 统计八邻居，按标准 Life 规则计算新状态，然后把旧位向高位移动，把新 alive bit 插到最低位。iFrame==0 或键盘 ENTER 触发时，会用 iDate 参与随机种子重新初始化。 Buffer B 是节拍器。它读取自身上一帧状态和键盘输入，控制约 20 ticks/s 的更新节奏，并把 reset/tick 状态写给 Buffer A。这样模拟更新和渲染帧率解耦，避免每个渲染帧都推进 Life。 Image pass 负责三维显示。它把 64x64 的 Life 平面和历史 z 层看成体素体，用 DDA/grid traversal 沿射线查找 occupied voxel。check(pos) 从 Buffer A 对应通道和 bit 位取出某个历史层是否存活。相机随时间旋转，也支持鼠标控制；当鼠标拖到顶部时，会平滑切换到二维俯视/规则显示。最终颜色以洋红体素、天空渐变和地面组成。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | i…

**独特亮点**

把模拟 tick 放进单独 Buffer B，可以让状态更新不受显示帧率直接影响。；用 RGBA bit packing 保存多代历史，能在有限 buffer 中构建三维时间体。；二维元胞自动机可以沿时间轴堆叠，转化成可 ray traversal 的 voxel 场景。；DDA 遍历比对每个体素暴力采样更适合网格体渲染。；键盘 reset 和鼠标相机让教学演示更容易观察规则变化。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#964 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机、#917 3D Water Box / 3D SPH 水箱流体模拟、#682 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...、#855 The Chaos Factory / 太空、星云或天体视觉效果

**边界与注意**

- 依赖自反馈 buffer 和键盘输入；如果本地查看器没有正确保留历史或键盘贴图，模拟会失真。
- Bit packing 可读性较差，扩展到更多状态或更多历史层需要重新设计编码。
- 视觉美术相对简洁，重点是数据结构和可视化，不是复杂光照材质。

### #215 Multistep Fluid Simulation / 多步二维不可压流体模拟 shader

- 原站：https://www.shadertoy.com/view/MdSczK
- 深读：[doc](../../../deep-generated/shaders/MdSczK-Multistep_Fluid_Simulation.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 进阶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Value_Perlin_Simplex 噪声、体积渲染、可完整预览、反馈 Buffer、流体模拟、多 Pass 管线
- Pass/Input：pass buffer 4，image 1；input buffer 9；预览 完整可预览

**为什么读它**

一个多步二维不可压流体模拟 shader。它用 RK4 回溯平流速度/密度，计算散度，用预计算多步压力求解逼近 Poisson 解，再减去压力梯度生成无散度速度场，可用鼠标移动障碍观察尾流和涡街。

**做法拆解**

这是较完整的二维不可压 Navier-Stokes 管线。Buffer A 做 RK4 backward advection：RK4 从速度场采四次，回溯采样旧速度和密度；边界设置固定流入速度，鼠标位置作为可移动障碍/扰动源。Buffer B 计算速度散度。 Buffer C 是压力求解核心。作者用预计算系数把许多 Jacobi/扩散步骤合成 TwentyStepRHS 和 TwentyStepPressure，一次 pass 内做大量 pressure redistribution，尽量满足不可压条件。Buffer D 做 gradient subtraction：从速度中减去压力梯度，得到更接近无散度的速度场。Image pass 显示密度，并把鼠标障碍标成蓝色。

**独特亮点**

流体管线可清晰拆成 advection、divergence、pressure solve、gradient subtraction。；RK4 回溯比一阶回溯更稳定，适合速度场平流。；预计算多步 pressure 系数能在单 pass 内逼近更多 Jacobi 步。；用条纹密度场观察流动变形，比单色烟雾更容易看出速度结构。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#722 Biological Particles / 高度压缩的多缓冲生态模拟、#855 The Chaos Factory / 太空、星云或天体视觉效果、#548 Satin Flow / 多 buffer 曲率驱动流动纹理

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0，公开复用需遵守许可。
- 作者注释也说明计算时间随步数平方增长，且压力会穿过薄障碍。
- 本地截图是默认障碍/条纹状态，完整价值需要交互移动障碍观察。

### #458 SmoothLife(L) / SmoothLife 连续细胞自动机实现

- 原站：https://www.shadertoy.com/view/XtdSDn
- 深读：[doc](../../../deep-generated/shaders/XtdSDn-SmoothLife_L_.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、曲线_线段距离、键盘、鼠标、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个 SmoothLife 连续细胞自动机实现。它在反馈 buffer 中持续保存细胞场和卷积统计，使用内盘/外环平均密度进入平滑 sigmoid 规则，产生比离散 Life 更连续的游走细胞、丝带和收缩网络。

**做法拆解**

两 pass：Buffer A 保存并迭代状态，Image pass 把状态映射成颜色。Buffer A 的状态通道含义很明确：x 是当前细胞值，y/z 存外环和内盘卷积结果。convolve 对半径 r.x=10、r.y=3 的邻域求积分，分别得到 ring 与 disk 的平均占用率。 SmoothLife 规则由四个阈值 b1/b2/d1/d2 和两个平滑宽度 alpha_n/alpha_m 定义。transition_function 用 sigmoid 组合 birth/survival 曲线，再以 dt=0.30 更新 color.x += dt * (2*transition - 1)。空格或前 10 帧会用 hash 加 texture 初始化；鼠标可画环形扰动；上下键用于清空或查看 transition function。Image pass 用 buffer.x/y/z 给细胞、外环、内盘上色，并用相邻采样增强边缘发光。

**独特亮点**

连续 cellular automaton 文档应先说明状态通道含义和卷积半径。；ring/disk 两类邻域可以在同一卷积循环里同时累积。；用 sigmoid 代替硬阈值能把 Life 规则推广到连续密度场。；交互调试键可以显示 transition function 或重置场，便于调参。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#855 The Chaos Factory / 太空、星云或天体视觉效果、#917 3D Water Box / 3D SPH 水箱流体模拟、#771 Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模...、#202 Viscous Fingering / 流体感连续元胞自动机 shader

**边界与注意**

- 朴素卷积双循环代价随半径平方增长，分辨率高时很贵。
- 初始纹理和随机场会显著影响短时间截图形态。
- 规则参数很敏感，稍微改动可能从活跃图案变成全灭或全满。

### #717 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...

- 原站：https://www.shadertoy.com/view/wlG3RW
- 深读：[doc](../../../deep-generated/shaders/wlG3RW-Volumetric_3D_fluid.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_3d_fluid_cubemap）
- 技术标签：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、体素_网格遍历、Cubemap、键盘、鼠标
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 3，keyboard 1；预览 视觉可预览

**为什么读它**

Volumetric 3D fluid 是一个用 cubemap 保存 128^3 体素场的 3D 流体模拟与体渲染案例。Cube A 在 cubemap page 中更新速度、密度和 curl，Image pass 在体素盒内 raymarch，并用 inferno 调色把涡量/速度可视化成火焰状体积流体。

**做法拆解**

这是 cubemap feedback 做 3D 体素流体的案例。Common 的 vcubeFromLMN / lmnFromVCube 把 128x128x128 体素域和多个数据 page 映射到 cubemap face 上；Cube A 是模拟 pass，Image 是体渲染 pass。 Cube A 里 doPage1 保存速度和密度，执行密度平滑、对流、粘性、压力修正、vorticity confinement 和 addSource 注入；doPage2 用中心差分计算 curl。Space 键清空密度，鼠标用于调整观察角度。 Image pass 用 boxClip 找体素盒入口/出口，march 在盒内逐步采样速度、密度和 curl，用 colormapInferno 把速度/涡量映射成橙紫色体积，并做前向 alpha 累积。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dfGRr | | Common | common | common.glsl | - | - | | Cube A | cubemap | cubemap.glsl | 1:key…

**独特亮点**

3D 体素状态可以映射到 cubemap feedback，而不是依赖真实 3D texture。；把速度/密度和 curl 放在不同 page，能在同一个 cubemap 管线里组织模拟中间量。；vorticity confinement 对烟火/火焰体积的视觉活性很关键。；体渲染调试时可切换显示速度、密度或 curl，而不只看最终颜色。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#777 Vein Melter / Vein Melter 相关的程序视觉效果、#742 Lava blaster / Voronoi particle tracking 驱动的熔岩...、#670 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程

**边界与注意**

- 当前缺本地 render sample，必须补默认状态、清空状态和不同观察角度截图。
- cubemap page 映射和帧反馈耦合很强，移植到普通 renderer 时需要重写数据布局。
- 这是视觉流体实验，不是高精度 Navier-Stokes 工程解算器。

### #753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader

- 原站：https://www.shadertoy.com/view/WdBGDm
- 深读：[doc](../../../deep-generated/shaders/WdBGDm-Everything_s_A_Caustic.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sound_simulation）
- 技术标签：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、Sound Pass 合成声音、色散_RGB Shift、Hash_随机
- Pass/Input：pass buffer 4，image 1，sound 1；input buffer 12；预览 完整可预览

**为什么读它**

Everything's A Caustic 是一个“流体场驱动焦散”的多 pass shader。它没有真实追踪光线穿过水面，而是把流体梯度当作折射法线，用局部线段距离和多波长加权近似 caustic，然后通过反馈和径向合成增强水下观感。Sound pass 让它成为完整的 audiovis 样本。

**做法拆解**

代码结构为四个 feedback buffer + Image + Sound，复杂度为 high。Buffer A/B 维护流体与折射坡度，Buffer C 把坡度转换成多波长焦散强度，Buffer D 记录鼠标拖动，Image 做中心辐射式合成，Sound 生成随机和弦/旋律。 主要技术归类为：fluid feedback、caustic approximation、slope-to-normal refraction、multi-buffer simulation、mouse force injection、temporal accumulation、radial blur composition、procedural sound synthesis。 - GLSL 行数：194 - GLSL 字节数：5383 - 主要函数名：A, B, C, I, S, T, X, dI, hash31, ln, mainImage, mainSound - bufferReads: 0 - textureSamples: 12 - loops: 6 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer0…

**独特亮点**

用一个 buffer 存 advected coordinate，另一个 buffer 存物理状态，可以把半拉格朗日回溯和状态更新拆开。；焦散可以不做真实 photon tracing，先从水面坡度估计折射方向，再用局部距离衰减近似高亮线。；多个折射率参数分别映射到 RGB，可以低成本产生色散感。；鼠标拖动路径可通过线段距离注入力，比只在当前鼠标点注入更连续。；Sound pass 可作为“纯时间函数生成音乐”的参考，不依赖外部音频资源。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#917 3D Water Box / 3D SPH 水箱流体模拟、#771 Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模...、#945 Drippy Room / 早期 multipass 水面房间示例、#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟

**边界与注意**

- 焦散是视觉近似，不是能量守恒的物理 caustics。
- 依赖多 pass feedback；本地预览器必须正确处理 Buffer A/B/C/D 的上一帧读取。
- Sound pass 需要 WebAudio/离线音频支持；静态截图只能验证视觉，不能验证合成音乐。

### #787 My virtual slime molds / 二维黏菌反馈系统

- 原站：https://www.shadertoy.com/view/WtBcDG
- 深读：[doc](../../../deep-generated/shaders/WtBcDG-My_virtual_slime_molds.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simulation）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、SDF_Raymarching、鼠标、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

My virtual slime molds 是一个二维黏菌反馈系统：粒子被编码在像素中，通过 reintegration 保持连续移动，再通过 trail sensing 和压力/边界力产生自组织网络。它对 AI/人类学习的价值在于“如何把大量粒子状态打包进 texture，并用局部邻域完成稳定传播”。

**做法拆解**

代码结构为 Common + Buffer A + Buffer B + Image，复杂度为 high。Buffer A 做粒子 reintegration/advection，Buffer B 做力和速度更新，Image 渲染当前粒子密度/轨迹。 主要技术归类为：slime mold simulation、packed particle state、conservative reintegration、SPH-like pressure force、pheromone/trail sensing、sensor steering、mouse force injection、border collision、feedback particle system。 - GLSL 行数：368 - GLSL 字节数：8381 - 主要函数名：Dir, G, G0, Pf, Reintegration, Rot, Simulation, V, bN, border, decode, distribution, encode, hash32, hsv2rgb, mainImage, mixN, saveParticle, sdBox, unpack - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 4 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs…

**独特亮点**

用 float bit packing 存局部位置和速度，可以在 RGBA buffer 中放下较复杂的粒子状态。；Reintegration 先推进邻居粒子再分配质量，比简单 nearest-pixel 移动更平滑、也更守恒。；黏菌 steering 可用前方左右两个 sensor 读取 trail 强度，再施加侧向力。；将边界写成 SDF 并用数值法线反弹速度，可快速加入容器或障碍。；Image pass 与模拟 pass 分离，方便替换渲染风格而不改动力学。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#722 Biological Particles / 高度压缩的多缓冲生态模拟、#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#541 Curling Smoke / curl noise 反馈烟雾 shader、#917 3D Water Box / 3D SPH 水箱流体模拟

**边界与注意**

- 这是视觉/动力学模拟，不是真实生物黏菌模型。
- 对 feedback 精度、pass 顺序和 float bit packing 支持敏感；部分移动端或降精度路径可能出错。
- 初始粒子只在中心区域播种，长时间形态依赖随机 seed、边界和 trail 参数。

### #805 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本

- 原站：https://www.shadertoy.com/view/tlX3zs
- 深读：[doc](../../../deep-generated/shaders/tlX3zs-Lattice_Reaction.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simulation）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、高度场追踪、SDF_Raymarching、鼠标、Bloom_Glow、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 4，image 1；input buffer 5；预览 完整可预览

**为什么读它**

Lattice Reaction 是一个短代码但结构清晰的多 pass 反应扩散样本。它的重点不是复杂函数，而是把同一更新 pass 串联多次：浓度扩散、反应项、梯度平流和高度化着色层层叠加，最终形成明亮的蜂窝/裂纹网络。

**做法拆解**

代码结构为 Buffer A/B/C 三段连续状态更新 + Buffer D 高度/光照转换 + Image 后处理合成，复杂度为 high。A/B/C 使用同一段短小反应扩散代码串联执行，相当于一帧内多次迭代；D 把状态 x 当高度场做简化射线/反射着色；Image 从 D 做方向性拖影。 主要技术归类为：reaction-diffusion、gradient advection、multi-step feedback、height-field lighting、iterative simulation、mouse reset、screen-space glow/blur。 - GLSL 行数：166 - GLSL 字节数：4692 - 主要函数名：A, ln, mainImage - bufferReads: 0 - textureSamples: 5 - loops: 6 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer03.png | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer /media/previz/buff…

**独特亮点**

多个 buffer 轮流执行同一更新公式，可以在一帧内增加迭代次数，适合反应扩散、扩散平滑和状态传播。；Q.zw 存梯度/位移，Q.xy 存反应物浓度，是把 advection 和 reaction 存在同一 RGBA texture 的紧凑做法。；用状态场的一通道直接转高度，再做简化高度面 ray step，可以把 2D 模拟渲染成有厚度的发光结构。；鼠标清零扰动比注入常量更适合观察系统如何重新长出纹理。；Image 末端的方向性多采样可以把模拟结果从“数值图”变成视觉作品。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#682 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...、#855 The Chaos Factory / 太空、星云或天体视觉效果、#958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统、#777 Vein Melter / Vein Melter 相关的程序视觉效果

**边界与注意**

- 反应项是经验公式，不对应标准 Gray-Scott 参数化模型。
- A/B/C 的 pass 名义不同但代码重复，理解时应按“迭代次数”而不是独立职责来看。
- 高度着色是视觉近似；Buffer D 的 shadow/reflection 迭代不是严格的物理光照。

### #192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader

- 原站：https://www.shadertoy.com/view/WdyGzy
- 深读：[doc](../../../deep-generated/shaders/WdyGzy-Lattice_Boltzmann_.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_lattice_boltzmann_fluid_field_visualization）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、鼠标、纹理采样、Bloom_Glow、法线_阴影_AO、体积渲染
- Pass/Input：pass buffer 4，image 1；input buffer 8，texture 1；预览 完整可预览

**为什么读它**

一个基于格子 Boltzmann 思路的二维流体 shader。它用四通道存储上下左右方向的分布，通过压力梯度、速度回溯、边界交换和粘性混合推进流场，再让坐标场随流体变形输入图像，最后用法线高光和 glow 可视化。

**做法拆解**

Buffer A 是流体演化核心。每个像素的 vec4 表示四个方向上的能量或分布，v 从左右/上下差值得到速度，p 求平均得到压力。A(U) 先按速度回溯坐标再取样，相当于做半拉格朗日式平流；随后根据上下左右邻居的压力梯度更新四个方向的能量，并加入边界、粘性混合和重力偏置。 Buffer D 保存随流体移动的坐标场，初始值为屏幕坐标，之后同样随速度回溯并受邻域能量交换影响。Buffer B 用 Buffer D 去采样一张输入图，形成被流体扭曲的图像；Buffer C 根据 Buffer B 的邻域差分估算法线并做高光照明。Image pass 再做一个小范围的 lens flare / glow 合成，输出最终抽象流体。

**独特亮点**

vec4 可以分别存储四个方向的流体分布，用差值得到速度。；坐标场随流体一起推进后，可用来扭曲任意输入图像或纹理。；对二维标量/颜色场做邻域差分估算法线，可以快速生成液体高光。；鼠标重置或注入区域适合作为流体实验的交互入口。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#26 Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟、#383 single pass CFD / 这是一个单 buffer 的二维流体近似、#232 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#777 Vein Melter / Vein Melter 相关的程序视觉效果

**边界与注意**

- 这是视觉化的格子 Boltzmann 近似，不是严格工程流体求解器。
- 参数和边界条件偏艺术调试，稳定性依赖分辨率与时间步。
- 当前输出偏抽象，需要额外配色/材质设计才能变成具体水、烟或墨水。

### #347 physics engine / 在 Shadertoy buffer 中实现的刚体方块物理引擎

- 原站：https://www.shadertoy.com/view/MdXBD8
- 深读：[doc](../../../deep-generated/shaders/MdXBD8-physics_engine.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、相机射线与解析几何求交、解析几何求交、SDF_Raymarching、纹理采样、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass buffer 4，image 1；input buffer 14，texture 1；预览 完整可预览

**为什么读它**

一个在 Shadertoy buffer 中实现的刚体方块物理引擎。它用 texture 像素存 cube 的位置、四元数、速度、角速度、碰撞点、分离平面和约束力，通过 Verlet/约束求解、摩擦锥和排斥力模拟 16 个立方体的碰撞堆叠，再用平面相交渲染方块。

**做法拆解**

这是四个 buffer 加 Image 的状态模拟。Image 顶部注释已经给出算法说明：Buffer A 为每对 cube 分配 12x4 像素，计算最多 48 个碰撞点；右侧还存 30 种候选分离平面，包括边-边叉乘和平面-顶点情况。Buffer B 从 A 中选择最佳分离平面，同时把上一帧 C 的力作为初值更新速度和角速度。Buffer C 对每个碰撞点计算放松相对速度所需的力，并把切向力限制在 friction cone 中。Buffer D 把力施加到速度/角速度，加入穿透排斥力，更新位置、四元数旋转和重力。 渲染端 Image 反而很直接：没有 raymarch，而是对每个 cube 的六个平面做 ray-box intersection，选最近面，按法线做天空光、太阳光、阴影检查和 Fresnel 反射。截图中的方块位置来自模拟 buffer，不是手写动画。

**独特亮点**

多 buffer 可以当作小型 compute texture 使用，把每个物体/碰撞对映射到固定像素区域。；刚体碰撞要同时存 collision points 和 separating plane，后续解力和穿透修正才有依据。；渲染不必复杂；对物理 shader，状态布局和约束求解比画面材质更重要。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#945 Drippy Room / 早期 multipass 水面房间示例、#140 curtain and ball / 多 buffer 布料物理实验、#917 3D Water Box / 3D SPH 水箱流体模拟、#771 Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模...

**边界与注意**

- 作者说明不同 GPU 上结果会不同，且没有 compute shader 时很难完全消除弹性。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #348 Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟

- 原站：https://www.shadertoy.com/view/Wt2BR1
- 深读：[doc](../../../deep-generated/shaders/Wt2BR1-Emergence_of_life.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_emergent_life_particle_slime_fluid）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪、Cubemap、键盘、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 9，keyboard 2，texture 2，cubemap 1；预览 视觉可预览

**为什么读它**

一个粒子-流体-黏菌混合的多 buffer 生命涌现模拟。它把位置、速度和质量打包在纹理中，先保守搬运密度，再用压力梯度与 slime-mold 感知力更新速度，随后平滑密度并平流颜色，最终把密度场映射成蓝色有机纹理。

**做法拆解**

这是 Common + Buffer A/B/C/D + Image 的状态模拟。Common 定义数据打包：把二维 offset/velocity 用 PACK/UNPACK 编进 float，从而在纹理通道中存局部位置 X、速度 V 和质量/密度 M。Buffer A 做保守质量搬运：对邻域内上一帧粒子分布积分，计算落入当前像素的质量、中心和速度，并把密度向目标值归一化。空格可重置初始条件。 Buffer B 计算动力：压力梯度来自邻近密度，速度场可算 div/curl；同时以当前速度方向为中心发散出 slime mold sensors，从 Buffer C 的平滑密度/速度中采样，并添加转向力。Buffer C 对 A 的状态做高斯平滑，输出平滑速度和密度。Buffer D 负责颜色/场的 normal advection，根据速度回溯采样上一帧颜色。Image 默认不是 3D heightmap，而是直接用密度 r 的三次方进入 sin(vec4(1,2,3,4)*25*r^3) 上色。

**独特亮点**

复杂 2D 模拟可以把 position offset、velocity 和 mass 打包在 RGBA texture 中循环更新。；保守搬运时从邻域反向收集“会落入当前像素的质量”，比直接前向写入更适合 fragment shader。；slime mold sensors 与压力/流体项混合，会产生比单一 CA 更有生命感的分叉纹理。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#917 3D Water Box / 3D SPH 水箱流体模拟、#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#383 single pass CFD / 这是一个单 buffer 的二维流体近似、#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟

**边界与注意**

- 参数很多，稳定性和视觉结果高度依赖分辨率、帧数和反馈初始化。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #548 Satin Flow / 多 buffer 曲率驱动流动纹理

- 原站：https://www.shadertoy.com/view/Mstczn
- 深读：[doc](../../../deep-generated/shaders/Mstczn-Satin_Flow.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_satin_flow_curvature_advection）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、PBR、BRDF、粗糙度与金属度、法线、阴影、AO 与基础光照、高度场追踪、键盘、抗锯齿、Blur_Gaussian_Bokeh、PBR_BRDF
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 12，keyboard 1；预览 视觉可预览

**为什么读它**

一个多 buffer 曲率驱动流动纹理。它在反馈场中估计离散曲率来控制 advection，再用拉普拉斯和 Poisson 卷积生成高度场，最终以抗锯齿 bump normal 和 GGX 高光渲染成红色缎面。

**做法拆解**

多 pass。shader 描述写明这是用 surface curvature 控制 advection 的实验。Common 提供 IQ simplex noise 和 Noby Goo 中的 GGX 高光函数。 Buffer B 保存位置/状态场 u。它从 Buffer A 的速度场读取 v，做 3x3 gaussian blur 后用 du = u_blur + TIMESTEP * v.xyz 推进位置，并用软 clamping 防止向量长度爆掉。前 10 帧或 reset 时用 simplex noise 初始化。 Buffer A 保存速度/导数场。它读取 Buffer B 的当前位置 u 和上一轮速度 v，对 12 个邻接方向计算距离非线性权重 di_*，同时计算围绕当前点的角度和 gcurve = TWO_PI - sum(angles)，近似离散高斯曲率。随后把邻居偏移加权成 ma，再用两次 advect 进行反馈式平流，得到新的 dv。 Buffer C 计算输入场的散度/拉普拉斯相关量：laplacian 实际由 x/y 差分组合而成，输出 -laplacian，alpha 通道混合当前长度和旧 mip 值，用于后续低频信息。 Buffer D 是定制 Poisson solver kernel。它用 11x11 权重数组 a 和 b 卷积 Buffer C 与旧状态，相当于对拉普拉斯场做扩散/泊松式平滑求解，生成最终供 Image 使用的高度/密度场。 Image pass 把 Buffer D 的 x 通道当高度场。它读取 3x3 邻域构造多个 dx/dy 组合，对 bump normal…

**独特亮点**

曲率可以从邻域角度亏损近似得到，并直接反馈到流动速度里。；用独立 pass 解拉普拉斯/Poisson 场，能把模拟逻辑和最终材质 shading 分开。；对 bump normal 的 3x3 组合做加权平均，可以减少高频高度场在 specular 中的闪烁。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#414 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader、#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#917 3D Water Box / 3D SPH 水箱流体模拟

**边界与注意**

- 多 buffer feedback 对 pass 顺序、mipmap 和 reset 通道依赖较强。
- 物理上更接近数值纹理实验，不是布料力学模拟。

### #767 Fluid solver / 压缩到单 buffer 的流体模拟参考

- 原站：https://www.shadertoy.com/view/XlsBDf
- 深读：[doc](../../../deep-generated/shaders/XlsBDf-Fluid_solver.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simulation）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、SDF_Raymarching、Hash_随机、Value_Perlin_Simplex 噪声、体积渲染、可完整预览、反馈 Buffer
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Fluid solver 是一个压缩到单 buffer 的流体模拟参考。它不追求高精度压力投影，而是把 advection、扩散、密度修正、压力梯度修正和移动源都放在一个 pass 内，适合作为前端或 shader 实验中的“够用型流体彩色背景”基础。

**做法拆解**

代码结构为 self-feedback Buffer A + Image，复杂度为 medium。Buffer A 是流体求解器；Image pass 不参与模拟。 主要技术归类为：single-buffer fluid solver、semi-Lagrangian advection、Navier-Stokes approximation、velocity/density/ink state、simplex-noise pen source、pressure-gradient divergence correction、diffusion/viscosity、color-by-velocity。 - GLSL 行数：141 - GLSL 字节数：3568 - 主要函数名：mainImage, pen, random3, simplex3d - bufferReads: 0 - textureSamples: 2 - loops: 0 - noiseMentions: 5 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buf A | buffer | buffer_a.glsl | 0…

**独特亮点**

将速度、压力/密度、染料打包进 RGBA，可以用一个 feedback texture 完成基础流体。；半拉格朗日回溯 T(p；dt*c.xy) 是稳定流动感的核心，适合低成本实现。；用移动噪声点作为持续注入源，比固定鼠标点更适合自动 demo。；速度方向转 hue、染料转亮度，是快速可视化流体向量场的常用方式。；单 buffer solver 适合做教学或装饰背景，但不要把它当作严格物理模拟。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#722 Biological Particles / 高度压缩的多缓冲生态模拟、#787 My virtual slime molds / 二维黏菌反馈系统、#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#151 Sinuous / 用粒子和反馈伪装流体的多 pass shader

**边界与注意**

- 压力投影非常近似，没有多次 Jacobi/Poisson 迭代，长时间运行会有数值伪影。
- 没有鼠标交互，源点由 simplex noise 自动驱动。
- 状态全在一个 buffer 中，调参时速度、密度和染料容易相互影响。

### #945 Drippy Room / 早期 multipass 水面房间示例

- 原站：https://www.shadertoy.com/view/MstGWX
- 深读：[doc](../../../deep-generated/shaders/MstGWX-Drippy_Room.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_feedback_water_room）
- 技术标签：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、相机射线与解析几何求交、解析几何求交、高度场追踪、SDF_Raymarching、纹理采样
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 2；预览 完整可预览

**为什么读它**

一个早期 multipass 水面房间示例。Buffer A 用 self-feedback 维护水面高度波，Image pass 把高度场当作可折反射水面，在盒子房间中追踪反射和折射，组合出木纹房间、旋转内盒、滴水扰动和水面镜像。

**做法拆解**

这是 Buffer A + Image 的两 pass shader。Buffer A 保存水面高度状态，fragColor.rg = texture(iChannel0, fragCoord).gr 先交换历史 R/G 通道，然后用 8 邻域平均减去上一状态的方式近似波动方程。旋转内盒投影到水面时会向高度场注入扰动，随机位置也会周期性加 drips，最后乘 density=.9 做衰减。 Image pass 负责房间和水面渲染。box1() / box2() 是 axis-aligned box 的 ray intersection，用于外部房间盒和内部旋转盒。textureBox1() 采样墙面木纹并加聚光/阴影，textureBox2() 给内部盒子采样另一张纹理并计算简化光照。 主渲染先设置固定相机，再随时间绕 y 轴慢慢转动。水面位于 h0=.1 到 h1=-.4 的层内，代码沿 ray 线性扫描 256 步，找到高度 buffer 与扫描深度的交点。命中水面后用邻近高度估计法线，计算 refract() 和 reflect()，分别追到房间盒或内部盒，最后用 Fresnel 混合反射/折射并乘水色。末端用简单 tone mapping 和 sqrt() gamma。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 3:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b72…

**独特亮点**

双通道 ping-pong 状态可在单个 buffer 中近似波动传播。；高度场不必 mesh 化；沿视线扫描高度层即可做屏幕内水面求交。；用 buffer 高度差估计法线，可直接接 reflect/refract。；房间盒和物体盒都用解析 box intersection，结构简单、成本低。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#917 3D Water Box / 3D SPH 水箱流体模拟、#753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#621 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader、#140 curtain and ball / 多 buffer 布料物理实验

**边界与注意**

- 水面求交是固定 256 步线性扫描，不是自适应 raymarch，成本和精度都固定。
- 波动方程是视觉近似，没有真实流体边界、粘性或能量守恒。
- 依赖木纹/噪声等外部 texture；缺资源时材质会显著退化。

### #964 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机

- 原站：https://www.shadertoy.com/view/MsscD4
- 深读：[doc](../../../deep-generated/shaders/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_feedback_cellular_fluid）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、Hash、随机、噪声与 fBM、鼠标、纹理采样、Domain Warping、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass buffer 2，image 1；input buffer 3，texture 1；预览 完整可预览

**为什么读它**

一个带鼠标双涡旋扰动的连续元胞自动机。Buffer A 用 3x3 邻域计算 laplacian、curl 和 divergence 来演化三通道状态；Buffer D 记录上一帧鼠标；拖动时坐标场先被双涡旋 warp，再继续反馈演化，Image pass 把状态 z 分量调色成彩色 viscous fingering。

**做法拆解**

这是 Buffer A + Buffer D + Image 的三 pass feedback shader。Buffer D 在一个很小的区域写入当前 iMouse.xyzw，供下一帧读取，从而计算鼠标位移。Buffer A 是核心状态场，前三通道保存连续 CA 状态，前 10 帧用噪声纹理初始化。 Buffer A 先通过 mouseDelta() 读取 Buffer D 里的上一帧鼠标。如果鼠标拖动存在，vortex_pair_warp() 会在鼠标位置两侧构造一对反向旋转的涡旋：vortex_warp() 使用复数乘法旋转局部坐标，warpFilter() 控制影响范围。这个 warp 会先扭曲采样坐标，再读取上一帧 Buffer A。 随后 Buffer A 读取 3x3 邻域，使用中心、边、角三组权重计算 laplacian；根据邻域向量差分计算 curl 和 divergence。curl 经过 sign(curl) * pow(abs(curl), pwr) 变成局部旋转角，divergence 和 laplacian of divergence 影响扩散/收缩。最终把更新后的 (a,b,div) clamp 到 [-1,1] 存回 buffer。 Image pass 很轻：读取 Buffer A 的 xyz，normalize 后取 norm.z，再用一行调色把正负和强度映射成蓝黑到黄橙的分支纹理。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.…

**独特亮点**

把上一帧鼠标写入单独 buffer，是 Shadertoy 中计算 mouse delta 的常见办法。；局部涡旋不必改状态值，可以先 warp 采样坐标，再读取 feedback 状态。；curl/divergence/laplacian 的组合能生成流体感强但成本低的连续 CA。；显示 pass 保持极简，调色和状态演化解耦，方便换 palette。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#787 My virtual slime molds / 二维黏菌反馈系统、#264 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader、#541 Curling Smoke / curl noise 反馈烟雾 shader

**边界与注意**

- 这是视觉连续 CA，不是真实 Navier-Stokes，也不模拟黏度和压力求解。
- 不拖动鼠标时，256 帧后代码会保持上一状态，动态主要依赖交互。
- 参数耦合强，轻微改动 cs/ls/ps/ds/pwr 都可能改变图案稳定性。

### #232 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader

- 原站：https://www.shadertoy.com/view/MdGBWG
- 深读：[doc](../../../deep-generated/shaders/MdGBWG-Global_Wind_Circulation.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、星空、星云、行星与宇宙尺度、Blur_Gaussian_Bokeh、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览、多 Pass 管线
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 7；预览 完整可预览

**为什么读它**

一个基于海陆图和简化气压模型的全球风场 shader。它先按纬度、海陆和季节生成平均海平面气压，再通过模糊、压力梯度和 Coriolis 项得到风向量，最后用流线把全球环流可视化到世界地图上。

**做法拆解**

Buffer A 存储 1-bit 海陆地图，数据由压缩位图和调色板解码。Buffer B 在一张 buffer 的四个象限中依次计算四个 pass：mslp 按纬度和海陆生成平均海平面气压及季节变化项，pass1 做水平高斯模糊，pass2 做垂直模糊，pass3 根据 iTime 模拟月份生成时间相关气压，pass4 从相邻气压差得到梯度，并加入随纬度变化的 Coriolis 项得到风向量。 Buffer C 使用 getVelocity 和 getPosition 对粒子/流线做反复推进，让风流线能沿向量场运动。Image pass 再把海陆图、气压/风线和地图轮廓合成，支持原始矩形投影，也预留了 Mollweide 投影开关。

**独特亮点**

可把一个 buffer 切成四个象限，在同一纹理中缓存多个中间场。；从压力场的邻域差分生成风向，再加纬度相关 Coriolis 项，是轻量气候可视化的核心。；海陆图可压缩进 shader 数据，避免外部纹理依赖。；流线/粒子位置单独缓存，能把静态向量场变成动态风场。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#917 3D Water Box / 3D SPH 水箱流体模拟、#769 Gravitational waves / 把水波反馈用于引力波视觉化的 shader

**边界与注意**

- 这是简化气候模型，不是数值天气预报。
- Common 中包含 Hash without Sine 的 CC BY-SA 4.0 来源，复用时要保留对应来源。
- 地图分辨率是 2.5 度级别，海岸线和局地风都很粗略。

### #264 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader

- 原站：https://www.shadertoy.com/view/MlVfDR
- 深读：[doc](../../../deep-generated/shaders/MlVfDR-Fluid_Mosaic.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fluid_voronoi_mosaic_deep）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、音频、鼠标、键盘与交互控制、曲线_线段距离、音乐 FFT、纹理采样、Voronoi_Cellular、依赖音频
- Pass/Input：pass buffer 4，image 1；input buffer 12，musicstream 1；预览 完整可预览

**为什么读它**

一个流体驱动的自修复 Voronoi 粒子 shader。Buffer A / D 用短反馈算法维护速度和压力，Buffer B 把每个像素当作带身份的粒子单元，通过回溯、邻域竞争和复制保持 Voronoi 分区连续，Image 再用邻域距离差画出黑色 cell 边界，并用身份参数和音频相位生成彩虹色流线马赛克。 在学习地图里，它适合作为“状态场分离”的案例：速度场不负责颜色身份，粒子身份场不负责物理压力，最后渲染层再把身份差异转成图案边界。这个分工比单纯看颜色更值得学。

**做法拆解**

这是一个非常短但结构清楚的四 buffer feedback shader。它的关键不是 Navier-Stokes 的完整物理正确性，而是把两个状态场分开维护：Buffer A / D 存速度和压力，Buffer B 存粒子位置与颜色身份，Image 把身份场渲染成 mosaic。Buffer C 只保存当前和上一帧鼠标，用来给流体和粒子注入交互扰动。 Buffer A 和 Buffer D 是同一套 fluid step。每个像素先用当前速度反向取样 Q = T(U0)，再通过四邻域函数 X 更新速度和压力。X 会看邻居速度把坐标推到 V0/V1，用长度差和压力差估计新的 pressure，并把 pressure 差反馈到 Q.xy 速度中。之后代码在五个固定位置写入喷口速度，鼠标拖拽则通过点到线段距离 ln 给局部注入速度和压力。 Buffer B 是本 shader 的真正亮点：Voronoi particle tracking。Q.xy 存当前像素所属粒子的位置，Q.zw 存颜色身份参数。每帧先用流体速度回溯 U = U - T(U).xy，取到上一帧粒子，再检查上下左右四个邻居。swap 比较“当前粒子位置到 U 的距离”和“邻居粒子位置到 U 的距离”，如果邻居更适合，就把邻居身份复制过来。代码里还写了 self-healing 版本和非 self-healing 版本的切换思路。 这个“自修复”很重要。普通粒子 advection 会拉开空洞、断裂或变得稀疏；这里每个像素都在四邻域里竞争最近粒子，所以身份场会自动填补缝隙，保持完整的 Voronoi 分区。流体负责移动，Voronoi 竞争负责保持镶…

**独特亮点**

流体速度场和粒子身份场分离，可以同时获得平滑运动和清晰 mosaic 边界。；让粒子在邻域中按距离竞争，并允许概率复制，可以自动修补空洞。；鼠标轨迹可以作为速度扰动，也可以直接生成新粒子。；用粒子邻域距离差做暗边，能把抽象流体转成有结构的彩色带。；音频不一定要驱动模拟本体，放在最终调色层更容易保持反馈系统稳定。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#99 Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统、#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#964 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机

**边界与注意**

- 源码中未看到明确许可声明。
- 依赖历史 buffer，静帧只代表某一时刻的流线结构。
- 更适合归入 fluid particles / Voronoi advection / self-healing mosaic，而不是普通流体彩带。

### #740 Squishy balls / 把简化物理状态写进 feedback buffer

- 原站：https://www.shadertoy.com/view/ltjBzK
- 深读：[doc](../../../deep-generated/shaders/ltjBzK-Squishy_balls.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、解析几何求交、SDF_Raymarching、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Squishy balls 是一个把简化物理状态写进 feedback buffer，再用 SDF 变形渲染软球碰撞的 shader。它的价值不只是“几个球在盒子里动”，而是展示了 Shadertoy 中如何用纹理像素保存对象状态，并把状态反馈给下一帧的几何生成。视觉上适合索引为软体球、挤压变形、透明容器、程序物理；算法上适合作为 feedback simulation + raymarch rendering 的紧凑案例。

**做法拆解**

代码结构为 self-feedback buffer + image，复杂度为 medium。Buffer A 在前两行像小型状态纹理一样保存 5 个球的位置和速度，Image 读取这些状态后做 deformable SDF/raymarch 渲染。 主要技术归类应收敛为：SDF deformation、inverse metaballs、state stored in buffer pixels、simple physics feedback、raymarching、ambient occlusion、soft shadow、PBR-ish shading、transparent container box。 - GLSL 行数：424 - GLSL 字节数：11635 - 主要函数名：calcAO, hash3, iBox, mainImage, map, march, normal, rotx, roty, sbox, shade, shadow, smax, tri, tri3, triNoise3d - bufferReads: 0 - textureSamples: 15 - loops: 8 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 13 - lightingMentions: 6 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl…

**独特亮点**

用 buffer 的少量像素保存对象状态，适合 Shadertoy 这类没有结构化 uniform 数组更新能力的环境。；物理和渲染拆 pass：Buffer A 只管位置/速度，Image 只管距离场和材质，职责清楚。；用 smax(dm, -d[i]) 这类 smooth maximum 组合方式制造球体之间互相压扁/排斥的“反向 metaball”外形。；简单指数排斥 + 摩擦 + 重力就能产生有生命感的软体运动，不一定需要完整刚体/软体求解器。；外层玻璃盒可以用解析 box intersection 单独处理，不必并入主 SDF 造成材质逻辑混乱。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#917 3D Water Box / 3D SPH 水箱流体模拟、#958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统

**边界与注意**

- 作者注释说明 deformable 版本会带来多项式级 SDF 计算增长；球数量扩大后会很快变慢。
- 物理是视觉近似，不是严格体积守恒或稳定软体模拟。
- License 为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，工程复用时要注意非商业和相同方式共享限制。

### #60 Chimera's Breath / 带 vorticity confinement 的实时 2D...

- 原站：https://www.shadertoy.com/view/4tGfDW
- 深读：[doc](../../../deep-generated/shaders/4tGfDW-Chimera_s_Breath.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_vorticity_fluid_smoke）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、体积渲染、可完整预览、反馈 Buffer、流体模拟、多 Pass 管线
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 6；预览 完整可预览

**为什么读它**

一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vorticity、ping-pong buffer 和烟雾上色。

**做法拆解**

Common 注释非常明确：主要兴趣是加入 vorticity confinement，并把 curl 存在 alpha 通道。solveFluid 是模拟核心：从上一帧速度场回采做 advection，加入两个自动运动源 point1/point2 和鼠标力，再计算邻域 curl/vorticity。定义 USE_VORTICITY_CONFINEMENT 后，代码根据 curl 梯度给速度补旋转能量，避免烟雾过快扩散成死水。 Buffer A/B/C 是 ping-pong/copy 结构，用于让单步模拟在多 buffer 中稳定传播；Buffer D 根据速度/颜色场做颜色 advection，并在两个源点注入不同 palette 的烟色。Image 只显示 Buffer D。

**独特亮点**

curl 存 alpha 通道，可以在同一个速度 buffer 中携带旋度信息。；vorticity confinement 能让低分辨率流体保持卷曲边缘。；模拟和颜色 advection 分开，便于替换 palette。；自动源点加鼠标交互，既能无人运行也能手动注入。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#717 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...、#742 Lava blaster / Voronoi particle tracking 驱动的熔岩...、#541 Curling Smoke / curl noise 反馈烟雾 shader

**边界与注意**

- 是视觉 Navier-Stokes 近似，不是严格物理求解。
- 多 buffer 反馈对初始化和渲染顺序敏感。
- 自动截图只显示当前时间的两股 plume，交互分支未覆盖。

### #190 Interactive Shoal of fish / 交互式二维鱼群 shader

- 原站：https://www.shadertoy.com/view/ldd3DB
- 深读：[doc](../../../deep-generated/shaders/ldd3DB-Interactive_Shoal_of_fish.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、鼠标、Hash_随机、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个交互式二维鱼群 shader。它用 Buffer A 为每条鱼保存位置和速度，通过鼠标排斥和鱼之间的局部规则更新运动，再用简单 SDF 鱼形在 Image pass 中绘制白色鱼群。

**做法拆解**

Common 里定义基础常量，Buffer A 保存每条鱼的位置和速度。每个鱼对应一格或一行纹理数据，Fish(i) 从缓冲读取状态。更新时先处理鼠标排斥力，再遍历其他鱼，根据距离做近距离避让、方向调整或聚合倾向，最后写回新的位置/速度。 Image pass 负责绘制。sdFish(i,p,a) 用一个简单二维距离场画鱼体，mainImage 遍历全部鱼，把每条鱼按其位置和朝向叠到画面上。它是典型的“Buffer 保存 agent 状态，Image 只负责可视化”的多 pass 小型群体系统。

**独特亮点**

多 agent 状态可以直接存进缓冲纹理，每个像素/texel 对应一个个体。；鱼群、鸟群、粒子群都可从“避让 + 对齐 + 聚合”规则开始。；行为模拟和绘制拆分后，视觉形状可以随时替换。；鼠标力场是测试群体交互最简单有效的入口。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#54 Lover 2 / 多 buffer 的生成式一笔画曲线 shader、#855 The Chaos Factory / 太空、星云或天体视觉效果

**边界与注意**

- 鱼形和背景非常简化，不表现真实水体或生物细节。
- 个体数量受循环和缓冲布局限制，规模不宜过大。
- 当前规则偏示范性质，不是完整 boids 物理实现。

### #202 Viscous Fingering / 流体感连续元胞自动机 shader

- 原站：https://www.shadertoy.com/view/Xst3Dj
- 深读：[doc](../../../deep-generated/shaders/Xst3Dj-Viscous_Fingering.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、键盘、纹理采样、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO、体积渲染
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个流体感连续元胞自动机 shader。它在反馈缓冲中用 3x3 邻域计算 laplacian、curl 和 divergence，再把局部状态旋转和扩散，最终把状态法线的 z 分量显示成黑白 viscous fingering 图案。

**做法拆解**

Buffer A 是连续元胞自动机反馈。每个像素保存三通道状态，代码读取 3x3 邻域，按中心、边邻居、角邻居计算 laplacian。随后从邻域向量差分得到 curl 和 divergence：curl 决定局部旋转角，divergence 与 laplacian 一起影响状态的扩散和收缩。 更新规则把当前向量、laplacian、divergence 和旋转组合成新的 a,b,div，并 clamp 到 [-1,1]。前 10 帧或按键 reset 时用噪声初始化。Image pass 非常简单，只取 Buffer A 的三通道归一化后显示 norm.z，于是内部状态的 divergence/相位结构被转成黑白指状纹理。

**独特亮点**

反馈缓冲加 3x3 邻域足以生成复杂的流体/反应扩散纹理。；curl 控制局部旋转，divergence 控制收缩/扩张，两者组合能产生分叉。；显示层可以极简，只要内部状态设计得好，黑白也很有表现力。；reset 输入对这类自组织系统很重要，便于重新开始图案演化。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#151 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#964 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机、#264 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader

**边界与注意**

- 这是视觉类连续 CA，不是严格 Navier-Stokes 或真实黏性流体。
- 图案高度依赖初始噪声和参数，难以精确控制局部分支。
- 单张截图不能表达它的时间演化过程。

### #360 2D Cloth / 极简 2D Verlet 布料模拟

- 原站：https://www.shadertoy.com/view/4dG3R1
- 深读：[doc](../../../deep-generated/shaders/4dG3R1-2D_Cloth.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、曲线_线段距离、SDF_Raymarching、Hash_随机、可完整预览、布料_软体模拟、反馈 Buffer
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个极简 2D Verlet 布料模拟。它把 10x10 个粒子的当前位置和上一帧位置存在 buffer 像素中，通过重力、边界碰撞、结构/对角约束和顶部固定点形成下垂网格，再用距离场线段与圆点把弹簧网络渲染出来。

**做法拆解**

这个 shader 明确使用 MIT License。Buffer A 保存模拟状态，只使用纹理左上角 10x10 像素。每个像素的 RGBA 分别是当前粒子位置 xy 和上一帧位置 zw。初始化时把粒子放成规则网格，并给上一帧位置一点随机偏移。 运动使用 Verlet 思路：先把重力以 iTimeDelta^2 加到当前位置，再做屏幕边界碰撞，然后用 solveContrainsts 对上下左右结构弹簧和四个对角弹簧做距离修正。顶部一行 id.y > 8 被固定，最后用 np = 2*p.xy - p.zw 产生惯性并更新上一帧位置。Image pass 读取 10x10 粒子，使用 sdSegment 画结构线和对角线，再画带彩色条纹的节点圆。

**独特亮点**

小规模物理模拟可以直接把每个粒子绑定到一个 buffer 像素。；Verlet 只需要当前和上一帧位置，适合在 fragment shader 中实现。；结构弹簧加对角弹簧能显著增强布料抗剪切稳定性。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#54 Lover 2 / 多 buffer 的生成式一笔画曲线 shader、#463 Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader、#190 Interactive Shoal of fish / 交互式二维鱼群 shader、#458 SmoothLife(L) / SmoothLife 连续细胞自动机实现

**边界与注意**

- 规模只有 10x10，主要是教学示例，不是高分辨率布料方案。
- MIT 允许复用，但需要保留版权与许可声明。

### #463 Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader

- 原站：https://www.shadertoy.com/view/fsjyR3
- 深读：[doc](../../../deep-generated/shaders/fsjyR3-Lover.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 14；预览 完整可预览

**为什么读它**

一个用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader。它把整屏像素映射成链上粒子，Buffer A 更新粒子位置，Buffer B 把粒子链栅格化成线条和心形约束，Image 再加入纸纹理、彩色墨线和阴影。

**做法拆解**

六 pass：Common 定义宏、坐标索引、Gaussian 权重、heart mask、线段距离、hash/noise/fbm 和梯度；Buffer A 存一串点的状态；Buffer B 做最近点/线段覆盖；Buffer C/D 是中间 buffer 转发；Image 合成纸面和线条。 Buffer A 把每个像素索引当成一条长链上的点，_12/_21 在像素坐标和线性 id 之间转换。每个点受相邻若干链点的 Gaussian 弹力、Buffer D 中心形/距离场的排斥力影响，再更新速度 zw 和位置 xy。Buffer B 通过局部传播寻找每个屏幕像素最近的链点 id，并计算与前后点线段的距离，得到线条 mask；同时用 heart(U) 从 mask 中扣出纸心影响。Image 根据 Buffer B 的最近点 id 给线条上色，用 fbm 梯度做纸纹理，再沿竖直方向采样多次线条 mask 做阴影/压痕。

**独特亮点**

Shadertoy 可以把每个像素当作一个粒子，利用 _12/_21 做粒子 id 映射。；线条渲染可先求最近链点，再用前后点线段距离重建连续 stroke。；反馈模拟和最终纸面 shading 应分 pass，方便形成延迟/残影质感。；心形或任意 mask 可以作为力场，而不只是最终遮罩。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#54 Lover 2 / 多 buffer 的生成式一笔画曲线 shader、#360 2D Cloth / 极简 2D Verlet 布料模拟、#855 The Chaos Factory / 太空、星云或天体视觉效果、#805 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本

**边界与注意**

- 作品时间依赖强，短 settle 截图只看到演化阶段。
- 多 buffer 粒子链对分辨率敏感，改变分辨率会改变粒子数量和动态。
- 算法是视觉模拟，不是稳定的物理绳/纸张求解器。

### #541 Curling Smoke / curl noise 反馈烟雾 shader

- 原站：https://www.shadertoy.com/view/cl23Wt
- 深读：[doc](../../../deep-generated/shaders/cl23Wt-Curling_Smoke.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、云、雾、烟与体积积分、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个 curl noise 反馈烟雾 shader。它用 gyroid 噪声的有限差分生成卷曲速度场，从上一帧反向采样 advect 颜色，并在最终 pass 中用邻域差分给烟雾加方向光。

**做法拆解**

两 pass。Buffer A 是反馈流场，Image pass 负责把反馈结果做简单法线式 shading。 Buffer A 用 gyroid(p)=dot(sin(p),cos(p.yzx)) 构造三维噪声，noise 以 6 到 8 个 octave 叠加绝对值 gyroid。随后对噪声做有限差分：x = noise(pos+e.yxy)-noise(pos-e.yxy)，y = noise(pos+e.xyy)-noise(pos-e.xyy)，组合成 curl = vec2(x,-y)，得到无散度感的卷曲速度场。 除了 curl，代码还叠加一个从中心向外/向内振荡的径向力 -normalize(p)*sin(iTime*2.-length(p)*6.)。当前像素从上一帧 iChannel0 的偏移位置采样，形成持续 advection。边缘像素和首帧负责注入新颜色，颜色来自 IQ palette 风格的余弦调色。 Image pass 从 Buffer A 采样颜色，再用蓝噪声纹理扰动采样半径，比较邻近红通道生成近似 normal。dot(normal, normalize(vec3(0,1,1))) 给烟雾加了一层方向性明暗，所以输出不是单纯显示 buffer，而是带有浅浮雕感的流体纹理。

**独特亮点**

curl noise 可以由标量噪声的二维偏导组合得到，适合做不会快速塌缩的烟雾流线。；反馈 buffer 的边界持续注入颜色，可以让画面长期保持活性。；对流体标量场做邻域差分可快速得到假 normal，用很低成本增加体积感。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#787 My virtual slime molds / 二维黏菌反馈系统、#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#722 Biological Particles / 高度压缩的多缓冲生态模拟

**边界与注意**

- 这是视觉流场，不解 Navier-Stokes，也没有真实压力投影。
- 图案长期依赖 feedback，单帧截图只能代表当前累计状态。

### #684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...

- 原站：https://www.shadertoy.com/view/MstXWS
- 深读：[doc](../../../deep-generated/shaders/MstXWS-Raymarched_reaction-diffusion.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、SDF_Raymarching、鼠标、纹理采样、fBM_多层噪声、Hash_随机
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Raymarched reaction-diffusion 可作为“2D 模拟纹理驱动 3D SDF”的清晰模板。复刻时可以先只做 buffer 的 x/y 两通道反馈，确认反应扩散图案能稳定演化，再把它映射到球、地形或角色表面做位移。

**做法拆解**

代码结构是 self-feedback reaction-diffusion buffer + image raymarch，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：343 - GLSL 字节数：11869 - 主要函数名：blur, calcAO, calcNormal, castRay, hash, hash33, hsv2rgb, mainImage, map, noise, render, rotationMatrix, sdSphere, setCamera, softshadow, tx - bufferReads: 0 - textureSamples: 2 - loops: 3 - noiseMention…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用一个 buffer 同时存“原始值”和“模糊值”，下一帧就能低成本取近似扩散项。；反应扩散纹理不只可以做颜色，也可以作为 SDF 半径、法线或粗糙度的驱动源。；球面 UV 映射让二维反馈纹理快速变成 3D 生物/行星表面，但要注意极点和接缝。；固定相机加鼠标旋转模型，适合做材质实验的展示模式。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#722 Biological Particles / 高度压缩的多缓冲生态模拟、#787 My virtual slime molds / 二维黏菌反馈系统、#541 Curling Smoke / curl noise 反馈烟雾 shader、#964 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机

**边界与注意**

- Buffer 需要预热数帧，第一帧噪声状态不能代表最终图案。
- 这里的 reaction-diffusion 是视觉化简公式，不是完整 Gray-Scott 参数系统；如果要教学严谨模型，需要另开条目。
- 经纬 UV 会带来球体接缝和极点压缩，近距离镜头可能暴露纹理畸变。

### #742 Lava blaster / Voronoi particle tracking 驱动的熔岩...

- 原站：https://www.shadertoy.com/view/WdtXzs
- 深读：[doc](../../../deep-generated/shaders/WdtXzs-Lava_blaster.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_lava_voronoi_particle_fluid）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、火焰、极光、闪电、等离子与能量线、云、雾、烟与体积积分、SDF_Raymarching、键盘、Voronoi_Cellular、体积渲染、依赖键盘_鼠标交互
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 10，keyboard 1；预览 视觉可预览

**为什么读它**

Lava blaster 是一个 Voronoi particle tracking 驱动的熔岩/粒子流体 shader。它用 feedback buffer 传播粒子归属和速度，再从粒子场生成 Gaussian 密度、压力/散度辅助场和涡量可视化，最终把运动涡量渲染成高亮 lava blaster。

**做法拆解**

这是多 buffer feedback 的 2D Voronoi 粒子流体。Buffer A 保存每个像素当前归属的粒子位置 U.xy 和速度 U.zw；Check() 从 8 邻域复制离当前像素更近的粒子，实现 Voronoi 归属传播。如果当前位置离已有粒子太远，就生成新粒子。 粒子速度由压力梯度、鼠标扰动和中心 blaster 力共同更新。Buffer B/C/D 用 pdensity() 从粒子位置生成 Gaussian 密度/速度场，再通过邻域平均、divergence、blur 等中间量辅助压力和显示。 Image pass 读取密度和速度场，计算 vorticity，并把涡量和密度映射成红橙黄的 lava 发光图。按上箭头可切换密度/速度调试色。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 2:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png | 0:4dXGR8 | | Common | common | common.glsl…

**独特亮点**

Voronoi 粒子归属可以通过邻域复制传播，不需要显式粒子列表。；粒子距离场转 Gaussian density，适合生成发光熔岩、喷流和细胞状流体纹理。；中心 blaster 力和鼠标扰动能给反馈系统持续注入能量。；用 vorticity 而不是纯 density 着色，能让熔岩边缘和卷曲轨迹更有力量。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统、#717 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...、#855 The Chaos Factory / 太空、星云或天体视觉效果

**边界与注意**

- 当前缺本地 render sample，需补默认熔岩、调试显示和鼠标扰动状态。
- 这是 2D 粒子/密度反馈近似，不是三维岩浆或真实热流体模拟。
- 多 buffer 状态对初始化和帧数敏感，单帧截图无法说明动态质量。

### #769 Gravitational waves / 把水波反馈用于引力波视觉化的 shader

- 原站：https://www.shadertoy.com/view/ldy3zK
- 深读：[doc](../../../deep-generated/shaders/ldy3zK-Gravitational_waves.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_wave_feedback_blackholes）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、星空、星云、行星与宇宙尺度、反射、折射、Fresnel 与玻璃/水/晶体、高度场追踪、鼠标、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个把水波反馈用于引力波视觉化的 shader。Buffer A 运行二维波动方程，两个移动 source 代表双黑洞扰动；Image pass 用波高梯度折射/扰动 Kali 星场，再把 source 区域压黑，形成双黑洞和环形引力波效果。

**做法拆解**

这是 Buffer A + Image 的反馈波动 shader。Buffer A 基于 Hugo Elias 水波教程式的离散波方程：读取当前像素上一帧状态 c.x 与前一状态 c.y，再取上下左右四邻居 p10/p01/p21/p12，用 -(p11-.5)*2. + (neighbors - 2.) 更新波高并乘 .99 阻尼。两个随时间旋转的 source 通过 smoothstep() 注入，模拟双黑洞激发的波纹。边界像素复制邻近值，减少边缘破坏。 Image pass 先从 Buffer A 的左右/上下差分得到 grad，把它当假法线/位移，用来扰动 Kali stars 体积星场采样方向。kali_stars() 是折叠迭代星云函数，给出背景星云；波面 gradient 再参与漫反射和高光。最后根据同样的双黑洞 source mask 把中心区域压黑，形成黑洞吞噬感。鼠标按下时会以鼠标为中心放大查看。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buf A | buffer | buffer_a.glsl | 0:buffer self-feedback | 0:4dXGR8 |

**独特亮点**

经典水波方程 feedback 可以复用到引力波、声波、冲击波等抽象效果。；将高度场梯度当作背景采样扰动，是低成本折射/透镜视觉化方法。；同一 source mask 同时驱动波动注入和黑洞遮罩，可保证视觉结构一致。；双通道存当前/上一状态，是单 buffer 波动模拟常见做法。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#232 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#917 3D Water Box / 3D SPH 水箱流体模拟、#621 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader

**边界与注意**

- 这是视觉化，不是广义相对论或真实引力波模拟。
- Buffer A 初始和边界处理简单，长时间运行可能有数值耗散。
- 黑洞区域只是屏幕空间 mask，没有真实光线弯曲或吸积盘物理。

### #786 Everflow / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/ttBcWm
- 深读：[doc](../../../deep-generated/shaders/ttBcWm-Everflow.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_conservative_sph_like_fluid_musicstream_metadata）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、2D SDF 图形、Cubemap、鼠标、Hash_随机
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，cubemap 1，musicstream 1；预览 完整可预览

**为什么读它**

Everflow 是一个程序化水体或海面效果。代码结构属于 multi-buffer renderer，主要技术线索包括 SDF / distance field、volumetric rendering、lighting / material shading、temporal feedback / accumulation。它还会采样 cubemap、musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 multi-buffer renderer，复杂度为 high。 主要技术归类为：sdf-distance-field: SDF / distance field；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：380 - GLSL 字节数：8941 - 主要函数名：Dir, G, G0, Pf, Reintegration, Rot, Simulation, V, bN, border, decode, distribution, encode, hash32, hsv2rgb, mainImage, mixN, saveParticle, sdBox, unpack - bufferReads: 0 - textureSamples: 1 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 4 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#232 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#670 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程、#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-ttBcWm-Everflow/thumbnail.jpg

### #958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统

- 原站：https://www.shadertoy.com/view/lld3z8
- 深读：[doc](../../../deep-generated/shaders/lld3z8-Dynamical_Flame.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_dynamical_flame_feedback）
- 技术标签：火焰、极光、闪电、等离子与能量线、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、键盘、鼠标、纹理采样
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

Dynamical Flame 是一个用非线性反馈场做出来的火焰动态系统。它没有真实粒子，也没有三维体渲染，而是在一张 RGBA buffer 里保存图像空间的位移场，通过邻域传播、高斯模糊、advection 和 reaction 迭代让场产生持续翻卷。最终画面只是把这个场当作折射/扰动坐标，去采样底图并映射成红橙火焰。 它适合放进教学手册的“反馈模拟如何产生生命感运动”章节：同样是火焰，重点不是噪声叠加，而是状态场每帧被自己推进。

**做法拆解**

代码结构是 self-feedback buffer + image，复杂度为 medium。Buffer A 保存二维位移/速度状态场，Image pass 读取这个状态场去偏移底图采样，再用红橙调色和对比度处理得到火焰亮部。 - GLSL 行数：221 - GLSL 字节数：7545 - 主要函数名：advect, contrast, diagH, diagV, gaussian, mainImage, nl, normz, reset - bufferReads: 0 - textureSamples: 31 - loops: 1 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buf A | buffer | buffer_a.glsl | 1:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa…

**独特亮点**

用一个 buffer 同时保存局部位移和速度，形成可被下一帧继续推进的状态场。；advect() 从上一帧读取状态并做 Gaussian 邻域混合，负责让扰动随场迁移。；nl()、diagH()、diagV() 把相邻向量差变成非线性传播项，使纹理出现火焰式卷曲和分叉。；鼠标交互不直接画颜色，而是向动力系统注入局部位移，适合做可扰动火焰、熔岩、能量膜。；Image pass 的色彩工作相对轻：位移折射底图后，用红橙混合和 contrast/sigmoid 强化亮区。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#777 Vein Melter / Vein Melter 相关的程序视觉效果、#682 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...、#573 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader、#585 Waving particle surface / 多 pass 粒子波面 shader

### #65 Dry ice 2 / 完整的干冰雾模拟和渲染 demo

- 原站：https://www.shadertoy.com/view/WlVyRV
- 深读：[doc](../../../deep-generated/shaders/WlVyRV-Dry_ice_2.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_dry_ice_2d_fluid_to_ground_fog）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染、可完整预览、反馈 Buffer
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 7；预览 完整可预览

**为什么读它**

一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。

**做法拆解**

这是六个 pass 的流体/体积组合。Buffer A 保存速度和密度，先从压力场减去梯度，再做 Euler advection，并加入噪声扰动和小球运动造成的注入/排开。Buffer B 计算速度散度。Buffer C 和 Buffer D 是压力求解器，用预生成的大核权重在有限 pass 中近似多轮 pressure solve。Common 放几何相交、小球轨迹和 hash。 Image pass 不是直接显示密度，而是把密度场当作地面上的雾高度：sampleFog 从 Buffer A 取密度，Render 沿视线切片积分雾，并从小球光源方向再做 shadow integration，所以雾会遮光、发亮、投影。

**独特亮点**

复杂流体可以拆成速度/密度、散度、压力、渲染四类 pass。；二维流体密度能作为三维体积雾高度来渲染，性价比很高。；小球既能作为视觉物体，也能作为流体扰动源和光源。；预生成大核权重可以在 Shadertoy pass 数有限时模拟多轮 pressure solve。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#541 Curling Smoke / curl noise 反馈烟雾 shader、#722 Biological Particles / 高度压缩的多缓冲生态模拟、#787 My virtual slime molds / 二维黏菌反馈系统

**边界与注意**

- 依赖多 buffer 反馈，单帧截图不能代表最终状态。
- 压力求解是近似方案，不适合作为精确 CFD 教程。
- 计算成本高，后续批量渲染需要较长 settle time。

### #356 Branching Paths / 多 buffer 反馈式分叉路径模拟

- 原站：https://www.shadertoy.com/view/ts33DS
- 深读：[doc](../../../deep-generated/shaders/ts33DS-Branching_Paths.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、高度场追踪、法线_阴影_AO、可完整预览、反馈 Buffer、多 Pass 管线、粒子系统
- Pass/Input：pass buffer 4，image 1；input buffer 5；预览 完整可预览

**为什么读它**

一个多 buffer 反馈式分叉路径模拟。它让每个像素携带最近路径中心和两层强度场，在四个缓冲区间反复扩散、衰减和沿梯度漂移，最后把这些场解释为法线与颜色，生成类似河网、裂缝或黏菌路径的蓝黑分叉结构。

**做法拆解**

这个 shader 使用 Image + Buffer A/B/C/D。四个 buffer 代码基本相同，形成多级反馈链：A 读 D，B 读 A，C 读 B，D 读 C。每个像素保存四个值：xy 是该像素附近路径中心/最近源点，z 和 w 是两层强度或高度场。 每帧每个 buffer 会检查八邻域，通过 X 找到让 length(u+r-n.xy) 最小的邻居中心，并累积邻域 z。随后 g = vec2(e.z-w.z,n.z-s.z) 当作局部梯度，Q.xy -= 0.25*g 让中心位置沿梯度漂移；Q.z 做邻域扩散、由 Q.w 注入再缓慢衰减；Q.w 在靠近当前中心的位置被抬高并逐渐衰减。Image pass 用 z/w 的差分构造法线、高光和颜色，因此结果看起来像有凹凸的分叉纹路。

**独特亮点**

多个 buffer 串联相同迭代，可以用低成本方式增加模拟的传播深度和时间滞后。；在像素中保存“最近中心点”比只保存标量密度更容易生成清晰分支骨架。；将模拟场的差分当作法线渲染，能把 2D 反馈图案变成有表面质感的纹理。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#548 Satin Flow / 多 buffer 曲率驱动流动纹理、#414 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader、#33 spilled / 用反馈纹理做出的快速黏稠流体 shader

**边界与注意**

- 含义比较抽象，具体像河网、裂纹还是黏菌取决于配色和解释。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #379 Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader

- 原站：https://www.shadertoy.com/view/3ty3Dy
- 深读：[doc](../../../deep-generated/shaders/3ty3Dy-Crowdy_waves_2.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、高度场追踪、键盘、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular、依赖键盘_鼠标交互
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 10，keyboard 3；预览 视觉可预览

**为什么读它**

一个多 buffer 的 Voronoi 粒子追踪 shader。它把粒子或 boids 状态写进 buffer，用反馈帧维护位置和邻域，再把密集轨迹显示成黑白涡旋波纹，适合作为 Shadertoy 中用纹理存状态的群体模拟案例。

**做法拆解**

这是多 buffer feedback 作品。Common 里有随机和数据写入辅助，Buffer A/B/C 保存粒子、Voronoi 或轨迹状态，Image pass 只负责读取状态并显示。原描述提到 Voronoi particle tracking、boids、write2xy，说明它用纹理 buffer 把粒子位置/ID/邻域关系编码到像素里。 截图中的“波”来自大量粒子在反馈 buffer 中累积和互相追踪，而不是高度场水面。键盘输入可切换 ID/Voronoi 等调试模式。

**独特亮点**

纹理 buffer 可以当粒子数据库，按像素写入位置、ID 或临时状态。；Voronoi/邻域追踪适合表现人群、粒子群、流场和“crowd wave”。；单独的 image pass 保持简单，让复杂逻辑留在 buffer 中。；键盘调试模式对状态型 shader 很重要，可以切换 ID 或中间场。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#682 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...、#855 The Chaos Factory / 太空、星云或天体视觉效果、#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#923 Towers of Life / 把 Conway's Game of Life 历史堆叠成三维...

**边界与注意**

- 静态截图难以说明粒子运动方向，需要多帧观察。
- buffer 状态和键盘模式强相关，复现时要记录初始帧和交互。
- “waves” 容易被误解成水面，本质更接近粒子/人群流场。

### #414 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader

- 原站：https://www.shadertoy.com/view/XsG3z1
- 深读：[doc](../../../deep-generated/shaders/XsG3z1-Reaction_Diffusion_-_2_Pass.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、SDF_Raymarching、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览、反馈 Buffer、流体模拟
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个两 pass 自反馈反应扩散 shader。Buffer A 把当前值和模糊值分别存在不同通道，用邻域模糊、噪声和梯度反馈更新图案；Image pass 再把模拟场转成带高光的彩色细胞纹理。

**做法拆解**

两 pass：Buffer A 是自反馈模拟，Image pass 是显示/着色。Buffer A 中 blur 做 3x3 加权模糊，X 通道保存 reaction diffusion 当前值，Y 通道保存模糊后的值。每帧读取上一帧 buffer，加入静态噪声扰动，用模糊场梯度和 dot(tx(...).xy, vec2(1,-1)) 更新新值。 Image pass 读取 buffer 的模糊/反应值，做反相、导数/偏移采样和颜色映射，强化边缘高光与橙紫渐变。

**独特亮点**

将原值和 blurred value 分通道保存，可避免额外 buffer。；反应扩散类 shader 对初始化和参数很敏感，文档应记录自反馈依赖。；用模糊场梯度做 bump/高光，可以把二维模拟场变得更有材质感。；两 pass 是较低成本的 RD 教学结构，适合和单 pass 近似法对比。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#548 Satin Flow / 多 buffer 曲率驱动流动纹理、#753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader

**边界与注意**

- 截图依赖已积累的帧数，不同 settle 时间会得到不同图案阶段。
- 算法是视觉化 reaction diffusion，不是严格 Gray-Scott 参数模型。
- 自动截图无法证明长期稳定性，后续可补多帧演化对比。

### #670 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程

- 原站：https://www.shadertoy.com/view/4sKGWw
- 深读：[doc](../../../deep-generated/shaders/4sKGWw-Bloody.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、高度场追踪：海面、地形与单值表面、高度场追踪、SDF_Raymarching、纹理采样、视频输入、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 2，image 1；input buffer 5，video 1；预览 完整可预览

**为什么读它**

Bloody 可以作为“外部媒体驱动的 2D 波动方程，再提升成 3D 液面”的案例。复刻时可以先做 x=height, y=external force 的反馈 buffer，再用固定相机 raymarch 高度图；如果不需要视频素材，可以把 d_vid 替换成程序噪声、鼠标笔刷或音频能量。

**做法拆解**

代码结构是双 buffer 波动模拟加最终高度场渲染，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：283 - GLSL 字节数：7580 - 主要函数名：DE, cam, h, mainImage - bufferReads: 0 - textureSamples: 14 - loops: 1 - noiseMentions: 0 - raymarchMentions: 4 - sdfMentions: 0 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用高度场求交和法线估计构造地形、水面或海面。；双 buffer 交替推进波动方程，能在 Shadertoy 这种 pass 模型里做更快的液面振荡。；把视频亮度转换成力场，而不是直接贴到画面上，可以得到“素材影响动态、动态再决定视觉”的效果。；高度场 raymarch 中检测 surface crossing 后用 secant 法修正，能在少量步数下维持交点稳定。；固定相机、有限差分法线、强高光和暗角组合起来，可以把二维模拟包装成厚重的液体镜头。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#771 Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模...、#777 Vein Melter / Vein Melter 相关的程序视觉效果、#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#26 Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟

**边界与注意**

- 视觉效果依赖视频输入；没有 channel2 的情况下仍能跑波动方程，但“人物轮廓浸在红色液体里”的核心观感会丢失。
- 这是高度场液面，不是完整 3D 体积血液；遮挡、翻卷、飞溅等三维流体现象都不在模型内。
- raymarch 步数很少，靠 secant 修正和固定镜头维持效果，迁移到大范围自由镜头时需要提高步数或改成解析高度场求交。

### #777 Vein Melter / Vein Melter 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/Mtc3Dj
- 深读：[doc](../../../deep-generated/shaders/Mtc3Dj-Vein_Melter.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、键盘、鼠标、纹理采样、Bloom_Glow
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

Vein Melter 是一个Vein Melter 相关的程序视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 lighting / material shading、simulation / iterative state、postprocess / screen filter、audio / sound reactive。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 self-feedback buffer + image，复杂度为 medium。 主要技术归类为：lighting-materials: lighting / material shading；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：116 - GLSL 字节数：3788 - 主要函数名：advect, mainImage, normz, reset, rot - bufferReads: 0 - textureSamples: 5 - loops: 1 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:buffer /media/previz/b…

**独特亮点**

把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。；流体、粒子、反应扩散与元胞自动机：学习如何把状态压进纹理，在 GPU 上推进动态系统。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统、#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#670 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程、#26 Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000134-Mtc3Dj-Vein_Melter/thumbnail.jpg

### #99 Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统

- 原站：https://www.shadertoy.com/view/4sK3RD
- 深读：[doc](../../../deep-generated/shaders/4sK3RD-Rock-Paper-Scissor-4D.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_multibuffer_rps_reaction_diffusion_quality）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、鼠标、纹理采样、Blur_Gaussian_Bokeh、Domain Warping、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass buffer 4，image 1；input buffer 11，texture 2；预览 完整可预览

**为什么读它**

一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。

**做法拆解**

这是多 pass 反馈系统。Buffer A/B 保存四通道反应状态，Buffer C/D 做多尺度高斯模糊金字塔，Image pass 再从不同模糊层级和梯度中取色。名字里的 Rock-Paper-Scissor 指 cyclic reaction：RGBA 状态之间按循环关系互相增强或压制，形成持续变化的占领边界。 vortex_pair_warp 根据鼠标速度制造一对相反旋涡，用来揉动画面且避免单旋涡快速抵消。warpFilter 和 vortex_warp 对历史状态做平面变形，reaction-diffusion 更新再叠加扩张项和梯度项。Image pass 的颜色不是直接显示状态，而是混合 BlurA、BlurB、GradientA 这些不同尺度的结果，所以画面同时有大块流动和锐利边缘。

**独特亮点**

反馈 shader 的“智能”常在状态更新规则里，而不在最终 Image pass。；多尺度 blur 能同时控制大形体流动和局部边缘细节。；鼠标交互适合以速度场/旋涡对注入，而不是直接涂颜色。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#264 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader、#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#964 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机、#108 Suture Fluid / 二维反馈状态场的假流体系统

**边界与注意**

- 效果依赖历史帧；单张截图只能看某个演化阶段。
- 不是物理流体，参数是视觉导向的反应/扩散/形变系统。
- 若本地环境清空 buffer 或丢帧，早期图案会与原站运行状态不同。

### #140 curtain and ball / 多 buffer 布料物理实验

- 原站：https://www.shadertoy.com/view/MldXWX
- 深读：[doc](../../../deep-generated/shaders/MldXWX-curtain_and_ball.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cloth_gpgpu_point_raycast）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、相机射线与解析几何求交、解析几何求交、体素_网格遍历、纹理采样、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass buffer 4，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

一个多 buffer 布料物理实验。它在纹理中保存 128x64 布点的位置和速度，通过弹簧/阻尼/重力/风和球体碰撞逐帧更新，再用过采样体素式 raycast 把布点云渲染成一张被红球挤压的悬挂帘布。

**做法拆解**

四个 Buffer A-D 复制同一套布料模拟代码并串联使用，Image pass 负责渲染。模拟分辨率约 128x64 顶点，纹理里同一行区域存位置和速度：getpos 读位置，getvel 读速度。edge 对邻接点做弹簧约束和阻尼，findnormal 由左右/上下相邻位置叉乘求法线，ballcollis 把落入球半径内的布点推到球外并去掉朝球心的速度分量。 mainImage 中的模拟 pass 每帧对每个布点读取旧位置/速度，应用弹簧、阻尼、重力、风和球体碰撞，顶部/边界点承担固定/约束作用。Image pass 的 raytrace_curtain_background_rail 没有直接画三角面，而是把线性过滤后的顶点位置当作过采样体素点，用 spatial tree 式步进在 1024x512 级别搜索离相机射线最近的布点，再与球体和背景合成。

**独特亮点**

位置和速度可以打包在同一 buffer 不同区域，适合做 Shadertoy GPGPU 粒子/布料模拟。；弹簧约束只需要读邻近点，天然适合 fragment shader 并行更新。；球体碰撞可以用“推回半径外 + 去掉法向速度”实现稳定的软体接触。；以点/体素方式渲染布料，避免在 Shadertoy 中真正构建网格索引。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#383 single pass CFD / 这是一个单 buffer 的二维流体近似、#945 Drippy Room / 早期 multipass 水面房间示例、#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统

**边界与注意**

- 渲染结果是点云/体素感布面，不是传统连续三角网格布料。
- 多 buffer 串联对历史帧和线性过滤依赖强，离线截图需要足够 settle。
- 代码实验性很强，若要做通用布料教程，建议拆出“模拟”和“点云 raycast”两篇文档。

### #151 Sinuous / 用粒子和反馈伪装流体的多 pass shader

- 原站：https://www.shadertoy.com/view/4sGSDw
- 深读：[doc](../../../deep-generated/shaders/4sGSDw-Sinuous.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sinuous_fake_fluid_particles_cc_by_nc_sa）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、纹理采样、Bloom_Glow、fBM_多层噪声、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 2，image 1；input buffer 4，texture 1；预览 完整可预览

**为什么读它**

一个用粒子和反馈伪装流体的多 pass shader。Buffer A 在平滑噪声角度场中更新粒子速度和位置；Buffer B 遍历粒子绘制亮点，并把上一帧结果衰减反馈成拖尾；Image pass 做最终反相调色，形成浅底青绿色的丝状流线。

**做法拆解**

三 pass：Buffer A 维护粒子速度和位置，Buffer B 渲染轨迹并做反馈，Image pass 做最终反相/调色。Buffer A 的关键是 fbm 和 update：它用平滑噪声生成一个角度场 nn，再把粒子速度缓慢混向 vec2(cos(nn), sin(nn))*1.5。作者注释里说明，只要角度场平滑，用单位方向向量场就能做出类似无散度流体的运动。 Buffer A 把速度存前 30 行，把位置存后 30 行，并用 iFrame 周期性重置一批初始状态。Buffer B 的 drawParticles 遍历约 500 个粒子，在当前屏幕像素到粒子位置的距离上生成亮度；同时读取上一帧 Buffer B，做反相和衰减反馈，形成连续拖尾。Image pass 再把 Buffer B 结果做一次随 y 和时间变化的反相混合。

**独特亮点**

平滑标量噪声可以转成角度，再生成单位向量场，作为便宜的流体感速度场。；粒子位置/速度分行存储在 buffer 里，是 Shadertoy 粒子系统的常见结构。；绘制时多粒子距离场叠加，再加历史帧反馈，能得到连续丝线而不是离散点。；周期性重置粒子可防止所有粒子最终陷入死区。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#917 3D Water Box / 3D SPH 水箱流体模拟、#787 My virtual slime molds / 二维黏菌反馈系统、#541 Curling Smoke / curl noise 反馈烟雾 shader

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不能直接进入可训练/商用语料。
- 不是物理流体模拟，没有压力投影或真实不可压条件。
- Buffer B 每像素遍历 500 粒子，粒子数增加会很快变贵。

### #156 Synaptic / 3D 粒子反馈光轨 shader

- 原站：https://www.shadertoy.com/view/MdG3Dd
- 深读：[doc](../../../deep-generated/shaders/MdG3Dd-Synaptic.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_particle_state_feedback_synaptic_quality）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass buffer 2，image 1；input buffer 4，texture 1；预览 完整可预览

**为什么读它**

一个 3D 粒子反馈光轨 shader。Buffer A 在纹理中保存粒子速度和位置，让粒子在随机扰动与中心吸引之间运动；Buffer B 把 3D 粒子投射到相机 ray 上，多次绘制每帧位移并累积历史反馈，形成类似神经突触或能量爆发的绿色放射轨迹。

**做法拆解**

三 pass。Buffer A 存粒子速度和位置：前 30 行存速度，后面存位置。update 每帧给速度加入 hash 扰动，再根据时间把速度在随机游走和“拉回原点”的力之间混合；位置则按速度积分。初始化时从纹理通道采样随机初始速度/位置。 Buffer B 渲染粒子并做反馈。drawParticles 对每个像素构造相机 ray，遍历约 140 个 3D 粒子，并在每个粒子上做 stepsPerFrame=7 次沿速度预积分，计算粒子到 ray 的最近距离，将距离转成亮度贡献。然后读取上一帧 Buffer B，加上当前粒子贡献并乘以 0.9975 衰减，形成长时间光轨。Image pass 只是输出 Buffer B。

**独特亮点**

存储显式位置和速度，比纯参数化轨迹更容易做非周期、非公式化运动。；每帧内部多次“预积分绘制”可以避免高速粒子断线。；3D 粒子到 ray 的距离场渲染适合做体积光线和神经/电弧感。；历史反馈衰减是生成长光轨的核心，衰减系数决定拖尾寿命。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统、#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#573 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader、#585 Waving particle surface / 多 pass 粒子波面 shader

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不能直接进入可训练/商用语料。
- 粒子间没有相互作用或拓扑连接，“synaptic” 是视觉联想而非生物模拟。
- 依赖历史 buffer，静态截图只反映 settle 后某一瞬间的累积状态。

### #336 Sand Rain / 反馈 buffer 粒子雨 shader

- 原站：https://www.shadertoy.com/view/wdGSzw
- 深读：[doc](../../../deep-generated/shaders/wdGSzw-Sand_Rain.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、纹理采样、视频输入、分形_空间折叠、Hash_随机、可完整预览、依赖外部媒体
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1，video 1；预览 完整可预览

**为什么读它**

一个反馈 buffer 粒子雨 shader。它把粒子的位置和速度编码在 Buffer A 的像素中，每帧从邻域反查“会到达当前像素的粒子”，再用视频输入调节下落速度，最终显示成暗背景里的稀疏沙粒雨。

**做法拆解**

这是 Buffer A + Image。Buffer A 把每个活动粒子的数据存进像素 RGBA：xy 是粒子位置，zw 是速度。顶部三行每帧生成随机粒子，横向速度来自 hash，纵向速度大约向下。arrivingParticle 会在当前像素周围 A=6 的邻域扫描上一帧 buffer，查找哪个粒子的下一步位置会落到当前像素；找到后把它继承到当前位置。这样每个粒子不用独立数组，也能靠反馈 buffer 在像素网格中移动。 速度更新时读取 iChannel2 视频的 red/blue 分量，vel=max(0,1-length(...)*.95)，视频越强的位置粒子越慢或被阻挡。Image pass 很简单：读取 Buffer A，若粒子存在就画成米白色，并乘以横向中心权重，让两侧更暗。

**独特亮点**

Shadertoy 没有粒子数组时，可把每个粒子存在 buffer 像素里，用上一帧反馈推进状态。；“反向查找到达者”可以避免多个粒子直接写同一目标像素的问题，但会丢弃冲突粒子。；视频/纹理输入可以作为速度场或障碍场，不一定直接显示在最终画面里。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#777 Vein Melter / Vein Melter 相关的程序视觉效果、#232 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#541 Curling Smoke / curl noise 反馈烟雾 shader、#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...

**边界与注意**

- 当前截图很暗，主要验证了反馈粒子存在，未完全展示视频影响的动态。
- 粒子邻域扫描固定为 12x12，速度过大时会漏检；冲突粒子会被舍弃。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #493 maze worms / graffitis 3c / 极简 feedback automata shader

- 原站：https://www.shadertoy.com/view/Xs2cRD
- 深读：[doc](../../../deep-generated/shaders/Xs2cRD-maze_worms_graffitis_3c.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、Hash_随机、可完整预览、布料_软体模拟、反馈 Buffer、多 Pass 管线
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个极简 feedback automata shader。它把 buffer 的首行当作 worm 状态表，其余区域当作轨迹画布，每帧根据局部碰撞检测推进 100 条彩色 worm，最终形成类似迷宫、涂鸦和细胞生长的图案。

**做法拆解**

两 pass：Image 只把 Buffer A 复制到屏幕；Buffer A 是全部逻辑。iChannel0 读上一帧 buffer，第一行像素存储最多 N=100 条 worm 的头部状态：P.xy 是位置，P.z 是朝向，P.w 是激活/寿命标记。初始化时用 rnd(U.x) 把头分散到画布中间，并避开已经被占据的像素。 普通像素先读取上一帧颜色，再遍历所有头部，用 smoothstep(r,0,length(P.xy-U)) 在当前位置累加彩色圆头。第一行像素执行“头部程序”：从当前方向 P.z-1.6 开始扫描角度，检查 P.xy+(r+2)*CS(a) 是否撞到已有轨迹，找到可走方向后前进一步；如果前方已经被占据则让该头失活。T(R).x==0 的分支用于窗口尺寸变化时重新写边界和清空状态。

**独特亮点**

用少量像素当作状态内存，可以在纯 shader 里维护 agent 位置、方向和生命周期。；自反馈 buffer 同时承担“世界占用图”和“可视输出”，适合做生长/绘画类模拟。；头部方向扫描比全局寻路便宜很多，能用很短代码做避障。；用窗口边界像素初始化占用场，可以自然限制 agent 不跑出画布。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#190 Interactive Shoal of fish / 交互式二维鱼群 shader、#855 The Chaos Factory / 太空、星云或天体视觉效果、#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#414 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader

**边界与注意**

- 结果强依赖上一帧 buffer，首次运行、resize 或 renderer feedback 行为不同都会改变图案。
- 状态表写在 U.y==.5 这一行，移植到不同坐标/整数像素规则时要小心。
- 这是视觉 automata，不保证 worm 分布均匀或长期稳定。

### #573 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader

- 原站：https://www.shadertoy.com/view/ld3GWS
- 深读：[doc](../../../deep-generated/shaders/ld3GWS-Magic_Particles_Multi-Pass.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、纹理采样、Blur_Gaussian_Bokeh、Hash_随机、反射_折射_Fresnel
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 feedback motion blur 的魔法粒子 shader。主粒子沿三项 harmonic 曲线运动，普通粒子从历史轨迹中出生并受随机偏移和重力影响，所有粒子以八芒星亮度核绘制，再通过 buffer 反馈形成彩色拖尾。

**做法拆解**

两 pass 结构。Buffer A 生成粒子并保留上一帧反馈，Image pass 只是把 Buffer A 拷贝到屏幕。作者把 complexity 设为 1，本地运行同时显示 95 个粒子；更高 complexity 可到 500，但注释提醒可能拖垮浏览器。 粒子轨迹由三组 harmonic 组成。harms(freq,amp,phase,time) 把三项 cos 叠加到 [0,1]，getParticlePosition_mp 用它得到主粒子位置；普通粒子在出生后沿主粒子历史轨道移动，同时加入随机线性偏移和 gravitation 抛物线下落。每个粒子有 start_time、life time、life run number、随机 intensity、sparkle frequency 和 hue offset。 drawParticles 遍历所有粒子。对每个粒子，先计算到中心点的距离，再额外计算水平/垂直和两条对角方向的距离，组合成八芒星亮度：中心 1/(dist+0.015)，四组 star branch 另加较弱项。亮度按生命末期衰减、出生时 smoothstep 增长，并乘以 sin sparkle。颜色由 HSV 转 RGB，hue 随时间漂移。 Buffer A 的 motion blur 来自 feedback：pcolor = texture(iChannel0, uv2).rgb * mb_factor，然后加当前帧 drawParticles(uv,0)*0.9。因此粒子轨迹不是一次性画出来，而是由上一帧残留逐步拖成光迹。

**独特亮点**

多项 harmonic 比简单圆周更适合做优雅的主粒子轨迹。；粒子星芒可以由中心距离、水平/垂直距离和对角距离相加构成。；feedback buffer 是低成本 motion blur/光迹方案。；用 run number 参与随机数，可让粒子每次重生获得不同颜色和速度。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统、#585 Waving particle surface / 多 pass 粒子波面 shader、#777 Vein Melter / Vein Melter 相关的程序视觉效果、#11 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例

**边界与注意**

- feedback 依赖历史帧，截图早期和稳定状态差异较大。
- 粒子循环是固定上限，complexity 增大时性能线性下降。
- Image pass 无后处理，主要视觉质量由 Buffer A 的参数决定。

### #585 Waving particle surface / 多 pass 粒子波面 shader

- 原站：https://www.shadertoy.com/view/ttB3Rt
- 深读：[doc](../../../deep-generated/shaders/ttB3Rt-Waving_particle_surface.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_3）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、火焰、极光、闪电、等离子与能量线、Bloom_Glow、Hash_随机、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个多 pass 粒子波面 shader。它在 Buffer A 中用格点噪声驱动大量软圆粒子形成起伏表面，再通过 B/C/D/Image 四次 3x3 距离相关 blur，把点阵扩散成青绿色发光曲面。

**做法拆解**

多 pass 结构：Common 提供 hash、noise 和 blur；Buffer A 生成主粒子系统；Buffer B/C/D 和 Image 连续对上一 pass 做模糊。源码注释说明 A 是 main particle system，后续 pass 是 blur 链。 Buffer A 中 surfaceParticles(uv,pixelSize) 先取当前格 rootUV=floor(uv)，再遍历周围 [-PARTICLE_ITERATIONS, PARTICLE_ITERATIONS] 的邻近格。每个格的粒子中心由 cellPointFromRootUV 计算：用 noise2_3(vec3(rootUV*.07 + iTime*.3, ...)) 得到随时间变化的 displacement，乘以迭代尺度后加回 rootUV。len=dot(displacement,displacement) 还用于颜色衰减，让移动强的点变暗/变亮。 particleFromUVAndPoint 计算当前像素到粒子中心的距离，并用 smoothstep(PARTICLE_RADIUS, PARTICLE_RADIUS2, dist) 得到圆形软粒子。开启 RANDOMIZED_SIZE 后，每个 rootUV 的 hash 会扰动粒子大小。所有邻近粒子相加后乘 PARTICLE_COLOR 和 BRIGHTNESS，再用 vignette 与 smoothstep 做初步后处理。 Common 的 blur 是 3x3 采样，blurStrength 随离屏幕中心距离增加：pow(distance(uv,.5)…

**独特亮点**

粒子表面可按网格 cell 遍历邻域生成，不需要存粒子状态。；3D 噪声输入 (rootUV,time,secondary) 能让格点中心持续波动。；多 pass 反复应用小核 blur，可近似更宽的 glow。；blurStrength 随离中心距离变化，能让边缘更柔、中心更清晰。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统、#573 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader、#777 Vein Melter / Vein Melter 相关的程序视觉效果、#805 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本

**边界与注意**

- 多 pass blur 成本和延迟都高于单 pass 粒子。
- 粒子没有持久状态，运动完全由噪声场决定。
- 颜色和粒子参数固定，缺少交互或音频响应。

### #675 FFT Fluid / 在 Shadertoy 多 buffer 中实现的频域流体模拟

- 原站：https://www.shadertoy.com/view/wdBGWG
- 深读：[doc](../../../deep-generated/shaders/wdBGWG-FFT_Fluid.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 参考，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fft_spectral_fluid）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、SDF_Raymarching、键盘、鼠标、Value_Perlin_Simplex 噪声、依赖键盘_鼠标交互、仅视觉预览
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 6，keyboard 2；预览 视觉可预览

**为什么读它**

FFT Fluid 是一个在 Shadertoy 多 buffer 中实现的频域流体模拟。它用四个 buffer 拆分 FFT，把扩散和不可压投影放到频域处理，再回到空间域做平流与扰动输入，最后显示灰度烟雾/染料式流场或 FFT 频谱视图。它适合作为“spectral fluid / shader 内 FFT / 频域扩散与投影”的稀有学习样本。

**做法拆解**

这是多 buffer 的 spectral fluid / FFT 流体实验。Common 提供复数运算和 FFT 分解控制：FFT_DIR 在 FORWARD/BACKWARD 间按帧切换，setRadix() 设置 x/y 方向分块尺寸，cprod()、cis()、cexp() 负责复数乘法和旋转因子。它不是 raymarch/SDF，也不是材质 shading 作品。 四个 buffer 共同执行分解 FFT 管线：Buffer A 做 x 方向第一段变换，Buffer B 做 x 方向合并，Buffer C 做 y 方向第一段变换，Buffer D 做 y 方向合并和流体步骤。由于作者复用了所有 buffer 的 forward/backward 两套流程，运行速度标注为 30fps。 流体逻辑集中在 Buffer D。FORWARD 阶段拿到频域速度后执行扩散衰减、去散度/不可压投影和可选长度保持；BACKWARD 阶段回到空间域并允许鼠标/键盘注入扰动。Image pass 在正常空间视图和 FFT 频谱视图之间切换显示。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:keyboard /presets/tex00.jpg<br>3:buffer /media/previz/buffer03.png | 0:4dfGRr | | Common | common | common.glsl | - | - | | Buffer A | b…

**独特亮点**

复杂频域算法可以拆成多个 buffer pass，每个 pass 负责一个方向或一个 radix 阶段。；GLSL 中用 vec2 表示复数，再用 cprod/cexp 实现 FFT twiddle factor。；对流体扩散和不可压投影，频域处理可以比空间域 Jacobi 迭代更直接。；给前端同时展示空间视图和 FFT 视图，有助于理解“频域处理、空间域平流”的分工。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#917 3D Water Box / 3D SPH 水箱流体模拟、#682 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...、#753 Everything's A Caustic / “流体场驱动焦散”的多 pass shader

**边界与注意**

- 当前没有本地 render sample，只能以缩略图和源码为准；后续应补正常流场视图和 FFT view。
- 代码是算法实验，视觉调色很克制，不适合作为“漂亮烟雾材质”直接参考。
- FFT 拆 pass 对 buffer 顺序、帧奇偶和分辨率约束敏感，改动前必须先理解 FFT_DIR 与 setRadix()。

### #383 single pass CFD / 这是一个单 buffer 的二维流体近似

- 原站：https://www.shadertoy.com/view/MdKXRy
- 深读：[doc](../../../deep-generated/shaders/MdKXRy-single_pass_CFD.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 进阶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_rotational_self_advection_cfd）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、键盘、纹理采样、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声、反射_折射_Fresnel、依赖外部媒体
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

这是一个单 buffer 的二维流体近似。它不求压力、不做显式散度清除，而是从上一帧场中估计多尺度局部旋度，把旋度转换成采样位移，再用反馈纹理自平流颜色场。随机方向采样提供统计平均，多尺度循环提供大涡和小涡，中心 motor 提供持续能量。它是“用旋转驱动的自反馈流体纹理”，不是严格物理 CFD。

**做法拆解**

结构非常精简：Buffer A 是唯一模拟状态，Image pass 只是直接显示 Buffer A。Buffer A 的通道包括自身反馈、随机纹理、初始化图像和 keyboard。init 函数在 iFrame <= 4 或按下 KEY_I 时把初始化纹理拷贝进状态场。 作者在注释里说明核心思想：self-advection 是 purely rotational on all scales，因此不需要 divergence-free step。传统稳定流体通常要有速度场、平流、扩散、压力投影和散度清除；这里不做完整 CFD，而是用多尺度旋转采样构造近似不可压缩的运动。 getRot(uv, sc) 是关键函数。它围绕当前 uv 在半径 sc 上取 RotNum 个方向样本，读取上一帧纹理的 xy 分量作为局部向量 v，再用 cross(v, p2) / dot(p2, p2) 估计这个尺度上的旋转量。angRnd 会给采样方向加随机角度，posRnd 可给采样位置加扰动。RotNum=3 说明它只用三个方向估计局部旋度，性能很低成本。 主循环从像素尺度 sc=1/max(res.x,res.y) 开始，逐级把尺度翻倍，最多 20 层，直到 sc > 0.7。每一层都随机选择方向，在圆周上采样 getRot，再把旋转量转成垂直方向的位移 v += p2.yx * rot * vec2(-1, 1)。这相当于在多个尺度上叠加由局部旋度驱动的位移场。 最后，Buffer A 用 texture(iChannel0, fract(uv + v * 3.0 / Res.x)) 从上一帧反向采样，完成自平流。中心还加了一个…

**独特亮点**

单 buffer 自反馈可以保存随时间演化的颜色/速度混合状态。；局部旋度估计可以制造涡旋感，适合颜料、烟雾、云图、抽象流体纹理。；多尺度旋转采样比单尺度 blur/advection 更容易得到大结构和细节同时存在的流动。；随机方向采样可用时间平均换取低成本近似。；中心 motor 或外部 force 很重要，否则反馈系统可能缺乏持续能量。；对 simulation shader，预览器应支持按键初始化和 settle 帧数，而不是只抓首帧。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#140 curtain and ball / 多 buffer 布料物理实验、#925 [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟、#917 3D Water Box / 3D SPH 水箱流体模拟

**边界与注意**

- 它不是完整流体求解，没有压力投影、边界条件、质量守恒或真实速度场。
- 输出颜色和状态混在同一张纹理里，难以像标准 CFD 那样分别调试速度/密度/压力。
- 视觉高度依赖初始化图像、随机纹理和时间演化，单帧蓝屏不能代表效果。

### #108 Suture Fluid / 二维反馈状态场的假流体系统

- 原站：https://www.shadertoy.com/view/XddSRX
- 深读：[doc](../../../deep-generated/shaders/XddSRX-Suture_Fluid.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fake_fluid_state）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、键盘、鼠标、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、依赖外部媒体
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个二维反馈状态场的假流体系统。它在 Buffer A 中保存方向和散度，反向平流历史状态，并用 laplacian、curl、divergence、旋转和自放大规则让边界持续卷曲、分叉和缝合；最终 Image pass 将状态向量映射成蓝橙色的粘性指进图案。

**做法拆解**

两 pass 反馈系统。Buffer A 保存核心状态，Image pass 只负责把状态可视化。状态向量里 uv.x 和 uv.y 是二维方向/速度分量，uv.z 是 divergence。advect 做反向平流，并用 3x3 高斯权重取邻域，避免直接采样造成的粗糙跳变。 Buffer A 的 mainImage 对九邻域计算 laplacian、curl 和 divergence。curl 被转换成旋转角 sc，laplacian 和 divergence 控制扩散、压力/散度修正与自放大，再把 advected 结果旋转更新。鼠标会向状态场注入局部方向扰动，前 10 帧或按空格时用噪声重置。Image pass 把三维状态归一化后用 cross product 映射成彩色，同时用 norm.z 给散度区域加亮。

**独特亮点**

自定义状态场可以用 xy 表示方向、z 表示散度，不必模拟完整速度/压力场。；反向平流 + 邻域模糊是稳定反馈纹理的基础结构。；curl 转角度再旋转状态，是制造缝合边界和卷曲流线的有效技巧。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#264 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader、#99 Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统、#722 Biological Particles / 高度压缩的多缓冲生态模拟

**边界与注意**

- 作者明确称为 fake fluid，不是严格流体力学求解器。
- 视觉依赖历史演化；短时间预览不一定出现最复杂的缝合纹理。
- Image pass 是状态可视化，真正的效果解释必须看 Buffer A。

### #294 strange fluid / 反馈采样式“怪流体” shader

- 原站：https://www.shadertoy.com/view/XdcGW2
- 深读：[doc](../../../deep-generated/shaders/XdcGW2-strange_fluid.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、鼠标、Hash_随机、可完整预览、依赖键盘_鼠标交互、反馈 Buffer、流体模拟、多 Pass 管线
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个反馈采样式“怪流体” shader。它在 buffer 中把上一帧标量值用于偏移采样自身邻域，再加入随机 erosion 和鼠标输入，最终通过颜色映射生成对称、破碎、细胞状的流动纹理。

**做法拆解**

Buffer A 是整个状态模拟。step_simulation 读取当前像素值 val，先加入随机 erosion，然后把 val 当作采样偏移的一部分，去读取周围像素并生成下一帧。具体偏移用 sin(get_pixel(val,0)-get_pixel(-val,0)+pi) 等形式构成，所以它是自反馈采样，而不是速度/压力场流体。 Image pass 读取 Buffer A 的标量值并做颜色映射；注释提到有部分代码 taken from Xsd3DB。鼠标可绘制扰动，使反馈场从局部输入扩散成复杂彩色边界。

**独特亮点**

不需要完整流体方程，自反馈采样也能生成强烈的流动错觉。；把当前标量值作为采样偏移，会自然产生非线性扭曲和细胞边界。；鼠标输入适合初始化或扰动这类反馈系统。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#684 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#964 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机、#383 single pass CFD / 这是一个单 buffer 的二维流体近似、#11 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例

**边界与注意**

- 源码中未看到明确许可声明，且注释说明部分代码取自另一个 shader。
- 它不应被标为物理流体模拟，更接近 feedback texture automaton。
- 输出高度依赖历史帧，单张截图不是完整行为。

### #11 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例

- 原站：https://www.shadertoy.com/view/4dcGW2
- 深读：[doc](../../../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_expansive_reaction_diffusion）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、鼠标、纹理采样、Blur_Gaussian_Bokeh、Domain Warping、Hash_随机、Voronoi_Cellular
- Pass/Input：pass buffer 4，image 1；input buffer 8，texture 2；预览 完整可预览

**为什么读它**

这是一个“扩张式反应扩散”案例。它用 Buffer A 保存并更新红通道状态，用 B/C 做可分离 Gaussian diffusion，再让主反馈根据模糊场梯度偏移采样位置，产生边界膨胀和细胞挤压感。Image pass 将红通道梯度转成位移、蓝紫重着色和暖色高光，最终形成类似细胞泡沫、油膜组织和湿润裂纹的图案。

**做法拆解**

结构是一个非常清晰的多 buffer 反馈模拟： - Buffer A：主 reaction-diffusion loop，保存红通道状态并更新。 - Buffer B：水平 9-tap Gaussian blur。 - Buffer C：垂直 9-tap Gaussian blur。 - Buffer D：当前只保存鼠标历史的小区域，注释为 not used yet / 8 channel feedback。 - Image：根据状态场和模糊梯度做位移、重着色和假光照。 Buffer B/C 是扩散层。B 对 Buffer A 做水平 9-tap blur，权重为 0.05, 0.09, 0.12, 0.15, 0.16, ...；C 再对 B 做同样权重的垂直 blur。两次一维卷积合起来近似 9x9 Gaussian diffusion，但采样数从 81 次降到 18 次。这是反应扩散、模糊扩散和形态模拟里非常实用的 separable blur。 Buffer A 读取模糊后的 iChannel1，并计算红通道梯度：dx = blur(uv+d) - blur(uv-d)，dy 同理。然后它用 uv_red = uv + vec2(dx.x, dy.x) * pixelSize * 8 改变采样位置。这个步骤叫 morphological expansion 更准确：红通道不是只在原地反应，而是沿模糊场梯度被推开，让图案边界膨胀、挤压，形成细胞状边缘。 真正的反应更新很短：new_red 从上一帧红通道采样开始，加一点噪声扰动和随机衰减，再减去“模糊红通道与原红通道差值”的一部分。模糊场代表扩散后的浓度，原…

**独特亮点**

大核扩散优先拆成 separable blur，水平/垂直分 pass 方便调试。；反应扩散状态用 feedback buffer 保存，Image pass 专注材质化。；模糊场梯度可以驱动采样坐标，制造形态扩张和边界挤压。；简化 Turing pattern 不一定要完整 Gray-Scott，blur-original 差值也能形成有用的视觉反应项。；用梯度位移 + 假光照可以把平面 simulation 变成湿润、浮雕状表面。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#958 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统、#777 Vein Melter / Vein Melter 相关的程序视觉效果、#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#383 single pass CFD / 这是一个单 buffer 的二维流体近似

**边界与注意**

- 它是视觉反应扩散近似，不是严格化学反应或真实生物组织模拟。
- 当前本地预览需要更长 settle 和正确 buffer 顺序；短预览容易只看到初始蓝场。
- 主要状态只更新红通道，其他扩散通道在描述中有潜力，但当前可见主体集中在红通道。

### #26 Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟

- 原站：https://www.shadertoy.com/view/tsKXR3
- 深读：[doc](../../../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：5 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_multiscale_mip_fluid_quality_audited）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、鼠标、纹理采样、Hash_随机、法线_阴影_AO、PBR_BRDF、可完整预览
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 12；预览 完整可预览

**为什么读它**

这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressure，Buffer A 把这些力用于多步 advection 和速度更新，Image 再把压力/速度场渲染成有凹凸、高光和遮蔽的液体表面。

**做法拆解**

这是一个以 mipmap 尺度空间近似流体动力学的多 pass shader。作者在 Image 注释里直接说明：Buffer B 计算 multiscale turbulence 和 curl，Buffer C 做 multiscale vorticity confinement，Buffer D 做 multiscale Poisson solver，Buffer A 做 subsampled advection 和 velocity update，Image 用 pressure/height 做 bump lighting。 Common 是参数中心。TURBULENCE_SCALES=11、VORTICITY_SCALES=11、POISSON_SCALES=11 表示三个子系统都读取 11 个 mip 层级。ADVECTION_STEPS=3、ADVECTION_SCALE=40 控制平流步长；VELOCITY_CONFINEMENT、VELOCITY_LAPLACIAN、DIVERGENCE_MINIMIZATION、DAMPING 控制速度更新；PUMP_SCALE 和鼠标参数提供外力。这里的核心思路是把大范围采样交给 mipmap，而不是在每个 pass 里做巨大的随机核。 Buffer B 从 Buffer A 的速度场读取多级 mip。每个尺度 degree 对应 mip = degree 和 stride = 2^degree，用 3x3 stencil 采样该 mip 的 xy 速度。它用一组矩阵核计算 turbulence 向量和 curl 标量，再按权重函数累加。由于 mip 层已经是…

**独特亮点**

textureLod + mipmap 可以把同一局部 kernel 扩展成多尺度分析。；turbulence/curl/confinement/pressure 分 pass 计算，便于调参和调试。；vorticity confinement 是恢复涡旋锐度的常用视觉流体技巧。；近似 pressure gradient 足以改善视觉稳定性，不一定要完整迭代 Poisson。；大 advection scale 应拆成 substeps，必要时每步重算 offset。；渲染液体时可把 pressure 当 height，用多 mip 梯度做 bump 和 occlusion。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#777 Vein Melter / Vein Melter 相关的程序视觉效果、#670 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程、#140 curtain and ball / 多 buffer 布料物理实验

**边界与注意**

- 强依赖 buffer mipmap 生成和 textureLod，本地 renderer 兼容性要求高。
- 它是实验性视觉流体，不是严格 Navier-Stokes 求解器。
- mipmap 会引入插值、各向异性和 NPOT 纹理问题，源码注释也列为主要缺点。

### #33 spilled / 用反馈纹理做出的快速黏稠流体 shader

- 原站：https://www.shadertoy.com/view/MsGSRd
- 深读：[doc](../../../deep-generated/shaders/MsGSRd-spilled.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_rotational_feedback_fluid_init_limited）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、高度场追踪、键盘、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个用反馈纹理做出的快速黏稠流体 shader。Buffer A 通过多尺度旋度采样估计局部旋转速度，再从上一帧偏移回采，实现不求解完整流体方程的 self-advection；Image pass 把颜色标量场的梯度当作高度法线，叠加漫反射和强高光，形成湿润、黏稠、被搅动的泼洒液体表面。适合学习轻量反馈模拟和“用 shading 放大模拟质感”。

**做法拆解**

这是 Buffer A + Image 的轻量反馈流体。它不是完整 Navier-Stokes 求解器，也没有显式 pressure projection、速度场/密度场分离或不可压缩约束。作者把它称为 single pass CFD 的快速版，本质是“多尺度局部旋度估计 + 反馈回采 + 高度场着色”。 Buffer A 保存反馈状态。RotNum = 5 表示每次围绕当前点取 5 个旋转方向采样，m 是一个旋转矩阵，mh 是半角旋转矩阵。randS 从噪声纹理取每帧变化的随机偏移，作者明确用它避免固定 texture caching 伪影。 核心函数是 getRot(pos, b)。它从当前点周围按 RotNum 个方向采样上一帧反馈纹理，把采样到的 xy 分量减去 0.5 后，与切向方向 p.yx * vec2(1,-1) 点乘，得到局部旋转趋势。最后除以采样数量和尺度平方，形成某个半径 b 上的平均旋度估计。 主循环把尺度 b 逐级翻倍，最多 20 层，直到超过画面尺度上限。每个尺度上又跑一圈 RotNum 采样，把局部旋转转换成速度累积 v。如果 RotNum 是奇数，代码走更快的分支；偶数版本则需要半角偏移避免对称误差。这个结构让大尺度涡旋和小尺度皱褶同时影响流动。 得到 v 后，Buffer A 不是向前写入粒子，而是用 texture(iChannel0, fract((pos + v * vec2(-1,1) * 2.0) / Res.xy)) 回采上一帧。也就是典型 self-advection：当前像素从上一帧的偏移位置取值。接着中心区域加一点 “motor”，持续向场里注入微小旋转/扰动，防…

**独特亮点**

只估计旋度并做反馈回采，也能产生足够可信的视觉流体，不一定要完整流体求解。；多尺度采样能同时制造大涡旋和小皱褶，是这类流体纹理的关键。；每帧随机采样角度可以减轻固定采样伪影，用时间平均换视觉稳定。；初始纹理和重置键是反馈 shader 的重要交互设计，不应只当调试功能。；标量场梯度生成伪法线，再叠加 specular，是把 2D 模拟变成“有厚度表面”的便宜办法。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#548 Satin Flow / 多 buffer 曲率驱动流动纹理、#414 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader、#356 Branching Paths / 多 buffer 反馈式分叉路径模拟

**边界与注意**

- 它是视觉近似，不保证质量守恒、不可压缩或物理准确。
- 反馈历史、输入纹理、分辨率和初始化顺序都会显著影响结果；批量单帧截图容易失败。
- 缩略图的“黏稠质感”高度依赖 Image pass 的高光，直接复用 Buffer A 不会有同样的材质感。

### #67 molten bismuth / 自反馈的金属流体表面 shader

- 原站：https://www.shadertoy.com/view/WdVXWy
- 深读：[doc](../../../deep-generated/shaders/WdVXWy-molten_bismuth.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_metallic_feedback_fluid_material）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积、Cubemap、键盘、纹理采样、Hash_随机、法线_阴影_AO、PBR_BRDF
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，texture 2，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

一个自反馈的金属流体表面 shader。它用多尺度旋转采样形成近似流速，反向平流上一帧纹理，并把速度场反馈回状态；最终把颜色场梯度解释成法线，叠加环境反射，做出熔融铋一样的金属旋涡表面。

**做法拆解**

这是多 pass 反馈流体。Buffer A 是核心：它从上一帧颜色/速度场中多尺度采样旋转量 getRot，累积成速度 v，然后用这个速度反向 advect 当前场，并把计算出的速度少量写回颜色场，形成“self-consistent-ish velocity field”。Buffer B 只记录鼠标运动，Common 提供缩放 UV 和平滑采样。 Image pass 把 Buffer A 当作高度/颜色场。getVal 取颜色长度，getGrad 做屏幕梯度，把梯度转成法线 n；再用 cubemap 环境反射 myenv 乘上颜色。材质感主要来自“流体纹理的高度梯度 + 环境反射”，而不是真正 3D 几何。

**独特亮点**

2D 反馈场也能通过梯度法线和 cubemap 反射变成“材质表面”。；多尺度旋转采样可以生成稳定的卷曲流动，不一定要完整 Navier-Stokes。；鼠标扰动和初始化键适合做可交互流体画布。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#917 3D Water Box / 3D SPH 水箱流体模拟、#621 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader、#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#383 single pass CFD / 这是一个单 buffer 的二维流体近似

**边界与注意**

- 依赖反馈累积；刚启动时和长时间运行后的视觉差异很大。
- 本质是屏幕空间高度/颜色场，不是可从侧面观察的液体。
- 后续如果用于知识库，应归到“反馈流体材质/金属反射”，不要只按 fluid 标签归类。

### #54 Lover 2 / 多 buffer 的生成式一笔画曲线 shader

- 原站：https://www.shadertoy.com/view/ssjyWc
- 深读：[doc](../../../deep-generated/shaders/ssjyWc-Lover_2.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 进阶，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_generative_line_feedback）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、曲线_线段距离、SDF_Raymarching、键盘、Hash_随机、Value_Perlin_Simplex 噪声、依赖键盘_鼠标交互
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 14，keyboard 1；预览 视觉可预览

**为什么读它**

一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。

**做法拆解**

Common 定义 texture 访问宏 A/B/C/D、高斯核 G1/G2、heart 目标函数、噪声和梯度。Buffer A 存储粒子/曲线点位置，空格键或首帧初始化；它根据邻居、噪声梯度和目标心形场调整点位。Buffer B 计算每个屏幕点附近最近的曲线段/粒子索引，并把 heart(U) 压入 w 通道；Buffer C/D 对 B 的结果做横向/纵向扩散和混合。Image 最终只显示 B(U).z 的白线强度。 它的核心是把一组点松弛成连续曲线，再用距离场/最近点查询把曲线渲成线稿。

**独特亮点**

曲线可以由点列反馈迭代生成，而不是直接写解析曲线。；最近点 buffer 能把粒子链转成连续线宽。；空格键 reset 对实验型反馈 shader 很重要。；目标函数如 heart 可以作为曲线收敛的隐式吸引场。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#463 Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader、#855 The Chaos Factory / 太空、星云或天体视觉效果、#190 Interactive Shoal of fish / 交互式二维鱼群 shader、#360 2D Cloth / 极简 2D Verlet 布料模拟

**边界与注意**

- 自动截图只捕捉某个迭代状态，最终形态会随时间变化。
- 多 buffer 反馈和键盘 reset 使复现比单 pass 复杂。
- 线条可能交叉，作者描述里也提到仍有 crossings。

### #35 Paint streams / 像素粒子追踪的保守颜料流 shader

- 原站：https://www.shadertoy.com/view/WtfyDj
- 深读：[doc](../../../deep-generated/shaders/WtfyDj-Paint_streams.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机
- 难度与角色：4 / 进阶，优先级 83
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_conservative_paint_streams_deep）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、曲线_线段距离、鼠标、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 6；预览 完整可预览

**为什么读它**

一个像素粒子追踪的保守颜料流 shader。它把每个像素当作一个 virtual particle 的存储槽，用 encode / decode 在 RGBA buffer 里保存粒子局部位置、速度、质量和颜色身份；Buffer A 通过邻域 reintegration 把移动后的粒子贡献重新分配回网格，Buffer B 根据压力、重力、鼠标和边界推进速度并持续注入两股颜料，Buffer C 把粒子卷积成密度场，Image 再从密度梯度生成法线、高光、半透明和橙蓝混色。 在学习地图里，它应当放在“反馈模拟中的守恒式输运”分支。它比普通 reaction-diffusion 或噪声流线更接近一个可解释的模拟器：状态是什么、如何移动、如何守恒、如何渲染，都能在 pass 边界上看清楚。

**做法拆解**

这是 Common + Buffer A/B/C + Image 的保守粒子流体。作者把思路描述为 cellular automaton particle tracking：每个像素不是只存颜色，而是存一个 particle，包含局部位置 X、速度 V、质量/颜色 M。由于 Shadertoy buffer 只有 RGBA，Common 里用 encode / decode 把二维向量打包进 float，再由 getParticle / saveParticle 统一读写状态。 Common 是最重要的文件。particle 的 M.x 表示密度/质量，M.y 表示颜色混合标量。Pf(vec2 rho) 给出压力函数，border(p) 和 bN(p) 定义边界与边界法线，distribution 计算一个粒子分布方块和当前像素的覆盖关系。它们共同构成了一个小型粒子模拟框架。 Reintegration 是这个 shader 最值得学的部分。它会遍历周围 5x5 邻域，读取邻居粒子，把邻居粒子按速度推进到新位置，然后看它的分布是否覆盖当前像素。如果覆盖，就把它的质量、速度、位置和颜色按权重累积到当前像素。这个过程相当于把粒子移动后的贡献重新积分回规则网格，目标是尽量守恒，避免普通 advection 那种越采样越糊、越漏质量的问题。 Simulation 负责速度更新。它同样读邻域粒子，根据密度和压力函数计算近似压力力，再加入重力、鼠标拖拽和边界碰撞。边界不是简单 clamp，而是用 border 的法线做反弹/滑动处理，让颜料可以沿边缘堆积或被挡住。 Buffer A 调 Reintegration，把上一阶段的…

**独特亮点**

用 encode/decode 把粒子位置和速度塞进 RGBA float buffer。；每个像素一粒子，可以把粒子系统和屏幕网格合并。；注入口只需在模拟 pass 中覆盖局部状态，就能持续产生流。；渲染 pass 单独从密度梯度做法线/高光，模拟和视觉可以解耦。；通过 reintegration 把移动后的粒子贡献重新投回网格，比简单颜色回溯更适合表现带质量感的颜料。；颜色可以作为粒子属性随流体一起输运，再在渲染阶段混合成可见材质。

**学习动作**

- 写一个 feedback 粒子场
- 实现简化流体 advection
- 做一个反应扩散图案

**对照阅读**

#192 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#348 Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟、#140 curtain and ball / 多 buffer 布料物理实验、#383 single pass CFD / 这是一个单 buffer 的二维流体近似

**边界与注意**

- 需要较长反馈时间才能看到充分展开的流体结构。
- 算法较定制，依赖固定 buffer 精度和读写顺序。
- 当前截图只记录早期状态，后续可增加更长 settle 时间复测。
