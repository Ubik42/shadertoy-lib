# 2.2 Value、Gradient、Perlin 与 Simplex Noise

[返回教学手册目录](../说明.md)

所属阶段：02 随机信号与程序纹理

理解格点随机值、插值核、梯度点积和连续噪声重建。

## 学习定位

### 要掌握的概念

- Value、Gradient、Perlin 与 Simplex Noise
- 理解格点随机值、插值核、梯度点积和连续噪声重建。

### 练习目标

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

### 噪声到视觉语义的分层读法

噪声本身不是目标。真正要学的是噪声经过哪些变换后变成可识别对象：

| 变换 | 代表案例 | 学习重点 |
|---|---|---|
| 随机工具 | #22 Hash without Sine、#210 Hash Functions for GPU Rendering | hash 质量、位分布、跨平台稳定性和随机种子设计。 |
| 连续噪声 | #311 1D, 2D & 3D Value Noise、#283 Noise - value - 3D、#431 Noise Lab (3D) | value/perlin/simplex、插值、fBM、ridged 和三维采样。 |
| 域扭曲 | #41 Warping - procedural 2、#117 Warping - procedural 1 | 低频噪声扭曲高频噪声，形成大理石、烟雾、颜料和流体褶皱。 |
| Voronoi/细胞 | #126 Voronoise、#491 Voronoi - basic、#77 Voronoi - distances | feature point、距离权重、细胞边界和连续泛化。 |
| 噪声转图形 | #974 Noise Holes | cutoff 选择岛屿，`floor` 量化深度，HSV 按层配色，偏移采样做纸层阴影。 |
| 无状态粒子 | #987 Just snow | 层编号 + 格子 hash + 时间即时重建雪片，不保存粒子状态。 |

### 43 个条目的人工子路线

噪声章节按“信号生成 -> 连续插值 -> 多尺度 -> 坐标扭曲 -> 语义映射”来学，避免把所有 noise 作品混成一类：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| Hash/RNG 质量与诊断 | #22 Hash without Sine、#210 Hash Functions for GPU Rendering | #324 noise distributions、#802 A faster triangle noise | 主体是随机函数、seed、低位质量、分布和跨平台稳定性。 |
| Value/Gradient/Simplex 基础噪声 | #311 1D, 2D & 3D Value Noise、#613 Noise - value - 2D | #283 Noise - value - 3D、#637 Noise - gradient - 2D、#652 3d simplex noise、#885 Noise - simplex - 2D、#431 Noise Lab | 重点是 lattice、floor/fract、插值、梯度点乘、skew simplex 和维度扩展。 |
| fBM、ridged 与材质语义 | #431 Noise Lab、#25 2D Clouds | #974 Noise Holes、#634 Rorschach test、#927 Beautypi、#826 Noise 3D Fly Through | 同一噪声经过 octave、abs/ridge、阈值、量化、调色后变成云、纸层、虹膜或隐式几何。 |
| Domain warp 与嵌套 fBM | #117 Warping - procedural 1、#41 Warping - procedural 2 | #94 Base warp fBM、#403 Warping - procedural 4、#279 Noise animation - Lava、#68 Noise animation - Electric、#286 Noise animation - Flow | 核心是用低频噪声改下一次采样坐标，而不是直接把噪声加到颜色。 |
| Voronoi/Worley 基础与边界距离 | #491 Voronoi - basic、#77 Voronoi - distances | #126 Voronoise、#906 Voronoi - smooth、#808 Voronoi - metrics、#535 Rounded Voronoi Borders | 重点是 feature point、F1/F2、cell id、边界距离、metric 和 smooth-min。 |
| Cellular/tiling/crack 材质 | #671 3D Cellular Tiling、#412 Vorocracks marble | #448 Spherical voronoi、#106 Digital Brain、#681 Blocks、#734 Soap bubbles 2D | Voronoi 输出被进一步转成裂纹、泡泡、cellular surface、wireframe 或材质通道。 |
| 噪声导数、curl 与反馈流线 | #791 Visualizing Curl Noise、#741 Noise Flow Lines | #653 Swirly Thing、#235 Dynamism、#861 Gradient Flow | 对噪声求梯度/curl 或写入反馈状态，看起来像流体但学习入口是向量场。 |
| Tileable 3D 噪声和体积资产 | #453 Tileable Perlin-Worley 3D、#826 Noise 3D Fly Through | #671 3D Cellular Tiling、#431 Noise Lab | 噪声是给体积云、烟、3D 材质或 atlas 使用的中间资产，不是最终画面。 |
| 噪声转图形设计语义 | #974 Noise Holes、#634 Rorschach test | #861 Gradient Flow、#927 Beautypi、#25 2D Clouds、#474 Fractal Tiling | 重点是 cutoff、mirror、polar、量化、mask、层级颜色和阴影如何把噪声变成可识别图案。 |
| 噪声辅助 SDF/空间结构边界 | #441 Quasi Infinite Zoom Voronoi、#826 Noise 3D Fly Through | #671 3D Cellular Tiling、#808 Voronoi - metrics | 噪声/细胞场只是几何、隧道、体积或折叠空间的辅助信号，主分类要看最终学习问题。 |

边界判断：hash 不是连续噪声；domain warp 必须改变采样坐标；Voronoi cell 边界不是最近点距离；curl noise/feedback 不等于真实流体；tileable 3D noise 是资产层，完整云还需要体积积分和光照。

#974 Noise Holes 是本章很好的“噪声后处理链”样本：simplex noise 只是原料，真正的视觉来自阈值、重映射、层级量化、配色和偏移阴影。#987 Just snow 则展示 hash 如何替代粒子状态。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #70 1D, 2D & 3D Value Noise / value noise 教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 value noise 教学 shader。它实现 1D、2D、3D 三个版本的整数格 value noise 和 fbm，并在同一画面里分别展示曲线、平面纹理和三维球体/地面材质效果。 | [doc](../../../01-深读源文档/逐篇分析/4dS3Wd-_1D_2D_3D_Value_Noise.md) |
| #126 Noise Lab (3D) / 3D noise lab 教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 3D noise lab 教学 shader。它在同一场景中实现 value/perlin/simplex noise，并展示普通累加、绝对值累加、sin 变体等组合如何生成云、火、大理石和球体纹理。 | [doc](../../../01-深读源文档/逐篇分析/4sc3z2-Noise_Lab_3D_.md) |
| #138 Noise - value - 3D / MIT 许可的 3D value noise 教程 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平面上对比单层 3D value … | [doc](../../../01-深读源文档/逐篇分析/4sfGzS-Noise_-_value_-_3D.md) |
| #379 Noise - value - 2D / 这是一个 2D value noise 教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | 这是一个 2D value noise 教学 shader：左边展示单层 value noise 的块状插值结果，右边展示相同噪声函数经过 4 层 fBM 后的自然纹理效果。代码短、依赖少，特别适合学习程序噪声从格点 hash 到平滑插值… | [doc](../../../01-深读源文档/逐篇分析/lsf3WH-Noise_-_value_-_2D.md) |
| #864 Noise - gradient - 2D / gradient noise 教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | Noise - gradient - 2D 是一个 gradient noise 教学 shader。它用格点随机梯度向量和局部位移点积生成连续噪声，并展示单层 noise 与 4 octave fBM 的差异。适合和 lsf3WH 的 … | [doc](../../../01-深读源文档/逐篇分析/XdXGW8-Noise_-_gradient_-_2D.md) |
| #952 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit_noise_reference） | MIT 许可的 3D simplex noise 教学 shader。它完整实现 random3、skew/unskew、四面体 surflet 权重和 4 octave fractal simplex，对比展示基础 simplex 与旋… | [doc](../../../01-深读源文档/逐篇分析/XsX3zB-3d_simplex_noise.md) |
| #567 Noise - simplex - 2D / 二维 simplex noise 与四层分形噪声教学案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_simplex_noise_2d） | 二维 simplex noise 与四层分形噪声教学案例。它用极短 GLSL 展示 simplex lattice 的 skew/unskew、三角形顶点梯度插值和 h^4 权重衰减，并用左右分屏比较单层高频噪声与四 octave fBM… | [doc](../../../01-深读源文档/逐篇分析/Msf3WH-Noise_-_simplex_-_2D.md) |
| #419 Noise Flow Lines / 二维噪声流线实时近似方案 | 已深读，已有二次复查记录（reviewed_visual_and_code_noise_flow_lines_feedback） | 一个二维噪声流线实时近似方案。它没有真正维护粒子数组，而是用网格 cell 局部重建短线段，并把昂贵的流场角度噪声预先写入 buffer，从而在片元 shader 中画出类似风场纤维的效果。 | [doc](../../../01-深读源文档/逐篇分析/lsyfDV-Noise_Flow_Lines.md) |

### 横向比较顺序

- Hash、噪声与多频程序信号：13 个。先读 #567 Noise - simplex - 2D / 二维 simplex noise 与四层分形噪声教学案例、#864 Noise - gradient - 2D / gradient noise 教学 shader、#748 Gradient Flow / 纯 2D mesh gradient / wave warp...，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 屏幕空间过滤与后处理：1 个。先读 #331 Distorted TV / 电视故障后处理 shader，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。
- 2D SDF、曲线与覆盖率：1 个。先读 #798 Triangle Grid Contouring / 三角网格等值线绘制实验，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- SDF 表面查询与光线步进：1 个。先读 #31 Hologram Boxes / 全息沙盘式 raymarch 场景，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #748 Gradient Flow / 纯 2D mesh gradient / wave warp... | 已深读，建议二次审计（reviewed_visual_and_code_2d_gradient_mesh_wave_warp_deep） | Gradient Flow 是一个纯 2D mesh gradient / wave warp shader。它用 gradient noise 决定整张 uv 场的旋转，再用两组正弦波轻微扭曲坐标，最后混合两层线性渐变，生成柔和的蓝粉米… | [doc](../../../01-深读源文档/逐篇分析/wdyczG-Gradient_Flow.md) |

本章学习目标：理解格点随机值、插值核、梯度点积和连续噪声重建。

## 本章技术分布

- Shader 数量：16
- 难度范围：1-3
- 角色结构：教程 8，核心 6，案例 2
- 预览能力：完整可预览 15，视觉可预览 1
- 整理质量：初次深读 16，二次复查 15，二次审计候选 14

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| fBM、Ridged 与多频分形信号 | 12 |
| Hash、伪随机与采样序列 | 3 |
| 卷积、模糊、Bloom 与邻域核 | 2 |
| 扭曲、弯曲、位移与非严格距离场 | 2 |
| 显式图层、插画构图与 NPR 合成 | 2 |
| Shaping、阈值、Mask 与图层混合 | 2 |
| 景深、CoC、Bokeh 与镜头采样 | 1 |
| 距离场重复、格元实例化与局部坐标 | 1 |
| 曝光、Tone Mapping、Gamma 与调色 | 1 |
| 闪电、极光、霓虹与发光能量线 | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |
| 星空、星云、行星与弯曲射线路径 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### Hash、噪声与多频程序信号（13）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 fBM、Ridged 与多频分形信号、扭曲、弯曲、位移与非严格距离场、显式图层、插画构图与 NPR 合成。 本章目标仍然是：理解格点随机值、插值核、梯度点积和连续噪声重建。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #567 Noise - simplex - 2D / 二维 simplex noise 与四层分形噪声教学案例 | 1 | 教程 | Simplex noise 的核心是 skew lattice、选择 simplex 三角形、顶点梯度点乘和紧支撑权重。；单 octave 可用于高频粗糙度、扰动和细节；多 oc… |
| #864 Noise - gradient - 2D / gradient noise 教学 shader | 1 | 教程 | Gradient noise 的核心不是随机值，而是格点随机方向与局部位移的 dot product。；Perlin-style 离散梯度方向可以避免昂贵三角函数。；同一套分屏展… |
| #748 Gradient Flow / 纯 2D mesh gradient / wave warp... | 1 | 案例 | UI 背景类 shader 可以优先从 uv warp + gradient layer 设计。；aspect correction 要包住旋转，否则宽屏会产生不受控拉伸。；波形… |
| #379 Noise - value - 2D / 这是一个 2D value noise 教学 shader | 1 | 教程 | 用 floor / fract 把连续 UV 分解成格点坐标和单元内局部坐标。；对四个格点 hash 值做双线性混合，再用 cubic/quintic 曲线平滑插值权重。；fBM… |
| #952 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader | 2 | 教程 | 3D simplex 的关键是 skew 到 simplex lattice，再只评估 4 个 surflet，比规则网格梯度噪声更适合高维扩展。；每个 octave 使用不同旋… |
| #867 Noise Holes / 把 simplex noise 转成“彩色纸层洞”的 2D s... | 2 | 教程 | 连续噪声经过 cutoff 后可以变成清晰的岛屿/孔洞/地貌。；深度量化是制作等高线、纸雕、切片地形的核心。；HSV 比 RGB 更适合按深度扫 hue。；偏移采样可以廉价模拟 … |

## 案例详解

### #70 1D, 2D & 3D Value Noise / value noise 教学 shader

- 原站：https://www.shadertoy.com/view/4dS3Wd
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dS3Wd-_1D_2D_3D_Value_Noise.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：2 / 教程，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 value noise 教学 shader。它实现 1D、2D、3D 三个版本的整数格 value noise 和 fbm，并在同一画面里分别展示曲线、平面纹理和三维球体/地面材质效果。

**做法拆解**

### 当前代码阅读 文件开头说明 Morgan McGuire，BSD license。hash(float) 和 hash(vec2) 作为基础随机源，noise(float) 在两个整数点之间插值，noise(vec2) 在四个角之间插值，noise(vec3) 用 3D 到 1D 的包装方式减少重复并提升性能。三个 fbm 重载把不同维度的 noise 按 NUM_NOISE_OCTAVES 多层叠加。 mainImage 明确可视化 1D/2D/3D：上左画高度曲线，上右直接显示二维噪声，下半部分做 ray-sphere intersect，把 3D noise 采样在球和地面上，并用位置颜色做简单着色。这个 shader 更像一页可运行教材。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：相机射线与解析几何求交。难度 2，定位：教程样本。 学习说明： 一个 value noise 教学 shader。它实现 1D、2D、3D 三个版本的整数格 value noise 和 fbm，并在同一画面里分别展示曲线、平面纹理和三维球体/地面材质效果。 学习要点： - Value noise 的核心是整数格点 hash 出随机值，再对格点之间的位置做平滑插值。 - noise(float)、noise(vec2)、noise(vec3) 展示同一思想从 1D 曲线、2D 纹理到 3D 空间场的维度递进。 - u = f*f*(3-2*f) 负责平滑格点连接，避免线性插值在格点处出现明显折角。 - fbm 用多 octave 累加低频到高频，2D…

**独特亮点**

同名重载让 NOISE(coord) 可以在 float、vec2、vec3 间自然切换。；教学 shader 应该同时展示原函数和使用场景，方便理解“噪声从数据到材质”的路径。；3D noise 可先通过简单几何映射验证，再迁移到云、岩石、皮肤等复杂材质。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#31 Hologram Boxes / 全息沙盘式 raymarch 场景、#138 Noise - value - 3D / MIT 许可的 3D value noise 教程 shader、#567 Noise - simplex - 2D / 二维 simplex noise 与四层分形噪声教学案例、#126 Noise Lab (3D) / 3D noise lab 教学 shader

**边界与注意**

- 源码声明 BSD license。
- 这是基础函数库/教材型条目，不应按完整视觉作品来分类。

### #126 Noise Lab (3D) / 3D noise lab 教学 shader

- 原站：https://www.shadertoy.com/view/4sc3z2
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sc3z2-Noise_Lab_3D_.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号、Cubemap、视频、体纹理与外部数据解码
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 3D noise lab 教学 shader。它在同一场景中实现 value/perlin/simplex noise，并展示普通累加、绝对值累加、sin 变体等组合如何生成云、火、大理石和球体纹理。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。代码实现 value_noise、perlin_noise、simplex_noise，再用 noise_sum、noise_sum_abs、noise_sum_abs_sin 组合成不同风格。draw_simple、draw_cloud、draw_fire、draw_marble 把同一噪声值映射成不同材质色。 map 定义一个球体，marching 做最多 50 步的 sphere tracing，命中后根据屏幕象限选择噪声组合和调色函数；draw_circle_outline 与红色分割线用于教学界面。 ### 教学拆解建议 - 标签建议：3D noise、value noise、Perlin、simplex、fBm 组合、教学分屏、程序材质。 - 可在手册中列一个表：noise_sum 对云，abs 对火/脊线，abs_sin 对 marble。 - 后续可与 Analytic Normals 3D 连接，说明本条只看值，后者进一步看导数。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：读 ShaderToy 工程、拆函数与调试、云、雾、烟与体积积分、火焰、极光、闪电、等离子与能量线。难度 2，定位：教程样本。 学习说明： 一个 3D noise lab 教学 shader。它在同一场景中实现 value/perlin/simplex noise，并展示普通累加、绝对值累加、sin 变体等组合如何生成云、火、大理石和球体纹理。 学习要点： - 这篇要按“基础噪声函数 -> fB…

**独特亮点**

噪声教学条目最好同时展示函数、组合方式和调色结果。；noise_sum_abs 适合火焰/脊线类效果，普通 noise_sum 更适合云。；在球体上展示 3D 噪声，比只看平面纹理更容易看出体积连续性。；分屏对照是知识库截图的好格式。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#31 Hologram Boxes / 全息沙盘式 raymarch 场景、#138 Noise - value - 3D / MIT 许可的 3D value noise 教程 shader、#554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader、#864 Noise - gradient - 2D / gradient noise 教学 shader

**边界与注意**

- 画面是教学面板，不是最终产品级材质。
- 只展示固定几个 noise 组合，缺少频谱/导数/过滤分析。
- 不同象限共享相机和球体，单个效果的最佳参数没有单独优化。

### #138 Noise - value - 3D / MIT 许可的 3D value noise 教程 shader

- 原站：https://www.shadertoy.com/view/4sfGzS
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sfGzS-Noise_-_value_-_3D.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号、预计算缓存、昂贵查询复用与加速层
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平面上对比单层 3D value noise 与多层 fBm 的颗粒和平滑效果。

**做法拆解**

### 当前代码阅读 源码是 3D value noise 实现对比。顶部 METHOD 可选 0 integer hash、1 float hash、2 texture LUT。注释解释了 WebGL 1 时代 float hash 容易因平台/驱动/GPU 组合导致不同 aliasing，WebGL 2 integer hash 或 texture LUT 更稳。noise(vec3) 对 3D lattice 取八个角点值，并用 cubic smooth 的 f=f*f*(3-2*f) 做三线性插值。 画面中左半屏 p.x<0.0 直接显示单次 noise(16*pos)，右半屏则用旋转矩阵 m 叠四层 fBm。球和平面是解析 raytrace，不是 raymarch；它们只是承载噪声的测试表面。 ### 教学拆解建议 - 教学书中作为 value noise 基础页，链接到 lava、cloud、terrain 等使用噪声的条目。 - 可补 8 角点插值和 fBm 分层的基础示意。 - 前端标签建议补 value-noise-3d、integer-hash-vs-lut、fbm-comparison、mit-license。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：相机射线与解析几何求交。难度 2，定位：教程样本。 学习说明： 一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平…

**独特亮点**

3D value noise 的核心是八角点随机值加 smoothstep 三线性插值。；用一半屏显示单层、一半屏显示 fBm，是很好的噪声教学可视化。；integer hash 或 LUT 比早期 float hash 更跨平台稳定。；简单 sphere/plane raytrace 足以做材质噪声验证。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader、#126 Noise Lab (3D) / 3D noise lab 教学 shader、#70 1D, 2D & 3D Value Noise / value noise 教学 shader、#31 Hologram Boxes / 全息沙盘式 raymarch 场景

**边界与注意**

- 源码标注 MIT License，需要保留版权和许可声明。
- 这是基础噪声算法，不是最终材质或场景。
- 分类时应作为 procedural noise reference / value noise 3D。

### #379 Noise - value - 2D / 这是一个 2D value noise 教学 shader

- 原站：https://www.shadertoy.com/view/lsf3WH
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsf3WH-Noise_-_value_-_2D.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：1 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

这是一个 2D value noise 教学 shader：左边展示单层 value noise 的块状插值结果，右边展示相同噪声函数经过 4 层 fBM 后的自然纹理效果。代码短、依赖少，特别适合学习程序噪声从格点 hash 到平滑插值再到多尺度叠加的完整路径。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部媒体输入。核心函数只有 hash、noise 和 mainImage。 hash 把整数格点坐标映射到 -1 到 1 的伪随机值；noise 对 floor(p) 周围四个格点采样，并用 fract(p) 得到的局部坐标做 cubic 或 quintic 平滑插值。METHOD 宏可在整数 hash 和旧式 float hash 之间切换，INTERPOLANT 宏可在 cubic 与 quintic 插值之间切换。 mainImage 先把像素坐标归一化并做宽高比校正，再加上 iTime*0.25 让纹理缓慢平移。p.x < 0.6 的区域直接采样 noise(32.0*uv)，右侧则把 uv 放大后用旋转缩放矩阵连续变换，按 0.5、0.25、0.125、0.0625 权重累加 4 层噪声。中间竖线用 smoothstep 压暗，作为可视化分隔。 ### 教学拆解建议 - 补图说明格点四角 hash、局部坐标和插值曲线。 - 在术语表中明确 value noise、gradient noise、Perlin noise、fBM 的差别。 - 可考虑做一个本地改写版本，把 cubic/quintic、octave 数量变成滑条。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。 学习说明： 这是一个 2D value noise 教学 shader：左边展示单层 value noise 的块状插值结果，右边展示相同噪声函数…

**独特亮点**

用 floor / fract 把连续 UV 分解成格点坐标和单元内局部坐标。；对四个格点 hash 值做双线性混合，再用 cubic/quintic 曲线平滑插值权重。；fBM 不一定需要高质量 gradient noise，value noise 多层叠加后也能快速得到可用的自然纹理。；对 octave 坐标使用旋转缩放矩阵，能减少重复方向感和格子纹理感。；教学型 shader 可以用左右分屏直接展示“基础信号”和“组合结果”的差异。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#864 Noise - gradient - 2D / gradient noise 教学 shader、#567 Noise - simplex - 2D / 二维 simplex noise 与四层分形噪声教学案例、#867 Noise Holes / 把 simplex noise 转成“彩色纸层洞”的 2D s...、#31 Hologram Boxes / 全息沙盘式 raymarch 场景

**边界与注意**

- 这是灰度噪声教学，不包含材质、法线、光照或完整场景构图。
- 左侧单层 value noise 有明显块状感，直接用于自然材质时通常需要 fBM、domain warp 或后续滤波。
- hash 注释里也提示它不是生产级随机函数，移植到严肃内容时应换成更稳定的 hash。

### #864 Noise - gradient - 2D / gradient noise 教学 shader

- 原站：https://www.shadertoy.com/view/XdXGW8
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdXGW8-Noise_-_gradient_-_2D.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：1 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Noise - gradient - 2D 是一个 gradient noise 教学 shader。它用格点随机梯度向量和局部位移点积生成连续噪声，并展示单层 noise 与 4 octave fBM 的差异。适合和 lsf3WH 的 value noise 成对学习，理解程序噪声质量与计算成本之间的权衡。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。grad(ivec2 z) 对格点生成随机梯度方向，默认使用 Perlin-style 的 8 个离散方向，也保留了用 cos/sin 生成随机向量的替代分支。noise(vec2 p) 找到当前点所在格子，对四个角点分别计算随机梯度与局部位移向量的 dot product，再用 cubic smoothstep 插值。 mainImage 的展示逻辑与 value noise 对照条目一致。左侧直接显示 noise(32.0*uv)，右侧用旋转缩放矩阵把同一 noise 叠成 4 层 fBM。iTime*0.25 让纹理缓慢平移，便于观察信号连续性。 和 value noise 相比，它不是在格点存随机标量再插值，而是在格点存随机方向，并根据采样点相对角点的位置做投影。因此单层图案更少棋盘块感，但成本也更高。 ### 教学拆解建议 - 在噪声章节做 value noise 与 gradient noise 的逐项对照表。 - 补一张单 cell 四角 gradient 与位移点积的示意图。 - 后续把 XsX3zB 3d simplex noise 接到同一学习链路里。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。 学习说明： Noise - gradient - 2D 是一个 gradient noise 教学 shader。它用格点随机梯度向量和局部位移点积生成连续噪声，并展示单层 noise 与 4 oct…

**独特亮点**

Gradient noise 的核心不是随机值，而是格点随机方向与局部位移的 dot product。；Perlin-style 离散梯度方向可以避免昂贵三角函数。；同一套分屏展示方式能快速比较 value noise、gradient noise 和 fBM。；octave 之间使用旋转缩放矩阵，能降低轴向重复和网格感。；噪声教学条目应记录“基础信号”和“fBM 组合”两层用途。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#126 Noise Lab (3D) / 3D noise lab 教学 shader、#379 Noise - value - 2D / 这是一个 2D value noise 教学 shader、#567 Noise - simplex - 2D / 二维 simplex noise 与四层分形噪声教学案例、#31 Hologram Boxes / 全息沙盘式 raymarch 场景

**边界与注意**

- 只输出灰度噪声，没有展示如何接材质、法线、domain warp 或地形高度。
- 使用 cubic 插值，源码也提示可以换成 quintic smoothstep 获得更平滑导数。
- 不是完整现代 Perlin/Simplex 噪声库，只是最小教学实现。

### #952 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader

- 原站：https://www.shadertoy.com/view/XsX3zB
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsX3zB-3d_simplex_noise.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit_noise_reference）
- 技术标签：fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

MIT 许可的 3D simplex noise 教学 shader。它完整实现 random3、skew/unskew、四面体 surflet 权重和 4 octave fractal simplex，对比展示基础 simplex 与旋转 octave fBM，是程序噪声模块的基础参考。

**做法拆解**

### 当前代码阅读 这是 single image pass 的 3D simplex noise reference，源码注释完整，已声明 MIT License。核心算法是把 3D 点 skew 到 simplex lattice，选择当前四面体的 4 个 surflet，计算梯度点积和衰减权重，最后求和。 关键路径： - random3(c) 用 hash 生成落在 [-0.5,+0.5]^3 的伪随机梯度向量。 - 常量 F3=1/3、G3=1/6 是 3D simplex skew/unskew 参数。 - simplex3d(p) 先计算 skewed cell s 和局部坐标 x，再用 step() 决定四面体内的 i1 / i2 顶点顺序。 - 四个 surflet 的相对坐标 x/x1/x2/x3 分别计算 w=max(0.6-dot(x,x),0)，再做四次方衰减。 - 每个 surflet 将 random3(vertex) 与局部向量 dot，乘以 w^4 后求和，最后乘 52 归一到可用范围。 - simplex3d_fractal(m) 叠加 4 个 octave，并对前三个 octave 使用不同旋转矩阵，降低方向性 artifact。 - mainImage() 左侧显示 simplex3d(p3*32.0)，右侧显示 simplex3d_fractal(p3*8.0+8.0)，iTime 作为 z 轴推进让纹理随时间流动。 这个样本适合学习“无纹理程序噪声函数”的可移植写法，尤其适合给地形、云、烟、材质扰动和 domain warp 当基础模块。 Pass 结构如下： | Pas…

**独特亮点**

3D simplex 的关键是 skew 到 simplex lattice，再只评估 4 个 surflet，比规则网格梯度噪声更适合高维扩展。；每个 octave 使用不同旋转矩阵，可以降低 fBM 中的轴向条纹。；将时间作为第三维输入，比直接平移 2D noise 更容易获得连续动画。；教学/库函数类 shader 应保留注释和测试画面，方便在后续项目中直接验证移植是否正确。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#70 1D, 2D & 3D Value Noise / value noise 教学 shader、#379 Noise - value - 2D / 这是一个 2D value noise 教学 shader、#864 Noise - gradient - 2D / gradient noise 教学 shader、#567 Noise - simplex - 2D / 二维 simplex noise 与四层分形噪声教学案例

**边界与注意**

- 这是算法参考，不含 band-limiting、derivative 输出、tileable 版本或 4D 扩展。
- 原文说明该 vec4 surflet 写法不能直接扩到 4D，因为 4D simplex 需要 5 个 surflet。
- 右侧 fBM 只是 4 octave 示例；实际地形/云需要按频率、振幅和 domain warp 重新调参。

### #567 Noise - simplex - 2D / 二维 simplex noise 与四层分形噪声教学案例

- 原站：https://www.shadertoy.com/view/Msf3WH
- 深读：[doc](../../../01-深读源文档/逐篇分析/Msf3WH-Noise_-_simplex_-_2D.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：1 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simplex_noise_2d）
- 技术标签：fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

二维 simplex noise 与四层分形噪声教学案例。它用极短 GLSL 展示 simplex lattice 的 skew/unskew、三角形顶点梯度插值和 h^4 权重衰减，并用左右分屏比较单层高频噪声与四 octave fBM 的视觉差异。适合作为程序纹理、云雾、水面和地形扰动的基础函数条目。

**做法拆解**

### 当前代码阅读 这是一个极小的单 Image pass，无外部资源依赖，并在源码开头标注 MIT License。核心只有 hash、noise 和 mainImage。 noise 函数实现 2D simplex noise： - K1 = (sqrt(3)-1)/2、K2 = (3-sqrt(3))/6 用于把正方格 skew 到 simplex lattice。 - i = floor(p + (p.x+p.y)*K1) 找到当前 simplex cell。 - a、b、c 是到三角形三个顶点的局部 offset；step(a.y,a.x) 决定当前点落在三角形的哪一半。 - hash(i+...) 为每个顶点生成伪随机梯度方向。 - h = max(0.5 - distance², 0) 是紧支撑权重，h^4 * dot(offset, gradient) 累加三个顶点贡献。 - 最后乘 70.0 把结果归一到较可用的幅度范围。 mainImage 左侧 p.x < 0.6 直接画 noise(16.0*uv)，右侧把 uv 放大后用矩阵 mat2(1.6,1.2,-1.2,1.6) 连续旋转/缩放，按 0.5, 0.25, 0.125, 0.0625 四个权重叠加成 fractal noise。smoothstep(abs(p.x-0.6)) 只是画出中间分隔线。 ### 教学拆解 建议按三步学习： 1. 先只读 hash：它不是高质量随机库，只是把整数格点映射到二维伪随机梯度，便于最小示例运行。 2. 再读 noise 的 simplex cell 划分：和 value noise / class…

**独特亮点**

Simplex noise 的核心是 skew lattice、选择 simplex 三角形、顶点梯度点乘和紧支撑权重。；单 octave 可用于高频粗糙度、扰动和细节；多 octave fBM 更适合云、烟、地形和材质底色。；fBM 每层用旋转/缩放矩阵更新坐标，可以减少明显轴向重复。；基础噪声函数最好无纹理依赖，便于复制到其他 shader、离线工具或生成器中。；教学时把单层和 fBM 分屏显示，比直接给最终云/火效果更容易理解贡献来源。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#70 1D, 2D & 3D Value Noise / value noise 教学 shader、#379 Noise - value - 2D / 这是一个 2D value noise 教学 shader、#864 Noise - gradient - 2D / gradient noise 教学 shader、#554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader

**边界与注意**

- hash 注释也写了“replace this by something better”，它足够教学，但不是最高质量梯度随机。
- 这里只输出标量噪声，没有提供解析导数、tileable 版本、周期控制或 3D/4D 扩展。
- 没有抗锯齿或 bandlimit 处理，高频缩放过大时可能闪烁或 alias。

### #419 Noise Flow Lines / 二维噪声流线实时近似方案

- 原站：https://www.shadertoy.com/view/lsyfDV
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsyfDV-Noise_Flow_Lines.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_noise_flow_lines_feedback）
- 技术标签：fBM、Ridged 与多频分形信号、Hash、伪随机与采样序列、线段、Bezier、曲线距离与描边
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个二维噪声流线实时近似方案。它没有真正维护粒子数组，而是用网格 cell 局部重建短线段，并把昂贵的流场角度噪声预先写入 buffer，从而在片元 shader 中画出类似风场纤维的效果。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image 的结构。Common 定义 distLine()、hash22()、hash22G()、gradN2D() 和 fBm()；其中 gTime 是为了绕过 Shadertoy Common tab 不识别 iTime 的 workaround。 Buffer A 预计算噪声贴图。它把 uv 输入到 fBm(uv, 6., iTime/1.5) 得到主流场噪声，把 (c - .5) * 6.2831 * 2. 写入 R 通道作为角度；另外用更高尺度的静态 fBm 写入 B/G 相关颜色噪声。作者注释说明某些噪声值会被访问约 300 次，所以预计算很必要。 Image pass 读取 Buffer A 来画线。屏幕先被映射到 scale = 72 * pow(iResY/450, .333) 的网格；每个像素只遍历附近 7x7 个 cell，因为每条 strand 会跨多个 cell。每个 cell 有随机偏移 hash22(o + ip, 64.)*.25，再连续画 6 段短线：每段从 Buffer A 采样角度，转成 vec2(cos(a), sin(a))*rl，用 distLine() 得到线段距离，并用 smoothstep 生成细线 alpha。颜色来自额外噪声和 IQ cosine palette，段内用 max blend 减少接缝，cell 间再 additive 累加。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | …

**独特亮点**

如果一个噪声值会被多次访问，先做 buffer 预计算，Image pass 只采样结果。；画跨 cell 的线段时，遍历邻近 cell 比遍历全局粒子便宜得多。；短线段连续推进可以模拟流线积分，但成本固定且易控。；对线段层使用 max blend，再对 cell 累加，可以减少连接处过亮或断裂。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#31 Hologram Boxes / 全息沙盘式 raymarch 场景、#115 Swirly Thing / Curl noise 纹理流动 shader、#554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader、#70 1D, 2D & 3D Value Noise / value noise 教学 shader

**边界与注意**

- 它是网格近似，不是真正的粒子追踪或高精度 LIC，近看会有局部重复和网格感。
- Buffer A 虽然是自输入结构，但主要用途是预计算当前噪声，不是传统时间反馈积累。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### #115 Swirly Thing / Curl noise 纹理流动 shader

- 原站：https://www.shadertoy.com/view/4s23WK
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s23WK-Swirly_Thing.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input_cc_by_nc_sa_component）
- 技术标签：扭曲、弯曲、位移与非严格距离场、Domain Warp、湍流与嵌套噪声、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

Curl noise 纹理流动 shader。它用 simplex noise 构造势函数，通过有限差分得到旋转速度场，在 25 次 UV 扭曲和纹理累积中生成绿色油墨式旋涡，是低成本流体感材质的可复用参考。

**做法拆解**

### 当前代码阅读 这是 single image pass，metadata 声明两张 texture 输入；当前核心采样主要发生在 iChannel0。算法结构是：用程序噪声构造二维速度场，再在一段固定步数循环里不断扭曲 UV、采样纹理并累积颜色。 关键路径： - pot(pos) 把 pos 与 iTime 组成 3D 坐标，叠加 3D simplex noise、二倍频 noise 和低频 2D noise，形成标量势函数。 - field(pos) 对 pot() 做有限差分：分别采样 x/y 邻域，用 vec2(-(ny-n), nx-n)/e 得到近似旋度方向。这是画面旋涡感的核心。 - mainImage() 在 25 次循环中反复采样 iChannel0，同时用 field(uv) 推进 UV，并根据推进长度增加 lod，让强变形区域更糊、更像流体拉伸。 - d 和 e 是两组不同方向/尺度的纹理累积：一组直接采样 uv+iTime*0.05，另一组采样 -uv.yx*3.+iTime*0.0125，最后按累积亮度混合回主颜色。 - 下半段包含 nikat 的 3D simplex noise 和 iq 风格 2D simplex noise；其中梯度向量又随时间旋转，进一步增强流场变化。 这个样本适合学习“不用 buffer feedback 也能做流体感纹理”的方法：速度场来自 curl noise，历史感来自多步 UV 扭曲和纹理重采样，而不是上一帧状态。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|-…

**独特亮点**

用标量势函数的有限差分构造 vec2(-dy, dx)，可以快速得到近似无散度旋转流场。；在一个 pass 内多次推进 UV 并累积纹理，能模拟 advect 后的拖影和拉丝感。；根据 UV 推进长度增加 LOD，可以压掉强扭曲区域的 aliasing，让流体更柔和。；旋转 noise 梯度向量比单纯平移 noise 更容易形成活的涡旋。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader、#867 Noise Holes / 把 simplex noise 转成“彩色纸层洞”的 2D s...、#31 Hologram Boxes / 全息沙盘式 raymarch 场景、#419 Noise Flow Lines / 二维噪声流线实时近似方案

**边界与注意**

- 源码包含 Nikita Miropolskiy simplex noise 的 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 组件，复用时要按该组件限制处理。
- 它不是物理流体模拟，没有速度/压力状态，也不会和边界或物体交互。
- 视觉强依赖输入纹理色彩；换纹理后流体观感会明显变化。

### #331 Distorted TV / 电视故障后处理 shader

- 原站：https://www.shadertoy.com/view/ldXGW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldXGW4-Distorted_TV.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：2 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：CRT、Glitch、像素化与显示设备模拟、卷积、模糊、Bloom 与邻域核
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

一个电视故障后处理 shader。它用 2D simplex noise 驱动竖向滚动、突发跳帧、横向行抖动和静电噪声，再对 RGB 通道使用不同 x 偏移，并叠加高频 scanlines。

**做法拆解**

### 当前代码阅读 单 Image pass，描述也明确是 horizontal wiggle distortion、static、vertical movement、scanlines 和 RGB offset 的组合。开头一组 vertJerkOpt、bottomStaticOpt、scalinesOpt 等开关可以分别关闭效果。 噪声基础来自 Ashima 2D simplex noise。staticV(uv) 用多组 snoise 控制静电高度、强度和阈值，再对 x/y 和时间构造高频 noise，返回一条条随机静电亮度。主函数会在 uv.y 附近三个采样行累积 static，形成底部/局部横向雪花。 垂直失真由多个时间噪声触发：vertMovementOn 控制连续向上/向下滚动，vertJerk 与 vertJerk2 叠加突发跳帧，最终 y=mod(uv.y+yOffset,1)。水平失真由 fuzzOffset 和 largeFuzzOffset 组成，分别是细密水平抖动和大尺度行偏移。 最终分别采样红、绿、蓝三个通道：red 使用 uv.x+xOffset-0.01，green 居中，blue 使用 uv.x+xOffset+0.01，再加 static。最后用 sin(uv.y*800)*0.04 减掉扫描线亮度。 ### 教学拆解建议 - 标签建议：TV glitch、static noise、vertical jerk、RGB offset、scanline、postprocess。 - 手册中建议逐层截图或说明：原图、x fuzz、y jerk、static、RGB split、sca…

**独特亮点**

TV glitch 可拆成可开关的 vertical jerk、movement、static、scanline、RGB offset 和 horizontal fuzz。；RGB 分通道采样偏移是最直接的色散/老电视错位效果。；行级噪声适合用 snoise(time, uv.y*freq) 构造。；静电可对邻近几行加权采样，避免单行太薄。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#68 Noise blur / 沿噪声方向场做积分模糊的 2D shader、#867 Noise Holes / 把 simplex noise 转成“彩色纸层洞”的 2D s...、#115 Swirly Thing / Curl noise 纹理流动 shader、#554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader

**边界与注意**

- 依赖 iChannel0 输入；输入本身暗时输出也会偏暗。
- 没有模拟 CRT 曲面、磷光衰减或真实模拟信号链。
- 参数全是硬编码 float，缺少运行时 UI。

### #554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader

- 原站：https://www.shadertoy.com/view/Ms3czX
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms3czX-galaxy_spirals_ellipmod_Perlin.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_galaxy_spiral_elliptic_density）
- 技术标签：星空、星云、行星与弯曲射线路径、距离场重复、格元实例化与局部坐标、fBM、Ridged 与多频分形信号、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

galaxy spirals: ellipmod +Perlin 用“倾斜椭圆边界 + 噪声调制”生成星系旋臂。它的核心想法很教学化：把星系亮带理解成一组缩放、旋转、变形的椭圆壳，每一层在自己的局部坐标里采样噪声，噪声再扰动密度和亮度。最终通过指数映射把密度累积变成柔和星系图案。 这条适合放在“解析几何生成自然图案”的章节里，作为不依赖 raymarch、粒子或三维模拟也能生成宇宙尺度图像的例子。

**做法拆解**

### 当前代码阅读 代码结构是轻量 keyboard-state buffer + image，复杂度为 medium。Buffer A 只保存两个 UI 模式值，Image pass 才是真正的星系生成逻辑：逐层构造椭圆壳，沿椭圆局部坐标读取噪声纹理，用 smoothstep() 和指数衰减形成柔和的旋臂密度。 - GLSL 行数：86 - GLSL 字节数：3135 - 主要函数名：T, mainImage, t - bufferReads: 3 - textureSamples: 1 - loops: 1 - noiseMentions: 7 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>3:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | …

**独特亮点**

用椭圆二次型 dot(V,V) 判断像素到某一层椭圆壳的距离。；用 smoothstep(e, 0., abs(sqrt(d)-l)) 把亮度集中在壳边附近，形成银河旋臂的窄带结构。；在椭圆局部坐标中读取外部噪声纹理，让旋臂有碎裂和颗粒感。；用乘法噪声强化局部结构，用加法噪声得到更平滑的密度变化。；Buffer A 只保存键盘模式：Space 切换四种纹理解释方式，M 键切换 additive / multiplicative noise。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#115 Swirly Thing / Curl noise 纹理流动 shader、#31 Hologram Boxes / 全息沙盘式 raymarch 场景、#138 Noise - value - 3D / MIT 许可的 3D value noise 教程 shader、#126 Noise Lab (3D) / 3D noise lab 教学 shader

**边界与注意**

- 这是二维解析密度图案，不是三维星云体积、真实 N-body 星系模拟或流体求解。
- 标题写 Perlin，但源码实际依赖外部 value/noise texture；复用时要确认噪声资源和采样模式。
- Buffer A 只保存键盘 UI 模式，不代表时间反馈模拟。

### #68 Noise blur / 沿噪声方向场做积分模糊的 2D shader

- 原站：https://www.shadertoy.com/view/4dlGDN
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dlGDN-Noise_blur.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：显式图层、插画构图与 NPR 合成、卷积、模糊、Bloom 与邻域核
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个沿噪声方向场做积分模糊的 2D shader。它把 value noise 转成局部方向，在每个像素上沿该方向反复移动并采样纹理，最终把普通纹理拖成像油画纤维或流体笔触一样的曲线模糊。

**做法拆解**

### 当前代码阅读 noise 是简单 value noise。map(vec2 p, float offset) 先用正弦扰动坐标，再把噪声值转成角度 a，返回单位方向 vec2(cos(a), sin(a))。这个方向场随时间与屏幕位置偏移变化。 mainImage 对每个像素做 32 次积分：每步根据当前 uv 取方向 dir，沿方向移动采样点，并累积源纹理颜色。结果等价于沿噪声流线做 line integral / directional blur，因此纹理被拉成顺着流场弯曲的长笔触。 ### 教学拆解建议 - 教学书中标注 restricted，和 Noise Flow Lines、Visualizing Curl Noise 对照。 - 可补“fixed directional blur vs advected line integral blur”的差异。 - 前端标签建议增加 restricted、line-integral-blur、noise-flow-field。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。 学习说明： 一个沿噪声方向场做积分模糊的 2D shader。它把 value noise 转成局部方向，在每个像素上沿该方向反复移动并采样纹理，最终把普通纹理拖成像油画纤维或流体笔触一样的曲线模糊。 学习要点： - map(p,offset) 把标量 value noise 映射成角度，…

**独特亮点**

把标量噪声映射到角度即可得到连续方向场。；line integral blur 能制造流线、毛发、油画和风场痕迹。；每步更新采样坐标，而不是只沿固定方向采样，会得到弯曲轨迹。；偏移量加入时间和屏幕 x，可形成缓慢漂移的动态纹理。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#331 Distorted TV / 电视故障后处理 shader、#554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader、#748 Gradient Flow / 纯 2D mesh gradient / wave warp...、#31 Hologram Boxes / 全息沙盘式 raymarch 场景

**边界与注意**

- 源码头部明确禁止 AI 训练和再分发，后续数据集用途必须排除。
- 它依赖输入纹理，换源图会显著改变观感。
- 32 步积分对纯后处理来说仍有一定成本。

### #867 Noise Holes / 把 simplex noise 转成“彩色纸层洞”的 2D s...

- 原站：https://www.shadertoy.com/view/XdyXz3
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdyXz3-Noise_Holes.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_topographic_noise_paper_holes_deep）
- 技术标签：Shaping、阈值、Mask 与图层混合、fBM、Ridged 与多频分形信号、景深、CoC、Bokeh 与镜头采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Noise Holes 是一个把 simplex noise 转成“彩色纸层洞”的 2D shader。它用 cutoff 让高噪声区域变成孔洞，再把噪声深度量化成 8 层等高线，用 HSV 映射颜色，并通过偏移深度比较制造层间阴影。它的学习价值是说明：简单噪声只要经过阈值、量化和配色，就能从“随机纹理”变成明确的视觉物件。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖 1 张噪声/纸纹理输入做末端颗粒。主体噪声来自 Ashima simplex noise。 - GLSL 行数：201 - GLSL 字节数：5298 - 主要函数名：snoise, getNoise, getDepth, hsv2rgb, mainImage - 关键技术：3D simplex noise、threshold cutoff、depth quantization、HSV 分层配色、offset shadow、paper grain ### 噪声生成孔洞 getNoise(uv, t) 叠加两层 simplex noise： - 第一层低频，决定孔洞大轮廓。 - 第二层高频，权重较小，负责边缘细节。 噪声被移到 0 到 1 范围。CUTOFF = 0.65 以下的区域直接显示白色墙面；只有噪声超过阈值的区域才被解释为洞。 这个阈值是画面成立的关键：不是整张图都着色，而是只让少数高噪声岛屿变成孔洞。 ### 深度离散成等高线 getDepth(n) 把超过 cutoff 的噪声重新映射到 0 到 1，然后乘以 STEPS = 8 并 floor，得到 8 层离散深度。这样连续噪声不会变成平滑渐变，而是变成像地图等高线或纸层叠片的阶梯。 颜色用 HSV：hue 随深度变化，value 随深度降低。结果就是越往洞里越偏蓝紫、越暗，浅层偏黄绿。 ### 偏移阴影 代码在 uv + OFFSET 处再算一次深度。如果当前深度比偏移位置更浅或更深，就调整 value。这个小技巧模拟了纸层边缘的投影，让等高线边界有立体感。 它不是物理阴影，但非常…

**独特亮点**

连续噪声经过 cutoff 后可以变成清晰的岛屿/孔洞/地貌。；深度量化是制作等高线、纸雕、切片地形的核心。；HSV 比 RGB 更适合按深度扫 hue。；偏移采样可以廉价模拟 2D 层次阴影。；末端纸纹噪声能显著提升扁平图形的材质感。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader、#31 Hologram Boxes / 全息沙盘式 raymarch 场景、#126 Noise Lab (3D) / 3D noise lab 教学 shader、#379 Noise - value - 2D / 这是一个 2D value noise 教学 shader

**边界与注意**

- 这是 2D 深度图假象，不存在真实孔洞几何或视角变化。
- cutoff 和 steps 参数强烈决定视觉密度，换比例需要重新调。
- 阴影只沿固定 offset 方向，不能响应真实光源。

### #31 Hologram Boxes / 全息沙盘式 raymarch 场景

- 原站：https://www.shadertoy.com/view/3tX3R4
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tX3R4-Hologram_Boxes.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：曝光、Tone Mapping、Gamma 与调色、SDF 基元与距离函数语义、fBM、Ridged 与多频分形信号、闪电、极光、霓虹与发光能量线、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个全息沙盘式 raymarch 场景。它在圆形区域内重复生成大量细小竖直方块，用噪声动画控制高度，再沿视线累积蓝色体积光，形成像投影灯束扫过微型建筑群的科幻效果。

**做法拆解**

### 当前代码阅读 场景是单 pass raymarch。map 把 xz 平面重复成 0.2 的网格，每个格子里放一个很窄的竖直 box，高度由 animHeight 控制。animHeight 使用 fbm、时间相位和 7 秒左右的循环，把每个格子的高度做成不完全同步的起伏。 渲染分成两层：第一层 raymarch 到 box 表面，根据高度和圆形边界给蓝色发光材质；第二层沿相机射线做 60 次体积采样，把采样点投影到上方光源平面，使用该位置的 animHeight 累积光锥亮度。最后用 ACES/gamma 类处理压住高光，让中心区域非常亮但仍然有层次。 ### 教学拆解建议 - 标签建议：全息投影、网格 box 阵列、动画高度场、体积光锥、ACES tone mapping、科幻 UI。 - 教学中应把实体 box raymarch 与光锥采样分成两层。 - 可与音频频谱柱、城市沙盘、projection mapping 和 volumetric beam 案例互相链接。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个全息沙盘式 raymarch 场景。它在圆形区域内重复生成大量细小竖直方块，用噪声动画控制高度，再沿视线累积蓝色体积光，形成像投影灯束扫过微型建筑群的科幻效果。 学习要点： - 低成本全息沙盘可以从平面网格中的窄 box 阵列开始，几何本身简单，复杂度主要来自每个 cell 的高度动…

**独特亮点**

低成本“全息城市”可以用平面网格中的窄 box 阵列实现，复杂度主要来自高度函数。；体积光不必真的散射，可沿视线采样并查询同一个高度场来制造光柱存在感。；圆形边界和高度四次方亮度可以把简单几何变成更强的舞台式视觉。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader、#126 Noise Lab (3D) / 3D noise lab 教学 shader、#70 1D, 2D & 3D Value Noise / value noise 教学 shader、#867 Noise Holes / 把 simplex noise 转成“彩色纸层洞”的 2D s...

**边界与注意**

- 几何本身很抽象，主要依赖光效成立。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #798 Triangle Grid Contouring / 三角网格等值线绘制实验

- 原站：https://www.shadertoy.com/view/WtfGDX
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtfGDX-Triangle_Grid_Contouring.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simplex_triangle_contour_algorithm_quality）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个三角网格等值线绘制实验。它在 simplex 三角格上采样噪声函数，用 marching-triangles 方式按 isovalue 插值轮廓线，再给每个区域填充地形色、三角纹理、黑色边界和白色控制点，形成地图式等高线图案。

**做法拆解**

### 当前代码阅读 单 Image pass，是 marching squares 的三角网格变体。isoFunction 是被取等值线的噪声场，simplexContour 把平面点映射到 2D simplex/三角格，找到当前三角形三个顶点及其函数值。 isoLine 根据三个顶点是否高于 isovalue 得到一个 3-bit case，然后在对应边上用 inter 插值出轮廓线端点。由于每个三角形最多只画一段线，轮廓比方格 marching squares 更自然。代码还叠加了三角单元内部的同心三角纹理、草地/干地/水体配色、边界描边和白色节点，用于解释和美化等值线构造。 ### 教学拆解建议 - 教学书中应与 marching squares、heightfield contour、Voronoi partition 放在同一算法专题里。 - 可补一张 case 表，展示 3-bit 顶点状态如何决定线段端点。 - 前端标签建议增加 marching-triangles、simplex contour、algorithm visualization。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：案例样本。 学习说明： 一个三角网格等值线绘制实验。它在 simplex 三角格上采样噪声函数，用 marching-triangles 方式按 isovalue 插值轮廓线，再给每个区域填充地形色、三角纹理、黑色边界和白色控制点，形成地图式等高线图案…

**独特亮点**

三角格 contour 每个 cell 的线段更少，适合生成平滑且不太方格化的等值线。；顶点阈值 case + 边插值是 contour 生成的核心，可迁移到矢量线输出。；把算法可视化成地图风格，有助于理解 marching 类算法。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#867 Noise Holes / 把 simplex noise 转成“彩色纸层洞”的 2D s...、#554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader、#31 Hologram Boxes / 全息沙盘式 raymarch 场景、#748 Gradient Flow / 纯 2D mesh gradient / wave warp...

**边界与注意**

- 这是 2D 算法演示，不是实际 GIS 或地形高度数据。
- 白色节点和三角填充是解释/美术层，不属于必要 contour 计算。
- 代码注释很多，后续可拆成“simplex 定位”和“triangle isoline case”两个教学文档。

### #748 Gradient Flow / 纯 2D mesh gradient / wave warp...

- 原站：https://www.shadertoy.com/view/wdyczG
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdyczG-Gradient_Flow.md)
- 学习位置：02 随机信号与程序纹理 / Value、Gradient、Perlin 与 Simplex Noise
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_2d_gradient_mesh_wave_warp_deep）
- 技术标签：扭曲、弯曲、位移与非严格距离场、显式图层、插画构图与 NPR 合成
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Gradient Flow 是一个纯 2D mesh gradient / wave warp shader。它用 gradient noise 决定整张 uv 场的旋转，再用两组正弦波轻微扭曲坐标，最后混合两层线性渐变，生成柔和的蓝粉米色流动背景。它的学习价值在于展示很多 UI/海报式动态背景并不需要复杂模拟，只要把“坐标变形”和“分层渐变”组织好。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部纹理。源码中使用 iq 风格 2D gradient noise，但不是为了生成可见噪声纹理，而是为了控制整张图的旋转角度。 - GLSL 行数：75 - GLSL 字节数：2075 - 主要函数名：Rot, hash, mainImage, noise - 关键技术：2D gradient noise、uv rotation、aspect-ratio correction、wave warp、layered linear gradients、mesh gradient composition ### 噪声旋转 屏幕坐标 uv 先转到中心坐标 tuv -= .5。然后： - degree = noise(vec2(iTime*.1, tuv.x*tuv.y)) - tuv *= Rot(radians((degree-.5)*720.+180.)) 噪声值控制旋转角。tuv.y 在旋转前后用 aspect ratio 纠正，避免宽屏下旋转变成椭圆拉伸。这一步让原本规则的线性渐变方向随时间和位置缓慢变化。 ### wave warp 旋转后，代码再叠加两项正弦扭曲： - tuv.x += sin(tuv.y*frequency+speed)/amplitude - tuv.y += sin(tuv.x*frequency*1.5+speed)/(amplitude*.5) 这是一种 mesh/wave warp：x 受 y 驱动，y 又受新 x 驱动，产生轻微流动感。amplitude=30，幅度不大，所以画面保持柔和而不是强烈扭曲。 ### 两层…

**独特亮点**

UI 背景类 shader 可以优先从 uv warp + gradient layer 设计。；aspect correction 要包住旋转，否则宽屏会产生不受控拉伸。；波形扭曲幅度小，画面更像高级背景；幅度大则会变成水波/故障风格。；噪声不一定直接显示，也可以作为变换参数。

**学习动作**

- 在源码中定位“Value、Gradient、Perlin 与 Simplex Noise”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#68 Noise blur / 沿噪声方向场做积分模糊的 2D shader、#115 Swirly Thing / Curl noise 纹理流动 shader、#554 galaxy spirals: ellipmod +Perlin / 这是一个程序化星系旋臂/密度波 shader、#798 Triangle Grid Contouring / 三角网格等值线绘制实验

**边界与注意**

- 它不是水体模拟，没有法线、反射、折射或体积。
- 没有抗 banding/dither，低色深输出可能出现渐变条带。
- 所有颜色硬编码，作为设计系统背景时需要参数化。
