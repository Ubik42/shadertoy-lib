# 1.3 Hash、随机、噪声与 fBM

[返回教学手册目录](../README.md)

所属阶段：基础语言：坐标、形状、随机与读代码

理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

## 学习定位

### 要掌握的概念

- hash
- value noise
- simplex/perlin
- fBM
- ridged noise
- domain warp

### 练习目标

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

### 读法

先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #22 Hash without Sine / 跨平台 hash 函数工具 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和… | [doc](../../../deep-generated/shaders/4djSRW-Hash_without_Sine.md) |
| #210 Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个 GPU hash 函数论文配套可视化 shader。它收集多种常见 hash/RNG 实现，并把输出按 bitplane 或 RGB 形式铺成网格，方便直接观察随机函数的条纹、相关性和位分布质量。 | [doc](../../../deep-generated/shaders/XlGcRh-Hash_Functions_for_GPU_Rendering.md) |
| #311 1D, 2D & 3D Value Noise / value noise 教学 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个 value noise 教学 shader。它实现 1D、2D、3D 三个版本的整数格 value noise 和 fbm，并在同一画面里分别展示曲线、平面纹理和三维球体/地面材质效果。 | [doc](../../../deep-generated/shaders/4dS3Wd-_1D_2D_3D_Value_Noise.md) |
| #41 Warping - procedural 2 / IQ 的 domain warping 教学型 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。 | [doc](../../../deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) |
| #117 Warping - procedural 1 / 经典二维域扭曲纹理 | 已深读，可直接学习（reviewed_visual_and_code） | 一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。 | [doc](../../../deep-generated/shaders/4s23zz-Warping_-_procedural_1.md) |
| #126 Voronoise / Voronoi 与噪声之间的连续泛化函数 | 已深读，可直接学习（reviewed_visual_and_code） | 一个 Voronoi 与噪声之间的连续泛化函数。它对邻近网格 feature point 的随机值按距离加权平均，并用两个参数控制点的抖动程度和距离权重尖锐度，从而在细胞噪声、平滑噪声和 Voronoi 感之间过渡。 | [doc](../../../deep-generated/shaders/Xd23Dh-Voronoise.md) |
| #283 Noise - value - 3D / MIT 许可的 3D value noise 教程 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平面上对比单层 3D value … | [doc](../../../deep-generated/shaders/4sfGzS-Noise_-_value_-_3D.md) |
| #431 Noise Lab (3D) / 3D noise lab 教学 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个 3D noise lab 教学 shader。它在同一场景中实现 value/perlin/simplex noise，并展示普通累加、绝对值累加、sin 变体等组合如何生成云、火、大理石和球体纹理。 | [doc](../../../deep-generated/shaders/4sc3z2-Noise_Lab_3D_.md) |

### 横向比较顺序

- 2D 形状函数、mask 与抗锯齿：16 个。先读 #126 Voronoise / Voronoi 与噪声之间的连续泛化函数、#491 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader、#77 Voronoi - distances / 正确计算 Voronoi 细胞内部距离和边界的教学 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 读 ShaderToy 工程、拆函数与调试：8 个。先读 #22 Hash without Sine / 跨平台 hash 函数工具 shader、#210 Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader、#431 Noise Lab (3D) / 3D noise lab 教学 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 法线、阴影、AO 与基础光照：4 个。先读 #41 Warping - procedural 2 / IQ 的 domain warping 教学型 shader、#117 Warping - procedural 1 / 经典二维域扭曲纹理、#428 Analytic Normals 3D / 3D value noise 解析法线教学 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 多 Pass 管线、反馈 Buffer 与时间累积：3 个。先读 #791 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本、#741 Noise Flow Lines / 二维噪声流线实时近似方案、#235 Dynamism / “噪声梯度的散度”可视化 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 火焰、极光、闪电、等离子与能量线：3 个。先读 #279 Noise animation - Lava / 基于 flow noise 的二维熔岩动画、#68 Noise animation - Electric / 二维电场噪声动画、#286 Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Noise - simplex - 2D 是一个Noise - simplex - 2D 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、fractal… | [doc](../../../deep-generated/shaders/Msf3WH-Noise_-_simplex_-_2D.md) |
| #802 A faster triangle noise / A faster triangle noise 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | A faster triangle noise 是一个A faster triangle noise 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shad… | [doc](../../../deep-generated/shaders/4t2SDh-A_faster_triangle_noise.md) |
| #906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Voronoi - smooth 是一个Voronoi - smooth 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、Voronoi / cellu… | [doc](../../../deep-generated/shaders/ldB3zc-Voronoi_-_smooth.md) |
| #808 Voronoi - metrics / Voronoi - metrics 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Voronoi - metrics 是一个Voronoi - metrics 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、Voronoi / cel… | [doc](../../../deep-generated/shaders/MdSGRc-Voronoi_-_metrics.md) |
| #826 Noise 3D Fly Through / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Noise 3D Fly Through 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural no… | [doc](../../../deep-generated/shaders/4ddXW4-Noise_3D_Fly_Through.md) |
| #974 Noise Holes / Noise Holes 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Noise Holes 是一个Noise Holes 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shadi… | [doc](../../../deep-generated/shaders/XdyXz3-Noise_Holes.md) |

本章学习目标：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

## 本章技术分布

- Shader 数量：46
- 难度范围：1-4
- 角色结构：教程 27，核心 11，案例 4，参考 3，进阶 1
- 预览能力：完整可预览 45，视觉可预览 1
- 整理质量：已深读 36，结构化草稿 10，其他生成/未知 0

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 45 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 44 |
| 技术实现/程序信号/Hash_随机 | 35 |
| 技术实现/程序信号/fBM_多层噪声 | 33 |
| 技术实现/几何生成/SDF_Raymarching | 20 |
| 技术实现/渲染与材质/法线_阴影_AO | 17 |
| 技术实现/程序信号/Voronoi_Cellular | 15 |
| 技术实现/程序信号/Domain Warping | 14 |
| 技术实现/音视频与输入/纹理采样 | 14 |
| 技术实现/运行能力/依赖外部媒体 | 13 |
| 技术实现/渲染与材质/体积渲染 | 11 |
| 技术实现/程序信号/分形_空间折叠 | 9 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D 形状函数、mask 与抗锯齿（16）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #126 Voronoise / Voronoi 与噪声之间的连续泛化函数 | 2 | 教程 | 遍历邻域 feature point 后不只取最近点，也可以按距离权重平均随机值。；u 控制点位 jitter，v 控制权重 sharpness，是很干净的噪声参数化方式。；鼠标… |
| #491 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader | 1 | 教程 | 基础 Voronoi 只需当前 cell 周围 3x3 feature points。；返回距离和 cell ID，可以同时做边界/中心效果和随机配色。；让 feature po… |
| #77 Voronoi - distances / 正确计算 Voronoi 细胞内部距离和边界的教学 shader | 2 | 教程 | 普通 Worley 最近点距离不等于 cell 边界距离，做边线要二次扫描。；特征点、边界、内部等距线可以从同一组距离数据分层着色。；这是高价值基础样本，适合进入“几何距离/程序… |
| #403 Warping - procedural 4 / 经典 2D FBM domain warping 示例 | 3 | 教程 | 嵌套 fbm2 是生成复杂有机纹理的核心模板。；只要多采样两次邻域，就能给纯 2D 噪声加出类似法线/浮雕的方向感。；调色应独立于 warp 结构，便于把同一纹理换成岩浆、木纹、… |
| #906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果 | 1 | 教程 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；Hash、随机、噪声与 fBM：理解 shade… |
| #808 Voronoi - metrics / Voronoi - metrics 相关的程序视觉效果 | 1 | 教程 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；Hash、随机、噪声与 fBM：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。；技术… |

### 读 ShaderToy 工程、拆函数与调试（8）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览、技术实现/程序信号/Hash_随机。 本章目标仍然是：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #22 Hash without Sine / 跨平台 hash 函数工具 shader | 2 | 参考 | 对工具 shader，要把函数签名和命名规则写清楚。；避免 sin(dot()) 类 hash 可以减少跨平台差异。；同一套 hash 可用于图像和音频生成。 |
| #210 Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader | 2 | 参考 | 随机函数评估不能只看数值范围，也要可视化低位 bitplane。；8x4 网格展示 32 位输出能快速暴露坏 hash 的结构性条纹。；PCG/xxhash/TEA 等可作为 G… |
| #431 Noise Lab (3D) / 3D noise lab 教学 shader | 2 | 教程 | 噪声教学条目最好同时展示函数、组合方式和调色结果。；noise_sum_abs 适合火焰/脊线类效果，普通 noise_sum 更适合云。；在球体上展示 3D 噪声，比只看平面纹… |
| #613 Noise - value - 2D / 这是一个 2D value noise 教学 shader | 1 | 教程 | 用 floor / fract 把连续 UV 分解成格点坐标和单元内局部坐标。；对四个格点 hash 值做双线性混合，再用 cubic/quintic 曲线平滑插值权重。；fBM… |
| #637 Noise - gradient - 2D / gradient noise 教学 shader | 1 | 教程 | Gradient noise 的核心不是随机值，而是格点随机方向与局部位移的 dot product。；Perlin-style 离散梯度方向可以避免昂贵三角函数。；同一套分屏展… |
| #652 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader | 2 | 教程 | 3D simplex 的关键是 skew 到 simplex lattice，再只评估 4 个 surflet，比规则网格梯度噪声更适合高维扩展。；每个 octave 使用不同旋… |

### 法线、阴影、AO 与基础光照（4）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #41 Warping - procedural 2 / IQ 的 domain warping 教学型 shader | 3 | 教程 | 简单噪声也能通过多级 domain warp 变复杂。；把中间 warp 向量保留下来，可以同时用于颜色分区和结构判断。；手动差分法线比直接 dFdx/dFdy 慢，但质量更稳定… |
| #117 Warping - procedural 1 / 经典二维域扭曲纹理 | 3 | 教程 | domain warping 的关键是“用噪声坐标去采样另一个噪声”，而不是简单叠加噪声值。；输出 offset o 和二级位移 n 都可参与调色，能显著提升层次。；对 2D 强… |
| #428 Analytic Normals 3D / 3D value noise 解析法线教学 shader | 4 | 教程 | 噪声如果能返回导数，法线、bump、流向和梯度效果都能直接复用。；Raymarch 命中时把距离和法线一起返回，可减少后续重复 map 调用。；iBox 包围体相交能显著减少空射… |
| #441 Quasi Infinite Zoom Voronoi / Voronoi 版 quasi infinite zoom s... | 3 | 核心 | Infinite zoom 可理解为多层 fBm：频率随时间放大，振幅反向衰减，层间错相。；旋转每一层能减少缩放纹理的方向重复。；若要给程序纹理做 bump，可以在主循环内同步计… |

### 多 Pass 管线、反馈 Buffer 与时间累积（3）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览。 本章目标仍然是：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #791 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本 | 4 | 核心 | 对标量噪声场做中心差分，再用 vec2(dy, -dx) 得到二维 curl，可以快速得到涡旋式流向。；用 feedback buffer 积分坐标变形，比单帧 warp 更容易… |
| #741 Noise Flow Lines / 二维噪声流线实时近似方案 | 3 | 核心 | 如果一个噪声值会被多次访问，先做 buffer 预计算，Image pass 只采样结果。；画跨 cell 的线段时，遍历邻近 cell 比遍历全局粒子便宜得多。；短线段连续推进… |
| #235 Dynamism / “噪声梯度的散度”可视化 shader | 4 | 进阶 | 对 fbm 求梯度再求散度，是从普通噪声得到分叉/裂纹图案的强技巧。；多个相位的梯度场放在 RGBA 中，可在后续 pass 混合出复杂颜色层。；径向 blur 不只是后期，它能… |

### 火焰、极光、闪电、等离子与能量线（3）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/音视频与输入/纹理采样。 本章目标仍然是：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #279 Noise animation - Lava / 基于 flow noise 的二维熔岩动画 | 3 | 教程 | 用噪声梯度而不是随机向量场做位移，流动方向会更贴近纹理自身结构。；每个 octave 使用不同主/次速度，可以避免噪声层同步滑动。；mix(bp,p,advection) 是控制… |
| #68 Noise animation - Electric / 二维电场噪声动画 | 3 | 核心 | 双 fbm 位移是生成电流、云纹、能量场的高性价比方法。；对半径取 log 再周期化，可以做无限靠近中心的环形重复。；用 color / field 的倒数式调色能快速制造亮裂缝。 |
| #286 Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader | 3 | 教程 | 归一化位移向量会强化旋涡方向，但也可能牺牲噪声自然性。；对数螺旋遮罩可以把普通流动纹理变成明确的图形主题。；与 Lava 版本对照时，可以学习 flow noise 中“梯度场”… |

### SDF 基元、布尔组合与 Raymarching（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #671 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono... | 4 | 核心 | 可重复 cellular tile 能在很多 3D 表面上替代昂贵 Voronoi，尤其适合只需要“感觉像细胞/岩泡”的材质。；距离场主体可以很简单：上下双平面 + path 扭… |
| #448 Spherical voronoi / 球面 Voronoi 分布算法可视化 | 3 | 教程 | 球面采样可借 cube map face 做局部二维索引，再处理 face wrap。；getPT/wrapCube 是 cube-face 数据结构的关键，可复用于 cube-… |
| #826 Noise 3D Fly Through / 以程序几何为核心的三维 shader | 3 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；Hash、随机、噪声与 fBM：理解 shad… |

### 相机射线与解析几何求交（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #311 1D, 2D & 3D Value Noise / value noise 教学 shader | 2 | 教程 | 同名重载让 NOISE(coord) 可以在 float、vec2、vec3 间自然切换。；教学 shader 应该同时展示原函数和使用场景，方便理解“噪声从数据到材质”的路径。… |
| #283 Noise - value - 3D / MIT 许可的 3D value noise 教程 shader | 2 | 教程 | 3D value noise 的核心是八角点随机值加 smoothstep 三线性插值。；用一半屏显示单层、一半屏显示 fBm，是很好的噪声教学可视化。；integer hash… |

### 云、雾、烟与体积积分（2）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/渲染与材质/体积渲染。 本章目标仍然是：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #453 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle... | 4 | 参考 | 3D 噪声要可平铺，哈希取样点必须按频率周期 mod。；体积云 shape texture 可把低频 Perlin-Worley 和多频 Worley erosion 打包到 R… |
| #25 2D Clouds / 轻量 2D 程序云 shader | 2 | 教程 | 用低频 fbm 扰动 uv，可以让云的整体形状更自然。；abs(noise) 的 ridged 结果很适合做云边、山脊、烟雾卷曲。；云色可以用二次噪声调制，避免白色遮罩直接盖在天… |

## 案例详解

### #22 Hash without Sine / 跨平台 hash 函数工具 shader

- 原站：https://www.shadertoy.com/view/4djSRW
- 深读：[doc](../../../deep-generated/shaders/4djSRW-Hash_without_Sine.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 参考，优先级 97
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、纹理、Cubemap、视频与外部媒体、音乐 FFT、Sound Pass 合成声音、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、依赖音频
- Pass/Input：pass common 1，image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和 sound shader 提供更稳定的伪随机数。

**做法拆解**

有 Common、Image、Sound。Common 中定义了完整 hash 函数族： - hash11 到 hash44 - 命名规则是输出维度 + 输入维度，例如 hash12 表示 float from vec2。 Image pass 把新 hash 和旧 sine hash 并排可视化。Sound pass 也用 hash 生成音频噪声，说明这些函数不仅用于图像，也可用于程序音频。 作者动机是避免不同 GPU/驱动上 sin() hash 精度差异造成不一致。

**独特亮点**

对工具 shader，要把函数签名和命名规则写清楚。；避免 sin(dot()) 类 hash 可以减少跨平台差异。；同一套 hash 可用于图像和音频生成。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#453 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...、#431 Noise Lab (3D) / 3D noise lab 教学 shader、#613 Noise - value - 2D / 这是一个 2D value noise 教学 shader、#637 Noise - gradient - 2D / gradient noise 教学 shader

**边界与注意**

- 视觉输出只是验证图，不适合作为艺术效果库条目。
- 需要后续单独评估统计质量和性能，而不只看截图。

### #210 Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader

- 原站：https://www.shadertoy.com/view/XlGcRh
- 深读：[doc](../../../deep-generated/shaders/XlGcRh-Hash_Functions_for_GPU_Rendering.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 参考，优先级 97
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 GPU hash 函数论文配套可视化 shader。它收集多种常见 hash/RNG 实现，并把输出按 bitplane 或 RGB 形式铺成网格，方便直接观察随机函数的条纹、相关性和位分布质量。

**做法拆解**

Common 文件实现和列出大量 GPU hash/RNG：hashwithoutsine*、pcg3d/pcg4d、TEA、xorshift、wang、xxhash 等。当前输出函数可以在这些候选 hash 之间切换；截图显示的是把 hash 的位或颜色直接铺到屏幕上。 Image pass 的 mainImage 把屏幕分成 8x4 区域，bit = uint(8.0*uv.x) + 8u*uint(4.0*uv.y) 用来选择要看的 bitplane。启用 BITPLANE 时输出某一位的 0/1，启用 COLOR 时把三通道 hash 映射成 RGB；GRID 则叠加黑色分隔线。它的价值在于比较 hash 的空间相关性和低位质量。

**独特亮点**

随机函数评估不能只看数值范围，也要可视化低位 bitplane。；8x4 网格展示 32 位输出能快速暴露坏 hash 的结构性条纹。；PCG/xxhash/TEA 等可作为 GPU 端随机种子的候选库。；shader 教程类条目应记录论文/链接来源，方便后续追溯。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#613 Noise - value - 2D / 这是一个 2D value noise 教学 shader、#637 Noise - gradient - 2D / gradient noise 教学 shader、#652 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader、#885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果

**边界与注意**

- 它是比较/教学工具，不是直接生成某种视觉效果的艺术 shader。
- 具体显示哪个 hash 取决于源码里的返回语句和宏配置。
- 若用于生产，需要结合性能、维度需求和目标平台整型支持再选择函数。

### #311 1D, 2D & 3D Value Noise / value noise 教学 shader

- 原站：https://www.shadertoy.com/view/4dS3Wd
- 深读：[doc](../../../deep-generated/shaders/4dS3Wd-_1D_2D_3D_Value_Noise.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 97
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、解析几何求交、曲线_线段距离、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 value noise 教学 shader。它实现 1D、2D、3D 三个版本的整数格 value noise 和 fbm，并在同一画面里分别展示曲线、平面纹理和三维球体/地面材质效果。

**做法拆解**

文件开头说明 Morgan McGuire，BSD license。hash(float) 和 hash(vec2) 作为基础随机源，noise(float) 在两个整数点之间插值，noise(vec2) 在四个角之间插值，noise(vec3) 用 3D 到 1D 的包装方式减少重复并提升性能。三个 fbm 重载把不同维度的 noise 按 NUM_NOISE_OCTAVES 多层叠加。 mainImage 明确可视化 1D/2D/3D：上左画高度曲线，上右直接显示二维噪声，下半部分做 ray-sphere intersect，把 3D noise 采样在球和地面上，并用位置颜色做简单着色。这个 shader 更像一页可运行教材。

**独特亮点**

同名重载让 NOISE(coord) 可以在 float、vec2、vec3 间自然切换。；教学 shader 应该同时展示原函数和使用场景，方便理解“噪声从数据到材质”的路径。；3D noise 可先通过简单几何映射验证，再迁移到云、岩石、皮肤等复杂材质。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#283 Noise - value - 3D / MIT 许可的 3D value noise 教程 shader、#117 Warping - procedural 1 / 经典二维域扭曲纹理、#431 Noise Lab (3D) / 3D noise lab 教学 shader、#613 Noise - value - 2D / 这是一个 2D value noise 教学 shader

**边界与注意**

- 源码声明 BSD license。
- 这是基础函数库/教材型条目，不应按完整视觉作品来分类。

### #41 Warping - procedural 2 / IQ 的 domain warping 教学型 shader

- 原站：https://www.shadertoy.com/view/lsl3RH
- 深读：[doc](../../../deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、Domain Warping、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览、反馈 Buffer、流体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。

**做法拆解**

单 Image pass，无输入。noise 故意很简单，只是 sin(p.x)*sin(p.y)；复杂度来自多层 fbm 和 domain warping。func 先给坐标加轻微时间扰动，再用 fbm4_2 得到第一层 offset o，之后用 fbm6_2(3.0*o) 得到第二层扭曲 n，最后在 1.8*q + 6.0*n 上采样 fbm 并根据 n.x 调整对比度。 着色不是直接显示 f：它根据 f、on.zw 的长度和 on.y 混合多组颜色，再手动计算导数法线，用一盏斜向光给纹理加凹凸感，最后反相和平方增强柔和亮部。

**独特亮点**

简单噪声也能通过多级 domain warp 变复杂。；把中间 warp 向量保留下来，可以同时用于颜色分区和结构判断。；手动差分法线比直接 dFdx/dFdy 慢，但质量更稳定。；反相和平方可以把暗纹理变成柔和纸面/液体感。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#117 Warping - procedural 1 / 经典二维域扭曲纹理、#791 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本、#535 Rounded Voronoi Borders / 圆角 Voronoi 边界材质、#681 Blocks / 纹理化二维 Voronoi 方块 shader

**边界与注意**

- 作者注释声明了严格教育用途限制，本地文档只用于理解。
- 不是真实流体模拟，不保存速度/压力状态。
- 输出是抽象纹理，语义对象弱。

### #117 Warping - procedural 1 / 经典二维域扭曲纹理

- 原站：https://www.shadertoy.com/view/4s23zz
- 深读：[doc](../../../deep-generated/shaders/4s23zz-Warping_-_procedural_1.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、Domain Warping、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览、反馈 Buffer、流体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。

**做法拆解**

单 Image pass，是 IQ 域扭曲教程条目。fbm4 和 fbm6 提供不同层数的噪声，fbm4_2/fbm6_2 把两个不同偏移的 fbm 组合成二维向量场。func 是核心：先轻微时间扰动坐标 q，再用低频 fbm 得到 offset o，用 o 的高频 fbm 得到二级位移 n，最后在 q + 2*n + 1 上重新采样得到强度 f。 颜色阶段不是直接显示 f，而是混合底色、f、dot(n,n)、o.y 和 abs(n.x)+abs(n.y)，再通过差分估计法线，做一个 2.5D 的光照感。最终取反、平方、调色，得到浅色浮雕般的程序纹理。

**独特亮点**

domain warping 的关键是“用噪声坐标去采样另一个噪声”，而不是简单叠加噪声值。；输出 offset o 和二级位移 n 都可参与调色，能显著提升层次。；对 2D 强度场做差分法线，可以让平面纹理有浮雕光照感。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#41 Warping - procedural 2 / IQ 的 domain warping 教学型 shader、#681 Blocks / 纹理化二维 Voronoi 方块 shader、#535 Rounded Voronoi Borders / 圆角 Voronoi 边界材质、#94 Base warp fBM / domain-warped fBM 基础纹理

**边界与注意**

- 源码头部明确禁止用于训练 AI 模型；本文档仅作本地理解与教育分析。
- 不是反馈流体，所有流动感都来自坐标扭曲和时间扰动。
- 作为教程条目很强，但语义对象很弱，分类时应归入 procedural texture/domain warping。

### #126 Voronoise / Voronoi 与噪声之间的连续泛化函数

- 原站：https://www.shadertoy.com/view/Xd23Dh
- 深读：[doc](../../../deep-generated/shaders/Xd23Dh-Voronoise.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、鼠标、Blur_Gaussian_Bokeh、Domain Warping、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Voronoi 与噪声之间的连续泛化函数。它对邻近网格 feature point 的随机值按距离加权平均，并用两个参数控制点的抖动程度和距离权重尖锐度，从而在细胞噪声、平滑噪声和 Voronoi 感之间过渡。

**做法拆解**

单 Image pass，是 IQ 对 cell noise、Perlin noise、Voronoi 的泛化演示。hash3 给每个网格点生成二维偏移和一个随机值。voronoise(p,u,v) 会遍历当前格子周围 5x5 邻域，计算 jittered feature point 到采样点的距离，并用一个随 v 变化的幂权重 k 做加权平均。 参数 u 控制 feature point 在格子内的偏移量，从规则格到强随机；参数 v 控制权重尖锐程度，从接近 cell/Voronoi 到更平滑的噪声。mainImage 默认让两个参数随时间变化，鼠标按下时可手动控制。

**独特亮点**

遍历邻域 feature point 后不只取最近点，也可以按距离权重平均随机值。；u 控制点位 jitter，v 控制权重 sharpness，是很干净的噪声参数化方式。；鼠标映射参数空间适合做程序纹理教学/调参界面。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#734 Soap bubbles 2D / 绿色背景上的多层透明肥皂泡、#906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果、#286 Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader、#474 Fractal Tiling / 六层随机 cell tiling

**边界与注意**

- 这是基础噪声函数演示，没有场景或材质语义。
- 5x5 邻域比简单 value noise 或 classic Voronoi 更贵。
- 输出是单通道灰度，实际美术使用还需要调色、域扭曲或分层。

### #283 Noise - value - 3D / MIT 许可的 3D value noise 教程 shader

- 原站：https://www.shadertoy.com/view/4sfGzS
- 深读：[doc](../../../deep-generated/shaders/4sfGzS-Noise_-_value_-_3D.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、解析几何求交、SDF_Raymarching、纹理采样、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平面上对比单层 3D value noise 与多层 fBm 的颗粒和平滑效果。

**做法拆解**

源码是 3D value noise 实现对比。顶部 METHOD 可选 0 integer hash、1 float hash、2 texture LUT。注释解释了 WebGL 1 时代 float hash 容易因平台/驱动/GPU 组合导致不同 aliasing，WebGL 2 integer hash 或 texture LUT 更稳。noise(vec3) 对 3D lattice 取八个角点值，并用 cubic smooth 的 f=f*f*(3-2*f) 做三线性插值。 画面中左半屏 p.x<0.0 直接显示单次 noise(16*pos)，右半屏则用旋转矩阵 m 叠四层 fBm。球和平面是解析 raytrace，不是 raymarch；它们只是承载噪声的测试表面。

**独特亮点**

3D value noise 的核心是八角点随机值加 smoothstep 三线性插值。；用一半屏显示单层、一半屏显示 fBm，是很好的噪声教学可视化。；integer hash 或 LUT 比早期 float hash 更跨平台稳定。；简单 sphere/plane raytrace 足以做材质噪声验证。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#311 1D, 2D & 3D Value Noise / value noise 教学 shader、#802 A faster triangle noise / A faster triangle noise 相关的程序视觉效果、#448 Spherical voronoi / 球面 Voronoi 分布算法可视化、#734 Soap bubbles 2D / 绿色背景上的多层透明肥皂泡

**边界与注意**

- 源码标注 MIT License，需要保留版权和许可声明。
- 这是基础噪声算法，不是最终材质或场景。
- 分类时应作为 procedural noise reference / value noise 3D。

### #431 Noise Lab (3D) / 3D noise lab 教学 shader

- 原站：https://www.shadertoy.com/view/4sc3z2
- 深读：[doc](../../../deep-generated/shaders/4sc3z2-Noise_Lab_3D_.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、云、雾、烟与体积积分、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、音乐 FFT、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 3D noise lab 教学 shader。它在同一场景中实现 value/perlin/simplex noise，并展示普通累加、绝对值累加、sin 变体等组合如何生成云、火、大理石和球体纹理。

**做法拆解**

单 Image pass，无外部资源。代码实现 value_noise、perlin_noise、simplex_noise，再用 noise_sum、noise_sum_abs、noise_sum_abs_sin 组合成不同风格。draw_simple、draw_cloud、draw_fire、draw_marble 把同一噪声值映射成不同材质色。 map 定义一个球体，marching 做最多 50 步的 sphere tracing，命中后根据屏幕象限选择噪声组合和调色函数；draw_circle_outline 与红色分割线用于教学界面。

**独特亮点**

噪声教学条目最好同时展示函数、组合方式和调色结果。；noise_sum_abs 适合火焰/脊线类效果，普通 noise_sum 更适合云。；在球体上展示 3D 噪声，比只看平面纹理更容易看出体积连续性。；分屏对照是知识库截图的好格式。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#68 Noise animation - Electric / 二维电场噪声动画、#613 Noise - value - 2D / 这是一个 2D value noise 教学 shader、#637 Noise - gradient - 2D / gradient noise 教学 shader、#802 A faster triangle noise / A faster triangle noise 相关的程序视觉效果

**边界与注意**

- 画面是教学面板，不是最终产品级材质。
- 只展示固定几个 noise 组合，缺少频谱/导数/过滤分析。
- 不同象限共享相机和球体，单个效果的最佳参数没有单独优化。

### #453 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...

- 原站：https://www.shadertoy.com/view/3dVXDc
- 深读：[doc](../../../deep-generated/shaders/3dVXDc-Tileable_Perlin-Worley_3D.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：4 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、鼠标、fBM_多层噪声、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个用于体积云的 tileable 3D Perlin-Worley noise 生成器和诊断视图。它把多个三维噪声通道打包到 2D buffer 的 RGBA 中，通过鼠标切换切片，展示 Perlin-Worley 主体形状和高频 Worley 侵蚀纹理如何组合成云体密度。

**做法拆解**

Common 是核心，包含 tileable 版本的 gradientNoise、worleyNoise、perlinfbm、worleyFbm 和 remap。tileable 的关键是对网格点和 neighbor id 使用 mod(..., freq)，让三维噪声在频率周期处闭合。 Buffer A 把 3D 噪声的一个切片写进 RGBA：r 是 Perlin-Worley，g/b/a 是三档 Worley FBM。鼠标 y 方向选择 128 层切片之一。Image pass 读取 Buffer A，把五种结果横向排列：第一列显示 r，中间三列显示 g/b/a，最后用 wfbm 重映射 perlinWorley 并加 coverage 阈值，模拟 GPU Pro / Horizon Zero Dawn 风格的体积云 shape texture。

**独特亮点**

3D 噪声要可平铺，哈希取样点必须按频率周期 mod。；体积云 shape texture 可把低频 Perlin-Worley 和多频 Worley erosion 打包到 RGBA。；诊断 shader 应直接并排展示中间通道，方便调参。；鼠标切片浏览是检查 3D texture 连续性和 tile seam 的低成本方法。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#653 Swirly Thing / Curl noise 纹理流动 shader、#671 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...、#431 Noise Lab (3D) / 3D noise lab 教学 shader、#791 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本

**边界与注意**

- 这里展示的是噪声切片，不包含真实体积 raymarch 和光照。
- Shadertoy 只有 2D buffer，不能直接替代生产管线中的 3D texture asset。
- 频率、coverage 和 remap 阈值固定，作为云系统还需要天气图、高度剖面和光照模型。

### #491 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader

- 原站：https://www.shadertoy.com/view/MslGD8
- 深读：[doc](../../../deep-generated/shaders/MslGD8-Voronoi_-_basic.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：1 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个最小 2D Voronoi/Worley 教学 shader。它遍历 3x3 邻域找最近 feature point，返回距离和 cell ID，并用动画 feature point、palette 和距离衰减生成彩色细胞图案。

**做法拆解**

单 Image pass，无外部输入。hash(vec2) 把 cell ID 映射成二维随机点。voronoi 对当前坐标 x 取 floor/fract，遍历 3x3 邻域，计算每个 feature point 到当前点的平方距离。feature point 不是静态 o，而是 0.5+0.5*sin(iTime+TAU*o)，所以点会在 cell 内周期运动。 函数返回两个值：最近距离 sqrt(m.x) 和 cell id 的简单编码 m.y+m.z。主函数用 (14+6*sin(.2*time))*p 控制整体频率，再用 cell id 走 cosine palette。颜色乘 1-.4*d^2 做中心到边界的衰减，并在 c.x<.09 附近减色，画出 feature point 黑点。

**独特亮点**

基础 Voronoi 只需当前 cell 周围 3x3 feature points。；返回距离和 cell ID，可以同时做边界/中心效果和随机配色。；让 feature point 在 cell 内用 sin 动起来，可以保持拓扑变化但不需要重新生成数据。；用距离直接调暗 cell 边缘，是最便宜的体积感处理。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#634 Rorschach test / 镜像阈值噪声生成墨迹图案的 shader、#474 Fractal Tiling / 六层随机 cell tiling、#106 Digital Brain / Voronoi 科技网络纹理、#126 Voronoise / Voronoi 与噪声之间的连续泛化函数

**边界与注意**

- 只计算最近点距离，没有第二近距离，所以不能直接画准确 cell border。
- cell id 用 o.x+o.y 编码，可能有颜色碰撞。
- 作为基础教程很清晰，但复杂纹理需要增加 F2、边界距离或多层噪声。

### #613 Noise - value - 2D / 这是一个 2D value noise 教学 shader

- 原站：https://www.shadertoy.com/view/lsf3WH
- 深读：[doc](../../../deep-generated/shaders/lsf3WH-Noise_-_value_-_2D.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：1 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：读 ShaderToy 工程、拆函数与调试、曲线_线段距离、Domain Warping、fBM_多层噪声、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

这是一个 2D value noise 教学 shader：左边展示单层 value noise 的块状插值结果，右边展示相同噪声函数经过 4 层 fBM 后的自然纹理效果。代码短、依赖少，特别适合学习程序噪声从格点 hash 到平滑插值再到多尺度叠加的完整路径。

**做法拆解**

单 Image pass，无外部媒体输入。核心函数只有 hash、noise 和 mainImage。 hash 把整数格点坐标映射到 -1 到 1 的伪随机值；noise 对 floor(p) 周围四个格点采样，并用 fract(p) 得到的局部坐标做 cubic 或 quintic 平滑插值。METHOD 宏可在整数 hash 和旧式 float hash 之间切换，INTERPOLANT 宏可在 cubic 与 quintic 插值之间切换。 mainImage 先把像素坐标归一化并做宽高比校正，再加上 iTime*0.25 让纹理缓慢平移。p.x < 0.6 的区域直接采样 noise(32.0*uv)，右侧则把 uv 放大后用旋转缩放矩阵连续变换，按 0.5、0.25、0.125、0.0625 权重累加 4 层噪声。中间竖线用 smoothstep 压暗，作为可视化分隔。

**独特亮点**

用 floor / fract 把连续 UV 分解成格点坐标和单元内局部坐标。；对四个格点 hash 值做双线性混合，再用 cubic/quintic 曲线平滑插值权重。；fBM 不一定需要高质量 gradient noise，value noise 多层叠加后也能快速得到可用的自然纹理。；对 octave 坐标使用旋转缩放矩阵，能减少重复方向感和格子纹理感。；教学型 shader 可以用左右分屏直接展示“基础信号”和“组合结果”的差异。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#637 Noise - gradient - 2D / gradient noise 教学 shader、#652 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader、#431 Noise Lab (3D) / 3D noise lab 教学 shader、#885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果

**边界与注意**

- 这是灰度噪声教学，不包含材质、法线、光照或完整场景构图。
- 左侧单层 value noise 有明显块状感，直接用于自然材质时通常需要 fBM、domain warp 或后续滤波。
- hash 注释里也提示它不是生产级随机函数，移植到严肃内容时应换成更稳定的 hash。

### #637 Noise - gradient - 2D / gradient noise 教学 shader

- 原站：https://www.shadertoy.com/view/XdXGW8
- 深读：[doc](../../../deep-generated/shaders/XdXGW8-Noise_-_gradient_-_2D.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：1 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：读 ShaderToy 工程、拆函数与调试、Domain Warping、fBM_多层噪声、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Noise - gradient - 2D 是一个 gradient noise 教学 shader。它用格点随机梯度向量和局部位移点积生成连续噪声，并展示单层 noise 与 4 octave fBM 的差异。适合和 lsf3WH 的 value noise 成对学习，理解程序噪声质量与计算成本之间的权衡。

**做法拆解**

单 Image pass，无外部输入。grad(ivec2 z) 对格点生成随机梯度方向，默认使用 Perlin-style 的 8 个离散方向，也保留了用 cos/sin 生成随机向量的替代分支。noise(vec2 p) 找到当前点所在格子，对四个角点分别计算随机梯度与局部位移向量的 dot product，再用 cubic smoothstep 插值。 mainImage 的展示逻辑与 value noise 对照条目一致。左侧直接显示 noise(32.0*uv)，右侧用旋转缩放矩阵把同一 noise 叠成 4 层 fBM。iTime*0.25 让纹理缓慢平移，便于观察信号连续性。 和 value noise 相比，它不是在格点存随机标量再插值，而是在格点存随机方向，并根据采样点相对角点的位置做投影。因此单层图案更少棋盘块感，但成本也更高。

**独特亮点**

Gradient noise 的核心不是随机值，而是格点随机方向与局部位移的 dot product。；Perlin-style 离散梯度方向可以避免昂贵三角函数。；同一套分屏展示方式能快速比较 value noise、gradient noise 和 fBM。；octave 之间使用旋转缩放矩阵，能降低轴向重复和网格感。；噪声教学条目应记录“基础信号”和“fBM 组合”两层用途。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#613 Noise - value - 2D / 这是一个 2D value noise 教学 shader、#652 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader、#431 Noise Lab (3D) / 3D noise lab 教学 shader、#885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果

**边界与注意**

- 只输出灰度噪声，没有展示如何接材质、法线、domain warp 或地形高度。
- 使用 cubic 插值，源码也提示可以换成 quintic smoothstep 获得更平滑导数。
- 不是完整现代 Perlin/Simplex 噪声库，只是最小教学实现。

### #652 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader

- 原站：https://www.shadertoy.com/view/XsX3zB
- 深读：[doc](../../../deep-generated/shaders/XsX3zB-3d_simplex_noise.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit_noise_reference）
- 技术标签：读 ShaderToy 工程、拆函数与调试、Domain Warping、fBM_多层噪声、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

MIT 许可的 3D simplex noise 教学 shader。它完整实现 random3、skew/unskew、四面体 surflet 权重和 4 octave fractal simplex，对比展示基础 simplex 与旋转 octave fBM，是程序噪声模块的基础参考。

**做法拆解**

这是 single image pass 的 3D simplex noise reference，源码注释完整，已声明 MIT License。核心算法是把 3D 点 skew 到 simplex lattice，选择当前四面体的 4 个 surflet，计算梯度点积和衰减权重，最后求和。 关键路径： - random3(c) 用 hash 生成落在 [-0.5,+0.5]^3 的伪随机梯度向量。 - 常量 F3=1/3、G3=1/6 是 3D simplex skew/unskew 参数。 - simplex3d(p) 先计算 skewed cell s 和局部坐标 x，再用 step() 决定四面体内的 i1 / i2 顶点顺序。 - 四个 surflet 的相对坐标 x/x1/x2/x3 分别计算 w=max(0.6-dot(x,x),0)，再做四次方衰减。 - 每个 surflet 将 random3(vertex) 与局部向量 dot，乘以 w^4 后求和，最后乘 52 归一到可用范围。 - simplex3d_fractal(m) 叠加 4 个 octave，并对前三个 octave 使用不同旋转矩阵，降低方向性 artifact。 - mainImage() 左侧显示 simplex3d(p3*32.0)，右侧显示 simplex3d_fractal(p3*8.0+8.0)，iTime 作为 z 轴推进让纹理随时间流动。 这个样本适合学习“无纹理程序噪声函数”的可移植写法，尤其适合给地形、云、烟、材质扰动和 domain warp 当基础模块。 Pass 结构如下： | Pass | Type | …

**独特亮点**

3D simplex 的关键是 skew 到 simplex lattice，再只评估 4 个 surflet，比规则网格梯度噪声更适合高维扩展。；每个 octave 使用不同旋转矩阵，可以降低 fBM 中的轴向条纹。；将时间作为第三维输入，比直接平移 2D noise 更容易获得连续动画。；教学/库函数类 shader 应保留注释和测试画面，方便在后续项目中直接验证移植是否正确。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#613 Noise - value - 2D / 这是一个 2D value noise 教学 shader、#637 Noise - gradient - 2D / gradient noise 教学 shader、#885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果、#431 Noise Lab (3D) / 3D noise lab 教学 shader

**边界与注意**

- 这是算法参考，不含 band-limiting、derivative 输出、tileable 版本或 4D 扩展。
- 原文说明该 vec4 surflet 写法不能直接扩到 4D，因为 4D simplex 需要 5 个 surflet。
- 右侧 fBM 只是 4 octave 示例；实际地形/云需要按频率、振幅和 domain warp 重新调参。

### #77 Voronoi - distances / 正确计算 Voronoi 细胞内部距离和边界的教学 shader

- 原站：https://www.shadertoy.com/view/ldl3W8
- 深读：[doc](../../../deep-generated/shaders/ldl3W8-Voronoi_-_distances.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个正确计算 Voronoi 细胞内部距离和边界的教学 shader。它先找到最近特征点，再用最近点与邻居点的中垂线计算 cell 内部到边界的真实距离，从而得到不退化的灰色等距线和精确黄色边界。

**做法拆解**

单 Image pass，MIT 许可证。voronoi 不是只求最近点距离，而是两阶段。第一阶段在 3x3 邻域找最近特征点 mr。第二阶段再扫描邻域，对每个其他特征点构造两点中垂线，并计算当前点到 cell 边界的正确 interior distance。 mainImage 用 c.x 画内部等距线和边界，用 c.yz 画特征点。ANIMATE 会让随机点随时间在格子内移动，所以边界会活起来。

**独特亮点**

普通 Worley 最近点距离不等于 cell 边界距离，做边线要二次扫描。；特征点、边界、内部等距线可以从同一组距离数据分层着色。；这是高价值基础样本，适合进入“几何距离/程序纹理”知识库。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#126 Voronoise / Voronoi 与噪声之间的连续泛化函数、#885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果、#906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果、#808 Voronoi - metrics / Voronoi - metrics 相关的程序视觉效果

**边界与注意**

- 只展示 2D Voronoi，不包含三维或多层材质。
- 输入使用噪声纹理；也提供了可替换的纯程序 hash 注释。
- 重点是数学正确性，不是美术完整场景。

### #94 Base warp fBM / domain-warped fBM 基础纹理

- 原站：https://www.shadertoy.com/view/tdG3Rd
- 深读：[doc](../../../deep-generated/shaders/tdG3Rd-Base_warp_fBM.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、纹理采样、Domain Warping、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 domain-warped fBM 基础纹理。它用嵌套 fbm 反复扭曲采样坐标，让普通 value noise 变成流动的粉紫云雾/液体纹理，并用自定义 colormap 映射成高饱和色块。

**做法拆解**

单 Image pass。前半段是 rose 风格 colormap，把 0..1 标量映射为粉紫色。noise 是普通 value noise，fbm 用旋转矩阵 mtx 叠加多层噪声，其中第一层和最后一层随时间变化。 核心 pattern(p) 是 IQ warp fBM 的基本形式：fbm(p + fbm(p + fbm(p)))，也就是用 fbm 的结果继续偏移下一层 fbm 的采样坐标。最终 shade 直接进 colormap。

**独特亮点**

fbm(p + fbm(p + fbm(p))) 是生成柔软有机纹理的经典结构。；噪声坐标每层旋转能减少轴向网格感。；先输出标量 shade，再独立套 colormap，便于复用到不同主题。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#25 2D Clouds / 轻量 2D 程序云 shader、#117 Warping - procedural 1 / 经典二维域扭曲纹理、#613 Noise - value - 2D / 这是一个 2D value noise 教学 shader、#637 Noise - gradient - 2D / gradient noise 教学 shader

**边界与注意**

- 只生成 2D 纹理，不含几何、光照或材质法线。
- 配色强烈，作为数据库样本应归到“warp noise texture”，不要误判为具体物体。
- 代码来自教学/基础模板，价值在技巧而非成品场景。

### #324 noise distributions / 随机分布教学 shader

- 原站：https://www.shadertoy.com/view/4ssXRX
- 深读：[doc](../../../deep-generated/shaders/4ssXRX-noise_distributions.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、Blur_Gaussian_Bokeh、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个随机分布教学 shader。它比较均匀随机、两个样本平均、四个样本平均和八个样本平均产生的纹理与直方图，展示如何从 uniform noise 构造 triangular/近似 Gaussian noise。

**做法拆解**

代码先实现 PCG 风格的 pcg2d/pcg3d，再包装成 nrand 均匀随机。n1rand 直接返回一个均匀样本；n2rand 平均两个样本得到三角分布倾向；n4rand、n8rand 平均更多独立样本，按中心极限定理逐步接近高斯形。n4rand_ss 还给出 Box-Muller 风格的替代高斯写法。 histogram 通过多次采样统计每个区间的命中数量，下半区画柱状图。主函数按屏幕横向四栏选择 n1/n2/n4/n8，同一 shader 同时展示纹理观感和统计分布。描述里还提到它和 banding in games 的材料相关，说明用途偏 dithering/noise 设计。

**独特亮点**

对噪声算法，画直方图比只看纹理更能说明分布差异。；多个独立均匀样本求平均是构造近似高斯噪声的直观方法。；这种条目应归为“随机数/分布/抖动基础”，不是普通灰度纹理。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#403 Warping - procedural 4 / 经典 2D FBM domain warping 示例、#906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果、#441 Quasi Infinite Zoom Voronoi / Voronoi 版 quasi infinite zoom s...、#927 Beautypi / Beautypi 相关的程序视觉效果

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 统计直方图是有限采样估计，画面会随时间/seed 有轻微变化。

### #885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/Msf3WH
- 深读：[doc](../../../deep-generated/shaders/Msf3WH-Noise_-_simplex_-_2D.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：1 / 教程，优先级 95
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：读 ShaderToy 工程、拆函数与调试、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、fBM_多层噪声、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Noise - simplex - 2D 是一个Noise - simplex - 2D 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 hash、mainImage、noise 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding。 - GLSL 行数：74 - GLSL 字节数：2908 - 主要函数名：hash, mainImage, noise - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 19 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 3 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 hash、mainImage、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/分形_空间折叠 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；Hash、随机、噪声与 fBM：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/fBM_多层噪声

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#613 Noise - value - 2D / 这是一个 2D value noise 教学 shader、#637 Noise - gradient - 2D / gradient noise 教学 shader、#652 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader、#802 A faster triangle noise / A faster triangle noise 相关的程序视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-Msf3WH-Noise_-_simplex_-_2D/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 hash、mainImage、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/分形_空间折叠 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #403 Warping - procedural 4 / 经典 2D FBM domain warping 示例

- 原站：https://www.shadertoy.com/view/MdSXzz
- 深读：[doc](../../../deep-generated/shaders/MdSXzz-Warping_-_procedural_4.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、Domain Warping、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个经典 2D FBM domain warping 示例。它用多层噪声向量扭曲采样坐标，再通过邻域差分生成高光边缘，得到红铜色的流动程序纹理。

**做法拆解**

单 Image pass，无外部资源。hash、noise 和 fbm 构建基础 value noise，fbm2 返回两个相关噪声通道。map 的核心是嵌套 domain warp：p + fbm2(2.0*(p + fbm2(4.0*p))) 一类结构让坐标被多级噪声场反复扭曲。 mainImage 对当前点和两个偏移点分别调用 map，用灰度差近似梯度/高光，从而让 2D 纹理有类似浮雕的边缘亮线。

**独特亮点**

嵌套 fbm2 是生成复杂有机纹理的核心模板。；只要多采样两次邻域，就能给纯 2D 噪声加出类似法线/浮雕的方向感。；调色应独立于 warp 结构，便于把同一纹理换成岩浆、木纹、云图或金属。；低行数 shader 适合沉淀为“domain warping 最小范式”。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果、#741 Noise Flow Lines / 二维噪声流线实时近似方案、#634 Rorschach test / 镜像阈值噪声生成墨迹图案的 shader、#117 Warping - procedural 1 / 经典二维域扭曲纹理

**边界与注意**

- 没有真实几何深度，所有凹凸都来自图像梯度错觉。
- 版权标记含再分发限制，训练/公开素材要过滤。
- 参数高度耦合，轻微缩放或时间速度变化会改变整体纹理尺度。

### #428 Analytic Normals 3D / 3D value noise 解析法线教学 shader

- 原站：https://www.shadertoy.com/view/XttSz2
- 深读：[doc](../../../deep-generated/shaders/XttSz2-Analytic_Normals_3D.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching、解析几何求交、SDF_Raymarching、2D SDF 图形、抗锯齿、色调映射、fBM_多层噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 3D value noise 解析法线教学 shader。它在噪声函数中同时计算值和导数，把 fBm 的导数一路传到 raymarch 命中结果，从而避免每个像素再用多次 map 中心差分求法线。

**做法拆解**

单 Image pass，源码标注 MIT License。noised 是核心：它返回 vec4(value, derivative.xyz)，在计算 3D value noise 时同时解析求出平滑插值函数的导数。fbmd 叠加 8 层 noise，并同步累加每层导数；map 把 noise distance 与 sdBox 裁切距离比较，返回距离以及可直接使用的法线/导数方向。 interesect 先用 iBox 做盒体包围相交，再在盒内最多 128 步 raymarch。命中后默认直接使用 marching 返回的 tnor.yzw 作为法线，不再调用中心差分 calcNormal。SHOW_NUMERICAL_NORMALS 宏可切换到数值法线作对比。calcAO 用 32 个 spherical Fibonacci 方向采样环境遮蔽，最后用 Fresnel、高光和 gamma 形成当前岩块效果。

**独特亮点**

噪声如果能返回导数，法线、bump、流向和梯度效果都能直接复用。；Raymarch 命中时把距离和法线一起返回，可减少后续重复 map 调用。；iBox 包围体相交能显著减少空射线 marching。；Spherical Fibonacci 方向适合做少量均匀 AO 采样。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#448 Spherical voronoi / 球面 Voronoi 分布算法可视化、#791 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本、#671 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...、#41 Warping - procedural 2 / IQ 的 domain warping 教学型 shader

**边界与注意**

- 解析法线只覆盖可解析求导的噪声部分；复杂 boolean、min/max 和裁切边界仍可能有不连续。
- 数值法线更容易做过滤抗锯齿，源码注释也提醒 analytic normal 并非总是更好。
- 这是 noise distance 教学，不是完整岩石材质或通用几何建模方案。

### #791 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本

- 原站：https://www.shadertoy.com/view/mlsSWH
- 深读：[doc](../../../deep-generated/shaders/mlsSWH-Visualizing_Curl_Noise.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：4 / 核心，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_feedback_simulation）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、流体、粒子、反应扩散与元胞自动机、法线、阴影、AO 与基础光照、SDF_Raymarching、纹理采样、抗锯齿、色调映射、Domain Warping
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

Visualizing Curl Noise 是一个“curl 场驱动坐标反馈”的视觉化样本。它不是 Navier-Stokes 流体，而是用 procedural noise 的二维 curl 推动上一帧纹理做 domain warp，再把结果当高度图打光。适合作为学习 curl noise、反馈积分、bump/curvature shading 的条目。

**做法拆解**

代码结构为 self-feedback Buffer A + Image，复杂度为 medium。Buffer A 生成并积分被 curl 场扭曲的颜色纹理，Image 把该纹理当高度图做法线、曲率和电影式红蓝补光。 主要技术归类为：curl noise、procedural fBm、domain warping、feedback integration、height-to-normal bump mapping、curvature shading、blue-noise jittered sampling、colored rim/highlight lighting。 - GLSL 行数：387 - GLSL 字节数：13968 - 主要函数名：fBm, flow, getHeight, hash33, mainImage, rot2, tetraNoise, tx2D - bufferReads: 0 - textureSamples: 9 - loops: 1 - noiseMentions: 34 - raymarchMentions: 1 - sdfMentions: 0 - lightingMentions: 3 - derivativeMentions: 5 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png<br>1:texture /media/a/cb49c003b45…

**独特亮点**

对标量噪声场做中心差分，再用 vec2(dy, -dx) 得到二维 curl，可以快速得到涡旋式流向。；用 feedback buffer 积分坐标变形，比单帧 warp 更容易形成长丝带和历史轨迹。；把反馈纹理当高度图二次打光，可以把平面纹理做成浮雕材质。；用 blue-noise/随机纹理扰动高度采样距离，可以减少规则采样带来的条纹。；曲率项 center*4-neighborSum 是低成本强化沟壑/脊线的办法。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#741 Noise Flow Lines / 二维噪声流线实时近似方案、#653 Swirly Thing / Curl noise 纹理流动 shader、#734 Soap bubbles 2D / 绿色背景上的多层透明肥皂泡、#41 Warping - procedural 2 / IQ 的 domain warping 教学型 shader

**边界与注意**

- 视觉上像流体，但没有速度/压力守恒，不能当物理解算参考。
- 强依赖上一帧 feedback；静态首帧不能代表最终形态，需要运行若干帧后观察。
- Image 的随机纹理输入只是辅助采样抖动，不是主要视觉来源。

### #802 A faster triangle noise / A faster triangle noise 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/4t2SDh
- 深读：[doc](../../../deep-generated/shaders/4t2SDh-A_faster_triangle_noise.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 94
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：读 ShaderToy 工程、拆函数与调试、SDF_Raymarching、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

A faster triangle noise 是一个A faster triangle noise 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 histogram、mainImage、n1rand、n2rand、n2rand_faster 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：lighting-materials: lighting / material shading。 - GLSL 行数：206 - GLSL 字节数：5135 - 主要函数名：histogram, mainImage, n1rand, n2rand, n2rand_faster, n3rand, n4rand, n4rand_inv, nrand, remap, truncate - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 2 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 histogram、mainImage、n1rand、n2rand、n2rand_faster、n3rand 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；Hash、随机、噪声与 fBM：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Hash_随机

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#431 Noise Lab (3D) / 3D noise lab 教学 shader、#885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果、#613 Noise - value - 2D / 这是一个 2D value noise 教学 shader、#637 Noise - gradient - 2D / gradient noise 教学 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000131-4t2SDh-A_faster_triangle_noise/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 histogram、mainImage、n1rand、n2rand、n2rand_faster、n3rand 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/ldB3zc
- 深读：[doc](../../../deep-generated/shaders/ldB3zc-Voronoi_-_smooth.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：1 / 教程，优先级 94
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、Bloom_Glow、色调映射、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Voronoi - smooth 是一个Voronoi - smooth 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、Voronoi / cellular、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 hash1、hash2、mainImage、voronoi 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；postprocess: postprocess / screen filter。 - GLSL 行数：76 - GLSL 字节数：3247 - 主要函数名：hash1, hash2, mainImage, voronoi - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 5 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 hash1、hash2、mainImage、voronoi 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；Hash、随机、噪声与 fBM：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#927 Beautypi / Beautypi 相关的程序视觉效果、#944 Snowy / 程序化自然地形或植被场景、#126 Voronoise / Voronoi 与噪声之间的连续泛化函数、#885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000121-ldB3zc-Voronoi_-_smooth/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 hash1、hash2、mainImage、voronoi 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #279 Noise animation - Lava / 基于 flow noise 的二维熔岩动画

- 原站：https://www.shadertoy.com/view/lslXRS
- 深读：[doc](../../../deep-generated/shaders/lslXRS-Noise_animation_-_Lava.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、流体、粒子、反应扩散与元胞自动机、纹理采样、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个基于 flow noise 的二维熔岩动画。它用噪声梯度构造旋转位移场，让每个 octave 独立漂移和被平流，再用 ridged 噪声与红橙调色生成翻滚的暗色熔岩表面。

**做法拆解**

这是 nimitz 的 flow noise 实验之一。gradn 通过纹理噪声的差分估计二维梯度，flow 在 6 个 octave 中分别推进坐标：主坐标 p 慢速流动，基础坐标 bp 以另一速度移动，再用旋转后的梯度场 gr 对 p 做位移。每个 octave 的噪声被 sin(noise(p)*7.) 变成 ridged/火焰状亮暗，再按 1/z 累加。 关键是注释里的 blend factor：p = mix(bp,p,.77) 把被位移的系统和基础系统混回去，等价于控制 advection 强度。最后 vec3(.2,.07,.01)/rz 和 pow 调色把高值/低值映射成暗红熔岩纹理。

**独特亮点**

用噪声梯度而不是随机向量场做位移，流动方向会更贴近纹理自身结构。；每个 octave 使用不同主/次速度，可以避免噪声层同步滑动。；mix(bp,p,advection) 是控制 flow noise 粘性和方向感的关键旋钮。；倒数调色 base/rz 很适合把暗底噪声变成发光裂缝。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#653 Swirly Thing / Curl noise 纹理流动 shader、#431 Noise Lab (3D) / 3D noise lab 教学 shader、#68 Noise animation - Electric / 二维电场噪声动画、#741 Noise Flow Lines / 二维噪声流线实时近似方案

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 这是 2D 纹理动画，不是真实体积熔岩。
- 与 MdlXRS 是同一系列，应在后续分类中合并为 flow-noise animation 技法组。

### #68 Noise animation - Electric / 二维电场噪声动画

- 原站：https://www.shadertoy.com/view/ldlXRS
- 深读：[doc](../../../deep-generated/shaders/ldlXRS-Noise_animation_-_Electric.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、纹理采样、Domain Warping、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。

**做法拆解**

单 Image pass，输入一张噪声纹理。fbm 用纹理噪声做 ridged/turbulent 累加。dualfbm 先用两个随时间相反移动的 fbm 结果作为二维偏移，扭曲原始坐标，再对扭曲后的坐标再做 fbm。 circ 对半径取 log(sqrt(r)) 后做周期环形函数。主函数先计算 rz = dualfbm(p)，再把坐标按时间指数缩放，使用 pow(abs(0.1 - circ(p)), .9) 把噪声压成环形电弧。最终颜色是紫色基色除以 rz，距离场越接近亮线越爆亮。

**独特亮点**

双 fbm 位移是生成电流、云纹、能量场的高性价比方法。；对半径取 log 再周期化，可以做无限靠近中心的环形重复。；用 color / field 的倒数式调色能快速制造亮裂缝。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#431 Noise Lab (3D) / 3D noise lab 教学 shader、#279 Noise animation - Lava / 基于 flow noise 的二维熔岩动画、#106 Digital Brain / Voronoi 科技网络纹理、#653 Swirly Thing / Curl noise 纹理流动 shader

**边界与注意**

- 依赖噪声纹理输入，不是纯程序无纹理版本。
- 没有真实几何或光照，适合屏幕特效和背景。
- 高对比亮线容易在低分辨率下闪烁。

### #441 Quasi Infinite Zoom Voronoi / Voronoi 版 quasi infinite zoom s...

- 原站：https://www.shadertoy.com/view/XlBXWw
- 深读：[doc](../../../deep-generated/shaders/XlBXWw-Quasi_Infinite_Zoom_Voronoi_.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Voronoi 版 quasi infinite zoom shader。它把多层按时间循环放大的 Voronoi 纹理平滑叠加，并在同一循环中累积偏移采样来做 bump normal，得到持续向内缩放的细胞/晶体质感。

**做法拆解**

单 Image pass。Voronoi 是标准 3x3 邻域最近点算法，hash22 给 cell 放随机点。无限缩放部分使用 8 层循环：每层用 s = fract((i - t*2.)/L) 计算相位，e = exp2(s*L)*gFreq 作为频率，a = (1 - cos(s*TAU))/e 作为随频率衰减的振幅。层与层之间还通过矩阵 M *= M 旋转，减少重复感。 为了做 bump mapping，循环中同时采样当前点、x 偏移点和 y 偏移点，累积出 f、fx、fy。循环结束后用差分梯度扰动平面法线，再加点光衰减、diffuse 和 specular，最后用紫红色映射输出。

**独特亮点**

Infinite zoom 可理解为多层 fBm：频率随时间放大，振幅反向衰减，层间错相。；旋转每一层能减少缩放纹理的方向重复。；若要给程序纹理做 bump，可以在主循环内同步计算邻近采样，避免封装函数后重复三遍循环。；Voronoi 比噪声更有细胞/矿物边界感，适合作为 infinite zoom 的替代纹理源。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#681 Blocks / 纹理化二维 Voronoi 方块 shader、#117 Warping - procedural 1 / 经典二维域扭曲纹理、#535 Rounded Voronoi Borders / 圆角 Voronoi 边界材质、#791 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本

**边界与注意**

- “Quasi infinite” 仍是有限 8 层循环，缩放范围和连续性受层数限制。
- 3 次 Voronoi 采样乘 8 层，成本高于普通 2D 纹理。
- 它是屏幕空间材质演示，不包含真实几何深度。

### #808 Voronoi - metrics / Voronoi - metrics 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/MdSGRc
- 深读：[doc](../../../deep-generated/shaders/MdSGRc-Voronoi_-_metrics.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：1 / 教程，优先级 92
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Voronoi - metrics 是一个Voronoi - metrics 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、Voronoi / cellular。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 hash1、hash2、mainImage、voronoi 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular。 - GLSL 行数：82 - GLSL 字节数：2440 - 主要函数名：hash1, hash2, mainImage, voronoi - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 hash1、hash2、mainImage、voronoi 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；Hash、随机、噪声与 fBM：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/fBM_多层噪声

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果、#906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果、#974 Noise Holes / Noise Holes 相关的程序视觉效果、#944 Snowy / 程序化自然地形或植被场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000130-MdSGRc-Voronoi_-_metrics/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 hash1、hash2、mainImage、voronoi 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #286 Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader

- 原站：https://www.shadertoy.com/view/MdlXRS
- 深读：[doc](../../../deep-generated/shaders/MdlXRS-Noise_animation_-_Flow.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿、曲线_线段距离、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个归一化向量场驱动的 flow-noise 螺旋火焰 shader。它用简单 grid 场生成旋转位移，让多层噪声形成强烈漩涡，再叠加对数螺旋遮罩得到明亮的火焰曲线。

**做法拆解**

这个版本同样是 flow noise，但它用 grid(p)=sin(p.x)*cos(p.y) 构造一个简单二维向量场，而不是用噪声梯度。flow 里把两个 grid 采样组成向量 gr，然后做 normalize(gr)*0.4，注释也提醒 normalization 会制造 swirls，但不总是适合所有噪声。这个归一化方向场再经过旋转矩阵和多 octave 累加，得到强旋转流动。 spiral 使用 log(r) 和角度 atan 构造对数螺旋遮罩，主函数把 flow 结果乘以 (6.-spiral(p,3.))，因此画面中出现明亮的螺旋火线。它和 lslXRS 属同一系列：一个偏标准梯度平流，一个偏归一化向量场旋涡。

**独特亮点**

归一化位移向量会强化旋涡方向，但也可能牺牲噪声自然性。；对数螺旋遮罩可以把普通流动纹理变成明确的图形主题。；与 Lava 版本对照时，可以学习 flow noise 中“梯度场”和“归一化 grid 场”的差异。；使用同一调色公式可以让一组噪声实验形成系列感。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#106 Digital Brain / Voronoi 科技网络纹理、#944 Snowy / 程序化自然地形或植被场景、#126 Voronoise / Voronoi 与噪声之间的连续泛化函数、#431 Noise Lab (3D) / 3D noise lab 教学 shader

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 这是 2D 程序纹理，不是体积火焰。
- 后续分类应与 lslXRS 合并到 nimitz flow-noise animation 系列。

### #535 Rounded Voronoi Borders / 圆角 Voronoi 边界材质

- 原站：https://www.shadertoy.com/view/ll3GRM
- 深读：[doc](../../../deep-generated/shaders/ll3GRM-Rounded_Voronoi_Borders.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、法线、阴影、AO 与基础光照、高度场追踪、SDF_Raymarching、抗锯齿、色调映射、Hash_随机、Voronoi_Cellular
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个圆角 Voronoi 边界材质。它用最近三点距离差生成平滑 cell 交界，再叠加 fwidth 抗锯齿、邻近采样 bump 和多尺度 Voronoi 颗粒。

**做法拆解**

单 Image pass。核心来自 Fabrice Neyret 的 rounded Voronoi 公式。hash22 为每个网格 cell 生成随时间摆动的特征点，Voronoi(p) 扫描 3x3 邻域，记录最近、第二近和第三近距离。 普通 Voronoi 常用 d.y-d.x 表示边界距离，这里在开方后使用 min(2/(1/max(d.y-d.x,.001)+1/max(d.z-d.x,.001)),1)。它把第二、第三近点的距离差一起纳入，得到更圆润、更均匀的 cell 交界。 hMap(uv) 先计算 h=Voronoi(uv*6)，再用 fwidth(h) 做屏幕空间抗锯齿。smoothstep 将边界提成高度 c，并在内侧再叠一层较宽的暗边，让边界像有厚度的凹凸结构。 主函数让 uv 随时间平移，取邻近采样 c2 与当前 c 的差值构造 bump 强度。颜色以暗红为底，通过 uv*16 和 uv*48 的细尺度 Voronoi 叠加 flecks，再用边界高度加亮橙黄区域，局部蓝色项模拟 bump 高光。最后用 sqrt 做近似 gamma。

**独特亮点**

只看第一、第二近点会得到锐利 Voronoi，加入第三近点能让交界更圆润。；fwidth 可以让程序化边界在不同分辨率下保持稳定宽度。；对高度场做一个偏移采样差分，就能快速得到可控的 bump 高光。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#681 Blocks / 纹理化二维 Voronoi 方块 shader、#734 Soap bubbles 2D / 绿色背景上的多层透明肥皂泡、#117 Warping - procedural 1 / 经典二维域扭曲纹理、#906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果

**边界与注意**

- 这是屏幕空间 2D 材质，没有真实法线场或体积厚度。
- 动画点位是装饰性运动，不遵循物理流动或生长规律。

### #671 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...

- 原站：https://www.shadertoy.com/view/ld3Szs
- 深读：[doc](../../../deep-generated/shaders/ld3Szs-3D_Cellular_Tiling.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_texture_input）
- 技术标签：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、半透明、次表面散射与有机材质、曲线_线段距离、SDF_Raymarching、纹理采样、抗锯齿、Domain Warping
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

3D Cellular Tiling 是一个用可重复 cellular tile 伪造 3D Voronoi 表面的 raymarched 通道场景。它不跑标准 3D Voronoi，而是在 tile 内摆少量球形 blob 得到可重复细胞纹理，再把这个纹理塞进距离场和 bump 中，形成有机矿物洞穴。知识库中它适合作为“低成本 3D cellular/Voronoi-like 表面”和“raymarch 通道材质”的参考。

**做法拆解**

代码结构为 single image pass，复杂度为 medium。核心是可重复 3D cellular tile + warping planes tunnel，再叠加函数 bump、AO、厚度/SSS、mist 和三平面材质。 主要技术归类应收敛为：3D cellular tile、Voronoi-like procedural surface、raymarched tunnel、warped double planes、function bump mapping、subsurface thickness approximation、cheap volumetric mist、triplanar texture。 - GLSL 行数：649 - GLSL 字节数：22173 - 主要函数名：bumpSurf3D, calculateAO, cellTile, cellTile2, curve, doBumpMap, drawSphere, getMist, getNormal, hash, hash31, hash33, mainImage, map, noise3D, path, rot2, softShadow, tex3D, thickness, trace, trig3, trigNoise3D - bufferReads: 0 - textureSamples: 0 - loops: 6 - noiseMentions: 20 - raymarchMentions: 1 - sdfMentions: 16 - lightingMentions: 13 - derivativeMentions: 2…

**独特亮点**

可重复 cellular tile 能在很多 3D 表面上替代昂贵 Voronoi，尤其适合只需要“感觉像细胞/岩泡”的材质。；距离场主体可以很简单：上下双平面 + path 扭曲 + cellular layer，就能得到复杂通道。；bump 用更高密度 tile 版本，几何 map 用低成本 tile 版本，是性能/细节分层的好办法。；反向法线采样厚度能快速给有机/半透明材质加 SSS 感。；少量三角函数雾层足以增强洞穴纵深，不必完整体积 raymarch。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#453 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...、#826 Noise 3D Fly Through / 以程序几何为核心的三维 shader、#431 Noise Lab (3D) / 3D noise lab 教学 shader、#448 Spherical voronoi / 球面 Voronoi 分布算法可视化

**边界与注意**

- 作者注释也提醒，低密度重复 tile 在远处容易显得重复，缩放和相机距离需要控制。
- 它不是标准 3D Voronoi，适合视觉近似，不适合精确 cellular distance 计算。
- 单张纹理影响材质最终质感，换资源时需要重调颜色和 bump。

### #741 Noise Flow Lines / 二维噪声流线实时近似方案

- 原站：https://www.shadertoy.com/view/lsyfDV
- 深读：[doc](../../../deep-generated/shaders/lsyfDV-Noise_Flow_Lines.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_noise_flow_lines_feedback）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、流体、粒子、反应扩散与元胞自动机、2D 形状函数、mask 与抗锯齿、曲线_线段距离、纹理采样、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个二维噪声流线实时近似方案。它没有真正维护粒子数组，而是用网格 cell 局部重建短线段，并把昂贵的流场角度噪声预先写入 buffer，从而在片元 shader 中画出类似风场纤维的效果。

**做法拆解**

这是 Common + Buffer A + Image 的结构。Common 定义 distLine()、hash22()、hash22G()、gradN2D() 和 fBm()；其中 gTime 是为了绕过 Shadertoy Common tab 不识别 iTime 的 workaround。 Buffer A 预计算噪声贴图。它把 uv 输入到 fBm(uv, 6., iTime/1.5) 得到主流场噪声，把 (c - .5) * 6.2831 * 2. 写入 R 通道作为角度；另外用更高尺度的静态 fBm 写入 B/G 相关颜色噪声。作者注释说明某些噪声值会被访问约 300 次，所以预计算很必要。 Image pass 读取 Buffer A 来画线。屏幕先被映射到 scale = 72 * pow(iResY/450, .333) 的网格；每个像素只遍历附近 7x7 个 cell，因为每条 strand 会跨多个 cell。每个 cell 有随机偏移 hash22(o + ip, 64.)*.25，再连续画 6 段短线：每段从 Buffer A 采样角度，转成 vec2(cos(a), sin(a))*rl，用 distLine() 得到线段距离，并用 smoothstep 生成细线 alpha。颜色来自额外噪声和 IQ cosine palette，段内用 max blend 减少接缝，cell 间再 additive 累加。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | ima…

**独特亮点**

如果一个噪声值会被多次访问，先做 buffer 预计算，Image pass 只采样结果。；画跨 cell 的线段时，遍历邻近 cell 比遍历全局粒子便宜得多。；短线段连续推进可以模拟流线积分，但成本固定且易控。；对线段层使用 max blend，再对 cell 累加，可以减少连接处过亮或断裂。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#791 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本、#653 Swirly Thing / Curl noise 纹理流动 shader、#403 Warping - procedural 4 / 经典 2D FBM domain warping 示例、#279 Noise animation - Lava / 基于 flow noise 的二维熔岩动画

**边界与注意**

- 它是网格近似，不是真正的粒子追踪或高精度 LIC，近看会有局部重复和网格感。
- Buffer A 虽然是自输入结构，但主要用途是预计算当前噪声，不是传统时间反馈积累。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### #106 Digital Brain / Voronoi 科技网络纹理

- 原站：https://www.shadertoy.com/view/4sl3Dr
- 深读：[doc](../../../deep-generated/shaders/4sl3Dr-Digital_Brain.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线、纹理采样、分形_空间折叠、Value_Perlin_Simplex 噪声、Voronoi_Cellular、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 Voronoi 科技网络纹理。它用 Chebyshev Voronoi 的距离差生成矩形细胞边界，再叠加多频八度、时间移动的小尺度 Voronoi 和闪烁强度，把抽象噪声塑造成类似电子脑/神经电路的发光图案。

**做法拆解**

单 Image pass。voronoi 使用 Chebyshev 距离，返回最近和次近细胞距离差，因此天然得到方形/矩形感的细胞边界。mainImage 先做缓慢缩放、旋转和时间平移，再叠加三层不同频率的 Voronoi。 低频层提供大结构，较高频层额外采样一个随时间移动的 Voronoi，形成作者注释里的“moving electrons-effect”。边缘通过 1.0 - smoothstep(...) 变尖，noise1 被当作强度映射，flicker 让第一层轻微闪烁。最终颜色来自输入纹理的低频采样，作为三个通道的指数 cexp，对累积强度 v 做幂次调色。

**独特亮点**

nearest2；nearest1 的 Voronoi 差值适合画细胞边和电路线。；高频移动 Voronoi 叠在低频结构上，可以模拟电流沿网络流动。；用强度的不同幂次控制 RGB，能把灰度结构变成彩色发光。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#286 Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader、#634 Rorschach test / 镜像阈值噪声生成墨迹图案的 shader、#474 Fractal Tiling / 六层随机 cell tiling、#681 Blocks / 纹理化二维 Voronoi 方块 shader

**边界与注意**

- 它不是真实神经网络或图布局，只是 Voronoi 纹理。
- 颜色依赖输入纹理采样，换纹理会改变整体色调。
- 没有 pass 状态，动态主要来自坐标平移和闪烁。

### #448 Spherical voronoi / 球面 Voronoi 分布算法可视化

- 原站：https://www.shadertoy.com/view/MtBGRD
- 深读：[doc](../../../deep-generated/shaders/MtBGRD-Spherical_voronoi.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 教程，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、键盘、色调映射、Domain Warping、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input keyboard 1；预览 视觉可预览

**为什么读它**

一个球面 Voronoi 分布算法可视化。它把均匀点先放在 cube faces 上，再用 tangent warp 映射到球面，并在每个命中点附近跨面搜索候选 cell，用球面距离和二等分线画出比普通 3D lattice 更均匀的 spherical Voronoi。

**做法拆解**

单 Image pass，目标是在球面上生成均匀 Voronoi。核心思路不是在 3D lattice 上直接取点，而是先在立方体六个面上均匀放点，再通过 tangent warp 投影到球面。getPT 根据当前位置选择最大轴，建立当前 cube face 的局部基；warp/unwarp 用 tan(warp_theta*x) 在 cube face 和 sphere 之间转换，MAGIC_ANGLE 用来让 projected square area 更均匀。 gcolor 是 Voronoi 着色核心。它把命中点转回 cube face UV，搜索附近 4x4 cell；wrapCube 处理跨 cube face 的邻居，hash33 给每个 cell 生成随机点和颜色，sphereDist2 用近似 great-circle distance 找最近/次近点，bisectorDistance 画 Voronoi 边界。场景几何本身只是一个 cube/sphere 混合 SDF，castRay 命中后调用 gcolor。键盘可切换 demo、sphere/cube、warp、randomization、points、grid、Voronoi edge、color scheme、texture 和点数量。

**独特亮点**

球面采样可借 cube map face 做局部二维索引，再处理 face wrap。；getPT/wrapCube 是 cube-face 数据结构的关键，可复用于 cube-map procedural texture。；Voronoi 边界不一定要保存 cell mesh，最近点/次近点加 spherical bisector 即可着色。；交互演示里把 sphere/cube、warp、randomization 都做成可切换项，有助于解释算法贡献。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#671 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...、#428 Analytic Normals 3D / 3D value noise 解析法线教学 shader、#283 Noise - value - 3D / MIT 许可的 3D value noise 教程 shader、#826 Noise 3D Fly Through / 以程序几何为核心的三维 shader

**边界与注意**

- 当前本地截图细节较少，学习主要基于源码。
- gcolor 每点搜索 4x4 邻域，作为实时材质需要按目标 N 优化。
- sphereDist2 使用近似距离，适合视觉噪声，不是精确球面几何库。

### #653 Swirly Thing / Curl noise 纹理流动 shader

- 原站：https://www.shadertoy.com/view/4s23WK
- 深读：[doc](../../../deep-generated/shaders/4s23WK-Swirly_Thing.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_texture_input_cc_by_nc_sa_component）
- 技术标签：流体、粒子、反应扩散与元胞自动机、纹理、Cubemap、视频与外部媒体、纹理采样、Value_Perlin_Simplex 噪声、可完整预览、依赖外部媒体、反馈 Buffer、流体模拟
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

Curl noise 纹理流动 shader。它用 simplex noise 构造势函数，通过有限差分得到旋转速度场，在 25 次 UV 扭曲和纹理累积中生成绿色油墨式旋涡，是低成本流体感材质的可复用参考。

**做法拆解**

这是 single image pass，metadata 声明两张 texture 输入；当前核心采样主要发生在 iChannel0。算法结构是：用程序噪声构造二维速度场，再在一段固定步数循环里不断扭曲 UV、采样纹理并累积颜色。 关键路径： - pot(pos) 把 pos 与 iTime 组成 3D 坐标，叠加 3D simplex noise、二倍频 noise 和低频 2D noise，形成标量势函数。 - field(pos) 对 pot() 做有限差分：分别采样 x/y 邻域，用 vec2(-(ny-n), nx-n)/e 得到近似旋度方向。这是画面旋涡感的核心。 - mainImage() 在 25 次循环中反复采样 iChannel0，同时用 field(uv) 推进 UV，并根据推进长度增加 lod，让强变形区域更糊、更像流体拉伸。 - d 和 e 是两组不同方向/尺度的纹理累积：一组直接采样 uv+iTime*0.05，另一组采样 -uv.yx*3.+iTime*0.0125，最后按累积亮度混合回主颜色。 - 下半段包含 nikat 的 3D simplex noise 和 iq 风格 2D simplex noise；其中梯度向量又随时间旋转，进一步增强流场变化。 这个样本适合学习“不用 buffer feedback 也能做流体感纹理”的方法：速度场来自 curl noise，历史感来自多步 UV 扭曲和纹理重采样，而不是上一帧状态。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | I…

**独特亮点**

用标量势函数的有限差分构造 vec2(-dy, dx)，可以快速得到近似无散度旋转流场。；在一个 pass 内多次推进 UV 并累积纹理，能模拟 advect 后的拖影和拉丝感。；根据 UV 推进长度增加 LOD，可以压掉强扭曲区域的 aliasing，让流体更柔和。；旋转 noise 梯度向量比单纯平移 noise 更容易形成活的涡旋。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#453 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...、#791 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本、#741 Noise Flow Lines / 二维噪声流线实时近似方案、#279 Noise animation - Lava / 基于 flow noise 的二维熔岩动画

**边界与注意**

- 源码包含 Nikita Miropolskiy simplex noise 的 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 组件，复用时要按该组件限制处理。
- 它不是物理流体模拟，没有速度/压力状态，也不会和边界或物体交互。
- 视觉强依赖输入纹理色彩；换纹理后流体观感会明显变化。

### #681 Blocks / 纹理化二维 Voronoi 方块 shader

- 原站：https://www.shadertoy.com/view/lsSGRc
- 深读：[doc](../../../deep-generated/shaders/lsSGRc-Blocks.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_voronoi_blocks_iq_restricted）
- 技术标签：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、体素_网格遍历、纹理采样、抗锯齿、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个纹理化二维 Voronoi 方块 shader。它用动画 seed 生成 cell，再把每个 cell 的局部坐标映射到纹理和图案中，通过距离、邻域差分和遮蔽差值做出类似立体积木城块的视觉。

**做法拆解**

单 Image pass，输入一张纹理；也保留了 FULL_PROCEDURAL 分支，可用噪声函数替代纹理，但默认未启用。ANTIALIAS 2 让主函数以 2x2 子采样抗锯齿，ANIMATE 会让 Voronoi seed 随时间摆动。 voronoi(x, out resUV, out resOcc) 是核心。它遍历周围 5x5 cell，通过 hash 得到 seed 偏移，并计算与三角/菱形方向相关的局部距离 d、局部纹理坐标 uv、cell id 和遮蔽差值 resOcc=m2-m.x。这些输出不是只用于最近点距离，还直接决定颜色、纹理方向、伪高度和 AO。 mainImage 对 voronoi(3.5*p) 的结果做颜色 hash、纹理调制、边缘差分 wireframe、cell 内 pattern、暗角和 tint。边线来自对 c.z 的邻域差分，而不是真实几何边。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg | 0:4dfGRr |

**独特亮点**

Voronoi 函数可以同时返回距离、cell id、局部 uv 和邻近距离差，为后续颜色、纹理和 AO 提供多路信号。；对 Voronoi 输出做有限差分，可以得到稳定的 wireframe 边线。；FULL_PROCEDURAL 分支展示了纹理输入和纯噪声纹理之间的替换接口。；子像素循环抗锯齿对硬边图案很有效，成本也可控。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#412 Vorocracks marble / Voronoi 裂纹 marble 纹理、#535 Rounded Voronoi Borders / 圆角 Voronoi 边界材质、#974 Noise Holes / Noise Holes 相关的程序视觉效果、#117 Warping - procedural 1 / 经典二维域扭曲纹理

**边界与注意**

- 视觉高度是二维伪光照，不是真实体积或可旋转 3D 模型。
- 默认依赖外部纹理，纹理风格会强烈影响结果。
- 源码注释写明版权限制很严格，禁止托管、分发、改作使用、商用/非商用产品使用、NFT 或训练神经网络；知识库中仅作为学习参考。

### #734 Soap bubbles 2D / 绿色背景上的多层透明肥皂泡

- 原站：https://www.shadertoy.com/view/llsSDf
- 深读：[doc](../../../deep-generated/shaders/llsSDf-Soap_bubbles_2D.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_soap_bubbles_sound）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、Blur_Gaussian_Bokeh、Hash_随机
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个“2D cellular bubbles + shader music”的组合样本。视觉侧适合学习用 Voronoi/Cell 查找生成泡泡群，音频侧适合学习 Shadertoy mainSound() 里用宏编排旋律和低音。

**做法拆解**

Image pass 的核心是 Cells(p, move, numCells, count, blur)。它在当前网格和邻近 3x3 单元中寻找最近的随机泡泡中心，hash2a(rr, iTime * 0.1) 让每个单元中心随时间平滑漂移；count 控制保留概率，blur 控制多次偏移采样形成柔化边缘。 booble(te, pos, numCells) 根据点到泡泡中心的距离生成泡泡膜、边缘和内部噪声颜色。它混合 noise2 和 noise3，用高次 pow() 压出亮点和细线，并在边缘处叠加白色高光。mainImage() 叠加 6 组不同密度、偏移和模糊半径的 Cells()，由粗到细构成多尺度泡泡层；局部命中泡泡时还会轻微扰动全局 uv，制造折射感。 Sound pass 是纯 GLSL 合成。Instr1 和 Instr3 是衰减钢琴类音色，Instr2 是低频 bass。PathPiano1()、PathPiano2() 用宏 PI1、PI2、PI3 编排 64 步循环乐句，mainSound() 叠加延迟声道和低音行，输出 stereo。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | | Sound | sound | sound.glsl | - | - |

**独特亮点**

多组 cell 层以不同速度、密度和 blur 叠加，可以快速获得丰富泡泡层次。；最近 cell 中心查找不只可做距离场，也可返回局部坐标给泡泡材质函数。；泡泡膜的高光可以用噪声高次幂和边缘距离共同控制。；Sound pass 可用小型乐器函数和宏，把固定小节序列写成可维护的循环乐句。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#126 Voronoise / Voronoi 与噪声之间的连续泛化函数、#535 Rounded Voronoi Borders / 圆角 Voronoi 边界材质、#681 Blocks / 纹理化二维 Voronoi 方块 shader、#412 Vorocracks marble / Voronoi 裂纹 marble 纹理

**边界与注意**

- 泡泡是 2D 屏幕空间纹理，没有真实厚度、碰撞或上升流体。
- 颜色和高光主要依赖经验噪声，真实肥皂膜干涉效果有限。
- Sound pass 能生成音乐，但本地听感还需要在浏览器播放链路中单独抽检。

### #235 Dynamism / “噪声梯度的散度”可视化 shader

- 原站：https://www.shadertoy.com/view/MtKSWW
- 深读：[doc](../../../deep-generated/shaders/MtKSWW-Dynamism.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：4 / 进阶，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、Blur_Gaussian_Bokeh、fBM_多层噪声、Value_Perlin_Simplex 噪声、体积渲染
- Pass/Input：pass buffer 3，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个“噪声梯度的散度”可视化 shader。它把 fbm 先变成梯度场，再对梯度求散度，得到类似 DLA 的尖锐分叉纹理，最后通过多相位着色和径向模糊做成红蓝电流爆发画面。

**做法拆解**

作者说明已经点明核心：先生成高衰减 fbm，再计算噪声梯度，最后对梯度求散度，得到这种 DLA 感图案。Buffer A 和 Buffer B 分别生成四组不同时间/相位的梯度场；grdf 用有限差分取 fbm 梯度并归一化。 Buffer C 的 div 对梯度纹理做邻域差分，得到正负散度，并按时间相位给不同通道着色。Image pass 对 Buffer C 做径向采样模糊，权重由 wcurve 控制，同时用时间导数调整位移强度，形成向中心/外侧拉伸的爆发感。

**独特亮点**

对 fbm 求梯度再求散度，是从普通噪声得到分叉/裂纹图案的强技巧。；多个相位的梯度场放在 RGBA 中，可在后续 pass 混合出复杂颜色层。；径向 blur 不只是后期，它能把散度图案变成速度/爆发感。；作者认为方法可扩展到 3D，适合后续做体积裂纹或能量云实验。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#453 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...、#791 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本、#906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果、#403 Warping - procedural 4 / 经典 2D FBM domain warping 示例

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0。
- 多 buffer 结构对单 pass 迁移不友好。
- 画面抽象，不能直接给出具体物体语义。

### #412 Vorocracks marble / Voronoi 裂纹 marble 纹理

- 原站：https://www.shadertoy.com/view/Xs3fR4
- 深读：[doc](../../../deep-generated/shaders/Xs3fR4-Vorocracks_marble.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体、Domain Warping、fBM_多层噪声、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Voronoi 裂纹 marble 纹理。它用 FBM 向量场扭曲 Voronoi 单元边界，再多层叠加裂纹深度，并按块状 id 切换黑白底色，得到分形化的石材裂纹。

**做法拆解**

单 Image pass，无外部资源。voronoi/voronoiB 通过邻域 cell 搜索得到 Voronoi 距离和 id；noise2/3、fbm2/3、fbm22、mfbm22 提供 2D/3D 噪声和多分形位移。mainImage 里对 CRACK_depth 做层级循环，每层先用 fbm22 扭曲坐标，再取 voronoiB 生成裂纹。 最终颜色通过 tile id/hash、裂纹强度和棋盘式分块混合，形成黑白大理石裂纹。

**独特亮点**

Voronoi 边界天然适合做裂纹，距离到边界可直接转为 crack mask。；在 Voronoi 采样前做 FBM domain warp，可以避免人工感直线裂缝。；多层裂纹深度能生成主裂缝和细裂缝的层级。；tile id/hash 可用于棋盘配色、材质随机或局部参数变化。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#681 Blocks / 纹理化二维 Voronoi 方块 shader、#974 Noise Holes / Noise Holes 相关的程序视觉效果、#106 Digital Brain / Voronoi 科技网络纹理、#734 Soap bubbles 2D / 绿色背景上的多层透明肥皂泡

**边界与注意**

- 当前是纯 2D 纹理，没有真实材质法线或体积厚度。
- 黑白棋盘分块很强，作为自然石材使用时需要减弱规则块感。
- 参数多且互相影响，重用时应先固定 Voronoi 裂纹再逐步加 warp。

### #634 Rorschach test / 镜像阈值噪声生成墨迹图案的 shader

- 原站：https://www.shadertoy.com/view/Md33zB
- 深读：[doc](../../../deep-generated/shaders/Md33zB-Rorschach_test.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染、fBM_多层噪声、分形_空间折叠、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Rorschach test 是一个镜像阈值噪声生成墨迹图案的 shader。它用 3D simplex fBM 生成动态噪声，把 x 坐标折叠成左右对称采样，再通过中心偏置和 smoothstep 阈值形成深色 inkblot。适合学习如何把基础噪声约束成具有明确构图语义的 2D 图案。

**做法拆解**

单 Image pass，无外部输入。源码先定义 inkColor 和 paperColor，再使用 3D simplex noise 和 5 octave fbm。第三维使用 iTime * speed，让墨迹随时间缓慢变化。 mainImage 的关键是水平镜像：uv.x = 1.0 - abs(1.0 - uv.x * 2.0) 把左右两侧折叠到同一个采样空间，所以噪声自然变成对称图案。blot = fbm(p*3.0+8.0) 生成墨迹主体，shade = fbm(p*2.0+16.0) 生成纸面/墨色内部变化。 阈值部分把 sqrt(uv.x) 和 abs(0.5-uv.y) 加到 noise 上，让墨迹更容易集中在画面中心并沿竖轴展开。smoothstep(0.65, 0.71, blot) 把连续噪声变成墨迹遮罩，再用 shadeContrast 调暗局部。最终在纸色和墨色之间 mix，并按屏幕中心距离加暗角。

**独特亮点**

水平坐标折叠是生成对称图案的最小技巧。；连续 fBM 经过 smoothstep 阈值后，可以从纹理变成明确形状遮罩。；加入 sqrt(uv.x) 和垂直中心距离偏置，可以控制墨迹集中区域。；第二层低频噪声可作为墨色浓淡变化，避免纯色剪影。；纸色、墨色和暗角让抽象噪声更像具体媒介。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#474 Fractal Tiling / 六层随机 cell tiling、#106 Digital Brain / Voronoi 科技网络纹理、#491 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader、#681 Blocks / 纹理化二维 Voronoi 方块 shader

**边界与注意**

- 形状完全由噪声和阈值控制，不支持人工指定轮廓。
- 视觉是 2D 图案，没有真实墨水扩散或纸张纤维模拟。
- 源码未明确整体许可证；其中 simplex noise 来源需要继续保留原始 attribution。

### #826 Noise 3D Fly Through / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/4ddXW4
- 深读：[doc](../../../deep-generated/shaders/4ddXW4-Noise_3D_Fly_Through.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：3 / 核心，优先级 89
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Noise 3D Fly Through 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 calcAO、calcNormal、castRay、fbm、hash 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading。 - GLSL 行数：230 - GLSL 字节数：5839 - 主要函数名：calcAO, calcNormal, castRay, fbm, hash, mainImage, map, noise, noiseDist, path, render, rotationZ, smax, softshadow - bufferReads: 0 - textureSamples: 0 - loops: 3 - noiseMentions: 17 - raymarchMentions: 2 - sdfMentions: 10 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 calcAO、calcNormal、castRay、fbm、hash、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；Hash、随机、噪声与 fBM：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#671 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...、#448 Spherical voronoi / 球面 Voronoi 分布算法可视化、#734 Soap bubbles 2D / 绿色背景上的多层透明肥皂泡、#428 Analytic Normals 3D / 3D value noise 解析法线教学 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000128-4ddXW4-Noise_3D_Fly_Through/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 calcAO、calcNormal、castRay、fbm、hash、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #474 Fractal Tiling / 六层随机 cell tiling

- 原站：https://www.shadertoy.com/view/Ml2GWy
- 深读：[doc](../../../deep-generated/shaders/Ml2GWy-Fractal_Tiling.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：1 / 教程，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、性能、压缩表达、Code Golf 与 Demoscene 技巧、fBM_多层噪声、分形_空间折叠、Hash_随机、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个六层随机 cell tiling。每层用 sin hash 给格子分配颜色和亮度，再用平滑窗函数让格子中心发光，通过逐层降频和衰减生成分形拼贴纹理。

**做法拆解**

单 Image pass，无外部输入，代码很短。pos = 256.0*fragCoord.xy/iResolution.x + iTime 把屏幕映射到像素无关的平铺坐标。循环 6 层，每层取 a=floor(pos) 和 b=fract(pos)，再用 sin(a.x*7 + 31*a.y + 0.01*iTime) 生成 w 作为 cell 颜色和开关。 颜色累积项由三部分相乘：w.xyz 提供随机色，smoothstep(0.45,0.55,w.w) 决定 cell 是否亮，sqrt(16*b.x*b.y*(1-b.x)*(1-b.y)) 生成单元中心高、边缘低的窗函数。每层之后 pos /= 2.0 降低频率、col /= 2.0 衰减高频，最后用非均匀 pow 调整色彩对比。

**独特亮点**

sqrt(16*x*y*(1-x)*(1-y)) 是便宜的方形 cell 中心窗函数。；先累积颜色，再同步缩小坐标和颜色，可以快速得到多尺度 tiling。；用 iResolution.x 而不是 iResolution.y 做尺度，能让横向纹理密度更稳定。；极短 2D shader 适合作为“hash + 多 octave + palette shaping”的教学条目。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#634 Rorschach test / 镜像阈值噪声生成墨迹图案的 shader、#106 Digital Brain / Voronoi 科技网络纹理、#126 Voronoise / Voronoi 与噪声之间的连续泛化函数、#491 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader

**边界与注意**

- 只有色块纹理，没有几何、光照或交互结构。
- 随机来自简单 sin hash，长时间或大范围下可能出现周期痕迹。
- 原作者版权限制严格，适合作学习分析和链接引用，不适合直接复制到项目中发布。

### #974 Noise Holes / Noise Holes 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/XdyXz3
- 深读：[doc](../../../deep-generated/shaders/XdyXz3-Noise_Holes.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、fBM_多层噪声、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Noise Holes 是一个Noise Holes 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 getDepth、getNoise、hsv2rgb、mainImage、mod289 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：201 - GLSL 字节数：5298 - 主要函数名：getDepth, getNoise, hsv2rgb, mainImage, mod289, permute, snoise, taylorInvSqrt - bufferReads: 0 - textureSamples: 1 - loops: 0 - noiseMentions: 19 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 2 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 getDepth、getNoise、hsv2rgb、mainImage、mod289、permute 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地…

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。；Hash、随机、噪声与 fBM：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#681 Blocks / 纹理化二维 Voronoi 方块 shader、#412 Vorocracks marble / Voronoi 裂纹 marble 纹理、#885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果、#906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-XdyXz3-Noise_Holes/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 getDepth、getNoise、hsv2rgb、mainImage、mod289、permute 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #25 2D Clouds / 轻量 2D 程序云 shader

- 原站：https://www.shadertoy.com/view/4tdSWr
- 深读：[doc](../../../deep-generated/shaders/4tdSWr-2D_Clouds.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 教程，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、坐标系统、时间驱动与调色、纹理采样、fBM_多层噪声、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个轻量 2D 程序云 shader。它用多层 simplex/fbm 噪声叠出云团遮罩，再用 ridged noise 和高频颜色噪声塑造蓬松边缘、灰白体积感和缓慢漂移。适合学习纯屏幕空间云贴图、噪声分层和天空背景，不适合表达穿云、投影、真实体积散射或 3D 相机运动。

**做法拆解**

单 Image pass，无外部输入。核心由 hash、simplex 风格 noise 和 7 层 fbm 组成。mainImage 中先算一个低频 q 作为大尺度位移，再分三组噪声： - ridged noise r 用 abs(noise) 生成云边卷曲和硬一点的云体轮廓。 - 普通 noise f 生成云团覆盖形状，并和 r 相乘增强云内部层次。 - c / c1 是更高频的颜色噪声，用来让云体不是纯白。 最后用 cloudcover + cloudalpha*f*r 作为遮罩，在蓝天渐变和带暖色的云色之间混合。时间只是在 uv 上做缓慢平移，因此运动感来自噪声场漂移，而不是真实流体。

**独特亮点**

用低频 fbm 扰动 uv，可以让云的整体形状更自然。；abs(noise) 的 ridged 结果很适合做云边、山脊、烟雾卷曲。；云色可以用二次噪声调制，避免白色遮罩直接盖在天空上。；少量常量参数就能控制云量、亮度、覆盖率和漂移速度。

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#94 Base warp fBM / domain-warped fBM 基础纹理、#431 Noise Lab (3D) / 3D noise lab 教学 shader、#117 Warping - procedural 1 / 经典二维域扭曲纹理、#613 Noise - value - 2D / 这是一个 2D value noise 教学 shader

**边界与注意**

- 本质是 2D 贴片，没有视差和体积深度。
- 没有光源方向、阴影投射或天气系统。
- 云层样式高度依赖固定调参，换比例时需要重新平衡噪声尺度。

### #944 Snowy / 程序化自然地形或植被场景

- 原站：https://www.shadertoy.com/view/4dl3R4
- 深读：[doc](../../../deep-generated/shaders/4dl3R4-Snowy.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：2 / 案例，优先级 86
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：地形、山谷、沙漠与自然场景、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Snowy 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、Voronoi / cellular。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 cellular2x2、fbm、mainImage、mod289、permute 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular。 - GLSL 行数：163 - GLSL 字节数：4415 - 主要函数名：cellular2x2, fbm, mainImage, mod289, permute, snoise, taylorInvSqrt - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 7 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 cellular2x2、fbm、mainImage、mod289、permute、snoise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；Hash、随机、噪声与 fBM：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/fBM_多层噪声

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#703 Synth waves / 程序化水体或海面效果、#861 Gradient Flow / 程序化水体或海面效果、#906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果、#286 Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000118-4dl3R4-Snowy/thumbnail.png

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 cellular2x2、fbm、mainImage、mod289、permute、snoise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #703 Synth waves / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/Wts3DB
- 深读：[doc](../../../deep-generated/shaders/Wts3DB-Synth_waves.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：1 / 案例，优先级 84
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Synth waves 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 hash33、mainImage、simplex_noise 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm。 - GLSL 行数：65 - GLSL 字节数：1898 - 主要函数名：hash33, mainImage, simplex_noise - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 hash33、mainImage、simplex_noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；Hash、随机、噪声与 fBM：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/fBM_多层噪声

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#944 Snowy / 程序化自然地形或植被场景、#861 Gradient Flow / 程序化水体或海面效果、#927 Beautypi / Beautypi 相关的程序视觉效果、#734 Soap bubbles 2D / 绿色背景上的多层透明肥皂泡

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000142-Wts3DB-Synth_waves/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 hash33、mainImage、simplex_noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #861 Gradient Flow / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/wdyczG
- 深读：[doc](../../../deep-generated/shaders/wdyczG-Gradient_Flow.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：1 / 案例，优先级 84
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、SDF_Raymarching、Domain Warping、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Gradient Flow 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 Rot、hash、mainImage、noise 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm。 - GLSL 行数：75 - GLSL 字节数：2075 - 主要函数名：Rot, hash, mainImage, noise - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 8 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 Rot、hash、mainImage、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Domain Warping、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；Hash、随机、噪声与 fBM：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Domain Warping

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#944 Snowy / 程序化自然地形或植被场景、#703 Synth waves / 程序化水体或海面效果、#927 Beautypi / Beautypi 相关的程序视觉效果、#885 Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-wdyczG-Gradient_Flow/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 Rot、hash、mainImage、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Domain Warping、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #927 Beautypi / Beautypi 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/lsfGRr
- 深读：[doc](../../../deep-generated/shaders/lsfGRr-Beautypi.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM
- 难度与角色：1 / 案例，优先级 84
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Beautypi 是一个Beautypi 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 fbm、hash、length2、mainImage、noise 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading。 - GLSL 行数：98 - GLSL 字节数：2262 - 主要函数名：fbm, hash, length2, mainImage, noise - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 16 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 1 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、hash、length2、mainImage、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；Hash、随机、噪声与 fBM：理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/fBM_多层噪声

**学习动作**

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

**对照阅读**

#906 Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果、#944 Snowy / 程序化自然地形或植被场景、#703 Synth waves / 程序化水体或海面效果、#861 Gradient Flow / 程序化水体或海面效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-lsfGRr-Beautypi/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、hash、length2、mainImage、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。
