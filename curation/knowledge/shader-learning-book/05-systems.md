# 5. 状态系统：多 Pass、反馈、模拟、音频与交互

[返回总目录](../shader-learning-book.md)

理解 shader 不只是单帧公式，也可以变成小型实时系统。

## 5.1 多 Pass 管线、反馈 Buffer 与时间累积

掌握 Buffer A/B/C/D、上一帧反馈、历史累积、重投影和 pass 分工。

### 要掌握的概念

- Buffer pass
- feedback
- iFrame
- temporal accumulation
- history buffer
- reprojection

### 练习目标

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、Image pass 如何显示。状态系统不要只看最终画面，要看初始化、更新、衰减和交互输入。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 421 | Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进... | 5 | reference | 这是一个把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D 全局光照系统。它用 Buffer A/B 把鼠标笔刷变成 signed distance + emissivity 的可编辑场景，用 Cube A 把多层级、多方向 radiance interval 打包进 cubemap 并逐层合并，用 Image 从 c… | [doc](../../deep-generated/shaders/mtlBzX-Radiance_Cascades.md) |
| 423 | Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 5 | reference | 一个 Shadertoy 版 32^3 Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB 光通量，最终 raymarch 场景时从 LPV 中采样低频间接光和雾光。它是学习“体素 GI 缓存”非常清楚的案例：可… | [doc](../../deep-generated/shaders/XdtSRn-Light_Propagation_Volume.md) |
| 942 | Reservoir sampling / 神庙廊柱场景中的储层采样环境遮蔽案例 | 5 | reference | 神庙廊柱场景中的储层采样环境遮蔽案例。它先用 SDF/raycast 生成建筑几何和 G-buffer，再把 AO 可见性方向编码成 reservoir，通过时间重投影和空间邻域合并复用方向，最后用分屏方式比较朴素少样本 AO 与 reservoir AO 的噪声差异。适合学习 ReSTIR/Reservoir 思想在 Shadertoy RGBA buf… | [doc](../../deep-generated/shaders/stVfWc-Reservoir_sampling.md) |
| 683 | Jump Flooding / 多 buffer 的 2D 距离场生成演示 | 4 | tutorial | Jump Flooding 是一个多 buffer 的 2D 距离场生成演示。它把输入像素图中的轮廓点初始化为种子坐标，再通过 12 轮 3x3 大步长传播快速得到每个像素的最近种子点，最终可视化为方向场或彩虹距离场。适合学习 JFA、图像 SDF 预计算和 shader feedback buffer 的算法结构。 | [doc](../../deep-generated/shaders/4syGWK-Jump_Flooding.md) |
| 404 | LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”... | 5 | capstone | 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”结合起来的高级案例。它先把由程序 primitive 和 brick 列表描述的 LEGO 房间注入 cubemap SDF volume，再用 primary ray 生成 G-buffer、间接光、阴影和反射的 noisy 估计，之后通过历史重投影、SVGF、wavelet filter、T… | [doc](../../deep-generated/shaders/msG3zG-LEGO_Denoising.md) |
| 518 | Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器 | 5 | reference | 一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。 | [doc](../../deep-generated/shaders/MdV3Wz-Fractal_Explorer_Multi-res.md) |
| 692 | Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r... | 5 | reference | Desert Passage II 是一个把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 raymarch demo。它对 AI 检索的价值不只是沙漠视觉，而是展示 Shadertoy 多 pass 中如何用 cubemap face 模拟体素/函数缓存，用额外显存换 Image pass 运行速度。 | [doc](../../deep-generated/shaders/WdGcDt-Desert_Passage_II.md) |
| 539 | Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader | 5 | reference | 一个把小型 FFHQ 生成器完整写进 GLSL 的 shader。它用多 pass 纹理保存中间特征图，将 32 维潜变量经过 dense、三层上采样卷积和 1x1 RGB 卷积，生成一格格 32x32 人脸。 | [doc](../../deep-generated/shaders/WtXfDs-Face_Generator_.md) |
| 562 | Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader | 3 | core | 一个反馈驱动的蓝绿色星云/下沉空间 shader。它把多层 hash 星点、扭曲 UV、中心放射光和上一帧反馈叠加起来，再用距离相关 mip 采样让边缘漂移模糊。 | [doc](../../deep-generated/shaders/MsVfWy-Sinking.md) |
| 827 | ♫ Neuron proximitors / ♫ Neuron proximitors 是一个音频驱动的 G... | 4 | core | ♫ Neuron proximitors 是一个音频驱动的 GPU 点状态网络。Buffer A 用前 64 行维护点的位置、速度、最近邻目标和音量采样；Image pass 读取这些状态，把点和最近邻线段画成会随音乐触发的发光关系图。它适合作为“buffer 存粒子状态 + 音频控制拓扑连接”的学习案例。 | [doc](../../deep-generated/shaders/XlsBDj-_Neuron_proximitors_.md) |
| 76 | Liquid Toy / 这是一个“假流体高度场”范例 | 4 | advanced | 这是一个“假流体高度场”范例。它没有解 Navier-Stokes，也没有速度场、压力投影或不可压约束，而是把单通道灰度当成液体厚度：每帧向高度图注入一个圆，用上一帧高度梯度推挤采样坐标，再叠加噪声流场和时间衰减。最后通过差分法线、高光、背光和薄膜彩边，把灰度反馈图伪装成一团油墨状液体。 学习时可以把它看作三层： 1. 状态层：Buffer A 保存会衰减… | [doc](../../deep-generated/shaders/fljBWc-Liquid_Toy.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 421 | Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 96 | [doc](../../deep-generated/shaders/mtlBzX-Radiance_Cascades.md) |
| 423 | Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 96 | [doc](../../deep-generated/shaders/XdtSRn-Light_Propagation_Volume.md) |
| 942 | Reservoir sampling / 神庙廊柱场景中的储层采样环境遮蔽案例 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 96 | [doc](../../deep-generated/shaders/stVfWc-Reservoir_sampling.md) |
| 683 | Jump Flooding / 多 buffer 的 2D 距离场生成演示 | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | tutorial | 95 | [doc](../../deep-generated/shaders/4syGWK-Jump_Flooding.md) |
| 404 | LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/msG3zG-LEGO_Denoising.md) |
| 518 | Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 94 | [doc](../../deep-generated/shaders/MdV3Wz-Fractal_Explorer_Multi-res.md) |
| 692 | Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 94 | [doc](../../deep-generated/shaders/WdGcDt-Desert_Passage_II.md) |
| 539 | Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 93 | [doc](../../deep-generated/shaders/WtXfDs-Face_Generator_.md) |
| 562 | Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 3 | core | 89 | [doc](../../deep-generated/shaders/MsVfWy-Sinking.md) |
| 827 | ♫ Neuron proximitors / ♫ Neuron proximitors 是一个音频驱动的 G... | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | core | 89 | [doc](../../deep-generated/shaders/XlsBDj-_Neuron_proximitors_.md) |
| 76 | Liquid Toy / 这是一个“假流体高度场”范例 | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | advanced | 86 | [doc](../../deep-generated/shaders/fljBWc-Liquid_Toy.md) |

## 5.2 流体、粒子、反应扩散与元胞自动机

学习如何把状态压进纹理，在 GPU 上推进动态系统。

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

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 925 | [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟 | 5 | capstone | [SH18] Humanity 是一个全球尺度生态/气候叙事模拟。代码结构属于 multi-buffer feedback renderer，主要技术线索包括板块与水力侵蚀、气压/温度/风场、水汽与 CO2 平流、生态种群迭代、键盘可视化层切换，以及地图展开/球体重包裹的叙事镜头。musicstream 是外部配乐元数据，本地 GLSL 未采样音频。 | [doc](../../deep-generated/shaders/XttcWn-_SH18_Humanity.md) |
| 917 | 3D Water Box / 3D SPH 水箱流体模拟 | 5 | reference | 3D Water Box 是一个 3D SPH 水箱流体模拟。它最有价值的地方不是单纯画出蓝色水面，而是展示了如何在二维贴图里编码三维网格、每格压缩多个粒子、分阶段计算密度和受力，再在最终 pass 中用密度追踪、法线估计、反射折射和吸收衰减把模拟结果渲染成透明水体。 这类 shader 适合放在教学手册的“GPU 状态模拟”和“透明液体材质”交叉章节里：… | [doc](../../deep-generated/shaders/dscfRf-3D_Water_Box.md) |
| 304 | Wave Propagation Effect / 经典二维水波传播示例 | 3 | tutorial | 一个经典二维水波传播示例。两个 buffer 交替保存波场高度，用中心像素和四邻域执行离散波方程，并通过鼠标或自动雨滴注入扰动；最终 pass 根据高度梯度偏移背景纹理并叠加简单光照。 | [doc](../../deep-generated/shaders/Xsd3DB-Wave_Propagation_Effect.md) |
| 621 | Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader | 5 | reference | SPH 粒子各向异性液体重建 shader。它用多 buffer 保存粒子、密度、力和协方差，把每个粒子重建成沿局部协方差拉伸的椭球，再通过密度法线、折射、吸收和 cubemap 反射得到透明液体表面。 | [doc](../../deep-generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md) |
| 682 | Interactive Fluid Simulation / Interactive Fluid Simulation 可作... | 5 | reference | Interactive Fluid Simulation 可作为“Shadertoy 多 buffer 实时流体”的基础案例。它不依赖外部纹理，只依赖反馈顺序和鼠标输入；复刻时优先保留状态打包、三次 solver 推进和鼠标 trail 注入，调色可以后置替换。 | [doc](../../deep-generated/shaders/XtGcDK-Interactive_Fluid_Simulation.md) |
| 722 | Biological Particles / 高度压缩的多缓冲生态模拟 | 5 | reference | Biological Particles 是一个高度压缩的多缓冲生态模拟。它通过 feedback buffer 把“速度场、粒子传播、激素扩散、受力反馈”串成闭环，因此视觉会从自由粒子演化出类似细胞群落的竞争边界。知识库里应把它标成 simulation，而不是普通粒子特效。 | [doc](../../deep-generated/shaders/3tBGzh-Biological_Particles.md) |
| 771 | Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模... | 5 | reference | Mountains & Lakes 是一个“可看见边界的水文模拟 diorama”。它把水流模型压缩在 256x256 高度图上，通过四方向 outflow 做湖泊和河流传播，再把模拟结果作为 heightfield 渲染。对知识库来说，它比普通山水图更适合作为“格点水流模拟 + 高度场渲染”的案例。 | [doc](../../deep-generated/shaders/7tSSDD-Mountains_Lakes.md) |
| 855 | The Chaos Factory / 太空、星云或天体视觉效果 | 5 | reference | The Chaos Factory 是一个太空、星云或天体视觉效果。代码结构属于 multi-buffer renderer，主要技术线索包括 SDF / distance field、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 tex… | [doc](../../deep-generated/shaders/XfdyRX-The_Chaos_Factory.md) |
| 923 | Towers of Life / 把 Conway's Game of Life 历史堆叠成三维... | 5 | tutorial | Towers of Life 是一个把 Conway's Game of Life 历史堆叠成三维体素塔的 shader。Buffer B 控制 tick/reset，Buffer A 用 bit packing 保存 64x64 棋盘和多代历史，Image pass 通过 DDA 遍历体素体并提供鼠标/二维视图切换。适合作为“元胞自动机可视化”“feed… | [doc](../../deep-generated/shaders/MsXfRH-Towers_of_Life.md) |
| 458 | SmoothLife(L) / SmoothLife 连续细胞自动机实现 | 4 | tutorial | 一个 SmoothLife 连续细胞自动机实现。它在反馈 buffer 中持续保存细胞场和卷积统计，使用内盘/外环平均密度进入平滑 sigmoid 规则，产生比离散 Life 更连续的游走细胞、丝带和收缩网络。 | [doc](../../deep-generated/shaders/XtdSDn-SmoothLife_L_.md) |
| 215 | Multistep Fluid Simulation / 多步二维不可压流体模拟 shader | 5 | advanced | 一个多步二维不可压流体模拟 shader。它用 RK4 回溯平流速度/密度，计算散度，用预计算多步压力求解逼近 Poisson 解，再减去压力梯度生成无散度速度场，可用鼠标移动障碍观察尾流和涡街。 | [doc](../../deep-generated/shaders/MdSczK-Multistep_Fluid_Simulation.md) |
| 717 | Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟... | 5 | reference | Volumetric 3D fluid 是一个用 cubemap 保存 128^3 体素场的 3D 流体模拟与体渲染案例。Cube A 在 cubemap page 中更新速度、密度和 curl，Image pass 在体素盒内 raymarch，并用 inferno 调色把涡量/速度可视化成火焰状体积流体。 | [doc](../../deep-generated/shaders/wlG3RW-Volumetric_3D_fluid.md) |
| 753 | Everything's A Caustic / “流体场驱动焦散”的多 pass shader | 5 | reference | Everything's A Caustic 是一个“流体场驱动焦散”的多 pass shader。它没有真实追踪光线穿过水面，而是把流体梯度当作折射法线，用局部线段距离和多波长加权近似 caustic，然后通过反馈和径向合成增强水下观感。Sound pass 让它成为完整的 audiovis 样本。 | [doc](../../deep-generated/shaders/WdBGDm-Everything_s_A_Caustic.md) |
| 787 | My virtual slime molds / 二维黏菌反馈系统 | 5 | reference | My virtual slime molds 是一个二维黏菌反馈系统：粒子被编码在像素中，通过 reintegration 保持连续移动，再通过 trail sensing 和压力/边界力产生自组织网络。它对 AI/人类学习的价值在于“如何把大量粒子状态打包进 texture，并用局部邻域完成稳定传播”。 | [doc](../../deep-generated/shaders/WtBcDG-My_virtual_slime_molds.md) |
| 805 | Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 5 | reference | Lattice Reaction 是一个短代码但结构清晰的多 pass 反应扩散样本。它的重点不是复杂函数，而是把同一更新 pass 串联多次：浓度扩散、反应项、梯度平流和高度化着色层层叠加，最终形成明亮的蜂窝/裂纹网络。 | [doc](../../deep-generated/shaders/tlX3zs-Lattice_Reaction.md) |
| 767 | Fluid solver / 压缩到单 buffer 的流体模拟参考 | 3 | tutorial | Fluid solver 是一个压缩到单 buffer 的流体模拟参考。它不追求高精度压力投影，而是把 advection、扩散、密度修正、压力梯度修正和移动源都放在一个 pass 内，适合作为前端或 shader 实验中的“够用型流体彩色背景”基础。 | [doc](../../deep-generated/shaders/XlsBDf-Fluid_solver.md) |
| 945 | Drippy Room / 早期 multipass 水面房间示例 | 4 | tutorial | 一个早期 multipass 水面房间示例。Buffer A 用 self-feedback 维护水面高度波，Image pass 把高度场当作可折反射水面，在盒子房间中追踪反射和折射，组合出木纹房间、旋转内盒、滴水扰动和水面镜像。 | [doc](../../deep-generated/shaders/MstGWX-Drippy_Room.md) |
| 964 | Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机 | 4 | tutorial | 一个带鼠标双涡旋扰动的连续元胞自动机。Buffer A 用 3x3 邻域计算 laplacian、curl 和 divergence 来演化三通道状态；Buffer D 记录上一帧鼠标；拖动时坐标场先被双涡旋 warp，再继续反馈演化，Image pass 把状态 z 分量调色成彩色 viscous fingering。 | [doc](../../deep-generated/shaders/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 925 | [SH18] Humanity / [SH18] Humanity 是一个全球尺度生态/气候叙事模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 98 | [doc](../../deep-generated/shaders/XttcWn-_SH18_Humanity.md) |
| 917 | 3D Water Box / 3D SPH 水箱流体模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 97 | [doc](../../deep-generated/shaders/dscfRf-3D_Water_Box.md) |
| 304 | Wave Propagation Effect / 经典二维水波传播示例 | 流体、粒子、反应扩散与元胞自动机 | 3 | tutorial | 96 | [doc](../../deep-generated/shaders/Xsd3DB-Wave_Propagation_Effect.md) |
| 621 | Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../../deep-generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md) |
| 682 | Interactive Fluid Simulation / Interactive Fluid Simulation 可作... | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../../deep-generated/shaders/XtGcDK-Interactive_Fluid_Simulation.md) |
| 722 | Biological Particles / 高度压缩的多缓冲生态模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../../deep-generated/shaders/3tBGzh-Biological_Particles.md) |
| 771 | Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模... | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../../deep-generated/shaders/7tSSDD-Mountains_Lakes.md) |
| 855 | The Chaos Factory / 太空、星云或天体视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../../deep-generated/shaders/XfdyRX-The_Chaos_Factory.md) |
| 923 | Towers of Life / 把 Conway's Game of Life 历史堆叠成三维... | 流体、粒子、反应扩散与元胞自动机 | 5 | tutorial | 96 | [doc](../../deep-generated/shaders/MsXfRH-Towers_of_Life.md) |
| 458 | SmoothLife(L) / SmoothLife 连续细胞自动机实现 | 流体、粒子、反应扩散与元胞自动机 | 4 | tutorial | 95 | [doc](../../deep-generated/shaders/XtdSDn-SmoothLife_L_.md) |
| 215 | Multistep Fluid Simulation / 多步二维不可压流体模拟 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 95 | [doc](../../deep-generated/shaders/MdSczK-Multistep_Fluid_Simulation.md) |
| 717 | Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟... | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../../deep-generated/shaders/wlG3RW-Volumetric_3D_fluid.md) |
| 753 | Everything's A Caustic / “流体场驱动焦散”的多 pass shader | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../../deep-generated/shaders/WdBGDm-Everything_s_A_Caustic.md) |
| 787 | My virtual slime molds / 二维黏菌反馈系统 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../../deep-generated/shaders/WtBcDG-My_virtual_slime_molds.md) |
| 805 | Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../../deep-generated/shaders/tlX3zs-Lattice_Reaction.md) |
| 767 | Fluid solver / 压缩到单 buffer 的流体模拟参考 | 流体、粒子、反应扩散与元胞自动机 | 3 | tutorial | 94 | [doc](../../deep-generated/shaders/XlsBDf-Fluid_solver.md) |
| 945 | Drippy Room / 早期 multipass 水面房间示例 | 流体、粒子、反应扩散与元胞自动机 | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/MstGWX-Drippy_Room.md) |
| 964 | Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机 | 流体、粒子、反应扩散与元胞自动机 | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md) |
| 192 | Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 94 | [doc](../../deep-generated/shaders/WdyGzy-Lattice_Boltzmann_.md) |
| 347 | physics engine / 在 Shadertoy buffer 中实现的刚体方块物理引擎 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 94 | [doc](../../deep-generated/shaders/MdXBD8-physics_engine.md) |
| 348 | Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 94 | [doc](../../deep-generated/shaders/Wt2BR1-Emergence_of_life.md) |
| 548 | Satin Flow / 多 buffer 曲率驱动流动纹理 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 94 | [doc](../../deep-generated/shaders/Mstczn-Satin_Flow.md) |
| 740 | Squishy balls / 把简化物理状态写进 feedback buffer | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 93 | [doc](../../deep-generated/shaders/ltjBzK-Squishy_balls.md) |
| 232 | Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 93 | [doc](../../deep-generated/shaders/MdGBWG-Global_Wind_Circulation.md) |
| 264 | Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 93 | [doc](../../deep-generated/shaders/MlVfDR-Fluid_Mosaic.md) |
| 360 | 2D Cloth / 极简 2D Verlet 布料模拟 | 流体、粒子、反应扩散与元胞自动机 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/4dG3R1-2D_Cloth.md) |
| 190 | Interactive Shoal of fish / 交互式二维鱼群 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../../deep-generated/shaders/ldd3DB-Interactive_Shoal_of_fish.md) |
| 202 | Viscous Fingering / 流体感连续元胞自动机 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../../deep-generated/shaders/Xst3Dj-Viscous_Fingering.md) |
| 541 | Curling Smoke / curl noise 反馈烟雾 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../../deep-generated/shaders/cl23Wt-Curling_Smoke.md) |
| 684 | Raymarched reaction-diffusion / Raymarched reaction-diffusion 可... | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../../deep-generated/shaders/MstXWS-Raymarched_reaction-diffusion.md) |
| 769 | Gravitational waves / 把水波反馈用于引力波视觉化的 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../../deep-generated/shaders/ldy3zK-Gravitational_waves.md) |
| 958 | Dynamical Flame / 用非线性反馈场做出来的火焰动态系统 | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../../deep-generated/shaders/lld3z8-Dynamical_Flame.md) |
| 60 | Chimera's Breath / 带 vorticity confinement 的实时 2D... | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 92 | [doc](../../deep-generated/shaders/4tGfDW-Chimera_s_Breath.md) |
| 463 | Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 92 | [doc](../../deep-generated/shaders/fsjyR3-Lover.md) |
| 742 | Lava blaster / Voronoi particle tracking 驱动的熔岩... | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 92 | [doc](../../deep-generated/shaders/WdtXzs-Lava_blaster.md) |
| 786 | Everflow / 程序化水体或海面效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 92 | [doc](../../deep-generated/shaders/ttBcWm-Everflow.md) |
| 356 | Branching Paths / 多 buffer 反馈式分叉路径模拟 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 91 | [doc](../../deep-generated/shaders/ts33DS-Branching_Paths.md) |
| 414 | Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 91 | [doc](../../deep-generated/shaders/XsG3z1-Reaction_Diffusion_-_2_Pass.md) |
| 777 | Vein Melter / Vein Melter 相关的程序视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 91 | [doc](../../deep-generated/shaders/Mtc3Dj-Vein_Melter.md) |
| 65 | Dry ice 2 / 完整的干冰雾模拟和渲染 demo | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 91 | [doc](../../deep-generated/shaders/WlVyRV-Dry_ice_2.md) |
| 379 | Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 91 | [doc](../../deep-generated/shaders/3ty3Dy-Crowdy_waves_2.md) |
| 670 | Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 91 | [doc](../../deep-generated/shaders/4sKGWw-Bloody.md) |
| 493 | maze worms / graffitis 3c / 极简 feedback automata shader | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 90 | [doc](../../deep-generated/shaders/Xs2cRD-maze_worms_graffitis_3c.md) |
| 573 | Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 90 | [doc](../../deep-generated/shaders/ld3GWS-Magic_Particles_Multi-Pass.md) |
| 151 | Sinuous / 用粒子和反馈伪装流体的多 pass shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../../deep-generated/shaders/4sGSDw-Sinuous.md) |
| 156 | Synaptic / 3D 粒子反馈光轨 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../../deep-generated/shaders/MdG3Dd-Synaptic.md) |
| 336 | Sand Rain / 反馈 buffer 粒子雨 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../../deep-generated/shaders/wdGSzw-Sand_Rain.md) |
| 585 | Waving particle surface / 多 pass 粒子波面 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../../deep-generated/shaders/ttB3Rt-Waving_particle_surface.md) |
| 99 | Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统 | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 90 | [doc](../../deep-generated/shaders/4sK3RD-Rock-Paper-Scissor-4D.md) |
| 140 | curtain and ball / 多 buffer 布料物理实验 | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 90 | [doc](../../deep-generated/shaders/MldXWX-curtain_and_ball.md) |
| 675 | FFT Fluid / 在 Shadertoy 多 buffer 中实现的频域流体模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 90 | [doc](../../deep-generated/shaders/wdBGWG-FFT_Fluid.md) |
| 383 | single pass CFD / 这是一个单 buffer 的二维流体近似 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 89 | [doc](../../deep-generated/shaders/MdKXRy-single_pass_CFD.md) |
| 294 | strange fluid / 反馈采样式“怪流体” shader | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 88 | [doc](../../deep-generated/shaders/XdcGW2-strange_fluid.md) |
| 108 | Suture Fluid / 二维反馈状态场的假流体系统 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 88 | [doc](../../deep-generated/shaders/XddSRX-Suture_Fluid.md) |
| 11 | expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) |
| 33 | spilled / 用反馈纹理做出的快速黏稠流体 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../../deep-generated/shaders/MsGSRd-spilled.md) |
| 67 | molten bismuth / 自反馈的金属流体表面 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../../deep-generated/shaders/WdVXWy-molten_bismuth.md) |
| 26 | Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 86 | [doc](../../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) |
| 54 | Lover 2 / 多 buffer 的生成式一笔画曲线 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 84 | [doc](../../deep-generated/shaders/ssjyWc-Lover_2.md) |
| 35 | Paint streams / 像素粒子追踪的保守颜料流 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 83 | [doc](../../deep-generated/shaders/WtfyDj-Paint_streams.md) |

## 5.3 音频、鼠标、键盘与交互控制

学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。

### 要掌握的概念

- music FFT
- Sound pass
- iMouse
- keyboard texture
- interactive state
- timeline

### 练习目标

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、Image pass 如何显示。状态系统不要只看最终画面，要看初始化、更新、衰减和交互输入。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 305 | Input - Sound / Shadertoy 声音输入教学 shader | 1 | tutorial | 一个 Shadertoy 声音输入教学 shader。它读取 512x2 音频纹理的第一行作为 FFT 频谱、第二行作为 waveform，并把频谱转成彩色竖条，把 waveform 叠成白色曲线。适合学习 Shadertoy 音频输入契约、texelFetch 离散采样和最小音频可视化结构。 | [doc](../../deep-generated/shaders/Xds3Rr-Input_-_Sound.md) |
| 949 | My First Shader Sound / 完整的 shader sound 示例 | 4 | tutorial | 一个完整的 shader sound 示例。Image pass 用 144 BPM 驱动重复 hex 几何的呼吸动画，Sound pass 用 GLSL 直接合成鼓、贝斯、lead、pad 和噪声效果，并通过宏编排成循环音乐。 | [doc](../../deep-generated/shaders/MtGSWc-My_First_Shader_Sound.md) |
| 602 | Synthwave song (sound) / 完整 GPU synthwave 音画 demo | 5 | reference | 一个完整 GPU synthwave 音画 demo。音频部分在 Common 中手写鼓、bass、pad、lead、riser 和编曲结构；画面部分按乐曲阶段切换 synthwave 网格太阳和跑车场景，并让 kick/snare/arp 控制视觉强度。 | [doc](../../deep-generated/shaders/NddSzl-Synthwave_song_sound_.md) |
| 760 | Music - Always With Me / Music - Always With Me 的价值在两个方向 | 5 | reference | Music - Always With Me 的价值在两个方向：视觉上展示“如何把 SVG/Bezier 图像打包成 GLSL 常量数组并用 SDF 抗锯齿重绘”；音频上展示“如何不用外部音频，仅用乐谱数组和物理近似钢琴模型生成完整音乐”。它是 audiovis shader，但不是可自由复用的素材库条目。 | [doc](../../deep-generated/shaders/t3cfWf-Music_-_Always_With_Me.md) |
| 928 | Cell / 受音乐频段驱动的有机细胞管线 shader | 4 | core | Cell 是一个受音乐频段驱动的有机细胞管线 shader。它在重复空间中生成 16 段噪声折线，用音频 FFT 控制线段半径，再通过 raymarch、bump map、AO、厚度式 SSS、cubemap 反射和雾化生成暖色半透明细胞结构。适合作为“音乐反应 SDF”“有机管状结构”“fake SSS”的学习参考，但版权限制严格。 | [doc](../../deep-generated/shaders/Xdl3R4-Cell.md) |
| 417 | Techno Song (sound) / GPU techno song + 可视化界面 | 5 | reference | 一个 GPU techno song + 可视化界面。Common 中实现鼓、贝斯、琶音、lead、verse/drop/chorus 编排，Sound pass 输出整首歌，Image pass 绘制唱盘、pad 和波形作为音乐 UI；当前已完成视觉和代码审阅，音频部分仍需要实际播放或导出样本做听感验证。 | [doc](../../deep-generated/shaders/sls3WM-Techno_Song_sound_.md) |
| 766 | The Sanctuary / “氛围音乐驱动视觉”的代表样本 | 5 | reference | 一个“氛围音乐驱动视觉”的代表样本。视觉侧是中等复杂度 SDF 室内空间和 triplanar 纹理，音频侧则有清晰的乐器、音阶、合唱、鼓和 echo 结构，适合作为 sound pass 支持能力的重点参考。 | [doc](../../deep-generated/shaders/4ddfWX-The_Sanctuary.md) |
| 129 | sound - acid jam / 完整的 Shadertoy Sound pass acid t... | 4 | core | 一个完整的 Shadertoy Sound pass acid techno 小合成器。Sound 端用纯 GLSL 生成 303 风格低音线、909 倾向底鼓、开镲、噪声特效和带 echo 的高音线；Image 端用 SDF 按钮、旋钮、电路线和点阵示波器画出同步的硬件面板。它展示了 Shadertoy 里“声音就是 shader 输出”的另一条路线：不… | [doc](../../deep-generated/shaders/ldfSW2-sound_-_acid_jam.md) |
| 616 | Homecomputer / SoundCloud 音乐可视化 shader | 4 | reference | Homecomputer 是一个 SoundCloud 音乐可视化 shader。它把音频频谱先滤波成稳定控制信号，再用多 buffer 保存粒子速度和位置，最后用反馈拖尾与 CRT 后处理形成浅色电子屏幕上的青绿色粒子轨迹。适合学习音频纹理预处理、GPU 粒子状态存储和 feedback trail。 | [doc](../../deep-generated/shaders/XdVGWt-Homecomputer.md) |
| 319 | pixelScreen / LED 屏幕音频可视化与 bloom 管线 | 5 | advanced | 一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone mapping。 | [doc](../../deep-generated/shaders/XdG3Wc-pixelScreen.md) |
| 806 | Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | 4 | core | 一个音乐 FFT 驱动的 SDF ribbon 可视化。核心在 Buffer A：音乐频段决定 ribbon 发光和相机微动；最终 Image pass 只负责 FXAA 后处理。 | [doc](../../deep-generated/shaders/lds3zr-Ribbons.md) |
| 863 | 3D Audio Visualizer / 火焰、能量或发光体效果 | 4 | core | 3D Audio Visualizer 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、temporal feedback / accumulation… | [doc](../../deep-generated/shaders/dtl3Dr-3D_Audio_Visualizer.md) |
| 996 | Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch | 4 | core | Inercia Royaliptic 是一个依赖外部 musicstream 的抽象音频反应 raymarch。它采样 FFT 控制折叠几何和圆环，map() 通过 12 次 kaleido/abs 折叠与 gyroid fbm 生成弹跳结构，并用 jitter、glitch blur 和随机时间段制造现场感。本地缺少可直接解码音源时，只能按缺媒体或合成 … | [doc](../../deep-generated/shaders/md2GDD-Inercia_Royaliptic.md) |
| 480 | Abandoned base / 带程序化音频的废弃基地走廊 | 5 | reference | 一个带程序化音频的废弃基地走廊。它按 z 方向重复 sector，用 SDF 组合通道、管道、水面和随机天花结构，再通过一次反射 ray、sector 灯光、雾和 sound pass 建立潮湿地下空间感。 | [doc](../../deep-generated/shaders/XsSSRW-Abandoned_base.md) |
| 50 | Music - Pirates / 以程序音乐为核心的 shader | 4 | case-study | 一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。 | [doc](../../deep-generated/shaders/ldXXDj-Music_-_Pirates.md) |
| 212 | [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader | 4 | core | 一个音乐驱动的太空 warp tunnel shader。它用随 z 摆动的隧道中心和音频 FFT 调制半径，把三臂角向波纹渲染成紫金色液态管壁，并叠加星云背景、行星反射和镜头 flare。 | [doc](../../deep-generated/shaders/XtdGR7-_SH16B_WIP_Warp_Tunnel.md) |
| 405 | 4D Beats / 音频同步的 4D 网格发光 shader | 4 | advanced | 一个音频同步的 4D 网格发光 shader。它用 BPM 驱动时间相位，在反演折叠空间里累积球点、圆环和轴线 glow，生成随节拍展开的对称能量结构。 | [doc](../../deep-generated/shaders/tfK3Dy-4D_Beats.md) |
| 440 | ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader | 4 | core | 一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。 | [doc](../../deep-generated/shaders/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 305 | Input - Sound / Shadertoy 声音输入教学 shader | 音频、鼠标、键盘与交互控制 | 1 | tutorial | 98 | [doc](../../deep-generated/shaders/Xds3Rr-Input_-_Sound.md) |
| 949 | My First Shader Sound / 完整的 shader sound 示例 | 音频、鼠标、键盘与交互控制 | 4 | tutorial | 96 | [doc](../../deep-generated/shaders/MtGSWc-My_First_Shader_Sound.md) |
| 602 | Synthwave song (sound) / 完整 GPU synthwave 音画 demo | 音频、鼠标、键盘与交互控制 | 5 | reference | 96 | [doc](../../deep-generated/shaders/NddSzl-Synthwave_song_sound_.md) |
| 760 | Music - Always With Me / Music - Always With Me 的价值在两个方向 | 音频、鼠标、键盘与交互控制 | 5 | reference | 95 | [doc](../../deep-generated/shaders/t3cfWf-Music_-_Always_With_Me.md) |
| 928 | Cell / 受音乐频段驱动的有机细胞管线 shader | 音频、鼠标、键盘与交互控制 | 4 | core | 94 | [doc](../../deep-generated/shaders/Xdl3R4-Cell.md) |
| 417 | Techno Song (sound) / GPU techno song + 可视化界面 | 音频、鼠标、键盘与交互控制 | 5 | reference | 94 | [doc](../../deep-generated/shaders/sls3WM-Techno_Song_sound_.md) |
| 766 | The Sanctuary / “氛围音乐驱动视觉”的代表样本 | 音频、鼠标、键盘与交互控制 | 5 | reference | 94 | [doc](../../deep-generated/shaders/4ddfWX-The_Sanctuary.md) |
| 129 | sound - acid jam / 完整的 Shadertoy Sound pass acid t... | 音频、鼠标、键盘与交互控制 | 4 | core | 93 | [doc](../../deep-generated/shaders/ldfSW2-sound_-_acid_jam.md) |
| 616 | Homecomputer / SoundCloud 音乐可视化 shader | 音频、鼠标、键盘与交互控制 | 4 | reference | 93 | [doc](../../deep-generated/shaders/XdVGWt-Homecomputer.md) |
| 319 | pixelScreen / LED 屏幕音频可视化与 bloom 管线 | 音频、鼠标、键盘与交互控制 | 5 | advanced | 93 | [doc](../../deep-generated/shaders/XdG3Wc-pixelScreen.md) |
| 806 | Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | 音频、鼠标、键盘与交互控制 | 4 | core | 92 | [doc](../../deep-generated/shaders/lds3zr-Ribbons.md) |
| 863 | 3D Audio Visualizer / 火焰、能量或发光体效果 | 音频、鼠标、键盘与交互控制 | 4 | core | 92 | [doc](../../deep-generated/shaders/dtl3Dr-3D_Audio_Visualizer.md) |
| 996 | Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch | 音频、鼠标、键盘与交互控制 | 4 | core | 92 | [doc](../../deep-generated/shaders/md2GDD-Inercia_Royaliptic.md) |
| 480 | Abandoned base / 带程序化音频的废弃基地走廊 | 音频、鼠标、键盘与交互控制 | 5 | reference | 92 | [doc](../../deep-generated/shaders/XsSSRW-Abandoned_base.md) |
| 50 | Music - Pirates / 以程序音乐为核心的 shader | 音频、鼠标、键盘与交互控制 | 4 | case-study | 90 | [doc](../../deep-generated/shaders/ldXXDj-Music_-_Pirates.md) |
| 212 | [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader | 音频、鼠标、键盘与交互控制 | 4 | core | 90 | [doc](../../deep-generated/shaders/XtdGR7-_SH16B_WIP_Warp_Tunnel.md) |
| 405 | 4D Beats / 音频同步的 4D 网格发光 shader | 音频、鼠标、键盘与交互控制 | 4 | advanced | 90 | [doc](../../deep-generated/shaders/tfK3Dy-4D_Beats.md) |
| 440 | ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader | 音频、鼠标、键盘与交互控制 | 4 | core | 90 | [doc](../../deep-generated/shaders/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md) |
| 584 | @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader | 音频、鼠标、键盘与交互控制 | 4 | case-study | 90 | [doc](../../deep-generated/shaders/WtscW4-_Party_Concert_Visuals_2020.md) |
| 388 | Hexagone / 音频反应的六角线网 shader | 音频、鼠标、键盘与交互控制 | 3 | core | 89 | [doc](../../deep-generated/shaders/wsl3WB-Hexagone.md) |
| 418 | Starleidoscope / 音乐驱动的星空万花筒 | 音频、鼠标、键盘与交互控制 | 3 | core | 89 | [doc](../../deep-generated/shaders/ftt3R7-Starleidoscope.md) |
| 501 | I/O / 音频响应的抽象 I/O 可视化 | 音频、鼠标、键盘与交互控制 | 2 | core | 88 | [doc](../../deep-generated/shaders/XsfGDS-I_O.md) |
| 569 | Waves Remix / 音频响应版发光波形 shader | 音频、鼠标、键盘与交互控制 | 2 | core | 88 | [doc](../../deep-generated/shaders/4ljGD1-Waves_Remix.md) |
| 884 | Gameboy / 复古 Game Boy 屏幕风格的音频可视化 shader | 音频、鼠标、键盘与交互控制 | 2 | case-study | 88 | [doc](../../deep-generated/shaders/XdlGzr-Gameboy_.md) |
| 993 | Fractal Audio 01 / 麦克风驱动的三次 Julia 分形 | 音频、鼠标、键盘与交互控制 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/llB3W1-Fractal_Audio_01.md) |
| 30 | The Universe Within / 音乐响应的抽象网络飞行 shader | 音频、鼠标、键盘与交互控制 | 3 | core | 86 | [doc](../../deep-generated/shaders/lscczl-The_Universe_Within.md) |
| 123 | oilArt / 把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成... | 音频、鼠标、键盘与交互控制 | 5 | advanced | 86 | [doc](../../deep-generated/shaders/lsKGDW-oilArt.md) |
| 973 | Audio Eclipse / 最小化的音频日食可视化 | 音频、鼠标、键盘与交互控制 | 1 | case-study | 84 | [doc](../../deep-generated/shaders/MdsXWM-Audio_Eclipse.md) |

## 5.4 纹理、Cubemap、视频与外部媒体

理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。

### 要掌握的概念

- texture sampling
- mipmap
- cubemap
- video input
- webcam
- volume texture

### 练习目标

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、Image pass 如何显示。状态系统不要只看最终画面，要看初始化、更新、衰减和交互输入。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 226 | Texture - Better Filtering / 单次纹理采样的改进滤波演示 | 2 | tutorial | 一个单次纹理采样的改进滤波演示。它在采样前重映射 texel 内部的小数坐标，让普通双线性采样获得更平滑的过渡，并用左右分屏展示与默认纹理过滤的差异。 | [doc](../../deep-generated/shaders/XsfGDn-Texture_-_Better_Filtering.md) |
| 502 | Texture Repetition V / iq 的纹理去重复示例 | 2 | tutorial | 一个 iq 的纹理去重复示例。它用低频随机纹理选择两个主纹理 offset，并在两者之间平滑混合，同时保留显式梯度以维持 mipmap。 | [doc](../../deep-generated/shaders/Xtl3zf-Texture_Repetition_V.md) |
| 989 | Texture Repetition I / 用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数 | 2 | tutorial | 一个用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数。它对当前 UV 附近 3x3 cell 生成随机点和随机纹理偏移，按距离权重混合多次 textureGrad 采样，并通过对比度保持归一化减少平均采样带来的发灰问题。它不生成新纹理，而是把一张小纹理重组为更难看出周期的无限表面。 在学习地图里，它是“纹理采样本身也可以程序化”的案例。很多… | [doc](../../deep-generated/shaders/4tsGzf-Texture_Repetition_I.md) |
| 578 | Fractal Texturing / 多尺度纹理采样教学 shader | 3 | tutorial | 一个多尺度纹理采样教学 shader。它根据像素深度在三个指数尺度上采样同一纹理，并用 LOD 小数部分平滑混合，从而让自然纹理在远近尺度上保持相对一致的细节密度。 | [doc](../../deep-generated/shaders/mds3R4-Fractal_Texturing.md) |
| 363 | Filtering procedurals / 程序纹理抗锯齿教学 shader | 4 | reference | 一个程序纹理抗锯齿教学 shader。它用 ray differentials 估计每个像素在命中表面的纹理覆盖范围，并只对程序纹理做自适应 supersampling，而不是对整个渲染和光照做高倍采样，从而以更低成本降低远处纹理闪烁。 | [doc](../../deep-generated/shaders/MdjGR1-Filtering_procedurals.md) |
| 488 | Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景 | 5 | reference | 一个预计算 cubemap 距离场驱动的非对称六边形地景。它先把 offset hex cell 的 2D 距离和高度烘到 cubemap，再在 Image pass 中挤出成可 raymarch 的块状城市/地形，并沿路径让相机穿行。 | [doc](../../deep-generated/shaders/tdtyDs-Asymmetric_Hexagon_Landscape.md) |
| 528 | Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo | 4 | reference | 一个 2D 各向异性 Gaussian splat 图像重构 demo。它把人脸拟合成 500 个椭圆 gaussian，并用紧凑 bit packing 保存中心、半径、角度和颜色。 | [doc](../../deep-generated/shaders/dtSfDD-Gaussian_Splatting_3.md) |
| 296 | Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | 5 | advanced | 一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh 模式切换。 | [doc](../../deep-generated/shaders/WljSWz-Copper_Flesh.md) |
| 604 | Fidget Cube / 环境光驱动的 SDF 折叠玩具 | 5 | reference | 一个环境光驱动的 SDF 折叠玩具。它用 8 个局部 cube transform 表达 fidget cube 的展开动画，用 cubemap pass 预计算柔和光照，再用局部 box mapping 给每个小块着色。 | [doc](../../deep-generated/shaders/M3sXDS-Fidget_Cube.md) |
| 988 | Raymarched Surface Displacement / raymarched 纹理位移表面示例 | 3 | tutorial | 一个 raymarched 纹理位移表面示例。它把 box/sphere 等基础距离函数和 triplanar 纹理采样结合起来，用纹理红色通道给距离值增加小幅高度偏移；raymarch 命中、有限差分法线、环境遮蔽和软阴影都会受到这个扰动影响。最终简单几何呈现出粗糙、刻蚀、带细节的材质表面。 在学习地图里，它是“从光滑 SDF 到材质化 SDF”的基础案… | [doc](../../deep-generated/shaders/4dj3Dw-Raymarched_Surface_Displacement.md) |
| 563 | Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader | 4 | core | 一个把视频亮度转成 3D 挤出像素柱的 raymarch shader。它按网格采样输入视频，将亮度量化为高度，并在高对比区域自动细分小块，再用法线、阴影、AO 和 sparkle 做浮雕式视频画面。 | [doc](../../deep-generated/shaders/tsdXDB-Extruded_Video_Image.md) |
| 504 | Load Custom Textures / 自定义纹理加载示例和地球渲染 demo | 3 | tutorial | 一个自定义纹理加载示例和地球渲染 demo。它展示了如何在 Shadertoy 里手动挂载外部 Earth、cloud、night-light 贴图，并用球面 UV、云阴影、夜光、海面高光和大气边缘散射组合出地球。 | [doc](../../deep-generated/shaders/lsGGDd-Load_Custom_Textures.md) |
| 592 | Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | 3 | case-study | 一个用 128 个 Gabor 基函数重建人像的 shader。视觉不是实时识别或采样照片，而是把离线拟合出的参数常量塞进 GLSL，在片元阶段求和生成灰度图。 | [doc](../../deep-generated/shaders/4ljSRR-Gabor_2.md) |
| 374 | Reprojection II / cubemap 重投影实验 | 4 | core | 一个 cubemap 重投影实验。它用解析几何搭出室内庭院的柱子、楼层和地面，再把 cubemap 投射回这些表面，并用模糊环境图做反射，让一张环境图获得近似 3D 视差。 | [doc](../../deep-generated/shaders/Msf3z4-Reprojection_II.md) |
| 186 | [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 5 | advanced | 一个把动作捕捉数据压缩并渲染成纸上人体的多 pass shader。它用 Fourier 系数重建骨骼动画，再用 SDF capsule 和球体生成身体，放入桌面、纸张和铅笔组成的 PBR 场景中，形成“人体文档”的概念画面。 | [doc](../../deep-generated/shaders/XtcyW4-_SH18_Human_Document.md) |
| 274 | Reprojection / 2D 图像到 3D proxy 场景的重投影 demo | 3 | core | 一个 2D 图像到 3D proxy 场景的重投影 demo。它用 raymarch 命中简单建筑/路面距离场，再根据命中点和对象参数从原始街景纹理取样，让平面照片呈现出可转视角的三维断裂和投影关系。 | [doc](../../deep-generated/shaders/XdlGzH-Reprojection.md) |
| 214 | Tissue / 把二维纹理堆叠成组织隧道的 shader | 3 | core | 一个把二维纹理堆叠成组织隧道的 shader。它将屏幕坐标卷成圆柱，再沿深度扫描 128 层纹理高度场，结合时间/空间采样、纹理差分光照和粉色调色，形成穿行在柔软 tissue 管道中的画面。 | [doc](../../deep-generated/shaders/XdBSzd-Tissue.md) |
| 376 | Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader | 2 | case-study | 一个 2D 纹理扭曲/柱阵旋涡 shader。它把屏幕分成可抗锯齿的柱状 segment，对纹理坐标施加旋转和运动模糊，生成复古 demo 风格的 Twisted Columns 效果。 | [doc](../../deep-generated/shaders/Xl2GRc-Twisted_Columns.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 226 | Texture - Better Filtering / 单次纹理采样的改进滤波演示 | 纹理、Cubemap、视频与外部媒体 | 2 | tutorial | 94 | [doc](../../deep-generated/shaders/XsfGDn-Texture_-_Better_Filtering.md) |
| 502 | Texture Repetition V / iq 的纹理去重复示例 | 纹理、Cubemap、视频与外部媒体 | 2 | tutorial | 94 | [doc](../../deep-generated/shaders/Xtl3zf-Texture_Repetition_V.md) |
| 989 | Texture Repetition I / 用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数 | 纹理、Cubemap、视频与外部媒体 | 2 | tutorial | 94 | [doc](../../deep-generated/shaders/4tsGzf-Texture_Repetition_I.md) |
| 578 | Fractal Texturing / 多尺度纹理采样教学 shader | 纹理、Cubemap、视频与外部媒体 | 3 | tutorial | 94 | [doc](../../deep-generated/shaders/mds3R4-Fractal_Texturing.md) |
| 363 | Filtering procedurals / 程序纹理抗锯齿教学 shader | 纹理、Cubemap、视频与外部媒体 | 4 | reference | 93 | [doc](../../deep-generated/shaders/MdjGR1-Filtering_procedurals.md) |
| 488 | Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景 | 纹理、Cubemap、视频与外部媒体 | 5 | reference | 93 | [doc](../../deep-generated/shaders/tdtyDs-Asymmetric_Hexagon_Landscape.md) |
| 528 | Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo | 纹理、Cubemap、视频与外部媒体 | 4 | reference | 92 | [doc](../../deep-generated/shaders/dtSfDD-Gaussian_Splatting_3.md) |
| 296 | Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | 纹理、Cubemap、视频与外部媒体 | 5 | advanced | 92 | [doc](../../deep-generated/shaders/WljSWz-Copper_Flesh.md) |
| 604 | Fidget Cube / 环境光驱动的 SDF 折叠玩具 | 纹理、Cubemap、视频与外部媒体 | 5 | reference | 92 | [doc](../../deep-generated/shaders/M3sXDS-Fidget_Cube.md) |
| 988 | Raymarched Surface Displacement / raymarched 纹理位移表面示例 | 纹理、Cubemap、视频与外部媒体 | 3 | tutorial | 91 | [doc](../../deep-generated/shaders/4dj3Dw-Raymarched_Surface_Displacement.md) |
| 563 | Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader | 纹理、Cubemap、视频与外部媒体 | 4 | core | 91 | [doc](../../deep-generated/shaders/tsdXDB-Extruded_Video_Image.md) |
| 504 | Load Custom Textures / 自定义纹理加载示例和地球渲染 demo | 纹理、Cubemap、视频与外部媒体 | 3 | tutorial | 90 | [doc](../../deep-generated/shaders/lsGGDd-Load_Custom_Textures.md) |
| 592 | Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | 纹理、Cubemap、视频与外部媒体 | 3 | case-study | 90 | [doc](../../deep-generated/shaders/4ljSRR-Gabor_2.md) |
| 374 | Reprojection II / cubemap 重投影实验 | 纹理、Cubemap、视频与外部媒体 | 4 | core | 90 | [doc](../../deep-generated/shaders/Msf3z4-Reprojection_II.md) |
| 186 | [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 纹理、Cubemap、视频与外部媒体 | 5 | advanced | 90 | [doc](../../deep-generated/shaders/XtcyW4-_SH18_Human_Document.md) |
| 274 | Reprojection / 2D 图像到 3D proxy 场景的重投影 demo | 纹理、Cubemap、视频与外部媒体 | 3 | core | 89 | [doc](../../deep-generated/shaders/XdlGzH-Reprojection.md) |
| 214 | Tissue / 把二维纹理堆叠成组织隧道的 shader | 纹理、Cubemap、视频与外部媒体 | 3 | core | 87 | [doc](../../deep-generated/shaders/XdBSzd-Tissue.md) |
| 376 | Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader | 纹理、Cubemap、视频与外部媒体 | 2 | case-study | 85 | [doc](../../deep-generated/shaders/Xl2GRc-Twisted_Columns.md) |

## 5.5 Shader 内应用、小游戏、GUI 与文字系统

学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

### 要掌握的概念

- SDF UI
- font rendering
- sprite decoding
- state machine
- mini game
- presentation shader

### 练习目标

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、Image pass 如何显示。状态系统不要只看最终画面，要看初始化、更新、衰减和交互输入。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 954 | BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | 5 | capstone | 一个在 Shadertoy 里实现完整 Battleship 玩法的交互 shader。Buffer A 把船只、棋盘、按钮、回合状态和最近射击编码为纹理状态，Image pass 读取这些状态并渲染 3D 舰船、海面、战争迷雾、火箭、爆炸、坐标和按钮 UI，是学习“shader 里做小游戏状态机”的代表条目。 | [doc](../../deep-generated/shaders/7dscD2-BattleShips.md) |
| 556 | [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid... | 5 | capstone | 这是一个把 Doom 式 2.5D 关卡、sector/sidedef 地图、实体系统、武器、敌人、门、HUD、地图和输入控制塞进 Shadertoy 的旗舰级游戏 shader。它的核心不是 SDF 场景，而是 Doom 风格的非 SDF sector trace：用墙段和 sector 拓扑决定玩家看到什么，再把实体、程序纹理、viewmodel 和 … | [doc](../../deep-generated/shaders/lldGDr-_SH16C_Doom.md) |
| 891 | [SH18] Humanimation / [SH18] Humanimation 是一个用硬编码动作采样... | 5 | reference | [SH18] Humanimation 是一个用硬编码动作采样点驱动的 SDF 人形舞蹈 shader。它通过 Buffer A 解码 mocap pin 位置，Buffer B 用胶囊和球体拼出可读角色，再由 Image pass 添加 bloom、glow 和径向模糊。适合作为“无模型资源角色动画”“姿态 buffer”“SDF 胶囊骨架”的学习样本。 | [doc](../../deep-generated/shaders/ltdcW7-_SH18_Humanimation_.md) |
| 985 | SDF Texture Font / 高价值的 SDF 字体参考 | 3 | tutorial | 一个高价值的 SDF 字体参考。它不是只把字体贴到平面上，而是把字体 atlas 的 alpha distance field 用作三维距离函数，再把 G/B 梯度当成边缘法线修正。适合作为“字体贴图如何进入 raymarch 几何”的学习样例。 | [doc](../../deep-generated/shaders/llcXRl-SDF_Texture_Font.md) |
| 359 | Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | 5 | reference | 一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pass 合成背景、图片窗口和控件界面。 | [doc](../../deep-generated/shaders/Xs2cR1-Super_Shader_GUI_98.md) |
| 776 | Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo... | 5 | reference | 一个在 Shadertoy buffer 中实现的简化 Commodore 64 BASIC。Buffer A 同时保存字符屏幕、光标、程序行、解析状态和键盘输入；Image pass 用内置 8x8 字模和 C64 调色板渲染蓝底终端。 | [doc](../../deep-generated/shaders/Xs3XW4-Commodore_64.md) |
| 952 | Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器 | 5 | reference | Shadertoy 内的吊人游戏与手写字母识别器。它用 Buffer A 维护游戏状态和鼠标绘制输入，用 Buffer B/C/D 将 28x28 画布送入硬编码卷积网络、池化、全连接和 softmax，再由 Image pass 同时绘制游戏 UI、输入画布、预测结果和特征图可视化。适合学习 shader 内状态机、纹理化张量布局、GPU 上的最小神经网… | [doc](../../deep-generated/shaders/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| 168 | [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec... | 5 | capstone | 一个在 Shadertoy 多 pass 中运行的微型 Minecraft-like 体素引擎。Buffer A 保存玩家输入、物理和选择状态，Buffer B 在二维反馈纹理里生成和维护三维 voxel 世界与光照，Buffer C 生成方块纹理图集，Buffer D 用 DDA raycasting 渲染方块世界，Image pass 叠加物品栏 GU… | [doc](../../deep-generated/shaders/MtcGDH-_SH16C_Voxel_Game.md) |
| 213 | Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo | 5 | capstone | 一个完整的 shader 车辆物理/拉力驾驶 demo。它用缓冲纹理保存刚体和轮胎状态，实时积分悬挂、碰撞、驱动和打滑，再用 raymarch 渲染地形、车辆、轮胎痕迹和后期，支持键盘驾驶与相机控制。 | [doc](../../deep-generated/shaders/XdcGWS-Shader_Rally.md) |
| 255 | [SH17B] Pixel Shader Dungeon / 这是一个完整的 shader 回合制地牢游戏 | 5 | capstone | 这是一个完整的 shader 回合制地牢游戏。它把游戏状态编码进反馈 buffer 的少量 texel，用 Buffer A 更新规则和敌人回合，用 Buffer B 保存可变化地图，用 Buffer C/D 绘制背景和前景 sprite，最后在 Image pass 合成 fog-of-war、血条、经验、钥匙和日志。它的亮点不是某一个渲染公式，而是把“… | [doc](../../deep-generated/shaders/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| 326 | Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles... | 5 | capstone | 一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数、色差、桶形畸变和音乐氛围。 | [doc](../../deep-generated/shaders/wtS3W3-Sunset_Drive_Unlimited.md) |
| 378 | Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | 5 | capstone | 一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。 | [doc](../../deep-generated/shaders/3lKyDR-Marble_Marcher_SE.md) |
| 398 | [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy... | 5 | capstone | 这是一个把 Contra 横版动作游戏压进 Shadertoy 的多 pass 作品。它用 Buffer A 的固定像素保存玩家、敌人、子弹、Boss、桥和关卡状态，用 keyboard 驱动移动、跳跃、趴下、潜水和射击，用三个渲染 buffer 分层绘制背景、角色、特效和 UI，最后在 Image pass 加 CRT 后期。学习价值主要在“如何在没有脚… | [doc](../../deep-generated/shaders/XltGDr-_SH16C_Contra.md) |
| 510 | Candy Crush / 把完整 Candy Crush 式消除游戏塞进 Shadert... | 5 | capstone | 一个把完整 Candy Crush 式消除游戏塞进 Shadertoy 多 pass 的案例。它用 Buffer A 当游戏内存和状态机，Buffer B 并行检测横纵匹配，Buffer C 聚合全局匹配结果，Image pass 绘制糖果、棋盘、背景和 UI。适合学习 Shadertoy 中如何用反馈 buffer 做交互游戏、棋盘逻辑和小型状态机。 | [doc](../../deep-generated/shaders/XdtSDH-Candy_Crush.md) |
| 137 | Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma... | 5 | capstone | 一个在 Shadertoy 多 pass 中实现的完整 Pacman 小游戏。Buffer A 把地图、角色、幽灵、得分和生命都编码在纹理像素状态里并逐帧更新；Buffer B 用 SDF 绘制迷宫和角色；Image pass 对游戏画面做 CRT 扫描线和荧幕滤镜。 | [doc](../../deep-generated/shaders/Ms3XWN-Pacman_Game.md) |
| 142 | Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例 | 5 | capstone | 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例。它把“输入与玩家状态”“近处体素缓存”“远处表面缓存”“体素 raycast 渲染”“游戏 UI”拆成多个 pass，用 RGBA 纹理保存世界和运行状态。它的教学价值不只是某个漂亮效果，而是展示复杂实时系统如何在 fragment shader 的限制下组织数据、拆分阶段、持久化状态并保持可交… | [doc](../../deep-generated/shaders/wsByWV-Voxel_game_Evolution.md) |
| 447 | Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade... | 5 | capstone | 这是一个把 Crossy Road 类型玩法改写成 Shadertoy 多 pass 游戏的作品。它用少量 buffer texel 保存玩家、分数、随机种子和状态机，用程序化 lane 生成雪地、冰路、水道、树、浮冰和移动危险物，用 tile-aware SDF raymarch 渲染等距低多边形世界，再由 Image pass 叠加标题和游戏 UI。学… | [doc](../../deep-generated/shaders/4dKXDG-Crossy_Penguin_MIGJRV_.md) |
| 630 | 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库 | 5 | reference | Cairo 风格 GLSL 2D 矢量绘图库。它在 fragment shader 中维护绘图上下文、路径距离场、渐变/纹理 source、抗锯齿 stroke/fill、变换栈和查询接口，用一个 demo 展示图表、文字、圆角矩形、曲线和发光形状。 | [doc](../../deep-generated/shaders/lslXW8-2D_Vector_Graphics_Library.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 954 | BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 98 | [doc](../../deep-generated/shaders/7dscD2-BattleShips.md) |
| 556 | [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 97 | [doc](../../deep-generated/shaders/lldGDr-_SH16C_Doom.md) |
| 891 | [SH18] Humanimation / [SH18] Humanimation 是一个用硬编码动作采样... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 97 | [doc](../../deep-generated/shaders/ltdcW7-_SH18_Humanimation_.md) |
| 985 | SDF Texture Font / 高价值的 SDF 字体参考 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | tutorial | 96 | [doc](../../deep-generated/shaders/llcXRl-SDF_Texture_Font.md) |
| 359 | Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 96 | [doc](../../deep-generated/shaders/Xs2cR1-Super_Shader_GUI_98.md) |
| 776 | Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 96 | [doc](../../deep-generated/shaders/Xs3XW4-Commodore_64.md) |
| 952 | Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 96 | [doc](../../deep-generated/shaders/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| 168 | [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../../deep-generated/shaders/MtcGDH-_SH16C_Voxel_Game.md) |
| 213 | Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../../deep-generated/shaders/XdcGWS-Shader_Rally.md) |
| 255 | [SH17B] Pixel Shader Dungeon / 这是一个完整的 shader 回合制地牢游戏 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../../deep-generated/shaders/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| 326 | Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../../deep-generated/shaders/wtS3W3-Sunset_Drive_Unlimited.md) |
| 378 | Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../../deep-generated/shaders/3lKyDR-Marble_Marcher_SE.md) |
| 398 | [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../../deep-generated/shaders/XltGDr-_SH16C_Contra.md) |
| 510 | Candy Crush / 把完整 Candy Crush 式消除游戏塞进 Shadert... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../../deep-generated/shaders/XdtSDH-Candy_Crush.md) |
| 137 | Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/Ms3XWN-Pacman_Game.md) |
| 142 | Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/wsByWV-Voxel_game_Evolution.md) |
| 447 | Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/4dKXDG-Crossy_Penguin_MIGJRV_.md) |
| 630 | 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 94 | [doc](../../deep-generated/shaders/lslXW8-2D_Vector_Graphics_Library.md) |
| 643 | GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/3dlSzs-GLSL_Auto_Tetris.md) |
| 723 | Procedural Swords / 完整的像素剑生成管线 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 94 | [doc](../../deep-generated/shaders/slBXWc-Procedural_Swords.md) |
| 761 | Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 94 | [doc](../../deep-generated/shaders/tslfWs-Rubik_s_Ball.md) |
| 456 | Fractal Explorer DOF / 交互式分形浏览器 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 93 | [doc](../../deep-generated/shaders/MdyGRW-Fractal_Explorer_DOF.md) |
| 838 | Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | Shader 内应用、小游戏、GUI 与文字系统 | 1 | tutorial | 92 | [doc](../../deep-generated/shaders/lsXGzf-Input_-_Keyboard.md) |
| 116 | iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | reference | 92 | [doc](../../deep-generated/shaders/llySRh-iResolution_iMouse_iDate_etc.md) |
| 705 | GRIS Pause Menu / 键盘驱动的极简暂停菜单 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/3dl3RH-GRIS_Pause_Menu.md) |
| 765 | 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/Mt2GWD-96-bit_8x12_Font.md) |
| 968 | Basic Color Picker / Shadertoy 内可复用 HSV 取色器 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/4cjBDc-Basic_Color_Picker.md) |
| 229 | UI Test 5 / 科幻 HUD 组件实验 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 92 | [doc](../../deep-generated/shaders/Dsf3WH-UI_Test_5.md) |
| 772 | UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 92 | [doc](../../deep-generated/shaders/7t3fzs-UI_Test_4.md) |
| 183 | Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 92 | [doc](../../deep-generated/shaders/msVXWD-Handwritten_Digit_Recognizer_CNN.md) |
| 201 | Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 92 | [doc](../../deep-generated/shaders/XlcSDr-Clickable_Starfield.md) |
| 998 | Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架 | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 91 | [doc](../../deep-generated/shaders/dsGXDt-Easy_Text_in_Shaders.md) |
| 840 | Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 91 | [doc](../../deep-generated/shaders/lsXSDn-Matrix_Rain_Shader.md) |
| 187 | vt220 coding at night edition / 复古 VT220 夜间编码 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 91 | [doc](../../deep-generated/shaders/XdtfzX-vt220_coding_at_night_edition.md) |
| 466 | Futuristic 3D circle / 多 pass 未来 HUD 圆环效果 | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 91 | [doc](../../deep-generated/shaders/WsG3D3-Futuristic_3D_circle.md) |
| 600 | Inside the Matrix / 真正 3D 的 Matrix 数字雨 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 91 | [doc](../../deep-generated/shaders/4t3BWl-Inside_the_Matrix.md) |
| 125 | Wythoff explorer / Wythoff 构造交互探索器 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 91 | [doc](../../deep-generated/shaders/Md3yRB-Wythoff_explorer.md) |
| 994 | Sprite Sheet" Text Rendering / 面向大块文本的编码式 SDF 字体渲染 shader | Shader 内应用、小游戏、GUI 与文字系统 | 1 | tutorial | 90 | [doc](../../deep-generated/shaders/XtfyRS-_Sprite_Sheet_Text_Rendering.md) |
| 597 | Ascii Art / 经典 bitmap-to-ASCII shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 90 | [doc](../../deep-generated/shaders/lssGDj-Ascii_Art.md) |
| 986 | Numbers / 无贴图数字打印和调试图表 shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 90 | [doc](../../deep-generated/shaders/4sf3RN-Numbers.md) |
| 890 | Shadertext proportional spacing / 无纹理比例间距 SDF 字体 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | reference | 90 | [doc](../../deep-generated/shaders/4s3XDn-Shadertext_proportional_spacing.md) |
| 291 | glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh... | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 90 | [doc](../../deep-generated/shaders/XsVcDy-glyphspinner.md) |
| 523 | TextCandy / 文字特效 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 90 | [doc](../../deep-generated/shaders/4sfGRH-TextCandy.md) |
| 819 | Input - Mouse / 最小 Shadertoy 鼠标输入语义教程 | Shader 内应用、小游戏、GUI 与文字系统 | 1 | tutorial | 89 | [doc](../../deep-generated/shaders/Mss3zH-Input_-_Mouse.md) |
| 886 | Pangram / 无纹理的程序线段字体 shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 89 | [doc](../../deep-generated/shaders/XdXGRB-Pangram.md) |
| 650 | Relentless / 科幻高速 UI/场景 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 89 | [doc](../../deep-generated/shaders/lss3WS-Relentless.md) |
| 154 | Interactive thinks / 带内置滑杆的交互式体积噪声 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 89 | [doc](../../deep-generated/shaders/Xt3SR4-Interactive_thinks.md) |
| 817 | Input - Time / 用 ShaderToy iDate.w 绘制真实模拟钟表的输入教程 | Shader 内应用、小游戏、GUI 与文字系统 | 1 | tutorial | 88 | [doc](../../deep-generated/shaders/lsXGz8-Input_-_Time.md) |
| 118 | Oblivion radar / 纯 2D 科幻雷达界面 | Shader 内应用、小游戏、GUI 与文字系统 | 2 | core | 88 | [doc](../../deep-generated/shaders/4s2SRt-Oblivion_radar.md) |
| 166 | UI noise halo / UI 风格的噪声发光环 | Shader 内应用、小游戏、GUI 与文字系统 | 2 | core | 88 | [doc](../../deep-generated/shaders/3tBGRm-UI_noise_halo.md) |
| 335 | quadtree 3 / 极短的 quadtree 可视化 shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 88 | [doc](../../deep-generated/shaders/lljSDy-quadtree_3.md) |
| 809 | runes / 程序符文生成 shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | case-study | 88 | [doc](../../deep-generated/shaders/MsXSRn-runes.md) |
| 295 | synthetic aperture / 合成孔径/相控阵干涉可视化 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | reference | 88 | [doc](../../deep-generated/shaders/ldlSzX-synthetic_aperture.md) |
| 520 | A quine / 在黑底左上角显示一大块细小灰白文字 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/llcyD2-A_quine.md) |
| 666 | The Typist / 紧凑的字符散景 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/sd3czM-The_Typist.md) |
| 71 | Bricks Game / 完整的 Shadertoy 打砖块游戏 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 88 | [doc](../../deep-generated/shaders/MddGzf-Bricks_Game.md) |
| 948 | font morph / SDF 字体 morph 小品 | Shader 内应用、小游戏、GUI 与文字系统 | 1 | case-study | 85 | [doc](../../deep-generated/shaders/ltcXzs-font_morph.md) |
| 903 | Digital Rain / 最小 Matrix 数字雨 shader | Shader 内应用、小游戏、GUI 与文字系统 | 1 | case-study | 84 | [doc](../../deep-generated/shaders/ldccW4-Digital_Rain.md) |
| 955 | Decodering / 透视字体图集数据墙 shader | Shader 内应用、小游戏、GUI 与文字系统 | 1 | case-study | 84 | [doc](../../deep-generated/shaders/cdKBWG-Decodering.md) |
