# 9.4 流体压力、散度、旋度与固定子步

[返回教学手册目录](../说明.md)

所属阶段：09 多 Pass、反馈状态与模拟

理解 advection、divergence、pressure projection、vorticity confinement。

## 学习定位

### 要掌握的概念

- 流体压力、散度、旋度与固定子步
- 理解 advection、divergence、pressure projection、vorticity confinement。

### 练习目标

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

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

### 60 个条目的人工子路线

这一章不能按“像不像水/烟/生命”来读。先问状态变量和更新规则，再看 Image pass 如何包装视觉：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| 单标量波场与反馈入门 | #304 Wave Propagation Effect、#769 Gravitational waves | #945 Drippy Room、#670 Bloody、#958 Dynamical Flame | 纹理主要存高度/位移/单标量，更新靠邻域、阻尼、注入和上一帧。 |
| 反应扩散与标量场图案 | #414 Reaction Diffusion - 2 Pass、#684 Raymarched reaction-diffusion | #805 Lattice Reaction、#11 expansive reaction-diffusion、#777 Vein Melter | 状态是浓度/blur/梯度/位移，重点是 settle、参数敏感性和显示层材质化。 |
| 旋度回采与视觉流体材质 | #33 spilled、#67 molten bismuth | #383 single pass CFD、#108 Suture Fluid、#964 Viscous Fingering vs Dual Vortex、#60 Chimera's Breath | 看起来像流体，但通常没有完整压力投影；核心是多尺度旋度、self-advection 和法线/反射显示。 |
| 速度-压力-密度流体管线 | #682 Interactive Fluid Simulation、#767 Fluid solver | #215 Multistep Fluid Simulation、#675 FFT Fluid、#192 Lattice Boltzmann、#26 Multiscale MIP Fluid | 状态包含 velocity、pressure/divergence、density/ink；学习 advection、projection、solver pass 和负例。 |
| 粒子、agent 与状态纹理内存 | #151 Sinuous、#156 Synaptic | #190 Interactive Shoal of fish、#336 Sand Rain、#493 maze worms、#573 Magic Particles、#379 Crowdy waves 2 | 每个 texel 或固定行列是一个 agent/particle；重点是位置、速度、生命周期、冲突和显示。 |
| 守恒粒子输运与 SPH 液体 | #35 Paint streams、#786 Everflow | #787 My virtual slime molds、#917 3D Water Box、#621 Anisotropic surface reconstruct | 状态需要 encode/decode、reintegration、density/pressure/force 或表面重建，不能按普通粒子特效读。 |
| 网格水文、气候与地球系统 | #771 Mountains & Lakes、#232 Global Wind Circulation | #925 Humanity、#753 Everything's A Caustic | 核心是地形/水深/outflow、压力风场、CO2/生态等多场状态，最终水面或地球只是显示层。 |
| 元胞自动机、生命与离散历史 | #923 Towers of Life、#458 SmoothLife(L) | #99 Rock-Paper-Scissor-4D、#722 Biological Particles、#742 Lava blaster | 状态是 cell/history/species/nearest-site，而不是连续流体；要读更新规则、tick 和长期演化。 |
| 刚体、布料和通用 GPGPU 物理 | #360 2D Cloth、#140 curtain and ball | #740 Squishy balls、#347 physics engine、#855 The Chaos Factory、#463 Lover | buffer 被当成结构化内存；重点是对象槽、约束、碰撞、迭代求解和渲染分离。 |
| 3D 体素/体积状态模拟 | #717 Volumetric 3D fluid、#65 Dry ice 2 | #548 Satin Flow、#585 Waving particle surface | 状态映射到 cubemap/2D atlas 或体积场，Image pass 用 raymarch/体积渲染解释密度。 |

边界判断：如果没有上一帧状态，只是噪声随时间变化，应转到噪声/体积/风格化；如果只有水面 Fresnel 和折射，不等于水体模拟；如果是游戏对象状态或 UI 控件，应转到 Shader 应用/引擎运行时；如果核心是 3D 体积积分而非状态更新，应转到云雾体积。

读模拟 shader 时先列状态纹理通道：RGBA 分别存什么、每帧怎么更新、哪里注入外力、哪里做边界处理。最终渲染通常只是把状态翻译成颜色或几何。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #918 Wave Propagation Effect / 经典二维水波传播示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个经典二维水波传播示例。两个 buffer 交替保存波场高度，用中心像素和四邻域执行离散波方程，并通过鼠标或自动雨滴注入扰动；最终 pass 根据高度梯度偏移背景纹理并叠加简单光照。 | [doc](../../../01-深读源文档/逐篇分析/Xsd3DB-Wave_Propagation_Effect.md) |
| #502 Multistep Fluid Simulation / 多步二维不可压流体模拟 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个多步二维不可压流体模拟 shader。它用 RK4 回溯平流速度/密度，计算散度，用预计算多步压力求解逼近 Poisson 解，再减去压力梯度生成无散度速度场，可用鼠标移动障碍观察尾流和涡街。 | [doc](../../../01-深读源文档/逐篇分析/MdSczK-Multistep_Fluid_Simulation.md) |
| #761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟... | 已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_3d_fluid_cubemap） | Volumetric 3D fluid 是一个用 cubemap 保存 128^3 体素场的 3D 流体模拟与体渲染案例。Cube A 在 cubemap page 中更新速度、密度和 curl，Image pass 在体素盒内 raym… | [doc](../../../01-深读源文档/逐篇分析/wlG3RW-Volumetric_3D_fluid.md) |
| #591 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机 | 已深读，已有二次复查记录（reviewed_visual_and_code_feedback_cellular_fluid） | 一个带鼠标双涡旋扰动的连续元胞自动机。Buffer A 用 3x3 邻域计算 laplacian、curl 和 divergence 来演化三通道状态；Buffer D 记录上一帧鼠标；拖动时坐标场先被双涡旋 warp，再继续反馈演化，I… | [doc](../../../01-深读源文档/逐篇分析/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md) |
| #897 Fluid solver / 压缩到单 buffer 的流体模拟参考 | 已深读，已有二次复查记录（reviewed_visual_and_code_simulation） | Fluid solver 是一个压缩到单 buffer 的流体模拟参考。它不追求高精度压力投影，而是把 advection、扩散、密度修正、压力梯度修正和移动源都放在一个 pass 内，适合作为前端或 shader 实验中的“够用型流体彩… | [doc](../../../01-深读源文档/逐篇分析/XlsBDf-Fluid_solver.md) |
| #184 Chimera's Breath / 带 vorticity confinement 的实时 2D... | 已深读，已有二次复查记录（reviewed_visual_and_code_vorticity_fluid_smoke） | 一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙… | [doc](../../../01-深读源文档/逐篇分析/4tGfDW-Chimera_s_Breath.md) |
| #742 Lava blaster / Voronoi particle tracking 驱动的熔岩... | 已深读，已有二次复查记录（reviewed_visual_and_code_lava_voronoi_particle_fluid） | Lava blaster 是一个 Voronoi particle tracking 驱动的熔岩/粒子流体 shader。它用 feedback buffer 传播粒子归属和速度，再从粒子场生成 Gaussian 密度、压力/散度辅助场和… | [doc](../../../01-深读源文档/逐篇分析/WdtXzs-Lava_blaster.md) |
| #947 Viscous Fingering / 流体感连续元胞自动机 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个流体感连续元胞自动机 shader。它在反馈缓冲中用 3x3 邻域计算 laplacian、curl 和 divergence，再把局部状态旋转和扩散，最终把状态法线的 z 分量显示成黑白 viscous fingering 图案。 | [doc](../../../01-深读源文档/逐篇分析/Xst3Dj-Viscous_Fingering.md) |

### 横向比较顺序

- 网格模拟与固定子步求解：10 个。先读 #897 Fluid solver / 压缩到单 buffer 的流体模拟参考、#918 Wave Propagation Effect / 经典二维水波传播示例、#617 Vein Melter / self-feedback 脉络/枝晶动力系统，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。
- 反馈纹理与状态生命周期：3 个。先读 #947 Viscous Fingering / 流体感连续元胞自动机 shader、#276 Liquid Toy / 这是一个“假流体高度场”范例、#591 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 粒子状态、邻域与屏幕贡献：1 个。先读 #742 Lava blaster / Voronoi particle tracking 驱动的熔岩...，比较状态变量打包、更新方程、边界条件、稳定性控制和可视化 pass 如何分离。

本章学习目标：理解 advection、divergence、pressure projection、vorticity confinement。

## 本章技术分布

- Shader 数量：14
- 难度范围：3-5
- 角色结构：进阶 7，参考 2，核心 2，教程 2，封顶 1
- 预览能力：完整可预览 9，视觉可预览 5
- 整理质量：初次深读 14，二次复查 14，二次审计候选 14

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 反向平流、反馈拖尾与自平流场 | 9 |
| Buffer 管线、反馈初始化与状态生命周期 | 3 |
| 反应扩散、元胞自动机与邻域迭代 | 2 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 1 |
| 厚度、背光与次表面散射近似 | 1 |
| 火焰、等离子与燃烧密度场 | 1 |
| 扭曲、弯曲、位移与非严格距离场 | 1 |
| 纹理坐标、过滤、LOD 与重采样 | 1 |
| 预计算缓存、昂贵查询复用与加速层 | 1 |
| 云、烟、雾的多尺度密度场 | 1 |
| 状态纹理布局、寻址与紧凑数据结构 | 1 |
| Cubemap、视频、体纹理与外部数据解码 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 网格模拟与固定子步求解（10）

合并读法：这一组重点看射线如何跨 cell 前进：cell id、下一边界距离、步进方向和局部命中信息，比最终方块外观更重要。 共享技术主要是 反向平流、反馈拖尾与自平流场、Buffer 管线、反馈初始化与状态生命周期、火焰、等离子与燃烧密度场。 本章目标仍然是：理解 advection、divergence、pressure projection、vorticity confinement。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #897 Fluid solver / 压缩到单 buffer 的流体模拟参考 | 3 | 教程 | 将速度、压力/密度、染料打包进 RGBA，可以用一个 feedback texture 完成基础流体。；半拉格朗日回溯 T(p；dt*c.xy) 是稳定流动感的核心，适合低成本实… |
| #918 Wave Propagation Effect / 经典二维水波传播示例 | 3 | 教程 | A/B ping-pong 比单 buffer 更直观，适合教学和调试波场。；波场值存成 0.5 附近的偏移，传播后再乘阻尼，可以避免无限振荡。；仅用高度梯度做纹理偏移，就能让普… |
| #617 Vein Melter / self-feedback 脉络/枝晶动力系统 | 4 | 核心 | advect() 同时返回 curl、div、laplacian 和 blur，适合把反馈场拆成可观察的调试层。；用 xy 保存方向/流场、z 保存 divergence-lik… |
| #840 Suture Fluid / 二维反馈状态场的假流体系统 | 4 | 进阶 | 自定义状态场可以用 xy 表示方向、z 表示散度，不必模拟完整速度/压力场。；反向平流 + 邻域模糊是稳定反馈纹理的基础结构。；curl 转角度再旋转状态，是制造缝合边界和卷曲流… |
| #694 Branching Paths / 多 buffer 反馈式分叉路径模拟 | 4 | 进阶 | 多个 buffer 串联相同迭代，可以用低成本方式增加模拟的传播深度和时间滞后。；在像素中保存“最近中心点”比只保存标量密度更容易生成清晰分支骨架。；将模拟场的差分当作法线渲染，… |
| #761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟... | 5 | 参考 | 3D 体素状态可以映射到 cubemap feedback，而不是依赖真实 3D texture。；把速度/密度和 curl 放在不同 page，能在同一个 cubemap 管线… |

### 反馈纹理与状态生命周期（3）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 反应扩散、元胞自动机与邻域迭代、差分凹凸、Triplanar 与无 UV 纹理投影、反向平流、反馈拖尾与自平流场。 本章目标仍然是：理解 advection、divergence、pressure projection、vorticity confinement。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #947 Viscous Fingering / 流体感连续元胞自动机 shader | 4 | 核心 | 反馈缓冲加 3x3 邻域足以生成复杂的流体/反应扩散纹理。；curl 控制局部旋转，divergence 控制收缩/扩张，两者组合能产生分叉。；显示层可以极简，只要内部状态设计得… |
| #276 Liquid Toy / 这是一个“假流体高度场”范例 | 4 | 进阶 | 用单通道反馈 buffer 表示液体厚度，可以快速做油墨、凝胶、火焰灰度场、湿痕扩散等效果。；用上一帧高度差分当作 UV 偏移方向，是比简单 blur 更有“被推开”感觉的反馈方… |
| #591 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机 | 4 | 进阶 | 把上一帧鼠标写入单独 buffer，是 Shadertoy 中计算 mouse delta 的常见办法。；局部涡旋不必改状态值，可以先 warp 采样坐标，再读取 feedbac… |

## 案例详解

### #918 Wave Propagation Effect / 经典二维水波传播示例

- 原站：https://www.shadertoy.com/view/Xsd3DB
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xsd3DB-Wave_Propagation_Effect.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass buffer 2，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

一个经典二维水波传播示例。两个 buffer 交替保存波场高度，用中心像素和四邻域执行离散波方程，并通过鼠标或自动雨滴注入扰动；最终 pass 根据高度梯度偏移背景纹理并叠加简单光照。

**做法拆解**

### 当前代码阅读 它有 Image、Buffer A、Buffer B 三个 pass。A 和 B 代码基本相同，互相读取上一帧和上一步数据，形成双 buffer 波场。每个像素读取中心高度 p11 以及上下左右 p10/p01/p21/p12，核心传播式是把中心偏离量和四邻域平均量合成，再乘 .99 做阻尼，最后映射回 0 到 1。 外部激励有两种：鼠标按下时在鼠标位置写入圆形扰动；没有鼠标时按时间伪随机落下雨滴。Image pass 从当前波场估算梯度 grad，用梯度偏移采样背景纹理，再加 diffuse/specular，得到假位移和水面高光。 ### 教学拆解建议 - 教学书中作为反馈模拟基础案例，后接更复杂的流体、反应扩散和粒子反馈。 - 可补 0.5 基线高度、当前/上一帧 ping-pong 的数据流示意。 - 前端标签建议补 wave-equation-feedback、ping-pong-buffer、heightfield-refraction、hugo-elias-water。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 3，定位：教程样本。 学习说明： 一个经典二维水波传播示例。两个 buffer 交替保存波场高度，用中心像素和四邻域执行离散波方程，并通过鼠标或自动雨滴注入扰动；最终 pass 根据高度梯度偏移背景纹理并叠加简单光照。 学习要点： - A/B ping-pong 分别提供当前步…

**独特亮点**

A/B ping-pong 比单 buffer 更直观，适合教学和调试波场。；波场值存成 0.5 附近的偏移，传播后再乘阻尼，可以避免无限振荡。；仅用高度梯度做纹理偏移，就能让普通图片看起来像水面折射。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#276 Liquid Toy / 这是一个“假流体高度场”范例、#694 Branching Paths / 多 buffer 反馈式分叉路径模拟、#701 Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟、#591 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机

**边界与注意**

- 依赖一张背景纹理。
- 作者注释说明算法基于 Hugo Elias 的老水波教程和 PolyCube 版本，整理时应保留来源链。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #502 Multistep Fluid Simulation / 多步二维不可压流体模拟 shader

- 原站：https://www.shadertoy.com/view/MdSczK
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdSczK-Multistep_Fluid_Simulation.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：5 / 进阶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：预计算缓存、昂贵查询复用与加速层、反向平流、反馈拖尾与自平流场
- Pass/Input：pass buffer 4，image 1；input buffer 9；预览 完整可预览

**为什么读它**

一个多步二维不可压流体模拟 shader。它用 RK4 回溯平流速度/密度，计算散度，用预计算多步压力求解逼近 Poisson 解，再减去压力梯度生成无散度速度场，可用鼠标移动障碍观察尾流和涡街。

**做法拆解**

### 当前代码阅读 这是较完整的二维不可压 Navier-Stokes 管线。Buffer A 做 RK4 backward advection：RK4 从速度场采四次，回溯采样旧速度和密度；边界设置固定流入速度，鼠标位置作为可移动障碍/扰动源。Buffer B 计算速度散度。 Buffer C 是压力求解核心。作者用预计算系数把许多 Jacobi/扩散步骤合成 TwentyStepRHS 和 TwentyStepPressure，一次 pass 内做大量 pressure redistribution，尽量满足不可压条件。Buffer D 做 gradient subtraction：从速度中减去压力梯度，得到更接近无散度的速度场。Image pass 显示密度，并把鼠标障碍标成蓝色。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：进阶样本。 学习说明： 一个多步二维不可压流体模拟 shader。它用 RK4 回溯平流速度/密度，计算散度，用预计算多步压力求解逼近 Poisson 解，再减去压力梯度生成无散度速度场，可用鼠标移动障碍观察尾流和涡街。 学习要点： - 流体管线可清晰拆成 advection、divergence、pressure solve、gradient subtraction。 - RK4 回溯比一阶回溯更稳定，适合速度场平流。 - 预计算多步 pressure 系数能在单 pass 内逼近更多 Jacobi 步。 - 用条纹密度场观察流动…

**独特亮点**

流体管线可清晰拆成 advection、divergence、pressure solve、gradient subtraction。；RK4 回溯比一阶回溯更稳定，适合速度场平流。；预计算多步 pressure 系数能在单 pass 内逼近更多 Jacobi 步。；用条纹密度场观察流动变形，比单色烟雾更容易看出速度结构。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#617 Vein Melter / self-feedback 脉络/枝晶动力系统、#772 Dry ice 2 / 完整的干冰雾模拟和渲染 demo、#840 Suture Fluid / 二维反馈状态场的假流体系统、#761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0，公开复用需遵守许可。
- 作者注释也说明计算时间随步数平方增长，且压力会穿过薄障碍。
- 本地截图是默认障碍/条纹状态，完整价值需要交互移动障碍观察。

### #761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...

- 原站：https://www.shadertoy.com/view/wlG3RW
- 深读：[doc](../../../01-深读源文档/逐篇分析/wlG3RW-Volumetric_3D_fluid.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_3d_fluid_cubemap）
- 技术标签：火焰、等离子与燃烧密度场、Cubemap、视频、体纹理与外部数据解码、状态纹理布局、寻址与紧凑数据结构、反向平流、反馈拖尾与自平流场
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 3，keyboard 1；预览 视觉可预览

**为什么读它**

Volumetric 3D fluid 是一个用 cubemap 保存 128^3 体素场的 3D 流体模拟与体渲染案例。Cube A 在 cubemap page 中更新速度、密度和 curl，Image pass 在体素盒内 raymarch，并用 inferno 调色把涡量/速度可视化成火焰状体积流体。

**做法拆解**

### 当前代码阅读 这是 cubemap feedback 做 3D 体素流体的案例。Common 的 vcubeFromLMN / lmnFromVCube 把 128x128x128 体素域和多个数据 page 映射到 cubemap face 上；Cube A 是模拟 pass，Image 是体渲染 pass。 Cube A 里 doPage1 保存速度和密度，执行密度平滑、对流、粘性、压力修正、vorticity confinement 和 addSource 注入；doPage2 用中心差分计算 curl。Space 键清空密度，鼠标用于调整观察角度。 Image pass 用 boxClip 找体素盒入口/出口，march 在盒内逐步采样速度、密度和 curl，用 colormapInferno 把速度/涡量映射成橙紫色体积，并做前向 alpha 累积。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dfGRr | | Common | common | common.glsl | - | - | | Cube A | cubemap | cubemap.g…

**独特亮点**

3D 体素状态可以映射到 cubemap feedback，而不是依赖真实 3D texture。；把速度/密度和 curl 放在不同 page，能在同一个 cubemap 管线里组织模拟中间量。；vorticity confinement 对烟火/火焰体积的视觉活性很关键。；体渲染调试时可切换显示速度、密度或 curl，而不只看最终颜色。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#617 Vein Melter / self-feedback 脉络/枝晶动力系统、#742 Lava blaster / Voronoi particle tracking 驱动的熔岩...、#184 Chimera's Breath / 带 vorticity confinement 的实时 2D...、#772 Dry ice 2 / 完整的干冰雾模拟和渲染 demo

**边界与注意**

- 当前缺本地样张，必须补默认状态、清空状态和不同观察角度截图。
- cubemap page 映射和帧反馈耦合很强，移植到普通 renderer 时需要重写数据布局。
- 这是视觉流体实验，不是高精度 Navier-Stokes 工程解算器。

### #591 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机

- 原站：https://www.shadertoy.com/view/MsscD4
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_feedback_cellular_fluid）
- 技术标签：反应扩散、元胞自动机与邻域迭代
- Pass/Input：pass buffer 2，image 1；input buffer 3，texture 1；预览 完整可预览

**为什么读它**

一个带鼠标双涡旋扰动的连续元胞自动机。Buffer A 用 3x3 邻域计算 laplacian、curl 和 divergence 来演化三通道状态；Buffer D 记录上一帧鼠标；拖动时坐标场先被双涡旋 warp，再继续反馈演化，Image pass 把状态 z 分量调色成彩色 viscous fingering。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Buffer D + Image 的三 pass feedback shader。Buffer D 在一个很小的区域写入当前 iMouse.xyzw，供下一帧读取，从而计算鼠标位移。Buffer A 是核心状态场，前三通道保存连续 CA 状态，前 10 帧用噪声纹理初始化。 Buffer A 先通过 mouseDelta() 读取 Buffer D 里的上一帧鼠标。如果鼠标拖动存在，vortex_pair_warp() 会在鼠标位置两侧构造一对反向旋转的涡旋：vortex_warp() 使用复数乘法旋转局部坐标，warpFilter() 控制影响范围。这个 warp 会先扭曲采样坐标，再读取上一帧 Buffer A。 随后 Buffer A 读取 3x3 邻域，使用中心、边、角三组权重计算 laplacian；根据邻域向量差分计算 curl 和 divergence。curl 经过 sign(curl) * pow(abs(curl), pwr) 变成局部旋转角，divergence 和 laplacian of divergence 影响扩散/收缩。最终把更新后的 (a,b,div) clamp 到 [-1,1] 存回 buffer。 Image pass 很轻：读取 Buffer A 的 xyz，normalize 后取 norm.z，再用一行调色把正负和强度映射成蓝黑到黄橙的分支纹理。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | ima…

**独特亮点**

把上一帧鼠标写入单独 buffer，是 Shadertoy 中计算 mouse delta 的常见办法。；局部涡旋不必改状态值，可以先 warp 采样坐标，再读取 feedback 状态。；curl/divergence/laplacian 的组合能生成流体感强但成本低的连续 CA。；显示 pass 保持极简，调色和状态演化解耦，方便换 palette。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#947 Viscous Fingering / 流体感连续元胞自动机 shader、#617 Vein Melter / self-feedback 脉络/枝晶动力系统、#840 Suture Fluid / 二维反馈状态场的假流体系统、#276 Liquid Toy / 这是一个“假流体高度场”范例

**边界与注意**

- 这是视觉连续 CA，不是真实 Navier-Stokes，也不模拟黏度和压力求解。
- 不拖动鼠标时，256 帧后代码会保持上一状态，动态主要依赖交互。
- 参数耦合强，轻微改动 cs/ls/ps/ds/pwr 都可能改变图案稳定性。

### #897 Fluid solver / 压缩到单 buffer 的流体模拟参考

- 原站：https://www.shadertoy.com/view/XlsBDf
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlsBDf-Fluid_solver.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simulation）
- 技术标签：反向平流、反馈拖尾与自平流场
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Fluid solver 是一个压缩到单 buffer 的流体模拟参考。它不追求高精度压力投影，而是把 advection、扩散、密度修正、压力梯度修正和移动源都放在一个 pass 内，适合作为前端或 shader 实验中的“够用型流体彩色背景”基础。

**做法拆解**

### 当前代码阅读 代码结构为 self-feedback Buffer A + Image，复杂度为 medium。Buffer A 是流体求解器；Image pass 不参与模拟。 主要技术归类为：single-buffer fluid solver、semi-Lagrangian advection、Navier-Stokes approximation、velocity/density/ink state、simplex-noise pen source、pressure-gradient divergence correction、diffusion/viscosity、color-by-velocity。 - GLSL 行数：141 - GLSL 字节数：3568 - 主要函数名：mainImage, pen, random3, simplex3d - bufferReads: 0 - textureSamples: 2 - loops: 0 - noiseMentions: 5 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buf A | buffer | buffer…

**独特亮点**

将速度、压力/密度、染料打包进 RGBA，可以用一个 feedback texture 完成基础流体。；半拉格朗日回溯 T(p；dt*c.xy) 是稳定流动感的核心，适合低成本实现。；用移动噪声点作为持续注入源，比固定鼠标点更适合自动 demo。；速度方向转 hue、染料转亮度，是快速可视化流体向量场的常用方式。；单 buffer solver 适合做教学或装饰背景，但不要把它当作严格物理模拟。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#617 Vein Melter / self-feedback 脉络/枝晶动力系统、#772 Dry ice 2 / 完整的干冰雾模拟和渲染 demo、#276 Liquid Toy / 这是一个“假流体高度场”范例、#761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...

**边界与注意**

- 压力投影非常近似，没有多次 Jacobi/Poisson 迭代，长时间运行会有数值伪影。
- 没有鼠标交互，源点由 simplex noise 自动驱动。
- 状态全在一个 buffer 中，调参时速度、密度和染料容易相互影响。

### #184 Chimera's Breath / 带 vorticity confinement 的实时 2D...

- 原站：https://www.shadertoy.com/view/4tGfDW
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tGfDW-Chimera_s_Breath.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：5 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_vorticity_fluid_smoke）
- 技术标签：反向平流、反馈拖尾与自平流场、云、烟、雾的多尺度密度场
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 6；预览 完整可预览

**为什么读它**

一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vorticity、ping-pong buffer 和烟雾上色。

**做法拆解**

### 当前代码阅读 Common 注释非常明确：主要兴趣是加入 vorticity confinement，并把 curl 存在 alpha 通道。solveFluid 是模拟核心：从上一帧速度场回采做 advection，加入两个自动运动源 point1/point2 和鼠标力，再计算邻域 curl/vorticity。定义 USE_VORTICITY_CONFINEMENT 后，代码根据 curl 梯度给速度补旋转能量，避免烟雾过快扩散成死水。 Buffer A/B/C 是 ping-pong/copy 结构，用于让单步模拟在多 buffer 中稳定传播；Buffer D 根据速度/颜色场做颜色 advection，并在两个源点注入不同 palette 的烟色。Image 只显示 Buffer D。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分。难度 5，定位：进阶样本。 学习说明： 一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vorticity、ping-pong buffer 和烟雾上色。 学习要点： - curl 存 alpha 通道，可以在同一个速度 buffer 中携带旋度信息。 - vorticity…

**独特亮点**

curl 存 alpha 通道，可以在同一个速度 buffer 中携带旋度信息。；vorticity confinement 能让低分辨率流体保持卷曲边缘。；模拟和颜色 advection 分开，便于替换 palette。；自动源点加鼠标交互，既能无人运行也能手动注入。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...、#617 Vein Melter / self-feedback 脉络/枝晶动力系统、#897 Fluid solver / 压缩到单 buffer 的流体模拟参考、#772 Dry ice 2 / 完整的干冰雾模拟和渲染 demo

**边界与注意**

- 是视觉 Navier-Stokes 近似，不是严格物理求解。
- 多 buffer 反馈对初始化和渲染顺序敏感。
- 自动截图只显示当前时间的两股 plume，交互分支未覆盖。

### #742 Lava blaster / Voronoi particle tracking 驱动的熔岩...

- 原站：https://www.shadertoy.com/view/WdtXzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdtXzs-Lava_blaster.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_lava_voronoi_particle_fluid）
- 技术标签：Voronoi、Worley 与最近特征点搜索
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 10，keyboard 1；预览 视觉可预览

**为什么读它**

Lava blaster 是一个 Voronoi particle tracking 驱动的熔岩/粒子流体 shader。它用 feedback buffer 传播粒子归属和速度，再从粒子场生成 Gaussian 密度、压力/散度辅助场和涡量可视化，最终把运动涡量渲染成高亮 lava blaster。

**做法拆解**

### 当前代码阅读 这是多 buffer feedback 的 2D Voronoi 粒子流体。Buffer A 保存每个像素当前归属的粒子位置 U.xy 和速度 U.zw；Check() 从 8 邻域复制离当前像素更近的粒子，实现 Voronoi 归属传播。如果当前位置离已有粒子太远，就生成新粒子。 粒子速度由压力梯度、鼠标扰动和中心 blaster 力共同更新。Buffer B/C/D 用 pdensity() 从粒子位置生成 Gaussian 密度/速度场，再通过邻域平均、divergence、blur 等中间量辅助压力和显示。 Image pass 读取密度和速度场，计算 vorticity，并把涡量和密度映射成红橙黄的 lava 发光图。按上箭头可切换密度/速度调试色。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 2:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png | 0:4dXGR8 | | Common | common | …

**独特亮点**

Voronoi 粒子归属可以通过邻域复制传播，不需要显式粒子列表。；粒子距离场转 Gaussian density，适合生成发光熔岩、喷流和细胞状流体纹理。；中心 blaster 力和鼠标扰动能给反馈系统持续注入能量。；用 vorticity 而不是纯 density 着色，能让熔岩边缘和卷曲轨迹更有力量。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#617 Vein Melter / self-feedback 脉络/枝晶动力系统、#761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...、#502 Multistep Fluid Simulation / 多步二维不可压流体模拟 shader、#184 Chimera's Breath / 带 vorticity confinement 的实时 2D...

**边界与注意**

- 当前缺本地样张，需补默认熔岩、调试显示和鼠标扰动状态。
- 这是 2D 粒子/密度反馈近似，不是三维岩浆或真实热流体模拟。
- 多 buffer 状态对初始化和帧数敏感，单帧截图无法说明动态质量。

### #947 Viscous Fingering / 流体感连续元胞自动机 shader

- 原站：https://www.shadertoy.com/view/Xst3Dj
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xst3Dj-Viscous_Fingering.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：反应扩散、元胞自动机与邻域迭代
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个流体感连续元胞自动机 shader。它在反馈缓冲中用 3x3 邻域计算 laplacian、curl 和 divergence，再把局部状态旋转和扩散，最终把状态法线的 z 分量显示成黑白 viscous fingering 图案。

**做法拆解**

### 当前代码阅读 Buffer A 是连续元胞自动机反馈。每个像素保存三通道状态，代码读取 3x3 邻域，按中心、边邻居、角邻居计算 laplacian。随后从邻域向量差分得到 curl 和 divergence：curl 决定局部旋转角，divergence 与 laplacian 一起影响状态的扩散和收缩。 更新规则把当前向量、laplacian、divergence 和旋转组合成新的 a,b,div，并 clamp 到 [-1,1]。前 10 帧或按键 reset 时用噪声初始化。Image pass 非常简单，只取 Buffer A 的三通道归一化后显示 norm.z，于是内部状态的 divergence/相位结构被转成黑白指状纹理。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。 学习说明： 一个流体感连续元胞自动机 shader。它在反馈缓冲中用 3x3 邻域计算 laplacian、curl 和 divergence，再把局部状态旋转和扩散，最终把状态法线的 z 分量显示成黑白 viscous fingering 图案。 学习要点： - 反馈缓冲加 3x3 邻域足以生成复杂的流体/反应扩散纹理。 - curl 控制局部旋转，divergence 控制收缩/扩张，两者组合能产生分叉。 - 显示层可以极简，只要内部状态设计得好，黑白也很有表现力。 - reset 输入对这类自组织系统很重要，便于重新开始图案演…

**独特亮点**

反馈缓冲加 3x3 邻域足以生成复杂的流体/反应扩散纹理。；curl 控制局部旋转，divergence 控制收缩/扩张，两者组合能产生分叉。；显示层可以极简，只要内部状态设计得好，黑白也很有表现力。；reset 输入对这类自组织系统很重要，便于重新开始图案演化。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#591 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机、#617 Vein Melter / self-feedback 脉络/枝晶动力系统、#761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...、#742 Lava blaster / Voronoi particle tracking 驱动的熔岩...

**边界与注意**

- 这是视觉类连续 CA，不是严格 Navier-Stokes 或真实黏性流体。
- 图案高度依赖初始噪声和参数，难以精确控制局部分支。
- 单张截图不能表达它的时间演化过程。

### #617 Vein Melter / self-feedback 脉络/枝晶动力系统

- 原站：https://www.shadertoy.com/view/Mtc3Dj
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mtc3Dj-Vein_Melter.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：反向平流、反馈拖尾与自平流场
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

Vein Melter 是一个 self-feedback 脉络/枝晶动力系统。Buffer A 把 xy 当作方向/流场、z 当作 divergence-like 标量，advect 从上一帧 3x3 邻域采样并计算 curl、div、laplacian 和 blur，再用多步循环形成暗红脉络纹理。鼠标可注入扰动，Space 从噪声纹理 reset。它适合作为 dendritic feedback、advection 和可视化动力系统入门案例。

**做法拆解**

### 当前代码阅读 代码结构初判为 self-feedback buffer + image，复杂度为 medium。 主要技术归类为：lighting-materials: lighting / material shading；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：116 - GLSL 字节数：3788 - 主要函数名：advect, mainImage, normz, reset, rot - bufferReads: 0 - textureSamples: 5 - loops: 1 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:buffer /med…

**独特亮点**

advect() 同时返回 curl、div、laplacian 和 blur，适合把反馈场拆成可观察的调试层。；用 xy 保存方向/流场、z 保存 divergence-like 标量，可以用很少通道表达脉络动力系统。；鼠标注入方向扰动比直接画颜色更适合测试系统的自组织能力。；Space reset 从噪声纹理重新初始化，便于比较不同初始状态下的枝晶演化。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...、#701 Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟、#897 Fluid solver / 压缩到单 buffer 的流体模拟参考、#772 Dry ice 2 / 完整的干冰雾模拟和渲染 demo

**边界与注意**

- 这是视觉动力系统，不是严格 reaction-diffusion、生物流体或医学脉管模拟。
- Image pass 主要把 xy 长度染成暗红脉络，真正需要学习的是 Buffer A 状态更新而不是最终调色。
- 鼠标和 Space 只负责扰动/reset，不能把它当成完整交互绘画系统。

### #694 Branching Paths / 多 buffer 反馈式分叉路径模拟

- 原站：https://www.shadertoy.com/view/ts33DS
- 深读：[doc](../../../01-深读源文档/逐篇分析/ts33DS-Branching_Paths.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，image 1；input buffer 5；预览 完整可预览

**为什么读它**

一个多 buffer 反馈式分叉路径模拟。它让每个像素携带最近路径中心和两层强度场，在四个缓冲区间反复扩散、衰减和沿梯度漂移，最后把这些场解释为法线与颜色，生成类似河网、裂缝或黏菌路径的蓝黑分叉结构。

**做法拆解**

### 当前代码阅读 这个 shader 使用 Image + Buffer A/B/C/D。四个 buffer 代码基本相同，形成多级反馈链：A 读 D，B 读 A，C 读 B，D 读 C。每个像素保存四个值：xy 是该像素附近路径中心/最近源点，z 和 w 是两层强度或高度场。 每帧每个 buffer 会检查八邻域，通过 X 找到让 length(u+r-n.xy) 最小的邻居中心，并累积邻域 z。随后 g = vec2(e.z-w.z,n.z-s.z) 当作局部梯度，Q.xy -= 0.25*g 让中心位置沿梯度漂移；Q.z 做邻域扩散、由 Q.w 注入再缓慢衰减；Q.w 在靠近当前中心的位置被抬高并逐渐衰减。Image pass 用 z/w 的差分构造法线、高光和颜色，因此结果看起来像有凹凸的分叉纹路。 ### 教学拆解建议 - 教学书中可和 strange fluid 对比：两者都是反馈场，但本条保留中心点坐标，结构更像路径/裂纹。 - 可补 pass 循环图，说明四个 buffer 不是四种物理量，而是时间延迟链。 - 如果做前端调试，加入鼠标注入说明，便于观察路径从局部扰动扩散。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。 学习说明： 一个多 buffer 反馈式分叉路径模拟。它让每个像素携带最近路径中心和两层强度场，在四个缓冲区间反复扩散、衰减和沿梯度漂移，最后把这些场解释为法线与颜色，生成类似河网、裂缝…

**独特亮点**

多个 buffer 串联相同迭代，可以用低成本方式增加模拟的传播深度和时间滞后。；在像素中保存“最近中心点”比只保存标量密度更容易生成清晰分支骨架。；将模拟场的差分当作法线渲染，能把 2D 反馈图案变成有表面质感的纹理。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#276 Liquid Toy / 这是一个“假流体高度场”范例、#918 Wave Propagation Effect / 经典二维水波传播示例、#591 Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机、#617 Vein Melter / self-feedback 脉络/枝晶动力系统

**边界与注意**

- 含义比较抽象，具体像河网、裂纹还是黏菌取决于配色和解释。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #772 Dry ice 2 / 完整的干冰雾模拟和渲染 demo

- 原站：https://www.shadertoy.com/view/WlVyRV
- 深读：[doc](../../../01-深读源文档/逐篇分析/WlVyRV-Dry_ice_2.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_dry_ice_2d_fluid_to_ground_fog）
- 技术标签：反向平流、反馈拖尾与自平流场
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 7；预览 完整可预览

**为什么读它**

一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。

**做法拆解**

### 当前代码阅读 这是六个 pass 的流体/体积组合。Buffer A 保存速度和密度，先从压力场减去梯度，再做 Euler advection，并加入噪声扰动和小球运动造成的注入/排开。Buffer B 计算速度散度。Buffer C 和 Buffer D 是压力求解器，用预生成的大核权重在有限 pass 中近似多轮 pressure solve。Common 放几何相交、小球轨迹和 hash。 Image pass 不是直接显示密度，而是把密度场当作地面上的雾高度：sampleFog 从 Buffer A 取密度，Render 沿视线切片积分雾，并从小球光源方向再做 shadow integration，所以雾会遮光、发亮、投影。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分。难度 5，定位：综合案例。 学习说明： 一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。 学习要点： - 复杂流体可以拆成速度/密度、散度、压力、渲染四类 pass。 - 二维流体密度能作为三维体积雾高度来渲染，性价比很高。 - 小球既能作为视觉物体，也能作为流体扰动源和光源。 - 预生成大核权重可以在 Shadertoy pass 数有限时模拟多轮 pressure solve…

**独特亮点**

复杂流体可以拆成速度/密度、散度、压力、渲染四类 pass。；二维流体密度能作为三维体积雾高度来渲染，性价比很高。；小球既能作为视觉物体，也能作为流体扰动源和光源。；预生成大核权重可以在 Shadertoy pass 数有限时模拟多轮 pressure solve。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#617 Vein Melter / self-feedback 脉络/枝晶动力系统、#897 Fluid solver / 压缩到单 buffer 的流体模拟参考、#502 Multistep Fluid Simulation / 多步二维不可压流体模拟 shader、#761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...

**边界与注意**

- 依赖多 buffer 反馈，单帧截图不能代表最终状态。
- 压力求解是近似方案，不适合作为精确 CFD 教程。
- 计算成本高，后续批量渲染需要较长 settle time。

### #840 Suture Fluid / 二维反馈状态场的假流体系统

- 原站：https://www.shadertoy.com/view/XddSRX
- 深读：[doc](../../../01-深读源文档/逐篇分析/XddSRX-Suture_Fluid.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fake_fluid_state）
- 技术标签：反向平流、反馈拖尾与自平流场
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个二维反馈状态场的假流体系统。它在 Buffer A 中保存方向和散度，反向平流历史状态，并用 laplacian、curl、divergence、旋转和自放大规则让边界持续卷曲、分叉和缝合；最终 Image pass 将状态向量映射成蓝橙色的粘性指进图案。

**做法拆解**

### 当前代码阅读 两 pass 反馈系统。Buffer A 保存核心状态，Image pass 只负责把状态可视化。状态向量里 uv.x 和 uv.y 是二维方向/速度分量，uv.z 是 divergence。advect 做反向平流，并用 3x3 高斯权重取邻域，避免直接采样造成的粗糙跳变。 Buffer A 的 mainImage 对九邻域计算 laplacian、curl 和 divergence。curl 被转换成旋转角 sc，laplacian 和 divergence 控制扩散、压力/散度修正与自放大，再把 advected 结果旋转更新。鼠标会向状态场注入局部方向扰动，前 10 帧或按空格时用噪声重置。Image pass 把三维状态归一化后用 cross product 映射成彩色，同时用 norm.z 给散度区域加亮。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 4，定位：进阶样本。 学习说明： 一个二维反馈状态场的假流体系统。它在 Buffer A 中保存方向和散度，反向平流历史状态，并用 laplacian、curl、divergence、旋转和自放大规则让边界持续卷曲、分叉和缝合；最终 Image pass 将状态向量映射成蓝橙色的粘性指进图案。 学习要点： - Suture Fluid 是 fake fluid 状态系统，不是 Navier-Stokes；它用三通道纹理设计出会卷曲、缝合、扩散的视觉场。 - x…

**独特亮点**

自定义状态场可以用 xy 表示方向、z 表示散度，不必模拟完整速度/压力场。；反向平流 + 邻域模糊是稳定反馈纹理的基础结构。；curl 转角度再旋转状态，是制造缝合边界和卷曲流线的有效技巧。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#276 Liquid Toy / 这是一个“假流体高度场”范例、#761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...、#617 Vein Melter / self-feedback 脉络/枝晶动力系统、#772 Dry ice 2 / 完整的干冰雾模拟和渲染 demo

**边界与注意**

- 作者明确称为 fake fluid，不是严格流体力学求解器。
- 视觉依赖历史演化；短时间预览不一定出现最复杂的缝合纹理。
- Image pass 是状态可视化，真正的效果解释必须看 Buffer A。

### #276 Liquid Toy / 这是一个“假流体高度场”范例

- 原站：https://www.shadertoy.com/view/fljBWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/fljBWc-Liquid_Toy.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fake_liquid_heightmap_volume_noise）
- 技术标签：厚度、背光与次表面散射近似、Buffer 管线、反馈初始化与状态生命周期、反向平流、反馈拖尾与自平流场、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 1，volume 1；预览 完整可预览

**为什么读它**

这是一个“假流体高度场”范例。它没有解 Navier-Stokes，也没有速度场、压力投影或不可压约束，而是把单通道灰度当成液体厚度：每帧向高度图注入一个圆，用上一帧高度梯度推挤采样坐标，再叠加噪声流场和时间衰减。最后通过差分法线、高光、背光和薄膜彩边，把灰度反馈图伪装成一团油墨状液体。 学习时可以把它看作三层： 1. 状态层：Buffer A 保存会衰减的灰度高度。 2. 运动层：高度梯度和 volume 噪声共同决定下一帧采样偏移。 3. 材质层：Image pass 把高度差分成 normal，再做油膜式 shading。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. Buffer A 先从三维 volume 纹理采三层不同尺度的噪声，得到随空间和时间连续变化的扰动方向。 2. 鼠标按下时在鼠标位置注入圆；没有鼠标时，注入点沿椭圆轨迹自动移动。圆只写入高度，不直接写最终颜色。 3. 从上一帧高度左右、上下差分出一个伪法线；边缘越陡，横纵分量越大。 4. 高度法线与噪声角度组成回采样偏移，当前像素去上一帧的偏移位置读取旧高度，于是历史痕迹被拉伸、推开和卷动。 5. 搬运后的高度每秒按 0.4 衰减，再与当前圆形注入取最大值；Buffer A 将同一高度复制到 RGBA，下一帧继续读取 R。 6. Image 再次对高度差分，但这次目的是着色：法线产生背光和高光，低高度边缘叠加余弦薄膜色。 7. 最终用高度 mask 把液体与白灰背景混合，并减去小幅抖动纹理，得到黑色凝胶或油墨外观。 Buffer A 的 iChannel0 是三维 volume 噪声，iChannel1 是自身上一帧；Image 的 iChannel0 是当前 Buffer A，iChannel1 是二维抖动纹理。两处相同通道编号承载的资源并不相同。 ### 关键算法 **1. 三层 volume 纹理只提供连续扰动。** 伪代码中的 [1] 复用多频信号叠加。源码从振幅 0.5 开始，每层执行 texture(iChannel0,p/amplitude)*amplitude，再令 amplitude/=3。因此频率按 3 倍增长、振幅按 1/3 衰减，总共三层；输入的 z 为 0.01*iTime，扰动会沿 volume 深度缓慢变化。它不是体积密度积分，也不是三维…

**独特亮点**

用单通道反馈 buffer 表示液体厚度，可以快速做油墨、凝胶、火焰灰度场、湿痕扩散等效果。；用上一帧高度差分当作 UV 偏移方向，是比简单 blur 更有“被推开”感觉的反馈方式。；volume 噪声适合给反馈系统提供连续流场，避免运动变成机械的径向扩散。；材质阶段不要只按高度上色，应该把高度差分成 normal，再用高光、背光、边缘色共同塑形。；在 Image pass 做调试分屏或点击切换 height/normal/final，有助于教学和参数调试。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#840 Suture Fluid / 二维反馈状态场的假流体系统、#701 Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟、#918 Wave Propagation Effect / 经典二维水波传播示例、#897 Fluid solver / 压缩到单 buffer 的流体模拟参考

**边界与注意**

- 它不是物理流体：没有质量守恒、速度场、压力求解，也不适合模拟真实水流。
- 效果依赖历史帧，单帧截图和冷启动状态都不能代表最终观感。
- 本地预览链路还需要修正 volume 纹理与反馈初始化兼容问题，才能稳定复现交互预览。

### #701 Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟

- 原站：https://www.shadertoy.com/view/tsKXR3
- 深读：[doc](../../../01-深读源文档/逐篇分析/tsKXR3-Multiscale_MIP_Fluid.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 流体压力、散度、旋度与固定子步
- 难度与角色：5 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_multiscale_mip_fluid_quality_audited）
- 技术标签：反向平流、反馈拖尾与自平流场、纹理坐标、过滤、LOD 与重采样
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 12；预览 完整可预览

**为什么读它**

这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressure，Buffer A 把这些力用于多步 advection 和速度更新，Image 再把压力/速度场渲染成有凹凸、高光和遮蔽的液体表面。

**做法拆解**

### 当前代码阅读 这是一个以 mipmap 尺度空间近似流体动力学的多 pass shader。作者在 Image 注释里直接说明：Buffer B 计算 multiscale turbulence 和 curl，Buffer C 做 multiscale vorticity confinement，Buffer D 做 multiscale Poisson solver，Buffer A 做 subsampled advection 和 velocity update，Image 用 pressure/height 做 bump lighting。 Common 是参数中心。TURBULENCE_SCALES=11、VORTICITY_SCALES=11、POISSON_SCALES=11 表示三个子系统都读取 11 个 mip 层级。ADVECTION_STEPS=3、ADVECTION_SCALE=40 控制平流步长；VELOCITY_CONFINEMENT、VELOCITY_LAPLACIAN、DIVERGENCE_MINIMIZATION、DAMPING 控制速度更新；PUMP_SCALE 和鼠标参数提供外力。这里的核心思路是把大范围采样交给 mipmap，而不是在每个 pass 里做巨大的随机核。 Buffer B 从 Buffer A 的速度场读取多级 mip。每个尺度 degree 对应 mip = degree 和 stride = 2^degree，用 3x3 stencil 采样该 mip 的 xy 速度。它用一组矩阵核计算 turbulence 向量和 curl 标量，再按权重函数累加。…

**独特亮点**

textureLod + mipmap 可以把同一局部 kernel 扩展成多尺度分析。；turbulence/curl/confinement/pressure 分 pass 计算，便于调参和调试。；vorticity confinement 是恢复涡旋锐度的常用视觉流体技巧。；近似 pressure gradient 足以改善视觉稳定性，不一定要完整迭代 Poisson。；大 advection scale 应拆成 substeps，必要时每步重算 offset。；渲染液体时可把 pressure 当 height，用多 mip 梯度做 bump 和 occlusion。

**学习动作**

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#617 Vein Melter / self-feedback 脉络/枝晶动力系统、#276 Liquid Toy / 这是一个“假流体高度场”范例、#761 Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟...、#840 Suture Fluid / 二维反馈状态场的假流体系统

**边界与注意**

- 强依赖 buffer mipmap 生成和 textureLod，本地 renderer 兼容性要求高。
- 它是实验性视觉流体，不是严格 Navier-Stokes 求解器。
- mipmap 会引入插值、各向异性和 NPOT 纹理问题，源码注释也列为主要缺点。
