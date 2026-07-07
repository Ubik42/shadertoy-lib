# Shadertoy 1000 Shader 学习地图与教学书

生成时间：2026-07-07T05:32:43.384Z

这份书不是按“画面像什么”浏览，而是按“学习者应该拿它学什么”组织 1000 个 shader。每个 shader 只有一个主学习章节，另有若干辅助章节；主章节用于安排学习路线，辅助章节用于交叉索引。

## 使用方法

1. 先按阶段阅读：基础语言 -> 程序几何 -> 材质 -> 自然现象 -> 状态系统 -> 完整作品。
2. 每章先看“核心样本”，再看“进阶/案例/封顶样本”。
3. 遇到大型 shader，不要从第一行开始硬读；先定位 pass、相机、几何、材质、后处理，再回到章节练习。
4. 当前分类由深读摘要全量生成，并叠加人工阅读覆盖；后续会继续按批次扩大人工覆盖范围。

## 全书状态

- Shader 总数：1000
- 人工阅读校正：960
- 已人工读到序号：960
- 学习阶段：6
- 学习章节：28

## 学习路线总览

### 1. 基础语言：坐标、形状、随机与读代码

让学习者能读懂单个 fragment 如何从坐标、时间和颜色函数生成画面。

本阶段样本：127，人工校正：115

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 坐标系统、时间驱动与调色 | 9 | 掌握 fragCoord 到 UV、屏幕比例修正、时间动画、palette、gamma 和基础颜色输出。 |
| 2D 形状函数、mask 与抗锯齿 | 56 | 用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。 |
| Hash、随机、噪声与 fBM | 57 | 理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。 |
| 读 ShaderToy 工程、拆函数与调试 | 5 | 建立读源码顺序：先找 pass、入口、相机、map、shade、后处理，再记录可复用函数。 |

### 2. 程序几何：射线、SDF、高度场、体素与空间折叠

从二维图形进入三维程序场景，理解射线如何命中几何以及几何如何被程序生成。

本阶段样本：231，人工校正：225

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 相机射线与解析几何求交 | 18 | 掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。 |
| SDF 基元、布尔组合与 Raymarching | 89 | 理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。 |
| 空间重复、镜像、折叠与分形距离估计 | 94 | 学习少量公式如何通过坐标变换放大成复杂结构。 |
| 高度场追踪：海面、地形与单值表面 | 5 | 掌握海面、山地、沙丘等单值表面如何用高度函数和区间搜索快速求交。 |
| 体素、网格遍历与离散空间 | 25 | 理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。 |

### 3. 材质与画面可信度：光照、透明、PBR 与后处理

理解画面从“有形体”变成“可信且好看”的关键公式。

本阶段样本：138，人工校正：133

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 法线、阴影、AO 与基础光照 | 15 | 掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。 |
| 反射、折射、Fresnel 与玻璃/水/晶体 | 39 | 学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。 |
| PBR、BRDF、粗糙度与金属度 | 18 | 理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。 |
| 半透明、次表面散射与有机材质 | 16 | 学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。 |
| Bloom、景深、运动模糊、色调映射与风格化后期 | 50 | 理解最终画面如何通过后处理获得摄影感、复古感或插画感。 |

### 4. 自然与能量现象：水、地形、云、火焰、宇宙

把前面的几何、噪声和材质组合成可识别的自然/宇宙效果。

本阶段样本：197，人工校正：193

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 水体与海面 | 38 | 学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。 |
| 地形、山谷、沙漠与自然场景 | 33 | 学习大尺度地貌、地平线雾、植被假象、相机路径和构图。 |
| 云、雾、烟与体积积分 | 49 | 掌握沿射线累积密度、透射率、散射、步长和体积光照。 |
| 火焰、极光、闪电、等离子与能量线 | 38 | 学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。 |
| 星空、星云、行星与宇宙尺度 | 39 | 学习星点、分形星云、球面行星、大气边缘和空间构图。 |

### 5. 状态系统：多 Pass、反馈、模拟、音频与交互

理解 shader 不只是单帧公式，也可以变成小型实时系统。

本阶段样本：178，人工校正：165

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 多 Pass 管线、反馈 Buffer 与时间累积 | 20 | 掌握 Buffer A/B/C/D、上一帧反馈、历史累积、重投影和 pass 分工。 |
| 流体、粒子、反应扩散与元胞自动机 | 60 | 学习如何把状态压进纹理，在 GPU 上推进动态系统。 |
| 音频、鼠标、键盘与交互控制 | 26 | 学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。 |
| 纹理、Cubemap、视频与外部媒体 | 17 | 理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。 |
| Shader 内应用、小游戏、GUI 与文字系统 | 55 | 学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。 |

### 6. 完整作品：风格、工程组织、性能与改写

把单项技术整理成完整可读、可改、可复用的作品结构。

本阶段样本：129，人工校正：129

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 风格化插画、海报、笔触与非真实感渲染 | 35 | 学习如何用有限形状、线条、色板和后期构成明确风格。 |
| 大型场景组织、材质 ID、模块化与镜头 | 46 | 学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。 |
| 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 36 | 学习短代码、高性价比近似、循环预算和视觉错觉。 |
| 复刻、致敬、完整 demo 与工程案例 | 12 | 学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。 |

## 首批人工阅读校正样本

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 1 | Seascape / 完全程序生成的海面 shader | 水体与海面 | 3 | core | 98 | [doc](../curation/deep-generated/shaders/Ms2SD1-Seascape.md) |
| 2 | Raymarching - Primitives / SDF/raymarching 基元图鉴 | SDF 基元、布尔组合与 Raymarching | 2 | reference | 100 | [doc](../curation/deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) |
| 3 | Clouds / 基于 fbm 密度场的体积云 raymarcher | 云、雾、烟与体积积分 | 3 | core | 94 | [doc](../curation/deep-generated/shaders/XslGRr-Clouds.md) |
| 4 | Protean clouds / 完全程序化的三维体积云/星云 shader | 云、雾、烟与体积积分 | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/3l23Rh-Protean_clouds.md) |
| 5 | Creation by Silexars / 极简 demoscene 风格的抽象光学 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 68 | [doc](../curation/deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) |
| 6 | Rainforest / 程序化山地雨林渲染器 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/4ttSWf-Rainforest.md) |
| 7 | Star Nest / 体积化的 kaliset 分形星云 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XlfGRj-Star_Nest.md) |
| 8 | Heartfelt / 屏幕空间雨窗 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 93 | [doc](../curation/deep-generated/shaders/ltffzl-Heartfelt.md) |
| 9 | Shader Art Coding Introduction / shader art 入门型发光图案 | 坐标系统、时间驱动与调色 | 1 | tutorial | 99 | [doc](../curation/deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) |
| 10 | Fractal Land / 卡通化分形飞行场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/XsBXWt-Fractal_Land.md) |
| 11 | expansive reaction-diffusion / 多 buffer 反应扩散系统 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) |
| 12 | Cube lines / 可配置的发光线条立方体 shader | 相机射线与解析几何求交 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/NslGRN-Cube_lines.md) |
| 13 | Happy Jumping / 用 SDF 搭出的软体卡通角色动画 | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 82 | [doc](../curation/deep-generated/shaders/3lsSzf-Happy_Jumping.md) |
| 14 | Flame / 简洁的距离场火焰 shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 87 | [doc](../curation/deep-generated/shaders/MdX3zr-Flame.md) |
| 15 | Snail / 高度完整的程序化微距自然场景 | 半透明、次表面散射与有机材质 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/ld3Gz2-Snail.md) |
| 16 | Playing marble / 玻璃弹珠/大理石球 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 86 | [doc](../curation/deep-generated/shaders/MtX3Ws-Playing_marble.md) |
| 17 | The Drive Home / 雨夜驾驶镜头 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | case-study | 89 | [doc](../curation/deep-generated/shaders/MdfBRX-The_Drive_Home.md) |
| 18 | Elevated / 程序化山地飞行场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/MdX3Rr-Elevated.md) |
| 19 | Tribute - Journey! / Journey 风格的程序化沙漠场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md) |
| 20 | Voxel Edges / 体素边缘检测 shader | 体素、网格遍历与离散空间 | 3 | core | 84 | [doc](../curation/deep-generated/shaders/4dfGzs-Voxel_Edges.md) |
| 21 | Plasma Globe / 程序化等离子球 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 85 | [doc](../curation/deep-generated/shaders/XsjXRm-Plasma_Globe.md) |
| 22 | Hash without Sine / 跨平台 hash 函数工具 shader | Hash、随机、噪声与 fBM | 2 | reference | 97 | [doc](../curation/deep-generated/shaders/4djSRW-Hash_without_Sine.md) |
| 23 | Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 82 | [doc](../curation/deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) |
| 24 | Auroras / 全程序极光 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XtGGRt-Auroras.md) |
| 25 | 2D Clouds / 轻量 2D 程序云 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 87 | [doc](../curation/deep-generated/shaders/4tdSWr-2D_Clouds.md) |
| 26 | Multiscale MIP Fluid / 实验性多尺度流体模拟 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 86 | [doc](../curation/deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) |
| 27 | Very fast procedural ocean / 追求速度的程序海面 shader | 水体与海面 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) |
| 28 | fractal pyramid / 短小的分形 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 82 | [doc](../curation/deep-generated/shaders/tsXBzS-fractal_pyramid.md) |
| 29 | Selfie Girl / 复杂的程序化角色 SDF shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 90 | [doc](../curation/deep-generated/shaders/WsSBzh-Selfie_Girl.md) |
| 30 | The Universe Within / 音乐响应的抽象网络飞行 shader | 音频、鼠标、键盘与交互控制 | 3 | core | 86 | [doc](../curation/deep-generated/shaders/lscczl-The_Universe_Within.md) |
| 31 | [NV15] Space Curvature / 空间弯曲主题的科幻 shader | 星空、星云、行星与宇宙尺度 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) |
| 32 | Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 80 | [doc](../curation/deep-generated/shaders/XXyGzh-Zippy_Zaps_394_Chars_.md) |
| 33 | spilled / 快速反馈式流体 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/MsGSRd-spilled.md) |
| 34 | GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集 | 坐标系统、时间驱动与调色 | 1 | tutorial | 99 | [doc](../curation/deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) |
| 35 | Paint streams / 像素粒子追踪的保守流体/颜料流 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/WtfyDj-Paint_streams.md) |
| 36 | [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | PBR、BRDF、粗糙度与金属度 | 3 | tutorial | 100 | [doc](../curation/deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| 37 | Sirenian Dawn / 程序化外星黎明地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 88 | [doc](../curation/deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) |
| 38 | Simplicity Galaxy / 音乐响应的分形星云 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 84 | [doc](../curation/deep-generated/shaders/MslGWN-Simplicity_Galaxy.md) |
| 39 | Perspex Web Lattice / 二阶 Voronoi 高度场晶格 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/Mld3Rn-Perspex_Web_Lattice.md) |
| 40 | Coastal Landscape / 完全程序绘制的梵高风海岸景观 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/fstyD4-Coastal_Landscape.md) |
| 41 | Warping - procedural 2 / IQ 的 domain warping 教学型 shader | Hash、随机、噪声与 fBM | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) |
| 42 | Cloud Ten / 低空穿越云海的体积云 shader | 云、雾、烟与体积积分 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XtS3DD-Cloud_Ten.md) |
| 43 | Palettes / 余弦调色板公式演示 shader | 坐标系统、时间驱动与调色 | 1 | tutorial | 98 | [doc](../curation/deep-generated/shaders/ll2GD3-Palettes.md) |
| 44 | Hex Glitch / 复杂的六边形故障/干扰 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/lfscD7-Hex_Glitch.md) |
| 45 | notebook drawings / 视频到手绘笔记本风格的后处理 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/XtVGD1-notebook_drawings.md) |
| 46 | Volumetric explosion / 球形体积爆炸 shader | 火焰、极光、闪电、等离子与能量线 | 4 | core | 88 | [doc](../curation/deep-generated/shaders/lsySzd-Volumetric_explosion.md) |
| 47 | VolumetricIntegration / 参与介质体积积分教学 shader | 云、雾、烟与体积积分 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/XlBSRz-VolumetricIntegration.md) |
| 48 | up in the cloud sea / 分层插画云海 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) |
| 49 | 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader | SDF 基元、布尔组合与 Raymarching | 4 | case-study | 86 | [doc](../curation/deep-generated/shaders/cs2GWD-20221105_inercia_intended_one.md) |
| 50 | Music - Pirates / 以程序音乐为核心的 shader | 音频、鼠标、键盘与交互控制 | 4 | case-study | 90 | [doc](../curation/deep-generated/shaders/ldXXDj-Music_-_Pirates.md) |
| 51 | Goo / 半透明黏液材质 shader | 半透明、次表面散射与有机材质 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lllBDM-Goo.md) |
| 52 | [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻 | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) |
| 53 | Octagrams / 短小的 octagram/arabesque 风格 rayma... | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/tlVGDt-Octagrams.md) |
| 54 | Lover 2 / 多 buffer 的生成式一笔画曲线 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/ssjyWc-Lover_2.md) |
| 55 | Volcanic / 外星火山地形 shader | 地形、山谷、沙漠与自然场景 | 5 | capstone | 93 | [doc](../curation/deep-generated/shaders/XsX3RB-Volcanic.md) |
| 56 | Tileable Water Caustic / 极简可平铺水下焦散 shader | 水体与海面 | 2 | core | 91 | [doc](../curation/deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) |
| 57 | Hell / 体积地狱/火焰云 shader | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/MdfGRX-Hell.md) |
| 58 | Cubescape / 音乐响应的圆角方块地景 shader | 体素、网格遍历与离散空间 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/Msl3Rr-Cubescape.md) |
| 59 | Gargantua With HDR Bloom / 四 pass 的 Gargantua 黑洞复刻 shader | 星空、星云、行星与宇宙尺度 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) |
| 60 | Chimera's Breath / 带 vorticity confinement 的实时 2D... | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 92 | [doc](../curation/deep-generated/shaders/4tGfDW-Chimera_s_Breath.md) |

# 1. 基础语言：坐标、形状、随机与读代码

让学习者能读懂单个 fragment 如何从坐标、时间和颜色函数生成画面。

## 1.1 坐标系统、时间驱动与调色

掌握 fragCoord 到 UV、屏幕比例修正、时间动画、palette、gamma 和基础颜色输出。

### 要掌握的概念

- fragCoord
- iResolution
- UV 归一化
- 时间动画
- palette
- gamma

### 练习目标

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

### 读法

先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 9 | Shader Art Coding Introduction / shader art 入门型发光图案 | 1 | tutorial | 一个 shader art 入门型发光图案。它用规范化坐标、重复空间、距离线条和调色板函数构造对称的霓虹徽章。适合学习如何从一个片元坐标出发，逐步得到重复图形、颜色变化和 glow，而不是学习复杂 3D 或物理渲染。 | [doc](../curation/deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) |
| 34 | GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集 | 1 | tutorial | 一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 TUTORIAL 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为 AI/人类学习 2D shader 基础概念的结构化样本。 | [doc](../curation/deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) |
| 43 | Palettes / 余弦调色板公式演示 shader | 1 | tutorial | 一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。 | [doc](../curation/deep-generated/shaders/ll2GD3-Palettes.md) |
| 223 | Will it blend / 颜色插值方式对比 shader | 2 | reference | 一个颜色插值方式对比 shader。它把 RGB、HSV、CIE Lch 和自定义饱和度修正混合放在同一画面中，直观展示为什么普通 RGB lerp 容易变灰，以及如何通过颜色空间或饱和度补偿得到更鲜活的渐变。 | [doc](../curation/deep-generated/shaders/lsdGzN-Will_it_blend.md) |
| 165 | [SIG2014] - Total Noob / 极坐标入门 shader | 1 | tutorial | 一个极坐标入门 shader：把屏幕点转为角度和半径，用角度控制循环 RGB 颜色，用径向反比衰减画出发光圆环。代码简单但完整展示了 polar mapping、时间变色和基础 glow 的组合。 | [doc](../curation/deep-generated/shaders/XdlSDs-_SIG2014_-_Total_Noob.md) |
| 369 | Smooth HSV / 平滑 HSV 转 RGB 的颜色空间演示 | 1 | tutorial | 一个平滑 HSV 转 RGB 的颜色空间演示。它在标准 HSV 分段线性转换之后加入 cubic smoothstep，使 hue 线性变化时 RGB 分量更连续，并用全屏 hue/value 渐变对比标准版本和平滑版本。 | [doc](../curation/deep-generated/shaders/MsS3Wc-Smooth_HSV.md) |
| 951 | Sphere mappings / Sphere mappings 相关的程序视觉效果 | 2 | tutorial | Sphere mappings 是一个Sphere mappings 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只… | [doc](../curation/deep-generated/shaders/4sjXW1-Sphere_mappings.md) |
| 233 | glow shader test 2 / 极坐标噪声驱动的发光环测试 shader | 2 | tutorial | 一个极坐标噪声驱动的发光环测试 shader。它把屏幕空间映射成环形坐标，用火焰噪声生成边缘扰动，再用紫蓝色 ramp 着色，适合学习选中轮廓、能量护盾或圆形 UI glow 的基础做法。 | [doc](../curation/deep-generated/shaders/4dSfDK-glow_shader_test_2.md) |
| 938 | Glossy Gradients / Glossy Gradients 相关的程序视觉效果 | 1 | case-study | Glossy Gradients 是一个Glossy Gradients 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 | [doc](../curation/deep-generated/shaders/lX2GDR-Glossy_Gradients.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 9 | Shader Art Coding Introduction / shader art 入门型发光图案 | 坐标系统、时间驱动与调色 | 1 | tutorial | 99 | [doc](../curation/deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) |
| 34 | GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集 | 坐标系统、时间驱动与调色 | 1 | tutorial | 99 | [doc](../curation/deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) |
| 43 | Palettes / 余弦调色板公式演示 shader | 坐标系统、时间驱动与调色 | 1 | tutorial | 98 | [doc](../curation/deep-generated/shaders/ll2GD3-Palettes.md) |
| 223 | Will it blend / 颜色插值方式对比 shader | 坐标系统、时间驱动与调色 | 2 | reference | 95 | [doc](../curation/deep-generated/shaders/lsdGzN-Will_it_blend.md) |
| 165 | [SIG2014] - Total Noob / 极坐标入门 shader | 坐标系统、时间驱动与调色 | 1 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XdlSDs-_SIG2014_-_Total_Noob.md) |
| 369 | Smooth HSV / 平滑 HSV 转 RGB 的颜色空间演示 | 坐标系统、时间驱动与调色 | 1 | tutorial | 92 | [doc](../curation/deep-generated/shaders/MsS3Wc-Smooth_HSV.md) |
| 951 | Sphere mappings / Sphere mappings 相关的程序视觉效果 | 坐标系统、时间驱动与调色 | 2 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4sjXW1-Sphere_mappings.md) |
| 233 | glow shader test 2 / 极坐标噪声驱动的发光环测试 shader | 坐标系统、时间驱动与调色 | 2 | tutorial | 86 | [doc](../curation/deep-generated/shaders/4dSfDK-glow_shader_test_2.md) |
| 938 | Glossy Gradients / Glossy Gradients 相关的程序视觉效果 | 坐标系统、时间驱动与调色 | 1 | case-study | 82 | [doc](../curation/deep-generated/shaders/lX2GDR-Glossy_Gradients.md) |

## 1.2 2D 形状函数、mask 与抗锯齿

用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

### 要掌握的概念

- shape mask
- smoothstep
- 2D SDF
- 局部坐标
- fwidth
- 导数抗锯齿

### 练习目标

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

### 读法

先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 78 | 2d signed distance functions / 2D SDF 教程型 shader | 2 | tutorial | 一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。 | [doc](../curation/deep-generated/shaders/4dfXDn-2d_signed_distance_functions.md) |
| 511 | Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | 3 | tutorial | 一个二次 Bezier SDF 的教学实现。它完整展示了如何通过三次方程求最近点，并补上曲线两侧符号、控制点和等距线可视化。 | [doc](../curation/deep-generated/shaders/ltXSDB-Bezier_-_Signed_Distance.md) |
| 560 | Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 3 | tutorial | 一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 fract + step 网格进行左右对比。 | [doc](../curation/deep-generated/shaders/XtBfzz-Filtered_grid_box_2D_.md) |
| 227 | Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | 2 | tutorial | 一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。 | [doc](../curation/deep-generated/shaders/lsXcWn-Smiley_Tutorial.md) |
| 844 | Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader | 3 | tutorial | 一个很适合作教学的 DFT 曲线插值 shader。它把离散点路径拆成 Fourier 系数，再在片元里重建连续曲线，显示“有限点集如何变成平滑周期曲线”。 | [doc](../curation/deep-generated/shaders/4lGSDw-Fourier_-_interpolation.md) |
| 173 | Hexagons - distance / 二维六边形距离函数演示 | 2 | tutorial | 一个二维六边形距离函数演示。它把屏幕坐标映射到斜六边形网格，一次返回 cell id、边界距离和中心距离，再用这些距离画出蜂窝边、同心纹和噪声驱动的红色区域。 | [doc](../curation/deep-generated/shaders/Xd2GR3-Hexagons_-_distance.md) |
| 790 | Smoothsteps / Smoothsteps 相关的程序视觉效果 | 1 | tutorial | Smoothsteps 是一个Smoothsteps 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 | [doc](../curation/deep-generated/shaders/st2BRd-Smoothsteps.md) |
| 730 | Glorious Line Algorithm / 图像后处理或屏幕滤镜效果 | 2 | tutorial | Glorious Line Algorithm 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 SDF / distance field。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 | [doc](../curation/deep-generated/shaders/4tc3DX-Glorious_Line_Algorithm.md) |
| 930 | 2D SDF Toy / 以程序几何为核心的三维 shader | 2 | tutorial | 2D SDF Toy 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、texture / media sampling。它基本依靠 GLS… | [doc](../curation/deep-generated/shaders/XsyGRW-2D_SDF_Toy.md) |
| 934 | filtered checker (box, 2D) / 屏幕空间后处理效果 | 3 | tutorial | filtered checker (box, 2D) 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、path tracing / ray tracing、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没… | [doc](../curation/deep-generated/shaders/XlcSz2-filtered_checker_box_2D_.md) |
| 344 | Isoline triangle / fwidth 等值线三角图案 shader | 3 | tutorial | 一个 fwidth 等值线三角图案 shader。它用可平滑重复的 simplex-ish 噪声生成连续标量场，再用取模、triangle wave 和 fwidth 转成均匀黑色等高线，最后用三角形距离场调节线宽，制造线条绕过黑色三角的版画效果。 | [doc](../curation/deep-generated/shaders/Xt3yDS-Isoline_triangle.md) |
| 415 | Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例 | 3 | tutorial | 一个余弦调色函数的带限合成示例。它把 cos(x) 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。 | [doc](../curation/deep-generated/shaders/WtScDt-Bandlimited_Synthesis_1.md) |
| 429 | Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader | 3 | tutorial | 一个单 pass 的抗锯齿噪声等高线 shader。它不是靠多重采样硬堆画质，而是用 fwidth 构造 smooth fract / smooth floor，让量化噪声的分界线自然变软，再叠加偏移采样形成线条高光和纸片感。 | [doc](../curation/deep-generated/shaders/ldscWH-Smooth_Noise_Contours.md) |
| 657 | Straight Flagstone Tiles / 非对称矩形石板 tiling shader | 3 | tutorial | 非对称矩形石板 tiling shader。它先用随机 span 算出当前 tile id 和尺寸，再推导局部 UV、边界距离、圆角缝隙、稳定调色和每块独立纹理采样，是学习程序化砖块/石板材质生成的实用模板。 | [doc](../curation/deep-generated/shaders/7tKGRc-Straight_Flagstone_Tiles.md) |
| 694 | Favela / “六边形网格里的等距城市生成器” | 4 | core | Favela 是一个“六边形网格里的等距城市生成器”。它没有真实 3D 几何，而是用 hex cell 的局部坐标和大量 2D 距离函数画出房屋三面、窗户、屋顶设施和树，再用 hash/noise 让每个格子略有不同。JSON 里的 musicstream 不是当前画面的实际依赖。 | [doc](../curation/deep-generated/shaders/ldGcDh-Favela.md) |
| 625 | Planetary gears / 2D 程序齿轮动画 | 2 | tutorial | Planetary gears 是一个 2D 程序齿轮动画。它用极坐标 sine 周期函数生成齿形，用数值梯度把隐式函数转成边界距离，再用 smoothstep 抗锯齿绘制多个旋转齿轮。它适合作为机械图案、SVG-like shader shape 和 polar SDF 的参考。 | [doc](../curation/deep-generated/shaders/MsGczV-Planetary_gears.md) |
| 479 | Smooth Voronoi Contours / 平滑 Voronoi 等值线示例 | 3 | tutorial | 一个平滑 Voronoi 等值线示例。它用 inverse-power 累积生成连续 Voronoi 标量场，再用数值梯度调节 contour 宽度，在不做多采样的情况下得到稳定的平滑轮廓。 | [doc](../curation/deep-generated/shaders/4sdXDX-Smooth_Voronoi_Contours.md) |
| 522 | Isometric City 2.5D / 纯 2D 片元实现的等距城市 | 4 | core | 一个纯 2D 片元实现的等距城市。它用 tile id、等距坐标变换和手写 zbuffer 画出水陆道路、不同高度建筑和树木，不依赖 raymarch、mesh 或 rasterizer。 | [doc](../curation/deep-generated/shaders/MljXzz-Isometric_City_2.5D.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 78 | 2d signed distance functions / 2D SDF 教程型 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4dfXDn-2d_signed_distance_functions.md) |
| 511 | Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/ltXSDB-Bezier_-_Signed_Distance.md) |
| 560 | Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/XtBfzz-Filtered_grid_box_2D_.md) |
| 227 | Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/lsXcWn-Smiley_Tutorial.md) |
| 844 | Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4lGSDw-Fourier_-_interpolation.md) |
| 173 | Hexagons - distance / 二维六边形距离函数演示 | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/Xd2GR3-Hexagons_-_distance.md) |
| 790 | Smoothsteps / Smoothsteps 相关的程序视觉效果 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 93 | [doc](../curation/deep-generated/shaders/st2BRd-Smoothsteps.md) |
| 730 | Glorious Line Algorithm / 图像后处理或屏幕滤镜效果 | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 93 | [doc](../curation/deep-generated/shaders/4tc3DX-Glorious_Line_Algorithm.md) |
| 930 | 2D SDF Toy / 以程序几何为核心的三维 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 93 | [doc](../curation/deep-generated/shaders/XsyGRW-2D_SDF_Toy.md) |
| 934 | filtered checker (box, 2D) / 屏幕空间后处理效果 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/XlcSz2-filtered_checker_box_2D_.md) |
| 344 | Isoline triangle / fwidth 等值线三角图案 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/Xt3yDS-Isoline_triangle.md) |
| 415 | Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/WtScDt-Bandlimited_Synthesis_1.md) |
| 429 | Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/ldscWH-Smooth_Noise_Contours.md) |
| 657 | Straight Flagstone Tiles / 非对称矩形石板 tiling shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/7tKGRc-Straight_Flagstone_Tiles.md) |
| 694 | Favela / “六边形网格里的等距城市生成器” | 2D 形状函数、mask 与抗锯齿 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ldGcDh-Favela.md) |
| 625 | Planetary gears / 2D 程序齿轮动画 | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 91 | [doc](../curation/deep-generated/shaders/MsGczV-Planetary_gears.md) |
| 479 | Smooth Voronoi Contours / 平滑 Voronoi 等值线示例 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4sdXDX-Smooth_Voronoi_Contours.md) |
| 522 | Isometric City 2.5D / 纯 2D 片元实现的等距城市 | 2D 形状函数、mask 与抗锯齿 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MljXzz-Isometric_City_2.5D.md) |
| 216 | NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/WdK3Dz-NEON_LOVE.md) |
| 204 | Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/llSyDh-Hexagonal_Maze_Flow.md) |
| 478 | ice and fire / 抖动三角晶格着色器 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 90 | [doc](../curation/deep-generated/shaders/MdfBzl-ice_and_fire.md) |
| 558 | Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/NlK3Wt-Cyberspace_data_warehouse.md) |
| 442 | Ring Twister / 完全 2D 的扭转环带 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/Xt23z3-Ring_Twister.md) |
| 813 | [SIG15] sigmoids n sines / 纯数学 2D procedural 条目 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 89 | [doc](../curation/deep-generated/shaders/ltfXzj-_SIG15_sigmoids_n_sines.md) |
| 424 | Heart - 2D / 极简 2D 心形公式 shader | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 88 | [doc](../curation/deep-generated/shaders/XsfGRn-Heart_-_2D.md) |
| 153 | square wave / Fourier epicycle 方波/三角波构造示意 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 88 | [doc](../curation/deep-generated/shaders/4tXSzM-square_wave.md) |
| 306 | Circle pattern / 交错双网格程序图案 | 2D 形状函数、mask 与抗锯齿 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/lss3Df-Circle_pattern.md) |
| 854 | Hexagon X5 / 以程序几何为核心的三维 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4cVfWG-Hexagon_X5.md) |
| 122 | isovalues 3 / 短小的噪声等值线反馈 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/ldfczS-isovalues_3.md) |
| 133 | Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的... | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4td3zj-Raymarched_Hexagonal_Truchet.md) |
| 221 | Hex marching / 六边形平面层叠出来的霓虹隧道 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/NdKyDw-Hex_marching.md) |
| 325 | Weird Truchet / New Keyboard / log-polar Truchet 图案练习 | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4ccfRn-Weird_Truchet_New_Keyboard.md) |
| 487 | Jeweled Vortex / 以复平面/极坐标幂变换为核心的 2D 数学漩涡 | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/fdjfDc-Jeweled_Vortex.md) |
| 586 | A Spiral of Circles / 极简螺旋圆点动画 shader | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 87 | [doc](../curation/deep-generated/shaders/Md2yWR-A_Spiral_of_Circles.md) |
| 341 | Overly satisfying / 极坐标同心弧动画 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 87 | [doc](../curation/deep-generated/shaders/Mts3zM-Overly_satisfying.md) |
| 110 | Triangle Grid Contouring / 三角网格等值线绘制实验 | 2D 形状函数、mask 与抗锯齿 | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/WtfGDX-Triangle_Grid_Contouring.md) |
| 486 | cube wave 3 / 极简的线框立方体波 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 86 | [doc](../curation/deep-generated/shaders/lcSGDD-cube_wave_3.md) |
| 552 | Waves / 极简发光波形 shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 86 | [doc](../curation/deep-generated/shaders/4dsGzH-Waves.md) |
| 587 | tiles, interesting patterns / 短小的旋转 tile pattern shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 86 | [doc](../curation/deep-generated/shaders/mdBSRt-tiles_interesting_patterns.md) |
| 258 | DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/wtcSzN-DVD_Bounce.md) |
| 292 | rosace 3c / 短代码极坐标花结 shader | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/Ms3SzB-rosace_3c.md) |
| 400 | Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/4ctcRl-Segmented_spiral_whirlpool.md) |
| 611 | 70s Melt / 正弦迭代 warp 的迷幻色场 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/XsX3zl-70s_Melt.md) |
| 706 | wave greek frieze 5 (animated) / 程序化水体或海面效果 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/XtSBDK-wave_greek_frieze_5_animated_.md) |
| 141 | Discoteq 2 / 18 行的极简发光线条 shader | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 85 | [doc](../curation/deep-generated/shaders/DtXfDr-Discoteq_2.md) |
| 385 | Shiny Circle / 低复杂度的 2D 发光圆环 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 85 | [doc](../curation/deep-generated/shaders/ltBXRc-Shiny_Circle.md) |
| 738 | Time Coordinates / Time Coordinates 相关的程序视觉效果 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 85 | [doc](../curation/deep-generated/shaders/Xd2XWR-Time_Coordinates.md) |
| 111 | Bubbles / 极简二维气泡动画 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 84 | [doc](../curation/deep-generated/shaders/4dl3zn-Bubbles.md) |
| 323 | [SH2014] Cellular / 简洁的 2D 细胞图案动画 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 84 | [doc](../curation/deep-generated/shaders/Xs2GDd-_SH2014_Cellular.md) |
| 329 | Supah frosted glass / 极简 frosted glass 遮罩实验 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 84 | [doc](../curation/deep-generated/shaders/7tyyDy-Supah_frosted_glass.md) |
| 364 | Pretty Hip / 极简 2D 菱形方格动效 | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/XsBfRW-Pretty_Hip.md) |
| 764 | Flower of life RGB / Flower of life RGB 相关的程序视觉效果 | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/4dGGzc-Flower_of_life_RGB.md) |
| 841 | Deform - square tunnel / Deform - square tunnel 相关的程序视觉效果 | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/Ms2SWW-Deform_-_square_tunnel.md) |
| 179 | Fovea detector / 用于观察中央凹视觉范围的感知实验 shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 83 | [doc](../curation/deep-generated/shaders/4dsXzM-Fovea_detector.md) |
| 736 | Snow (as shown in sweden) / Snow (as shown in sweden) 相关的程序... | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 83 | [doc](../curation/deep-generated/shaders/Mdt3Df-Snow_as_shown_in_sweden_.md) |
| 959 | Light Circles / 太空、星云或天体视觉效果 | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 82 | [doc](../curation/deep-generated/shaders/MlyGzW-Light_Circles.md) |

## 1.3 Hash、随机、噪声与 fBM

理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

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

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 22 | Hash without Sine / 跨平台 hash 函数工具 shader | 2 | reference | 一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和 sound shader 提供更稳定的伪随机数。 | [doc](../curation/deep-generated/shaders/4djSRW-Hash_without_Sine.md) |
| 210 | Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader | 2 | reference | 一个 GPU hash 函数论文配套可视化 shader。它收集多种常见 hash/RNG 实现，并把输出按 bitplane 或 RGB 形式铺成网格，方便直接观察随机函数的条纹、相关性和位分布质量。 | [doc](../curation/deep-generated/shaders/XlGcRh-Hash_Functions_for_GPU_Rendering.md) |
| 311 | 1D, 2D & 3D Value Noise / value noise 教学 shader | 2 | tutorial | 一个 value noise 教学 shader。它实现 1D、2D、3D 三个版本的整数格 value noise 和 fbm，并在同一画面里分别展示曲线、平面纹理和三维球体/地面材质效果。 | [doc](../curation/deep-generated/shaders/4dS3Wd-_1D_2D_3D_Value_Noise.md) |
| 491 | Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader | 1 | tutorial | 一个最小 2D Voronoi/Worley 教学 shader。它遍历 3x3 邻域找最近 feature point，返回距离和 cell ID，并用动画 feature point、palette 和距离衰减生成彩色细胞图案。 | [doc](../curation/deep-generated/shaders/MslGD8-Voronoi_-_basic.md) |
| 613 | Noise - value - 2D / 这是一个 2D value noise 教学 shader | 1 | tutorial | 这是一个 2D value noise 教学 shader：左边展示单层 value noise 的块状插值结果，右边展示相同噪声函数经过 4 层 fBM 后的自然纹理效果。代码短、依赖少，特别适合学习程序噪声从格点 hash 到平滑插值再到多尺度叠加的完整路径。 | [doc](../curation/deep-generated/shaders/lsf3WH-Noise_-_value_-_2D.md) |
| 637 | Noise - gradient - 2D / gradient noise 教学 shader | 1 | tutorial | Noise - gradient - 2D 是一个 gradient noise 教学 shader。它用格点随机梯度向量和局部位移点积生成连续噪声，并展示单层 noise 与 4 octave fBM 的差异。适合和 lsf3WH 的 value noise 成对学习，理解程序噪声质量与计算成本之间的权衡。 | [doc](../curation/deep-generated/shaders/XdXGW8-Noise_-_gradient_-_2D.md) |
| 126 | Voronoise / Voronoi 与噪声之间的连续泛化函数 | 2 | tutorial | 一个 Voronoi 与噪声之间的连续泛化函数。它对邻近网格 feature point 的随机值按距离加权平均，并用两个参数控制点的抖动程度和距离权重尖锐度，从而在细胞噪声、平滑噪声和 Voronoi 感之间过渡。 | [doc](../curation/deep-generated/shaders/Xd23Dh-Voronoise.md) |
| 283 | Noise - value - 3D / MIT 许可的 3D value noise 教程 shader | 2 | tutorial | 一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平面上对比单层 3D value noise 与多层 fBm 的颗粒和平滑效果。 | [doc](../curation/deep-generated/shaders/4sfGzS-Noise_-_value_-_3D.md) |
| 431 | Noise Lab (3D) / 3D noise lab 教学 shader | 2 | tutorial | 一个 3D noise lab 教学 shader。它在同一场景中实现 value/perlin/simplex noise，并展示普通累加、绝对值累加、sin 变体等组合如何生成云、火、大理石和球体纹理。 | [doc](../curation/deep-generated/shaders/4sc3z2-Noise_Lab_3D_.md) |
| 652 | 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader | 2 | tutorial | MIT 许可的 3D simplex noise 教学 shader。它完整实现 random3、skew/unskew、四面体 surflet 权重和 4 octave fractal simplex，对比展示基础 simplex 与旋转 octave fBM，是程序噪声模块的基础参考。 | [doc](../curation/deep-generated/shaders/XsX3zB-3d_simplex_noise.md) |
| 41 | Warping - procedural 2 / IQ 的 domain warping 教学型 shader | 3 | tutorial | 一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。 | [doc](../curation/deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) |
| 117 | Warping - procedural 1 / 经典二维域扭曲纹理 | 3 | tutorial | 一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。 | [doc](../curation/deep-generated/shaders/4s23zz-Warping_-_procedural_1.md) |
| 453 | Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle... | 4 | reference | 一个用于体积云的 tileable 3D Perlin-Worley noise 生成器和诊断视图。它把多个三维噪声通道打包到 2D buffer 的 RGBA 中，通过鼠标切换切片，展示 Perlin-Worley 主体形状和高频 Worley 侵蚀纹理如何组合成云体密度。 | [doc](../curation/deep-generated/shaders/3dVXDc-Tileable_Perlin-Worley_3D.md) |
| 885 | Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果 | 1 | tutorial | Noise - simplex - 2D 是一个Noise - simplex - 2D 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖… | [doc](../curation/deep-generated/shaders/Msf3WH-Noise_-_simplex_-_2D.md) |
| 77 | Voronoi - distances / 正确计算 Voronoi 细胞内部距离和边界的教学 shader | 2 | tutorial | 一个正确计算 Voronoi 细胞内部距离和边界的教学 shader。它先找到最近特征点，再用最近点与邻居点的中垂线计算 cell 内部到边界的真实距离，从而得到不退化的灰色等距线和精确黄色边界。 | [doc](../curation/deep-generated/shaders/ldl3W8-Voronoi_-_distances.md) |
| 94 | Base warp fBM / domain-warped fBM 基础纹理 | 2 | tutorial | 一个 domain-warped fBM 基础纹理。它用嵌套 fbm 反复扭曲采样坐标，让普通 value noise 变成流动的粉紫云雾/液体纹理，并用自定义 colormap 映射成高饱和色块。 | [doc](../curation/deep-generated/shaders/tdG3Rd-Base_warp_fBM.md) |
| 324 | noise distributions / 随机分布教学 shader | 2 | tutorial | 一个随机分布教学 shader。它比较均匀随机、两个样本平均、四个样本平均和八个样本平均产生的纹理与直方图，展示如何从 uniform noise 构造 triangular/近似 Gaussian noise。 | [doc](../curation/deep-generated/shaders/4ssXRX-noise_distributions.md) |
| 906 | Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果 | 1 | tutorial | Voronoi - smooth 是一个Voronoi - smooth 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、Voronoi / cellular、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buf… | [doc](../curation/deep-generated/shaders/ldB3zc-Voronoi_-_smooth.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 22 | Hash without Sine / 跨平台 hash 函数工具 shader | Hash、随机、噪声与 fBM | 2 | reference | 97 | [doc](../curation/deep-generated/shaders/4djSRW-Hash_without_Sine.md) |
| 210 | Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader | Hash、随机、噪声与 fBM | 2 | reference | 97 | [doc](../curation/deep-generated/shaders/XlGcRh-Hash_Functions_for_GPU_Rendering.md) |
| 311 | 1D, 2D & 3D Value Noise / value noise 教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 97 | [doc](../curation/deep-generated/shaders/4dS3Wd-_1D_2D_3D_Value_Noise.md) |
| 491 | Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 96 | [doc](../curation/deep-generated/shaders/MslGD8-Voronoi_-_basic.md) |
| 613 | Noise - value - 2D / 这是一个 2D value noise 教学 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 96 | [doc](../curation/deep-generated/shaders/lsf3WH-Noise_-_value_-_2D.md) |
| 637 | Noise - gradient - 2D / gradient noise 教学 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 96 | [doc](../curation/deep-generated/shaders/XdXGW8-Noise_-_gradient_-_2D.md) |
| 126 | Voronoise / Voronoi 与噪声之间的连续泛化函数 | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/Xd23Dh-Voronoise.md) |
| 283 | Noise - value - 3D / MIT 许可的 3D value noise 教程 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4sfGzS-Noise_-_value_-_3D.md) |
| 431 | Noise Lab (3D) / 3D noise lab 教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4sc3z2-Noise_Lab_3D_.md) |
| 652 | 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/XsX3zB-3d_simplex_noise.md) |
| 41 | Warping - procedural 2 / IQ 的 domain warping 教学型 shader | Hash、随机、噪声与 fBM | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) |
| 117 | Warping - procedural 1 / 经典二维域扭曲纹理 | Hash、随机、噪声与 fBM | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4s23zz-Warping_-_procedural_1.md) |
| 453 | Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle... | Hash、随机、噪声与 fBM | 4 | reference | 96 | [doc](../curation/deep-generated/shaders/3dVXDc-Tileable_Perlin-Worley_3D.md) |
| 885 | Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 1 | tutorial | 95 | [doc](../curation/deep-generated/shaders/Msf3WH-Noise_-_simplex_-_2D.md) |
| 77 | Voronoi - distances / 正确计算 Voronoi 细胞内部距离和边界的教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/ldl3W8-Voronoi_-_distances.md) |
| 94 | Base warp fBM / domain-warped fBM 基础纹理 | Hash、随机、噪声与 fBM | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/tdG3Rd-Base_warp_fBM.md) |
| 324 | noise distributions / 随机分布教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4ssXRX-noise_distributions.md) |
| 906 | Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 1 | tutorial | 94 | [doc](../curation/deep-generated/shaders/ldB3zc-Voronoi_-_smooth.md) |
| 802 | A faster triangle noise / A faster triangle noise 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/4t2SDh-A_faster_triangle_noise.md) |
| 403 | Warping - procedural 4 / 经典 2D FBM domain warping 示例 | Hash、随机、噪声与 fBM | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/MdSXzz-Warping_-_procedural_4.md) |
| 428 | Analytic Normals 3D / 3D value noise 解析法线教学 shader | Hash、随机、噪声与 fBM | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XttSz2-Analytic_Normals_3D.md) |
| 791 | Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本 | Hash、随机、噪声与 fBM | 4 | core | 94 | [doc](../curation/deep-generated/shaders/mlsSWH-Visualizing_Curl_Noise.md) |
| 279 | Noise animation - Lava / 基于 flow noise 的二维熔岩动画 | Hash、随机、噪声与 fBM | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/lslXRS-Noise_animation_-_Lava.md) |
| 808 | Voronoi - metrics / Voronoi - metrics 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 1 | tutorial | 92 | [doc](../curation/deep-generated/shaders/MdSGRc-Voronoi_-_metrics.md) |
| 68 | Noise animation - Electric / 二维电场噪声动画 | Hash、随机、噪声与 fBM | 3 | core | 92 | [doc](../curation/deep-generated/shaders/ldlXRS-Noise_animation_-_Electric.md) |
| 441 | Quasi Infinite Zoom Voronoi / Voronoi 版 quasi infinite zoom s... | Hash、随机、噪声与 fBM | 3 | core | 92 | [doc](../curation/deep-generated/shaders/XlBXWw-Quasi_Infinite_Zoom_Voronoi_.md) |
| 286 | Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader | Hash、随机、噪声与 fBM | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/MdlXRS-Noise_animation_-_Flow.md) |
| 535 | Rounded Voronoi Borders / 圆角 Voronoi 边界材质 | Hash、随机、噪声与 fBM | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/ll3GRM-Rounded_Voronoi_Borders.md) |
| 741 | Noise Flow Lines / 二维噪声流线实时近似方案 | Hash、随机、噪声与 fBM | 3 | core | 91 | [doc](../curation/deep-generated/shaders/lsyfDV-Noise_Flow_Lines.md) |
| 671 | 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono... | Hash、随机、噪声与 fBM | 4 | core | 91 | [doc](../curation/deep-generated/shaders/ld3Szs-3D_Cellular_Tiling.md) |
| 106 | Digital Brain / Voronoi 科技网络纹理 | Hash、随机、噪声与 fBM | 2 | core | 90 | [doc](../curation/deep-generated/shaders/4sl3Dr-Digital_Brain.md) |
| 448 | Spherical voronoi / 球面 Voronoi 分布算法可视化 | Hash、随机、噪声与 fBM | 3 | tutorial | 90 | [doc](../curation/deep-generated/shaders/MtBGRD-Spherical_voronoi.md) |
| 653 | Swirly Thing / Curl noise 纹理流动 shader | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4s23WK-Swirly_Thing.md) |
| 681 | Blocks / 纹理化二维 Voronoi 方块 shader | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../curation/deep-generated/shaders/lsSGRc-Blocks.md) |
| 734 | Soap bubbles 2D / 绿色背景上的多层透明肥皂泡 | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../curation/deep-generated/shaders/llsSDf-Soap_bubbles_2D.md) |
| 634 | Rorschach test / 镜像阈值噪声生成墨迹图案的 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/Md33zB-Rorschach_test.md) |
| 412 | Vorocracks marble / Voronoi 裂纹 marble 纹理 | Hash、随机、噪声与 fBM | 3 | core | 89 | [doc](../curation/deep-generated/shaders/Xs3fR4-Vorocracks_marble.md) |
| 826 | Noise 3D Fly Through / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 3 | core | 89 | [doc](../curation/deep-generated/shaders/4ddXW4-Noise_3D_Fly_Through.md) |
| 235 | Dynamism / “噪声梯度的散度”可视化 shader | Hash、随机、噪声与 fBM | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/MtKSWW-Dynamism.md) |
| 474 | Fractal Tiling / 六层随机 cell tiling | Hash、随机、噪声与 fBM | 1 | tutorial | 88 | [doc](../curation/deep-generated/shaders/Ml2GWy-Fractal_Tiling.md) |
| 25 | 2D Clouds / 轻量 2D 程序云 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 87 | [doc](../curation/deep-generated/shaders/4tdSWr-2D_Clouds.md) |
| 944 | Snowy / 程序化自然地形或植被场景 | Hash、随机、噪声与 fBM | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/4dl3R4-Snowy.md) |
| 989 | Texture Repetition I / Texture Repetition I 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 85 | [doc](../curation/deep-generated/shaders/4tsGzf-Texture_Repetition_I.md) |
| 703 | Synth waves / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/Wts3DB-Synth_waves.md) |
| 861 | Gradient Flow / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/wdyczG-Gradient_Flow.md) |
| 927 | Beautypi / Beautypi 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/lsfGRr-Beautypi.md) |
| 976 | Oldschool Tube / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/Mly3WV-Oldschool_Tube.md) |
| 967 | Smoothstep Integral / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/sdBSWc-Smoothstep_Integral.md) |
| 974 | Noise Holes / Noise Holes 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/XdyXz3-Noise_Holes.md) |
| 979 | Glowing Offset Triangles / 程序化发光三角裂缝 shader | Hash、随机、噪声与 fBM | 3 | core | 82 | [doc](../curation/deep-generated/shaders/flt3zl-Glowing_Offset_Triangles.md) |
| 982 | Decorated Christmas Spiral / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 3 | core | 82 | [doc](../curation/deep-generated/shaders/3dVfDc-Decorated_Christmas_Spiral.md) |
| 994 | Sprite Sheet" Text Rendering / "Sprite Sheet" Text Rendering 是... | Hash、随机、噪声与 fBM | 2 | core | 81 | [doc](../curation/deep-generated/shaders/XtfyRS-_Sprite_Sheet_Text_Rendering.md) |
| 971 | Anatomy of an explosion / 太空、星云或天体视觉效果 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/Xss3DS-Anatomy_of_an_explosion.md) |
| 981 | Storm in a teacup / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/tsVcWt-Storm_in_a_teacup.md) |
| 999 | Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景 | Hash、随机、噪声与 fBM | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/W3V3zR-Snub_Polygon_Raymarch_Traversal.md) |
| 963 | Reflect Refract TIR Fresnel RayT / 路径追踪与真实感渲染 | Hash、随机、噪声与 fBM | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md) |
| 996 | Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch | Hash、随机、噪声与 fBM | 4 | advanced | 70 | [doc](../curation/deep-generated/shaders/md2GDD-Inercia_Royaliptic.md) |

## 1.4 读 ShaderToy 工程、拆函数与调试

建立读源码顺序：先找 pass、入口、相机、map、shade、后处理，再记录可复用函数。

### 要掌握的概念

- Image/Buffer/Sound pass
- mainImage
- Common
- 宏开关
- 材质 ID
- 调试视图

### 练习目标

- 给一个 shader 画函数调用图
- 把大型 shader 拆成相机/几何/材质/后期四块
- 记录一个可复用函数库

### 读法

先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 91 | [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程 | 3 | tutorial | 一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。 | [doc](../curation/deep-generated/shaders/4dSfRc-_SH17C_Raymarching_tutorial.md) |
| 646 | [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader | 3 | tutorial | 交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 _mainImage()，让学习者逐步实现 SDF、sphere tracing、法线和光照，是 shader 教学界面设计的优秀参考。 | [doc](../curation/deep-generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) |
| 395 | SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh... | 3 | tutorial | 一个用于解释 SDF sphere tracing 的可视化 shader。它先在 GLSL 中搭建 2D 矢量绘图层，再把 SDF 场景、射线步进、当前安全半径、等值线和方向箭头画成教学图。 | [doc](../curation/deep-generated/shaders/lslXD8-SDF_Tracing_Visualization.md) |
| 152 | Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的... | 3 | tutorial | 一个把 raymarching 过程本身 raymarch 出来的教学 shader。它先渲染球体和地板场景，再在同一 3D 空间中构造屏幕平面、射线方向、步进圆球、步长半径和路径线段，并对这些教学 gizmo 再次 raymarch，从而可视化 sphere tracing 的每一步。 | [doc](../curation/deep-generated/shaders/wlSGWy-Raymarching_in_Raymarching.md) |
| 711 | 2D Vector Field Flow / 矢量场/速度场可视化工具 | 2 | tutorial | 一个矢量场/速度场可视化工具。它按固定 tile 采样向量，用隐式距离绘制抗锯齿箭头，同时把逐像素向量映射成背景颜色，适合调试流体、光流、速度 buffer 或 flow map。 | [doc](../curation/deep-generated/shaders/4s23DG-2D_Vector_Field_Flow.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 91 | [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程 | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 100 | [doc](../curation/deep-generated/shaders/4dSfRc-_SH17C_Raymarching_tutorial.md) |
| 646 | [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 97 | [doc](../curation/deep-generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) |
| 395 | SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh... | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/lslXD8-SDF_Tracing_Visualization.md) |
| 152 | Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的... | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/wlSGWy-Raymarching_in_Raymarching.md) |
| 711 | 2D Vector Field Flow / 矢量场/速度场可视化工具 | 读 ShaderToy 工程、拆函数与调试 | 2 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4s23DG-2D_Vector_Field_Flow.md) |

# 2. 程序几何：射线、SDF、高度场、体素与空间折叠

从二维图形进入三维程序场景，理解射线如何命中几何以及几何如何被程序生成。

## 2.1 相机射线与解析几何求交

掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。

### 要掌握的概念

- camera ray
- sphere intersection
- plane intersection
- box intersection
- depth

### 练习目标

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 314 | Ray Tracing - Primitives / ray-primitive intersection 函数库加... | 5 | reference | 一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示这些函数在真实 ray tracing 流程中的用法。 | [doc](../curation/deep-generated/shaders/tl23Rm-Ray_Tracing_-_Primitives.md) |
| 921 | Raytraced Quartic Surface / 解析四次曲面 ray tracing shader | 5 | reference | 解析四次曲面 ray tracing shader。它把 ray 代入一般四次曲面方程求四次根，使用解析偏导法线做透明曲面的折射/反射，再通过 buffer temporal blur 和 image radial blur 得到玻璃曲面、墙面纹理、阴影和 godray 的组合效果。 | [doc](../curation/deep-generated/shaders/XsGyDh-Raytraced_Quartic_Surface.md) |
| 654 | Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader | 2 | tutorial | 带大量注释的基础 ray tracing 教学 shader。它用 sphere/plane intersection、shadow ray、镜面反射 bounce、diffuse/specular 材质和 epsilon 偏移构建三球一地面的教学场景，适合作为实时 ray tracer 入门代码。 | [doc](../curation/deep-generated/shaders/4ljGRd-Annotated_Ray_Tracing.md) |
| 755 | CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 2 | tutorial | 一个展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。它不需要 SDF，直接把射线交点变成 disk 局部坐标，再在局部坐标中画环形纹理。 | [doc](../curation/deep-generated/shaders/lsfGDB-CoordSys_-_intersection.md) |
| 824 | Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +... | 5 | reference | Stop Motion Fox 是一个“shader 内嵌低模网格 + buffer 顶点动画 + 三角地形 ray tracing + 后期景深”的完整风格化场景。它的重点不是 SDF，而是如何把小型 mesh 和地形追踪塞进 Shadertoy 多 pass 管线，并通过 8fps 动画量化、低多边形材质、雪地色调和 DOF 做出 stop-motio… | [doc](../curation/deep-generated/shaders/3dXGWB-Stop_Motion_Fox.md) |
| 918 | Raytraced Swept BSpline Surfaces / 以程序几何为核心的三维 shader | 5 | reference | Raytraced Swept BSpline Surfaces 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading、path … | [doc](../curation/deep-generated/shaders/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md) |
| 629 | Sphere - projection / 解析投影教学 shader | 3 | tutorial | Sphere - projection 是一个解析投影教学 shader：它同时渲染 3D 球体和该球体在屏幕上的椭圆投影，并给出屏幕像素覆盖面积。它适合作为 LOD、屏幕空间估算和几何调试可视化参考，而不是作为自然天体或 SDF 场景参考。 | [doc](../curation/deep-generated/shaders/XdBGzd-Sphere_-_projection.md) |
| 835 | Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景 | 5 | reference | Robotic Arm Hunting Lights 是一个解析 ray tracer 版的 Shadertoy 机械臂场景。它用显式 primitive intersection 拼出机器人、球阵列和底座，用解析 IK 让机械臂追踪随机亮球，再用少量反射 bounce、emissive 和硬阴影营造暗场追光效果。它适合学习“非 SDF 的 shader … | [doc](../curation/deep-generated/shaders/tlSSDV-Robotic_Arm_Hunting_Lights.md) |
| 536 | Sphere - antialias / 解析球体抗锯齿 demo | 4 | tutorial | 一个解析球体抗锯齿 demo。它对每个球估算像素覆盖率，排序后按覆盖合成，再叠加解析软阴影、遮蔽和 Fresnel，从单 ray 生成平滑球体轮廓。 | [doc](../curation/deep-generated/shaders/MsSSWV-Sphere_-_antialias.md) |
| 732 | Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader | 3 | tutorial | 一个解析求交的圆角方形 tunnel shader。它不用循环步进，而是把 oldschool cylinder tunnel 的交点公式推广到 Minkowski 截面，再用 3D Voronesque 函数给内壁上色和 bump。 | [doc](../curation/deep-generated/shaders/4lSXzh-Traced_Minkowski_Tube.md) |
| 391 | Rasterizer - Object / 片元着色器实现的软件三角形光栅器 | 4 | reference | 一个片元着色器实现的软件三角形光栅器。它把程序生成的变形 mesh 投影到屏幕，对每个像素遍历三角形并做重心插值、深度测试和纹理光照，最终渲染出一个多面体对象。 | [doc](../curation/deep-generated/shaders/4slGzn-Rasterizer_-_Object.md) |
| 712 | Repelling / 解析球体渲染和简易碰撞排斥案例 | 3 | core | 一个解析球体渲染和简易碰撞排斥案例。它适合学习“已知 primitive 时不必 raymarch”的思路：球体可以直接求交、求法线、求阴影，再把简单的 pairwise separation 当作视觉上的碰撞响应。 | [doc](../curation/deep-generated/shaders/XdjXWK-Repelling.md) |
| 874 | Curved Surface Reflection / Curved Surface Reflection 相关的程序... | 4 | core | Curved Surface Reflection 是一个Curved Surface Reflection 相关的程序视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 lighting / material shading、temporal feedback / accumulation、postproc… | [doc](../curation/deep-generated/shaders/msjXDR-Curved_Surface_Reflection.md) |
| 382 | Da Rasterizer / 手写极简 rasterizer shader | 2 | tutorial | 一个手写极简 rasterizer shader。它在 GLSL 里完成旋转/平移矩阵、投影、线段和圆的平滑光栅化，绘出一组透明线框方块和圆形，是理解 3D pipeline 与屏幕空间距离绘制的好样例。 | [doc](../curation/deep-generated/shaders/MsjSzz-Da_Rasterizer.md) |
| 12 | Cube lines / 可配置的发光线条立方体 shader | 3 | core | 一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。 | [doc](../curation/deep-generated/shaders/NslGRN-Cube_lines.md) |
| 608 | sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader | 3 | case-study | 一个解析球体交点加 procedural 热流纹理的 shader。球体本身用 RSph 命中，表面颜色来自沿 normal 坐标采样的 fractal wind/snow 噪声，背景用红色高光环境增强反射。 | [doc](../curation/deep-generated/shaders/XsfBRH-sphere_intersect_pub.md) |
| 881 | Stateless Fight / 图像后处理或屏幕滤镜效果 | 3 | core | Stateless Fight 是一个图像后处理或屏幕滤镜效果。代码结构属于 buffer + image，主要技术线索包括 procedural noise / fbm、lighting / material shading、temporal feedback / accumulation、postprocess / screen filter。它基本依… | [doc](../curation/deep-generated/shaders/tslGz7-Stateless_Fight.md) |
| 148 | Starry planes / CC0 的星形平面隧道 | 2 | tutorial | 一个 CC0 的星形平面隧道。它不是 raymarch 体积，而是沿相机路径逐个求与等距 z 平面的交点，在每个平面上用五角星 SDF 和同心色带生成半透明星形片，再按 alpha 从远到近叠成发光的星形通道。 | [doc](../curation/deep-generated/shaders/MfjyWK-Starry_planes.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 314 | Ray Tracing - Primitives / ray-primitive intersection 函数库加... | 相机射线与解析几何求交 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/tl23Rm-Ray_Tracing_-_Primitives.md) |
| 921 | Raytraced Quartic Surface / 解析四次曲面 ray tracing shader | 相机射线与解析几何求交 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/XsGyDh-Raytraced_Quartic_Surface.md) |
| 654 | Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader | 相机射线与解析几何求交 | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4ljGRd-Annotated_Ray_Tracing.md) |
| 755 | CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 相机射线与解析几何求交 | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/lsfGDB-CoordSys_-_intersection.md) |
| 824 | Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +... | 相机射线与解析几何求交 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/3dXGWB-Stop_Motion_Fox.md) |
| 918 | Raytraced Swept BSpline Surfaces / 以程序几何为核心的三维 shader | 相机射线与解析几何求交 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md) |
| 629 | Sphere - projection / 解析投影教学 shader | 相机射线与解析几何求交 | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XdBGzd-Sphere_-_projection.md) |
| 835 | Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景 | 相机射线与解析几何求交 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/tlSSDV-Robotic_Arm_Hunting_Lights.md) |
| 536 | Sphere - antialias / 解析球体抗锯齿 demo | 相机射线与解析几何求交 | 4 | tutorial | 93 | [doc](../curation/deep-generated/shaders/MsSSWV-Sphere_-_antialias.md) |
| 732 | Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader | 相机射线与解析几何求交 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4lSXzh-Traced_Minkowski_Tube.md) |
| 391 | Rasterizer - Object / 片元着色器实现的软件三角形光栅器 | 相机射线与解析几何求交 | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/4slGzn-Rasterizer_-_Object.md) |
| 712 | Repelling / 解析球体渲染和简易碰撞排斥案例 | 相机射线与解析几何求交 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/XdjXWK-Repelling.md) |
| 874 | Curved Surface Reflection / Curved Surface Reflection 相关的程序... | 相机射线与解析几何求交 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/msjXDR-Curved_Surface_Reflection.md) |
| 382 | Da Rasterizer / 手写极简 rasterizer shader | 相机射线与解析几何求交 | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/MsjSzz-Da_Rasterizer.md) |
| 12 | Cube lines / 可配置的发光线条立方体 shader | 相机射线与解析几何求交 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/NslGRN-Cube_lines.md) |
| 608 | sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader | 相机射线与解析几何求交 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/XsfBRH-sphere_intersect_pub.md) |
| 881 | Stateless Fight / 图像后处理或屏幕滤镜效果 | 相机射线与解析几何求交 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/tslGz7-Stateless_Fight.md) |
| 148 | Starry planes / CC0 的星形平面隧道 | 相机射线与解析几何求交 | 2 | tutorial | 87 | [doc](../curation/deep-generated/shaders/MfjyWK-Starry_planes.md) |

## 2.2 SDF 基元、布尔组合与 Raymarching

理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

### 要掌握的概念

- SDF primitive
- union/subtract/intersect
- smooth min
- raymarch loop
- normal
- AO

### 练习目标

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 2 | Raymarching - Primitives / SDF/raymarching 基元图鉴 | 2 | reference | 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。 | [doc](../curation/deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) |
| 293 | Ray Marching: Part 1 / SDF ray marching 入门教程 shader | 1 | tutorial | 一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。 | [doc](../curation/deep-generated/shaders/llt3R4-Ray_Marching_Part_1.md) |
| 804 | RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | 1 | tutorial | 一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。 | [doc](../curation/deep-generated/shaders/WtGXDD-RayMarching_starting_point.md) |
| 693 | SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | 2 | tutorial | 这是一个非常适合人类学习的 SDF 教程条目。它没有炫技压缩，反而把 raymarching 的每一步用长变量名和注释展开：如何生成相机射线，如何用 SDF 表示球和盒子，如何用距离作为步长前进，如何求法线和上色。 | [doc](../curation/deep-generated/shaders/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |
| 143 | HOWTO: Ray Marching / ray marching 入门教学 shader | 3 | tutorial | 一个 ray marching 入门教学 shader。它用 LESSON 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距离场技术的效果。 | [doc](../curation/deep-generated/shaders/XllGW4-HOWTO_Ray_Marching.md) |
| 672 | Ray Marching: Part 2 / ray marching 教程 shader | 2 | tutorial | 一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。 | [doc](../curation/deep-generated/shaders/lt33z7-Ray_Marching_Part_2.md) |
| 461 | Raymarching Basic / 极简 raymarching 基础示例 | 2 | tutorial | 一个极简 raymarching 基础示例。它用一个 map 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。 | [doc](../curation/deep-generated/shaders/Ml2XRD-Raymarching_Basic.md) |
| 822 | SH - visualizer / MIT 许可的 spherical harmonics 教学可视化 | 3 | tutorial | 一个 MIT 许可的 spherical harmonics 教学可视化。它把 l=0..3 的 16 个 real SH 基函数写成显式公式，用 radius = abs(Y_lm(direction)) 构造 SDF lobes，并用正负号给材质配色。 | [doc](../curation/deep-generated/shaders/lsfXWH-SH_-_visualizer.md) |
| 756 | Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | 4 | tutorial | 一个用解析二次 Bezier 距离函数构造三维有机曲线的 raymarch shader。它把曲线最近点、连续段生成、曲线表面 UV、纹理位移、法线、阴影和 AO 放在一个单 pass 里，是学习“程序曲线变成可渲染 SDF”的高价值样本。 | [doc](../curation/deep-generated/shaders/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| 774 | Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 5 | reference | Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar texture 和简化 BRDF 打出陶瓷、金属、划痕、边缘和景深。它适合作为“2D 图案变 3D 材质墙”的高质量参考。 | [doc](../curation/deep-generated/shaders/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| 848 | Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景 | 5 | reference | Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。它把角色建模、地形、纹理过滤和光照全部写在 GLSL 中，尤其适合作为“复杂 SDF 角色如何由 ellipsoid/Bezier/segment 组合出来”和“ray differentials 如何改善 raymarched texture filtering”的学习样本。由于源码许可… | [doc](../curation/deep-generated/shaders/4dtGWM-Arlo.md) |
| 924 | Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre... | 5 | reference | 一个用 Split4 shape grammar 生成科幻 greeble 的战壕飞行 shader。它把矩形 tile 随机切成 4 个子块并局部递归，挤出为不同高度的科技细节，再用 raymarch、分析阴影、AO、星空和激光做成死亡星战壕式场景。 | [doc](../curation/deep-generated/shaders/4tXcRl-Simple_Greeble_-_Split4.md) |
| 482 | Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例 | 3 | tutorial | 一个 ray marching 教程第六部分的 CSG 示例。它展示旋转变换、SDF primitive、union/intersection/difference、差分法线、view matrix 和 Phong 光照如何串成完整的最小 raymarch demo。 | [doc](../curation/deep-generated/shaders/4tcGDr-Ray_Marching_Part_6.md) |
| 834 | UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra... | 4 | tutorial | 一个重点研究 Truchet 管段 UV mapping 的 raymarch shader。它先用重复 torus 生成曲面，再在命中点局部求最近 arc，推导出管截面角和弧线方向角，把二维图案稳定贴到曲面上。 | [doc](../curation/deep-generated/shaders/NddGzH-UV_Mapping_Truchet_Tiles.md) |
| 708 | Mike / 高质量的 SDF 角色建模案例 | 5 | reference | 一个高质量的 SDF 角色建模案例。它展示了如何从简单 ellipsoid、capsule、segment、smooth boolean 和局部坐标变换搭出可识别角色，并通过材质 id 把建模和 shading 解耦。 | [doc](../curation/deep-generated/shaders/MsXGWr-Mike.md) |
| 744 | Flying Centipede / 单 pass 程序生物 shader | 5 | reference | Flying Centipede 是一个单 pass 程序生物 shader，用路径函数串起 21 个身体节段，再用 SDF/capped cylinder 组合出腿、触须、甲壳和有机组织。视觉上是暗色飞行蜈蚣，技术上是“沿参数曲线复制局部生物零件”的案例。它适合作为程序怪物、分段身体动画、SDF 生物建模、PBR + fake SSS 着色的学习样本。 | [doc](../curation/deep-generated/shaders/ttlGR4-Flying_Centipede.md) |
| 847 | Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景 | 5 | reference | 一个很完整的 SDF 角色小场景。它同时展示了程序角色建模、材质 id 管理、Mandelbrot 屏幕、包围球优化和边缘自适应抗锯齿，适合归入“程序角色 + 工程优化”专题。 | [doc](../curation/deep-generated/shaders/Msc3z8-Shadering_Chameleon_V2.0.md) |
| 825 | [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | 4 | core | 一个用 SDF 平滑布尔组合搭出来的卡通角色 shader。它展示了如何从基础球/胶囊/圆柱形状拼出有表情、有轻微动作的兔子，而不依赖模型资源。 | [doc](../curation/deep-generated/shaders/XlccWH-_SH18_Rabbit_Character.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 2 | Raymarching - Primitives / SDF/raymarching 基元图鉴 | SDF 基元、布尔组合与 Raymarching | 2 | reference | 100 | [doc](../curation/deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) |
| 293 | Ray Marching: Part 1 / SDF ray marching 入门教程 shader | SDF 基元、布尔组合与 Raymarching | 1 | tutorial | 98 | [doc](../curation/deep-generated/shaders/llt3R4-Ray_Marching_Part_1.md) |
| 804 | RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | SDF 基元、布尔组合与 Raymarching | 1 | tutorial | 98 | [doc](../curation/deep-generated/shaders/WtGXDD-RayMarching_starting_point.md) |
| 693 | SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | SDF 基元、布尔组合与 Raymarching | 2 | tutorial | 98 | [doc](../curation/deep-generated/shaders/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |
| 143 | HOWTO: Ray Marching / ray marching 入门教学 shader | SDF 基元、布尔组合与 Raymarching | 3 | tutorial | 98 | [doc](../curation/deep-generated/shaders/XllGW4-HOWTO_Ray_Marching.md) |
| 672 | Ray Marching: Part 2 / ray marching 教程 shader | SDF 基元、布尔组合与 Raymarching | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/lt33z7-Ray_Marching_Part_2.md) |
| 461 | Raymarching Basic / 极简 raymarching 基础示例 | SDF 基元、布尔组合与 Raymarching | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/Ml2XRD-Raymarching_Basic.md) |
| 822 | SH - visualizer / MIT 许可的 spherical harmonics 教学可视化 | SDF 基元、布尔组合与 Raymarching | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/lsfXWH-SH_-_visualizer.md) |
| 756 | Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| 774 | Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| 848 | Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/4dtGWM-Arlo.md) |
| 924 | Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre... | SDF 基元、布尔组合与 Raymarching | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/4tXcRl-Simple_Greeble_-_Split4.md) |
| 482 | Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例 | SDF 基元、布尔组合与 Raymarching | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/4tcGDr-Ray_Marching_Part_6.md) |
| 834 | UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra... | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/NddGzH-UV_Mapping_Truchet_Tiles.md) |
| 708 | Mike / 高质量的 SDF 角色建模案例 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/MsXGWr-Mike.md) |
| 744 | Flying Centipede / 单 pass 程序生物 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/ttlGR4-Flying_Centipede.md) |
| 847 | Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/Msc3z8-Shadering_Chameleon_V2.0.md) |
| 825 | [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 93 | [doc](../curation/deep-generated/shaders/XlccWH-_SH18_Rabbit_Character.md) |
| 566 | Splitting DNA / 原子级 DNA 双螺旋 SDF shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/4d2cWd-Splitting_DNA.md) |
| 690 | Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄... | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/wllczX-Phyllotaxes.md) |
| 696 | Moebius Ants / Moebius Ants 是纯程序 SDF 场景 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/XssczX-Moebius_Ants.md) |
| 702 | ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/wtf3RM-_s_.md) |
| 866 | Abandoned Construction / 程序化 herringbone 建筑场景 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/wdVGD3-Abandoned_Construction.md) |
| 397 | Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿 | SDF 基元、布尔组合与 Raymarching | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/llXGR4-Raymarching_Antialiasing.md) |
| 490 | Metaballs - Quintic / 演示 quintic falloff 的 metaballs... | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 92 | [doc](../curation/deep-generated/shaders/ld2GRz-Metaballs_-_Quintic.md) |
| 451 | DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/DlyyWR-DULL_SKULL_-_Prometheus.md) |
| 484 | tardigrade / 多 pass 的程序化水熊虫模型 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/ldcyW4-tardigrade.md) |
| 642 | Random Subdivision Traversal / 随机细分透光方块 traversal shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/W3VXWc-Random_Subdivision_Traversal.md) |
| 648 | Meditation for dummies / SDF 人头角色建模 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/Md3GR4-Meditation_for_dummies.md) |
| 185 | Dolphin / 无模型的程序化海豚 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4sS3zG-Dolphin.md) |
| 261 | Danger Noodle / 纯 SDF 建模的近景蛇头 shader | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/wlVSDK-Danger_Noodle.md) |
| 340 | Bender / 教育用途的 SDF 卡通角色建模示例 | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4slSWf-Bender.md) |
| 351 | Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫 | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/4l2cD3-Dual_3D_Truchet_Tiles.md) |
| 460 | DULL SKULL - Prologue / SDF 骷髅头解剖练习 | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4XsfDs-DULL_SKULL_-_Prologue.md) |
| 519 | Maze Lattice / 迷宫 lattice 的表面化版本 | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../curation/deep-generated/shaders/llGGzh-Maze_Lattice.md) |
| 533 | Echeveria / SDF 多肉植物生成器 | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../curation/deep-generated/shaders/wlVGRz-Echeveria.md) |
| 641 | Cubic Dispersal / 动态递归细分立方阵列 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../curation/deep-generated/shaders/fldXWS-Cubic_Dispersal.md) |
| 195 | ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/wsGczG-ED-209.md) |
| 345 | [SH18] Woman / 固定视角的程序人体雕塑 shader | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/4tdcWS-_SH18_Woman.md) |
| 367 | Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示 | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/wdGXzK-Wait.._what_CyberTruck_.md) |
| 549 | Puffy / SDF 河豚角色 shader | SDF 基元、布尔组合与 Raymarching | 5 | core | 91 | [doc](../curation/deep-generated/shaders/ltdyDl-Puffy.md) |
| 247 | Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 90 | [doc](../curation/deep-generated/shaders/lt2fD3-Kirby_Jump.md) |
| 659 | Extruded Truchet Pattern / 挤出式 Truchet SDF shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ttVBzd-Extruded_Truchet_Pattern.md) |
| 170 | Fish swimming / 用骨架式 SDF 建模的游鱼 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ldj3Dm-Fish_swimming.md) |
| 222 | Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4tl3RM-Robin_.md) |
| 236 | Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须... | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/3tXXRn-Tentacle_Object.md) |
| 342 | Truchet Tentacles / 3D Truchet 管道场景 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ldfGWn-Truchet_Tentacles.md) |
| 349 | Echeveria II / 程序化多肉莲座花 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/WtGXWm-Echeveria_II.md) |
| 639 | Bacterium / 显微镜风格 SDF 细菌场景 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MdBSDt-Bacterium.md) |
| 647 | Entangled Vines / Log-bisection 藤蔓穿行 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MlBSDW-Entangled_Vines.md) |
| 783 | GCLH [Commented] / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 90 | [doc](../curation/deep-generated/shaders/Mt33W2-GCLH_Commented_.md) |
| 370 | Insect / 固定输入纹理驱动的程序化昆虫动画 | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 90 | [doc](../curation/deep-generated/shaders/Mss3zM-Insect.md) |
| 84 | CineShader Lava / 简洁的 CineShader raymarch 模板 | SDF 基元、布尔组合与 Raymarching | 2 | core | 89 | [doc](../curation/deep-generated/shaders/3sySRK-CineShader_Lava.md) |
| 88 | Abstract Corridor / 抽象破碎隧道 raymarch | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../curation/deep-generated/shaders/MlXSWX-Abstract_Corridor.md) |
| 542 | Inside the torus / 从 torus 内壁观察的 gyroid raymarch | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XcS3zK-Inside_the_torus.md) |
| 909 | Page Curl Effect on Ball / 图像后处理或屏幕滤镜效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XtX3R2-Page_Curl_Effect_on_Ball.md) |
| 145 | h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he... | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/4sVczV-h_e_e_e_l_i_x.md) |
| 273 | Neon World / 重复 SDF 构建的霓虹通道 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/MlscDj-Neon_World.md) |
| 368 | Whack-A-Mole Pistons / CC0 的程序化活塞阵列 | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/WtXcWB-Whack-A-Mole_Pistons.md) |
| 377 | Sculpture III / 单 pass 的抽象程序雕塑 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/XtjSDK-Sculpture_III.md) |
| 390 | Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron... | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/MscSDB-Cellular_Tiled_Tunnel.md) |
| 392 | Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例 | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/Ws3XWl-Sphere_FBM.md) |
| 408 | Steel Lattice / raymarched 钢铁晶格通道 | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/4tlSWl-Steel_Lattice.md) |
| 507 | Structures / 极简 SDF 结构实验 | SDF 基元、布尔组合与 Raymarching | 2 | core | 88 | [doc](../curation/deep-generated/shaders/Ms2SDc-Structures.md) |
| 104 | Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道 | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/wtfBDf-Warped_Extruded_Skewed_Grid.md) |
| 228 | Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/Ns3XWf-Spiraled_Layers.md) |
| 334 | Worms / 程序化 SDF 蠕虫/软管场景 | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/XsjXR1-Worms.md) |
| 439 | MetaHexaBalls / 早期 metaball/hexa-ball raymarch... | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/Mss3WN-MetaHexaBalls.md) |
| 473 | Saturday weirdness / 极简的旋转 superquadric raymarch 练习 | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/43jXWt-Saturday_weirdness.md) |
| 603 | 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MfVfz3-_-_Tunnel_Cable.md) |
| 870 | Crypt Roots / Crypt Roots 相关的程序视觉效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/wdXSWn-Crypt_Roots.md) |
| 914 | yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个以程序几何为核心的三维... | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/X3GGW3-yoke_-_mouse.md) |
| 120 | Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/wtVyWK-Neural_Stanford_Bunny_5_kb_.md) |
| 138 | Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面 | SDF 基元、布尔组合与 Raymarching | 4 | core | 88 | [doc](../curation/deep-generated/shaders/MsVfz1-Neon_Lit_Hexagons.md) |
| 172 | Full Spectrum Cyber / 赛博蜂巢隧道 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 88 | [doc](../curation/deep-generated/shaders/XcXXzS-Full_Spectrum_Cyber.md) |
| 225 | Just another cube / 极简但完整的发光圆角立方体 raymarch shader | SDF 基元、布尔组合与 Raymarching | 2 | core | 87 | [doc](../curation/deep-generated/shaders/3XdXRr-Just_another_cube.md) |
| 171 | Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr... | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/fslcDS-Trippy_Triangle.md) |
| 350 | Hologram Boxes / 全息沙盘式 raymarch 场景 | SDF 基元、布尔组合与 Raymarching | 3 | core | 87 | [doc](../curation/deep-generated/shaders/3tX3R4-Hologram_Boxes.md) |
| 320 | sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/XfXGz4-sincos_3d.md) |
| 788 | Endless living creature / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/tljXWy-Endless_living_creature.md) |
| 897 | Neon Tunnel / 火焰、能量或发光体效果 | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/wl2SRK-Neon_Tunnel.md) |
| 919 | Ray Marching Experiment 43 / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/lstXRl-Ray_Marching_Experiment_43.md) |
| 49 | 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader | SDF 基元、布尔组合与 Raymarching | 4 | case-study | 86 | [doc](../curation/deep-generated/shaders/cs2GWD-20221105_inercia_intended_one.md) |
| 803 | The road to Hell / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 85 | [doc](../curation/deep-generated/shaders/Mds3Rn-The_road_to_Hell.md) |
| 13 | Happy Jumping / 用 SDF 搭出的软体卡通角色动画 | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 82 | [doc](../curation/deep-generated/shaders/3lsSzf-Happy_Jumping.md) |
| 973 | Audio Eclipse / Audio Eclipse 相关的程序视觉效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/MdsXWM-Audio_Eclipse.md) |
| 978 | Torus Hive / 火焰、能量或发光体效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/NsdXzf-Torus_Hive.md) |
| 984 | cables2 / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/wlKXWc-cables2.md) |
| 990 | [twitch] Ink & Silver / [twitch] Ink & Silver 是一个以程序几何为... | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/wsB3Rz-_twitch_Ink_Silver.md) |

## 2.3 空间重复、镜像、折叠与分形距离估计

学习少量公式如何通过坐标变换放大成复杂结构。

### 要掌握的概念

- mod repetition
- polar repetition
- abs folding
- IFS
- fractal DE
- kaleidoscope

### 练习目标

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 846 | Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim... | 5 | reference | Mandelbulb - derivative 是一个经典 Mandelbulb 分形 distance estimator 样本。它通过解析导数追踪幂迭代的距离估计，用包围球裁剪 raymarch 区间，再用 orbit trap、软阴影和多项光照把分形渲染成雕塑般的复杂有机形体。它非常适合学习 Mandelbulb DE 的结构，但受源码使用限制，只应… | [doc](../curation/deep-generated/shaders/ltfSWn-Mandelbulb_-_derivative.md) |
| 750 | Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar... | 3 | tutorial | 一个标准、清晰、可复用的 Menger Sponge raymarch 参考。它把“外包盒裁剪”“递归距离场”“材质层级返回值”“阴影二次 march”都写得比较干净，适合作为分形 SDF 的基础模板。 | [doc](../curation/deep-generated/shaders/4sX3Rn-Menger_Sponge.md) |
| 564 | Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader | 5 | reference | 一个递归拓扑几何的无限缩放 shader。它用 bit stack 表示当前递归分支，在左右子球和父空间之间变换射线，命中局部管状 SDF 后按递归深度着色，并在后处理加入雾与边缘描线。 | [doc](../curation/deep-generated/shaders/ttyGzW-Alexander_horned_sphere_zoom.md) |
| 565 | Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s... | 5 | reference | 一个带时间重投影的四元数 Julia path tracing shader。它用 z^3+c 迭代和导数传播得到分形距离估计，叠加 orbit trap 与切割平面塑造表面，再通过三次漫反射 bounce 和历史帧累积得到柔和 GI。 | [doc](../curation/deep-generated/shaders/3tsyzl-Julia_-_Quaternion_3.md) |
| 698 | Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械... | 5 | reference | Polyhedral Gears 可作为“在球面拓扑上铺设机械细节”的参考。复刻不必一开始照搬 884 行完整源码，可以先做：icosahedron 折叠坐标、一个可旋转齿轮 SDF、球面裁剪、对象 ID 材质；再逐步补小齿轮、软阴影、环境反射和边缘线。 | [doc](../curation/deep-generated/shaders/lt3cz7-Polyhedral_Gears.md) |
| 875 | Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马 | 5 | reference | 一个带路径追踪积累的 Kleinian 分形海马。Buffer A 对分形距离场做多次采样、景深和直接光阴影，Image pass 再把累积结果 tone map 成柔焦的粉紫分形照片效果。 | [doc](../curation/deep-generated/shaders/Ns2fzy-Kleinian_Seahorse.md) |
| 915 | HardSurface Sphere [2] / 以程序几何为核心的三维 shader | 5 | reference | HardSurface Sphere [2] 是一个以程序几何为核心的三维 shader。代码结构属于 buffer + image，主要技术线索包括 SDF / distance field、procedural noise / fbm、Voronoi / cellular、fractal iteration / folding。它还会采样 cubema… | [doc](../curation/deep-generated/shaders/fdGfW1-HardSurface_Sphere_2_.md) |
| 438 | Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起... | 5 | advanced | 一个把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起来的 portal shader。它先渲染荒漠地形与天空，再用门框反射和屏幕空间递归映射制造 Escher 式无限嵌套。 | [doc](../curation/deep-generated/shaders/tl3GW2-Portal_1.md) |
| 567 | Escher's prentententoonstelling / Escher Droste 画廊 shader | 5 | advanced | 一个 Escher Droste 画廊 shader。它先用 SDF 搭出画廊建筑，再把屏幕 uv 经过复平面旋转缩放变形和 256 倍 Droste 折返，并在击中画中画区域时继续放大 uv，制造画廊嵌套自身的视觉循环。 | [doc](../curation/deep-generated/shaders/Mdf3zM-Escher_s_prentententoonstelling.md) |
| 411 | Mandelbrot - distance / Mandelbrot distance estimation 示例 | 3 | tutorial | 一个 Mandelbrot distance estimation 示例。它在迭代复数轨道的同时传播导数，逃逸后用 /z///z'/ * log/z/ 估算到集合边界的距离，并以连续灰阶显示边界细节。 | [doc](../curation/deep-generated/shaders/lsX3W4-Mandelbrot_-_distance.md) |
| 574 | Linear To Hilbert / Hilbert 曲线重排可视化 shader | 3 | tutorial | 一个 Hilbert 曲线重排可视化 shader。它实现二维坐标到 Hilbert 序号及反向映射，并在两个方框中对比普通 raster order 图案和 Hilbert order 重排后的图案。 | [doc](../curation/deep-generated/shaders/llGcDm-Linear_To_Hilbert.md) |
| 617 | Lindenmayer Systems / 2D L-system 分形树 shader | 3 | tutorial | Lindenmayer Systems 是一个 2D L-system 分形树 shader。它用路径编码遍历分支规则，用旋转/平移矩阵把采样点映射到每一级枝条局部空间，再以 capped cylinder 距离场画出树干和枝条。适合学习 L-system、IFS 路径展开、2D SDF 图形和风吹枝条动画。 | [doc](../curation/deep-generated/shaders/XtyGzh-Lindenmayer_Systems.md) |
| 570 | Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader | 4 | core | 一个四面体 simplex Truchet 管道 shader。它把空间划分为 tetrahedral tiles，在每个 tile 中随机配对面/边并放置两段 torus 管，附加螺栓、triplanar bump、软阴影和 AO，形成无限金属管道隧道。 | [doc](../curation/deep-generated/shaders/XsffWj-Simplex_Truchet_Tubing.md) |
| 576 | Tilings / 白底黑线的圆盘 tiling | 4 | tutorial | 一个 Coxeter triangle group tiling shader。它根据 p/q/r 判断球面、欧氏或双曲空间，构造反射平面并反复折叠点到基本三角域，再用到三条边的距离绘制抗锯齿 tiling 线。 | [doc](../curation/deep-generated/shaders/4sf3zX-Tilings.md) |
| 605 | Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画 | 4 | tutorial | 一个基于圆反演的 Poincare disc 平铺动画。它把点反复反射回中心 polygon，利用反射次数着色，再在局部 polygon 的边弧上绘制随时间运动的矩形图案。 | [doc](../curation/deep-generated/shaders/mlGfzV-Poincare_Disc_Animation.md) |
| 664 | Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹 | 4 | core | 一个 Poincare 圆盘里的双曲 Truchet 织纹。代码把屏幕点反复反演回基础双曲域，在每个域内随机配对边并画 Bezier 连接线，再用多层描边和外圈装饰做出 Escher 式编织图案。 | [doc](../curation/deep-generated/shaders/tljyRR-Hyperbolic_Poincare_Weave.md) |
| 789 | Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本 | 4 | core | 一个高质量 gyroid 形体展示样本。它把薄壳球、gyroid 花纹、中心点光、地面闪点、近似体积星芒和红色 SSS 结合在一个单 pass 中，适合学习“数学形体如何包装成强视觉对象”。 | [doc](../curation/deep-generated/shaders/tlcXWX-Math_Zoo_-_Alien_Orb.md) |
| 845 | Rotating Structure / 高质量 distance field 空间变形样本 | 4 | reference | 一个高质量 distance field 空间变形样本。它适合学习 infinite repeated grid、非线性空间缩放、变形前后双法线和三向纹理投影的组合，但授权限制很强，只适合作为阅读和概念参考。 | [doc](../curation/deep-generated/shaders/XtSGDK-Rotating_Structure.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 846 | Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim... | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/ltfSWn-Mandelbulb_-_derivative.md) |
| 750 | Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar... | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4sX3Rn-Menger_Sponge.md) |
| 564 | Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/ttyGzW-Alexander_horned_sphere_zoom.md) |
| 565 | Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s... | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/3tsyzl-Julia_-_Quaternion_3.md) |
| 698 | Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械... | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/lt3cz7-Polyhedral_Gears.md) |
| 875 | Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马 | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/Ns2fzy-Kleinian_Seahorse.md) |
| 915 | HardSurface Sphere [2] / 以程序几何为核心的三维 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/fdGfW1-HardSurface_Sphere_2_.md) |
| 438 | Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起... | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/tl3GW2-Portal_1.md) |
| 567 | Escher's prentententoonstelling / Escher Droste 画廊 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/Mdf3zM-Escher_s_prentententoonstelling.md) |
| 411 | Mandelbrot - distance / Mandelbrot distance estimation 示例 | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/lsX3W4-Mandelbrot_-_distance.md) |
| 574 | Linear To Hilbert / Hilbert 曲线重排可视化 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/llGcDm-Linear_To_Hilbert.md) |
| 617 | Lindenmayer Systems / 2D L-system 分形树 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XtyGzh-Lindenmayer_Systems.md) |
| 570 | Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/XsffWj-Simplex_Truchet_Tubing.md) |
| 576 | Tilings / 白底黑线的圆盘 tiling | 空间重复、镜像、折叠与分形距离估计 | 4 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4sf3zX-Tilings.md) |
| 605 | Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画 | 空间重复、镜像、折叠与分形距离估计 | 4 | tutorial | 92 | [doc](../curation/deep-generated/shaders/mlGfzV-Poincare_Disc_Animation.md) |
| 664 | Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/tljyRR-Hyperbolic_Poincare_Weave.md) |
| 789 | Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/tlcXWX-Math_Zoo_-_Alien_Orb.md) |
| 845 | Rotating Structure / 高质量 distance field 空间变形样本 | 空间重复、镜像、折叠与分形距离估计 | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/XtSGDK-Rotating_Structure.md) |
| 713 | Fractal Explorer / 太空、星云或天体视觉效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/4s3GW2-Fractal_Explorer.md) |
| 178 | mandelbulb_ / 经典 power-8 Mandelbulb shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MdXSWn-mandelbulb_.md) |
| 205 | Apollonian / 经典 Apollonian/Kleinian 分形 rayma... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4ds3zn-Apollonian.md) |
| 432 | Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lltBWB-Planet_Fall.md) |
| 434 | Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/cdVXDK-Plants_growing_from_nowhere.md) |
| 444 | Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4scXzn-Winding_Menger_Tunnel.md) |
| 506 | Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4tc3WB-Shaderdough.md) |
| 582 | Mobius Object / 莫比乌斯拓扑装置的 SDF 场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XldSDs-Mobius_Object.md) |
| 636 | Weaved 3D Truchet / 三维交织 Truchet 管线 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4lSBzm-Weaved_3D_Truchet.md) |
| 655 | Radiolarian #3 / 二十面体折叠的放射虫 SDF shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4sdGzs-Radiolarian_3.md) |
| 718 | HexaGold 2 / 结构清晰的六边形 SDF 隧道 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/sltSR2-HexaGold_2.md) |
| 739 | Britney's Spaceship / video texture 驱动的分形飞船 raymarch... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4tX3Rj-Britney_s_Spaceship.md) |
| 778 | The cubitree / 分形方块树 raymarch | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4dXSzn-The_cubitree.md) |
| 873 | Flying into digital tunnel / 清楚的程序化数字隧道 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/wsGSRz-Flying_into_digital_tunnel.md) |
| 322 | Julia - Quaternion 1 / 四元数 Julia 集 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/MsfGRr-Julia_-_Quaternion_1.md) |
| 709 | Mandelbrot - smooth / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/4df3Rn-Mandelbrot_-_smooth.md) |
| 483 | It's a Question of Time / 用 Descartes configuration 生成 Ap... | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/lljfRD-It_s_a_Question_of_Time.md) |
| 606 | Icosahedron twist / “按最近 icosahedron 顶点扭曲空间”的 SDF demo | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 90 | [doc](../curation/deep-generated/shaders/Mtc3RX-Icosahedron_twist.md) |
| 196 | Menger Journey / 经典 Menger/KIFS 分形飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/Mdf3z7-Menger_Journey.md) |
| 446 | Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/NstSDs-Hyperbolic_Group_Limit_Set.md) |
| 481 | Angels / 用重复折叠 SDF 制作的群体飞翔场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/lssGRM-Angels.md) |
| 614 | Larval / KIFS 外星分形发光体 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ldB3Rz-Larval.md) |
| 669 | Menger Sponge Variation / 木纹化的 Menger 分形走廊 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ldyGWm-Menger_Sponge_Variation.md) |
| 674 | Root Sanctum / 沿弯曲路径飞行的分形根系洞穴 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/3c2fz1-Root_Sanctum.md) |
| 728 | Quadtree Truchet / 程序化自然地形或植被场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4t3BW4-Quadtree_Truchet.md) |
| 795 | kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4lX3RB-kali-traps_d.md) |
| 695 | Rhodium Fractalscape / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 90 | [doc](../curation/deep-generated/shaders/ltKGzc-Rhodium_Fractalscape.md) |
| 53 | Octagrams / 短小的 octagram/arabesque 风格 rayma... | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/tlVGDt-Octagrams.md) |
| 188 | Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/7lKSWW-Truchet_Kaleidoscope_FTW.md) |
| 525 | Spherical polyhedra / 球面正多面体投影 demo | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 89 | [doc](../curation/deep-generated/shaders/4dBXWD-Spherical_polyhedra.md) |
| 588 | tm gyroid 2 / 双 gyroid 周期曲面 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/tXtyW8-tm_gyroid_2.md) |
| 691 | Impossible Ring / 极简不可能环 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 89 | [doc](../curation/deep-generated/shaders/WslyzX-Impossible_Ring.md) |
| 950 | Möbius balls / Möbius balls 是一个以程序几何为核心的三维 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/ldl3zr-M_bius_balls.md) |
| 159 | Sphere Gears / 高度优化的球面齿轮 SDF shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/tt2XzG-Sphere_Gears.md) |
| 162 | Fractal Flythrough / 程序分形建筑飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/4s3SRN-Fractal_Flythrough.md) |
| 237 | Flux Core / CC0 的科幻能量核心 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/ltlSWf-Flux_Core.md) |
| 301 | Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/tsBSWD-Colored_lines.md) |
| 372 | Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/4lGyW1-Shaderdough_fairy.md) |
| 80 | Remnant X / 带音乐的分形机械飞行场景 | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 89 | [doc](../curation/deep-generated/shaders/4sjSW1-Remnant_X.md) |
| 134 | Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染 | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 89 | [doc](../curation/deep-generated/shaders/mtScRc-Inside_the_mandelbulb_II.md) |
| 455 | Warp speed / 极简的 warp speed shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/Msl3WH-Warp_speed.md) |
| 521 | Path to the colorful infinity / 极简分形层叠飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/WtjyzR-Path_to_the_colorful_infinity.md) |
| 818 | Iterations - trigonometric / Iterations - trigonometric 相关的程... | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/Mdl3RH-Iterations_-_trigonometric.md) |
| 287 | Apollian with a twist / CC0 的 2D Apollonian 分形发光图 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/Wl3fzM-Apollian_with_a_twist.md) |
| 357 | mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/Wl2Gz1-mandelbrot_orbit_trap_periods.md) |
| 758 | [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/csjGDD-_In_rcia_2022_Energetic_Flyby.md) |
| 857 | Server Room / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MdySzc-Server_Room.md) |
| 880 | fractal pulse / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/MlsfR4-fractal_pulse.md) |
| 893 | kaleidoscopic iterative function / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MdKyRw-kaleidoscopic_iterative_function.md) |
| 908 | Ancient Temple / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4lX3Rj-Ancient_Temple.md) |
| 953 | More Fractal Ropes / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/7sscW4-More_Fractal_Ropes.md) |
| 132 | Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/ttscWn-Mandelbrot_Pattern_Decoration.md) |
| 175 | Exit the Matrix / Matrix 风格的 KIFS 体积空间 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 88 | [doc](../curation/deep-generated/shaders/NlsXDH-Exit_the_Matrix.md) |
| 180 | Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md) |
| 281 | Liberation of the True Self / 反射式分形结构 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/tlGfzd-Liberation_of_the_True_Self.md) |
| 318 | Monster / 受限授权的有机分形角色/雕塑 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/4sX3R2-Monster.md) |
| 200 | Circuits / 短小的 2D 分形线路 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/XlX3Rj-Circuits.md) |
| 203 | Undulating Urchin / 彩色极坐标管束 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/332XWd-Undulating_Urchin.md) |
| 241 | Simplicity / 极简分形场 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/lslGWr-Simplicity.md) |
| 282 | The Inversion Machine / 带程序化声音的空间反演机器 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/4dsGD7-The_Inversion_Machine.md) |
| 103 | Generators / 抽象科幻发生器场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 87 | [doc](../curation/deep-generated/shaders/Xtf3Rn-Generators.md) |
| 135 | Bubble rings / 用 stereographic projection 渲染 4... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 87 | [doc](../curation/deep-generated/shaders/WdB3Dw-Bubble_rings.md) |
| 910 | Iterations - inversion 2 / Iterations - inversion 2 相关的程序视觉效果 | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/4t3SzN-Iterations_-_inversion_2.md) |
| 939 | Mycorrhizae [294] / 以程序几何为核心的三维 shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/33VGzW-Mycorrhizae_294_.md) |
| 131 | Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../curation/deep-generated/shaders/WfcGWj-Trailing_the_Twinkling_Tunnel_...md) |
| 191 | fractal trees gif / 绿色有机分形树 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../curation/deep-generated/shaders/llXfRr-fractal_trees_gif.md) |
| 259 | Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../curation/deep-generated/shaders/33cGDj-Clearly_a_bug.md) |
| 387 | Ethereal / 短代码的体积分形渲染 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../curation/deep-generated/shaders/ltB3DG-Ethereal.md) |
| 66 | Taste of Noise 7 / 有机噪声形态实验 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/NddSWs-Taste_of_Noise_7.md) |
| 79 | Phantom Star for CineShader / IFS box 体积幻影 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/ttKGDt-Phantom_Star_for_CineShader.md) |
| 828 | String theory / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/XdSSz1-String_theory.md) |
| 10 | Fractal Land / 卡通化分形飞行场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/XsBXWt-Fractal_Land.md) |
| 64 | Geodesic tiling / 基于二十面体折叠的球面测地线铺砖 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/llVXRd-Geodesic_tiling.md) |
| 28 | fractal pyramid / 短小的分形 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 82 | [doc](../curation/deep-generated/shaders/tsXBzS-fractal_pyramid.md) |
| 995 | Simpler dither godrays / 图像后处理或屏幕滤镜效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/ltsyWl-Simpler_dither_godrays.md) |
| 993 | Fractal Audio 01 / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/llB3W1-Fractal_Audio_01.md) |

## 2.4 高度场追踪：海面、地形与单值表面

掌握海面、山地、沙丘等单值表面如何用高度函数和区间搜索快速求交。

### 要掌握的概念

- height map
- height field tracing
- terrain march
- 法线差分
- LOD height
- relaxation marching

### 练习目标

- 写一个噪声地形
- 实现海面高度场求交
- 按距离降低法线细节

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 743 | Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示 | 5 | tutorial | Triangulated Heightfield Trick 2 的价值在 traversal 算法：它不是普通 height raymarch，也不是逐点采样 signed distance，而是在等边三角网格上逐 cell 前进，每跨一个三角只采样一个新顶点高度。这样能以低采样成本得到严格的低多边形地形交点和法线。 | [doc](../curation/deep-generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md) |
| 737 | Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示 | 4 | tutorial | 一个针对规则高度场三角网格的 ray traversal 技巧演示。它把 grid DDA、对角线划分和滚动更新三角顶点结合起来，实现每步单 height sample 的 ray-triangle 测试。 | [doc](../curation/deep-generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md) |
| 248 | Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r... | 4 | core | 一个把多尺度 Voronoi 预计算成 heightmap 再 raymarch 的石材 shader。它先在 buffer 中生成可重复的抽象岩石高度图，再把高度图当作凹凸平面渲染，配合 tri-planar 纹理、曲率暗化、AO 和高光得到复杂矿物表面。 | [doc](../curation/deep-generated/shaders/ldtGWj-Precalculated_Voronoi_Heightmap.md) |
| 343 | Abstract Plane / 随机 3D tile 抽象地表 shader | 4 | core | 一个随机 3D tile 抽象地表 shader。它在重复空间里用四个局部形状做二阶距离差，生成带倒角的 Voronoi/晶体块，再把它作为高度扰动铺到弯曲平面上，叠加 triplanar 纹理、bump、AO、曲率阴影和假环境反射。 | [doc](../curation/deep-generated/shaders/4sGSRV-Abstract_Plane.md) |
| 540 | sin_wave / 黑白正弦高度场切片 shader | 2 | tutorial | 一个黑白正弦高度场切片 shader。它用随 z 和时间变化的高度函数定义波面，再用周期 z 条带只保留细线，raymarch 出线框式波浪。 | [doc](../curation/deep-generated/shaders/tsKSzR-sin_wave.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 743 | Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示 | 高度场追踪：海面、地形与单值表面 | 5 | tutorial | 96 | [doc](../curation/deep-generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md) |
| 737 | Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示 | 高度场追踪：海面、地形与单值表面 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md) |
| 248 | Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r... | 高度场追踪：海面、地形与单值表面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/ldtGWj-Precalculated_Voronoi_Heightmap.md) |
| 343 | Abstract Plane / 随机 3D tile 抽象地表 shader | 高度场追踪：海面、地形与单值表面 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/4sGSRV-Abstract_Plane.md) |
| 540 | sin_wave / 黑白正弦高度场切片 shader | 高度场追踪：海面、地形与单值表面 | 2 | tutorial | 88 | [doc](../curation/deep-generated/shaders/tsKSzR-sin_wave.md) |

## 2.5 体素、网格遍历与离散空间

理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。

### 要掌握的概念

- DDA
- voxel
- grid traversal
- cell id
- voxel AO
- edge rendering

### 练习目标

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 940 | Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page | 5 | reference | 一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。 | [doc](../curation/deep-generated/shaders/WdjfDG-Isosurface_with_SSS.md) |
| 837 | Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap | 5 | reference | 一个把 SDF 场景离散成体素 mipmap，再在最终 pass 中用 cone tracing 近似全局光照的 Shadertoy 工程样本。重点不在几何复杂度，而在“如何用 cubemap pass 当作 3D voxel texture 和 temporal mipmap 存储”。 | [doc](../curation/deep-generated/shaders/WdlyWs-Voxel_Cone_Tracing.md) |
| 896 | Cube Castle / 程序化体素城堡生成器 | 5 | reference | 一个程序化体素城堡生成器。它先在 Buffer A/B 里生成建筑、窗户、树木和旗帜语义，再在 Buffer C 中用 voxel DDA、AO、DOF 和时间积累渲染成玩具模型般的城堡场景。 | [doc](../curation/deep-generated/shaders/DtBGzt-Cube_Castle.md) |
| 554 | Minecraft / 完整的程序化 Minecraft 体素渲染器 | 5 | reference | 一个完整的程序化 Minecraft 体素渲染器。它用高度场和 hash 生成地形、树和云，再用整数格 DDA 沿射线逐块遍历，命中后按方块材质、面方向、阴影和邻居 AO 着色。 | [doc](../curation/deep-generated/shaders/4ds3WS-Minecraft.md) |
| 720 | Voxel Terrain Minmax Traversal / 把高度场压进 cubemap | 5 | reference | Voxel Terrain Minmax Traversal 是一个把高度场压进 cubemap，并用 minmax mipmap/quadtree traversal 加速体素地形求交的复杂地形 shader。画面上是块状峡谷、草地、蓝天和云，但知识库里更值得索引的是它的数据组织方式：cubemap 不只是环境贴图，而是承载高度、标记和层级 minmax… | [doc](../curation/deep-generated/shaders/csscD4-Voxel_Terrain_Minmax_Traversal.md) |
| 816 | Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 5 | reference | Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image pass 再通过 8 邻域插值读回并合成岩石距离场。知识库中它适合作为“GPU texture/cubemap 作为体数据… | [doc](../curation/deep-generated/shaders/tsGXWm-Asteroid_Debris.md) |
| 867 | Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | 5 | reference | 一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。 | [doc](../curation/deep-generated/shaders/Wt33zH-Geometric_Cellular_Surfaces.md) |
| 894 | 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader | 4 | tutorial | 一个 quadtree 方格棱柱 raymarch shader。它把二维 SDF 方块按 quadtree 规则细分，再挤出为不同高度的 3D prism，并用 cell-boundary 距离限制步进，是学习“网格结构 + SDF raymarch + 准遍历”的高价值样本。 | [doc](../curation/deep-generated/shaders/mltyDX-2D_SDF_Quadtree_Prisms.md) |
| 568 | Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | 5 | reference | 一个混合 voxel DDA 与 cell 内 SDF 的圆角体素 renderer。它先用整数网格快速找到被占用 voxel，再在当前 cell 中 raymarch 圆角盒距离场，让每个方块拥有圆润边缘、局部法线和更丰富的光照。 | [doc](../curation/deep-generated/shaders/4djGWR-Rounded_Voxels.md) |
| 793 | Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin... | 3 | tutorial | Sphere of cubes 是一个用网格穿越算法渲染“球形体素块阵”的小型 ray tracing 样本。它先用解析球体裁剪射线范围，再在规则立方体网格中逐格前进，找到第一个中心落入球体内部的立方体并按命中面轴上色。适合学习 DDA/grid traversal、体素占用判断和无需 SDF 的程序几何求交。 | [doc](../curation/deep-generated/shaders/7ds3zB-Sphere_of_cubes.md) |
| 946 | Sparse grid marching / 以程序几何为核心的三维 shader | 3 | tutorial | Sparse grid marching 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、fractal iteration / folding、lighting / material sh… | [doc](../curation/deep-generated/shaders/XlfGDs-Sparse_grid_marching.md) |
| 194 | Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader | 4 | advanced | 一个展示 3D 六边形网格 ray traversal 的 shader。它把场景看成高度不同的六棱柱阵列，射线按出口面逐格穿过 hex cell，并用解析环境遮蔽给柱体接缝和高度差增加立体感。 | [doc](../curation/deep-generated/shaders/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md) |
| 839 | Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr... | 4 | core | 一个使用 2D grid DDA 加速程序化灯笼场景的 raytracing 示例。每个格子隐式生成一盏灯，射线按格子遍历，只测试当前格子的球/杆，再用邻域解析公式近似 AO 和发光贡献。 | [doc](../curation/deep-generated/shaders/4sB3D1-Lanterns.md) |
| 843 | Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景 | 4 | core | 一个可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景。代码用 SDF 拼出 Pac-Man、gum、地面和 ghost，再用特殊追踪器在靠近表面时切入 voxel cell 检查，得到像素游戏角色变成三维方块体的效果。 | [doc](../curation/deep-generated/shaders/MlfGR4-Voxel_Pac-Man.md) |
| 401 | Branchless Voxel Raycasting / branchless DDA 体素 raycaster | 3 | core | 一个 branchless DDA 体素 raycaster。它把体素遍历中的“选择下一个轴”改写成向量 mask 运算，减少 GPU 上的分支分歧，并用程序体素场渲染灰白方块通道。 | [doc](../curation/deep-generated/shaders/4dX3zl-Branchless_Voxel_Raycasting.md) |
| 238 | Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形... | 4 | advanced | 一个用 2D regular grid 作为加速结构的无限圆柱地形 raytracer。它沿射线在 xz 网格中 DDA 前进，每格只与当前柱体求交，首次命中即停止，从而高效渲染大量高度不同的圆柱阵列。 | [doc](../curation/deep-generated/shaders/4dSGW1-Grid_of_Cylinders.md) |
| 469 | Volumetric Stanford Bunny / 把 32 立方 Stanford Bunny 体素硬编码进 s... | 4 | core | 一个把 32 立方 Stanford Bunny 体素硬编码进 shader 的体积散射示例。它通过 bit-packed occupancy、噪声侵蚀、包围盒裁剪和体积阴影，在单 pass 中做出带地面投影的半透明兔子云。 | [doc](../curation/deep-generated/shaders/MdlyDs-Volumetric_Stanford_Bunny.md) |
| 553 | A lot of spheres / 用规则网格加速的动态球体光线追踪 shader | 4 | core | 一个用规则网格加速的动态球体光线追踪 shader。它在每个空间格里用 hash 生成静态球和跳动的发光球，射线用 DDA 穿格，只解析测试经过格子的球体，再叠加点光、阴影和一次反射。 | [doc](../curation/deep-generated/shaders/lsX3WH-A_lot_of_spheres.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 940 | Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page | 体素、网格遍历与离散空间 | 5 | reference | 98 | [doc](../curation/deep-generated/shaders/WdjfDG-Isosurface_with_SSS.md) |
| 837 | Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap | 体素、网格遍历与离散空间 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/WdlyWs-Voxel_Cone_Tracing.md) |
| 896 | Cube Castle / 程序化体素城堡生成器 | 体素、网格遍历与离散空间 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/DtBGzt-Cube_Castle.md) |
| 554 | Minecraft / 完整的程序化 Minecraft 体素渲染器 | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/4ds3WS-Minecraft.md) |
| 720 | Voxel Terrain Minmax Traversal / 把高度场压进 cubemap | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/csscD4-Voxel_Terrain_Minmax_Traversal.md) |
| 816 | Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/tsGXWm-Asteroid_Debris.md) |
| 867 | Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/Wt33zH-Geometric_Cellular_Surfaces.md) |
| 894 | 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader | 体素、网格遍历与离散空间 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/mltyDX-2D_SDF_Quadtree_Prisms.md) |
| 568 | Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | 体素、网格遍历与离散空间 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/4djGWR-Rounded_Voxels.md) |
| 793 | Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin... | 体素、网格遍历与离散空间 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/7ds3zB-Sphere_of_cubes.md) |
| 946 | Sparse grid marching / 以程序几何为核心的三维 shader | 体素、网格遍历与离散空间 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/XlfGDs-Sparse_grid_marching.md) |
| 194 | Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader | 体素、网格遍历与离散空间 | 4 | advanced | 93 | [doc](../curation/deep-generated/shaders/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md) |
| 839 | Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr... | 体素、网格遍历与离散空间 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/4sB3D1-Lanterns.md) |
| 843 | Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景 | 体素、网格遍历与离散空间 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/MlfGR4-Voxel_Pac-Man.md) |
| 401 | Branchless Voxel Raycasting / branchless DDA 体素 raycaster | 体素、网格遍历与离散空间 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/4dX3zl-Branchless_Voxel_Raycasting.md) |
| 238 | Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形... | 体素、网格遍历与离散空间 | 4 | advanced | 92 | [doc](../curation/deep-generated/shaders/4dSGW1-Grid_of_Cylinders.md) |
| 469 | Volumetric Stanford Bunny / 把 32 立方 Stanford Bunny 体素硬编码进 s... | 体素、网格遍历与离散空间 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/MdlyDs-Volumetric_Stanford_Bunny.md) |
| 553 | A lot of spheres / 用规则网格加速的动态球体光线追踪 shader | 体素、网格遍历与离散空间 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lsX3WH-A_lot_of_spheres.md) |
| 244 | Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster | 体素、网格遍历与离散空间 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/4sfGWX-Wolfenstein_3D.md) |
| 265 | Descent 3D / 基于 grid marching 的程序化霓虹城市俯冲 shader | 体素、网格遍历与离散空间 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/wdfGW4-Descent_3D.md) |
| 157 | Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验 | 体素、网格遍历与离散空间 | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/dtVSzw-Hybrid_SDF-Voxel_Traversal.md) |
| 797 | Voxel Corridor / 以程序几何为核心的三维 shader | 体素、网格遍历与离散空间 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MdVSDh-Voxel_Corridor.md) |
| 58 | Cubescape / 音乐响应的圆角方块地景 shader | 体素、网格遍历与离散空间 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/Msl3Rr-Cubescape.md) |
| 748 | Outline #1: Voxel tunnel / 程序视觉效果与 shader 技法 | 体素、网格遍历与离散空间 | 2 | case-study | 87 | [doc](../curation/deep-generated/shaders/MscBRs-Outline_1_Voxel_tunnel.md) |
| 20 | Voxel Edges / 体素边缘检测 shader | 体素、网格遍历与离散空间 | 3 | core | 84 | [doc](../curation/deep-generated/shaders/4dfGzs-Voxel_Edges.md) |

# 3. 材质与画面可信度：光照、透明、PBR 与后处理

理解画面从“有形体”变成“可信且好看”的关键公式。

## 3.1 法线、阴影、AO 与基础光照

掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。

### 要掌握的概念

- normal estimation
- diffuse
- specular
- soft shadow
- ambient occlusion
- rim light

### 练习目标

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 799 | Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 5 | tutorial | 一个 2D 解析直接光照和软阴影 demo。它把所有线段端点按角度排序，对每个角区间判断首个遮挡/发光线段，再解析积分天空光和 area line light，Buffer A 让线段端点可拖动。 | [doc](../curation/deep-generated/shaders/dlcXR4-Analytic_Direct_Lighting.md) |
| 263 | Soft Shadow Variation / raymarch 软阴影算法对照 shader | 3 | tutorial | 一个 raymarch 软阴影算法对照 shader。它用重复盒子和平面构造简单测试场景，在传统 h/(w*t) 阴影估计和 Sebastian Aaltonen 的三角修正版之间切换，用长投影展示改进后的软阴影质量。 | [doc](../curation/deep-generated/shaders/lsKcDD-Soft_Shadow_Variation.md) |
| 426 | GLSL smallpt / GLSL 版 smallpt path tracer | 4 | tutorial | 一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。 | [doc](../curation/deep-generated/shaders/4sfGDB-GLSL_smallpt.md) |
| 823 | Sphere - occlusion / Sphere - occlusion 相关的程序视觉效果 | 2 | tutorial | Sphere - occlusion 是一个Sphere - occlusion 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输… | [doc](../curation/deep-generated/shaders/4djSDy-Sphere_-_occlusion.md) |
| 888 | Cheap curvature / 以程序几何为核心的三维 shader | 3 | tutorial | Cheap curvature 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、simulation / iterative state。… | [doc](../curation/deep-generated/shaders/Xts3WM-Cheap_curvature.md) |
| 310 | Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学... | 4 | tutorial | 一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。 | [doc](../curation/deep-generated/shaders/MsdGzl-Basic_Montecarlo.md) |
| 198 | Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI... | 5 | reference | 一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 bitmask 累积可见 horizon 角度贡献，最后通过时域累积降噪，在动态室内场景中展示彩色间接光。 | [doc](../curation/deep-generated/shaders/dsGBzW-Screen_Space_Horizon_GI.md) |
| 220 | Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实... | 5 | reference | 一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。 | [doc](../curation/deep-generated/shaders/X3XfRM-Radiance_Cascades_3D.md) |
| 250 | Path traced GI / 多 buffer path traced GI 实验 | 5 | reference | 一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 bloom 分成不同 pass，只对 GI 部分做历史累积，以获得更锐利的实时全局光照结果。 | [doc](../curation/deep-generated/shaders/Wt3XRX-Path_traced_GI.md) |
| 475 | stochastic path tracer v1 / 教学型随机路径追踪器 | 5 | reference | 一个教学型随机路径追踪器。它把解析球体和 SDF 水面放在同一场景里，支持反射、折射、滤色、简单体散射和环境贴图，并通过 Buffer A progressive accumulation 降噪。 | [doc](../curation/deep-generated/shaders/4ddcRn-stochastic_path_tracer_v1.md) |
| 620 | Raytraced Rolling Ball / 实时伪路径追踪走廊场景 | 5 | reference | Raytraced Rolling Ball 是一个实时伪路径追踪走廊场景。它用解析球体/盒体求交、程序化 emissive 方格、多跳粗糙反射和 temporal accumulation 生成彩色全局光照，再用深度场景深和硬件 bloom 做最终镜头感。适合学习小场景 path tracing、发光材质传播和 buffer 后处理分工。 | [doc](../curation/deep-generated/shaders/DstcWn-Raytraced_Rolling_Ball.md) |
| 407 | More spheres / 简单但完整的彩球 path tracer | 4 | core | 一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。 | [doc](../curation/deep-generated/shaders/lsX3DH-More_spheres.md) |
| 430 | Shiny sphere lights / 解析几何灯光 demo | 4 | core | 一个解析几何灯光 demo。它用 27 个球构成阵列，每秒选一个球作为发光球，结合解析相交、面积阴影、环境遮蔽和一次反射，展示球面光源在简单几何场景中的柔和阴影与高光。 | [doc](../curation/deep-generated/shaders/ltjGDd-Shiny_sphere_lights.md) |
| 75 | Wet stone / 程序化湿石材质/形体 shader | 3 | core | 一个程序化湿石材质/形体 shader。它通过对球体连续 smooth subtract 生成破碎石块轮廓，用 fbm 位移提供粗糙表面，再用 AO、角落遮蔽、噪声调色和多层高光表现潮湿石头的反光质感。 | [doc](../curation/deep-generated/shaders/ldSSzV-Wet_stone.md) |
| 209 | Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader | 2 | core | 一个正弦反馈 warp 的 bump mapped 平面 shader。它用多层 sin/cos 坐标反馈生成高度场，再用差分法线和点光源把二维纹理渲染成金属浮雕般的褶皱表面。 | [doc](../curation/deep-generated/shaders/4l2XWK-Bumped_Sinusoidal_Warp.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 799 | Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 法线、阴影、AO 与基础光照 | 5 | tutorial | 96 | [doc](../curation/deep-generated/shaders/dlcXR4-Analytic_Direct_Lighting.md) |
| 263 | Soft Shadow Variation / raymarch 软阴影算法对照 shader | 法线、阴影、AO 与基础光照 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/lsKcDD-Soft_Shadow_Variation.md) |
| 426 | GLSL smallpt / GLSL 版 smallpt path tracer | 法线、阴影、AO 与基础光照 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4sfGDB-GLSL_smallpt.md) |
| 823 | Sphere - occlusion / Sphere - occlusion 相关的程序视觉效果 | 法线、阴影、AO 与基础光照 | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/4djSDy-Sphere_-_occlusion.md) |
| 888 | Cheap curvature / 以程序几何为核心的三维 shader | 法线、阴影、AO 与基础光照 | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/Xts3WM-Cheap_curvature.md) |
| 310 | Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学... | 法线、阴影、AO 与基础光照 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/MsdGzl-Basic_Montecarlo.md) |
| 198 | Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI... | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/dsGBzW-Screen_Space_Horizon_GI.md) |
| 220 | Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实... | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/X3XfRM-Radiance_Cascades_3D.md) |
| 250 | Path traced GI / 多 buffer path traced GI 实验 | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/Wt3XRX-Path_traced_GI.md) |
| 475 | stochastic path tracer v1 / 教学型随机路径追踪器 | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/4ddcRn-stochastic_path_tracer_v1.md) |
| 620 | Raytraced Rolling Ball / 实时伪路径追踪走廊场景 | 法线、阴影、AO 与基础光照 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/DstcWn-Raytraced_Rolling_Ball.md) |
| 407 | More spheres / 简单但完整的彩球 path tracer | 法线、阴影、AO 与基础光照 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lsX3DH-More_spheres.md) |
| 430 | Shiny sphere lights / 解析几何灯光 demo | 法线、阴影、AO 与基础光照 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/ltjGDd-Shiny_sphere_lights.md) |
| 75 | Wet stone / 程序化湿石材质/形体 shader | 法线、阴影、AO 与基础光照 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ldSSzV-Wet_stone.md) |
| 209 | Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader | 法线、阴影、AO 与基础光照 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4l2XWK-Bumped_Sinusoidal_Warp.md) |

## 3.2 反射、折射、Fresnel 与玻璃/水/晶体

学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

### 要掌握的概念

- reflect
- refract
- Fresnel
- IOR
- chromatic dispersion
- environment map

### 练习目标

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 892 | Creation Stone / 透明蓝色宝石/水晶 shader | 4 | reference | Creation Stone 是一个透明蓝色宝石/水晶 shader。它先在 Buffer A raymarch 多面体外壳并缓存法线与距离，再在 Image pass 中折射进入内部密度场，混合 cubemap 反射、Fresnel、蓝色体积沉积和雪山式纹理。适合作为“宝石折射”“液态玻璃”“内部体积材质”的参考。 | [doc](../curation/deep-generated/shaders/XdcyDM-Creation_Stone.md) |
| 607 | Multiple Transparency / 手动 ray stack 的多透明物体实验 | 5 | reference | 一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。 | [doc](../curation/deep-generated/shaders/XtyGWD-Multiple_Transparency.md) |
| 833 | CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 5 | reference | 一个透明晶体里的体积散射案例。它用 SDF 平面切割生成 gem 外形，用 cubemap 做反射/折射环境，用 3D Perlin atlas 填充内部彩色密度，并通过近/远表面折射、Fresnel 和内部 Beer-Lambert 积分形成玻璃宝石效果。 | [doc](../curation/deep-generated/shaders/slccDX-CURIOUS_CRYSTAL.md) |
| 290 | IcePrimitives / 可调参数的 SDF 冰材质基元展示 | 5 | reference | 一个可调参数的 SDF 冰材质基元展示。它把多种 raymarched primitives 组合在同一场景里，通过内部 sphere tracing、折射出口追踪、反射、三平面噪声法线和 slider UI 演示半透明冰块的近似渲染。 | [doc](../curation/deep-generated/shaders/MscXzn-IcePrimitives.md) |
| 307 | [SH18] The Eye / 程序化眼部特写 | 5 | capstone | 一个程序化眼部特写。它用 SDF 拼出脸部和眼球结构，用折射 raymarch 找虹膜位置，再叠加虹膜噪声、血丝、皮肤 bump、环境反射、眨眼动画和后期色差，形成接近写实的单眼近景。 | [doc](../curation/deep-generated/shaders/MsKBDG-_SH18_The_Eye.md) |
| 454 | Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 5 | reference | 一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、透明度和调试视图。 | [doc](../curation/deep-generated/shaders/3tfcRS-Liquid_in_glass.md) |
| 492 | a study of glass / 多阶段玻璃折射研究 shader | 5 | advanced | 一个多阶段玻璃折射研究 shader。它把不同 SDF impulse 作为周期性实验对象，在 raymarch 循环中追踪反射、折射、Fresnel、透射和 Beer-Lambert 吸收，展示透明物体内部结构与环境折射。 | [doc](../curation/deep-generated/shaders/lttBzN-a_study_of_glass.md) |
| 668 | Crystal Drops / 多 pass 透明液滴光学 shader | 5 | reference | Crystal Drops 是一个多 pass 透明液滴光学 shader。它用 metaball SDF raymarch 出晶体水滴，通过 cubemap 做环境折射/反射，再把深度交给后处理 pass 生成锐化、景深、bokeh、色差、畸变和胶片颗粒。知识库中适合作为“液态玻璃/透明液滴”“DOF bokeh 后处理”“cinematic optic… | [doc](../curation/deep-generated/shaders/XlSBRW-Crystal_Drops.md) |
| 8 | Heartfelt / 屏幕空间雨窗 shader | 3 | core | 一个屏幕空间雨窗 shader。它用多层 hash 驱动的水滴场模拟静态小水珠、滑落大水滴和拖尾，再用这些水滴产生的法线扰动去折射模糊背景纹理。视觉重点是玻璃上的雨滴、雾化背景和悲伤音乐氛围；技术重点是 2D 程序水滴、折射采样和后处理。 | [doc](../curation/deep-generated/shaders/ltffzl-Heartfelt.md) |
| 321 | Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader | 5 | advanced | 一个快速薄膜干涉和色散模拟 shader。它 raymarch 一个透明泡状体，用膜厚纹理、波长相关 IOR、Fresnel、反射/折射 cubemap 采样和重采样，把肥皂泡式彩虹干涉做在实时 fragment shader 中。 | [doc](../curation/deep-generated/shaders/ld3SDl-Fast_Thin-Film_Interference.md) |
| 459 | Shuffle box / 透明盒体色散实验 | 5 | advanced | 一个透明盒体色散实验。它用 SDF 生成动态扰动的 box/line 结构，并把渲染写成多波长、多 bounce 的折射循环，通过每个波长不同 IOR、环境光和全反射分支制造出 shuffle box 的玻璃色散效果。 | [doc](../curation/deep-generated/shaders/7t3SW8-Shuffle_box.md) |
| 366 | Raymarched Reflections / 清晰的 raymarch 反射教学场景 | 3 | tutorial | 一个清晰的 raymarch 反射教学场景。它在重复空间中生成随机偏移的圆角盒子，先追踪主射线并计算阴影，再从命中点发出一次反射射线，用较低精度得到二次命中颜色并混入主材质，展示 SDF 场景中镜面反射的基本流程。 | [doc](../curation/deep-generated/shaders/4dt3zn-Raymarched_Reflections.md) |
| 512 | Refraction + post proc / 实时 SDF 折射和后处理示例 | 4 | core | 一个实时 SDF 折射和后处理示例。它用有限 bounce、内外侧 marching、Fresnel、Beer 吸收和 bloom，把简单 torus/球体做成玻璃感强的画面。 | [doc](../curation/deep-generated/shaders/flGyDd-Refraction_post_proc.md) |
| 663 | Cloudy crystal / CC0 云晶体 shader | 4 | core | CC0 云晶体 shader。它用四次球体解析求交生成圆角玻璃晶体外壳，用折射 ray 在内部 marble fractal 密度场中 marching 出青蓝/洋红云团，再叠加 sky reflection、Fresnel、高光和后处理。 | [doc](../curation/deep-generated/shaders/fdlSDl-Cloudy_crystal.md) |
| 704 | Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass... | 4 | core | Refractive Index 是一个“先追激光路径，再从相机看折射场”的小型 multipass 折射样本。它用随机 IOR 近似色散，用 capsule SDF 表示激光线段，用上一帧反馈稳定噪声。适合作为折射、色散、体积光和 feedback denoise 的学习条目。 | [doc](../curation/deep-generated/shaders/fljGWV-Refractive_Index.md) |
| 856 | Bubble Buckey Balls / 以程序几何为核心的三维 shader | 4 | core | Bubble Buckey Balls 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、volumetric rendering、lighting / material shading。它还会采… | [doc](../curation/deep-generated/shaders/lslSRf-Bubble_Buckey_Balls.md) |
| 269 | Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader | 5 | reference | 一个带相机控制的双向激光路径追踪 shader。它先追踪并缓存激光路径，再在相机路径的表面或体积散射点上重要性采样这些光路段做 next event estimation，从而渲染折射体、散射介质和光谱分离的彩色激光实验。 | [doc](../curation/deep-generated/shaders/7tjSDh-Bidirectional_Laser_Tracer.md) |
| 686 | Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现 | 2 | tutorial | Rain Screen 可作为“背景纹理折射类雨窗”的最小实现。复刻时只需要一张背景图、droplet height function 和法线差分；无需 buffer、物理水流或真实粒子系统。 | [doc](../curation/deep-generated/shaders/4ljXDy-Rain_Screen.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 892 | Creation Stone / 透明蓝色宝石/水晶 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | reference | 96 | [doc](../curation/deep-generated/shaders/XdcyDM-Creation_Stone.md) |
| 607 | Multiple Transparency / 手动 ray stack 的多透明物体实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/XtyGWD-Multiple_Transparency.md) |
| 833 | CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/slccDX-CURIOUS_CRYSTAL.md) |
| 290 | IcePrimitives / 可调参数的 SDF 冰材质基元展示 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/MscXzn-IcePrimitives.md) |
| 307 | [SH18] The Eye / 程序化眼部特写 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/MsKBDG-_SH18_The_Eye.md) |
| 454 | Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/3tfcRS-Liquid_in_glass.md) |
| 492 | a study of glass / 多阶段玻璃折射研究 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 94 | [doc](../curation/deep-generated/shaders/lttBzN-a_study_of_glass.md) |
| 668 | Crystal Drops / 多 pass 透明液滴光学 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/XlSBRW-Crystal_Drops.md) |
| 8 | Heartfelt / 屏幕空间雨窗 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 93 | [doc](../curation/deep-generated/shaders/ltffzl-Heartfelt.md) |
| 321 | Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/ld3SDl-Fast_Thin-Film_Interference.md) |
| 459 | Shuffle box / 透明盒体色散实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/7t3SW8-Shuffle_box.md) |
| 366 | Raymarched Reflections / 清晰的 raymarch 反射教学场景 | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4dt3zn-Raymarched_Reflections.md) |
| 512 | Refraction + post proc / 实时 SDF 折射和后处理示例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/flGyDd-Refraction_post_proc.md) |
| 663 | Cloudy crystal / CC0 云晶体 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/fdlSDl-Cloudy_crystal.md) |
| 704 | Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass... | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/fljGWV-Refractive_Index.md) |
| 856 | Bubble Buckey Balls / 以程序几何为核心的三维 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lslSRf-Bubble_Buckey_Balls.md) |
| 269 | Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/7tjSDh-Bidirectional_Laser_Tracer.md) |
| 686 | Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现 | 反射、折射、Fresnel 与玻璃/水/晶体 | 2 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4ljXDy-Rain_Screen.md) |
| 936 | simple refraction test / 以程序几何为核心的三维 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/flcSW2-simple_refraction_test.md) |
| 149 | Spout / 折射水柱 raymarch 实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lsXGzH-Spout.md) |
| 224 | Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/4ldGDB-Displacement_with_Dispersion.md) |
| 402 | marble / 玻璃弹珠 raymarch shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XsSGDh-marble.md) |
| 609 | 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射... | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4d3GW7-2015_12_12.md) |
| 676 | Cosmic Marble / 透明 marble blob 的 raymarch 示例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/llSSWW-Cosmic_Marble.md) |
| 197 | Fractured Orb / 碎裂透明球体 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/ttycWW-Fractured_Orb.md) |
| 932 | A lonely diamond... / 以程序几何为核心的三维 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ltfXDM-A_lonely_diamond.md) |
| 189 | Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/DtjSWh-Refractive_Polyhedron.md) |
| 193 | Traced Tunnel / 粗糙反射方形隧道 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/tdjfDR-Traced_Tunnel.md) |
| 207 | Corridor Travel / 低采样路径追踪风格的赛博走廊 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 90 | [doc](../curation/deep-generated/shaders/3sXyRN-Corridor_Travel.md) |
| 239 | prism liquid / 透明棱镜与液滴的 raymarch 小品 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/WtSBzh-prism_liquid.md) |
| 254 | Protophore / 摄影棚布光的反射分形物体 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XljGDz-Protophore.md) |
| 464 | Desire Crystal / 短代码透明晶体 raymarcher | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 90 | [doc](../curation/deep-generated/shaders/flfyRS-Desire_Crystal.md) |
| 285 | Ray Marching Experiment n°35 / 贴图位移球体 raymarch 实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/4t2SWW-Ray_Marching_Experiment_n_35.md) |
| 114 | Abstract Glassy Field / 发热玻璃 blob 通道 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/4ttGDH-Abstract_Glassy_Field.md) |
| 70 | Let's self reflect / 多面体镜盒 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 88 | [doc](../curation/deep-generated/shaders/XfyXRV-Let_s_self_reflect.md) |
| 39 | Perspex Web Lattice / 二阶 Voronoi 高度场晶格 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/Mld3Rn-Perspex_Web_Lattice.md) |
| 16 | Playing marble / 玻璃弹珠/大理石球 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 86 | [doc](../curation/deep-generated/shaders/MtX3Ws-Playing_marble.md) |
| 23 | Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 82 | [doc](../curation/deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) |
| 972 | Area lights / 以程序几何为核心的三维 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 71 | [doc](../curation/deep-generated/shaders/ldfGWs-Area_lights.md) |

## 3.3 PBR、BRDF、粗糙度与金属度

理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。

### 要掌握的概念

- BRDF
- GGX
- D/G/F
- roughness
- metallic
- IBL

### 练习目标

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 36 | [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | 3 | tutorial | 一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、Fresnel、geometry 等章节，观察 metal/ro… | [doc](../curation/deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| 745 | PBR + IBL / PBR + IBL 是一个在 Shadertoy 中实现完整... | 5 | reference | PBR + IBL 是一个在 Shadertoy 中实现完整 PBR/image-based lighting 管线的材质实验。它用 BufferB 预计算 diffuse spherical harmonics，用 BufferC 预计算 specular prefiltered environment maps 和 BRDF integration L… | [doc](../curation/deep-generated/shaders/3tlBW7-PBR_IBL.md) |
| 794 | Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | 5 | tutorial | Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF、一致性权重、球形面积光采样和直接光估计器的样本，而不是作为追求成片画质的渲染场景。 | [doc](../curation/deep-generated/shaders/4sSXWt-Direct_Light_using_MIS.md) |
| 515 | Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | 5 | reference | 一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程。 | [doc](../curation/deep-generated/shaders/4s3cRr-Spectral_Path_Tracer_Test.md) |
| 656 | Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader | 5 | reference | Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BSDF，Buffer B 做帧累积和相机状态，Image pass 做 ACES 输出。 | [doc](../curation/deep-generated/shaders/Dtl3WS-Path_Tracing_Disney_BSDF_.md) |
| 714 | Veach 1997 Fig 9.4 / 太空、星云或天体视觉效果 | 5 | tutorial | Veach 1997 Fig 9.4 是一个太空、星云或天体视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、volumetric rendering、lighting / material shading。… | [doc](../curation/deep-generated/shaders/lsV3zV-Veach_1997_Fig_9.4.md) |
| 640 | Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | 4 | tutorial | Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型 GLSL path tracer 的高密度参考。 | [doc](../curation/deep-generated/shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md) |
| 829 | Simple path tracer / 教学型单 pass path tracer | 4 | tutorial | 一个教学型单 pass path tracer，重点演示 direct light sampling 对收敛速度和噪声的影响。场景简单，但路径采样、BRDF bounce、Fresnel、DOF 和 motion blur 都有完整示例。 | [doc](../curation/deep-generated/shaders/4tl3z4-Simple_path_tracer.md) |
| 477 | Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和 preview overlay | 5 | reference | 一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 MIS 组合来计算直接光与多次反弹。 | [doc](../curation/deep-generated/shaders/MsXfz4-Path_Tracer_MIS_progressive_.md) |
| 937 | RiverScape / 水体峡湾 progressive path tracer | 5 | reference | 一个水体峡湾 progressive path tracer。它用程序 fractal 岩壁和噪声水面构造场景，在 Buffer A 中逐帧累积三跳路径追踪结果，支持岩石 BRDF、水面 Fresnel 反射/折射、吸收和简化太阳可见性，最终由 Image pass 做平均与 ACES 输出。 | [doc](../curation/deep-generated/shaders/dlSGWD-RiverScape.md) |
| 316 | Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例 | 4 | reference | 一个极简 SDF 场景上的 PBR 管线示例。shader 用球和地面验证 GGX、Smith visibility、Schlick Fresnel、Burley diffuse、spherical harmonics 间接光、Karis DFG、ACES tone mapping 和雾效。 | [doc](../curation/deep-generated/shaders/XlKSDR-Physically-based_SDF.md) |
| 313 | Image Based PBR Material / Shadertoy 版 image based PBR 材质实验 | 5 | reference | 一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属球上模拟粗糙环境反射。 | [doc](../curation/deep-generated/shaders/ld3SRr-Image_Based_PBR_Material.md) |
| 174 | Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader | 5 | capstone | 一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真实的金属怀表。 | [doc](../curation/deep-generated/shaders/lscBW4-Old_watch_IBL_.md) |
| 700 | Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作... | 5 | reference | Pseudo Realtime Path Tracing 可作为“少样本伪路径追踪”的工程参考。它牺牲物理严谨性，用窄 cone 反射、低分辨率渲染、时间混合、随机发光 tile 和 bloom 换取实时可看的彩色 GI。 | [doc](../curation/deep-generated/shaders/ssycDR-Pseudo_Realtime_Path_Tracing.md) |
| 781 | Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr... | 5 | reference | Fractal Cave 是 iq 的分形洞穴 path tracing 样本，用扭曲 Menger-like SDF 构造洞穴，再通过多 bounce Monte Carlo 采样和 temporal accumulation 得到强间接光、光束和粗糙岩壁。它适合作为学习“简单 path tracing + 分形 SDF”的源码参考，但许可严格受限，不能… | [doc](../curation/deep-generated/shaders/Xtt3Wn-Fractal_Cave.md) |
| 339 | Cook-Torrance / Cook-Torrance 材质教学 ray tracer | 4 | tutorial | 一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。 | [doc](../curation/deep-generated/shaders/XsXXDB-Cook-Torrance.md) |
| 550 | Fake glints / 伪 glints 材质 demo | 4 | core | 一个伪 glints 材质 demo。它在解析圆角形体上用噪声构造切向各向异性方向，并按 half vector 与屏幕导数偏移噪声采样，合成两层细碎闪点。 | [doc](../curation/deep-generated/shaders/Md2Xzm-Fake_glints.md) |
| 389 | Geomechanical / 工程化的距离场六边形柱阵 | 4 | reference | 一个工程化的距离场六边形柱阵。它以圆角 hex prism 为基础 primitive，组合 raymarch、DFAO/DFSS、塑料 PBR 和雾化后期，生成密集的 geomechanical 地表。 | [doc](../curation/deep-generated/shaders/MdcXzn-Geomechanical.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 36 | [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | PBR、BRDF、粗糙度与金属度 | 3 | tutorial | 100 | [doc](../curation/deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| 745 | PBR + IBL / PBR + IBL 是一个在 Shadertoy 中实现完整... | PBR、BRDF、粗糙度与金属度 | 5 | reference | 98 | [doc](../curation/deep-generated/shaders/3tlBW7-PBR_IBL.md) |
| 794 | Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | PBR、BRDF、粗糙度与金属度 | 5 | tutorial | 98 | [doc](../curation/deep-generated/shaders/4sSXWt-Direct_Light_using_MIS.md) |
| 515 | Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | PBR、BRDF、粗糙度与金属度 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/4s3cRr-Spectral_Path_Tracer_Test.md) |
| 656 | Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader | PBR、BRDF、粗糙度与金属度 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/Dtl3WS-Path_Tracing_Disney_BSDF_.md) |
| 714 | Veach 1997 Fig 9.4 / 太空、星云或天体视觉效果 | PBR、BRDF、粗糙度与金属度 | 5 | tutorial | 97 | [doc](../curation/deep-generated/shaders/lsV3zV-Veach_1997_Fig_9.4.md) |
| 640 | Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | PBR、BRDF、粗糙度与金属度 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md) |
| 829 | Simple path tracer / 教学型单 pass path tracer | PBR、BRDF、粗糙度与金属度 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4tl3z4-Simple_path_tracer.md) |
| 477 | Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和 preview overlay | PBR、BRDF、粗糙度与金属度 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/MsXfz4-Path_Tracer_MIS_progressive_.md) |
| 937 | RiverScape / 水体峡湾 progressive path tracer | PBR、BRDF、粗糙度与金属度 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/dlSGWD-RiverScape.md) |
| 316 | Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例 | PBR、BRDF、粗糙度与金属度 | 4 | reference | 95 | [doc](../curation/deep-generated/shaders/XlKSDR-Physically-based_SDF.md) |
| 313 | Image Based PBR Material / Shadertoy 版 image based PBR 材质实验 | PBR、BRDF、粗糙度与金属度 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/ld3SRr-Image_Based_PBR_Material.md) |
| 174 | Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader | PBR、BRDF、粗糙度与金属度 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/lscBW4-Old_watch_IBL_.md) |
| 700 | Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作... | PBR、BRDF、粗糙度与金属度 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/ssycDR-Pseudo_Realtime_Path_Tracing.md) |
| 781 | Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr... | PBR、BRDF、粗糙度与金属度 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/Xtt3Wn-Fractal_Cave.md) |
| 339 | Cook-Torrance / Cook-Torrance 材质教学 ray tracer | PBR、BRDF、粗糙度与金属度 | 4 | tutorial | 93 | [doc](../curation/deep-generated/shaders/XsXXDB-Cook-Torrance.md) |
| 550 | Fake glints / 伪 glints 材质 demo | PBR、BRDF、粗糙度与金属度 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/Md2Xzm-Fake_glints.md) |
| 389 | Geomechanical / 工程化的距离场六边形柱阵 | PBR、BRDF、粗糙度与金属度 | 4 | reference | 91 | [doc](../curation/deep-generated/shaders/MdcXzn-Geomechanical.md) |

## 3.4 半透明、次表面散射与有机材质

学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。

### 要掌握的概念

- translucency
- SSS
- thickness
- back lighting
- absorption
- organic material

### 练习目标

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 900 | subsurface lighting model / SSS 近似材质测试 shader | 3 | tutorial | 一个 SSS 近似材质测试 shader。它用 10 个解析球体对比皮肤和叶片材质，通过 Lambert、preintegrated-style SSS、GGX 高光和 Schlick Fresnel 展示不同 subsurface 半径对透光感的影响。 | [doc](../curation/deep-generated/shaders/dltGWl-subsurface_lighting_model.md) |
| 877 | Wax (fake subsurface) / SDF 蜡质材质演示 | 4 | tutorial | Wax (fake subsurface) 是一个 SDF 蜡质材质演示。它用简单 distance field 组合物体，通过距离场 AO、反射遮蔽、Fresnel、镜头光晕和沿光方向的 thickness 近似制造假次表面散射。适合作为“fake SSS”“蜡/半透明材质”“键盘切换调试层”的学习样本。 | [doc](../curation/deep-generated/shaders/lslXRj-Wax_fake_subsurface_.md) |
| 627 | Realistic Eye / 眼球材质 R&D shader | 5 | reference | Realistic Eye 是一个眼球材质 R&D shader。它用 raymarch 生成角膜鼓包和眼球轮廓，程序化构造虹膜、瞳孔、巩膜血丝、折射、反射、Fresnel、眼睑遮蔽和近似次表面散射。适合学习复杂有机材质如何在单 pass 中拆成几何、光学和调试开关。 | [doc](../curation/deep-generated/shaders/XsfGWj-Realistic_Eye.md) |
| 615 | [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader | 5 | reference | 胎儿羊膜 SDF 有机体 shader。它用软并集胶囊和球体搭出胎儿、四肢、五官和脐带，再用球形边界、折射式射线弯曲、AO、Fresnel 和简化次表面散射塑造子宫中的半透明红光。适合学习复杂 SDF 角色拆件、包围体优化和廉价 SSS。 | [doc](../curation/deep-generated/shaders/lldyWn-_SH18_BabyToy.md) |
| 51 | Goo / 半透明黏液材质 shader | 4 | core | 一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。 | [doc](../curation/deep-generated/shaders/lllBDM-Goo.md) |
| 752 | Transparent Lattice / 透明晶格体积累积 shader | 4 | core | 一个透明晶格体积累积 shader。它用重复 SDF 生成方管 lattice，但渲染时不只取最近命中，而是在沿 ray 靠近表面的多个层次上累积点光、Fresnel 和高光，形成玻璃迷宫般的半透明厚度。 | [doc](../curation/deep-generated/shaders/Xd3SDs-Transparent_Lattice.md) |
| 15 | Snail / 高度完整的程序化微距自然场景 | 5 | capstone | 一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。 | [doc](../curation/deep-generated/shaders/ld3Gz2-Snail.md) |
| 425 | enlightened dark cloud / 解析薄层散射实验 | 3 | tutorial | 一个解析薄层散射实验。它用噪声扰动的球体近似云/烟的表面，用闭式公式估计薄层内的光透射，再把结果混合到天空色中，用来观察不同光照方向下的半透明云层亮边与暗部。 | [doc](../curation/deep-generated/shaders/4slGWM-enlightened_dark_cloud.md) |
| 422 | Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验 | 4 | core | 一个体积纹理驱动的 SDF lattice 材质实验。它把重复球/柱单元组成有机网格，用 volume noise 破坏规则度，再用简化 raymarch、GGX 和短程内部采样模拟半透明次表面散射。 | [doc](../curation/deep-generated/shaders/wljSz1-Subsurface_lattice.md) |
| 635 | Alien cocoons / 外星生物茧 raymarch shader | 4 | core | Alien cocoons 是一个外星生物茧 raymarch shader。它用重复 SDF、smooth min、纹理噪声和动态光源生成有机茧体与枝状结构，并用厚度估计近似 subsurface scattering，让物体边缘和薄处产生暖色透光。适合学习低成本 SSS、SDF 有机体和音频驱动光照。 | [doc](../curation/deep-generated/shaders/MsdGz2-Alien_cocoons.md) |
| 251 | Sea Creature / 递归 SDF 海洋生物 shader | 4 | advanced | 一个递归 SDF 海洋生物 shader。它通过重复旋转、镜像、缩放和 smooth min 生成触手/鞭毛状有机体，并在包围球内做半透明体积累积、AO 与次表面散射，得到柔软的红白浮游生物画面。 | [doc](../curation/deep-generated/shaders/csB3zy-Sea_Creature.md) |
| 355 | Biomine / gyroid 驱动的有机矿洞 raymarch | 4 | advanced | 一个 gyroid 驱动的有机矿洞 raymarch。它用同一个周期曲面同时生成隧道墙和内部生物管，再用函数式细胞纹理、bump、假反射/折射和厚度采样表现红色湿润、半透明、矿物与生物混合的异星地下空间。 | [doc](../curation/deep-generated/shaders/4lyGzR-Biomine.md) |
| 309 | Transparent Cube Field / 低成本透明立方体体积场 | 3 | core | 一个低成本透明立方体体积场。shader 在重复空间生成带轻微随机偏移的圆角立方体，raymarch 时不只找最近命中，而是在靠近表面时持续累积颜色和雾化，从而得到穿透多个透明方块的效果。 | [doc](../curation/deep-generated/shaders/ll2SRy-Transparent_Cube_Field.md) |
| 546 | protoplasm / 透明壳层原生质 shader | 3 | core | 一个透明壳层原生质 shader。它把同心球壳用 3D 噪声大幅扭曲，再沿 ray 做多次半透明累积，形成像细胞膜或黏液团的多层白色结构。 | [doc](../curation/deep-generated/shaders/lllSWr-protoplasm.md) |
| 98 | Luminescence / 程序深海水母群渲染器 | 4 | case-study | 一个程序深海水母群渲染器。它用距离场构造伞体、触须和重复个体，再用体积采样、表面纹理、半透明累积和蓝绿色水体背景表现水母在深海中发光漂浮的效果。 | [doc](../curation/deep-generated/shaders/4sXBRn-Luminescence.md) |
| 92 | furball / raymarched 毛球 | 4 | advanced | 一个 raymarched 毛球。它把球体外壳当作体积毛层，沿视线分层采样由球面纹理控制的毛发密度，再用密度梯度估算法线、纹理上色和发丝高光合成出蓬松彩色毛发。 | [doc](../curation/deep-generated/shaders/XsfGWN-furball.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 900 | subsurface lighting model / SSS 近似材质测试 shader | 半透明、次表面散射与有机材质 | 3 | tutorial | 97 | [doc](../curation/deep-generated/shaders/dltGWl-subsurface_lighting_model.md) |
| 877 | Wax (fake subsurface) / SDF 蜡质材质演示 | 半透明、次表面散射与有机材质 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/lslXRj-Wax_fake_subsurface_.md) |
| 627 | Realistic Eye / 眼球材质 R&D shader | 半透明、次表面散射与有机材质 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/XsfGWj-Realistic_Eye.md) |
| 615 | [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader | 半透明、次表面散射与有机材质 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/lldyWn-_SH18_BabyToy.md) |
| 51 | Goo / 半透明黏液材质 shader | 半透明、次表面散射与有机材质 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lllBDM-Goo.md) |
| 752 | Transparent Lattice / 透明晶格体积累积 shader | 半透明、次表面散射与有机材质 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/Xd3SDs-Transparent_Lattice.md) |
| 15 | Snail / 高度完整的程序化微距自然场景 | 半透明、次表面散射与有机材质 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/ld3Gz2-Snail.md) |
| 425 | enlightened dark cloud / 解析薄层散射实验 | 半透明、次表面散射与有机材质 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4slGWM-enlightened_dark_cloud.md) |
| 422 | Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验 | 半透明、次表面散射与有机材质 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/wljSz1-Subsurface_lattice.md) |
| 635 | Alien cocoons / 外星生物茧 raymarch shader | 半透明、次表面散射与有机材质 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MsdGz2-Alien_cocoons.md) |
| 251 | Sea Creature / 递归 SDF 海洋生物 shader | 半透明、次表面散射与有机材质 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/csB3zy-Sea_Creature.md) |
| 355 | Biomine / gyroid 驱动的有机矿洞 raymarch | 半透明、次表面散射与有机材质 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/4lyGzR-Biomine.md) |
| 309 | Transparent Cube Field / 低成本透明立方体体积场 | 半透明、次表面散射与有机材质 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/ll2SRy-Transparent_Cube_Field.md) |
| 546 | protoplasm / 透明壳层原生质 shader | 半透明、次表面散射与有机材质 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/lllSWr-protoplasm.md) |
| 98 | Luminescence / 程序深海水母群渲染器 | 半透明、次表面散射与有机材质 | 4 | case-study | 86 | [doc](../curation/deep-generated/shaders/4sXBRn-Luminescence.md) |
| 92 | furball / raymarched 毛球 | 半透明、次表面散射与有机材质 | 4 | advanced | 85 | [doc](../curation/deep-generated/shaders/XsfGWN-furball.md) |

## 3.5 Bloom、景深、运动模糊、色调映射与风格化后期

理解最终画面如何通过后处理获得摄影感、复古感或插画感。

### 要掌握的概念

- bloom
- DOF
- motion blur
- tonemapping
- color grading
- CRT/glitch

### 练习目标

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 590 | GLOW TUTORIAL / 极简 glow 教学 shader | 1 | tutorial | 一个极简 glow 教学 shader。它把点光源亮度写成 radius / distance 的幂函数，再乘颜色并做指数 tonemap，用最少代码展示半径、强度和颜色如何控制 2D 辉光。 | [doc](../curation/deep-generated/shaders/3s3GDn-GLOW_TUTORIAL.md) |
| 618 | One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | 2 | tutorial | One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffer 重复应用 blur。当前本地 viewer 截图未能正确表现预期画面，但源码路径清楚，适合学习低采样数后处理和 bu… | [doc](../curation/deep-generated/shaders/MsdGD2-One_Sample_Blur.md) |
| 449 | dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader | 3 | tutorial | 一个专门展示色带消除方法的诊断 shader。它把同一条低幅度灰阶渐变分成多行，逐行应用 ordered、screen-space、blue-noise、hash-noise、triangular PDF 和 RGB offset 等策略，再量化到 8-bit，直观看每种方法如何把 banding 转化为不同频谱的噪声。 | [doc](../curation/deep-generated/shaders/MslGR8-dithering_Color_Banding_Removal.md) |
| 628 | Photoshop blends / GLSL 图层混合公式库 | 3 | reference | Photoshop blends 是一个 GLSL 图层混合公式库，把两张输入纹理按 25 种 Photoshop 类混合模式组合，并用 5x5 网格一次性展示差异。它适合在后处理、纹理合成、UI 特效和工具型 shader 中复用，重点学习每种混合模式的数学表达，而不是学习场景建模。 | [doc](../curation/deep-generated/shaders/XdS3RW-Photoshop_blends.md) |
| 941 | oklab - optimized color mix / 太空、星云或天体视觉效果 | 1 | tutorial | oklab - optimized color mix 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中… | [doc](../curation/deep-generated/shaders/ttcyRS-oklab_-_optimized_color_mix.md) |
| 591 | Buffer pass bloom / buffer atlas 版 bloom pipeline | 3 | tutorial | 一个 buffer atlas 版 bloom pipeline：先生成高亮几何源图，再按多个 mip/lod 做模糊并存进 tile，最后把多尺度 bloom 与原图合成并 tonemap。 | [doc](../curation/deep-generated/shaders/lsBfRc-Buffer_pass_bloom.md) |
| 333 | FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader | 3 | reference | 一个公共领域 CRT 像素艺术后处理 shader。它把输入图按低分辨率网格重新采样，用横向高斯、三线扫描线权重、屏幕弯曲和 RGB shadow mask 模拟街机 CRT，并把原图/扫描线/完整 CRT 三种效果并排比较。 | [doc](../curation/deep-generated/shaders/XsjSzR-FixingPixelArt.md) |
| 581 | Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader | 3 | tutorial | 一个单 pass 大半径高斯模糊优化 shader。它在 mip level 2 上以 4 像素步长采样高斯核，用硬件 mip 预过滤代替密集 35x35 采样，从而大幅减少采样次数。 | [doc](../curation/deep-generated/shaders/ltScRG-Single-pass_gaussian_blur_-_fast.md) |
| 599 | Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo | 3 | tutorial | 一个基于 raymarch 步进历史的快速描边技术 demo。它不做屏幕空间 Sobel，而是在 march 时观察最小距离和步长变化，检测射线擦过 SDF 表面的地方，直接输出 toon 风格边缘。 | [doc](../curation/deep-generated/shaders/4s2XRd-Fast_edge_detection.md) |
| 679 | Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需... | 3 | tutorial | Analytical Motionblur 3D 可作为“无需时间超采样的几何运动模糊”模板。它最适合用于球体、胶囊、线性移动简单体等可写解析求交的对象；对复杂 mesh 或 SDF 场景则需要近似或回到多采样。 | [doc](../curation/deep-generated/shaders/MdB3Dw-Analytical_Motionblur_3D.md) |
| 832 | GM Shaders: CRT / 结构清楚的 CRT 后处理教程 | 3 | tutorial | 一个结构清楚的 CRT 后处理教程。它把“源图”“屏幕模拟”“bloom”拆成三个 pass，适合学习 CRT 效果的组成部分，也适合作为 GameMaker/2D 游戏画面后处理的参考。 | [doc](../curation/deep-generated/shaders/DtscRf-GM_Shaders_CRT.md) |
| 559 | Three Pass DOF Example / 多 pass 景深示例 | 4 | tutorial | 一个多 pass 景深示例。它先 raymarch 渲染反射球并在 alpha 中保存离焦半径，再用三次方向不同的 separable blur 累积大光斑，最后叠加轻微色差、tone mapping 和 gamma。 | [doc](../curation/deep-generated/shaders/MsG3Dz-Three_Pass_DOF_Example.md) |
| 427 | Motion Blur Visualization / 极简 motion blur 教学 shader | 2 | tutorial | 一个极简 motion blur 教学 shader。它把同一个运动圆盘分成六列，分别展示不同帧率下的离散采样和时间积分结果，用 32 次历史采样近似曝光时间内的模糊。 | [doc](../curation/deep-generated/shaders/XdXXz4-Motion_Blur_Visualization.md) |
| 710 | Gaussian Blur / 单 pass 视频高斯模糊示例 | 2 | tutorial | Gaussian Blur 是一个单 pass 视频高斯模糊示例。它对视频输入构建 11 点一维高斯核，再用二维嵌套循环做 121 次采样，并用鼠标横坐标分屏对比原图和模糊结果。适合作为“视频纹理输入”“屏幕空间卷积”“可分离模糊优化”的入门样本。 | [doc](../curation/deep-generated/shaders/XdfGDH-Gaussian_Blur.md) |
| 729 | Blurry Spheres / 紧凑的单 pass 景深示例 | 3 | tutorial | 一个紧凑的单 pass 景深示例。它没有先渲染深度再做后处理，而是在 marching 过程中把像素射线扩展成 cone，根据焦距改变命中半径和 alpha，从而直接得到失焦球阵。 | [doc](../curation/deep-generated/shaders/4scBW8-Blurry_Spheres.md) |
| 800 | watercolor / 视频水彩风格化 shader | 3 | core | watercolor 是一个视频水彩风格化 shader。它先从视频估算亮度梯度，再让轮廓采样沿梯度法线扩散、颜色采样沿梯度方向扩散，最后叠加纸张纹理、颗粒和暗角。适合作为“水彩后处理”“梯度导向滤镜”“视频风格迁移近似”的学习样本。 | [doc](../curation/deep-generated/shaders/ltyGRV-watercolor.md) |
| 820 | VCR distortion / 单 pass 老录像带劣化滤镜 | 3 | core | VCR distortion 是一个单 pass 老录像带劣化滤镜。它对视频 uv 做屏幕曲率、水平漂移、垂直跳帧、横向噪声条、雪花噪声、暗角和扫描线调制。适合作为“VHS/CRT 风格化”“视频故障”“复古监控画面”的实现参考。 | [doc](../curation/deep-generated/shaders/ldjGzV-VCR_distortion.md) |
| 933 | post: bokeh blur, octagon 4pass / 屏幕空间后处理效果 | 3 | tutorial | post: bokeh blur, octagon 4pass 是一个图像后处理或屏幕滤镜效果。代码结构属于 multi-buffer renderer，主要技术线索包括 lighting / material shading、postprocess / screen filter、texture / media sampling。它还会采样 textur… | [doc](../curation/deep-generated/shaders/lst3Df-post_bokeh_blur_octagon_4pass.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 590 | GLOW TUTORIAL / 极简 glow 教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 1 | tutorial | 95 | [doc](../curation/deep-generated/shaders/3s3GDn-GLOW_TUTORIAL.md) |
| 618 | One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/MsdGD2-One_Sample_Blur.md) |
| 449 | dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/MslGR8-dithering_Color_Banding_Removal.md) |
| 628 | Photoshop blends / GLSL 图层混合公式库 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | reference | 95 | [doc](../curation/deep-generated/shaders/XdS3RW-Photoshop_blends.md) |
| 941 | oklab - optimized color mix / 太空、星云或天体视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 1 | tutorial | 94 | [doc](../curation/deep-generated/shaders/ttcyRS-oklab_-_optimized_color_mix.md) |
| 591 | Buffer pass bloom / buffer atlas 版 bloom pipeline | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/lsBfRc-Buffer_pass_bloom.md) |
| 333 | FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | reference | 93 | [doc](../curation/deep-generated/shaders/XsjSzR-FixingPixelArt.md) |
| 581 | Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/ltScRG-Single-pass_gaussian_blur_-_fast.md) |
| 599 | Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/4s2XRd-Fast_edge_detection.md) |
| 679 | Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需... | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/MdB3Dw-Analytical_Motionblur_3D.md) |
| 832 | GM Shaders: CRT / 结构清楚的 CRT 后处理教程 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/DtscRf-GM_Shaders_CRT.md) |
| 559 | Three Pass DOF Example / 多 pass 景深示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | tutorial | 93 | [doc](../curation/deep-generated/shaders/MsG3Dz-Three_Pass_DOF_Example.md) |
| 427 | Motion Blur Visualization / 极简 motion blur 教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XdXXz4-Motion_Blur_Visualization.md) |
| 710 | Gaussian Blur / 单 pass 视频高斯模糊示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XdfGDH-Gaussian_Blur.md) |
| 729 | Blurry Spheres / 紧凑的单 pass 景深示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4scBW8-Blurry_Spheres.md) |
| 800 | watercolor / 视频水彩风格化 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/ltyGRV-watercolor.md) |
| 820 | VCR distortion / 单 pass 老录像带劣化滤镜 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/ldjGzV-VCR_distortion.md) |
| 933 | post: bokeh blur, octagon 4pass / 屏幕空间后处理效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/lst3Df-post_bokeh_blur_octagon_4pass.md) |
| 462 | Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XsKGRW-Full_Scene_Radial_Blur.md) |
| 724 | Unstable Universe / 多 pass 后处理链条示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/wtlfz8-Unstable_Universe.md) |
| 561 | when voxels wed pixels / 把 SDF、体素 DDA 和图像排线结合的 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | core | 92 | [doc](../curation/deep-generated/shaders/MsKfRw-when_voxels_wed_pixels.md) |
| 147 | Analytic Motionblur 2D / 解析 2D 运动模糊示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/MdSGDm-Analytic_Motionblur_2D.md) |
| 211 | Bokeh disc / 圆盘 bokeh 后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4d2Xzw-Bokeh_disc.md) |
| 302 | Palette Dithering Test / C64 调色板抖动实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/MtjGRd-Palette_Dithering_Test.md) |
| 638 | Camera Obsession #1 / 相机景深与衍射星芒粒子 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/MssXDn-Camera_Obsession_1.md) |
| 860 | Video Glitch / Video Glitch 相关的程序视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/XtK3W3-Video_Glitch.md) |
| 267 | Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/ldcSDB-Anisotropic_Blur_Image_Warp.md) |
| 899 | Pixel Art Aesthetics / Pixel Art Aesthetics 相关的程序视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md) |
| 218 | Lens Flare Example / 可复用的程序化镜头光斑 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | reference | 90 | [doc](../curation/deep-generated/shaders/4sX3Rs-Lens_Flare_Example.md) |
| 680 | Radial Blur / 经典径向模糊 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/4sfGRn-Radial_Blur.md) |
| 801 | Light rays / 非常干净的 2D light rays 函数样本 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/lljGDt-Light_rays.md) |
| 505 | [SH16B]Escape / 高速隧道逃离场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4lcGWr-_SH16B_Escape.md) |
| 677 | tripney spears / tripney spears 是“视频亮度高度图 + 程序版画... | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4ssBWS-tripney_spears.md) |
| 513 | edge glow / 视频后处理边缘发光 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/Mdf3zr-edge_glow.md) |
| 580 | Distorted TV / 电视故障后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/ldXGW4-Distorted_TV.md) |
| 17 | The Drive Home / 雨夜驾驶镜头 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | case-study | 89 | [doc](../curation/deep-generated/shaders/MdfBRX-The_Drive_Home.md) |
| 44 | Hex Glitch / 复杂的六边形故障/干扰 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/lfscD7-Hex_Glitch.md) |
| 381 | Bokeh blur / 解析式 bokeh blur 实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/ldf3RN-Bokeh_blur.md) |
| 514 | mpeg artifacts / 视频故障后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/Md2GDw-mpeg_artifacts.md) |
| 782 | Circle & Polygon Lens Flare / Circle & Polygon Lens Flare 是一个... | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/Xlc3D2-Circle_Polygon_Lens_Flare_.md) |
| 862 | liquid warp / liquid warp 相关的程序视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/wtXXD2-liquid_warp.md) |
| 206 | Noise blur / 沿噪声方向场做积分模糊的 2D shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4dlGDN-Noise_blur.md) |
| 842 | The Eye / 图像后处理或屏幕滤镜效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | case-study | 87 | [doc](../curation/deep-generated/shaders/Xd2XDm-The_Eye.md) |
| 435 | Playing around shader / 实验性 buffer 光斑/分形后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | case-study | 87 | [doc](../curation/deep-generated/shaders/NdscDf-Playing_around_shader.md) |
| 410 | Bokeh Paralax / 程序化 2D bokeh 背景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 86 | [doc](../curation/deep-generated/shaders/4s2yW1-Bokeh_Paralax.md) |
| 109 | Glitch transform / 物体驱动的 glitch 变形 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 86 | [doc](../curation/deep-generated/shaders/XtyXzW-Glitch_transform.md) |
| 962 | Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/MlSXzG-Are_Gee_Be.md) |
| 980 | Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p... | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/7lsGRf-Pistons_with_Motion_Blur.md) |
| 970 | Phosphor 2 [318] / 太空、星云或天体视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/WXKGRd-Phosphor_2_318_.md) |
| 985 | SDF Texture Font / 高价值的 SDF 字体参考 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/llcXRl-SDF_Texture_Font.md) |

# 4. 自然与能量现象：水、地形、云、火焰、宇宙

把前面的几何、噪声和材质组合成可识别的自然/宇宙效果。

## 4.1 水体与海面

学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

### 要掌握的概念

- wave octave
- sea height
- water normal
- Fresnel
- specular highlight
- droplet field

### 练习目标

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 1 | Seascape / 完全程序生成的海面 shader | 3 | core | 一个完全程序生成的海面 shader。它用多层噪声波构造动态高度场，通过高度场追踪找到视线与海面的交点，再用法线估计、Fresnel、天空反射和窄太阳高光塑造低机位海浪画面。适合学习无限海面、水体着色和无贴图波浪生成，不适合直接表达岸线、泡沫、船体交互或水下效果。 | [doc](../curation/deep-generated/shaders/Ms2SD1-Seascape.md) |
| 911 | Where the River Goes (+ PostFX) / 程序水体与波浪效果 | 5 | reference | Where the River Goes (+ PostFX) 是一个程序化水体或海面效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、lighting / material… | [doc](../curation/deep-generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md) |
| 898 | Even faster procedural ocean / 追求速度的单 pass 程序海面 | 3 | tutorial | 一个追求速度的单 pass 程序海面。它用多层指数正弦波构造高度场，用快速 heightfield raymarch 找交点，再用 Fresnel 反射天空和太阳。适合作海面算法的轻量参考。 | [doc](../curation/deep-generated/shaders/3scfD7-Even_faster_procedural_ocean.md) |
| 895 | Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | 4 | reference | 一个把 procedural ocean、舷窗 SDF、泡沫/水下特效和 GPU sound 合成在一起的完整场景 shader。视觉上是“船舱里看风暴海面”，工程上则是单 Image 重逻辑 + 独立 sound pass。 | [doc](../curation/deep-generated/shaders/DtBGWW-Rough_Seas_Porthole.md) |
| 623 | Moana Water Shader / 可交互的体积水体 shader | 5 | reference | Moana Water Shader 是一个可交互的体积水体 shader。它用 SDF 水面入口、折射路径、Beer-Lambert 吸收、白浪泡沫、湿沙反射和云层天空组合出浅海泻湖效果，适合学习透明水体的完整渲染链路。 | [doc](../curation/deep-generated/shaders/wlsyzH-Moana_Water_Shader.md) |
| 624 | Castaway / 海滩与浅海完整场景 shader | 5 | reference | Castaway 是一个海滩与浅海完整场景 shader。它把相机状态、程序地形、岸线波、透明海水、泡沫、湿沙、云层天空和景深后处理拆到多个 pass 中，形成可游走的海岸线演示。适合学习自然场景组织、海水折射和互动相机 buffer 状态。 | [doc](../curation/deep-generated/shaders/wt3XDj-Castaway.md) |
| 277 | OCEAN ELEMENTAL / MIT 许可的水元素实体 shader | 5 | capstone | 一个 MIT 许可的水元素实体 shader。它用 SDF 圆锥和球体拼出人形水体轮廓，再叠加波浪位移、三平面细节法线、PBR 反射、折射吸收和 Henyey-Greenstein 体散射，表现半透明水构成的角色。 | [doc](../curation/deep-generated/shaders/NdS3zK-OCEAN_ELEMENTAL.md) |
| 589 | Malmousque / 多 pass 海岸 raymarch shader | 5 | reference | 一个多 pass 海岸 raymarch shader：预计算物理感天空，在主 pass 中渲染岩石、水面、泡沫、反射折射和景深累积，最后用简单后处理把它调成暖色电影感海岸画面。 | [doc](../curation/deep-generated/shaders/fldSRB-Malmousque.md) |
| 660 | Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader | 5 | reference | Nimitz 风格 cyclic noise 湖景 shader。它用无 hash 的 cyclic noise 同时生成地形、体积云和水面扰动，通过 Buffer A 渲染天空/山地，Buffer B 预模糊反射，Image pass 用 GGX 屏幕空间采样合成湖面 Fresnel 反射。 | [doc](../curation/deep-generated/shaders/wl3czN-Day_at_the_Lake.md) |
| 661 | International Shipping / CC0 折纸船水面 heightmap shader | 5 | reference | CC0 折纸船水面 heightmap shader。它用 Buffer A 在 128 帧内渐进生成 Phillips spectrum 波浪高度图，Buffer B 在该 heightmap 上 raycast 水面和折纸船 SDF，并用固定队列做有限反射，Image pass 做加载条、grading 和暗角。 | [doc](../curation/deep-generated/shaders/tlXyzr-International_Shipping.md) |
| 509 | Waterworld / 完整的程序化海岸地形 shader | 5 | reference | 一个完整的程序化海岸地形 shader。它把 heightmap 地形、水面多尺度波、浅深水混合、泡沫粒子和地形阴影组合成可交互水世界。 | [doc](../curation/deep-generated/shaders/lsBSWm-Waterworld.md) |
| 731 | Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的... | 3 | core | 一个适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的 compact 样本。它的重点不是复杂材质，而是用噪声导数控制地形粗糙度，并通过 dh 在同一 raymarch 结果里拆出岩石和海水的着色分支。 | [doc](../curation/deep-generated/shaders/4l23Rh-Elevated_coast.md) |
| 139 | Oceanic / 早期 Shadertoy 程序海洋场景 | 4 | core | 一个早期 Shadertoy 程序海洋场景。它用多组正弦波和 fbm 生成可反射的海面高度场，用多层高度云切片估计云密度和 god rays，再把天空、太阳、云遮挡、水面反射和远雾合成成广阔海景。 | [doc](../curation/deep-generated/shaders/4sXGRM-Oceanic.md) |
| 177 | Misty Lake / 湖面晨雾风景 shader | 4 | core | 一个湖面晨雾风景 shader。它用纹理高度场生成远山，用水平面 Fresnel 反射渲染湖面，再用体积云 march 在山和湖之间叠加雾层，最终形成带反射、远景衰减和暖色晨光的静态风景。 | [doc](../curation/deep-generated/shaders/MsB3WR-Misty_Lake.md) |
| 701 | Sea the Night / 夜色海面摄影感 shader | 4 | core | 一个夜色海面摄影感 shader。它先用多方向波函数 raymarch 出近景海浪，并把距离写入 alpha；再用单独 Image pass 做黄金角景深采样、tone mapping 和 gamma，得到月光下低机位海浪的虚化效果。 | [doc](../curation/deep-generated/shaders/ssG3Wt-Sea_the_Night.md) |
| 467 | Kelp Forest / 程序化水下生态 raymarch 场景 | 5 | reference | 一个程序化水下生态 raymarch 场景。它用重复 cell 随机放置鱼、海带和气泡，并通过 SkipCell 跳过空 cell 降低成本，再用水下背景、caustics、SSS/fresnel 和 fog 塑造海带森林的蓝色体积感。 | [doc](../curation/deep-generated/shaders/llcSz8-Kelp_Forest.md) |
| 56 | Tileable Water Caustic / 极简可平铺水下焦散 shader | 2 | core | 一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。 | [doc](../curation/deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) |
| 907 | Wind Waker Ocean / 程序化水体或海面效果 | 2 | core | Wind Waker Ocean 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 | [doc](../curation/deep-generated/shaders/ltfGD7-Wind_Waker_Ocean.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 1 | Seascape / 完全程序生成的海面 shader | 水体与海面 | 3 | core | 98 | [doc](../curation/deep-generated/shaders/Ms2SD1-Seascape.md) |
| 911 | Where the River Goes (+ PostFX) / 程序水体与波浪效果 | 水体与海面 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md) |
| 898 | Even faster procedural ocean / 追求速度的单 pass 程序海面 | 水体与海面 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/3scfD7-Even_faster_procedural_ocean.md) |
| 895 | Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | 水体与海面 | 4 | reference | 95 | [doc](../curation/deep-generated/shaders/DtBGWW-Rough_Seas_Porthole.md) |
| 623 | Moana Water Shader / 可交互的体积水体 shader | 水体与海面 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/wlsyzH-Moana_Water_Shader.md) |
| 624 | Castaway / 海滩与浅海完整场景 shader | 水体与海面 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/wt3XDj-Castaway.md) |
| 277 | OCEAN ELEMENTAL / MIT 许可的水元素实体 shader | 水体与海面 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/NdS3zK-OCEAN_ELEMENTAL.md) |
| 589 | Malmousque / 多 pass 海岸 raymarch shader | 水体与海面 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/fldSRB-Malmousque.md) |
| 660 | Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader | 水体与海面 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/wl3czN-Day_at_the_Lake.md) |
| 661 | International Shipping / CC0 折纸船水面 heightmap shader | 水体与海面 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/tlXyzr-International_Shipping.md) |
| 509 | Waterworld / 完整的程序化海岸地形 shader | 水体与海面 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/lsBSWm-Waterworld.md) |
| 731 | Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的... | 水体与海面 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/4l23Rh-Elevated_coast.md) |
| 139 | Oceanic / 早期 Shadertoy 程序海洋场景 | 水体与海面 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/4sXGRM-Oceanic.md) |
| 177 | Misty Lake / 湖面晨雾风景 shader | 水体与海面 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/MsB3WR-Misty_Lake.md) |
| 701 | Sea the Night / 夜色海面摄影感 shader | 水体与海面 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ssG3Wt-Sea_the_Night.md) |
| 467 | Kelp Forest / 程序化水下生态 raymarch 场景 | 水体与海面 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/llcSz8-Kelp_Forest.md) |
| 56 | Tileable Water Caustic / 极简可平铺水下焦散 shader | 水体与海面 | 2 | core | 91 | [doc](../curation/deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) |
| 907 | Wind Waker Ocean / 程序化水体或海面效果 | 水体与海面 | 2 | core | 91 | [doc](../curation/deep-generated/shaders/ltfGD7-Wind_Waker_Ocean.md) |
| 27 | Very fast procedural ocean / 追求速度的程序海面 shader | 水体与海面 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) |
| 167 | Rainier mood / 用哈希网格生成雨滴涟漪的折射 shader | 水体与海面 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/ldfyzl-Rainier_mood.md) |
| 754 | Xor - Cool Lake / 短小的水面折射/反射参考 | 水体与海面 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/MlXGWf-Xor_-_Cool_Lake.md) |
| 96 | Where the River Goes / 河流地形与水流渲染器 | 水体与海面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Xl2XRW-Where_the_River_Goes.md) |
| 303 | Outrun The Rain / 雨中 synthwave 驾驶场景 | 水体与海面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/ltccRl-Outrun_The_Rain.md) |
| 413 | Stockholms Ström / 水流高度场 shader | 水体与海面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4dd3Rl-Stockholms_Str_m.md) |
| 489 | Frozen Lake / 平面冰湖 shader | 水体与海面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MsXyzN-Frozen_Lake.md) |
| 649 | La calanque / 峡湾浅海 raymarch shader | 水体与海面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Mst3Wr-La_calanque.md) |
| 337 | Lonely Waters / 轻量程序海洋 shader | 水体与海面 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/NlKGWK-Lonely_Waters.md) |
| 775 | Underwater Sun Rays / 程序化水体或海面效果 | 水体与海面 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/tdlXDM-Underwater_Sun_Rays.md) |
| 858 | Beneath the Sea / 程序化水体或海面效果 | 水体与海面 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4ljXWh-Beneath_the_Sea.md) |
| 594 | Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh... | 水体与海面 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4l2XWh-Cross-Galactic_Ocean.md) |
| 715 | Foamy water / 低成本 2D 水面泡沫纹理 | 水体与海面 | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/llcXW7-Foamy_water.md) |
| 102 | Buoy / 浮标与程序海面的交互渲染器 | 水体与海面 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/XdsGDB-Buoy.md) |
| 849 | A river / 程序化水体或海面效果 | 水体与海面 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/MsSGWK-A_river.md) |
| 850 | Noise animation - Watery / 程序化水体或海面效果 | 水体与海面 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/MssSRS-Noise_animation_-_Watery.md) |
| 905 | Water / 程序化水体或海面效果 | 水体与海面 | 1 | case-study | 83 | [doc](../curation/deep-generated/shaders/4slGRM-Water.md) |
| 747 | crumpledWave / 程序化水体或海面效果 | 水体与海面 | 1 | case-study | 82 | [doc](../curation/deep-generated/shaders/3ttSzr-crumpledWave.md) |
| 986 | Numbers / 程序化水体或海面效果 | 水体与海面 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/4sf3RN-Numbers.md) |
| 987 | Just snow / 程序化水体或海面效果 | 水体与海面 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/ldsGDn-Just_snow.md) |

## 4.2 地形、山谷、沙漠与自然场景

学习大尺度地貌、地平线雾、植被假象、相机路径和构图。

### 要掌握的概念

- terrain height
- erosion look
- fog
- sky
- vegetation impostor
- camera path

### 练习目标

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 773 | grass field with blades / SDF 独立草叶草场 | 5 | reference | 一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的 TAA；Image pass 轻微锐化，得到密集草叶在远景中的稳定画面。 | [doc](../curation/deep-generated/shaders/dd2cWh-grass_field_with_blades.md) |
| 859 | Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra... | 4 | tutorial | 一个用解析导数噪声模拟侵蚀沟壑的 procedural terrain noise 样本。Buffer A 负责生成高度和导数，Image 默认展示灰度 heightmap，也可切换为简单 3D terrain 或着色高度图。 | [doc](../curation/deep-generated/shaders/MtGcWh-Eroded_Terrain_Noise.md) |
| 922 | Terrian / 程序雪山峡谷与水面场景 | 4 | core | Terrian 是一个程序雪山峡谷与水面场景。Buffer A 里完成高度场地形追踪、雪线/岩石/植被材质、水面反射折射、地形阴影和天空雾化，Image pass 只做最终取样和暗角。适合作为“山地高度场”“水面交界”“自然场景材质分层”的中型学习样本。 | [doc](../curation/deep-generated/shaders/Xd3fR7-Terrian.md) |
| 82 | Himalayas / 雪山与实时体积云综合场景 | 5 | capstone | 一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。 | [doc](../curation/deep-generated/shaders/MdGfzh-Himalayas.md) |
| 253 | Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader | 5 | advanced | 一个可鼠标绘制的实时侵蚀山地 shader。用户先用笔刷塑造高度场，缓冲区再通过堆叠沟壑式侵蚀滤镜生成山脊、排水沟、雪线和植被分布，最后用地形 raymarch、海水反射和大气光照渲染成孤岛山脉。 | [doc](../curation/deep-generated/shaders/sf23W1-Mouse-Paint_Eroded_Mountains.md) |
| 276 | Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader | 5 | capstone | 一个多 pass 阿尔卑斯山体与体积云 shader。它用 fBm 高度场渲染山脉，用 Perlin/Worley 噪声和光照积分生成可昼夜变化的厚云层，再通过时间稳定、镜头光晕和 tone mapping 合成夜空或日照山景。 | [doc](../curation/deep-generated/shaders/ttcSD8-Swiss_Alps.md) |
| 687 | Advanced Terrain Erosion Filter / 程序化水体或海面效果 | 5 | reference | Advanced Terrain Erosion Filter 是一个程序化水体或海面效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、Voronoi / cellular。… | [doc](../curation/deep-generated/shaders/wXcfWn-Advanced_Terrain_Erosion_Filter.md) |
| 688 | Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 5 | reference | Sphere FBM Terrain 的核心不是“噪声高度地形”，而是“由随机球体构成的多尺度 SDF 地形”。它展示了 SDF fBm 可以避免传统高度场在悬垂、凹洞、遮挡处的 marching artifact；同时也展示了在高成本 raymarching 中用 ray differentials 和 temporal reprojection 稳定画… | [doc](../curation/deep-generated/shaders/3dGSWR-Sphere_FBM_Terrain.md) |
| 18 | Elevated / 程序化山地飞行场景 | 4 | core | 一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。 | [doc](../curation/deep-generated/shaders/MdX3Rr-Elevated.md) |
| 146 | Canyon / IQ 的程序峡谷地形 shader | 4 | core | 一个 IQ 的程序峡谷地形 shader。它用多张噪声纹理塑造 canyon 高度和岩层 displacement，通过 heightfield raymarch 找到地表，再用法线、软阴影、过滤过的纹理采样、夕阳色和雾化生成雪覆盖的岩石峡谷景观。 | [doc](../curation/deep-generated/shaders/MdBGzG-Canyon.md) |
| 150 | Mountains / 程序山脉/森林海岸地形 shader | 4 | core | 一个程序山脉/森林海岸地形 shader。它用多层噪声高度场生成山体，用 tree line 和树噪声给坡面增加森林覆盖，raymarch 时先粗步进再二分细化地表，最后加入天空、云、雾、阳光和后期色调形成大尺度自然景观。 | [doc](../curation/deep-generated/shaders/4slGD4-Mountains.md) |
| 55 | Volcanic / 外星火山地形 shader | 5 | capstone | 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 | [doc](../curation/deep-generated/shaders/XsX3RB-Volcanic.md) |
| 393 | Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例 | 4 | core | 一个多 pass 地形侵蚀噪声示例。它先在 buffer 中预计算基础噪声和方向性侵蚀高度图，再在 Image pass 里对高度场 raymarch，并用坡度、反射、天空散射和 ACES 色调映射生成完整地貌截块。 | [doc](../curation/deep-generated/shaders/7ljcRW-Terrain_Erosion_Noise.md) |
| 516 | Desert Sand / 程序化沙漠地形 shader | 4 | core | 一个程序化沙漠地形 shader。它用噪声高度场生成大沙丘，用重复渐变线生成近景沙纹，再通过函数式 bump、尘雾和天空混合补足尺度感。 | [doc](../curation/deep-generated/shaders/ld3BzM-Desert_Sand.md) |
| 751 | [SH16B] valley flight / 山谷飞行 raymarch | 4 | core | 一个山谷飞行 raymarch。Buffer A 用纹理高度场和 Voronoi 云生成峡谷/天空，并把距离写入 alpha；Image pass 根据相机运动方向和深度做方向性 motion blur，形成贴地高速飞行的冲击感。 | [doc](../curation/deep-generated/shaders/XldGR7-_SH16B_valley_flight.md) |
| 779 | Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader | 4 | core | Dry Rocky Gorge 是一个单 pass 的峡谷飞行 terrain shader。它用一条二维路径控制相机和峡谷中心线，把平面切成沿路径弯曲的峡谷，再叠加噪声、岩石纹理、bump、AO、软阴影、天空云层和雾。知识库中它适合作为“路径驱动地形飞行”“峡谷 SDF 构造”“三平面纹理地形材质”的学习样本。 | [doc](../curation/deep-generated/shaders/lslfRN-Dry_Rocky_Gorge.md) |
| 272 | Frozen Barrens / 多 pass 科幻冰原 shader | 5 | capstone | 一个多 pass 科幻冰原 shader。它用高度场生成雪地，用重复 SDF 冰板构成外星荒原结构，再结合 PBR 反射折射、体积雾、星空天体和 bloom 后期渲染出寒冷的异星地表。 | [doc](../curation/deep-generated/shaders/XltGRX-Frozen_Barrens.md) |
| 163 | Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader | 4 | core | 一个沿正弦路径挖出的程序沙岩峡谷 shader。它用高度场作为地面，用局部路径坐标生成弯曲隧道，再用 smooth max 把两者融合；追踪采用 log-bisection 来处理复杂表面，并用三平面 bump、AO、软阴影和雾塑造干燥峡谷质感。 | [doc](../curation/deep-generated/shaders/Xs33Df-Desert_Canyon.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 773 | grass field with blades / SDF 独立草叶草场 | 地形、山谷、沙漠与自然场景 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/dd2cWh-grass_field_with_blades.md) |
| 859 | Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra... | 地形、山谷、沙漠与自然场景 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/MtGcWh-Eroded_Terrain_Noise.md) |
| 922 | Terrian / 程序雪山峡谷与水面场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 94 | [doc](../curation/deep-generated/shaders/Xd3fR7-Terrian.md) |
| 82 | Himalayas / 雪山与实时体积云综合场景 | 地形、山谷、沙漠与自然场景 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/MdGfzh-Himalayas.md) |
| 253 | Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader | 地形、山谷、沙漠与自然场景 | 5 | advanced | 94 | [doc](../curation/deep-generated/shaders/sf23W1-Mouse-Paint_Eroded_Mountains.md) |
| 276 | Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader | 地形、山谷、沙漠与自然场景 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/ttcSD8-Swiss_Alps.md) |
| 687 | Advanced Terrain Erosion Filter / 程序化水体或海面效果 | 地形、山谷、沙漠与自然场景 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/wXcfWn-Advanced_Terrain_Erosion_Filter.md) |
| 688 | Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 地形、山谷、沙漠与自然场景 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/3dGSWR-Sphere_FBM_Terrain.md) |
| 18 | Elevated / 程序化山地飞行场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/MdX3Rr-Elevated.md) |
| 146 | Canyon / IQ 的程序峡谷地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/MdBGzG-Canyon.md) |
| 150 | Mountains / 程序山脉/森林海岸地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/4slGD4-Mountains.md) |
| 55 | Volcanic / 外星火山地形 shader | 地形、山谷、沙漠与自然场景 | 5 | capstone | 93 | [doc](../curation/deep-generated/shaders/XsX3RB-Volcanic.md) |
| 393 | Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例 | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/7ljcRW-Terrain_Erosion_Noise.md) |
| 516 | Desert Sand / 程序化沙漠地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ld3BzM-Desert_Sand.md) |
| 751 | [SH16B] valley flight / 山谷飞行 raymarch | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/XldGR7-_SH16B_valley_flight.md) |
| 779 | Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lslfRN-Dry_Rocky_Gorge.md) |
| 272 | Frozen Barrens / 多 pass 科幻冰原 shader | 地形、山谷、沙漠与自然场景 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/XltGRX-Frozen_Barrens.md) |
| 163 | Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Xs33Df-Desert_Canyon.md) |
| 93 | Cloudy Terrain / 体积树林和云层的地形飞行场景 | 地形、山谷、沙漠与自然场景 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/MdlGW7-Cloudy_Terrain.md) |
| 470 | Woods / 程序化森林 SDF 场景 | 地形、山谷、沙漠与自然场景 | 5 | core | 91 | [doc](../curation/deep-generated/shaders/XsfGD4-Woods.md) |
| 571 | RME4 - Crater / 程序化陨石坑地貌 shader | 地形、山谷、沙漠与自然场景 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/MlSBDt-RME4_-_Crater.md) |
| 312 | Neptune Racing / 带声音的外星地形竞速飞行 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XtX3Rr-Neptune_Racing.md) |
| 362 | Rolling hills / 低机位草坡 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/Xsf3zX-Rolling_hills.md) |
| 457 | Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XtyGzc-Desert_Passage.md) |
| 476 | Underground Passageway / 路径同步的地下通道 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XdcfDf-Underground_Passageway.md) |
| 626 | Bridge / 单 pass raymarch 雪地桥梁场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/Mds3z2-Bridge.md) |
| 810 | Terrain Tubes / 程序化自然地形或植被场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4sjXzG-Terrain_Tubes.md) |
| 920 | Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层 | 地形、山谷、沙漠与自然场景 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/Msf3zX-Foggy_Mountains_2.md) |
| 956 | Haunted Forest / 自然景观场景，包含地形、天空或云层 | 地形、山谷、沙漠与自然场景 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/4dl3z7-Haunted_Forest.md) |
| 107 | Frozen wasteland / 寒冷荒原 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/Xls3D2-Frozen_wasteland.md) |
| 913 | desert / 程序化自然地形或植被场景 | 地形、山谷、沙漠与自然场景 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/ltcGDl-desert.md) |
| 727 | The Cave / 以程序几何为核心的三维 shader | 地形、山谷、沙漠与自然场景 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MsX3RH-The_Cave.md) |
| 37 | Sirenian Dawn / 程序化外星黎明地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 88 | [doc](../curation/deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) |

## 4.3 云、雾、烟与体积积分

掌握沿射线累积密度、透射率、散射、步长和体积光照。

### 要掌握的概念

- density field
- ray integration
- transmittance
- single scattering
- jitter
- LOD volume

### 练习目标

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 759 | Fast Atmosphere / 面向实时用途的半物理大气散射 shader | 5 | reference | Fast Atmosphere 是一个面向实时用途的半物理大气散射 shader。它把昂贵的大气积分压缩为 GetAtmosphere 近似函数，再用多 buffer 缓存地形、云层和遮挡，最终得到日落地表、空中透视和太空视角都可用的行星大气效果。知识库中它适合作为“快速大气散射参考实现”和“多 pass 缓存式自然场景 renderer”的重点样本。 | [doc](../curation/deep-generated/shaders/lcfSRl-Fast_Atmosphere.md) |
| 770 | VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | 5 | tutorial | 一个教学价值很高的体积云实现。它先在 Buffer A 生成可插值的 Perlin-Worley 3D 噪声 atlas，用 Buffer C 做云分布图、Buffer B 管相机状态，再在 Image pass 中对云 AABB 做密度积分、太阳方向遮挡、Beer-Lambert 衰减、HG 相位和 blue-noise 抖动。 | [doc](../curation/deep-generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md) |
| 468 | Cloud raymarching / 教学型体积云 marcher | 2 | tutorial | 一个教学型体积云 marcher。它用 FBM 密度函数定义球状云团，沿视线固定步长积分密度和透射率，必要时再沿太阳方向做短距离 light marching，展示云体渲染中 density、absorption、transmittance 和 opacity 的基本关系。 | [doc](../curation/deep-generated/shaders/WslGWl-Cloud_raymarching.md) |
| 47 | VolumetricIntegration / 参与介质体积积分教学 shader | 3 | tutorial | 一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmittance、single scattering、体积阴影和能量更稳定的步内积分。 | [doc](../curation/deep-generated/shaders/XlBSRz-VolumetricIntegration.md) |
| 644 | Atmospheric scattering explained / MIT 许可的大气散射教学 shader | 4 | tutorial | MIT 许可的大气散射教学 shader。它用行星球壳、Rayleigh/Mie 系数、臭氧吸收和双层积分计算视线上的天空颜色，代码注释直接解释 optical depth、phase function、scale height 和 light ray sampling，适合作为天空/大气实现的基础参考。 | [doc](../curation/deep-generated/shaders/wlBXWK-Atmospheric_scattering_explained.md) |
| 807 | Equi-Angular Sampling / 参与介质重要性采样教学 shader | 4 | tutorial | Equi-Angular Sampling 是一个参与介质重要性采样教学 shader。它在同一个雾状球体场景中用红线分出左右两半，左侧按介质散射距离采样，右侧按点光的等角采样，直观展示 equi-angular sampling 在点光附近能降低噪声。知识库中它应作为 volume/path tracing sampling 的算法样本，而不是视觉参考为… | [doc](../curation/deep-generated/shaders/Xdf3zB-Equi-Angular_Sampling.md) |
| 912 | Volumetric cloud / 球形包围体内的体积云 raymarch shader | 4 | tutorial | 一个球形包围体内的体积云 raymarch shader。密度由 sphere SDF + spiral/ridged noise 生成，光照用 HG phase、Beer-Lambert 和 powder effect 组合出柔软云边。 | [doc](../curation/deep-generated/shaders/4ldGRf-Volumetric_cloud.md) |
| 445 | Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader | 5 | reference | 一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 buffer 逐帧收敛。 | [doc](../curation/deep-generated/shaders/tlcSzs-Photoreal_Clouds.md) |
| 662 | Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader | 5 | reference | Hillaire 2020 风格生产天空 LUT shader。它把大气渲染拆成 transmittance LUT、multiple-scattering LUT、sky-view LUT 和最终 tonemap 输出，适合学习 Rayleigh/Mie/ozone 参数化与 LUT 化天空架构；当前本地 viewer 预览为黑屏，需要单独排查。 | [doc](../curation/deep-generated/shaders/slSXRW-Production_Sky_Rendering.md) |
| 689 | Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例 | 5 | capstone | Overcast Cloud 可作为“高成本大气云层镜头”的综合案例。复刻时不要直接照搬 1800 行，而是拆成四层：云高度缓存、云层距离/密度函数、大气散射积分、前景窗口和镜头 flare 合成。 | [doc](../curation/deep-generated/shaders/tl33Rn-Overcast_Cloud.md) |
| 551 | Volume raycasting / 基础体积 raycasting 示例 | 2 | tutorial | 一个基础体积 raycasting 示例。它用球形衰减叠加 fbm 作为密度场，沿视线积分吸收和发光，并用少量光线采样估计太阳方向透射。 | [doc](../curation/deep-generated/shaders/lss3zr-Volume_raycasting.md) |
| 707 | Real time PBR Volumetric Clouds / 实时体积云学习案例 | 4 | tutorial | 一个实时体积云学习案例。它把云层建成地球周围的球壳，在球壳内采 packed 3D noise 得到密度，再分别对视线散射、太阳可见性、体积光和大气散射做低步数积分，通过 Bayer dither 和 tone mapping 获得可实时运行的云海效果。 | [doc](../curation/deep-generated/shaders/MstBWs-Real_time_PBR_Volumetric_Clouds.md) |
| 532 | STARRY NIGHT / 月光星空体积云 shader | 5 | reference | 一个月光星空体积云 shader。它先在 Buffer B 生成 Perlin-Worley 3D 噪声 atlas、云图和月面纹理，再在 Image pass 中用月亮方向做体积云散射、星点和月面合成。 | [doc](../curation/deep-generated/shaders/3dlfWs-STARRY_NIGHT.md) |
| 3 | Clouds / 基于 fbm 密度场的体积云 raymarcher | 3 | core | 一个基于 fbm 密度场的体积云 raymarcher。它通过纹理噪声构造云密度，在有限高度云层中做 alpha 累积，并用沿太阳方向的一次额外采样近似云体受光。视觉上是柔软、写实但非物理的云海，适合学习低成本体积云、LOD 噪声和方向导数光照。 | [doc](../curation/deep-generated/shaders/XslGRr-Clouds.md) |
| 121 | Atmospheric Scattering Sample / 大气散射教学样本 | 4 | tutorial | 一个大气散射教学样本。它把行星和大气建成同心球壳，沿视线积分 Rayleigh/Mie 密度，并沿太阳方向估算光学厚度，从而得到行星边缘的蓝色外晕和红橙色地平线辉光。 | [doc](../curation/deep-generated/shaders/lslXDr-Atmospheric_Scattering_Sample.md) |
| 396 | Atmosphere system test / 真实尺度参数的大气散射测试 | 4 | tutorial | 一个真实尺度参数的大气散射测试。它把地球和大气都建成球体，先求射线穿过大气的区间，再沿视线和太阳方向双重积分 Rayleigh/Mie 密度，得到行星边缘和天空透射色。 | [doc](../curation/deep-generated/shaders/XtBXDz-Atmosphere_system_test.md) |
| 633 | Single Scattering / 均匀介质单次散射教学 shader | 4 | tutorial | Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本累积实现景深和运动模糊。适合学习体积采样和小光源附近的散射降噪思路。 | [doc](../curation/deep-generated/shaders/ltj3zW-Single_Scattering.md) |
| 658 | Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader | 4 | tutorial | 多点光体积 raymarch 教学 shader。它用 SDF 球体和平滑并集定义烟雾体积，用 fbm 扰动密度边界，在 opaque scene 深度前方做 Beer-Lambert 积分，并为每个采样点朝彩色点光二次 marching 估计体积遮挡。 | [doc](../curation/deep-generated/shaders/tsScDG-Volumetric_Raymarching_Sample.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 759 | Fast Atmosphere / 面向实时用途的半物理大气散射 shader | 云、雾、烟与体积积分 | 5 | reference | 98 | [doc](../curation/deep-generated/shaders/lcfSRl-Fast_Atmosphere.md) |
| 770 | VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | 云、雾、烟与体积积分 | 5 | tutorial | 97 | [doc](../curation/deep-generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md) |
| 468 | Cloud raymarching / 教学型体积云 marcher | 云、雾、烟与体积积分 | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/WslGWl-Cloud_raymarching.md) |
| 47 | VolumetricIntegration / 参与介质体积积分教学 shader | 云、雾、烟与体积积分 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/XlBSRz-VolumetricIntegration.md) |
| 644 | Atmospheric scattering explained / MIT 许可的大气散射教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/wlBXWK-Atmospheric_scattering_explained.md) |
| 807 | Equi-Angular Sampling / 参与介质重要性采样教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/Xdf3zB-Equi-Angular_Sampling.md) |
| 912 | Volumetric cloud / 球形包围体内的体积云 raymarch shader | 云、雾、烟与体积积分 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4ldGRf-Volumetric_cloud.md) |
| 445 | Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader | 云、雾、烟与体积积分 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/tlcSzs-Photoreal_Clouds.md) |
| 662 | Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader | 云、雾、烟与体积积分 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/slSXRW-Production_Sky_Rendering.md) |
| 689 | Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例 | 云、雾、烟与体积积分 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/tl33Rn-Overcast_Cloud.md) |
| 551 | Volume raycasting / 基础体积 raycasting 示例 | 云、雾、烟与体积积分 | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/lss3zr-Volume_raycasting.md) |
| 707 | Real time PBR Volumetric Clouds / 实时体积云学习案例 | 云、雾、烟与体积积分 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/MstBWs-Real_time_PBR_Volumetric_Clouds.md) |
| 532 | STARRY NIGHT / 月光星空体积云 shader | 云、雾、烟与体积积分 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/3dlfWs-STARRY_NIGHT.md) |
| 3 | Clouds / 基于 fbm 密度场的体积云 raymarcher | 云、雾、烟与体积积分 | 3 | core | 94 | [doc](../curation/deep-generated/shaders/XslGRr-Clouds.md) |
| 121 | Atmospheric Scattering Sample / 大气散射教学样本 | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/lslXDr-Atmospheric_Scattering_Sample.md) |
| 396 | Atmosphere system test / 真实尺度参数的大气散射测试 | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XtBXDz-Atmosphere_system_test.md) |
| 633 | Single Scattering / 均匀介质单次散射教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/ltj3zW-Single_Scattering.md) |
| 658 | Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/tsScDG-Volumetric_Raymarching_Sample.md) |
| 812 | Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区 | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/Xttcz2-Volumetric_Overcast_Clouds.md) |
| 495 | Above the clouds / 经典体积云海 shader | 云、雾、烟与体积积分 | 3 | core | 93 | [doc](../curation/deep-generated/shaders/ll2SWd-Above_the_clouds.md) |
| 315 | Structured Vol Sampling / 体积云采样算法演示 | 云、雾、烟与体积积分 | 4 | reference | 93 | [doc](../curation/deep-generated/shaders/Mt3GWs-Structured_Vol_Sampling.md) |
| 583 | Horizon Clouds / 地平线体积云 raymarch shader | 云、雾、烟与体积积分 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XtBXDw-Horizon_Clouds.md) |
| 268 | doski canady / 球形大气散射和反射云海 shader | 云、雾、烟与体积积分 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ldS3Wm-doski_canady.md) |
| 354 | Weather / 快速海上天气 shader | 云、雾、烟与体积积分 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/4dsXWn-Weather.md) |
| 130 | STELLAR CLOUDS / 多 buffer 体积星云渲染器 | 云、雾、烟与体积积分 | 5 | advanced | 92 | [doc](../curation/deep-generated/shaders/DtdSz7-STELLAR_CLOUDS.md) |
| 796 | hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader | 云、雾、烟与体积积分 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/MlB3Wt-hypertexture_-_trabeculum_2.md) |
| 4 | Protean clouds / 完全程序化的三维体积云/星云 shader | 云、雾、烟与体积积分 | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/3l23Rh-Protean_clouds.md) |
| 219 | Storm / 基于体积 raymarch 的风暴云 shader | 云、雾、烟与体积积分 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Xd23zh-Storm.md) |
| 243 | attic / 阁楼体积光场景 shader | 云、雾、烟与体积积分 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Mdl3Rr-attic.md) |
| 275 | The sun, the sky and the clouds / 天空现象混合实验 shader | 云、雾、烟与体积积分 | 4 | reference | 91 | [doc](../curation/deep-generated/shaders/tdSXzD-The_sun_the_sky_and_the_clouds.md) |
| 612 | Postcard / 动态云层明信片风景 | 云、雾、烟与体积积分 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XdBSWd-Postcard.md) |
| 245 | textured ellipsoids / 当前截图是渐变天空中的一团柔软灰白椭球云状物 | 云、雾、烟与体积积分 | 3 | tutorial | 90 | [doc](../curation/deep-generated/shaders/XsfXW8-textured_ellipsoids.md) |
| 651 | smoke columns / 体积烟柱 raymarch shader | 云、雾、烟与体积积分 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/MdjGWc-smoke_columns.md) |
| 735 | Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本 | 云、雾、烟与体积积分 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XlSSzV-Another_Cloudy_Tunnel_2.md) |
| 889 | Sky001 / 分形结构或迭代形体效果 | 云、雾、烟与体积积分 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XsVGz3-Sky001_.md) |
| 42 | Cloud Ten / 低空穿越云海的体积云 shader | 云、雾、烟与体积积分 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XtS3DD-Cloud_Ten.md) |
| 317 | Cloudy Shapes / 程序化体积云形态实验 | 云、雾、烟与体积积分 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/WdXGRj-Cloudy_Shapes.md) |
| 338 | Cheap Cloud Flythrough / 低成本云层穿飞 shader | 云、雾、烟与体积积分 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/Xsc3R4-Cheap_Cloud_Flythrough.md) |
| 887 | Fur Distance Field / 以程序几何为核心的三维 shader | 云、雾、烟与体积积分 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XsfSR8-Fur_Distance_Field.md) |
| 112 | Magnetismic / 扭曲磁场感的体积云 shader | 云、雾、烟与体积积分 | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/XlB3zV-Magnetismic.md) |
| 164 | jetstream / 圆柱壳体积云隧道 shader | 云、雾、烟与体积积分 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/XlsGRs-jetstream.md) |
| 943 | smoke rings / 2D 程序烟环 | 云、雾、烟与体积积分 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4dVXDt-smoke_rings.md) |
| 284 | [SH17A] Tiny Clouds / 极短体积云 shader | 云、雾、烟与体积积分 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/lsBfDz-_SH17A_Tiny_Clouds.md) |
| 409 | Cloudy spikeball / 云状 spikeball 体积 shader | 云、雾、烟与体积积分 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MljXDw-Cloudy_spikeball.md) |
| 74 | Xyptonjtroz / 外星尘雾地表场景 | 云、雾、烟与体积积分 | 4 | case-study | 87 | [doc](../curation/deep-generated/shaders/4ts3z2-Xyptonjtroz.md) |
| 386 | Chill Smoke Orb / 短小的单 pass 体积烟雾球 | 云、雾、烟与体积积分 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/tflBDM-Chill_Smoke_Orb.md) |
| 87 | Volumetric lighting / 体积数据光照实验 | 云、雾、烟与体积积分 | 5 | advanced | 86 | [doc](../curation/deep-generated/shaders/tdjBR1-Volumetric_lighting.md) |
| 62 | Ether / 极简体积距离场练习 | 云、雾、烟与体积积分 | 3 | case-study | 84 | [doc](../curation/deep-generated/shaders/MsjSW3-Ether.md) |
| 1000 | Nox / 单 pass 短代码月夜云雾 shader | 云、雾、烟与体积积分 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/WfKGRD-Nox.md) |

## 4.4 火焰、极光、闪电、等离子与能量线

学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。

### 要掌握的概念

- emissive volume
- blackbody palette
- curve distance
- aurora curtain
- plasma
- lightning

### 练习目标

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 97 | Fires / 二维程序火焰对照实验 | 2 | tutorial | 一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。 | [doc](../curation/deep-generated/shaders/XsXSWS-Fires.md) |
| 181 | Campfire at night / 高完成度的夜间篝火 shader | 5 | capstone | 一个高完成度的夜间篝火 shader。它用 SDF 生成木柴、火坑石块和煤炭，用重复空间与噪声扰动塑造火焰体积，再在 raymarch 中同时积分实体表面和发光介质，配合 TAA、bloom 和区域光形成真实的夜间火光。 | [doc](../curation/deep-generated/shaders/Wtc3W2-Campfire_at_night.md) |
| 538 | LIGHTNING / 雷暴体积云 shader | 5 | reference | 一个雷暴体积云 shader。它用噪声扭曲的 capped cylinder 表示闪电主干，用 glow raymarch 累积电光，再在 anvil cloud 体积 raymarch 中加入雷击出口点和内部闪光照明。 | [doc](../curation/deep-generated/shaders/WscyWB-LIGHTNING.md) |
| 420 | Fire!Fire! / 三 buffer 假流体火焰 shader | 4 | advanced | 一个三 buffer 假流体火焰 shader。它不解 Navier-Stokes，而是用噪声、mask、邻域平均、回采样 advection 和力场旋转制造火焰运动；最终以 force magnitude 和 glow mask 生成火焰颜色。 | [doc](../curation/deep-generated/shaders/sdGBzt-Fire_Fire_.md) |
| 904 | Re-entry / 单 pass 的重返大气体积火球 | 4 | core | 一个单 pass 的重返大气体积火球。它把可 raymarch 的燃烧核心、主尾焰体积、粒子体积和星空背景叠在同一条射线路径上，适合学习“几何命中距离如何限制体积合成”的写法。 | [doc](../curation/deep-generated/shaders/4dGyRh-Re-entry.md) |
| 176 | Sun surface / 太阳表面体积 raymarch shader | 4 | core | 一个太阳表面体积 raymarch shader。它用噪声高度场和周期 torus 结构构造喷发起伏，再在射线接近表面时按密度累积颜色，最后用火焰/黑体色板把密度映射为高亮等离子体。 | [doc](../curation/deep-generated/shaders/XlSSzK-Sun_surface.md) |
| 271 | Flames / 空间反演和体积噪声结合的火焰 shader | 4 | core | 一个空间反演和体积噪声结合的火焰 shader。它把采样空间反演、扭转并用多层上升噪声扰动，再通过固定步长体积积分累积暖白、橙色和暗紫的火焰云纹。 | [doc](../curation/deep-generated/shaders/MsXGRf-Flames.md) |
| 331 | Lightsaber Duel / 程序动画光剑对决 shader | 5 | capstone | 一个程序动画光剑对决 shader。它用 SDF 组合出两个卡通角色和光剑，通过手写姿态序列与简化 IK 驱动攻击/格挡循环，再用体积雾积分和光剑距离场生成红绿发光、接触闪光和夜景散射。 | [doc](../curation/deep-generated/shaders/lsVXRh-Lightsaber_Duel.md) |
| 632 | Electro / 横向电弧 glow shader | 2 | tutorial | Electro 是一个横向电弧 glow shader。它用 3D simplex fBM 生成随时间变化的线条扰动，把像素到噪声中心线的距离转成 glow falloff，再用高次颜色压缩得到紫色电流高光。适合学习闪电、电流、能量束和 UI 能量线的低成本做法。 | [doc](../curation/deep-generated/shaders/4scGWj-Electro.md) |
| 24 | Auroras / 全程序极光 shader | 3 | core | 一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。 | [doc](../curation/deep-generated/shaders/XtGGRt-Auroras.md) |
| 450 | Flaring / 用 ridged/domain-warped FBM 生成程序... | 3 | core | 一个用 ridged/domain-warped FBM 生成程序化 flare 的 2D shader。它把径向距离和方向投影组合成噪声坐标，通过高 gamma smoothstep 抽出射线结构，再用反相和中心 spot 混合形成明亮能量团。 | [doc](../curation/deep-generated/shaders/lsSGzy-Flaring.md) |
| 579 | AI not included / CC0 的霓虹心形 shader | 3 | core | 一个 CC0 的霓虹心形 shader。它把 2D heart SDF 转为高度场做伪 3D 法线照明，并用沿 SDF 边缘的 fbm 倒数场生成彩色闪电，最后用 ACES 近似压高光。 | [doc](../curation/deep-generated/shaders/ctd3Rl-AI_not_included.md) |
| 864 | pyroclastic explosion / 以程序几何为核心的三维 shader | 3 | core | pyroclastic explosion 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它基本依靠 G… | [doc](../curation/deep-generated/shaders/XdfGz8-pyroclastic_explosion.md) |
| 882 | Promethean / 火焰、能量或发光体效果 | 3 | core | Promethean 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 texture 等外部输入资源。在知识… | [doc](../curation/deep-generated/shaders/4tB3zV-Promethean.md) |
| 266 | Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader | 3 | core | 一个用多层 3D Voronoi 噪声生成的燃烧烟云 shader。它把不同频率和时间偏移的 Voronoi 层叠成细胞状湍流，再用近似黑体温度的火焰调色板映射出橙黄火芯、暗红烟团和灰紫外缘。 | [doc](../curation/deep-generated/shaders/4tlSzl-Combustible_Voronoi.md) |
| 437 | Sparks from fire / 纯 2D 火星素材生成 shader | 3 | core | 一个纯 2D 火星素材生成 shader。它用多层 Voronoi cell 粒子模拟上升火星，用分层噪声生成烟雾和遮挡，再通过暖色 bloom 与 vignette 得到接近视频素材的火堆火星画面。 | [doc](../curation/deep-generated/shaders/wl2Gzc-Sparks_from_fire.md) |
| 330 | Ball Of Fire / 紧凑的程序火球/日冕 shader | 2 | core | 一个紧凑的程序火球/日冕 shader。它把屏幕坐标转换成角度和半径，用多 octave 值噪声扰动径向亮度，再通过不同幂次映射到 RGB，形成黑底上的高亮橙红火球。 | [doc](../curation/deep-generated/shaders/lsf3RH-Ball_Of_Fire.md) |
| 517 | Plasma Waves / 纯 2D 的发光曲线壁纸 shader | 2 | core | 一个纯 2D 的发光曲线壁纸 shader。它用余弦叠加当平滑随机源，驱动多条不同宽度的曲线、空间扭曲和移动亮点，得到流动的 plasma wave 效果。 | [doc](../curation/deep-generated/shaders/ltXczj-Plasma_Waves.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 97 | Fires / 二维程序火焰对照实验 | 火焰、极光、闪电、等离子与能量线 | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XsXSWS-Fires.md) |
| 181 | Campfire at night / 高完成度的夜间篝火 shader | 火焰、极光、闪电、等离子与能量线 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/Wtc3W2-Campfire_at_night.md) |
| 538 | LIGHTNING / 雷暴体积云 shader | 火焰、极光、闪电、等离子与能量线 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/WscyWB-LIGHTNING.md) |
| 420 | Fire!Fire! / 三 buffer 假流体火焰 shader | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 92 | [doc](../curation/deep-generated/shaders/sdGBzt-Fire_Fire_.md) |
| 904 | Re-entry / 单 pass 的重返大气体积火球 | 火焰、极光、闪电、等离子与能量线 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/4dGyRh-Re-entry.md) |
| 176 | Sun surface / 太阳表面体积 raymarch shader | 火焰、极光、闪电、等离子与能量线 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XlSSzK-Sun_surface.md) |
| 271 | Flames / 空间反演和体积噪声结合的火焰 shader | 火焰、极光、闪电、等离子与能量线 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MsXGRf-Flames.md) |
| 331 | Lightsaber Duel / 程序动画光剑对决 shader | 火焰、极光、闪电、等离子与能量线 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/lsVXRh-Lightsaber_Duel.md) |
| 632 | Electro / 横向电弧 glow shader | 火焰、极光、闪电、等离子与能量线 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/4scGWj-Electro.md) |
| 24 | Auroras / 全程序极光 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XtGGRt-Auroras.md) |
| 450 | Flaring / 用 ridged/domain-warped FBM 生成程序... | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/lsSGzy-Flaring.md) |
| 579 | AI not included / CC0 的霓虹心形 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ctd3Rl-AI_not_included.md) |
| 864 | pyroclastic explosion / 以程序几何为核心的三维 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XdfGz8-pyroclastic_explosion.md) |
| 882 | Promethean / 火焰、能量或发光体效果 | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4tB3zV-Promethean.md) |
| 266 | Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/4tlSzl-Combustible_Voronoi.md) |
| 437 | Sparks from fire / 纯 2D 火星素材生成 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/wl2Gzc-Sparks_from_fire.md) |
| 330 | Ball Of Fire / 紧凑的程序火球/日冕 shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/lsf3RH-Ball_Of_Fire.md) |
| 517 | Plasma Waves / 纯 2D 的发光曲线壁纸 shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/ltXczj-Plasma_Waves.md) |
| 768 | Flame in the wind / 火焰、能量或发光体效果 | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/4tXXRn-Flame_in_the_wind.md) |
| 288 | 3D Fire [340] / 340 字符级 3D 火焰 raymarch | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/3XXSWS-3D_Fire_340_.md) |
| 361 | electron / 球体内的电子云/等离子体体积效果 | 火焰、极光、闪电、等离子与能量线 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MslGRn-electron.md) |
| 601 | Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/7cjGRR-Blue_Red_Shiny_2.md) |
| 798 | Disco Sun Vortex / 暖色抽象太阳涡旋 | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/7cfGzn-Disco_Sun_Vortex.md) |
| 46 | Volumetric explosion / 球形体积爆炸 shader | 火焰、极光、闪电、等离子与能量线 | 4 | core | 88 | [doc](../curation/deep-generated/shaders/lsySzd-Volumetric_explosion.md) |
| 57 | Hell / 体积地狱/火焰云 shader | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/MdfGRX-Hell.md) |
| 299 | Chain Spell / 魔法链环 raymarch 草图 | 火焰、极光、闪电、等离子与能量线 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/Ms2BRz-Chain_Spell.md) |
| 14 | Flame / 简洁的距离场火焰 shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 87 | [doc](../curation/deep-generated/shaders/MdX3zr-Flame.md) |
| 719 | Electric Eel Universe / 火焰、能量或发光体效果 | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 87 | [doc](../curation/deep-generated/shaders/cdV3DW-Electric_Eel_Universe.md) |
| 69 | Sparks drifting / 无粒子数组的火星漂浮效果 | 火焰、极光、闪电、等离子与能量线 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/MlKSWm-Sparks_drifting.md) |
| 136 | Hot Shower / 短小的热流冲刷行星 shader | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/4lf3Rj-Hot_Shower.md) |
| 231 | Alien Core / 小而有效的异形核心 raymarch shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/4tcXRr-Alien_Core.md) |
| 503 | Rainbow Laser Beam / 屏幕空间彩虹激光特效 | 火焰、极光、闪电、等离子与能量线 | 1 | case-study | 86 | [doc](../curation/deep-generated/shaders/XtBXW3-Rainbow_Laser_Beam.md) |
| 384 | 301's Fire Shader - Remix 3 / 短小的 plasma-fire remix shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 86 | [doc](../curation/deep-generated/shaders/4ttGWM-301_s_Fire_Shader_-_Remix_3.md) |
| 433 | Topologica / CC0 的低频噪声密度场可视化 | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/4djXzz-Topologica.md) |
| 876 | Bim Boom Bam / Bim Boom Bam 相关的程序视觉效果 | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/lcKGRc-Bim_Boom_Bam.md) |
| 394 | Torus_Thingy_8 / raymarched 发光 torus/knot 小品 | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 86 | [doc](../curation/deep-generated/shaders/lt2fDz-Torus_Thingy_8.md) |
| 90 | Demo - Volumetric Lines / 音乐同步的体积线 demo | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/4slGz4-Demo_-_Volumetric_Lines.md) |
| 21 | Plasma Globe / 程序化等离子球 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 85 | [doc](../curation/deep-generated/shaders/XsjXRm-Plasma_Globe.md) |

## 4.5 星空、星云、行星与宇宙尺度

学习星点、分形星云、球面行星、大气边缘和空间构图。

### 要掌握的概念

- star hash
- nebula density
- planet sphere
- atmospheric rim
- gravity visual
- space composition

### 练习目标

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 240 | Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器 | 5 | capstone | 一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、Doppler/引力红移、光子环增强、星空背景和 HDR bloom，生成接近物理解释的旋转带电黑洞画面。 | [doc](../curation/deep-generated/shaders/wXdfzj-Kerr_Newman_Black_Hole.md) |
| 814 | Orbital Flights / 太空、星云或天体视觉效果 | 5 | reference | Orbital Flights 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 k… | [doc](../curation/deep-generated/shaders/4lVGRy-Orbital_Flights.md) |
| 916 | Night's Backbone / 纯程序化银河生成样本 | 3 | core | 一个纯程序化银河生成样本。它把 Kaliset 折叠分形当作星点密度源，再用 fbm 和屏幕空间带状遮罩做星云尘埃，适合学习“分形细节 + 大尺度云带”的组合方式。 | [doc](../curation/deep-generated/shaders/fdyfDm-Night_s_Backbone.md) |
| 749 | Protoplanet / 程序 crater 行星 | 4 | core | 一个程序 crater 行星。Buffer A 预计算球面高度贴图，把多尺度撞击坑和 FBM 存成可复用 height map；Image pass 对球体求交、读取高度扰动法线，再用光照和早期热色项渲染原行星。 | [doc](../curation/deep-generated/shaders/XsGBDt-Protoplanet.md) |
| 158 | Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader | 4 | core | 一个球面地形与体积云结合的 tiny planet shader。它把星球看成带高度噪声的球体，把云看成包裹星球的体积壳层，用 Beer-Lambert 体积积分累积云的遮挡与亮度，再把地形、水面、云影和背景合成为可旋转的小行星画面。 | [doc](../curation/deep-generated/shaders/ldyXRw-Tiny_Planet_Clouds.md) |
| 685 | No Man's Starfield / 程序化星图飞行 shader | 4 | core | No Man's Starfield 是一个程序化星图飞行 shader。它先生成可平铺噪声纹理，再沿视线遍历 3D chunk grid，用噪声和 hash 决定每个 chunk 是否含星星或黑洞，并以解析方式绘制星核、辉光、黑洞扭曲和星云背景。知识库中适合作为“体素格遍历式星场”“No Man's Sky 风格银河地图”“procedural nebu… | [doc](../curation/deep-generated/shaders/MtcGDf-No_Man_s_Starfield.md) |
| 821 | Kepler 256o / 解析球体行星渲染样本 | 4 | core | 一个解析球体行星渲染样本。它适合学习行星纹理合成、双恒星光照、背景星空、简单大气边缘和水面反射的组合方式。 | [doc](../curation/deep-generated/shaders/XsjGRd-Kepler_256o.md) |
| 100 | Interstellar / 高效的星场穿越效果 | 2 | core | 一个高效的星场穿越效果。它把空间压成二维网格，每个网格单元用噪声决定一颗星在 z 方向的位置，再沿视线步进这些格子，让星点随时间向镜头滚动，形成类似穿越星际隧道的速度感。 | [doc](../curation/deep-generated/shaders/Xdl3D2-Interstellar.md) |
| 494 | Gas Giant! / 解析球体加程序化大气条带的 gas giant shader | 3 | core | 一个解析球体加程序化大气条带的 gas giant shader。它不用 raymarch 场景，只用球面求交、流场扰动纹理、星空背景和 lens flare 组合出太空行星镜头。 | [doc](../curation/deep-generated/shaders/llj3zV-Gas_Giant_.md) |
| 555 | Awesome star / 程序化恒星 shader | 3 | core | 一个程序化恒星 shader。它用动画 4D 噪声塑造发光球壳，用角向噪声生成日冕射线，再把巨大背景球上的噪声当成星云空间，形成明亮核心、火焰表面和辐射光环。 | [doc](../curation/deep-generated/shaders/4lfSzS-Awesome_star.md) |
| 86 | Tiny Planet: Earth / 小型地球隐式表面渲染器 | 4 | core | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 | [doc](../curation/deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) |
| 199 | Dusty nebula 4 / 体积星云 shader | 4 | core | 一个体积星云 shader。它用多层 spiral noise 和 ridged noise 生成尘埃丝状密度场，在球形体积内沿射线积分发光和吸收，并用橙红色调、中心高亮、黑色裂隙和星空背景模拟天文照片里的 dusty nebula。 | [doc](../curation/deep-generated/shaders/MsVXWW-Dusty_nebula_4.md) |
| 289 | Star Nursery / 基于 IQ Clouds 的星云育星区 shader | 4 | core | 一个基于 IQ Clouds 的星云育星区 shader。它用 3D fBm 噪声构造红紫体积云，在 raymarch 中累积密度与颜色，再叠加背景星点和太阳方向高光，形成 Hubble 风格的发光星云。 | [doc](../curation/deep-generated/shaders/XsfGzH-Star_Nursery.md) |
| 365 | Jupiter and Io / billboard 行星渲染示例 | 4 | core | 一个 billboard 行星渲染示例。它先在 buffer 中用低分辨率调色表、噪声 mask 和 curl-like 速度场生成会流动的 Jupiter 云带，再把该纹理投影到屏幕圆盘恢复的球面上，同时渲染 Io、星空、星云和大气辉光。 | [doc](../curation/deep-generated/shaders/XXjSRc-Jupiter_and_Io.md) |
| 371 | [NV15] Impact / 包含自生成音频的行星撞击短片 | 4 | capstone | 一个包含自生成音频的行星撞击短片。视觉上用 SDF 行星、小行星轨道、体积 corona、星云噪声和手写像素标题表现从宁静到撞击的过程；声音 pass 用合成 chime、bass、和弦与噪声爆炸同步构成完整的音画循环。 | [doc](../curation/deep-generated/shaders/ltj3zR-_NV15_Impact.md) |
| 527 | Cartoon Galaxy / 可调参数的体积卡通星系 | 4 | core | 一个可调参数的体积卡通星系。它用 slider buffer 存交互参数，用螺旋臂距离场和噪声 dust 做体积 raymarch，生成可旋转、可调厚度和模糊风格的星系盘。 | [doc](../curation/deep-generated/shaders/4lGGRG-Cartoon_Galaxy.md) |
| 544 | Black hole with accretion disk / 近似黑洞透镜 shader | 4 | core | 一个近似黑洞透镜 shader。它在循环中持续把射线朝黑洞中心弯曲，遇到盘面时分层采样噪声吸积盘，并把逃逸射线与星云背景混合。 | [doc](../curation/deep-generated/shaders/tsBXW3-Black_hole_with_accretion_disk.md) |
| 697 | Type 2 Supernova / 太空、星云或天体视觉效果 | 4 | core | Type 2 Supernova 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 keybo… | [doc](../curation/deep-generated/shaders/lsyXDK-Type_2_Supernova.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 240 | Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器 | 星空、星云、行星与宇宙尺度 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/wXdfzj-Kerr_Newman_Black_Hole.md) |
| 814 | Orbital Flights / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/4lVGRy-Orbital_Flights.md) |
| 916 | Night's Backbone / 纯程序化银河生成样本 | 星空、星云、行星与宇宙尺度 | 3 | core | 93 | [doc](../curation/deep-generated/shaders/fdyfDm-Night_s_Backbone.md) |
| 749 | Protoplanet / 程序 crater 行星 | 星空、星云、行星与宇宙尺度 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/XsGBDt-Protoplanet.md) |
| 158 | Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader | 星空、星云、行星与宇宙尺度 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ldyXRw-Tiny_Planet_Clouds.md) |
| 685 | No Man's Starfield / 程序化星图飞行 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/MtcGDf-No_Man_s_Starfield.md) |
| 821 | Kepler 256o / 解析球体行星渲染样本 | 星空、星云、行星与宇宙尺度 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/XsjGRd-Kepler_256o.md) |
| 100 | Interstellar / 高效的星场穿越效果 | 星空、星云、行星与宇宙尺度 | 2 | core | 91 | [doc](../curation/deep-generated/shaders/Xdl3D2-Interstellar.md) |
| 494 | Gas Giant! / 解析球体加程序化大气条带的 gas giant shader | 星空、星云、行星与宇宙尺度 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/llj3zV-Gas_Giant_.md) |
| 555 | Awesome star / 程序化恒星 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/4lfSzS-Awesome_star.md) |
| 86 | Tiny Planet: Earth / 小型地球隐式表面渲染器 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) |
| 199 | Dusty nebula 4 / 体积星云 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MsVXWW-Dusty_nebula_4.md) |
| 289 | Star Nursery / 基于 IQ Clouds 的星云育星区 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XsfGzH-Star_Nursery.md) |
| 365 | Jupiter and Io / billboard 行星渲染示例 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XXjSRc-Jupiter_and_Io.md) |
| 371 | [NV15] Impact / 包含自生成音频的行星撞击短片 | 星空、星云、行星与宇宙尺度 | 4 | capstone | 91 | [doc](../curation/deep-generated/shaders/ltj3zR-_NV15_Impact.md) |
| 527 | Cartoon Galaxy / 可调参数的体积卡通星系 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4lGGRG-Cartoon_Galaxy.md) |
| 544 | Black hole with accretion disk / 近似黑洞透镜 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/tsBXW3-Black_hole_with_accretion_disk.md) |
| 697 | Type 2 Supernova / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lsyXDK-Type_2_Supernova.md) |
| 831 | Space Orb / 2D 风格化行星 renderer | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4fsXDj-Space_Orb.md) |
| 931 | Aurora Explorer [re] / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4dtSzX-Aurora_Explorer_re_.md) |
| 59 | Gargantua With HDR Bloom / 四 pass 的 Gargantua 黑洞复刻 shader | 星空、星云、行星与宇宙尺度 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) |
| 7 | Star Nest / 体积化的 kaliset 分形星云 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XlfGRj-Star_Nest.md) |
| 373 | Stars and galaxy / CC0 的程序星空与银河背景 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/stBcW1-Stars_and_galaxy.md) |
| 234 | Pegasus Galaxy / 4k intro 风格的银河生成 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/lty3Rt-Pegasus_Galaxy.md) |
| 346 | Sunrise on saturn / CC0 的环状行星日出 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/DldXDX-Sunrise_on_saturn.md) |
| 443 | Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer | 星空、星云、行星与宇宙尺度 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MdtGRl-Protoplanetary_disk.md) |
| 472 | Nebula Explained / 极短的反馈式体积星云 shader | 星空、星云、行星与宇宙尺度 | 3 | case-study | 89 | [doc](../curation/deep-generated/shaders/DlySDD-Nebula_Explained.md) |
| 113 | Supernova remnant / 超新星残骸体积云渲染器 | 星空、星云、行星与宇宙尺度 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/MdKXzc-Supernova_remnant.md) |
| 81 | galaxy3 / 二维程序化旋涡星系 | 星空、星云、行星与宇宙尺度 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/Xsl3zX-galaxy3.md) |
| 160 | Galaxy of Universes / 极简的分形星系 shader | 星空、星云、行星与宇宙尺度 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/MdXSzS-Galaxy_of_Universes.md) |
| 572 | Dying Universe / 解析星点和反射地面的宇宙粒子 shader | 星空、星云、行星与宇宙尺度 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/MllSDX-Dying_Universe.md) |
| 31 | [NV15] Space Curvature / 空间弯曲主题的科幻 shader | 星空、星云、行星与宇宙尺度 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) |
| 935 | in space / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 2 | core | 87 | [doc](../curation/deep-generated/shaders/sldGDf-in_space.md) |
| 61 | Main Sequence Star / 音乐响应的程序化恒星 | 星空、星云、行星与宇宙尺度 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/4dXGR4-Main_Sequence_Star.md) |
| 733 | Warp Speed 2 / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/4tjSDt-Warp_Speed_2.md) |
| 929 | BlackHole / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/XdjXDy-BlackHole.md) |
| 853 | Starship_reentry / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 2 | case-study | 85 | [doc](../curation/deep-generated/shaders/XX3fDH-Starship_reentry.md) |
| 38 | Simplicity Galaxy / 音乐响应的分形星云 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 84 | [doc](../curation/deep-generated/shaders/MslGWN-Simplicity_Galaxy.md) |
| 991 | Fur Space 3 / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/4ddSDS-Fur_Space_3.md) |

# 5. 状态系统：多 Pass、反馈、模拟、音频与交互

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
| 421 | Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad... | 5 | reference | 一个把 Radiance Cascades 论文思路塞进 Shadertoy 的交互式 2D GI demo。它用 buffer 存储用户绘制的 SDF/发光信息，用 cubemap 当作 cascade 数据纹理，在多个 cascade 层之间传播方向辐射，最后把 cascade 0 的 fluence 插值显示为全局光照。 | [doc](../curation/deep-generated/shaders/mtlBzX-Radiance_Cascades.md) |
| 423 | Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 5 | reference | 一个 Shadertoy 版 32^3 Light Propagation Volume。它先把 SDF 场景体素化为遮蔽和反照率，再逐帧在体素邻居之间传播球谐表示的光通量，最终 raymarch 场景时从 LPV 中采样间接光。 | [doc](../curation/deep-generated/shaders/XdtSRn-Light_Propagation_Volume.md) |
| 942 | Reservoir sampling / 以程序几何为核心的三维 shader | 5 | reference | Reservoir sampling 是一个以程序几何为核心的三维 shader。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 SDF / distance field、procedural noise / fbm、lighting / material shading、temporal feedback /… | [doc](../curation/deep-generated/shaders/stVfWc-Reservoir_sampling.md) |
| 683 | Jump Flooding / 多 buffer 的 2D 距离场生成演示 | 4 | tutorial | Jump Flooding 是一个多 buffer 的 2D 距离场生成演示。它把输入像素图中的轮廓点初始化为种子坐标，再通过 12 轮 3x3 大步长传播快速得到每个像素的最近种子点，最终可视化为方向场或彩虹距离场。适合学习 JFA、图像 SDF 预计算和 shader feedback buffer 的算法结构。 | [doc](../curation/deep-generated/shaders/4syGWK-Jump_Flooding.md) |
| 404 | LEGO Denoising / 大型 LEGO 场景 denoising pipeline | 5 | capstone | 一个大型 LEGO 场景 denoising pipeline。它用 SDF volume 表达积木几何，主 buffer 生成 noisy path tracing/GI/反射/阴影数据，再通过 SVGF 和专门的反射、软阴影滤波 pass 逐步清理，最终做 ACES 输出；当前本地预览未成功呈现画面。 | [doc](../curation/deep-generated/shaders/msG3zG-LEGO_Denoising.md) |
| 518 | Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器 | 5 | reference | 一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。 | [doc](../curation/deep-generated/shaders/MdV3Wz-Fractal_Explorer_Multi-res.md) |
| 692 | Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r... | 5 | reference | Desert Passage II 是一个把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 raymarch demo。它对 AI 检索的价值不只是沙漠视觉，而是展示 Shadertoy 多 pass 中如何用 cubemap face 模拟体素/函数缓存，用额外显存换 Image pass 运行速度。 | [doc](../curation/deep-generated/shaders/WdGcDt-Desert_Passage_II.md) |
| 539 | Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader | 5 | reference | 一个把小型 FFHQ 生成器完整写进 GLSL 的 shader。它用多 pass 纹理保存中间特征图，将 32 维潜变量经过 dense、三层上采样卷积和 1x1 RGB 卷积，生成一格格 32x32 人脸。 | [doc](../curation/deep-generated/shaders/WtXfDs-Face_Generator_.md) |
| 562 | Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader | 3 | core | 一个反馈驱动的蓝绿色星云/下沉空间 shader。它把多层 hash 星点、扭曲 UV、中心放射光和上一帧反馈叠加起来，再用距离相关 mip 采样让边缘漂移模糊。 | [doc](../curation/deep-generated/shaders/MsVfWy-Sinking.md) |
| 827 | ♫ Neuron proximitors / ♫ Neuron proximitors 是一个♫ Neuro... | 4 | core | ♫ Neuron proximitors 是一个♫ Neuron proximitors 相关的程序视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 volumetric rendering、temporal feedback / accumulation、audio / sound reactive。它还… | [doc](../curation/deep-generated/shaders/XlsBDj-_Neuron_proximitors_.md) |
| 968 | Basic Color Picker / 以程序几何为核心的三维 shader | 5 | tutorial | Basic Color Picker 是一个以程序几何为核心的三维 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、lighting / material shading、temporal feedback / accumulation、postprocess… | [doc](../curation/deep-generated/shaders/4cjBDc-Basic_Color_Picker.md) |
| 76 | Liquid Toy / 反馈式假液体高度场 | 4 | advanced | 一个反馈式假液体高度场。它在 buffer 中保存会衰减的灰度“液体表面”，用鼠标/自动轨迹注入圆形扰动，再用高度梯度和噪声流场推进上一帧；最终把灰度差分成法线，渲染出油膜、液体、颜料一样的高光和彩色边缘。 | [doc](../curation/deep-generated/shaders/fljBWc-Liquid_Toy.md) |
| 969 | Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果 | 5 | capstone | Polar Grid Raymarch Traversal 是一个图像后处理或屏幕滤镜效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 cu… | [doc](../curation/deep-generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md) |
| 992 | [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果 | 5 | capstone | [SH16B] Mach 1 是一个程序化水体或海面效果。代码结构属于 cubemap + buffer + image，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 cu… | [doc](../curation/deep-generated/shaders/MttGz4-_SH16B_Mach_1.md) |
| 961 | Paper-cut Light Box / 程序化自然地形或植被场景 | 5 | capstone | Paper-cut Light Box 是一个程序化自然地形或植被场景。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、lighting / material sha… | [doc](../curation/deep-generated/shaders/tsfGW4-Paper-cut_Light_Box.md) |
| 965 | galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理 | 5 | capstone | galaxy spirals: ellipmod +Perlin 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 procedural noise / fbm、volumetric rendering、temporal feedback / accumulation、simulation… | [doc](../curation/deep-generated/shaders/Ms3czX-galaxy_spirals_ellipmod_Perlin.md) |
| 983 | anime water splash FX / 程序化水体或海面效果 | 5 | capstone | anime water splash FX 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、procedural noise / fbm、Voronoi / cellular、lighting / material shading。它还会采样 k… | [doc](../curation/deep-generated/shaders/wldcW2-anime_water_splash_FX.md) |
| 997 | Path Tracing (Disney BRDF) / 以程序几何为核心的三维 shader | 5 | capstone | Path Tracing (Disney BRDF) 是一个以程序几何为核心的三维 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、procedural noise / fbm、lighting / material shading、path tracing … | [doc](../curation/deep-generated/shaders/cll3R4-Path_Tracing_Disney_BRDF_.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 421 | Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/mtlBzX-Radiance_Cascades.md) |
| 423 | Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/XdtSRn-Light_Propagation_Volume.md) |
| 942 | Reservoir sampling / 以程序几何为核心的三维 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/stVfWc-Reservoir_sampling.md) |
| 683 | Jump Flooding / 多 buffer 的 2D 距离场生成演示 | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4syGWK-Jump_Flooding.md) |
| 404 | LEGO Denoising / 大型 LEGO 场景 denoising pipeline | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/msG3zG-LEGO_Denoising.md) |
| 518 | Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/MdV3Wz-Fractal_Explorer_Multi-res.md) |
| 692 | Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/WdGcDt-Desert_Passage_II.md) |
| 539 | Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/WtXfDs-Face_Generator_.md) |
| 562 | Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/MsVfWy-Sinking.md) |
| 827 | ♫ Neuron proximitors / ♫ Neuron proximitors 是一个♫ Neuro... | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/XlsBDj-_Neuron_proximitors_.md) |
| 968 | Basic Color Picker / 以程序几何为核心的三维 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | tutorial | 87 | [doc](../curation/deep-generated/shaders/4cjBDc-Basic_Color_Picker.md) |
| 76 | Liquid Toy / 反馈式假液体高度场 | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/fljBWc-Liquid_Toy.md) |
| 969 | Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md) |
| 992 | [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/MttGz4-_SH16B_Mach_1.md) |
| 961 | Paper-cut Light Box / 程序化自然地形或植被场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/tsfGW4-Paper-cut_Light_Box.md) |
| 965 | galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/Ms3czX-galaxy_spirals_ellipmod_Perlin.md) |
| 983 | anime water splash FX / 程序化水体或海面效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/wldcW2-anime_water_splash_FX.md) |
| 997 | Path Tracing (Disney BRDF) / 以程序几何为核心的三维 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/cll3R4-Path_Tracing_Disney_BRDF_.md) |
| 966 | Paroi Jaune / 黄色岩壁/地貌特写 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XdycWG-Paroi_Jaune.md) |
| 977 | Submerge / 水下氛围 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/NdBBzm-Submerge.md) |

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
| 925 | [SH18] Humanity / [SH18] Humanity 是一个程序化水体或海面效果 | 5 | capstone | [SH18] Humanity 是一个程序化水体或海面效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 procedural noise / fbm、fractal iteration / folding、volumetric rendering、lighting / material shading。它还… | [doc](../curation/deep-generated/shaders/XttcWn-_SH18_Humanity.md) |
| 917 | 3D Water Box / 程序化水体或海面效果 | 5 | reference | 3D Water Box 是一个程序化水体或海面效果。代码结构属于 multi-buffer renderer，主要技术线索包括 SDF / distance field、volumetric rendering、lighting / material shading、temporal feedback / accumulation。它还会采样 cubem… | [doc](../curation/deep-generated/shaders/dscfRf-3D_Water_Box.md) |
| 304 | Wave Propagation Effect / 经典二维水波传播示例 | 3 | tutorial | 一个经典二维水波传播示例。两个 buffer 交替保存波场高度，用中心像素和四邻域执行离散波方程，并通过鼠标或自动雨滴注入扰动；最终 pass 根据高度梯度偏移背景纹理并叠加简单光照。 | [doc](../curation/deep-generated/shaders/Xsd3DB-Wave_Propagation_Effect.md) |
| 621 | Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader | 5 | reference | SPH 粒子各向异性液体重建 shader。它用多 buffer 保存粒子、密度、力和协方差，把每个粒子重建成沿局部协方差拉伸的椭球，再通过密度法线、折射、吸收和 cubemap 反射得到透明液体表面。 | [doc](../curation/deep-generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md) |
| 682 | Interactive Fluid Simulation / Interactive Fluid Simulation 可作... | 5 | reference | Interactive Fluid Simulation 可作为“Shadertoy 多 buffer 实时流体”的基础案例。它不依赖外部纹理，只依赖反馈顺序和鼠标输入；复刻时优先保留状态打包、三次 solver 推进和鼠标 trail 注入，调色可以后置替换。 | [doc](../curation/deep-generated/shaders/XtGcDK-Interactive_Fluid_Simulation.md) |
| 722 | Biological Particles / 高度压缩的多缓冲生态模拟 | 5 | reference | Biological Particles 是一个高度压缩的多缓冲生态模拟。它通过 feedback buffer 把“速度场、粒子传播、激素扩散、受力反馈”串成闭环，因此视觉会从自由粒子演化出类似细胞群落的竞争边界。知识库里应把它标成 simulation，而不是普通粒子特效。 | [doc](../curation/deep-generated/shaders/3tBGzh-Biological_Particles.md) |
| 771 | Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模... | 5 | reference | Mountains & Lakes 是一个“可看见边界的水文模拟 diorama”。它把水流模型压缩在 256x256 高度图上，通过四方向 outflow 做湖泊和河流传播，再把模拟结果作为 heightfield 渲染。对知识库来说，它比普通山水图更适合作为“格点水流模拟 + 高度场渲染”的案例。 | [doc](../curation/deep-generated/shaders/7tSSDD-Mountains_Lakes.md) |
| 855 | The Chaos Factory / 太空、星云或天体视觉效果 | 5 | reference | The Chaos Factory 是一个太空、星云或天体视觉效果。代码结构属于 multi-buffer renderer，主要技术线索包括 SDF / distance field、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 tex… | [doc](../curation/deep-generated/shaders/XfdyRX-The_Chaos_Factory.md) |
| 923 | Towers of Life / 把 Conway's Game of Life 历史堆叠成三维... | 5 | tutorial | Towers of Life 是一个把 Conway's Game of Life 历史堆叠成三维体素塔的 shader。Buffer B 控制 tick/reset，Buffer A 用 bit packing 保存 64x64 棋盘和多代历史，Image pass 通过 DDA 遍历体素体并提供鼠标/二维视图切换。适合作为“元胞自动机可视化”“feed… | [doc](../curation/deep-generated/shaders/MsXfRH-Towers_of_Life.md) |
| 458 | SmoothLife(L) / SmoothLife 连续细胞自动机实现 | 4 | tutorial | 一个 SmoothLife 连续细胞自动机实现。它在反馈 buffer 中持续保存细胞场和卷积统计，使用内盘/外环平均密度进入平滑 sigmoid 规则，产生比离散 Life 更连续的游走细胞、丝带和收缩网络。 | [doc](../curation/deep-generated/shaders/XtdSDn-SmoothLife_L_.md) |
| 215 | Multistep Fluid Simulation / 多步二维不可压流体模拟 shader | 5 | advanced | 一个多步二维不可压流体模拟 shader。它用 RK4 回溯平流速度/密度，计算散度，用预计算多步压力求解逼近 Poisson 解，再减去压力梯度生成无散度速度场，可用鼠标移动障碍观察尾流和涡街。 | [doc](../curation/deep-generated/shaders/MdSczK-Multistep_Fluid_Simulation.md) |
| 717 | Volumetric 3D fluid / 太空、星云或天体视觉效果 | 5 | reference | Volumetric 3D fluid 是一个太空、星云或天体视觉效果。代码结构属于 cubemap + image，主要技术线索包括 raymarching / sphere tracing、volumetric rendering、lighting / material shading、temporal feedback / accumulation。… | [doc](../curation/deep-generated/shaders/wlG3RW-Volumetric_3D_fluid.md) |
| 753 | Everything's A Caustic / “流体场驱动焦散”的多 pass shader | 5 | reference | Everything's A Caustic 是一个“流体场驱动焦散”的多 pass shader。它没有真实追踪光线穿过水面，而是把流体梯度当作折射法线，用局部线段距离和多波长加权近似 caustic，然后通过反馈和径向合成增强水下观感。Sound pass 让它成为完整的 audiovis 样本。 | [doc](../curation/deep-generated/shaders/WdBGDm-Everything_s_A_Caustic.md) |
| 787 | My virtual slime molds / 二维黏菌反馈系统 | 5 | reference | My virtual slime molds 是一个二维黏菌反馈系统：粒子被编码在像素中，通过 reintegration 保持连续移动，再通过 trail sensing 和压力/边界力产生自组织网络。它对 AI/人类学习的价值在于“如何把大量粒子状态打包进 texture，并用局部邻域完成稳定传播”。 | [doc](../curation/deep-generated/shaders/WtBcDG-My_virtual_slime_molds.md) |
| 805 | Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 5 | reference | Lattice Reaction 是一个短代码但结构清晰的多 pass 反应扩散样本。它的重点不是复杂函数，而是把同一更新 pass 串联多次：浓度扩散、反应项、梯度平流和高度化着色层层叠加，最终形成明亮的蜂窝/裂纹网络。 | [doc](../curation/deep-generated/shaders/tlX3zs-Lattice_Reaction.md) |
| 767 | Fluid solver / 压缩到单 buffer 的流体模拟参考 | 3 | tutorial | Fluid solver 是一个压缩到单 buffer 的流体模拟参考。它不追求高精度压力投影，而是把 advection、扩散、密度修正、压力梯度修正和移动源都放在一个 pass 内，适合作为前端或 shader 实验中的“够用型流体彩色背景”基础。 | [doc](../curation/deep-generated/shaders/XlsBDf-Fluid_solver.md) |
| 945 | Drippy Room / 早期 multipass 水面房间示例 | 4 | tutorial | 一个早期 multipass 水面房间示例。Buffer A 用 self-feedback 维护水面高度波，Image pass 把高度场当作可折反射水面，在盒子房间中追踪反射和折射，组合出木纹房间、旋转内盒、滴水扰动和水面镜像。 | [doc](../curation/deep-generated/shaders/MstGWX-Drippy_Room.md) |
| 192 | Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader | 5 | advanced | 一个基于格子 Boltzmann 思路的二维流体 shader。它用四通道存储上下左右方向的分布，通过压力梯度、速度回溯、边界交换和粘性混合推进流场，再让坐标场随流体变形输入图像，最后用法线高光和 glow 可视化。 | [doc](../curation/deep-generated/shaders/WdyGzy-Lattice_Boltzmann_.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 925 | [SH18] Humanity / [SH18] Humanity 是一个程序化水体或海面效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 98 | [doc](../curation/deep-generated/shaders/XttcWn-_SH18_Humanity.md) |
| 917 | 3D Water Box / 程序化水体或海面效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/dscfRf-3D_Water_Box.md) |
| 304 | Wave Propagation Effect / 经典二维水波传播示例 | 流体、粒子、反应扩散与元胞自动机 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/Xsd3DB-Wave_Propagation_Effect.md) |
| 621 | Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md) |
| 682 | Interactive Fluid Simulation / Interactive Fluid Simulation 可作... | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/XtGcDK-Interactive_Fluid_Simulation.md) |
| 722 | Biological Particles / 高度压缩的多缓冲生态模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/3tBGzh-Biological_Particles.md) |
| 771 | Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模... | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/7tSSDD-Mountains_Lakes.md) |
| 855 | The Chaos Factory / 太空、星云或天体视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/XfdyRX-The_Chaos_Factory.md) |
| 923 | Towers of Life / 把 Conway's Game of Life 历史堆叠成三维... | 流体、粒子、反应扩散与元胞自动机 | 5 | tutorial | 96 | [doc](../curation/deep-generated/shaders/MsXfRH-Towers_of_Life.md) |
| 458 | SmoothLife(L) / SmoothLife 连续细胞自动机实现 | 流体、粒子、反应扩散与元胞自动机 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/XtdSDn-SmoothLife_L_.md) |
| 215 | Multistep Fluid Simulation / 多步二维不可压流体模拟 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 95 | [doc](../curation/deep-generated/shaders/MdSczK-Multistep_Fluid_Simulation.md) |
| 717 | Volumetric 3D fluid / 太空、星云或天体视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/wlG3RW-Volumetric_3D_fluid.md) |
| 753 | Everything's A Caustic / “流体场驱动焦散”的多 pass shader | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/WdBGDm-Everything_s_A_Caustic.md) |
| 787 | My virtual slime molds / 二维黏菌反馈系统 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/WtBcDG-My_virtual_slime_molds.md) |
| 805 | Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/tlX3zs-Lattice_Reaction.md) |
| 767 | Fluid solver / 压缩到单 buffer 的流体模拟参考 | 流体、粒子、反应扩散与元胞自动机 | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XlsBDf-Fluid_solver.md) |
| 945 | Drippy Room / 早期 multipass 水面房间示例 | 流体、粒子、反应扩散与元胞自动机 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/MstGWX-Drippy_Room.md) |
| 192 | Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 94 | [doc](../curation/deep-generated/shaders/WdyGzy-Lattice_Boltzmann_.md) |
| 347 | physics engine / 在 Shadertoy buffer 中实现的刚体方块物理引擎 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/MdXBD8-physics_engine.md) |
| 348 | Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 94 | [doc](../curation/deep-generated/shaders/Wt2BR1-Emergence_of_life.md) |
| 548 | Satin Flow / 多 buffer 曲率驱动流动纹理 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/Mstczn-Satin_Flow.md) |
| 740 | Squishy balls / 把简化物理状态写进 feedback buffer | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/ltjBzK-Squishy_balls.md) |
| 232 | Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/MdGBWG-Global_Wind_Circulation.md) |
| 264 | Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/MlVfDR-Fluid_Mosaic.md) |
| 360 | 2D Cloth / 极简 2D Verlet 布料模拟 | 流体、粒子、反应扩散与元胞自动机 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4dG3R1-2D_Cloth.md) |
| 190 | Interactive Shoal of fish / 交互式二维鱼群 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ldd3DB-Interactive_Shoal_of_fish.md) |
| 202 | Viscous Fingering / 流体感连续元胞自动机 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/Xst3Dj-Viscous_Fingering.md) |
| 541 | Curling Smoke / curl noise 反馈烟雾 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/cl23Wt-Curling_Smoke.md) |
| 684 | Raymarched reaction-diffusion / Raymarched reaction-diffusion 可... | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/MstXWS-Raymarched_reaction-diffusion.md) |
| 769 | Gravitational waves / 把水波反馈用于引力波视觉化的 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ldy3zK-Gravitational_waves.md) |
| 958 | Dynamical Flame / 太空、星云或天体视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lld3z8-Dynamical_Flame.md) |
| 60 | Chimera's Breath / 带 vorticity confinement 的实时 2D... | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 92 | [doc](../curation/deep-generated/shaders/4tGfDW-Chimera_s_Breath.md) |
| 463 | Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 92 | [doc](../curation/deep-generated/shaders/fsjyR3-Lover.md) |
| 742 | Lava blaster / 流体、烟雾或粒子类动态效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/WdtXzs-Lava_blaster.md) |
| 786 | Everflow / 程序化水体或海面效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/ttBcWm-Everflow.md) |
| 356 | Branching Paths / 多 buffer 反馈式分叉路径模拟 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/ts33DS-Branching_Paths.md) |
| 414 | Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XsG3z1-Reaction_Diffusion_-_2_Pass.md) |
| 777 | Vein Melter / Vein Melter 相关的程序视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Mtc3Dj-Vein_Melter.md) |
| 65 | Dry ice 2 / 完整的干冰雾模拟和渲染 demo | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/WlVyRV-Dry_ice_2.md) |
| 379 | Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/3ty3Dy-Crowdy_waves_2.md) |
| 670 | Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 91 | [doc](../curation/deep-generated/shaders/4sKGWw-Bloody.md) |
| 493 | maze worms / graffitis 3c / 极简 feedback automata shader | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/Xs2cRD-maze_worms_graffitis_3c.md) |
| 573 | Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ld3GWS-Magic_Particles_Multi-Pass.md) |
| 151 | Sinuous / 用粒子和反馈伪装流体的多 pass shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4sGSDw-Sinuous.md) |
| 156 | Synaptic / 3D 粒子反馈光轨 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MdG3Dd-Synaptic.md) |
| 336 | Sand Rain / 反馈 buffer 粒子雨 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/wdGSzw-Sand_Rain.md) |
| 585 | Waving particle surface / 多 pass 粒子波面 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ttB3Rt-Waving_particle_surface.md) |
| 99 | Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统 | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 90 | [doc](../curation/deep-generated/shaders/4sK3RD-Rock-Paper-Scissor-4D.md) |
| 140 | curtain and ball / 多 buffer 布料物理实验 | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 90 | [doc](../curation/deep-generated/shaders/MldXWX-curtain_and_ball.md) |
| 675 | FFT Fluid / 太空、星云或天体视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 90 | [doc](../curation/deep-generated/shaders/wdBGWG-FFT_Fluid.md) |
| 383 | single pass CFD / 单 buffer 自反馈的流体/CFD 实验 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/MdKXRy-single_pass_CFD.md) |
| 294 | strange fluid / 反馈采样式“怪流体” shader | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/XdcGW2-strange_fluid.md) |
| 108 | Suture Fluid / 二维反馈状态场的假流体系统 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/XddSRX-Suture_Fluid.md) |
| 11 | expansive reaction-diffusion / 多 buffer 反应扩散系统 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) |
| 33 | spilled / 快速反馈式流体 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/MsGSRd-spilled.md) |
| 67 | molten bismuth / 自反馈的金属流体表面 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/WdVXWy-molten_bismuth.md) |
| 26 | Multiscale MIP Fluid / 实验性多尺度流体模拟 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 86 | [doc](../curation/deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) |
| 54 | Lover 2 / 多 buffer 的生成式一笔画曲线 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/ssjyWc-Lover_2.md) |
| 35 | Paint streams / 像素粒子追踪的保守流体/颜料流 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/WtfyDj-Paint_streams.md) |
| 964 | Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md) |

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
| 305 | Input - Sound / Shadertoy 声音输入教学 shader | 1 | tutorial | 一个 Shadertoy 声音输入教学 shader。它读取 512x2 音频纹理的第一行作为 FFT 频谱、第二行作为波形，并把频谱转成颜色柱带，再把 waveform 叠成白色曲线。 | [doc](../curation/deep-generated/shaders/Xds3Rr-Input_-_Sound.md) |
| 949 | My First Shader Sound / 完整的 shader sound 示例 | 4 | tutorial | 一个完整的 shader sound 示例。Image pass 用 144 BPM 驱动重复 hex 几何的呼吸动画，Sound pass 用 GLSL 直接合成鼓、贝斯、lead、pad 和噪声效果，并通过宏编排成循环音乐。 | [doc](../curation/deep-generated/shaders/MtGSWc-My_First_Shader_Sound.md) |
| 602 | Synthwave song (sound) / 完整 GPU synthwave 音画 demo | 5 | reference | 一个完整 GPU synthwave 音画 demo。音频部分在 Common 中手写鼓、bass、pad、lead、riser 和编曲结构；画面部分按乐曲阶段切换 synthwave 网格太阳和跑车场景，并让 kick/snare/arp 控制视觉强度。 | [doc](../curation/deep-generated/shaders/NddSzl-Synthwave_song_sound_.md) |
| 760 | Music - Always With Me / Music - Always With Me 的价值在两个方向 | 5 | reference | Music - Always With Me 的价值在两个方向：视觉上展示“如何把 SVG/Bezier 图像打包成 GLSL 常量数组并用 SDF 抗锯齿重绘”；音频上展示“如何不用外部音频，仅用乐谱数组和物理近似钢琴模型生成完整音乐”。它是 audiovis shader，但不是可自由复用的素材库条目。 | [doc](../curation/deep-generated/shaders/t3cfWf-Music_-_Always_With_Me.md) |
| 928 | Cell / 受音乐频段驱动的有机细胞管线 shader | 4 | core | Cell 是一个受音乐频段驱动的有机细胞管线 shader。它在重复空间中生成 16 段噪声折线，用音频 FFT 控制线段半径，再通过 raymarch、bump map、AO、厚度式 SSS、cubemap 反射和雾化生成暖色半透明细胞结构。适合作为“音乐反应 SDF”“有机管状结构”“fake SSS”的学习参考，但版权限制严格。 | [doc](../curation/deep-generated/shaders/Xdl3R4-Cell.md) |
| 417 | Techno Song (sound) / GPU techno song + 可视化界面 | 5 | reference | 一个 GPU techno song + 可视化界面。Common 中实现鼓、贝斯、琶音、lead、verse/drop/chorus 编排，Sound pass 输出整首歌，Image pass 绘制唱盘、pad 和波形作为音乐 UI；当前已完成视觉和代码审阅，音频部分仍需要实际播放或导出样本做听感验证。 | [doc](../curation/deep-generated/shaders/sls3WM-Techno_Song_sound_.md) |
| 766 | The Sanctuary / “氛围音乐驱动视觉”的代表样本 | 5 | reference | 一个“氛围音乐驱动视觉”的代表样本。视觉侧是中等复杂度 SDF 室内空间和 triplanar 纹理，音频侧则有清晰的乐器、音阶、合唱、鼓和 echo 结构，适合作为 sound pass 支持能力的重点参考。 | [doc](../curation/deep-generated/shaders/4ddfWX-The_Sanctuary.md) |
| 129 | sound - acid jam / Shadertoy Sound pass 的 acid tec... | 4 | core | 一个 Shadertoy Sound pass 的 acid techno 小合成器。Sound 端生成 303 风格低音线、909 倾向底鼓和帽声，并经过滤波、削波和重复混音；Image 端把它包装成带旋钮、发光 pad 和示波器的合成器面板。 | [doc](../curation/deep-generated/shaders/ldfSW2-sound_-_acid_jam.md) |
| 616 | Homecomputer / SoundCloud 音乐可视化 shader | 4 | reference | Homecomputer 是一个 SoundCloud 音乐可视化 shader。它把音频频谱先滤波成稳定控制信号，再用多 buffer 保存粒子速度和位置，最后用反馈拖尾与 CRT 后处理形成浅色电子屏幕上的青绿色粒子轨迹。适合学习音频纹理预处理、GPU 粒子状态存储和 feedback trail。 | [doc](../curation/deep-generated/shaders/XdVGWt-Homecomputer.md) |
| 319 | pixelScreen / LED 屏幕音频可视化与 bloom 管线 | 5 | advanced | 一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone mapping。 | [doc](../curation/deep-generated/shaders/XdG3Wc-pixelScreen.md) |
| 806 | Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | 4 | core | 一个音乐 FFT 驱动的 SDF ribbon 可视化。核心在 Buffer A：音乐频段决定 ribbon 发光和相机微动；最终 Image pass 只负责 FXAA 后处理。 | [doc](../curation/deep-generated/shaders/lds3zr-Ribbons.md) |
| 863 | 3D Audio Visualizer / 火焰、能量或发光体效果 | 4 | core | 3D Audio Visualizer 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、temporal feedback / accumulation… | [doc](../curation/deep-generated/shaders/dtl3Dr-3D_Audio_Visualizer.md) |
| 480 | Abandoned base / 带程序化音频的废弃基地走廊 | 5 | reference | 一个带程序化音频的废弃基地走廊。它按 z 方向重复 sector，用 SDF 组合通道、管道、水面和随机天花结构，再通过一次反射 ray、sector 灯光、雾和 sound pass 建立潮湿地下空间感。 | [doc](../curation/deep-generated/shaders/XsSSRW-Abandoned_base.md) |
| 50 | Music - Pirates / 以程序音乐为核心的 shader | 4 | case-study | 一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。 | [doc](../curation/deep-generated/shaders/ldXXDj-Music_-_Pirates.md) |
| 212 | [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader | 4 | core | 一个音乐驱动的太空 warp tunnel shader。它用随 z 摆动的隧道中心和音频 FFT 调制半径，把三臂角向波纹渲染成紫金色液态管壁，并叠加星云背景、行星反射和镜头 flare。 | [doc](../curation/deep-generated/shaders/XtdGR7-_SH16B_WIP_Warp_Tunnel.md) |
| 405 | 4D Beats / 音频同步的 4D 网格发光 shader | 4 | advanced | 一个音频同步的 4D 网格发光 shader。它用 BPM 驱动时间相位，在反演折叠空间里累积球点、圆环和轴线 glow，生成随节拍展开的对称能量结构。 | [doc](../curation/deep-generated/shaders/tfK3Dy-4D_Beats.md) |
| 440 | ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader | 4 | core | 一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。 | [doc](../curation/deep-generated/shaders/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md) |
| 584 | @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader | 4 | case-study | 一个 CC0 的演出 VJ raymarch shader。它用 beat time 驱动四维旋转结构、周期折叠球场和激光管，并在命中时按条件继续反射 ray，同时累积 glow 与 fog，形成高饱和音乐会视觉。 | [doc](../curation/deep-generated/shaders/WtscW4-_Party_Concert_Visuals_2020.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 305 | Input - Sound / Shadertoy 声音输入教学 shader | 音频、鼠标、键盘与交互控制 | 1 | tutorial | 98 | [doc](../curation/deep-generated/shaders/Xds3Rr-Input_-_Sound.md) |
| 949 | My First Shader Sound / 完整的 shader sound 示例 | 音频、鼠标、键盘与交互控制 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/MtGSWc-My_First_Shader_Sound.md) |
| 602 | Synthwave song (sound) / 完整 GPU synthwave 音画 demo | 音频、鼠标、键盘与交互控制 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/NddSzl-Synthwave_song_sound_.md) |
| 760 | Music - Always With Me / Music - Always With Me 的价值在两个方向 | 音频、鼠标、键盘与交互控制 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/t3cfWf-Music_-_Always_With_Me.md) |
| 928 | Cell / 受音乐频段驱动的有机细胞管线 shader | 音频、鼠标、键盘与交互控制 | 4 | core | 94 | [doc](../curation/deep-generated/shaders/Xdl3R4-Cell.md) |
| 417 | Techno Song (sound) / GPU techno song + 可视化界面 | 音频、鼠标、键盘与交互控制 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/sls3WM-Techno_Song_sound_.md) |
| 766 | The Sanctuary / “氛围音乐驱动视觉”的代表样本 | 音频、鼠标、键盘与交互控制 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/4ddfWX-The_Sanctuary.md) |
| 129 | sound - acid jam / Shadertoy Sound pass 的 acid tec... | 音频、鼠标、键盘与交互控制 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/ldfSW2-sound_-_acid_jam.md) |
| 616 | Homecomputer / SoundCloud 音乐可视化 shader | 音频、鼠标、键盘与交互控制 | 4 | reference | 93 | [doc](../curation/deep-generated/shaders/XdVGWt-Homecomputer.md) |
| 319 | pixelScreen / LED 屏幕音频可视化与 bloom 管线 | 音频、鼠标、键盘与交互控制 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/XdG3Wc-pixelScreen.md) |
| 806 | Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | 音频、鼠标、键盘与交互控制 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lds3zr-Ribbons.md) |
| 863 | 3D Audio Visualizer / 火焰、能量或发光体效果 | 音频、鼠标、键盘与交互控制 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/dtl3Dr-3D_Audio_Visualizer.md) |
| 480 | Abandoned base / 带程序化音频的废弃基地走廊 | 音频、鼠标、键盘与交互控制 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/XsSSRW-Abandoned_base.md) |
| 50 | Music - Pirates / 以程序音乐为核心的 shader | 音频、鼠标、键盘与交互控制 | 4 | case-study | 90 | [doc](../curation/deep-generated/shaders/ldXXDj-Music_-_Pirates.md) |
| 212 | [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader | 音频、鼠标、键盘与交互控制 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XtdGR7-_SH16B_WIP_Warp_Tunnel.md) |
| 405 | 4D Beats / 音频同步的 4D 网格发光 shader | 音频、鼠标、键盘与交互控制 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/tfK3Dy-4D_Beats.md) |
| 440 | ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader | 音频、鼠标、键盘与交互控制 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md) |
| 584 | @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader | 音频、鼠标、键盘与交互控制 | 4 | case-study | 90 | [doc](../curation/deep-generated/shaders/WtscW4-_Party_Concert_Visuals_2020.md) |
| 388 | Hexagone / 音频反应的六角线网 shader | 音频、鼠标、键盘与交互控制 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/wsl3WB-Hexagone.md) |
| 418 | Starleidoscope / 音乐驱动的星空万花筒 | 音频、鼠标、键盘与交互控制 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/ftt3R7-Starleidoscope.md) |
| 501 | I/O / 音频响应的抽象 I/O 可视化 | 音频、鼠标、键盘与交互控制 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/XsfGDS-I_O.md) |
| 569 | Waves Remix / 音频响应版发光波形 shader | 音频、鼠标、键盘与交互控制 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4ljGD1-Waves_Remix.md) |
| 884 | Gameboy / 文字、UI 或交互游戏类 shader | 音频、鼠标、键盘与交互控制 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/XdlGzr-Gameboy_.md) |
| 30 | The Universe Within / 音乐响应的抽象网络飞行 shader | 音频、鼠标、键盘与交互控制 | 3 | core | 86 | [doc](../curation/deep-generated/shaders/lscczl-The_Universe_Within.md) |
| 123 | oilArt / 把图像藏进音频再在 shader 中解码的实验 | 音频、鼠标、键盘与交互控制 | 5 | advanced | 86 | [doc](../curation/deep-generated/shaders/lsKGDW-oilArt.md) |
| 988 | Raymarched Surface Displacement / 以程序几何为核心的三维 shader | 音频、鼠标、键盘与交互控制 | 4 | advanced | 72 | [doc](../curation/deep-generated/shaders/4dj3Dw-Raymarched_Surface_Displacement.md) |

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
| 226 | Texture - Better Filtering / 单次纹理采样的改进滤波演示 | 2 | tutorial | 一个单次纹理采样的改进滤波演示。它在采样前重映射 texel 内部的小数坐标，让普通双线性采样获得更平滑的过渡，并用左右分屏展示与默认纹理过滤的差异。 | [doc](../curation/deep-generated/shaders/XsfGDn-Texture_-_Better_Filtering.md) |
| 502 | Texture Repetition V / iq 的纹理去重复示例 | 2 | tutorial | 一个 iq 的纹理去重复示例。它用低频随机纹理选择两个主纹理 offset，并在两者之间平滑混合，同时保留显式梯度以维持 mipmap。 | [doc](../curation/deep-generated/shaders/Xtl3zf-Texture_Repetition_V.md) |
| 578 | Fractal Texturing / 多尺度纹理采样教学 shader | 3 | tutorial | 一个多尺度纹理采样教学 shader。它根据像素深度在三个指数尺度上采样同一纹理，并用 LOD 小数部分平滑混合，从而让自然纹理在远近尺度上保持相对一致的细节密度。 | [doc](../curation/deep-generated/shaders/mds3R4-Fractal_Texturing.md) |
| 363 | Filtering procedurals / 程序纹理抗锯齿教学 shader | 4 | reference | 一个程序纹理抗锯齿教学 shader。它用 ray differentials 估计每个像素在命中表面的纹理覆盖范围，并只对程序纹理做自适应 supersampling，而不是对整个渲染和光照做高倍采样，从而以更低成本降低远处纹理闪烁。 | [doc](../curation/deep-generated/shaders/MdjGR1-Filtering_procedurals.md) |
| 488 | Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景 | 5 | reference | 一个预计算 cubemap 距离场驱动的非对称六边形地景。它先把 offset hex cell 的 2D 距离和高度烘到 cubemap，再在 Image pass 中挤出成可 raymarch 的块状城市/地形，并沿路径让相机穿行。 | [doc](../curation/deep-generated/shaders/tdtyDs-Asymmetric_Hexagon_Landscape.md) |
| 528 | Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo | 4 | reference | 一个 2D 各向异性 Gaussian splat 图像重构 demo。它把人脸拟合成 500 个椭圆 gaussian，并用紧凑 bit packing 保存中心、半径、角度和颜色。 | [doc](../curation/deep-generated/shaders/dtSfDD-Gaussian_Splatting_3.md) |
| 296 | Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | 5 | advanced | 一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh 模式切换。 | [doc](../curation/deep-generated/shaders/WljSWz-Copper_Flesh.md) |
| 604 | Fidget Cube / 环境光驱动的 SDF 折叠玩具 | 5 | reference | 一个环境光驱动的 SDF 折叠玩具。它用 8 个局部 cube transform 表达 fidget cube 的展开动画，用 cubemap pass 预计算柔和光照，再用局部 box mapping 给每个小块着色。 | [doc](../curation/deep-generated/shaders/M3sXDS-Fidget_Cube.md) |
| 563 | Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader | 4 | core | 一个把视频亮度转成 3D 挤出像素柱的 raymarch shader。它按网格采样输入视频，将亮度量化为高度，并在高对比区域自动细分小块，再用法线、阴影、AO 和 sparkle 做浮雕式视频画面。 | [doc](../curation/deep-generated/shaders/tsdXDB-Extruded_Video_Image.md) |
| 504 | Load Custom Textures / 自定义纹理加载示例和地球渲染 demo | 3 | tutorial | 一个自定义纹理加载示例和地球渲染 demo。它展示了如何在 Shadertoy 里手动挂载外部 Earth、cloud、night-light 贴图，并用球面 UV、云阴影、夜光、海面高光和大气边缘散射组合出地球。 | [doc](../curation/deep-generated/shaders/lsGGDd-Load_Custom_Textures.md) |
| 592 | Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | 3 | case-study | 一个用 128 个 Gabor 基函数重建人像的 shader。视觉不是实时识别或采样照片，而是把离线拟合出的参数常量塞进 GLSL，在片元阶段求和生成灰度图。 | [doc](../curation/deep-generated/shaders/4ljSRR-Gabor_2.md) |
| 374 | Reprojection II / cubemap 重投影实验 | 4 | core | 一个 cubemap 重投影实验。它用解析几何搭出室内庭院的柱子、楼层和地面，再把 cubemap 投射回这些表面，并用模糊环境图做反射，让一张环境图获得近似 3D 视差。 | [doc](../curation/deep-generated/shaders/Msf3z4-Reprojection_II.md) |
| 186 | [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 5 | advanced | 一个把动作捕捉数据压缩并渲染成纸上人体的多 pass shader。它用 Fourier 系数重建骨骼动画，再用 SDF capsule 和球体生成身体，放入桌面、纸张和铅笔组成的 PBR 场景中，形成“人体文档”的概念画面。 | [doc](../curation/deep-generated/shaders/XtcyW4-_SH18_Human_Document.md) |
| 274 | Reprojection / 2D 图像到 3D proxy 场景的重投影 demo | 3 | core | 一个 2D 图像到 3D proxy 场景的重投影 demo。它用 raymarch 命中简单建筑/路面距离场，再根据命中点和对象参数从原始街景纹理取样，让平面照片呈现出可转视角的三维断裂和投影关系。 | [doc](../curation/deep-generated/shaders/XdlGzH-Reprojection.md) |
| 214 | Tissue / 把二维纹理堆叠成组织隧道的 shader | 3 | core | 一个把二维纹理堆叠成组织隧道的 shader。它将屏幕坐标卷成圆柱，再沿深度扫描 128 层纹理高度场，结合时间/空间采样、纹理差分光照和粉色调色，形成穿行在柔软 tissue 管道中的画面。 | [doc](../curation/deep-generated/shaders/XdBSzd-Tissue.md) |
| 376 | Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader | 2 | case-study | 一个 2D 纹理扭曲/柱阵旋涡 shader。它把屏幕分成可抗锯齿的柱状 segment，对纹理坐标施加旋转和运动模糊，生成复古 demo 风格的 Twisted Columns 效果。 | [doc](../curation/deep-generated/shaders/Xl2GRc-Twisted_Columns.md) |
| 975 | DragonBall / 以程序几何为核心的三维 shader | 3 | core | DragonBall 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、lighting / material shading、texture / media sampling。它还会采样 cubemap 等外部输入资源。在知识库中适合作… | [doc](../curation/deep-generated/shaders/Mtd3DB-DragonBall_.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 226 | Texture - Better Filtering / 单次纹理采样的改进滤波演示 | 纹理、Cubemap、视频与外部媒体 | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XsfGDn-Texture_-_Better_Filtering.md) |
| 502 | Texture Repetition V / iq 的纹理去重复示例 | 纹理、Cubemap、视频与外部媒体 | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/Xtl3zf-Texture_Repetition_V.md) |
| 578 | Fractal Texturing / 多尺度纹理采样教学 shader | 纹理、Cubemap、视频与外部媒体 | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/mds3R4-Fractal_Texturing.md) |
| 363 | Filtering procedurals / 程序纹理抗锯齿教学 shader | 纹理、Cubemap、视频与外部媒体 | 4 | reference | 93 | [doc](../curation/deep-generated/shaders/MdjGR1-Filtering_procedurals.md) |
| 488 | Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景 | 纹理、Cubemap、视频与外部媒体 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/tdtyDs-Asymmetric_Hexagon_Landscape.md) |
| 528 | Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo | 纹理、Cubemap、视频与外部媒体 | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/dtSfDD-Gaussian_Splatting_3.md) |
| 296 | Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | 纹理、Cubemap、视频与外部媒体 | 5 | advanced | 92 | [doc](../curation/deep-generated/shaders/WljSWz-Copper_Flesh.md) |
| 604 | Fidget Cube / 环境光驱动的 SDF 折叠玩具 | 纹理、Cubemap、视频与外部媒体 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/M3sXDS-Fidget_Cube.md) |
| 563 | Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader | 纹理、Cubemap、视频与外部媒体 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/tsdXDB-Extruded_Video_Image.md) |
| 504 | Load Custom Textures / 自定义纹理加载示例和地球渲染 demo | 纹理、Cubemap、视频与外部媒体 | 3 | tutorial | 90 | [doc](../curation/deep-generated/shaders/lsGGDd-Load_Custom_Textures.md) |
| 592 | Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | 纹理、Cubemap、视频与外部媒体 | 3 | case-study | 90 | [doc](../curation/deep-generated/shaders/4ljSRR-Gabor_2.md) |
| 374 | Reprojection II / cubemap 重投影实验 | 纹理、Cubemap、视频与外部媒体 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/Msf3z4-Reprojection_II.md) |
| 186 | [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 纹理、Cubemap、视频与外部媒体 | 5 | advanced | 90 | [doc](../curation/deep-generated/shaders/XtcyW4-_SH18_Human_Document.md) |
| 274 | Reprojection / 2D 图像到 3D proxy 场景的重投影 demo | 纹理、Cubemap、视频与外部媒体 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XdlGzH-Reprojection.md) |
| 214 | Tissue / 把二维纹理堆叠成组织隧道的 shader | 纹理、Cubemap、视频与外部媒体 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/XdBSzd-Tissue.md) |
| 376 | Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader | 纹理、Cubemap、视频与外部媒体 | 2 | case-study | 85 | [doc](../curation/deep-generated/shaders/Xl2GRc-Twisted_Columns.md) |
| 975 | DragonBall / 以程序几何为核心的三维 shader | 纹理、Cubemap、视频与外部媒体 | 3 | core | 79 | [doc](../curation/deep-generated/shaders/Mtd3DB-DragonBall_.md) |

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
| 954 | BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | 5 | capstone | 一个在 Shadertoy 里实现完整 Battleship 玩法的交互 shader。Buffer A 把船只、棋盘、按钮、回合状态和最近射击编码为纹理状态，Image pass 读取这些状态并渲染 3D 舰船、海面、战争迷雾、火箭、爆炸、坐标和按钮 UI，是学习“shader 里做小游戏状态机”的代表条目。 | [doc](../curation/deep-generated/shaders/7dscD2-BattleShips.md) |
| 556 | [SH16C] Doom / 把 Doom 式地图、状态机、敌人、武器、HUD 和输入系统塞... | 5 | capstone | 一个把 Doom 式地图、状态机、敌人、武器、HUD 和输入系统塞进 Shadertoy 多 pass 的互动游戏 shader。它用纹理像素存储地图/实体状态，用 sector/sidedef trace 渲染关卡，并在 Image pass 合成低分辨率游戏画面与武器视图。 | [doc](../curation/deep-generated/shaders/lldGDr-_SH16C_Doom.md) |
| 891 | [SH18] Humanimation / [SH18] Humanimation 是一个用硬编码动作采样... | 5 | reference | [SH18] Humanimation 是一个用硬编码动作采样点驱动的 SDF 人形舞蹈 shader。它通过 Buffer A 解码 mocap pin 位置，Buffer B 用胶囊和球体拼出可读角色，再由 Image pass 添加 bloom、glow 和径向模糊。适合作为“无模型资源角色动画”“姿态 buffer”“SDF 胶囊骨架”的学习样本。 | [doc](../curation/deep-generated/shaders/ltdcW7-_SH18_Humanimation_.md) |
| 359 | Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | 5 | reference | 一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pass 合成背景、图片窗口和控件界面。 | [doc](../curation/deep-generated/shaders/Xs2cR1-Super_Shader_GUI_98.md) |
| 776 | Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo... | 5 | reference | 一个在 Shadertoy buffer 中实现的简化 Commodore 64 BASIC。Buffer A 同时保存字符屏幕、光标、程序行、解析状态和键盘输入；Image pass 用内置 8x8 字模和 C64 调色板渲染蓝底终端。 | [doc](../curation/deep-generated/shaders/Xs3XW4-Commodore_64.md) |
| 952 | Hangman+Alphabet Recognizer CNN / 程序视觉效果与 shader 技法 | 5 | reference | Hangman+Alphabet Recognizer CNN 是一个Hangman+Alphabet Recognizer CNN 相关的程序视觉效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 lighting / material shading、temporal feedback / accumul… | [doc](../curation/deep-generated/shaders/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| 168 | [SH16C] Voxel Game / 完全在 Shadertoy 多 pass 中运行的体素游戏原型 | 5 | capstone | 一个完全在 Shadertoy 多 pass 中运行的体素游戏原型：A pass 存玩家输入和物理状态，B pass 在 GPU texture 中生成和维护 voxel 世界及光照，C pass 生成方块纹理，D pass 用 DDA raycasting 渲染世界，Image pass 叠加物品栏 GUI。它更接近一个微型 Minecraft 引擎，而… | [doc](../curation/deep-generated/shaders/MtcGDH-_SH16C_Voxel_Game.md) |
| 213 | Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo | 5 | capstone | 一个完整的 shader 车辆物理/拉力驾驶 demo。它用缓冲纹理保存刚体和轮胎状态，实时积分悬挂、碰撞、驱动和打滑，再用 raymarch 渲染地形、车辆、轮胎痕迹和后期，支持键盘驾驶与相机控制。 | [doc](../curation/deep-generated/shaders/XdcGWS-Shader_Rally.md) |
| 255 | [SH17B] Pixel Shader Dungeon / 在 shader buffer 里实现的回合制像素地牢 | 5 | capstone | 一个在 shader buffer 里实现的回合制像素地牢。它把游戏状态编码进纹理像素，用多个 pass 分别处理地图生成、角色/物件 sprite、敌人回合和 UI 合成，支持方向键移动、撞敌攻击、踩陷阱和日志反馈。 | [doc](../curation/deep-generated/shaders/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| 326 | Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles... | 5 | capstone | 一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数、色差、桶形畸变和音乐氛围。 | [doc](../curation/deep-generated/shaders/wtS3W3-Sunset_Drive_Unlimited.md) |
| 378 | Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | 5 | capstone | 一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。 | [doc](../curation/deep-generated/shaders/3lKyDR-Marble_Marcher_SE.md) |
| 398 | [SH16C] Contra / 多 buffer 的完整 2D 横版游戏 shader | 5 | capstone | 一个多 buffer 的完整 2D 横版游戏 shader。它用纹理像素保存游戏状态，用 keyboard 输入驱动角色移动/射击/跳跃，用多个绘制 buffer 组合背景、精灵、UI 和 CRT 后期；本地自动截图未能进入可见游戏画面。 | [doc](../curation/deep-generated/shaders/XltGDr-_SH16C_Contra.md) |
| 510 | Candy Crush / 把完整消除游戏塞进 Shadertoy 多 pass 的例子 | 5 | capstone | 一个把完整消除游戏塞进 Shadertoy 多 pass 的例子。它展示了如何用 buffer 像素当内存，保存棋盘状态、鼠标输入、动画和匹配检测，再由 Image pass 画出游戏界面。 | [doc](../curation/deep-generated/shaders/XdtSDH-Candy_Crush.md) |
| 137 | Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma... | 5 | capstone | 一个在 Shadertoy 多 pass 中实现的完整 Pacman 小游戏。Buffer A 把地图、角色、幽灵、得分和生命都编码在纹理像素状态里并逐帧更新；Buffer B 用 SDF 绘制迷宫和角色；Image pass 对游戏画面做 CRT 扫描线和荧幕滤镜。 | [doc](../curation/deep-generated/shaders/Ms3XWN-Pacman_Game.md) |
| 142 | Voxel game Evolution / 把 Minecraft-like 体素游戏塞进 Shadert... | 5 | capstone | 一个把 Minecraft-like 体素游戏塞进 Shadertoy 多 pass 的工程型 shader。它用 Common 定义体素编码和世界生成，用 Buffer A 维护输入与玩家状态，用 Buffer B/C 缓存附近体素和表面高度，用 Buffer D 做体素 raycast、光照、草水天空和阴影，Image pass 再绘制背包与选择 UI。 | [doc](../curation/deep-generated/shaders/wsByWV-Voxel_game_Evolution.md) |
| 447 | Crossy Penguin [MIGJRV] / 把 Crossy Road 简化成 Shadertoy 多 p... | 5 | capstone | 一个把 Crossy Road 简化成 Shadertoy 多 pass 游戏的作品。它用 buffer texel 当作 GPGPU 状态存储，Buffer A 跑游戏逻辑和输入，Buffer B 用 SDF raymarch 渲染等距低多边形世界，Image pass 再做 UI 和最终合成。 | [doc](../curation/deep-generated/shaders/4dKXDG-Crossy_Penguin_MIGJRV_.md) |
| 630 | 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库 | 5 | reference | Cairo 风格 GLSL 2D 矢量绘图库。它在 fragment shader 中维护绘图上下文、路径距离场、渐变/纹理 source、抗锯齿 stroke/fill、变换栈和查询接口，用一个 demo 展示图表、文字、圆角矩形、曲线和发光形状。 | [doc](../curation/deep-generated/shaders/lslXW8-2D_Vector_Graphics_Library.md) |
| 643 | GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader | 5 | capstone | GPU framebuffer Tetris 状态机 shader。它把每个 Tetris 棋盘压成 bit-packed buffer 数据，用 Buffer A 更新游戏逻辑、Buffer B 处理键盘/鼠标输入，Image pass 同时显示主棋盘和大量小棋盘，是学习多 pass feedback、键盘输入和 shader 状态编码的工程样本。 | [doc](../curation/deep-generated/shaders/3dlSzs-GLSL_Auto_Tetris.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 954 | BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 98 | [doc](../curation/deep-generated/shaders/7dscD2-BattleShips.md) |
| 556 | [SH16C] Doom / 把 Doom 式地图、状态机、敌人、武器、HUD 和输入系统塞... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 97 | [doc](../curation/deep-generated/shaders/lldGDr-_SH16C_Doom.md) |
| 891 | [SH18] Humanimation / [SH18] Humanimation 是一个用硬编码动作采样... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/ltdcW7-_SH18_Humanimation_.md) |
| 359 | Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/Xs2cR1-Super_Shader_GUI_98.md) |
| 776 | Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/Xs3XW4-Commodore_64.md) |
| 952 | Hangman+Alphabet Recognizer CNN / 程序视觉效果与 shader 技法 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| 168 | [SH16C] Voxel Game / 完全在 Shadertoy 多 pass 中运行的体素游戏原型 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/MtcGDH-_SH16C_Voxel_Game.md) |
| 213 | Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/XdcGWS-Shader_Rally.md) |
| 255 | [SH17B] Pixel Shader Dungeon / 在 shader buffer 里实现的回合制像素地牢 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| 326 | Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/wtS3W3-Sunset_Drive_Unlimited.md) |
| 378 | Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/3lKyDR-Marble_Marcher_SE.md) |
| 398 | [SH16C] Contra / 多 buffer 的完整 2D 横版游戏 shader | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/XltGDr-_SH16C_Contra.md) |
| 510 | Candy Crush / 把完整消除游戏塞进 Shadertoy 多 pass 的例子 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/XdtSDH-Candy_Crush.md) |
| 137 | Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/Ms3XWN-Pacman_Game.md) |
| 142 | Voxel game Evolution / 把 Minecraft-like 体素游戏塞进 Shadert... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/wsByWV-Voxel_game_Evolution.md) |
| 447 | Crossy Penguin [MIGJRV] / 把 Crossy Road 简化成 Shadertoy 多 p... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/4dKXDG-Crossy_Penguin_MIGJRV_.md) |
| 630 | 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/lslXW8-2D_Vector_Graphics_Library.md) |
| 643 | GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/3dlSzs-GLSL_Auto_Tetris.md) |
| 723 | Procedural Swords / 完整的像素剑生成管线 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/slBXWc-Procedural_Swords.md) |
| 761 | Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/tslfWs-Rubik_s_Ball.md) |
| 456 | Fractal Explorer DOF / 交互式分形浏览器 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/MdyGRW-Fractal_Explorer_DOF.md) |
| 838 | Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | Shader 内应用、小游戏、GUI 与文字系统 | 1 | tutorial | 92 | [doc](../curation/deep-generated/shaders/lsXGzf-Input_-_Keyboard.md) |
| 116 | iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | reference | 92 | [doc](../curation/deep-generated/shaders/llySRh-iResolution_iMouse_iDate_etc.md) |
| 705 | GRIS Pause Menu / 键盘驱动的极简暂停菜单 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/3dl3RH-GRIS_Pause_Menu.md) |
| 765 | 96-bit 8x12 Font / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/Mt2GWD-96-bit_8x12_Font.md) |
| 229 | UI Test 5 / 科幻 HUD 组件实验 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/Dsf3WH-UI_Test_5.md) |
| 772 | UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/7t3fzs-UI_Test_4.md) |
| 183 | Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/msVXWD-Handwritten_Digit_Recognizer_CNN.md) |
| 201 | Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/XlcSDr-Clickable_Starfield.md) |
| 840 | Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/lsXSDn-Matrix_Rain_Shader.md) |
| 187 | vt220 coding at night edition / 复古 VT220 夜间编码 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 91 | [doc](../curation/deep-generated/shaders/XdtfzX-vt220_coding_at_night_edition.md) |
| 466 | Futuristic 3D circle / 多 pass 未来 HUD 圆环效果 | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/WsG3D3-Futuristic_3D_circle.md) |
| 600 | Inside the Matrix / 真正 3D 的 Matrix 数字雨 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4t3BWl-Inside_the_Matrix.md) |
| 125 | Wythoff explorer / Wythoff 构造交互探索器 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 91 | [doc](../curation/deep-generated/shaders/Md3yRB-Wythoff_explorer.md) |
| 597 | Ascii Art / 经典 bitmap-to-ASCII shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/lssGDj-Ascii_Art.md) |
| 890 | Shadertext proportional spacing / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | reference | 90 | [doc](../curation/deep-generated/shaders/4s3XDn-Shadertext_proportional_spacing.md) |
| 291 | glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh... | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 90 | [doc](../curation/deep-generated/shaders/XsVcDy-glyphspinner.md) |
| 523 | TextCandy / 文字特效 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4sfGRH-TextCandy.md) |
| 819 | Input - Mouse / Input - Mouse 相关的程序视觉效果 | Shader 内应用、小游戏、GUI 与文字系统 | 1 | tutorial | 89 | [doc](../curation/deep-generated/shaders/Mss3zH-Input_-_Mouse.md) |
| 886 | Pangram / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/XdXGRB-Pangram.md) |
| 650 | Relentless / 科幻高速 UI/场景 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/lss3WS-Relentless.md) |
| 154 | Interactive thinks / 带内置滑杆的交互式体积噪声 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 89 | [doc](../curation/deep-generated/shaders/Xt3SR4-Interactive_thinks.md) |
| 817 | Input - Time / 以程序几何为核心的三维 shader | Shader 内应用、小游戏、GUI 与文字系统 | 1 | tutorial | 88 | [doc](../curation/deep-generated/shaders/lsXGz8-Input_-_Time.md) |
| 118 | Oblivion radar / 纯 2D 科幻雷达界面 | Shader 内应用、小游戏、GUI 与文字系统 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4s2SRt-Oblivion_radar.md) |
| 166 | UI noise halo / UI 风格的噪声发光环 | Shader 内应用、小游戏、GUI 与文字系统 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/3tBGRm-UI_noise_halo.md) |
| 335 | quadtree 3 / 极短的 quadtree 可视化 shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 88 | [doc](../curation/deep-generated/shaders/lljSDy-quadtree_3.md) |
| 809 | runes / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/MsXSRn-runes.md) |
| 295 | synthetic aperture / 合成孔径/相控阵干涉可视化 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | reference | 88 | [doc](../curation/deep-generated/shaders/ldlSzX-synthetic_aperture.md) |
| 520 | A quine / 在黑底左上角显示一大块细小灰白文字 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/llcyD2-A_quine.md) |
| 666 | The Typist / 紧凑的字符散景 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/sd3czM-The_Typist.md) |
| 71 | Bricks Game / 完整的 Shadertoy 打砖块游戏 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 88 | [doc](../curation/deep-generated/shaders/MddGzf-Bricks_Game.md) |
| 948 | font morph / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 1 | case-study | 85 | [doc](../curation/deep-generated/shaders/ltcXzs-font_morph.md) |
| 903 | Digital Rain / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/ldccW4-Digital_Rain.md) |
| 955 | Decodering / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/cdKBWG-Decodering.md) |
| 998 | Easy Text in Shaders / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | advanced | 71 | [doc](../curation/deep-generated/shaders/dsGXDt-Easy_Text_in_Shaders.md) |

# 6. 完整作品：风格、工程组织、性能与改写

把单项技术整理成完整可读、可改、可复用的作品结构。

## 6.1 风格化插画、海报、笔触与非真实感渲染

学习如何用有限形状、线条、色板和后期构成明确风格。

### 要掌握的概念

- stylization
- palette design
- brush stroke
- NPR
- silhouette
- composition

### 练习目标

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 452 | Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》... | 5 | capstone | 一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自反馈采样、阴影和噪声 stroke 做出 4k intro 式黑白插画质感。 | [doc](../curation/deep-generated/shaders/ts2cWD-Waterfall_-_Procedural_GFX.md) |
| 465 | Painting with Code Demo / 纯 2D 程序绘画 demo | 3 | tutorial | 一个纯 2D 程序绘画 demo。它把插画拆成天空、云、山、田地和多层向日葵 field，用线段、极坐标花瓣、三角波山脉、重复格和噪声纹理逐层叠色，展示如何不用几何/模型也能写出完整风景图。 | [doc](../curation/deep-generated/shaders/dtSfzR-Painting_with_Code_Demo.md) |
| 762 | Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本 | 4 | core | Industry II (sound) 是一个“分层 2D 剪影 + 程序工业音景”的 audiovis 样本。它用简单平面求交组织远近层次，再在每层内部用 SDF 拼管道、齿轮、人物和机甲；声音侧用噪声和 echo 合成蒸汽机械感。适合作为程序动画、漫画剪影和 sound pass 的学习条目。 | [doc](../curation/deep-generated/shaders/Xd2GW3-Industry_II_sound_.md) |
| 217 | Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader | 4 | core | 一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。 | [doc](../curation/deep-generated/shaders/cljGR3-Power_Chainsaw_Man_.md) |
| 957 | 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景 | 4 | core | 80's raymarching 是一个 synthwave 网格地面和粉色落日的 raymarch 场景。Buffer A 用 SDF 平面、网格线、山脊 displacement、雾和粒子生成主画面，Image pass 再加 RGB shift、扫描线和噪声。它含 music 输入，但音频只轻微影响天空采样，主要价值是 80s 复古视觉和后处理组合。 | [doc](../curation/deep-generated/shaders/lsVSRt-80_s_raymarching.md) |
| 48 | up in the cloud sea / 分层插画云海 shader | 2 | core | 一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。 | [doc](../curation/deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) |
| 72 | Cyber Fuji 2020 / 2D SDF 复古富士山海报 | 2 | core | 一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。 | [doc](../curation/deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) |
| 127 | Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | 3 | core | 一个把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验。直线和圆弧都被映射到统一的笔画坐标，沿笔画方向用噪声纤维、鼠标可调的衰减曲线、纸面渗墨和随机污点混合颜色，生成带纸张质感的红黑水墨痕迹。 | [doc](../curation/deep-generated/shaders/ltj3Wc-Brush_Experiment_3.md) |
| 169 | Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader | 3 | core | 一个把简单 SDF 静物渲染成铅笔素描的 shader。几何由基础 SDF primitive 组合，raymarch 阶段额外检测轮廓，后处理阶段用两组斜向正弦排线按漫反射亮度控制密度，再叠加纸色、抖动和边缘暗线形成手绘效果。 | [doc](../curation/deep-generated/shaders/MsSGD1-Hand-drawn_Sketch.md) |
| 577 | KITTIES!! / 完全程序化的 2D 小猫贴纸 shader | 3 | core | 一个完全程序化的 2D 小猫贴纸 shader。它用格子随机生成猫的颜色、体型、斑纹和姿态，再用 egg、capsule、circle、heart、triangle 等 SDF 组合身体、头部、耳朵、眼睛、尾巴和描边。 | [doc](../curation/deep-generated/shaders/7lcyz8-KITTIES_.md) |
| 763 | Creepy Mountains / 很适合学习 2D 氛围剪影的样本 | 3 | core | 一个很适合学习 2D 氛围剪影的样本。它不用真实体积光，而是多次缩放采样剪影场，把遮挡图案积累成逆光雾效；树、鸟和山脊都由小函数程序化生成。 | [doc](../curation/deep-generated/shaders/Xlf3Rj-Creepy_Mountains.md) |
| 785 | Industry / 纯程序 2D 工业场景 | 3 | core | 一个纯程序 2D 工业场景。它用 hash/Voronoi 安排机械层，用齿轮、风扇、小车等距离函数生成剪影，再通过多层视差和时间推进做出复杂机器持续运转的感觉。 | [doc](../curation/deep-generated/shaders/Msf3D7-Industry.md) |
| 851 | Ohanami Stipple / 程序化自然地形或植被场景 | 3 | core | Ohanami Stipple 是一个程序化自然地形或植被场景。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它基本依靠 GLSL 程序生成… | [doc](../curation/deep-generated/shaders/4tVcWR-Ohanami_Stipple.md) |
| 926 | [SH18] Ink Drawing / [SH18] Ink Drawing 是一个以程序几何为核心的... | 3 | core | [SH18] Ink Drawing 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非… | [doc](../curation/deep-generated/shaders/MltcDB-_SH18_Ink_Drawing.md) |
| 242 | ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader | 4 | core | 一个粒子笔尖驱动的圆珠笔速写 shader。它让大量粒子沿源图像亮度梯度和法线方向游走，把连续位置连成短线段并在 buffer 中累积，最后叠加纸张噪声与暗角，生成手绘街景草图。 | [doc](../curation/deep-generated/shaders/ldtcWS-ballpoint_sketch.md) |
| 352 | Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch | 4 | core | 一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。 | [doc](../curation/deep-generated/shaders/4tySDW-Blueprint_of_the_Architekt.md) |
| 530 | For the neon style enjoyers / 程序化 synthwave 霓虹场景 | 4 | core | 一个程序化 synthwave 霓虹场景。它用 ray-plane/ray-sphere/SDF 组合三角框、玻璃球、网格地面、分形行星和远山，并通过地面反射把霓虹元素串成完整画面。 | [doc](../curation/deep-generated/shaders/ddcGW8-For_the_neon_style_enjoyers.md) |
| 868 | Cube Circle Sketch / 以程序几何为核心的三维 shader | 4 | core | Cube Circle Sketch 是一个以程序几何为核心的三维 shader。代码结构属于 image + common，主要技术线索包括 SDF / distance field、procedural noise / fbm、fractal iteration / folding、lighting / material shading。它基本依靠 G… | [doc](../curation/deep-generated/shaders/3dtBWX-Cube_Circle_Sketch.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 452 | Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》... | 风格化插画、海报、笔触与非真实感渲染 | 5 | capstone | 93 | [doc](../curation/deep-generated/shaders/ts2cWD-Waterfall_-_Procedural_GFX.md) |
| 465 | Painting with Code Demo / 纯 2D 程序绘画 demo | 风格化插画、海报、笔触与非真实感渲染 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/dtSfzR-Painting_with_Code_Demo.md) |
| 762 | Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/Xd2GW3-Industry_II_sound_.md) |
| 217 | Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/cljGR3-Power_Chainsaw_Man_.md) |
| 957 | 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lsVSRt-80_s_raymarching.md) |
| 48 | up in the cloud sea / 分层插画云海 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) |
| 72 | Cyber Fuji 2020 / 2D SDF 复古富士山海报 | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) |
| 127 | Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ltj3Wc-Brush_Experiment_3.md) |
| 169 | Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/MsSGD1-Hand-drawn_Sketch.md) |
| 577 | KITTIES!! / 完全程序化的 2D 小猫贴纸 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/7lcyz8-KITTIES_.md) |
| 763 | Creepy Mountains / 很适合学习 2D 氛围剪影的样本 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/Xlf3Rj-Creepy_Mountains.md) |
| 785 | Industry / 纯程序 2D 工业场景 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/Msf3D7-Industry.md) |
| 851 | Ohanami Stipple / 程序化自然地形或植被场景 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4tVcWR-Ohanami_Stipple.md) |
| 926 | [SH18] Ink Drawing / [SH18] Ink Drawing 是一个以程序几何为核心的... | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/MltcDB-_SH18_Ink_Drawing.md) |
| 242 | ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ldtcWS-ballpoint_sketch.md) |
| 352 | Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4tySDW-Blueprint_of_the_Architekt.md) |
| 530 | For the neon style enjoyers / 程序化 synthwave 霓虹场景 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ddcGW8-For_the_neon_style_enjoyers.md) |
| 868 | Cube Circle Sketch / 以程序几何为核心的三维 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/3dtBWX-Cube_Circle_Sketch.md) |
| 780 | deadly_halftones / 以程序几何为核心的三维 shader | 风格化插画、海报、笔触与非真实感渲染 | 5 | reference | 90 | [doc](../curation/deep-generated/shaders/MddcRr-deadly_halftones.md) |
| 543 | Balatro Background Shaders / Balatro 风格的程序化旋涡背景 | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/XXtBRr-Balatro_Background_Shaders.md) |
| 547 | Umbrellar / 2D SDF 雨伞插画 | 风格化插画、海报、笔触与非真实感渲染 | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/4t2SRh-Umbrellar.md) |
| 40 | Coastal Landscape / 完全程序绘制的梵高风海岸景观 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/fstyD4-Coastal_Landscape.md) |
| 124 | Noise Contour / 多 pass 非真实感轮廓渲染 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/MscSzf-Noise_Contour.md) |
| 298 | Miracle Snowflakes / 带程序化音乐的雪花场景 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/Xsd3zf-Miracle_Snowflakes.md) |
| 308 | Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/7dGfWW-Giant_Ventifacts_Of_Calientis_V.md) |
| 499 | Toon Cloud / 纯 2D 卡通云 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | tutorial | 88 | [doc](../curation/deep-generated/shaders/4t23RR-Toon_Cloud.md) |
| 610 | Over the Moon / 纯 2D 月夜冬林 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4s33zf-Over_the_Moon.md) |
| 784 | Brush Experiment 2 / 以程序几何为核心的三维 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/lt23D3-Brush_Experiment_2.md) |
| 45 | notebook drawings / 视频到手绘笔记本风格的后处理 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/XtVGD1-notebook_drawings.md) |
| 262 | another synthwave sunset thing / 程序化 synthwave 日落 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/tsScRK-another_synthwave_sunset_thing.md) |
| 278 | generative art deco 4 / 2D 迭代 art deco 图案 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/mds3DX-generative_art_deco_4.md) |
| 416 | [TWITCH] Sous l'ocean / Voronoi stained-glass 海底图 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/wsfXDS-_TWITCH_Sous_l_ocean.md) |
| 716 | Paper scroll / 文字、UI 或交互游戏类 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/WtjGRc-Paper_scroll.md) |
| 872 | Seigaiha Mandala / 太空、星云或天体视觉效果 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/WdtGWf-Seigaiha_Mandala.md) |
| 947 | Windows 95 / 程序化水体或海面效果 | 风格化插画、海报、笔触与非真实感渲染 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/XstXR2-Windows_95.md) |

## 6.2 大型场景组织、材质 ID、模块化与镜头

学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

### 要掌握的概念

- scene graph in code
- material id
- module function
- camera path
- debug layer
- pass budget

### 练习目标

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 6 | Rainforest / 程序化山地雨林渲染器 | 5 | capstone | 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。 | [doc](../curation/deep-generated/shaders/4ttSWf-Rainforest.md) |
| 595 | Elephant / 复杂的 procedural SDF 象群场景 | 5 | capstone | 一个复杂的 procedural SDF 象群场景。它把作品拆成背景/重投影、前景大象细节和景深 gather 三层，用大量 ellipsoid/Bezier/segment 组合动物形体，再用材质 id、ray differentials 和多种光照项完成写实渲染。 | [doc](../curation/deep-generated/shaders/4dKGWm-Elephant.md) |
| 619 | Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader | 5 | capstone | Shuto Highway 83 是一个单 pass 程序化城市/高速道路 shader。它把城市拆成规则网格 DDA、建筑包围盒 raytrace、建筑内部 SDF、全局高速路 SDF、手写天空和多机位调度，最终在一个 Image pass 里形成可持续飞行的日本都市 cine shader。适合学习大型 shader 的空间加速、场景分层和程序化道路/… | [doc](../curation/deep-generated/shaders/XdyyDV-Shuto_Highway_83.md) |
| 811 | Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层 | 5 | capstone | Space Glider 2020 VR 是一个自然景观场景，包含地形、天空或云层。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 procedural noise / fbm、fractal iteration / folding、volumetric rendering、lighting / materia… | [doc](../curation/deep-generated/shaders/MdGfDG-Space_Glider_2020_VR.md) |
| 871 | Non-Euclidean world / 以 face traversal 和 portal trans... | 5 | reference | Non-Euclidean world 是一个以 face traversal 和 portal transition 构建的非欧几里得走廊场景。Buffer A 在多个 face 之间追踪射线和相机路径，生成柱体、拱门、地形、水面、激光和光照；Image pass 再加 SSAO、outline、glow 与键盘调试层。适合作为“非欧空间”“传送门拓扑”… | [doc](../curation/deep-generated/shaders/WsXcWn-Non-Euclidean_world.md) |
| 498 | Ishigami Kouko / 大型程序化漫画角色 shader | 5 | capstone | 一个大型程序化漫画角色 shader。它用 SDF 生成头、脸、身体和头发体积，再在命中点的局部 UV 中用 2D SDF/Bezier 画出漫画线稿，鼠标交互通过 buffer feedback 存 quaternion 状态。 | [doc](../curation/deep-generated/shaders/lcV3Dt-Ishigami_Kouko.md) |
| 830 | Wonderland / 单 pass SDF 童话 diorama | 5 | capstone | 一个单 pass SDF 童话 diorama。它用大量对象级 SDF 函数搭建 Alice/Wonderland 场景，通过 portal plane 在前景世界和传送门世界之间切换，并用 bounding-box bitmask、材质分支、soft shadow、AO、fresnel 和 glow 维持复杂画面。 | [doc](../curation/deep-generated/shaders/W3fBR7-Wonderland.md) |
| 63 | Planet Shadertoy / 程序化行星飞行 demo | 5 | capstone | 一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。 | [doc](../curation/deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) |
| 155 | Ladybug / 高度手工建模的 IQ 微距 SDF 场景 | 5 | capstone | 一个高度手工建模的 IQ 微距 SDF 场景。它用 ellipsoid、capsule/line、smooth boolean 和实例化草叶构建瓢虫、蘑菇、苔藓和草地，Buffer A 完成 raymarch、材质和光照，Image pass 再按深度做大光圈景深，得到自然摄影感的瓢虫蘑菇画面。 | [doc](../curation/deep-generated/shaders/4tByz3-Ladybug.md) |
| 436 | Green Field Diorama / 多 pass 的 stylized SDF diorama | 5 | reference | 一个多 pass 的 stylized SDF diorama。它把树、草、土块、水坑和石头都写成距离场，并通过独立水体 marching、材质 id 着色、bloom 与 ACES tonemap 得到玩具模型感的绿色小场景。 | [doc](../curation/deep-generated/shaders/7dSGW1-Green_Field_Diorama.md) |
| 496 | Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas... | 5 | reference | 一个把多个 Shadertoy 天气/天空/海面技巧拼成单 pass 的环境系统。当前画面是海面日出，但代码内部实际包含大气散射、云层、海面反射、月亮、星空、极光、彩虹、雨雪和烟花等模块。 | [doc](../curation/deep-generated/shaders/cdlyWr-Imposter_Syndrome.md) |
| 665 | On the salt lake / 单 pass SDF 人物步行动画 | 5 | reference | On the salt lake 是一个单 pass SDF 人物步行动画。它把关键帧骨架、胶囊肢体、椭球头身、背包道具和程序盐湖地面全部写在 GLSL 中，通过关节点插值和局部坐标系完成步态与装备随动。适合学习 SDF 角色如何用少量骨骼点和基础形体搭出可读的人物动画。 | [doc](../curation/deep-generated/shaders/fsXcR8-On_the_salt_lake.md) |
| 726 | ValleyRace / 面向速度感的多 pass 程序场景 | 5 | reference | ValleyRace 是一个面向速度感的多 pass 程序场景。它把峡谷地形、UFO SDF、相机追逐路径和 motion blur 拆成主渲染/模糊/后处理三层。相比“单张峡谷图”，它更值得学习的是镜头编排和后处理如何放大飞行速度。 | [doc](../curation/deep-generated/shaders/MlKGWK-ValleyRace.md) |
| 757 | Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景 | 5 | reference | 一个单 pass 高复杂度 SDF 电影场景。它用大量基础距离体组合出 Alien 风格驾驶舱、座椅和机械管线，通过 bounding early return 控制成本，再用雾、AO、shadow、SSS 近似、颗粒和相机动画塑造暗色科幻氛围。 | [doc](../curation/deep-generated/shaders/mdB3Rh-Alien_Space_Jockey.md) |
| 836 | You Are Here / 程序化沙发静物场景 | 5 | reference | You Are Here 是一个程序化沙发静物场景，用 SDF 搭出橙色沙发和木平台，再用风格化云背景和多 bounce 累积渲染得到 4k executable graphics 的成片质感。知识库中它适合作为“复杂 SDF 家具建模”“程序布料皱褶”“小型 path traced still life”的参考，而不是简单云或抽象纹理条目。 | [doc](../curation/deep-generated/shaders/fdSGRy-You_Are_Here.md) |
| 879 | Space Race / 大型单 pass 太空赛车 raymarch shader | 5 | reference | 一个大型单 pass 太空赛车 raymarch shader。它用 path() 驱动赛道和相机，用 SDF/DE 写出车体、分形赛道、隧道和发光管，并在 raymarch() 中叠加一次反射、glow trap、星空、行星和 HUD，是学习复杂实时程序场景组织方式的参考。 | [doc](../curation/deep-generated/shaders/XtfGzj-Space_Race.md) |
| 883 | [SIG15] Eve Arrives / [SIG15] Eve Arrives 是一个程序化自然地形或... | 5 | reference | [SIG15] Eve Arrives 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、lighting / material shading。它还会采样 te… | [doc](../curation/deep-generated/shaders/llsXRX-_SIG15_Eve_Arrives.md) |
| 960 | I've seen... / 太空、星云或天体视觉效果 | 5 | reference | I've seen... 是一个太空、星云或天体视觉效果。代码结构属于 buffer + image，主要技术线索包括 lighting / material shading、path tracing / ray tracing、texture / media sampling。它还会采样 musicstream、texture 等外部输入资源。在知识库中… | [doc](../curation/deep-generated/shaders/ll3fz4-I_ve_seen.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 6 | Rainforest / 程序化山地雨林渲染器 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/4ttSWf-Rainforest.md) |
| 595 | Elephant / 复杂的 procedural SDF 象群场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/4dKGWm-Elephant.md) |
| 619 | Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/XdyyDV-Shuto_Highway_83.md) |
| 811 | Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/MdGfDG-Space_Glider_2020_VR.md) |
| 871 | Non-Euclidean world / 以 face traversal 和 portal trans... | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/WsXcWn-Non-Euclidean_world.md) |
| 498 | Ishigami Kouko / 大型程序化漫画角色 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/lcV3Dt-Ishigami_Kouko.md) |
| 830 | Wonderland / 单 pass SDF 童话 diorama | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/W3fBR7-Wonderland.md) |
| 63 | Planet Shadertoy / 程序化行星飞行 demo | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) |
| 155 | Ladybug / 高度手工建模的 IQ 微距 SDF 场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/4tByz3-Ladybug.md) |
| 436 | Green Field Diorama / 多 pass 的 stylized SDF diorama | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/7dSGW1-Green_Field_Diorama.md) |
| 496 | Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas... | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/cdlyWr-Imposter_Syndrome.md) |
| 665 | On the salt lake / 单 pass SDF 人物步行动画 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/fsXcR8-On_the_salt_lake.md) |
| 726 | ValleyRace / 面向速度感的多 pass 程序场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/MlKGWK-ValleyRace.md) |
| 757 | Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/mdB3Rh-Alien_Space_Jockey.md) |
| 836 | You Are Here / 程序化沙发静物场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/fdSGRy-You_Are_Here.md) |
| 879 | Space Race / 大型单 pass 太空赛车 raymarch shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/XtfGzj-Space_Race.md) |
| 883 | [SIG15] Eve Arrives / [SIG15] Eve Arrives 是一个程序化自然地形或... | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/llsXRX-_SIG15_Eve_Arrives.md) |
| 960 | I've seen... / 太空、星云或天体视觉效果 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/ll3fz4-I_ve_seen.md) |
| 256 | Turn n' Burn / 多 pass 飞行演示 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 93 | [doc](../curation/deep-generated/shaders/MlscWX-Turn_n_Burn.md) |
| 500 | Venice / 夜间运河城市 SDF 场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/MdXGW2-Venice.md) |
| 95 | Meta CRT / 把复古电脑屏幕、CRT 材质和电影级后处理打包在 Shader... | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/4dlyWX-Meta_CRT.md) |
| 115 | Greek Temple / 程序希腊神庙场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/ldScDh-Greek_Temple.md) |
| 128 | Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/WlKXzm-Orbital_Megastructure.md) |
| 208 | Tokyo / 雨夜东京街景 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/Xtf3zn-Tokyo.md) |
| 257 | Homeward / 多 pass 峡谷飞行短片 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/Xllfzl-Homeward.md) |
| 327 | Morning Commute / 清晨列车通勤场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/wdKBz1-Morning_Commute.md) |
| 524 | The Popular Shader / demoscene 风格的机器人舞台 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/XdB3Dw-The_Popular_Shader.md) |
| 545 | M-O (from Wall-E) / 无贴图 SDF 角色场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | core | 92 | [doc](../curation/deep-generated/shaders/WdVfRc-M-O_from_Wall-E_.md) |
| 19 | Tribute - Journey! / Journey 风格的程序化沙漠场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md) |
| 119 | English Lane / 无限英式乡间小路场景系统 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/fsXXzX-English_Lane.md) |
| 182 | Red Crash - Procedural GFX / 程序化科幻坠毁场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md) |
| 678 | Piano / 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 91 | [doc](../curation/deep-generated/shaders/ldl3zN-Piano.md) |
| 85 | Skyline / 程序化 SDF 城市生成器 | 大型场景组织、材质 ID、模块化与镜头 | 4 | case-study | 90 | [doc](../curation/deep-generated/shaders/XtsSWs-Skyline.md) |
| 230 | Abstract Terrain Objects / 抽象科幻地形装置 shader | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ttXGWH-Abstract_Terrain_Objects.md) |
| 332 | Columns and Lights / 程序化地下柱廊 raymarch | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/lsf3zr-Columns_and_Lights.md) |
| 358 | Alien corridor / 多 pass 异星有机走廊 | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4slyRs-Alien_corridor.md) |
| 537 | Industrial Complex / 重复工业走廊 raymarch 场景 | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MtdSWS-Industrial_Complex.md) |
| 596 | Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4df3DS-Infinite_City.md) |
| 865 | Rainy London / 太空、星云或天体视觉效果 | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XdSGDc-Rainy_London.md) |
| 29 | Selfie Girl / 复杂的程序化角色 SDF shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 90 | [doc](../curation/deep-generated/shaders/WsSBzh-Selfie_Girl.md) |
| 101 | Tree in the wind / 全程序的风中树场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 90 | [doc](../curation/deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) |
| 353 | Surfer Boy / 为固定镜头精心建模的多 pass SDF 卡通人物场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 90 | [doc](../curation/deep-generated/shaders/ldd3DX-Surfer_Boy.md) |
| 673 | Matroshka! / 音频生成或音画同步 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 90 | [doc](../curation/deep-generated/shaders/XlcSzM-Matroshka_.md) |
| 852 | Glow City / 火焰、能量或发光体效果 | 大型场景组织、材质 ID、模块化与镜头 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XlsyWB-Glow_City.md) |
| 878 | Morning city / Morning city 相关的程序视觉效果 | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/XsBSRG-Morning_city.md) |
| 83 | Enscape Cube / 海面体积云与漂浮立方体的综合渲染器 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 88 | [doc](../curation/deep-generated/shaders/4dSBDt-Enscape_Cube.md) |

## 6.3 性能、压缩表达、Code Golf 与 Demoscene 技巧

学习短代码、高性价比近似、循环预算和视觉错觉。

### 要掌握的概念

- code golf
- loop budget
- cheap approximation
- macro
- demoscene
- visual illusion

### 练习目标

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 557 | MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader | 5 | reference | 一个 4KiB intro 风格的紫色霓虹山脉飞行 shader。它先在两个 buffer 中缓存不同尺度的 fbm，再在 Image pass 里按音乐时间线渲染高度场山脉、网格地面、太阳、行星、城市和内侧发光山体。 | [doc](../curation/deep-generated/shaders/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md) |
| 721 | Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g... | 4 | reference | Primitive Portrait 是一个用少量多面体和路径追踪阴影生成肖像的 executable graphics shader。它的画面看起来像灰泥墙上的人像摄影，但实现方式是把一组 icosahedron/dodecahedron/octahedron SDF 摆放到特定位置，让光照和阴影在墙面上合成肖像。知识库中应把它作为“用几何投影/阴影编码… | [doc](../curation/deep-generated/shaders/ts2cWm-Primitive_Portrait.md) |
| 645 | [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader | 5 | reference | Pico-8 风格 4k intro 时间轴 shader。它用整数编码像素字体和 16 色调色板做 intro/outro，用节拍变量驱动 glitch、wave、palette 量化和 KIFS/SDF 盒子场景，是学习 demoscene 时间轴编排与极简代码压缩的参考。 | [doc](../curation/deep-generated/shaders/7lcczj-_4k_Fantasy_Escape.md) |
| 746 | One Way Trip / 太空、星云或天体视觉效果 | 5 | reference | One Way Trip 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、fractal iteration / folding、lighting / material shading。它还会采样 musi… | [doc](../curation/deep-generated/shaders/WlSSWV-One_Way_Trip.md) |
| 869 | [4k] The vanishing of Ashlar / [4k] The vanishing of Ashlar 是一... | 5 | reference | [4k] The vanishing of Ashlar 是一个[4k] The vanishing of Ashlar 相关的程序视觉效果。代码结构属于 buffer + image，主要技术线索包括 lighting / material shading、path tracing / ray tracing、postprocess / screen f… | [doc](../curation/deep-generated/shaders/3sBBRK-_4k_The_vanishing_of_Ashlar.md) |
| 399 | [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt... | 5 | capstone | 一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。 | [doc](../curation/deep-generated/shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) |
| 815 | Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 3 | case-study | 一个 code golf 风格的体积环面风暴样本。它适合学习如何用极少变量把 torus 距离、湍流扰动、体积累积和色相变化压在一个 march 循环里。 | [doc](../curation/deep-generated/shaders/tcccRl-Stormy_Torus_527_.md) |
| 508 | [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader | 4 | case-study | 一个 4k/比赛风格的地狱隧道飞行 shader。它用纹理驱动路径、重复单元和短循环体积步进，生成红色矿车通道的速度感。 | [doc](../curation/deep-generated/shaders/Ms2fWW-_SH17B_HellCarting.md) |
| 575 | Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader | 4 | case-study | 一个 4KB demo 风格的时间编排 raymarch shader。它用极坐标重复、镜像折叠、cube-cross 差集和扭转管道构成抽象几何，并在距离函数里累积 glow，再用 glitch 段落和暗色 vignette 形成 mist demo 片段。 | [doc](../curation/deep-generated/shaders/wdBGWD-Mist_by_Ohno_-_part2.md) |
| 184 | Then and Before - PC4k by Altair / PC 4k intro 式的程序化废墟城市 shader | 5 | capstone | 一个 PC 4k intro 式的程序化废墟城市 shader。它用压缩的距离场函数生成灰阶城市、悬浮核心和破损细节，并把音乐/时间作为镜头推进的一部分；本地单帧偏暗，但源码和缩略图显示其目标是叙事型 demo 场景。 | [doc](../curation/deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) |
| 270 | in my crawl space / 4k intro 移植的灰度通道 raymarch shader | 5 | capstone | 一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。 | [doc](../curation/deep-generated/shaders/ttlXRf-in_my_crawl_space.md) |
| 297 | Reclaim the streets / live-coded 正交城市 morph shader | 5 | capstone | 一个 live-coded 正交城市 morph shader。它用压缩的 SDF box、环形和折叠重复结构构造街道、路灯、建筑与有机藤蔓，并用时间驱动城市被自然结构侵入/重塑的 demoscene 转场。 | [doc](../curation/deep-generated/shaders/fdSGWw-Reclaim_the_streets.md) |
| 792 | Aurora [399 chars] / 极短 volumetric godray 参考 | 2 | case-study | 一个极短 volumetric godray 参考。它用少量 raymarch 步进、blue noise 抖动和相位色彩函数，快速制造彩色棱镜极光。 | [doc](../curation/deep-generated/shaders/M3dSzs-Aurora_399_chars_.md) |
| 529 | Enter The Matrix [399 chars] / 399 字符 Matrix 隧道 | 3 | case-study | 一个 399 字符 Matrix 隧道。它把 3D 空间折叠成推进中的离散字符网格，用纹理 alpha 作为字形遮罩，再沿射线累积绿色发光字符。 | [doc](../curation/deep-generated/shaders/cl3XRX-Enter_The_Matrix_399_chars_.md) |
| 328 | 20210930_CLUB-CAVE-09 / 现场 live-coded 的反馈路径追踪洞穴 | 4 | case-study | 一个现场 live-coded 的反馈路径追踪洞穴。它用盒体相交和递归式空间切分生成块状隧道，再用红白发光材质、随机反射和上一帧反馈累积，形成噪点丰富的俱乐部视觉场景。 | [doc](../curation/deep-generated/shaders/ss3SD8-20210930_CLUB-CAVE-09.md) |
| 380 | [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo... | 4 | case-study | 一个 Twitch live coding 产物的 Mandelbox 分形飞行 shader。它用压缩的 raymarch/距离场函数生成黑蓝色管廊和金色分形核心，再通过发光、雾和后处理制造高速穿梭的 demoscene 视觉。 | [doc](../curation/deep-generated/shaders/3lyXDm-_TWITCH_Mandelbox_Sweeper.md) |
| 419 | [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting... | 4 | case-study | 一个 live coding 风格的发光纤维 raycasting shader。它把空间中的许多局部平面当作纤维截面，沿时间函数弯曲纤维曲线，并用多次时间/焦距采样制造运动模糊和景深，最终得到灰阶发光丝束。 | [doc](../curation/deep-generated/shaders/md2GWW-_In_rcia_2022_Glowing_Fibers.md) |
| 598 | AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF | 4 | case-study | 一个 code-golf 风格 Utah teapot SDF。它把茶壶轮廓压进整数数组，再用少量宏解码距离函数、raymarch、法线、阴影和红色材质。 | [doc](../curation/deep-generated/shaders/XsSGzG-AsciiArt_Teapot_-_1117ch.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 557 | MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md) |
| 721 | Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/ts2cWm-Primitive_Portrait.md) |
| 645 | [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/7lcczj-_4k_Fantasy_Escape.md) |
| 746 | One Way Trip / 太空、星云或天体视觉效果 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 91 | [doc](../curation/deep-generated/shaders/WlSSWV-One_Way_Trip.md) |
| 869 | [4k] The vanishing of Ashlar / [4k] The vanishing of Ashlar 是一... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 91 | [doc](../curation/deep-generated/shaders/3sBBRK-_4k_The_vanishing_of_Ashlar.md) |
| 399 | [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 90 | [doc](../curation/deep-generated/shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) |
| 815 | Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 3 | case-study | 89 | [doc](../curation/deep-generated/shaders/tcccRl-Stormy_Torus_527_.md) |
| 508 | [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 89 | [doc](../curation/deep-generated/shaders/Ms2fWW-_SH17B_HellCarting.md) |
| 575 | Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 89 | [doc](../curation/deep-generated/shaders/wdBGWD-Mist_by_Ohno_-_part2.md) |
| 184 | Then and Before - PC4k by Altair / PC 4k intro 式的程序化废墟城市 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 89 | [doc](../curation/deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) |
| 270 | in my crawl space / 4k intro 移植的灰度通道 raymarch shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 89 | [doc](../curation/deep-generated/shaders/ttlXRf-in_my_crawl_space.md) |
| 297 | Reclaim the streets / live-coded 正交城市 morph shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 89 | [doc](../curation/deep-generated/shaders/fdSGWw-Reclaim_the_streets.md) |
| 792 | Aurora [399 chars] / 极短 volumetric godray 参考 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/M3dSzs-Aurora_399_chars_.md) |
| 529 | Enter The Matrix [399 chars] / 399 字符 Matrix 隧道 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/cl3XRX-Enter_The_Matrix_399_chars_.md) |
| 328 | 20210930_CLUB-CAVE-09 / 现场 live-coded 的反馈路径追踪洞穴 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/ss3SD8-20210930_CLUB-CAVE-09.md) |
| 380 | [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/3lyXDm-_TWITCH_Mandelbox_Sweeper.md) |
| 419 | [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/md2GWW-_In_rcia_2022_Glowing_Fibers.md) |
| 598 | AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/XsSGzG-AsciiArt_Teapot_-_1117ch.md) |
| 902 | Microraymarcher (156 chars) / 以程序几何为核心的三维 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 87 | [doc](../curation/deep-generated/shaders/DlBcz1-Microraymarcher_156_chars_.md) |
| 531 | Rocaille [200] / 200 字符级别的抽象光流 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 86 | [doc](../curation/deep-generated/shaders/WXyczK-Rocaille_200_.md) |
| 622 | Plasma [238] / 短代码 plasma 能量球案例 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 86 | [doc](../curation/deep-generated/shaders/WfS3Dd-Plasma_238_.md) |
| 105 | Singularity [381] / 极短公式写成的旋转黑洞视觉 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/3csSWB-Singularity_381_.md) |
| 246 | Sunset [280] / 极短代码的日落云带 raymarch shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/wXjSRt-Sunset_280_.md) |
| 249 | Accretion [312] / 312 字符短码风格的吸积盘 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/WcKXDV-Accretion_312_.md) |
| 260 | Origami [318] / 318 字符级别的软阴影纸片 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/ctGyWK-Origami_318_.md) |
| 485 | Shield [284] / 极短的科幻 hex shield shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/cltfRf-Shield_284_.md) |
| 497 | Dark Transit / 极短的低步数隧道 raymarch | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/WcdczB-Dark_Transit.md) |
| 667 | Waveform [315] / 极短的霓虹波形 raymarch | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/Wcc3z2-Waveform_315_.md) |
| 161 | Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 86 | [doc](../curation/deep-generated/shaders/cdG3Wd-Dust_417_Chars_.md) |
| 725 | kbmarcher genuary14 2024 / 以程序几何为核心的三维 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 85 | [doc](../curation/deep-generated/shaders/lcfXD8-kbmarcher_genuary14_2024.md) |
| 252 | Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/msjXRK-Cosmic_256_Chars_.md) |
| 406 | glowingMarblingBlack / 极短的黑白 marbling 片元 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/WtdXR8-glowingMarblingBlack.md) |
| 89 | Starship [320] / 320/512 字符风格的飞船残骸发光轨迹 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 82 | [doc](../curation/deep-generated/shaders/l3cfW4-Starship_320_.md) |
| 73 | [2TC 15] Mystery Mountains / 极限压缩的程序化山脉 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 82 | [doc](../curation/deep-generated/shaders/llsGW7-_2TC_15_Mystery_Mountains.md) |
| 32 | Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 80 | [doc](../curation/deep-generated/shaders/XXyGzh-Zippy_Zaps_394_Chars_.md) |
| 5 | Creation by Silexars / 极简 demoscene 风格的抽象光学 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 68 | [doc](../curation/deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) |

## 6.4 复刻、致敬、完整 demo 与工程案例

学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。

### 要掌握的概念

- remake
- tribute
- timeline
- compressed asset
- procedural scene
- demo production

### 练习目标

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 144 | Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We... | 5 | capstone | 一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它没有传统贴图资源，而是在多个 buffer 中生成纹理、序列化地图、处理输入/碰撞、烘焙 lightmap、ray trace brush 几何、ray march 实体与粒子，最后用 Image pass 合成控制台、HUD、运动模糊和 CRT 风格的第一人… | [doc](../curation/deep-generated/shaders/lsKfWd-Quake_Introduction.md) |
| 280 | [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader | 5 | capstone | 一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。 | [doc](../curation/deep-generated/shaders/4ldGz4-_SH16B_Speed_Drive_80.md) |
| 375 | E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader | 5 | capstone | 一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。 | [doc](../curation/deep-generated/shaders/lsSXzD-E1M1_-_Hangar.md) |
| 471 | [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader | 5 | capstone | 一个时间轴驱动的程序化科幻短片 shader。它用 SDF 建模无人机，用 cue 系统编排飞入、威胁、扫描和飞离镜头，并用多层 stack raymarch 处理复杂金属外壳与发光部件。 | [doc](../curation/deep-generated/shaders/XtfXDN-_SIG15_Oblivion.md) |
| 534 | Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻 | 5 | capstone | 一个 ShaderToy 版 Unreal 1998 intro 复刻。它把城堡关卡 brush 转成大规模 SDF/CSG，配合程序化砖墙、旗帜、火焰、云层和手写飞行镜头，重建复古游戏开场。 | [doc](../curation/deep-generated/shaders/ls2SDD-Unreal_Intro.md) |
| 593 | SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器 | 5 | reference | 一个音画同步的 ZX Spectrum loader 模拟器。Image pass 用压缩字体和字符流重建装载画面、滚动文字、编辑器和 CRT 后处理；Sound pass 用三通道 AY 芯片模型合成复古音乐。 | [doc](../curation/deep-generated/shaders/XlBGz3-SHTOY128.md) |
| 631 | [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader | 5 | capstone | Fight Club 结尾音画场景 shader。它把室内 SDF、窗外 2D 城市、程序爆炸、人物剪影、字幕、画面震动和程序音轨组合在一个时间轴里，形成完整电影片段式 shader。 | [doc](../curation/deep-generated/shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md) |
| 699 | 20240331_Brainfiller / 20240331_Brainfiller 更适合归档为“程序化... | 5 | capstone | 20240331_Brainfiller 更适合归档为“程序化 demo scene / 4k intro 级 shader”。复刻时应先复用 cell traversal + 随机材质生成 + 单 buffer accumulation，而不是从普通 raymarch 场景入手。声音部分可作为 Shadertoy mainSound 结构参考，尤其是按 … | [doc](../curation/deep-generated/shaders/lctGRB-20240331_Brainfiller.md) |
| 526 | Terminator / 图像压缩和 FM 音乐合成组合 shader | 5 | reference | 一个图像压缩和 FM 音乐合成组合 shader。它把 Terminator 肖像压缩成浮点块常量，再通过去块、调色、红眼、噪声失真和同步音轨做成完整 audiovisual demo。 | [doc](../curation/deep-generated/shaders/MdSXzG-Terminator.md) |
| 52 | [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻 | 5 | capstone | 一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。 | [doc](../curation/deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) |
| 300 | starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN... | 4 | capstone | 一个 Shadertoy demoscene intro。它用时间驱动的平面相交和暗色几何通道生成视觉，用 bitmap 函数绘制 AND'14 标志，并在 sound pass 中实现鼓、贝斯、lead 和滤波压缩的完整电子音乐。 | [doc](../curation/deep-generated/shaders/4sSSWz-starDust.md) |
| 901 | The Exorcist / 以程序几何为核心的三维 shader | 4 | reference | The Exorcist 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它基本依靠 GLS… | [doc](../curation/deep-generated/shaders/ftGSDV-The_Exorcist.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 144 | Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We... | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/lsKfWd-Quake_Introduction.md) |
| 280 | [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/4ldGz4-_SH16B_Speed_Drive_80.md) |
| 375 | E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/lsSXzD-E1M1_-_Hangar.md) |
| 471 | [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/XtfXDN-_SIG15_Oblivion.md) |
| 534 | Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻 | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/ls2SDD-Unreal_Intro.md) |
| 593 | SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器 | 复刻、致敬、完整 demo 与工程案例 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/XlBGz3-SHTOY128.md) |
| 631 | [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md) |
| 699 | 20240331_Brainfiller / 20240331_Brainfiller 更适合归档为“程序化... | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/lctGRB-20240331_Brainfiller.md) |
| 526 | Terminator / 图像压缩和 FM 音乐合成组合 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/MdSXzG-Terminator.md) |
| 52 | [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻 | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) |
| 300 | starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN... | 复刻、致敬、完整 demo 与工程案例 | 4 | capstone | 90 | [doc](../curation/deep-generated/shaders/4sSSWz-starDust.md) |
| 901 | The Exorcist / 以程序几何为核心的三维 shader | 复刻、致敬、完整 demo 与工程案例 | 4 | reference | 90 | [doc](../curation/deep-generated/shaders/ftGSDV-The_Exorcist.md) |

# 附录 A：全部 Shader 按原始热度序号排列

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 1 | Seascape / 完全程序生成的海面 shader | 水体与海面 | 3 | core | 98 | [doc](../curation/deep-generated/shaders/Ms2SD1-Seascape.md) |
| 2 | Raymarching - Primitives / SDF/raymarching 基元图鉴 | SDF 基元、布尔组合与 Raymarching | 2 | reference | 100 | [doc](../curation/deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) |
| 3 | Clouds / 基于 fbm 密度场的体积云 raymarcher | 云、雾、烟与体积积分 | 3 | core | 94 | [doc](../curation/deep-generated/shaders/XslGRr-Clouds.md) |
| 4 | Protean clouds / 完全程序化的三维体积云/星云 shader | 云、雾、烟与体积积分 | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/3l23Rh-Protean_clouds.md) |
| 5 | Creation by Silexars / 极简 demoscene 风格的抽象光学 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 68 | [doc](../curation/deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) |
| 6 | Rainforest / 程序化山地雨林渲染器 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/4ttSWf-Rainforest.md) |
| 7 | Star Nest / 体积化的 kaliset 分形星云 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XlfGRj-Star_Nest.md) |
| 8 | Heartfelt / 屏幕空间雨窗 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 93 | [doc](../curation/deep-generated/shaders/ltffzl-Heartfelt.md) |
| 9 | Shader Art Coding Introduction / shader art 入门型发光图案 | 坐标系统、时间驱动与调色 | 1 | tutorial | 99 | [doc](../curation/deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) |
| 10 | Fractal Land / 卡通化分形飞行场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/XsBXWt-Fractal_Land.md) |
| 11 | expansive reaction-diffusion / 多 buffer 反应扩散系统 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) |
| 12 | Cube lines / 可配置的发光线条立方体 shader | 相机射线与解析几何求交 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/NslGRN-Cube_lines.md) |
| 13 | Happy Jumping / 用 SDF 搭出的软体卡通角色动画 | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 82 | [doc](../curation/deep-generated/shaders/3lsSzf-Happy_Jumping.md) |
| 14 | Flame / 简洁的距离场火焰 shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 87 | [doc](../curation/deep-generated/shaders/MdX3zr-Flame.md) |
| 15 | Snail / 高度完整的程序化微距自然场景 | 半透明、次表面散射与有机材质 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/ld3Gz2-Snail.md) |
| 16 | Playing marble / 玻璃弹珠/大理石球 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 86 | [doc](../curation/deep-generated/shaders/MtX3Ws-Playing_marble.md) |
| 17 | The Drive Home / 雨夜驾驶镜头 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | case-study | 89 | [doc](../curation/deep-generated/shaders/MdfBRX-The_Drive_Home.md) |
| 18 | Elevated / 程序化山地飞行场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/MdX3Rr-Elevated.md) |
| 19 | Tribute - Journey! / Journey 风格的程序化沙漠场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md) |
| 20 | Voxel Edges / 体素边缘检测 shader | 体素、网格遍历与离散空间 | 3 | core | 84 | [doc](../curation/deep-generated/shaders/4dfGzs-Voxel_Edges.md) |
| 21 | Plasma Globe / 程序化等离子球 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 85 | [doc](../curation/deep-generated/shaders/XsjXRm-Plasma_Globe.md) |
| 22 | Hash without Sine / 跨平台 hash 函数工具 shader | Hash、随机、噪声与 fBM | 2 | reference | 97 | [doc](../curation/deep-generated/shaders/4djSRW-Hash_without_Sine.md) |
| 23 | Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 82 | [doc](../curation/deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) |
| 24 | Auroras / 全程序极光 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XtGGRt-Auroras.md) |
| 25 | 2D Clouds / 轻量 2D 程序云 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 87 | [doc](../curation/deep-generated/shaders/4tdSWr-2D_Clouds.md) |
| 26 | Multiscale MIP Fluid / 实验性多尺度流体模拟 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 86 | [doc](../curation/deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) |
| 27 | Very fast procedural ocean / 追求速度的程序海面 shader | 水体与海面 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) |
| 28 | fractal pyramid / 短小的分形 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 82 | [doc](../curation/deep-generated/shaders/tsXBzS-fractal_pyramid.md) |
| 29 | Selfie Girl / 复杂的程序化角色 SDF shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 90 | [doc](../curation/deep-generated/shaders/WsSBzh-Selfie_Girl.md) |
| 30 | The Universe Within / 音乐响应的抽象网络飞行 shader | 音频、鼠标、键盘与交互控制 | 3 | core | 86 | [doc](../curation/deep-generated/shaders/lscczl-The_Universe_Within.md) |
| 31 | [NV15] Space Curvature / 空间弯曲主题的科幻 shader | 星空、星云、行星与宇宙尺度 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) |
| 32 | Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 80 | [doc](../curation/deep-generated/shaders/XXyGzh-Zippy_Zaps_394_Chars_.md) |
| 33 | spilled / 快速反馈式流体 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/MsGSRd-spilled.md) |
| 34 | GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集 | 坐标系统、时间驱动与调色 | 1 | tutorial | 99 | [doc](../curation/deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) |
| 35 | Paint streams / 像素粒子追踪的保守流体/颜料流 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/WtfyDj-Paint_streams.md) |
| 36 | [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | PBR、BRDF、粗糙度与金属度 | 3 | tutorial | 100 | [doc](../curation/deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| 37 | Sirenian Dawn / 程序化外星黎明地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 88 | [doc](../curation/deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) |
| 38 | Simplicity Galaxy / 音乐响应的分形星云 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 84 | [doc](../curation/deep-generated/shaders/MslGWN-Simplicity_Galaxy.md) |
| 39 | Perspex Web Lattice / 二阶 Voronoi 高度场晶格 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/Mld3Rn-Perspex_Web_Lattice.md) |
| 40 | Coastal Landscape / 完全程序绘制的梵高风海岸景观 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/fstyD4-Coastal_Landscape.md) |
| 41 | Warping - procedural 2 / IQ 的 domain warping 教学型 shader | Hash、随机、噪声与 fBM | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) |
| 42 | Cloud Ten / 低空穿越云海的体积云 shader | 云、雾、烟与体积积分 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XtS3DD-Cloud_Ten.md) |
| 43 | Palettes / 余弦调色板公式演示 shader | 坐标系统、时间驱动与调色 | 1 | tutorial | 98 | [doc](../curation/deep-generated/shaders/ll2GD3-Palettes.md) |
| 44 | Hex Glitch / 复杂的六边形故障/干扰 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/lfscD7-Hex_Glitch.md) |
| 45 | notebook drawings / 视频到手绘笔记本风格的后处理 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/XtVGD1-notebook_drawings.md) |
| 46 | Volumetric explosion / 球形体积爆炸 shader | 火焰、极光、闪电、等离子与能量线 | 4 | core | 88 | [doc](../curation/deep-generated/shaders/lsySzd-Volumetric_explosion.md) |
| 47 | VolumetricIntegration / 参与介质体积积分教学 shader | 云、雾、烟与体积积分 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/XlBSRz-VolumetricIntegration.md) |
| 48 | up in the cloud sea / 分层插画云海 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) |
| 49 | 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader | SDF 基元、布尔组合与 Raymarching | 4 | case-study | 86 | [doc](../curation/deep-generated/shaders/cs2GWD-20221105_inercia_intended_one.md) |
| 50 | Music - Pirates / 以程序音乐为核心的 shader | 音频、鼠标、键盘与交互控制 | 4 | case-study | 90 | [doc](../curation/deep-generated/shaders/ldXXDj-Music_-_Pirates.md) |
| 51 | Goo / 半透明黏液材质 shader | 半透明、次表面散射与有机材质 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lllBDM-Goo.md) |
| 52 | [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻 | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) |
| 53 | Octagrams / 短小的 octagram/arabesque 风格 rayma... | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/tlVGDt-Octagrams.md) |
| 54 | Lover 2 / 多 buffer 的生成式一笔画曲线 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/ssjyWc-Lover_2.md) |
| 55 | Volcanic / 外星火山地形 shader | 地形、山谷、沙漠与自然场景 | 5 | capstone | 93 | [doc](../curation/deep-generated/shaders/XsX3RB-Volcanic.md) |
| 56 | Tileable Water Caustic / 极简可平铺水下焦散 shader | 水体与海面 | 2 | core | 91 | [doc](../curation/deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) |
| 57 | Hell / 体积地狱/火焰云 shader | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/MdfGRX-Hell.md) |
| 58 | Cubescape / 音乐响应的圆角方块地景 shader | 体素、网格遍历与离散空间 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/Msl3Rr-Cubescape.md) |
| 59 | Gargantua With HDR Bloom / 四 pass 的 Gargantua 黑洞复刻 shader | 星空、星云、行星与宇宙尺度 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) |
| 60 | Chimera's Breath / 带 vorticity confinement 的实时 2D... | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 92 | [doc](../curation/deep-generated/shaders/4tGfDW-Chimera_s_Breath.md) |
| 61 | Main Sequence Star / 音乐响应的程序化恒星 | 星空、星云、行星与宇宙尺度 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/4dXGR4-Main_Sequence_Star.md) |
| 62 | Ether / 极简体积距离场练习 | 云、雾、烟与体积积分 | 3 | case-study | 84 | [doc](../curation/deep-generated/shaders/MsjSW3-Ether.md) |
| 63 | Planet Shadertoy / 程序化行星飞行 demo | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) |
| 64 | Geodesic tiling / 基于二十面体折叠的球面测地线铺砖 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/llVXRd-Geodesic_tiling.md) |
| 65 | Dry ice 2 / 完整的干冰雾模拟和渲染 demo | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/WlVyRV-Dry_ice_2.md) |
| 66 | Taste of Noise 7 / 有机噪声形态实验 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/NddSWs-Taste_of_Noise_7.md) |
| 67 | molten bismuth / 自反馈的金属流体表面 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/WdVXWy-molten_bismuth.md) |
| 68 | Noise animation - Electric / 二维电场噪声动画 | Hash、随机、噪声与 fBM | 3 | core | 92 | [doc](../curation/deep-generated/shaders/ldlXRS-Noise_animation_-_Electric.md) |
| 69 | Sparks drifting / 无粒子数组的火星漂浮效果 | 火焰、极光、闪电、等离子与能量线 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/MlKSWm-Sparks_drifting.md) |
| 70 | Let's self reflect / 多面体镜盒 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 88 | [doc](../curation/deep-generated/shaders/XfyXRV-Let_s_self_reflect.md) |
| 71 | Bricks Game / 完整的 Shadertoy 打砖块游戏 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 88 | [doc](../curation/deep-generated/shaders/MddGzf-Bricks_Game.md) |
| 72 | Cyber Fuji 2020 / 2D SDF 复古富士山海报 | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) |
| 73 | [2TC 15] Mystery Mountains / 极限压缩的程序化山脉 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 82 | [doc](../curation/deep-generated/shaders/llsGW7-_2TC_15_Mystery_Mountains.md) |
| 74 | Xyptonjtroz / 外星尘雾地表场景 | 云、雾、烟与体积积分 | 4 | case-study | 87 | [doc](../curation/deep-generated/shaders/4ts3z2-Xyptonjtroz.md) |
| 75 | Wet stone / 程序化湿石材质/形体 shader | 法线、阴影、AO 与基础光照 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ldSSzV-Wet_stone.md) |
| 76 | Liquid Toy / 反馈式假液体高度场 | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/fljBWc-Liquid_Toy.md) |
| 77 | Voronoi - distances / 正确计算 Voronoi 细胞内部距离和边界的教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/ldl3W8-Voronoi_-_distances.md) |
| 78 | 2d signed distance functions / 2D SDF 教程型 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4dfXDn-2d_signed_distance_functions.md) |
| 79 | Phantom Star for CineShader / IFS box 体积幻影 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/ttKGDt-Phantom_Star_for_CineShader.md) |
| 80 | Remnant X / 带音乐的分形机械飞行场景 | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 89 | [doc](../curation/deep-generated/shaders/4sjSW1-Remnant_X.md) |
| 81 | galaxy3 / 二维程序化旋涡星系 | 星空、星云、行星与宇宙尺度 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/Xsl3zX-galaxy3.md) |
| 82 | Himalayas / 雪山与实时体积云综合场景 | 地形、山谷、沙漠与自然场景 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/MdGfzh-Himalayas.md) |
| 83 | Enscape Cube / 海面体积云与漂浮立方体的综合渲染器 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 88 | [doc](../curation/deep-generated/shaders/4dSBDt-Enscape_Cube.md) |
| 84 | CineShader Lava / 简洁的 CineShader raymarch 模板 | SDF 基元、布尔组合与 Raymarching | 2 | core | 89 | [doc](../curation/deep-generated/shaders/3sySRK-CineShader_Lava.md) |
| 85 | Skyline / 程序化 SDF 城市生成器 | 大型场景组织、材质 ID、模块化与镜头 | 4 | case-study | 90 | [doc](../curation/deep-generated/shaders/XtsSWs-Skyline.md) |
| 86 | Tiny Planet: Earth / 小型地球隐式表面渲染器 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) |
| 87 | Volumetric lighting / 体积数据光照实验 | 云、雾、烟与体积积分 | 5 | advanced | 86 | [doc](../curation/deep-generated/shaders/tdjBR1-Volumetric_lighting.md) |
| 88 | Abstract Corridor / 抽象破碎隧道 raymarch | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../curation/deep-generated/shaders/MlXSWX-Abstract_Corridor.md) |
| 89 | Starship [320] / 320/512 字符风格的飞船残骸发光轨迹 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 82 | [doc](../curation/deep-generated/shaders/l3cfW4-Starship_320_.md) |
| 90 | Demo - Volumetric Lines / 音乐同步的体积线 demo | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/4slGz4-Demo_-_Volumetric_Lines.md) |
| 91 | [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程 | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 100 | [doc](../curation/deep-generated/shaders/4dSfRc-_SH17C_Raymarching_tutorial.md) |
| 92 | furball / raymarched 毛球 | 半透明、次表面散射与有机材质 | 4 | advanced | 85 | [doc](../curation/deep-generated/shaders/XsfGWN-furball.md) |
| 93 | Cloudy Terrain / 体积树林和云层的地形飞行场景 | 地形、山谷、沙漠与自然场景 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/MdlGW7-Cloudy_Terrain.md) |
| 94 | Base warp fBM / domain-warped fBM 基础纹理 | Hash、随机、噪声与 fBM | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/tdG3Rd-Base_warp_fBM.md) |
| 95 | Meta CRT / 把复古电脑屏幕、CRT 材质和电影级后处理打包在 Shader... | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/4dlyWX-Meta_CRT.md) |
| 96 | Where the River Goes / 河流地形与水流渲染器 | 水体与海面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Xl2XRW-Where_the_River_Goes.md) |
| 97 | Fires / 二维程序火焰对照实验 | 火焰、极光、闪电、等离子与能量线 | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XsXSWS-Fires.md) |
| 98 | Luminescence / 程序深海水母群渲染器 | 半透明、次表面散射与有机材质 | 4 | case-study | 86 | [doc](../curation/deep-generated/shaders/4sXBRn-Luminescence.md) |
| 99 | Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统 | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 90 | [doc](../curation/deep-generated/shaders/4sK3RD-Rock-Paper-Scissor-4D.md) |
| 100 | Interstellar / 高效的星场穿越效果 | 星空、星云、行星与宇宙尺度 | 2 | core | 91 | [doc](../curation/deep-generated/shaders/Xdl3D2-Interstellar.md) |
| 101 | Tree in the wind / 全程序的风中树场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 90 | [doc](../curation/deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) |
| 102 | Buoy / 浮标与程序海面的交互渲染器 | 水体与海面 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/XdsGDB-Buoy.md) |
| 103 | Generators / 抽象科幻发生器场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 87 | [doc](../curation/deep-generated/shaders/Xtf3Rn-Generators.md) |
| 104 | Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道 | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/wtfBDf-Warped_Extruded_Skewed_Grid.md) |
| 105 | Singularity [381] / 极短公式写成的旋转黑洞视觉 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/3csSWB-Singularity_381_.md) |
| 106 | Digital Brain / Voronoi 科技网络纹理 | Hash、随机、噪声与 fBM | 2 | core | 90 | [doc](../curation/deep-generated/shaders/4sl3Dr-Digital_Brain.md) |
| 107 | Frozen wasteland / 寒冷荒原 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/Xls3D2-Frozen_wasteland.md) |
| 108 | Suture Fluid / 二维反馈状态场的假流体系统 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/XddSRX-Suture_Fluid.md) |
| 109 | Glitch transform / 物体驱动的 glitch 变形 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 86 | [doc](../curation/deep-generated/shaders/XtyXzW-Glitch_transform.md) |
| 110 | Triangle Grid Contouring / 三角网格等值线绘制实验 | 2D 形状函数、mask 与抗锯齿 | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/WtfGDX-Triangle_Grid_Contouring.md) |
| 111 | Bubbles / 极简二维气泡动画 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 84 | [doc](../curation/deep-generated/shaders/4dl3zn-Bubbles.md) |
| 112 | Magnetismic / 扭曲磁场感的体积云 shader | 云、雾、烟与体积积分 | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/XlB3zV-Magnetismic.md) |
| 113 | Supernova remnant / 超新星残骸体积云渲染器 | 星空、星云、行星与宇宙尺度 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/MdKXzc-Supernova_remnant.md) |
| 114 | Abstract Glassy Field / 发热玻璃 blob 通道 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/4ttGDH-Abstract_Glassy_Field.md) |
| 115 | Greek Temple / 程序希腊神庙场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/ldScDh-Greek_Temple.md) |
| 116 | iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | reference | 92 | [doc](../curation/deep-generated/shaders/llySRh-iResolution_iMouse_iDate_etc.md) |
| 117 | Warping - procedural 1 / 经典二维域扭曲纹理 | Hash、随机、噪声与 fBM | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4s23zz-Warping_-_procedural_1.md) |
| 118 | Oblivion radar / 纯 2D 科幻雷达界面 | Shader 内应用、小游戏、GUI 与文字系统 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4s2SRt-Oblivion_radar.md) |
| 119 | English Lane / 无限英式乡间小路场景系统 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/fsXXzX-English_Lane.md) |
| 120 | Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/wtVyWK-Neural_Stanford_Bunny_5_kb_.md) |
| 121 | Atmospheric Scattering Sample / 大气散射教学样本 | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/lslXDr-Atmospheric_Scattering_Sample.md) |
| 122 | isovalues 3 / 短小的噪声等值线反馈 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/ldfczS-isovalues_3.md) |
| 123 | oilArt / 把图像藏进音频再在 shader 中解码的实验 | 音频、鼠标、键盘与交互控制 | 5 | advanced | 86 | [doc](../curation/deep-generated/shaders/lsKGDW-oilArt.md) |
| 124 | Noise Contour / 多 pass 非真实感轮廓渲染 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/MscSzf-Noise_Contour.md) |
| 125 | Wythoff explorer / Wythoff 构造交互探索器 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 91 | [doc](../curation/deep-generated/shaders/Md3yRB-Wythoff_explorer.md) |
| 126 | Voronoise / Voronoi 与噪声之间的连续泛化函数 | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/Xd23Dh-Voronoise.md) |
| 127 | Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ltj3Wc-Brush_Experiment_3.md) |
| 128 | Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/WlKXzm-Orbital_Megastructure.md) |
| 129 | sound - acid jam / Shadertoy Sound pass 的 acid tec... | 音频、鼠标、键盘与交互控制 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/ldfSW2-sound_-_acid_jam.md) |
| 130 | STELLAR CLOUDS / 多 buffer 体积星云渲染器 | 云、雾、烟与体积积分 | 5 | advanced | 92 | [doc](../curation/deep-generated/shaders/DtdSz7-STELLAR_CLOUDS.md) |
| 131 | Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../curation/deep-generated/shaders/WfcGWj-Trailing_the_Twinkling_Tunnel_...md) |
| 132 | Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/ttscWn-Mandelbrot_Pattern_Decoration.md) |
| 133 | Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的... | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4td3zj-Raymarched_Hexagonal_Truchet.md) |
| 134 | Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染 | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 89 | [doc](../curation/deep-generated/shaders/mtScRc-Inside_the_mandelbulb_II.md) |
| 135 | Bubble rings / 用 stereographic projection 渲染 4... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 87 | [doc](../curation/deep-generated/shaders/WdB3Dw-Bubble_rings.md) |
| 136 | Hot Shower / 短小的热流冲刷行星 shader | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/4lf3Rj-Hot_Shower.md) |
| 137 | Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/Ms3XWN-Pacman_Game.md) |
| 138 | Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面 | SDF 基元、布尔组合与 Raymarching | 4 | core | 88 | [doc](../curation/deep-generated/shaders/MsVfz1-Neon_Lit_Hexagons.md) |
| 139 | Oceanic / 早期 Shadertoy 程序海洋场景 | 水体与海面 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/4sXGRM-Oceanic.md) |
| 140 | curtain and ball / 多 buffer 布料物理实验 | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 90 | [doc](../curation/deep-generated/shaders/MldXWX-curtain_and_ball.md) |
| 141 | Discoteq 2 / 18 行的极简发光线条 shader | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 85 | [doc](../curation/deep-generated/shaders/DtXfDr-Discoteq_2.md) |
| 142 | Voxel game Evolution / 把 Minecraft-like 体素游戏塞进 Shadert... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/wsByWV-Voxel_game_Evolution.md) |
| 143 | HOWTO: Ray Marching / ray marching 入门教学 shader | SDF 基元、布尔组合与 Raymarching | 3 | tutorial | 98 | [doc](../curation/deep-generated/shaders/XllGW4-HOWTO_Ray_Marching.md) |
| 144 | Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We... | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/lsKfWd-Quake_Introduction.md) |
| 145 | h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he... | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/4sVczV-h_e_e_e_l_i_x.md) |
| 146 | Canyon / IQ 的程序峡谷地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/MdBGzG-Canyon.md) |
| 147 | Analytic Motionblur 2D / 解析 2D 运动模糊示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/MdSGDm-Analytic_Motionblur_2D.md) |
| 148 | Starry planes / CC0 的星形平面隧道 | 相机射线与解析几何求交 | 2 | tutorial | 87 | [doc](../curation/deep-generated/shaders/MfjyWK-Starry_planes.md) |
| 149 | Spout / 折射水柱 raymarch 实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lsXGzH-Spout.md) |
| 150 | Mountains / 程序山脉/森林海岸地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/4slGD4-Mountains.md) |
| 151 | Sinuous / 用粒子和反馈伪装流体的多 pass shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4sGSDw-Sinuous.md) |
| 152 | Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的... | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/wlSGWy-Raymarching_in_Raymarching.md) |
| 153 | square wave / Fourier epicycle 方波/三角波构造示意 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 88 | [doc](../curation/deep-generated/shaders/4tXSzM-square_wave.md) |
| 154 | Interactive thinks / 带内置滑杆的交互式体积噪声 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 89 | [doc](../curation/deep-generated/shaders/Xt3SR4-Interactive_thinks.md) |
| 155 | Ladybug / 高度手工建模的 IQ 微距 SDF 场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/4tByz3-Ladybug.md) |
| 156 | Synaptic / 3D 粒子反馈光轨 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MdG3Dd-Synaptic.md) |
| 157 | Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验 | 体素、网格遍历与离散空间 | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/dtVSzw-Hybrid_SDF-Voxel_Traversal.md) |
| 158 | Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader | 星空、星云、行星与宇宙尺度 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ldyXRw-Tiny_Planet_Clouds.md) |
| 159 | Sphere Gears / 高度优化的球面齿轮 SDF shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/tt2XzG-Sphere_Gears.md) |
| 160 | Galaxy of Universes / 极简的分形星系 shader | 星空、星云、行星与宇宙尺度 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/MdXSzS-Galaxy_of_Universes.md) |
| 161 | Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 86 | [doc](../curation/deep-generated/shaders/cdG3Wd-Dust_417_Chars_.md) |
| 162 | Fractal Flythrough / 程序分形建筑飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/4s3SRN-Fractal_Flythrough.md) |
| 163 | Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Xs33Df-Desert_Canyon.md) |
| 164 | jetstream / 圆柱壳体积云隧道 shader | 云、雾、烟与体积积分 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/XlsGRs-jetstream.md) |
| 165 | [SIG2014] - Total Noob / 极坐标入门 shader | 坐标系统、时间驱动与调色 | 1 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XdlSDs-_SIG2014_-_Total_Noob.md) |
| 166 | UI noise halo / UI 风格的噪声发光环 | Shader 内应用、小游戏、GUI 与文字系统 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/3tBGRm-UI_noise_halo.md) |
| 167 | Rainier mood / 用哈希网格生成雨滴涟漪的折射 shader | 水体与海面 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/ldfyzl-Rainier_mood.md) |
| 168 | [SH16C] Voxel Game / 完全在 Shadertoy 多 pass 中运行的体素游戏原型 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/MtcGDH-_SH16C_Voxel_Game.md) |
| 169 | Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/MsSGD1-Hand-drawn_Sketch.md) |
| 170 | Fish swimming / 用骨架式 SDF 建模的游鱼 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ldj3Dm-Fish_swimming.md) |
| 171 | Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr... | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/fslcDS-Trippy_Triangle.md) |
| 172 | Full Spectrum Cyber / 赛博蜂巢隧道 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 88 | [doc](../curation/deep-generated/shaders/XcXXzS-Full_Spectrum_Cyber.md) |
| 173 | Hexagons - distance / 二维六边形距离函数演示 | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/Xd2GR3-Hexagons_-_distance.md) |
| 174 | Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader | PBR、BRDF、粗糙度与金属度 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/lscBW4-Old_watch_IBL_.md) |
| 175 | Exit the Matrix / Matrix 风格的 KIFS 体积空间 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 88 | [doc](../curation/deep-generated/shaders/NlsXDH-Exit_the_Matrix.md) |
| 176 | Sun surface / 太阳表面体积 raymarch shader | 火焰、极光、闪电、等离子与能量线 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XlSSzK-Sun_surface.md) |
| 177 | Misty Lake / 湖面晨雾风景 shader | 水体与海面 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/MsB3WR-Misty_Lake.md) |
| 178 | mandelbulb_ / 经典 power-8 Mandelbulb shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MdXSWn-mandelbulb_.md) |
| 179 | Fovea detector / 用于观察中央凹视觉范围的感知实验 shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 83 | [doc](../curation/deep-generated/shaders/4dsXzM-Fovea_detector.md) |
| 180 | Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md) |
| 181 | Campfire at night / 高完成度的夜间篝火 shader | 火焰、极光、闪电、等离子与能量线 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/Wtc3W2-Campfire_at_night.md) |
| 182 | Red Crash - Procedural GFX / 程序化科幻坠毁场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md) |
| 183 | Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/msVXWD-Handwritten_Digit_Recognizer_CNN.md) |
| 184 | Then and Before - PC4k by Altair / PC 4k intro 式的程序化废墟城市 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 89 | [doc](../curation/deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) |
| 185 | Dolphin / 无模型的程序化海豚 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4sS3zG-Dolphin.md) |
| 186 | [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 纹理、Cubemap、视频与外部媒体 | 5 | advanced | 90 | [doc](../curation/deep-generated/shaders/XtcyW4-_SH18_Human_Document.md) |
| 187 | vt220 coding at night edition / 复古 VT220 夜间编码 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 91 | [doc](../curation/deep-generated/shaders/XdtfzX-vt220_coding_at_night_edition.md) |
| 188 | Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/7lKSWW-Truchet_Kaleidoscope_FTW.md) |
| 189 | Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/DtjSWh-Refractive_Polyhedron.md) |
| 190 | Interactive Shoal of fish / 交互式二维鱼群 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ldd3DB-Interactive_Shoal_of_fish.md) |
| 191 | fractal trees gif / 绿色有机分形树 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../curation/deep-generated/shaders/llXfRr-fractal_trees_gif.md) |
| 192 | Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 94 | [doc](../curation/deep-generated/shaders/WdyGzy-Lattice_Boltzmann_.md) |
| 193 | Traced Tunnel / 粗糙反射方形隧道 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/tdjfDR-Traced_Tunnel.md) |
| 194 | Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader | 体素、网格遍历与离散空间 | 4 | advanced | 93 | [doc](../curation/deep-generated/shaders/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md) |
| 195 | ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/wsGczG-ED-209.md) |
| 196 | Menger Journey / 经典 Menger/KIFS 分形飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/Mdf3z7-Menger_Journey.md) |
| 197 | Fractured Orb / 碎裂透明球体 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/ttycWW-Fractured_Orb.md) |
| 198 | Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI... | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/dsGBzW-Screen_Space_Horizon_GI.md) |
| 199 | Dusty nebula 4 / 体积星云 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MsVXWW-Dusty_nebula_4.md) |
| 200 | Circuits / 短小的 2D 分形线路 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/XlX3Rj-Circuits.md) |
| 201 | Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/XlcSDr-Clickable_Starfield.md) |
| 202 | Viscous Fingering / 流体感连续元胞自动机 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/Xst3Dj-Viscous_Fingering.md) |
| 203 | Undulating Urchin / 彩色极坐标管束 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/332XWd-Undulating_Urchin.md) |
| 204 | Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/llSyDh-Hexagonal_Maze_Flow.md) |
| 205 | Apollonian / 经典 Apollonian/Kleinian 分形 rayma... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4ds3zn-Apollonian.md) |
| 206 | Noise blur / 沿噪声方向场做积分模糊的 2D shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4dlGDN-Noise_blur.md) |
| 207 | Corridor Travel / 低采样路径追踪风格的赛博走廊 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 90 | [doc](../curation/deep-generated/shaders/3sXyRN-Corridor_Travel.md) |
| 208 | Tokyo / 雨夜东京街景 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/Xtf3zn-Tokyo.md) |
| 209 | Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader | 法线、阴影、AO 与基础光照 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4l2XWK-Bumped_Sinusoidal_Warp.md) |
| 210 | Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader | Hash、随机、噪声与 fBM | 2 | reference | 97 | [doc](../curation/deep-generated/shaders/XlGcRh-Hash_Functions_for_GPU_Rendering.md) |
| 211 | Bokeh disc / 圆盘 bokeh 后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4d2Xzw-Bokeh_disc.md) |
| 212 | [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader | 音频、鼠标、键盘与交互控制 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XtdGR7-_SH16B_WIP_Warp_Tunnel.md) |
| 213 | Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/XdcGWS-Shader_Rally.md) |
| 214 | Tissue / 把二维纹理堆叠成组织隧道的 shader | 纹理、Cubemap、视频与外部媒体 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/XdBSzd-Tissue.md) |
| 215 | Multistep Fluid Simulation / 多步二维不可压流体模拟 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 95 | [doc](../curation/deep-generated/shaders/MdSczK-Multistep_Fluid_Simulation.md) |
| 216 | NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/WdK3Dz-NEON_LOVE.md) |
| 217 | Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/cljGR3-Power_Chainsaw_Man_.md) |
| 218 | Lens Flare Example / 可复用的程序化镜头光斑 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | reference | 90 | [doc](../curation/deep-generated/shaders/4sX3Rs-Lens_Flare_Example.md) |
| 219 | Storm / 基于体积 raymarch 的风暴云 shader | 云、雾、烟与体积积分 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Xd23zh-Storm.md) |
| 220 | Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实... | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/X3XfRM-Radiance_Cascades_3D.md) |
| 221 | Hex marching / 六边形平面层叠出来的霓虹隧道 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/NdKyDw-Hex_marching.md) |
| 222 | Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4tl3RM-Robin_.md) |
| 223 | Will it blend / 颜色插值方式对比 shader | 坐标系统、时间驱动与调色 | 2 | reference | 95 | [doc](../curation/deep-generated/shaders/lsdGzN-Will_it_blend.md) |
| 224 | Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/4ldGDB-Displacement_with_Dispersion.md) |
| 225 | Just another cube / 极简但完整的发光圆角立方体 raymarch shader | SDF 基元、布尔组合与 Raymarching | 2 | core | 87 | [doc](../curation/deep-generated/shaders/3XdXRr-Just_another_cube.md) |
| 226 | Texture - Better Filtering / 单次纹理采样的改进滤波演示 | 纹理、Cubemap、视频与外部媒体 | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XsfGDn-Texture_-_Better_Filtering.md) |
| 227 | Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/lsXcWn-Smiley_Tutorial.md) |
| 228 | Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/Ns3XWf-Spiraled_Layers.md) |
| 229 | UI Test 5 / 科幻 HUD 组件实验 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/Dsf3WH-UI_Test_5.md) |
| 230 | Abstract Terrain Objects / 抽象科幻地形装置 shader | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ttXGWH-Abstract_Terrain_Objects.md) |
| 231 | Alien Core / 小而有效的异形核心 raymarch shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/4tcXRr-Alien_Core.md) |
| 232 | Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/MdGBWG-Global_Wind_Circulation.md) |
| 233 | glow shader test 2 / 极坐标噪声驱动的发光环测试 shader | 坐标系统、时间驱动与调色 | 2 | tutorial | 86 | [doc](../curation/deep-generated/shaders/4dSfDK-glow_shader_test_2.md) |
| 234 | Pegasus Galaxy / 4k intro 风格的银河生成 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/lty3Rt-Pegasus_Galaxy.md) |
| 235 | Dynamism / “噪声梯度的散度”可视化 shader | Hash、随机、噪声与 fBM | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/MtKSWW-Dynamism.md) |
| 236 | Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须... | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/3tXXRn-Tentacle_Object.md) |
| 237 | Flux Core / CC0 的科幻能量核心 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/ltlSWf-Flux_Core.md) |
| 238 | Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形... | 体素、网格遍历与离散空间 | 4 | advanced | 92 | [doc](../curation/deep-generated/shaders/4dSGW1-Grid_of_Cylinders.md) |
| 239 | prism liquid / 透明棱镜与液滴的 raymarch 小品 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/WtSBzh-prism_liquid.md) |
| 240 | Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器 | 星空、星云、行星与宇宙尺度 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/wXdfzj-Kerr_Newman_Black_Hole.md) |
| 241 | Simplicity / 极简分形场 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/lslGWr-Simplicity.md) |
| 242 | ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ldtcWS-ballpoint_sketch.md) |
| 243 | attic / 阁楼体积光场景 shader | 云、雾、烟与体积积分 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Mdl3Rr-attic.md) |
| 244 | Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster | 体素、网格遍历与离散空间 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/4sfGWX-Wolfenstein_3D.md) |
| 245 | textured ellipsoids / 当前截图是渐变天空中的一团柔软灰白椭球云状物 | 云、雾、烟与体积积分 | 3 | tutorial | 90 | [doc](../curation/deep-generated/shaders/XsfXW8-textured_ellipsoids.md) |
| 246 | Sunset [280] / 极短代码的日落云带 raymarch shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/wXjSRt-Sunset_280_.md) |
| 247 | Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 90 | [doc](../curation/deep-generated/shaders/lt2fD3-Kirby_Jump.md) |
| 248 | Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r... | 高度场追踪：海面、地形与单值表面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/ldtGWj-Precalculated_Voronoi_Heightmap.md) |
| 249 | Accretion [312] / 312 字符短码风格的吸积盘 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/WcKXDV-Accretion_312_.md) |
| 250 | Path traced GI / 多 buffer path traced GI 实验 | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/Wt3XRX-Path_traced_GI.md) |
| 251 | Sea Creature / 递归 SDF 海洋生物 shader | 半透明、次表面散射与有机材质 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/csB3zy-Sea_Creature.md) |
| 252 | Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/msjXRK-Cosmic_256_Chars_.md) |
| 253 | Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader | 地形、山谷、沙漠与自然场景 | 5 | advanced | 94 | [doc](../curation/deep-generated/shaders/sf23W1-Mouse-Paint_Eroded_Mountains.md) |
| 254 | Protophore / 摄影棚布光的反射分形物体 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XljGDz-Protophore.md) |
| 255 | [SH17B] Pixel Shader Dungeon / 在 shader buffer 里实现的回合制像素地牢 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| 256 | Turn n' Burn / 多 pass 飞行演示 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 93 | [doc](../curation/deep-generated/shaders/MlscWX-Turn_n_Burn.md) |
| 257 | Homeward / 多 pass 峡谷飞行短片 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/Xllfzl-Homeward.md) |
| 258 | DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/wtcSzN-DVD_Bounce.md) |
| 259 | Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../curation/deep-generated/shaders/33cGDj-Clearly_a_bug.md) |
| 260 | Origami [318] / 318 字符级别的软阴影纸片 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/ctGyWK-Origami_318_.md) |
| 261 | Danger Noodle / 纯 SDF 建模的近景蛇头 shader | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/wlVSDK-Danger_Noodle.md) |
| 262 | another synthwave sunset thing / 程序化 synthwave 日落 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/tsScRK-another_synthwave_sunset_thing.md) |
| 263 | Soft Shadow Variation / raymarch 软阴影算法对照 shader | 法线、阴影、AO 与基础光照 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/lsKcDD-Soft_Shadow_Variation.md) |
| 264 | Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/MlVfDR-Fluid_Mosaic.md) |
| 265 | Descent 3D / 基于 grid marching 的程序化霓虹城市俯冲 shader | 体素、网格遍历与离散空间 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/wdfGW4-Descent_3D.md) |
| 266 | Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/4tlSzl-Combustible_Voronoi.md) |
| 267 | Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/ldcSDB-Anisotropic_Blur_Image_Warp.md) |
| 268 | doski canady / 球形大气散射和反射云海 shader | 云、雾、烟与体积积分 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ldS3Wm-doski_canady.md) |
| 269 | Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/7tjSDh-Bidirectional_Laser_Tracer.md) |
| 270 | in my crawl space / 4k intro 移植的灰度通道 raymarch shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 89 | [doc](../curation/deep-generated/shaders/ttlXRf-in_my_crawl_space.md) |
| 271 | Flames / 空间反演和体积噪声结合的火焰 shader | 火焰、极光、闪电、等离子与能量线 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MsXGRf-Flames.md) |
| 272 | Frozen Barrens / 多 pass 科幻冰原 shader | 地形、山谷、沙漠与自然场景 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/XltGRX-Frozen_Barrens.md) |
| 273 | Neon World / 重复 SDF 构建的霓虹通道 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/MlscDj-Neon_World.md) |
| 274 | Reprojection / 2D 图像到 3D proxy 场景的重投影 demo | 纹理、Cubemap、视频与外部媒体 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XdlGzH-Reprojection.md) |
| 275 | The sun, the sky and the clouds / 天空现象混合实验 shader | 云、雾、烟与体积积分 | 4 | reference | 91 | [doc](../curation/deep-generated/shaders/tdSXzD-The_sun_the_sky_and_the_clouds.md) |
| 276 | Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader | 地形、山谷、沙漠与自然场景 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/ttcSD8-Swiss_Alps.md) |
| 277 | OCEAN ELEMENTAL / MIT 许可的水元素实体 shader | 水体与海面 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/NdS3zK-OCEAN_ELEMENTAL.md) |
| 278 | generative art deco 4 / 2D 迭代 art deco 图案 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/mds3DX-generative_art_deco_4.md) |
| 279 | Noise animation - Lava / 基于 flow noise 的二维熔岩动画 | Hash、随机、噪声与 fBM | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/lslXRS-Noise_animation_-_Lava.md) |
| 280 | [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/4ldGz4-_SH16B_Speed_Drive_80.md) |
| 281 | Liberation of the True Self / 反射式分形结构 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/tlGfzd-Liberation_of_the_True_Self.md) |
| 282 | The Inversion Machine / 带程序化声音的空间反演机器 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 87 | [doc](../curation/deep-generated/shaders/4dsGD7-The_Inversion_Machine.md) |
| 283 | Noise - value - 3D / MIT 许可的 3D value noise 教程 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4sfGzS-Noise_-_value_-_3D.md) |
| 284 | [SH17A] Tiny Clouds / 极短体积云 shader | 云、雾、烟与体积积分 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/lsBfDz-_SH17A_Tiny_Clouds.md) |
| 285 | Ray Marching Experiment n°35 / 贴图位移球体 raymarch 实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/4t2SWW-Ray_Marching_Experiment_n_35.md) |
| 286 | Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader | Hash、随机、噪声与 fBM | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/MdlXRS-Noise_animation_-_Flow.md) |
| 287 | Apollian with a twist / CC0 的 2D Apollonian 分形发光图 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/Wl3fzM-Apollian_with_a_twist.md) |
| 288 | 3D Fire [340] / 340 字符级 3D 火焰 raymarch | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/3XXSWS-3D_Fire_340_.md) |
| 289 | Star Nursery / 基于 IQ Clouds 的星云育星区 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XsfGzH-Star_Nursery.md) |
| 290 | IcePrimitives / 可调参数的 SDF 冰材质基元展示 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/MscXzn-IcePrimitives.md) |
| 291 | glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh... | Shader 内应用、小游戏、GUI 与文字系统 | 4 | reference | 90 | [doc](../curation/deep-generated/shaders/XsVcDy-glyphspinner.md) |
| 292 | rosace 3c / 短代码极坐标花结 shader | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/Ms3SzB-rosace_3c.md) |
| 293 | Ray Marching: Part 1 / SDF ray marching 入门教程 shader | SDF 基元、布尔组合与 Raymarching | 1 | tutorial | 98 | [doc](../curation/deep-generated/shaders/llt3R4-Ray_Marching_Part_1.md) |
| 294 | strange fluid / 反馈采样式“怪流体” shader | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/XdcGW2-strange_fluid.md) |
| 295 | synthetic aperture / 合成孔径/相控阵干涉可视化 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | reference | 88 | [doc](../curation/deep-generated/shaders/ldlSzX-synthetic_aperture.md) |
| 296 | Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | 纹理、Cubemap、视频与外部媒体 | 5 | advanced | 92 | [doc](../curation/deep-generated/shaders/WljSWz-Copper_Flesh.md) |
| 297 | Reclaim the streets / live-coded 正交城市 morph shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 89 | [doc](../curation/deep-generated/shaders/fdSGWw-Reclaim_the_streets.md) |
| 298 | Miracle Snowflakes / 带程序化音乐的雪花场景 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/Xsd3zf-Miracle_Snowflakes.md) |
| 299 | Chain Spell / 魔法链环 raymarch 草图 | 火焰、极光、闪电、等离子与能量线 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/Ms2BRz-Chain_Spell.md) |
| 300 | starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN... | 复刻、致敬、完整 demo 与工程案例 | 4 | capstone | 90 | [doc](../curation/deep-generated/shaders/4sSSWz-starDust.md) |
| 301 | Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/tsBSWD-Colored_lines.md) |
| 302 | Palette Dithering Test / C64 调色板抖动实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/MtjGRd-Palette_Dithering_Test.md) |
| 303 | Outrun The Rain / 雨中 synthwave 驾驶场景 | 水体与海面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/ltccRl-Outrun_The_Rain.md) |
| 304 | Wave Propagation Effect / 经典二维水波传播示例 | 流体、粒子、反应扩散与元胞自动机 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/Xsd3DB-Wave_Propagation_Effect.md) |
| 305 | Input - Sound / Shadertoy 声音输入教学 shader | 音频、鼠标、键盘与交互控制 | 1 | tutorial | 98 | [doc](../curation/deep-generated/shaders/Xds3Rr-Input_-_Sound.md) |
| 306 | Circle pattern / 交错双网格程序图案 | 2D 形状函数、mask 与抗锯齿 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/lss3Df-Circle_pattern.md) |
| 307 | [SH18] The Eye / 程序化眼部特写 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/MsKBDG-_SH18_The_Eye.md) |
| 308 | Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/7dGfWW-Giant_Ventifacts_Of_Calientis_V.md) |
| 309 | Transparent Cube Field / 低成本透明立方体体积场 | 半透明、次表面散射与有机材质 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/ll2SRy-Transparent_Cube_Field.md) |
| 310 | Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学... | 法线、阴影、AO 与基础光照 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/MsdGzl-Basic_Montecarlo.md) |
| 311 | 1D, 2D & 3D Value Noise / value noise 教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 97 | [doc](../curation/deep-generated/shaders/4dS3Wd-_1D_2D_3D_Value_Noise.md) |
| 312 | Neptune Racing / 带声音的外星地形竞速飞行 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XtX3Rr-Neptune_Racing.md) |
| 313 | Image Based PBR Material / Shadertoy 版 image based PBR 材质实验 | PBR、BRDF、粗糙度与金属度 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/ld3SRr-Image_Based_PBR_Material.md) |
| 314 | Ray Tracing - Primitives / ray-primitive intersection 函数库加... | 相机射线与解析几何求交 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/tl23Rm-Ray_Tracing_-_Primitives.md) |
| 315 | Structured Vol Sampling / 体积云采样算法演示 | 云、雾、烟与体积积分 | 4 | reference | 93 | [doc](../curation/deep-generated/shaders/Mt3GWs-Structured_Vol_Sampling.md) |
| 316 | Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例 | PBR、BRDF、粗糙度与金属度 | 4 | reference | 95 | [doc](../curation/deep-generated/shaders/XlKSDR-Physically-based_SDF.md) |
| 317 | Cloudy Shapes / 程序化体积云形态实验 | 云、雾、烟与体积积分 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/WdXGRj-Cloudy_Shapes.md) |
| 318 | Monster / 受限授权的有机分形角色/雕塑 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../curation/deep-generated/shaders/4sX3R2-Monster.md) |
| 319 | pixelScreen / LED 屏幕音频可视化与 bloom 管线 | 音频、鼠标、键盘与交互控制 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/XdG3Wc-pixelScreen.md) |
| 320 | sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/XfXGz4-sincos_3d.md) |
| 321 | Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/ld3SDl-Fast_Thin-Film_Interference.md) |
| 322 | Julia - Quaternion 1 / 四元数 Julia 集 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/MsfGRr-Julia_-_Quaternion_1.md) |
| 323 | [SH2014] Cellular / 简洁的 2D 细胞图案动画 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 84 | [doc](../curation/deep-generated/shaders/Xs2GDd-_SH2014_Cellular.md) |
| 324 | noise distributions / 随机分布教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4ssXRX-noise_distributions.md) |
| 325 | Weird Truchet / New Keyboard / log-polar Truchet 图案练习 | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4ccfRn-Weird_Truchet_New_Keyboard.md) |
| 326 | Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/wtS3W3-Sunset_Drive_Unlimited.md) |
| 327 | Morning Commute / 清晨列车通勤场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../curation/deep-generated/shaders/wdKBz1-Morning_Commute.md) |
| 328 | 20210930_CLUB-CAVE-09 / 现场 live-coded 的反馈路径追踪洞穴 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/ss3SD8-20210930_CLUB-CAVE-09.md) |
| 329 | Supah frosted glass / 极简 frosted glass 遮罩实验 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 84 | [doc](../curation/deep-generated/shaders/7tyyDy-Supah_frosted_glass.md) |
| 330 | Ball Of Fire / 紧凑的程序火球/日冕 shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/lsf3RH-Ball_Of_Fire.md) |
| 331 | Lightsaber Duel / 程序动画光剑对决 shader | 火焰、极光、闪电、等离子与能量线 | 5 | capstone | 91 | [doc](../curation/deep-generated/shaders/lsVXRh-Lightsaber_Duel.md) |
| 332 | Columns and Lights / 程序化地下柱廊 raymarch | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/lsf3zr-Columns_and_Lights.md) |
| 333 | FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | reference | 93 | [doc](../curation/deep-generated/shaders/XsjSzR-FixingPixelArt.md) |
| 334 | Worms / 程序化 SDF 蠕虫/软管场景 | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/XsjXR1-Worms.md) |
| 335 | quadtree 3 / 极短的 quadtree 可视化 shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 88 | [doc](../curation/deep-generated/shaders/lljSDy-quadtree_3.md) |
| 336 | Sand Rain / 反馈 buffer 粒子雨 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/wdGSzw-Sand_Rain.md) |
| 337 | Lonely Waters / 轻量程序海洋 shader | 水体与海面 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/NlKGWK-Lonely_Waters.md) |
| 338 | Cheap Cloud Flythrough / 低成本云层穿飞 shader | 云、雾、烟与体积积分 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/Xsc3R4-Cheap_Cloud_Flythrough.md) |
| 339 | Cook-Torrance / Cook-Torrance 材质教学 ray tracer | PBR、BRDF、粗糙度与金属度 | 4 | tutorial | 93 | [doc](../curation/deep-generated/shaders/XsXXDB-Cook-Torrance.md) |
| 340 | Bender / 教育用途的 SDF 卡通角色建模示例 | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4slSWf-Bender.md) |
| 341 | Overly satisfying / 极坐标同心弧动画 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 87 | [doc](../curation/deep-generated/shaders/Mts3zM-Overly_satisfying.md) |
| 342 | Truchet Tentacles / 3D Truchet 管道场景 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ldfGWn-Truchet_Tentacles.md) |
| 343 | Abstract Plane / 随机 3D tile 抽象地表 shader | 高度场追踪：海面、地形与单值表面 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/4sGSRV-Abstract_Plane.md) |
| 344 | Isoline triangle / fwidth 等值线三角图案 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/Xt3yDS-Isoline_triangle.md) |
| 345 | [SH18] Woman / 固定视角的程序人体雕塑 shader | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/4tdcWS-_SH18_Woman.md) |
| 346 | Sunrise on saturn / CC0 的环状行星日出 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/DldXDX-Sunrise_on_saturn.md) |
| 347 | physics engine / 在 Shadertoy buffer 中实现的刚体方块物理引擎 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/MdXBD8-physics_engine.md) |
| 348 | Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 94 | [doc](../curation/deep-generated/shaders/Wt2BR1-Emergence_of_life.md) |
| 349 | Echeveria II / 程序化多肉莲座花 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/WtGXWm-Echeveria_II.md) |
| 350 | Hologram Boxes / 全息沙盘式 raymarch 场景 | SDF 基元、布尔组合与 Raymarching | 3 | core | 87 | [doc](../curation/deep-generated/shaders/3tX3R4-Hologram_Boxes.md) |
| 351 | Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫 | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/4l2cD3-Dual_3D_Truchet_Tiles.md) |
| 352 | Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4tySDW-Blueprint_of_the_Architekt.md) |
| 353 | Surfer Boy / 为固定镜头精心建模的多 pass SDF 卡通人物场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 90 | [doc](../curation/deep-generated/shaders/ldd3DX-Surfer_Boy.md) |
| 354 | Weather / 快速海上天气 shader | 云、雾、烟与体积积分 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/4dsXWn-Weather.md) |
| 355 | Biomine / gyroid 驱动的有机矿洞 raymarch | 半透明、次表面散射与有机材质 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/4lyGzR-Biomine.md) |
| 356 | Branching Paths / 多 buffer 反馈式分叉路径模拟 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 91 | [doc](../curation/deep-generated/shaders/ts33DS-Branching_Paths.md) |
| 357 | mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/Wl2Gz1-mandelbrot_orbit_trap_periods.md) |
| 358 | Alien corridor / 多 pass 异星有机走廊 | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4slyRs-Alien_corridor.md) |
| 359 | Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/Xs2cR1-Super_Shader_GUI_98.md) |
| 360 | 2D Cloth / 极简 2D Verlet 布料模拟 | 流体、粒子、反应扩散与元胞自动机 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4dG3R1-2D_Cloth.md) |
| 361 | electron / 球体内的电子云/等离子体体积效果 | 火焰、极光、闪电、等离子与能量线 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MslGRn-electron.md) |
| 362 | Rolling hills / 低机位草坡 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/Xsf3zX-Rolling_hills.md) |
| 363 | Filtering procedurals / 程序纹理抗锯齿教学 shader | 纹理、Cubemap、视频与外部媒体 | 4 | reference | 93 | [doc](../curation/deep-generated/shaders/MdjGR1-Filtering_procedurals.md) |
| 364 | Pretty Hip / 极简 2D 菱形方格动效 | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/XsBfRW-Pretty_Hip.md) |
| 365 | Jupiter and Io / billboard 行星渲染示例 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XXjSRc-Jupiter_and_Io.md) |
| 366 | Raymarched Reflections / 清晰的 raymarch 反射教学场景 | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4dt3zn-Raymarched_Reflections.md) |
| 367 | Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示 | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/wdGXzK-Wait.._what_CyberTruck_.md) |
| 368 | Whack-A-Mole Pistons / CC0 的程序化活塞阵列 | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/WtXcWB-Whack-A-Mole_Pistons.md) |
| 369 | Smooth HSV / 平滑 HSV 转 RGB 的颜色空间演示 | 坐标系统、时间驱动与调色 | 1 | tutorial | 92 | [doc](../curation/deep-generated/shaders/MsS3Wc-Smooth_HSV.md) |
| 370 | Insect / 固定输入纹理驱动的程序化昆虫动画 | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 90 | [doc](../curation/deep-generated/shaders/Mss3zM-Insect.md) |
| 371 | [NV15] Impact / 包含自生成音频的行星撞击短片 | 星空、星云、行星与宇宙尺度 | 4 | capstone | 91 | [doc](../curation/deep-generated/shaders/ltj3zR-_NV15_Impact.md) |
| 372 | Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/4lGyW1-Shaderdough_fairy.md) |
| 373 | Stars and galaxy / CC0 的程序星空与银河背景 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/stBcW1-Stars_and_galaxy.md) |
| 374 | Reprojection II / cubemap 重投影实验 | 纹理、Cubemap、视频与外部媒体 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/Msf3z4-Reprojection_II.md) |
| 375 | E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/lsSXzD-E1M1_-_Hangar.md) |
| 376 | Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader | 纹理、Cubemap、视频与外部媒体 | 2 | case-study | 85 | [doc](../curation/deep-generated/shaders/Xl2GRc-Twisted_Columns.md) |
| 377 | Sculpture III / 单 pass 的抽象程序雕塑 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/XtjSDK-Sculpture_III.md) |
| 378 | Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/3lKyDR-Marble_Marcher_SE.md) |
| 379 | Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 91 | [doc](../curation/deep-generated/shaders/3ty3Dy-Crowdy_waves_2.md) |
| 380 | [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/3lyXDm-_TWITCH_Mandelbox_Sweeper.md) |
| 381 | Bokeh blur / 解析式 bokeh blur 实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/ldf3RN-Bokeh_blur.md) |
| 382 | Da Rasterizer / 手写极简 rasterizer shader | 相机射线与解析几何求交 | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/MsjSzz-Da_Rasterizer.md) |
| 383 | single pass CFD / 单 buffer 自反馈的流体/CFD 实验 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 89 | [doc](../curation/deep-generated/shaders/MdKXRy-single_pass_CFD.md) |
| 384 | 301's Fire Shader - Remix 3 / 短小的 plasma-fire remix shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 86 | [doc](../curation/deep-generated/shaders/4ttGWM-301_s_Fire_Shader_-_Remix_3.md) |
| 385 | Shiny Circle / 低复杂度的 2D 发光圆环 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 85 | [doc](../curation/deep-generated/shaders/ltBXRc-Shiny_Circle.md) |
| 386 | Chill Smoke Orb / 短小的单 pass 体积烟雾球 | 云、雾、烟与体积积分 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/tflBDM-Chill_Smoke_Orb.md) |
| 387 | Ethereal / 短代码的体积分形渲染 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../curation/deep-generated/shaders/ltB3DG-Ethereal.md) |
| 388 | Hexagone / 音频反应的六角线网 shader | 音频、鼠标、键盘与交互控制 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/wsl3WB-Hexagone.md) |
| 389 | Geomechanical / 工程化的距离场六边形柱阵 | PBR、BRDF、粗糙度与金属度 | 4 | reference | 91 | [doc](../curation/deep-generated/shaders/MdcXzn-Geomechanical.md) |
| 390 | Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron... | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/MscSDB-Cellular_Tiled_Tunnel.md) |
| 391 | Rasterizer - Object / 片元着色器实现的软件三角形光栅器 | 相机射线与解析几何求交 | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/4slGzn-Rasterizer_-_Object.md) |
| 392 | Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例 | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/Ws3XWl-Sphere_FBM.md) |
| 393 | Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例 | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/7ljcRW-Terrain_Erosion_Noise.md) |
| 394 | Torus_Thingy_8 / raymarched 发光 torus/knot 小品 | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 86 | [doc](../curation/deep-generated/shaders/lt2fDz-Torus_Thingy_8.md) |
| 395 | SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh... | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/lslXD8-SDF_Tracing_Visualization.md) |
| 396 | Atmosphere system test / 真实尺度参数的大气散射测试 | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XtBXDz-Atmosphere_system_test.md) |
| 397 | Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿 | SDF 基元、布尔组合与 Raymarching | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/llXGR4-Raymarching_Antialiasing.md) |
| 398 | [SH16C] Contra / 多 buffer 的完整 2D 横版游戏 shader | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/XltGDr-_SH16C_Contra.md) |
| 399 | [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 90 | [doc](../curation/deep-generated/shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) |
| 400 | Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/4ctcRl-Segmented_spiral_whirlpool.md) |
| 401 | Branchless Voxel Raycasting / branchless DDA 体素 raycaster | 体素、网格遍历与离散空间 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/4dX3zl-Branchless_Voxel_Raycasting.md) |
| 402 | marble / 玻璃弹珠 raymarch shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XsSGDh-marble.md) |
| 403 | Warping - procedural 4 / 经典 2D FBM domain warping 示例 | Hash、随机、噪声与 fBM | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/MdSXzz-Warping_-_procedural_4.md) |
| 404 | LEGO Denoising / 大型 LEGO 场景 denoising pipeline | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/msG3zG-LEGO_Denoising.md) |
| 405 | 4D Beats / 音频同步的 4D 网格发光 shader | 音频、鼠标、键盘与交互控制 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/tfK3Dy-4D_Beats.md) |
| 406 | glowingMarblingBlack / 极短的黑白 marbling 片元 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/WtdXR8-glowingMarblingBlack.md) |
| 407 | More spheres / 简单但完整的彩球 path tracer | 法线、阴影、AO 与基础光照 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lsX3DH-More_spheres.md) |
| 408 | Steel Lattice / raymarched 钢铁晶格通道 | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../curation/deep-generated/shaders/4tlSWl-Steel_Lattice.md) |
| 409 | Cloudy spikeball / 云状 spikeball 体积 shader | 云、雾、烟与体积积分 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MljXDw-Cloudy_spikeball.md) |
| 410 | Bokeh Paralax / 程序化 2D bokeh 背景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 86 | [doc](../curation/deep-generated/shaders/4s2yW1-Bokeh_Paralax.md) |
| 411 | Mandelbrot - distance / Mandelbrot distance estimation 示例 | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/lsX3W4-Mandelbrot_-_distance.md) |
| 412 | Vorocracks marble / Voronoi 裂纹 marble 纹理 | Hash、随机、噪声与 fBM | 3 | core | 89 | [doc](../curation/deep-generated/shaders/Xs3fR4-Vorocracks_marble.md) |
| 413 | Stockholms Ström / 水流高度场 shader | 水体与海面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4dd3Rl-Stockholms_Str_m.md) |
| 414 | Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XsG3z1-Reaction_Diffusion_-_2_Pass.md) |
| 415 | Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/WtScDt-Bandlimited_Synthesis_1.md) |
| 416 | [TWITCH] Sous l'ocean / Voronoi stained-glass 海底图 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/wsfXDS-_TWITCH_Sous_l_ocean.md) |
| 417 | Techno Song (sound) / GPU techno song + 可视化界面 | 音频、鼠标、键盘与交互控制 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/sls3WM-Techno_Song_sound_.md) |
| 418 | Starleidoscope / 音乐驱动的星空万花筒 | 音频、鼠标、键盘与交互控制 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/ftt3R7-Starleidoscope.md) |
| 419 | [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/md2GWW-_In_rcia_2022_Glowing_Fibers.md) |
| 420 | Fire!Fire! / 三 buffer 假流体火焰 shader | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 92 | [doc](../curation/deep-generated/shaders/sdGBzt-Fire_Fire_.md) |
| 421 | Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/mtlBzX-Radiance_Cascades.md) |
| 422 | Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验 | 半透明、次表面散射与有机材质 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/wljSz1-Subsurface_lattice.md) |
| 423 | Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/XdtSRn-Light_Propagation_Volume.md) |
| 424 | Heart - 2D / 极简 2D 心形公式 shader | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 88 | [doc](../curation/deep-generated/shaders/XsfGRn-Heart_-_2D.md) |
| 425 | enlightened dark cloud / 解析薄层散射实验 | 半透明、次表面散射与有机材质 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4slGWM-enlightened_dark_cloud.md) |
| 426 | GLSL smallpt / GLSL 版 smallpt path tracer | 法线、阴影、AO 与基础光照 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4sfGDB-GLSL_smallpt.md) |
| 427 | Motion Blur Visualization / 极简 motion blur 教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XdXXz4-Motion_Blur_Visualization.md) |
| 428 | Analytic Normals 3D / 3D value noise 解析法线教学 shader | Hash、随机、噪声与 fBM | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XttSz2-Analytic_Normals_3D.md) |
| 429 | Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/ldscWH-Smooth_Noise_Contours.md) |
| 430 | Shiny sphere lights / 解析几何灯光 demo | 法线、阴影、AO 与基础光照 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/ltjGDd-Shiny_sphere_lights.md) |
| 431 | Noise Lab (3D) / 3D noise lab 教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4sc3z2-Noise_Lab_3D_.md) |
| 432 | Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lltBWB-Planet_Fall.md) |
| 433 | Topologica / CC0 的低频噪声密度场可视化 | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/4djXzz-Topologica.md) |
| 434 | Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/cdVXDK-Plants_growing_from_nowhere.md) |
| 435 | Playing around shader / 实验性 buffer 光斑/分形后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | case-study | 87 | [doc](../curation/deep-generated/shaders/NdscDf-Playing_around_shader.md) |
| 436 | Green Field Diorama / 多 pass 的 stylized SDF diorama | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/7dSGW1-Green_Field_Diorama.md) |
| 437 | Sparks from fire / 纯 2D 火星素材生成 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/wl2Gzc-Sparks_from_fire.md) |
| 438 | Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起... | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/tl3GW2-Portal_1.md) |
| 439 | MetaHexaBalls / 早期 metaball/hexa-ball raymarch... | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/Mss3WN-MetaHexaBalls.md) |
| 440 | ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader | 音频、鼠标、键盘与交互控制 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md) |
| 441 | Quasi Infinite Zoom Voronoi / Voronoi 版 quasi infinite zoom s... | Hash、随机、噪声与 fBM | 3 | core | 92 | [doc](../curation/deep-generated/shaders/XlBXWw-Quasi_Infinite_Zoom_Voronoi_.md) |
| 442 | Ring Twister / 完全 2D 的扭转环带 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/Xt23z3-Ring_Twister.md) |
| 443 | Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer | 星空、星云、行星与宇宙尺度 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MdtGRl-Protoplanetary_disk.md) |
| 444 | Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4scXzn-Winding_Menger_Tunnel.md) |
| 445 | Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader | 云、雾、烟与体积积分 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/tlcSzs-Photoreal_Clouds.md) |
| 446 | Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/NstSDs-Hyperbolic_Group_Limit_Set.md) |
| 447 | Crossy Penguin [MIGJRV] / 把 Crossy Road 简化成 Shadertoy 多 p... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/4dKXDG-Crossy_Penguin_MIGJRV_.md) |
| 448 | Spherical voronoi / 球面 Voronoi 分布算法可视化 | Hash、随机、噪声与 fBM | 3 | tutorial | 90 | [doc](../curation/deep-generated/shaders/MtBGRD-Spherical_voronoi.md) |
| 449 | dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/MslGR8-dithering_Color_Banding_Removal.md) |
| 450 | Flaring / 用 ridged/domain-warped FBM 生成程序... | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/lsSGzy-Flaring.md) |
| 451 | DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/DlyyWR-DULL_SKULL_-_Prometheus.md) |
| 452 | Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》... | 风格化插画、海报、笔触与非真实感渲染 | 5 | capstone | 93 | [doc](../curation/deep-generated/shaders/ts2cWD-Waterfall_-_Procedural_GFX.md) |
| 453 | Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle... | Hash、随机、噪声与 fBM | 4 | reference | 96 | [doc](../curation/deep-generated/shaders/3dVXDc-Tileable_Perlin-Worley_3D.md) |
| 454 | Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/3tfcRS-Liquid_in_glass.md) |
| 455 | Warp speed / 极简的 warp speed shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/Msl3WH-Warp_speed.md) |
| 456 | Fractal Explorer DOF / 交互式分形浏览器 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/MdyGRW-Fractal_Explorer_DOF.md) |
| 457 | Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XtyGzc-Desert_Passage.md) |
| 458 | SmoothLife(L) / SmoothLife 连续细胞自动机实现 | 流体、粒子、反应扩散与元胞自动机 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/XtdSDn-SmoothLife_L_.md) |
| 459 | Shuffle box / 透明盒体色散实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/7t3SW8-Shuffle_box.md) |
| 460 | DULL SKULL - Prologue / SDF 骷髅头解剖练习 | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4XsfDs-DULL_SKULL_-_Prologue.md) |
| 461 | Raymarching Basic / 极简 raymarching 基础示例 | SDF 基元、布尔组合与 Raymarching | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/Ml2XRD-Raymarching_Basic.md) |
| 462 | Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XsKGRW-Full_Scene_Radial_Blur.md) |
| 463 | Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 92 | [doc](../curation/deep-generated/shaders/fsjyR3-Lover.md) |
| 464 | Desire Crystal / 短代码透明晶体 raymarcher | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 90 | [doc](../curation/deep-generated/shaders/flfyRS-Desire_Crystal.md) |
| 465 | Painting with Code Demo / 纯 2D 程序绘画 demo | 风格化插画、海报、笔触与非真实感渲染 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/dtSfzR-Painting_with_Code_Demo.md) |
| 466 | Futuristic 3D circle / 多 pass 未来 HUD 圆环效果 | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/WsG3D3-Futuristic_3D_circle.md) |
| 467 | Kelp Forest / 程序化水下生态 raymarch 场景 | 水体与海面 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/llcSz8-Kelp_Forest.md) |
| 468 | Cloud raymarching / 教学型体积云 marcher | 云、雾、烟与体积积分 | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/WslGWl-Cloud_raymarching.md) |
| 469 | Volumetric Stanford Bunny / 把 32 立方 Stanford Bunny 体素硬编码进 s... | 体素、网格遍历与离散空间 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/MdlyDs-Volumetric_Stanford_Bunny.md) |
| 470 | Woods / 程序化森林 SDF 场景 | 地形、山谷、沙漠与自然场景 | 5 | core | 91 | [doc](../curation/deep-generated/shaders/XsfGD4-Woods.md) |
| 471 | [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/XtfXDN-_SIG15_Oblivion.md) |
| 472 | Nebula Explained / 极短的反馈式体积星云 shader | 星空、星云、行星与宇宙尺度 | 3 | case-study | 89 | [doc](../curation/deep-generated/shaders/DlySDD-Nebula_Explained.md) |
| 473 | Saturday weirdness / 极简的旋转 superquadric raymarch 练习 | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/43jXWt-Saturday_weirdness.md) |
| 474 | Fractal Tiling / 六层随机 cell tiling | Hash、随机、噪声与 fBM | 1 | tutorial | 88 | [doc](../curation/deep-generated/shaders/Ml2GWy-Fractal_Tiling.md) |
| 475 | stochastic path tracer v1 / 教学型随机路径追踪器 | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/4ddcRn-stochastic_path_tracer_v1.md) |
| 476 | Underground Passageway / 路径同步的地下通道 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XdcfDf-Underground_Passageway.md) |
| 477 | Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和 preview overlay | PBR、BRDF、粗糙度与金属度 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/MsXfz4-Path_Tracer_MIS_progressive_.md) |
| 478 | ice and fire / 抖动三角晶格着色器 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 90 | [doc](../curation/deep-generated/shaders/MdfBzl-ice_and_fire.md) |
| 479 | Smooth Voronoi Contours / 平滑 Voronoi 等值线示例 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4sdXDX-Smooth_Voronoi_Contours.md) |
| 480 | Abandoned base / 带程序化音频的废弃基地走廊 | 音频、鼠标、键盘与交互控制 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/XsSSRW-Abandoned_base.md) |
| 481 | Angels / 用重复折叠 SDF 制作的群体飞翔场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 90 | [doc](../curation/deep-generated/shaders/lssGRM-Angels.md) |
| 482 | Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例 | SDF 基元、布尔组合与 Raymarching | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/4tcGDr-Ray_Marching_Part_6.md) |
| 483 | It's a Question of Time / 用 Descartes configuration 生成 Ap... | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/lljfRD-It_s_a_Question_of_Time.md) |
| 484 | tardigrade / 多 pass 的程序化水熊虫模型 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/ldcyW4-tardigrade.md) |
| 485 | Shield [284] / 极短的科幻 hex shield shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/cltfRf-Shield_284_.md) |
| 486 | cube wave 3 / 极简的线框立方体波 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 86 | [doc](../curation/deep-generated/shaders/lcSGDD-cube_wave_3.md) |
| 487 | Jeweled Vortex / 以复平面/极坐标幂变换为核心的 2D 数学漩涡 | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/fdjfDc-Jeweled_Vortex.md) |
| 488 | Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景 | 纹理、Cubemap、视频与外部媒体 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/tdtyDs-Asymmetric_Hexagon_Landscape.md) |
| 489 | Frozen Lake / 平面冰湖 shader | 水体与海面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MsXyzN-Frozen_Lake.md) |
| 490 | Metaballs - Quintic / 演示 quintic falloff 的 metaballs... | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 92 | [doc](../curation/deep-generated/shaders/ld2GRz-Metaballs_-_Quintic.md) |
| 491 | Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 96 | [doc](../curation/deep-generated/shaders/MslGD8-Voronoi_-_basic.md) |
| 492 | a study of glass / 多阶段玻璃折射研究 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 94 | [doc](../curation/deep-generated/shaders/lttBzN-a_study_of_glass.md) |
| 493 | maze worms / graffitis 3c / 极简 feedback automata shader | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/Xs2cRD-maze_worms_graffitis_3c.md) |
| 494 | Gas Giant! / 解析球体加程序化大气条带的 gas giant shader | 星空、星云、行星与宇宙尺度 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/llj3zV-Gas_Giant_.md) |
| 495 | Above the clouds / 经典体积云海 shader | 云、雾、烟与体积积分 | 3 | core | 93 | [doc](../curation/deep-generated/shaders/ll2SWd-Above_the_clouds.md) |
| 496 | Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas... | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/cdlyWr-Imposter_Syndrome.md) |
| 497 | Dark Transit / 极短的低步数隧道 raymarch | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/WcdczB-Dark_Transit.md) |
| 498 | Ishigami Kouko / 大型程序化漫画角色 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/lcV3Dt-Ishigami_Kouko.md) |
| 499 | Toon Cloud / 纯 2D 卡通云 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | tutorial | 88 | [doc](../curation/deep-generated/shaders/4t23RR-Toon_Cloud.md) |
| 500 | Venice / 夜间运河城市 SDF 场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/MdXGW2-Venice.md) |
| 501 | I/O / 音频响应的抽象 I/O 可视化 | 音频、鼠标、键盘与交互控制 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/XsfGDS-I_O.md) |
| 502 | Texture Repetition V / iq 的纹理去重复示例 | 纹理、Cubemap、视频与外部媒体 | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/Xtl3zf-Texture_Repetition_V.md) |
| 503 | Rainbow Laser Beam / 屏幕空间彩虹激光特效 | 火焰、极光、闪电、等离子与能量线 | 1 | case-study | 86 | [doc](../curation/deep-generated/shaders/XtBXW3-Rainbow_Laser_Beam.md) |
| 504 | Load Custom Textures / 自定义纹理加载示例和地球渲染 demo | 纹理、Cubemap、视频与外部媒体 | 3 | tutorial | 90 | [doc](../curation/deep-generated/shaders/lsGGDd-Load_Custom_Textures.md) |
| 505 | [SH16B]Escape / 高速隧道逃离场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4lcGWr-_SH16B_Escape.md) |
| 506 | Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4tc3WB-Shaderdough.md) |
| 507 | Structures / 极简 SDF 结构实验 | SDF 基元、布尔组合与 Raymarching | 2 | core | 88 | [doc](../curation/deep-generated/shaders/Ms2SDc-Structures.md) |
| 508 | [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 89 | [doc](../curation/deep-generated/shaders/Ms2fWW-_SH17B_HellCarting.md) |
| 509 | Waterworld / 完整的程序化海岸地形 shader | 水体与海面 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/lsBSWm-Waterworld.md) |
| 510 | Candy Crush / 把完整消除游戏塞进 Shadertoy 多 pass 的例子 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/XdtSDH-Candy_Crush.md) |
| 511 | Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/ltXSDB-Bezier_-_Signed_Distance.md) |
| 512 | Refraction + post proc / 实时 SDF 折射和后处理示例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/flGyDd-Refraction_post_proc.md) |
| 513 | edge glow / 视频后处理边缘发光 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/Mdf3zr-edge_glow.md) |
| 514 | mpeg artifacts / 视频故障后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/Md2GDw-mpeg_artifacts.md) |
| 515 | Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | PBR、BRDF、粗糙度与金属度 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/4s3cRr-Spectral_Path_Tracer_Test.md) |
| 516 | Desert Sand / 程序化沙漠地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ld3BzM-Desert_Sand.md) |
| 517 | Plasma Waves / 纯 2D 的发光曲线壁纸 shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/ltXczj-Plasma_Waves.md) |
| 518 | Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/MdV3Wz-Fractal_Explorer_Multi-res.md) |
| 519 | Maze Lattice / 迷宫 lattice 的表面化版本 | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../curation/deep-generated/shaders/llGGzh-Maze_Lattice.md) |
| 520 | A quine / 在黑底左上角显示一大块细小灰白文字 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/llcyD2-A_quine.md) |
| 521 | Path to the colorful infinity / 极简分形层叠飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/WtjyzR-Path_to_the_colorful_infinity.md) |
| 522 | Isometric City 2.5D / 纯 2D 片元实现的等距城市 | 2D 形状函数、mask 与抗锯齿 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MljXzz-Isometric_City_2.5D.md) |
| 523 | TextCandy / 文字特效 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4sfGRH-TextCandy.md) |
| 524 | The Popular Shader / demoscene 风格的机器人舞台 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/XdB3Dw-The_Popular_Shader.md) |
| 525 | Spherical polyhedra / 球面正多面体投影 demo | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 89 | [doc](../curation/deep-generated/shaders/4dBXWD-Spherical_polyhedra.md) |
| 526 | Terminator / 图像压缩和 FM 音乐合成组合 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/MdSXzG-Terminator.md) |
| 527 | Cartoon Galaxy / 可调参数的体积卡通星系 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4lGGRG-Cartoon_Galaxy.md) |
| 528 | Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo | 纹理、Cubemap、视频与外部媒体 | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/dtSfDD-Gaussian_Splatting_3.md) |
| 529 | Enter The Matrix [399 chars] / 399 字符 Matrix 隧道 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/cl3XRX-Enter_The_Matrix_399_chars_.md) |
| 530 | For the neon style enjoyers / 程序化 synthwave 霓虹场景 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ddcGW8-For_the_neon_style_enjoyers.md) |
| 531 | Rocaille [200] / 200 字符级别的抽象光流 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 86 | [doc](../curation/deep-generated/shaders/WXyczK-Rocaille_200_.md) |
| 532 | STARRY NIGHT / 月光星空体积云 shader | 云、雾、烟与体积积分 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/3dlfWs-STARRY_NIGHT.md) |
| 533 | Echeveria / SDF 多肉植物生成器 | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../curation/deep-generated/shaders/wlVGRz-Echeveria.md) |
| 534 | Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻 | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/ls2SDD-Unreal_Intro.md) |
| 535 | Rounded Voronoi Borders / 圆角 Voronoi 边界材质 | Hash、随机、噪声与 fBM | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/ll3GRM-Rounded_Voronoi_Borders.md) |
| 536 | Sphere - antialias / 解析球体抗锯齿 demo | 相机射线与解析几何求交 | 4 | tutorial | 93 | [doc](../curation/deep-generated/shaders/MsSSWV-Sphere_-_antialias.md) |
| 537 | Industrial Complex / 重复工业走廊 raymarch 场景 | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MtdSWS-Industrial_Complex.md) |
| 538 | LIGHTNING / 雷暴体积云 shader | 火焰、极光、闪电、等离子与能量线 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/WscyWB-LIGHTNING.md) |
| 539 | Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/WtXfDs-Face_Generator_.md) |
| 540 | sin_wave / 黑白正弦高度场切片 shader | 高度场追踪：海面、地形与单值表面 | 2 | tutorial | 88 | [doc](../curation/deep-generated/shaders/tsKSzR-sin_wave.md) |
| 541 | Curling Smoke / curl noise 反馈烟雾 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/cl23Wt-Curling_Smoke.md) |
| 542 | Inside the torus / 从 torus 内壁观察的 gyroid raymarch | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XcS3zK-Inside_the_torus.md) |
| 543 | Balatro Background Shaders / Balatro 风格的程序化旋涡背景 | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/XXtBRr-Balatro_Background_Shaders.md) |
| 544 | Black hole with accretion disk / 近似黑洞透镜 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/tsBXW3-Black_hole_with_accretion_disk.md) |
| 545 | M-O (from Wall-E) / 无贴图 SDF 角色场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | core | 92 | [doc](../curation/deep-generated/shaders/WdVfRc-M-O_from_Wall-E_.md) |
| 546 | protoplasm / 透明壳层原生质 shader | 半透明、次表面散射与有机材质 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/lllSWr-protoplasm.md) |
| 547 | Umbrellar / 2D SDF 雨伞插画 | 风格化插画、海报、笔触与非真实感渲染 | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/4t2SRh-Umbrellar.md) |
| 548 | Satin Flow / 多 buffer 曲率驱动流动纹理 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/Mstczn-Satin_Flow.md) |
| 549 | Puffy / SDF 河豚角色 shader | SDF 基元、布尔组合与 Raymarching | 5 | core | 91 | [doc](../curation/deep-generated/shaders/ltdyDl-Puffy.md) |
| 550 | Fake glints / 伪 glints 材质 demo | PBR、BRDF、粗糙度与金属度 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/Md2Xzm-Fake_glints.md) |
| 551 | Volume raycasting / 基础体积 raycasting 示例 | 云、雾、烟与体积积分 | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/lss3zr-Volume_raycasting.md) |
| 552 | Waves / 极简发光波形 shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 86 | [doc](../curation/deep-generated/shaders/4dsGzH-Waves.md) |
| 553 | A lot of spheres / 用规则网格加速的动态球体光线追踪 shader | 体素、网格遍历与离散空间 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lsX3WH-A_lot_of_spheres.md) |
| 554 | Minecraft / 完整的程序化 Minecraft 体素渲染器 | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/4ds3WS-Minecraft.md) |
| 555 | Awesome star / 程序化恒星 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/4lfSzS-Awesome_star.md) |
| 556 | [SH16C] Doom / 把 Doom 式地图、状态机、敌人、武器、HUD 和输入系统塞... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 97 | [doc](../curation/deep-generated/shaders/lldGDr-_SH16C_Doom.md) |
| 557 | MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md) |
| 558 | Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/NlK3Wt-Cyberspace_data_warehouse.md) |
| 559 | Three Pass DOF Example / 多 pass 景深示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | tutorial | 93 | [doc](../curation/deep-generated/shaders/MsG3Dz-Three_Pass_DOF_Example.md) |
| 560 | Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/XtBfzz-Filtered_grid_box_2D_.md) |
| 561 | when voxels wed pixels / 把 SDF、体素 DDA 和图像排线结合的 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | core | 92 | [doc](../curation/deep-generated/shaders/MsKfRw-when_voxels_wed_pixels.md) |
| 562 | Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/MsVfWy-Sinking.md) |
| 563 | Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader | 纹理、Cubemap、视频与外部媒体 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/tsdXDB-Extruded_Video_Image.md) |
| 564 | Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/ttyGzW-Alexander_horned_sphere_zoom.md) |
| 565 | Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s... | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/3tsyzl-Julia_-_Quaternion_3.md) |
| 566 | Splitting DNA / 原子级 DNA 双螺旋 SDF shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/4d2cWd-Splitting_DNA.md) |
| 567 | Escher's prentententoonstelling / Escher Droste 画廊 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 93 | [doc](../curation/deep-generated/shaders/Mdf3zM-Escher_s_prentententoonstelling.md) |
| 568 | Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | 体素、网格遍历与离散空间 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/4djGWR-Rounded_Voxels.md) |
| 569 | Waves Remix / 音频响应版发光波形 shader | 音频、鼠标、键盘与交互控制 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4ljGD1-Waves_Remix.md) |
| 570 | Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/XsffWj-Simplex_Truchet_Tubing.md) |
| 571 | RME4 - Crater / 程序化陨石坑地貌 shader | 地形、山谷、沙漠与自然场景 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/MlSBDt-RME4_-_Crater.md) |
| 572 | Dying Universe / 解析星点和反射地面的宇宙粒子 shader | 星空、星云、行星与宇宙尺度 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/MllSDX-Dying_Universe.md) |
| 573 | Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ld3GWS-Magic_Particles_Multi-Pass.md) |
| 574 | Linear To Hilbert / Hilbert 曲线重排可视化 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/llGcDm-Linear_To_Hilbert.md) |
| 575 | Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 89 | [doc](../curation/deep-generated/shaders/wdBGWD-Mist_by_Ohno_-_part2.md) |
| 576 | Tilings / 白底黑线的圆盘 tiling | 空间重复、镜像、折叠与分形距离估计 | 4 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4sf3zX-Tilings.md) |
| 577 | KITTIES!! / 完全程序化的 2D 小猫贴纸 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/7lcyz8-KITTIES_.md) |
| 578 | Fractal Texturing / 多尺度纹理采样教学 shader | 纹理、Cubemap、视频与外部媒体 | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/mds3R4-Fractal_Texturing.md) |
| 579 | AI not included / CC0 的霓虹心形 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ctd3Rl-AI_not_included.md) |
| 580 | Distorted TV / 电视故障后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/ldXGW4-Distorted_TV.md) |
| 581 | Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/ltScRG-Single-pass_gaussian_blur_-_fast.md) |
| 582 | Mobius Object / 莫比乌斯拓扑装置的 SDF 场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XldSDs-Mobius_Object.md) |
| 583 | Horizon Clouds / 地平线体积云 raymarch shader | 云、雾、烟与体积积分 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XtBXDw-Horizon_Clouds.md) |
| 584 | @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader | 音频、鼠标、键盘与交互控制 | 4 | case-study | 90 | [doc](../curation/deep-generated/shaders/WtscW4-_Party_Concert_Visuals_2020.md) |
| 585 | Waving particle surface / 多 pass 粒子波面 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ttB3Rt-Waving_particle_surface.md) |
| 586 | A Spiral of Circles / 极简螺旋圆点动画 shader | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 87 | [doc](../curation/deep-generated/shaders/Md2yWR-A_Spiral_of_Circles.md) |
| 587 | tiles, interesting patterns / 短小的旋转 tile pattern shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 86 | [doc](../curation/deep-generated/shaders/mdBSRt-tiles_interesting_patterns.md) |
| 588 | tm gyroid 2 / 双 gyroid 周期曲面 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/tXtyW8-tm_gyroid_2.md) |
| 589 | Malmousque / 多 pass 海岸 raymarch shader | 水体与海面 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/fldSRB-Malmousque.md) |
| 590 | GLOW TUTORIAL / 极简 glow 教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 1 | tutorial | 95 | [doc](../curation/deep-generated/shaders/3s3GDn-GLOW_TUTORIAL.md) |
| 591 | Buffer pass bloom / buffer atlas 版 bloom pipeline | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/lsBfRc-Buffer_pass_bloom.md) |
| 592 | Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | 纹理、Cubemap、视频与外部媒体 | 3 | case-study | 90 | [doc](../curation/deep-generated/shaders/4ljSRR-Gabor_2.md) |
| 593 | SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器 | 复刻、致敬、完整 demo 与工程案例 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/XlBGz3-SHTOY128.md) |
| 594 | Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh... | 水体与海面 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4l2XWh-Cross-Galactic_Ocean.md) |
| 595 | Elephant / 复杂的 procedural SDF 象群场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/4dKGWm-Elephant.md) |
| 596 | Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4df3DS-Infinite_City.md) |
| 597 | Ascii Art / 经典 bitmap-to-ASCII shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/lssGDj-Ascii_Art.md) |
| 598 | AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../curation/deep-generated/shaders/XsSGzG-AsciiArt_Teapot_-_1117ch.md) |
| 599 | Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/4s2XRd-Fast_edge_detection.md) |
| 600 | Inside the Matrix / 真正 3D 的 Matrix 数字雨 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4t3BWl-Inside_the_Matrix.md) |
| 601 | Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/7cjGRR-Blue_Red_Shiny_2.md) |
| 602 | Synthwave song (sound) / 完整 GPU synthwave 音画 demo | 音频、鼠标、键盘与交互控制 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/NddSzl-Synthwave_song_sound_.md) |
| 603 | 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MfVfz3-_-_Tunnel_Cable.md) |
| 604 | Fidget Cube / 环境光驱动的 SDF 折叠玩具 | 纹理、Cubemap、视频与外部媒体 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/M3sXDS-Fidget_Cube.md) |
| 605 | Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画 | 空间重复、镜像、折叠与分形距离估计 | 4 | tutorial | 92 | [doc](../curation/deep-generated/shaders/mlGfzV-Poincare_Disc_Animation.md) |
| 606 | Icosahedron twist / “按最近 icosahedron 顶点扭曲空间”的 SDF demo | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 90 | [doc](../curation/deep-generated/shaders/Mtc3RX-Icosahedron_twist.md) |
| 607 | Multiple Transparency / 手动 ray stack 的多透明物体实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/XtyGWD-Multiple_Transparency.md) |
| 608 | sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader | 相机射线与解析几何求交 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/XsfBRH-sphere_intersect_pub.md) |
| 609 | 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射... | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4d3GW7-2015_12_12.md) |
| 610 | Over the Moon / 纯 2D 月夜冬林 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4s33zf-Over_the_Moon.md) |
| 611 | 70s Melt / 正弦迭代 warp 的迷幻色场 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/XsX3zl-70s_Melt.md) |
| 612 | Postcard / 动态云层明信片风景 | 云、雾、烟与体积积分 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/XdBSWd-Postcard.md) |
| 613 | Noise - value - 2D / 这是一个 2D value noise 教学 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 96 | [doc](../curation/deep-generated/shaders/lsf3WH-Noise_-_value_-_2D.md) |
| 614 | Larval / KIFS 外星分形发光体 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ldB3Rz-Larval.md) |
| 615 | [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader | 半透明、次表面散射与有机材质 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/lldyWn-_SH18_BabyToy.md) |
| 616 | Homecomputer / SoundCloud 音乐可视化 shader | 音频、鼠标、键盘与交互控制 | 4 | reference | 93 | [doc](../curation/deep-generated/shaders/XdVGWt-Homecomputer.md) |
| 617 | Lindenmayer Systems / 2D L-system 分形树 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XtyGzh-Lindenmayer_Systems.md) |
| 618 | One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/MsdGD2-One_Sample_Blur.md) |
| 619 | Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/XdyyDV-Shuto_Highway_83.md) |
| 620 | Raytraced Rolling Ball / 实时伪路径追踪走廊场景 | 法线、阴影、AO 与基础光照 | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/DstcWn-Raytraced_Rolling_Ball.md) |
| 621 | Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md) |
| 622 | Plasma [238] / 短代码 plasma 能量球案例 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 86 | [doc](../curation/deep-generated/shaders/WfS3Dd-Plasma_238_.md) |
| 623 | Moana Water Shader / 可交互的体积水体 shader | 水体与海面 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/wlsyzH-Moana_Water_Shader.md) |
| 624 | Castaway / 海滩与浅海完整场景 shader | 水体与海面 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/wt3XDj-Castaway.md) |
| 625 | Planetary gears / 2D 程序齿轮动画 | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 91 | [doc](../curation/deep-generated/shaders/MsGczV-Planetary_gears.md) |
| 626 | Bridge / 单 pass raymarch 雪地桥梁场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/Mds3z2-Bridge.md) |
| 627 | Realistic Eye / 眼球材质 R&D shader | 半透明、次表面散射与有机材质 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/XsfGWj-Realistic_Eye.md) |
| 628 | Photoshop blends / GLSL 图层混合公式库 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | reference | 95 | [doc](../curation/deep-generated/shaders/XdS3RW-Photoshop_blends.md) |
| 629 | Sphere - projection / 解析投影教学 shader | 相机射线与解析几何求交 | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XdBGzd-Sphere_-_projection.md) |
| 630 | 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/lslXW8-2D_Vector_Graphics_Library.md) |
| 631 | [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md) |
| 632 | Electro / 横向电弧 glow shader | 火焰、极光、闪电、等离子与能量线 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/4scGWj-Electro.md) |
| 633 | Single Scattering / 均匀介质单次散射教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/ltj3zW-Single_Scattering.md) |
| 634 | Rorschach test / 镜像阈值噪声生成墨迹图案的 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/Md33zB-Rorschach_test.md) |
| 635 | Alien cocoons / 外星生物茧 raymarch shader | 半透明、次表面散射与有机材质 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/MsdGz2-Alien_cocoons.md) |
| 636 | Weaved 3D Truchet / 三维交织 Truchet 管线 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4lSBzm-Weaved_3D_Truchet.md) |
| 637 | Noise - gradient - 2D / gradient noise 教学 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 96 | [doc](../curation/deep-generated/shaders/XdXGW8-Noise_-_gradient_-_2D.md) |
| 638 | Camera Obsession #1 / 相机景深与衍射星芒粒子 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/MssXDn-Camera_Obsession_1.md) |
| 639 | Bacterium / 显微镜风格 SDF 细菌场景 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MdBSDt-Bacterium.md) |
| 640 | Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | PBR、BRDF、粗糙度与金属度 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md) |
| 641 | Cubic Dispersal / 动态递归细分立方阵列 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../curation/deep-generated/shaders/fldXWS-Cubic_Dispersal.md) |
| 642 | Random Subdivision Traversal / 随机细分透光方块 traversal shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/W3VXWc-Random_Subdivision_Traversal.md) |
| 643 | GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/3dlSzs-GLSL_Auto_Tetris.md) |
| 644 | Atmospheric scattering explained / MIT 许可的大气散射教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/wlBXWK-Atmospheric_scattering_explained.md) |
| 645 | [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/7lcczj-_4k_Fantasy_Escape.md) |
| 646 | [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 97 | [doc](../curation/deep-generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) |
| 647 | Entangled Vines / Log-bisection 藤蔓穿行 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MlBSDW-Entangled_Vines.md) |
| 648 | Meditation for dummies / SDF 人头角色建模 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/Md3GR4-Meditation_for_dummies.md) |
| 649 | La calanque / 峡湾浅海 raymarch shader | 水体与海面 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Mst3Wr-La_calanque.md) |
| 650 | Relentless / 科幻高速 UI/场景 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/lss3WS-Relentless.md) |
| 651 | smoke columns / 体积烟柱 raymarch shader | 云、雾、烟与体积积分 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/MdjGWc-smoke_columns.md) |
| 652 | 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/XsX3zB-3d_simplex_noise.md) |
| 653 | Swirly Thing / Curl noise 纹理流动 shader | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4s23WK-Swirly_Thing.md) |
| 654 | Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader | 相机射线与解析几何求交 | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4ljGRd-Annotated_Ray_Tracing.md) |
| 655 | Radiolarian #3 / 二十面体折叠的放射虫 SDF shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4sdGzs-Radiolarian_3.md) |
| 656 | Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader | PBR、BRDF、粗糙度与金属度 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/Dtl3WS-Path_Tracing_Disney_BSDF_.md) |
| 657 | Straight Flagstone Tiles / 非对称矩形石板 tiling shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/7tKGRc-Straight_Flagstone_Tiles.md) |
| 658 | Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/tsScDG-Volumetric_Raymarching_Sample.md) |
| 659 | Extruded Truchet Pattern / 挤出式 Truchet SDF shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ttVBzd-Extruded_Truchet_Pattern.md) |
| 660 | Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader | 水体与海面 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/wl3czN-Day_at_the_Lake.md) |
| 661 | International Shipping / CC0 折纸船水面 heightmap shader | 水体与海面 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/tlXyzr-International_Shipping.md) |
| 662 | Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader | 云、雾、烟与体积积分 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/slSXRW-Production_Sky_Rendering.md) |
| 663 | Cloudy crystal / CC0 云晶体 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/fdlSDl-Cloudy_crystal.md) |
| 664 | Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/tljyRR-Hyperbolic_Poincare_Weave.md) |
| 665 | On the salt lake / 单 pass SDF 人物步行动画 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/fsXcR8-On_the_salt_lake.md) |
| 666 | The Typist / 紧凑的字符散景 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/sd3czM-The_Typist.md) |
| 667 | Waveform [315] / 极短的霓虹波形 raymarch | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/Wcc3z2-Waveform_315_.md) |
| 668 | Crystal Drops / 多 pass 透明液滴光学 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/XlSBRW-Crystal_Drops.md) |
| 669 | Menger Sponge Variation / 木纹化的 Menger 分形走廊 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/ldyGWm-Menger_Sponge_Variation.md) |
| 670 | Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 91 | [doc](../curation/deep-generated/shaders/4sKGWw-Bloody.md) |
| 671 | 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono... | Hash、随机、噪声与 fBM | 4 | core | 91 | [doc](../curation/deep-generated/shaders/ld3Szs-3D_Cellular_Tiling.md) |
| 672 | Ray Marching: Part 2 / ray marching 教程 shader | SDF 基元、布尔组合与 Raymarching | 2 | tutorial | 96 | [doc](../curation/deep-generated/shaders/lt33z7-Ray_Marching_Part_2.md) |
| 673 | Matroshka! / 音频生成或音画同步 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 90 | [doc](../curation/deep-generated/shaders/XlcSzM-Matroshka_.md) |
| 674 | Root Sanctum / 沿弯曲路径飞行的分形根系洞穴 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/3c2fz1-Root_Sanctum.md) |
| 675 | FFT Fluid / 太空、星云或天体视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 90 | [doc](../curation/deep-generated/shaders/wdBGWG-FFT_Fluid.md) |
| 676 | Cosmic Marble / 透明 marble blob 的 raymarch 示例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/llSSWW-Cosmic_Marble.md) |
| 677 | tripney spears / tripney spears 是“视频亮度高度图 + 程序版画... | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4ssBWS-tripney_spears.md) |
| 678 | Piano / 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 91 | [doc](../curation/deep-generated/shaders/ldl3zN-Piano.md) |
| 679 | Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需... | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/MdB3Dw-Analytical_Motionblur_3D.md) |
| 680 | Radial Blur / 经典径向模糊 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/4sfGRn-Radial_Blur.md) |
| 681 | Blocks / 纹理化二维 Voronoi 方块 shader | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../curation/deep-generated/shaders/lsSGRc-Blocks.md) |
| 682 | Interactive Fluid Simulation / Interactive Fluid Simulation 可作... | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/XtGcDK-Interactive_Fluid_Simulation.md) |
| 683 | Jump Flooding / 多 buffer 的 2D 距离场生成演示 | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4syGWK-Jump_Flooding.md) |
| 684 | Raymarched reaction-diffusion / Raymarched reaction-diffusion 可... | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/MstXWS-Raymarched_reaction-diffusion.md) |
| 685 | No Man's Starfield / 程序化星图飞行 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/MtcGDf-No_Man_s_Starfield.md) |
| 686 | Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现 | 反射、折射、Fresnel 与玻璃/水/晶体 | 2 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4ljXDy-Rain_Screen.md) |
| 687 | Advanced Terrain Erosion Filter / 程序化水体或海面效果 | 地形、山谷、沙漠与自然场景 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/wXcfWn-Advanced_Terrain_Erosion_Filter.md) |
| 688 | Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 地形、山谷、沙漠与自然场景 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/3dGSWR-Sphere_FBM_Terrain.md) |
| 689 | Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例 | 云、雾、烟与体积积分 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/tl33Rn-Overcast_Cloud.md) |
| 690 | Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄... | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/wllczX-Phyllotaxes.md) |
| 691 | Impossible Ring / 极简不可能环 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 89 | [doc](../curation/deep-generated/shaders/WslyzX-Impossible_Ring.md) |
| 692 | Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/WdGcDt-Desert_Passage_II.md) |
| 693 | SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | SDF 基元、布尔组合与 Raymarching | 2 | tutorial | 98 | [doc](../curation/deep-generated/shaders/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |
| 694 | Favela / “六边形网格里的等距城市生成器” | 2D 形状函数、mask 与抗锯齿 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ldGcDh-Favela.md) |
| 695 | Rhodium Fractalscape / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 90 | [doc](../curation/deep-generated/shaders/ltKGzc-Rhodium_Fractalscape.md) |
| 696 | Moebius Ants / Moebius Ants 是纯程序 SDF 场景 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/XssczX-Moebius_Ants.md) |
| 697 | Type 2 Supernova / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lsyXDK-Type_2_Supernova.md) |
| 698 | Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械... | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/lt3cz7-Polyhedral_Gears.md) |
| 699 | 20240331_Brainfiller / 20240331_Brainfiller 更适合归档为“程序化... | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../curation/deep-generated/shaders/lctGRB-20240331_Brainfiller.md) |
| 700 | Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作... | PBR、BRDF、粗糙度与金属度 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/ssycDR-Pseudo_Realtime_Path_Tracing.md) |
| 701 | Sea the Night / 夜色海面摄影感 shader | 水体与海面 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ssG3Wt-Sea_the_Night.md) |
| 702 | ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/wtf3RM-_s_.md) |
| 703 | Synth waves / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/Wts3DB-Synth_waves.md) |
| 704 | Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass... | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/fljGWV-Refractive_Index.md) |
| 705 | GRIS Pause Menu / 键盘驱动的极简暂停菜单 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/3dl3RH-GRIS_Pause_Menu.md) |
| 706 | wave greek frieze 5 (animated) / 程序化水体或海面效果 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/XtSBDK-wave_greek_frieze_5_animated_.md) |
| 707 | Real time PBR Volumetric Clouds / 实时体积云学习案例 | 云、雾、烟与体积积分 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/MstBWs-Real_time_PBR_Volumetric_Clouds.md) |
| 708 | Mike / 高质量的 SDF 角色建模案例 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/MsXGWr-Mike.md) |
| 709 | Mandelbrot - smooth / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/4df3Rn-Mandelbrot_-_smooth.md) |
| 710 | Gaussian Blur / 单 pass 视频高斯模糊示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 92 | [doc](../curation/deep-generated/shaders/XdfGDH-Gaussian_Blur.md) |
| 711 | 2D Vector Field Flow / 矢量场/速度场可视化工具 | 读 ShaderToy 工程、拆函数与调试 | 2 | tutorial | 91 | [doc](../curation/deep-generated/shaders/4s23DG-2D_Vector_Field_Flow.md) |
| 712 | Repelling / 解析球体渲染和简易碰撞排斥案例 | 相机射线与解析几何求交 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/XdjXWK-Repelling.md) |
| 713 | Fractal Explorer / 太空、星云或天体视觉效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/4s3GW2-Fractal_Explorer.md) |
| 714 | Veach 1997 Fig 9.4 / 太空、星云或天体视觉效果 | PBR、BRDF、粗糙度与金属度 | 5 | tutorial | 97 | [doc](../curation/deep-generated/shaders/lsV3zV-Veach_1997_Fig_9.4.md) |
| 715 | Foamy water / 低成本 2D 水面泡沫纹理 | 水体与海面 | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/llcXW7-Foamy_water.md) |
| 716 | Paper scroll / 文字、UI 或交互游戏类 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/WtjGRc-Paper_scroll.md) |
| 717 | Volumetric 3D fluid / 太空、星云或天体视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/wlG3RW-Volumetric_3D_fluid.md) |
| 718 | HexaGold 2 / 结构清晰的六边形 SDF 隧道 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/sltSR2-HexaGold_2.md) |
| 719 | Electric Eel Universe / 火焰、能量或发光体效果 | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 87 | [doc](../curation/deep-generated/shaders/cdV3DW-Electric_Eel_Universe.md) |
| 720 | Voxel Terrain Minmax Traversal / 把高度场压进 cubemap | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/csscD4-Voxel_Terrain_Minmax_Traversal.md) |
| 721 | Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/ts2cWm-Primitive_Portrait.md) |
| 722 | Biological Particles / 高度压缩的多缓冲生态模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/3tBGzh-Biological_Particles.md) |
| 723 | Procedural Swords / 完整的像素剑生成管线 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/slBXWc-Procedural_Swords.md) |
| 724 | Unstable Universe / 多 pass 后处理链条示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/wtlfz8-Unstable_Universe.md) |
| 725 | kbmarcher genuary14 2024 / 以程序几何为核心的三维 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 85 | [doc](../curation/deep-generated/shaders/lcfXD8-kbmarcher_genuary14_2024.md) |
| 726 | ValleyRace / 面向速度感的多 pass 程序场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/MlKGWK-ValleyRace.md) |
| 727 | The Cave / 以程序几何为核心的三维 shader | 地形、山谷、沙漠与自然场景 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MsX3RH-The_Cave.md) |
| 728 | Quadtree Truchet / 程序化自然地形或植被场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4t3BW4-Quadtree_Truchet.md) |
| 729 | Blurry Spheres / 紧凑的单 pass 景深示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4scBW8-Blurry_Spheres.md) |
| 730 | Glorious Line Algorithm / 图像后处理或屏幕滤镜效果 | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 93 | [doc](../curation/deep-generated/shaders/4tc3DX-Glorious_Line_Algorithm.md) |
| 731 | Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的... | 水体与海面 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/4l23Rh-Elevated_coast.md) |
| 732 | Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader | 相机射线与解析几何求交 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4lSXzh-Traced_Minkowski_Tube.md) |
| 733 | Warp Speed 2 / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/4tjSDt-Warp_Speed_2.md) |
| 734 | Soap bubbles 2D / 绿色背景上的多层透明肥皂泡 | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../curation/deep-generated/shaders/llsSDf-Soap_bubbles_2D.md) |
| 735 | Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本 | 云、雾、烟与体积积分 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XlSSzV-Another_Cloudy_Tunnel_2.md) |
| 736 | Snow (as shown in sweden) / Snow (as shown in sweden) 相关的程序... | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 83 | [doc](../curation/deep-generated/shaders/Mdt3Df-Snow_as_shown_in_sweden_.md) |
| 737 | Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示 | 高度场追踪：海面、地形与单值表面 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md) |
| 738 | Time Coordinates / Time Coordinates 相关的程序视觉效果 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 85 | [doc](../curation/deep-generated/shaders/Xd2XWR-Time_Coordinates.md) |
| 739 | Britney's Spaceship / video texture 驱动的分形飞船 raymarch... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4tX3Rj-Britney_s_Spaceship.md) |
| 740 | Squishy balls / 把简化物理状态写进 feedback buffer | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/ltjBzK-Squishy_balls.md) |
| 741 | Noise Flow Lines / 二维噪声流线实时近似方案 | Hash、随机、噪声与 fBM | 3 | core | 91 | [doc](../curation/deep-generated/shaders/lsyfDV-Noise_Flow_Lines.md) |
| 742 | Lava blaster / 流体、烟雾或粒子类动态效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/WdtXzs-Lava_blaster.md) |
| 743 | Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示 | 高度场追踪：海面、地形与单值表面 | 5 | tutorial | 96 | [doc](../curation/deep-generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md) |
| 744 | Flying Centipede / 单 pass 程序生物 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/ttlGR4-Flying_Centipede.md) |
| 745 | PBR + IBL / PBR + IBL 是一个在 Shadertoy 中实现完整... | PBR、BRDF、粗糙度与金属度 | 5 | reference | 98 | [doc](../curation/deep-generated/shaders/3tlBW7-PBR_IBL.md) |
| 746 | One Way Trip / 太空、星云或天体视觉效果 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 91 | [doc](../curation/deep-generated/shaders/WlSSWV-One_Way_Trip.md) |
| 747 | crumpledWave / 程序化水体或海面效果 | 水体与海面 | 1 | case-study | 82 | [doc](../curation/deep-generated/shaders/3ttSzr-crumpledWave.md) |
| 748 | Outline #1: Voxel tunnel / 程序视觉效果与 shader 技法 | 体素、网格遍历与离散空间 | 2 | case-study | 87 | [doc](../curation/deep-generated/shaders/MscBRs-Outline_1_Voxel_tunnel.md) |
| 749 | Protoplanet / 程序 crater 行星 | 星空、星云、行星与宇宙尺度 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/XsGBDt-Protoplanet.md) |
| 750 | Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar... | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4sX3Rn-Menger_Sponge.md) |
| 751 | [SH16B] valley flight / 山谷飞行 raymarch | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/XldGR7-_SH16B_valley_flight.md) |
| 752 | Transparent Lattice / 透明晶格体积累积 shader | 半透明、次表面散射与有机材质 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/Xd3SDs-Transparent_Lattice.md) |
| 753 | Everything's A Caustic / “流体场驱动焦散”的多 pass shader | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/WdBGDm-Everything_s_A_Caustic.md) |
| 754 | Xor - Cool Lake / 短小的水面折射/反射参考 | 水体与海面 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/MlXGWf-Xor_-_Cool_Lake.md) |
| 755 | CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 相机射线与解析几何求交 | 2 | tutorial | 95 | [doc](../curation/deep-generated/shaders/lsfGDB-CoordSys_-_intersection.md) |
| 756 | Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| 757 | Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/mdB3Rh-Alien_Space_Jockey.md) |
| 758 | [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/csjGDD-_In_rcia_2022_Energetic_Flyby.md) |
| 759 | Fast Atmosphere / 面向实时用途的半物理大气散射 shader | 云、雾、烟与体积积分 | 5 | reference | 98 | [doc](../curation/deep-generated/shaders/lcfSRl-Fast_Atmosphere.md) |
| 760 | Music - Always With Me / Music - Always With Me 的价值在两个方向 | 音频、鼠标、键盘与交互控制 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/t3cfWf-Music_-_Always_With_Me.md) |
| 761 | Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/tslfWs-Rubik_s_Ball.md) |
| 762 | Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/Xd2GW3-Industry_II_sound_.md) |
| 763 | Creepy Mountains / 很适合学习 2D 氛围剪影的样本 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/Xlf3Rj-Creepy_Mountains.md) |
| 764 | Flower of life RGB / Flower of life RGB 相关的程序视觉效果 | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/4dGGzc-Flower_of_life_RGB.md) |
| 765 | 96-bit 8x12 Font / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/Mt2GWD-96-bit_8x12_Font.md) |
| 766 | The Sanctuary / “氛围音乐驱动视觉”的代表样本 | 音频、鼠标、键盘与交互控制 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/4ddfWX-The_Sanctuary.md) |
| 767 | Fluid solver / 压缩到单 buffer 的流体模拟参考 | 流体、粒子、反应扩散与元胞自动机 | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/XlsBDf-Fluid_solver.md) |
| 768 | Flame in the wind / 火焰、能量或发光体效果 | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/4tXXRn-Flame_in_the_wind.md) |
| 769 | Gravitational waves / 把水波反馈用于引力波视觉化的 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/ldy3zK-Gravitational_waves.md) |
| 770 | VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | 云、雾、烟与体积积分 | 5 | tutorial | 97 | [doc](../curation/deep-generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md) |
| 771 | Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模... | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/7tSSDD-Mountains_Lakes.md) |
| 772 | UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/7t3fzs-UI_Test_4.md) |
| 773 | grass field with blades / SDF 独立草叶草场 | 地形、山谷、沙漠与自然场景 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/dd2cWh-grass_field_with_blades.md) |
| 774 | Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| 775 | Underwater Sun Rays / 程序化水体或海面效果 | 水体与海面 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/tdlXDM-Underwater_Sun_Rays.md) |
| 776 | Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/Xs3XW4-Commodore_64.md) |
| 777 | Vein Melter / Vein Melter 相关的程序视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/Mtc3Dj-Vein_Melter.md) |
| 778 | The cubitree / 分形方块树 raymarch | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4dXSzn-The_cubitree.md) |
| 779 | Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lslfRN-Dry_Rocky_Gorge.md) |
| 780 | deadly_halftones / 以程序几何为核心的三维 shader | 风格化插画、海报、笔触与非真实感渲染 | 5 | reference | 90 | [doc](../curation/deep-generated/shaders/MddcRr-deadly_halftones.md) |
| 781 | Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr... | PBR、BRDF、粗糙度与金属度 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/Xtt3Wn-Fractal_Cave.md) |
| 782 | Circle & Polygon Lens Flare / Circle & Polygon Lens Flare 是一个... | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/Xlc3D2-Circle_Polygon_Lens_Flare_.md) |
| 783 | GCLH [Commented] / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 90 | [doc](../curation/deep-generated/shaders/Mt33W2-GCLH_Commented_.md) |
| 784 | Brush Experiment 2 / 以程序几何为核心的三维 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/lt23D3-Brush_Experiment_2.md) |
| 785 | Industry / 纯程序 2D 工业场景 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/Msf3D7-Industry.md) |
| 786 | Everflow / 程序化水体或海面效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 92 | [doc](../curation/deep-generated/shaders/ttBcWm-Everflow.md) |
| 787 | My virtual slime molds / 二维黏菌反馈系统 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/WtBcDG-My_virtual_slime_molds.md) |
| 788 | Endless living creature / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/tljXWy-Endless_living_creature.md) |
| 789 | Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/tlcXWX-Math_Zoo_-_Alien_Orb.md) |
| 790 | Smoothsteps / Smoothsteps 相关的程序视觉效果 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 93 | [doc](../curation/deep-generated/shaders/st2BRd-Smoothsteps.md) |
| 791 | Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本 | Hash、随机、噪声与 fBM | 4 | core | 94 | [doc](../curation/deep-generated/shaders/mlsSWH-Visualizing_Curl_Noise.md) |
| 792 | Aurora [399 chars] / 极短 volumetric godray 参考 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/M3dSzs-Aurora_399_chars_.md) |
| 793 | Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin... | 体素、网格遍历与离散空间 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/7ds3zB-Sphere_of_cubes.md) |
| 794 | Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | PBR、BRDF、粗糙度与金属度 | 5 | tutorial | 98 | [doc](../curation/deep-generated/shaders/4sSXWt-Direct_Light_using_MIS.md) |
| 795 | kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4lX3RB-kali-traps_d.md) |
| 796 | hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader | 云、雾、烟与体积积分 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/MlB3Wt-hypertexture_-_trabeculum_2.md) |
| 797 | Voxel Corridor / 以程序几何为核心的三维 shader | 体素、网格遍历与离散空间 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/MdVSDh-Voxel_Corridor.md) |
| 798 | Disco Sun Vortex / 暖色抽象太阳涡旋 | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/7cfGzn-Disco_Sun_Vortex.md) |
| 799 | Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 法线、阴影、AO 与基础光照 | 5 | tutorial | 96 | [doc](../curation/deep-generated/shaders/dlcXR4-Analytic_Direct_Lighting.md) |
| 800 | watercolor / 视频水彩风格化 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/ltyGRV-watercolor.md) |
| 801 | Light rays / 非常干净的 2D light rays 函数样本 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 90 | [doc](../curation/deep-generated/shaders/lljGDt-Light_rays.md) |
| 802 | A faster triangle noise / A faster triangle noise 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/4t2SDh-A_faster_triangle_noise.md) |
| 803 | The road to Hell / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 85 | [doc](../curation/deep-generated/shaders/Mds3Rn-The_road_to_Hell.md) |
| 804 | RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | SDF 基元、布尔组合与 Raymarching | 1 | tutorial | 98 | [doc](../curation/deep-generated/shaders/WtGXDD-RayMarching_starting_point.md) |
| 805 | Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/tlX3zs-Lattice_Reaction.md) |
| 806 | Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | 音频、鼠标、键盘与交互控制 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lds3zr-Ribbons.md) |
| 807 | Equi-Angular Sampling / 参与介质重要性采样教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/Xdf3zB-Equi-Angular_Sampling.md) |
| 808 | Voronoi - metrics / Voronoi - metrics 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 1 | tutorial | 92 | [doc](../curation/deep-generated/shaders/MdSGRc-Voronoi_-_metrics.md) |
| 809 | runes / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/MsXSRn-runes.md) |
| 810 | Terrain Tubes / 程序化自然地形或植被场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/4sjXzG-Terrain_Tubes.md) |
| 811 | Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../curation/deep-generated/shaders/MdGfDG-Space_Glider_2020_VR.md) |
| 812 | Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区 | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/Xttcz2-Volumetric_Overcast_Clouds.md) |
| 813 | [SIG15] sigmoids n sines / 纯数学 2D procedural 条目 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 89 | [doc](../curation/deep-generated/shaders/ltfXzj-_SIG15_sigmoids_n_sines.md) |
| 814 | Orbital Flights / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/4lVGRy-Orbital_Flights.md) |
| 815 | Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 3 | case-study | 89 | [doc](../curation/deep-generated/shaders/tcccRl-Stormy_Torus_527_.md) |
| 816 | Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/tsGXWm-Asteroid_Debris.md) |
| 817 | Input - Time / 以程序几何为核心的三维 shader | Shader 内应用、小游戏、GUI 与文字系统 | 1 | tutorial | 88 | [doc](../curation/deep-generated/shaders/lsXGz8-Input_-_Time.md) |
| 818 | Iterations - trigonometric / Iterations - trigonometric 相关的程... | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/Mdl3RH-Iterations_-_trigonometric.md) |
| 819 | Input - Mouse / Input - Mouse 相关的程序视觉效果 | Shader 内应用、小游戏、GUI 与文字系统 | 1 | tutorial | 89 | [doc](../curation/deep-generated/shaders/Mss3zH-Input_-_Mouse.md) |
| 820 | VCR distortion / 单 pass 老录像带劣化滤镜 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/ldjGzV-VCR_distortion.md) |
| 821 | Kepler 256o / 解析球体行星渲染样本 | 星空、星云、行星与宇宙尺度 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/XsjGRd-Kepler_256o.md) |
| 822 | SH - visualizer / MIT 许可的 spherical harmonics 教学可视化 | SDF 基元、布尔组合与 Raymarching | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/lsfXWH-SH_-_visualizer.md) |
| 823 | Sphere - occlusion / Sphere - occlusion 相关的程序视觉效果 | 法线、阴影、AO 与基础光照 | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/4djSDy-Sphere_-_occlusion.md) |
| 824 | Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +... | 相机射线与解析几何求交 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/3dXGWB-Stop_Motion_Fox.md) |
| 825 | [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 93 | [doc](../curation/deep-generated/shaders/XlccWH-_SH18_Rabbit_Character.md) |
| 826 | Noise 3D Fly Through / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 3 | core | 89 | [doc](../curation/deep-generated/shaders/4ddXW4-Noise_3D_Fly_Through.md) |
| 827 | ♫ Neuron proximitors / ♫ Neuron proximitors 是一个♫ Neuro... | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/XlsBDj-_Neuron_proximitors_.md) |
| 828 | String theory / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/XdSSz1-String_theory.md) |
| 829 | Simple path tracer / 教学型单 pass path tracer | PBR、BRDF、粗糙度与金属度 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4tl3z4-Simple_path_tracer.md) |
| 830 | Wonderland / 单 pass SDF 童话 diorama | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 95 | [doc](../curation/deep-generated/shaders/W3fBR7-Wonderland.md) |
| 831 | Space Orb / 2D 风格化行星 renderer | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4fsXDj-Space_Orb.md) |
| 832 | GM Shaders: CRT / 结构清楚的 CRT 后处理教程 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/DtscRf-GM_Shaders_CRT.md) |
| 833 | CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/slccDX-CURIOUS_CRYSTAL.md) |
| 834 | UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra... | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/NddGzH-UV_Mapping_Truchet_Tiles.md) |
| 835 | Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景 | 相机射线与解析几何求交 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/tlSSDV-Robotic_Arm_Hunting_Lights.md) |
| 836 | You Are Here / 程序化沙发静物场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/fdSGRy-You_Are_Here.md) |
| 837 | Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap | 体素、网格遍历与离散空间 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/WdlyWs-Voxel_Cone_Tracing.md) |
| 838 | Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | Shader 内应用、小游戏、GUI 与文字系统 | 1 | tutorial | 92 | [doc](../curation/deep-generated/shaders/lsXGzf-Input_-_Keyboard.md) |
| 839 | Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr... | 体素、网格遍历与离散空间 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/4sB3D1-Lanterns.md) |
| 840 | Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/lsXSDn-Matrix_Rain_Shader.md) |
| 841 | Deform - square tunnel / Deform - square tunnel 相关的程序视觉效果 | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/Ms2SWW-Deform_-_square_tunnel.md) |
| 842 | The Eye / 图像后处理或屏幕滤镜效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | case-study | 87 | [doc](../curation/deep-generated/shaders/Xd2XDm-The_Eye.md) |
| 843 | Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景 | 体素、网格遍历与离散空间 | 4 | core | 93 | [doc](../curation/deep-generated/shaders/MlfGR4-Voxel_Pac-Man.md) |
| 844 | Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/4lGSDw-Fourier_-_interpolation.md) |
| 845 | Rotating Structure / 高质量 distance field 空间变形样本 | 空间重复、镜像、折叠与分形距离估计 | 4 | reference | 92 | [doc](../curation/deep-generated/shaders/XtSGDK-Rotating_Structure.md) |
| 846 | Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim... | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/ltfSWn-Mandelbulb_-_derivative.md) |
| 847 | Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/Msc3z8-Shadering_Chameleon_V2.0.md) |
| 848 | Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/4dtGWM-Arlo.md) |
| 849 | A river / 程序化水体或海面效果 | 水体与海面 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/MsSGWK-A_river.md) |
| 850 | Noise animation - Watery / 程序化水体或海面效果 | 水体与海面 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/MssSRS-Noise_animation_-_Watery.md) |
| 851 | Ohanami Stipple / 程序化自然地形或植被场景 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4tVcWR-Ohanami_Stipple.md) |
| 852 | Glow City / 火焰、能量或发光体效果 | 大型场景组织、材质 ID、模块化与镜头 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XlsyWB-Glow_City.md) |
| 853 | Starship_reentry / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 2 | case-study | 85 | [doc](../curation/deep-generated/shaders/XX3fDH-Starship_reentry.md) |
| 854 | Hexagon X5 / 以程序几何为核心的三维 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4cVfWG-Hexagon_X5.md) |
| 855 | The Chaos Factory / 太空、星云或天体视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/XfdyRX-The_Chaos_Factory.md) |
| 856 | Bubble Buckey Balls / 以程序几何为核心的三维 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lslSRf-Bubble_Buckey_Balls.md) |
| 857 | Server Room / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MdySzc-Server_Room.md) |
| 858 | Beneath the Sea / 程序化水体或海面效果 | 水体与海面 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4ljXWh-Beneath_the_Sea.md) |
| 859 | Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra... | 地形、山谷、沙漠与自然场景 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/MtGcWh-Eroded_Terrain_Noise.md) |
| 860 | Video Glitch / Video Glitch 相关的程序视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/XtK3W3-Video_Glitch.md) |
| 861 | Gradient Flow / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/wdyczG-Gradient_Flow.md) |
| 862 | liquid warp / liquid warp 相关的程序视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/wtXXD2-liquid_warp.md) |
| 863 | 3D Audio Visualizer / 火焰、能量或发光体效果 | 音频、鼠标、键盘与交互控制 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/dtl3Dr-3D_Audio_Visualizer.md) |
| 864 | pyroclastic explosion / 以程序几何为核心的三维 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XdfGz8-pyroclastic_explosion.md) |
| 865 | Rainy London / 太空、星云或天体视觉效果 | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/XdSGDc-Rainy_London.md) |
| 866 | Abandoned Construction / 程序化 herringbone 建筑场景 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../curation/deep-generated/shaders/wdVGD3-Abandoned_Construction.md) |
| 867 | Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/Wt33zH-Geometric_Cellular_Surfaces.md) |
| 868 | Cube Circle Sketch / 以程序几何为核心的三维 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/3dtBWX-Cube_Circle_Sketch.md) |
| 869 | [4k] The vanishing of Ashlar / [4k] The vanishing of Ashlar 是一... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 91 | [doc](../curation/deep-generated/shaders/3sBBRK-_4k_The_vanishing_of_Ashlar.md) |
| 870 | Crypt Roots / Crypt Roots 相关的程序视觉效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/wdXSWn-Crypt_Roots.md) |
| 871 | Non-Euclidean world / 以 face traversal 和 portal trans... | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/WsXcWn-Non-Euclidean_world.md) |
| 872 | Seigaiha Mandala / 太空、星云或天体视觉效果 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/WdtGWf-Seigaiha_Mandala.md) |
| 873 | Flying into digital tunnel / 清楚的程序化数字隧道 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/wsGSRz-Flying_into_digital_tunnel.md) |
| 874 | Curved Surface Reflection / Curved Surface Reflection 相关的程序... | 相机射线与解析几何求交 | 4 | core | 90 | [doc](../curation/deep-generated/shaders/msjXDR-Curved_Surface_Reflection.md) |
| 875 | Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马 | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/Ns2fzy-Kleinian_Seahorse.md) |
| 876 | Bim Boom Bam / Bim Boom Bam 相关的程序视觉效果 | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/lcKGRc-Bim_Boom_Bam.md) |
| 877 | Wax (fake subsurface) / SDF 蜡质材质演示 | 半透明、次表面散射与有机材质 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/lslXRj-Wax_fake_subsurface_.md) |
| 878 | Morning city / Morning city 相关的程序视觉效果 | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 89 | [doc](../curation/deep-generated/shaders/XsBSRG-Morning_city.md) |
| 879 | Space Race / 大型单 pass 太空赛车 raymarch shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/XtfGzj-Space_Race.md) |
| 880 | fractal pulse / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 88 | [doc](../curation/deep-generated/shaders/MlsfR4-fractal_pulse.md) |
| 881 | Stateless Fight / 图像后处理或屏幕滤镜效果 | 相机射线与解析几何求交 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/tslGz7-Stateless_Fight.md) |
| 882 | Promethean / 火焰、能量或发光体效果 | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4tB3zV-Promethean.md) |
| 883 | [SIG15] Eve Arrives / [SIG15] Eve Arrives 是一个程序化自然地形或... | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/llsXRX-_SIG15_Eve_Arrives.md) |
| 884 | Gameboy / 文字、UI 或交互游戏类 shader | 音频、鼠标、键盘与交互控制 | 2 | case-study | 88 | [doc](../curation/deep-generated/shaders/XdlGzr-Gameboy_.md) |
| 885 | Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 1 | tutorial | 95 | [doc](../curation/deep-generated/shaders/Msf3WH-Noise_-_simplex_-_2D.md) |
| 886 | Pangram / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/XdXGRB-Pangram.md) |
| 887 | Fur Distance Field / 以程序几何为核心的三维 shader | 云、雾、烟与体积积分 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XsfSR8-Fur_Distance_Field.md) |
| 888 | Cheap curvature / 以程序几何为核心的三维 shader | 法线、阴影、AO 与基础光照 | 3 | tutorial | 94 | [doc](../curation/deep-generated/shaders/Xts3WM-Cheap_curvature.md) |
| 889 | Sky001 / 分形结构或迭代形体效果 | 云、雾、烟与体积积分 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XsVGz3-Sky001_.md) |
| 890 | Shadertext proportional spacing / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | reference | 90 | [doc](../curation/deep-generated/shaders/4s3XDn-Shadertext_proportional_spacing.md) |
| 891 | [SH18] Humanimation / [SH18] Humanimation 是一个用硬编码动作采样... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/ltdcW7-_SH18_Humanimation_.md) |
| 892 | Creation Stone / 透明蓝色宝石/水晶 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | reference | 96 | [doc](../curation/deep-generated/shaders/XdcyDM-Creation_Stone.md) |
| 893 | kaleidoscopic iterative function / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MdKyRw-kaleidoscopic_iterative_function.md) |
| 894 | 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader | 体素、网格遍历与离散空间 | 4 | tutorial | 95 | [doc](../curation/deep-generated/shaders/mltyDX-2D_SDF_Quadtree_Prisms.md) |
| 895 | Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | 水体与海面 | 4 | reference | 95 | [doc](../curation/deep-generated/shaders/DtBGWW-Rough_Seas_Porthole.md) |
| 896 | Cube Castle / 程序化体素城堡生成器 | 体素、网格遍历与离散空间 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/DtBGzt-Cube_Castle.md) |
| 897 | Neon Tunnel / 火焰、能量或发光体效果 | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/wl2SRK-Neon_Tunnel.md) |
| 898 | Even faster procedural ocean / 追求速度的单 pass 程序海面 | 水体与海面 | 3 | tutorial | 95 | [doc](../curation/deep-generated/shaders/3scfD7-Even_faster_procedural_ocean.md) |
| 899 | Pixel Art Aesthetics / Pixel Art Aesthetics 相关的程序视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md) |
| 900 | subsurface lighting model / SSS 近似材质测试 shader | 半透明、次表面散射与有机材质 | 3 | tutorial | 97 | [doc](../curation/deep-generated/shaders/dltGWl-subsurface_lighting_model.md) |
| 901 | The Exorcist / 以程序几何为核心的三维 shader | 复刻、致敬、完整 demo 与工程案例 | 4 | reference | 90 | [doc](../curation/deep-generated/shaders/ftGSDV-The_Exorcist.md) |
| 902 | Microraymarcher (156 chars) / 以程序几何为核心的三维 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 87 | [doc](../curation/deep-generated/shaders/DlBcz1-Microraymarcher_156_chars_.md) |
| 903 | Digital Rain / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/ldccW4-Digital_Rain.md) |
| 904 | Re-entry / 单 pass 的重返大气体积火球 | 火焰、极光、闪电、等离子与能量线 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/4dGyRh-Re-entry.md) |
| 905 | Water / 程序化水体或海面效果 | 水体与海面 | 1 | case-study | 83 | [doc](../curation/deep-generated/shaders/4slGRM-Water.md) |
| 906 | Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 1 | tutorial | 94 | [doc](../curation/deep-generated/shaders/ldB3zc-Voronoi_-_smooth.md) |
| 907 | Wind Waker Ocean / 程序化水体或海面效果 | 水体与海面 | 2 | core | 91 | [doc](../curation/deep-generated/shaders/ltfGD7-Wind_Waker_Ocean.md) |
| 908 | Ancient Temple / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4lX3Rj-Ancient_Temple.md) |
| 909 | Page Curl Effect on Ball / 图像后处理或屏幕滤镜效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XtX3R2-Page_Curl_Effect_on_Ball.md) |
| 910 | Iterations - inversion 2 / Iterations - inversion 2 相关的程序视觉效果 | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/4t3SzN-Iterations_-_inversion_2.md) |
| 911 | Where the River Goes (+ PostFX) / 程序水体与波浪效果 | 水体与海面 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md) |
| 912 | Volumetric cloud / 球形包围体内的体积云 raymarch shader | 云、雾、烟与体积积分 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/4ldGRf-Volumetric_cloud.md) |
| 913 | desert / 程序化自然地形或植被场景 | 地形、山谷、沙漠与自然场景 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/ltcGDl-desert.md) |
| 914 | yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个以程序几何为核心的三维... | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/X3GGW3-yoke_-_mouse.md) |
| 915 | HardSurface Sphere [2] / 以程序几何为核心的三维 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/fdGfW1-HardSurface_Sphere_2_.md) |
| 916 | Night's Backbone / 纯程序化银河生成样本 | 星空、星云、行星与宇宙尺度 | 3 | core | 93 | [doc](../curation/deep-generated/shaders/fdyfDm-Night_s_Backbone.md) |
| 917 | 3D Water Box / 程序化水体或海面效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 97 | [doc](../curation/deep-generated/shaders/dscfRf-3D_Water_Box.md) |
| 918 | Raytraced Swept BSpline Surfaces / 以程序几何为核心的三维 shader | 相机射线与解析几何求交 | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md) |
| 919 | Ray Marching Experiment 43 / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/lstXRl-Ray_Marching_Experiment_43.md) |
| 920 | Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层 | 地形、山谷、沙漠与自然场景 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/Msf3zX-Foggy_Mountains_2.md) |
| 921 | Raytraced Quartic Surface / 解析四次曲面 ray tracing shader | 相机射线与解析几何求交 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/XsGyDh-Raytraced_Quartic_Surface.md) |
| 922 | Terrian / 程序雪山峡谷与水面场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 94 | [doc](../curation/deep-generated/shaders/Xd3fR7-Terrian.md) |
| 923 | Towers of Life / 把 Conway's Game of Life 历史堆叠成三维... | 流体、粒子、反应扩散与元胞自动机 | 5 | tutorial | 96 | [doc](../curation/deep-generated/shaders/MsXfRH-Towers_of_Life.md) |
| 924 | Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre... | SDF 基元、布尔组合与 Raymarching | 5 | reference | 95 | [doc](../curation/deep-generated/shaders/4tXcRl-Simple_Greeble_-_Split4.md) |
| 925 | [SH18] Humanity / [SH18] Humanity 是一个程序化水体或海面效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 98 | [doc](../curation/deep-generated/shaders/XttcWn-_SH18_Humanity.md) |
| 926 | [SH18] Ink Drawing / [SH18] Ink Drawing 是一个以程序几何为核心的... | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/MltcDB-_SH18_Ink_Drawing.md) |
| 927 | Beautypi / Beautypi 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/lsfGRr-Beautypi.md) |
| 928 | Cell / 受音乐频段驱动的有机细胞管线 shader | 音频、鼠标、键盘与交互控制 | 4 | core | 94 | [doc](../curation/deep-generated/shaders/Xdl3R4-Cell.md) |
| 929 | BlackHole / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/XdjXDy-BlackHole.md) |
| 930 | 2D SDF Toy / 以程序几何为核心的三维 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 93 | [doc](../curation/deep-generated/shaders/XsyGRW-2D_SDF_Toy.md) |
| 931 | Aurora Explorer [re] / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/4dtSzX-Aurora_Explorer_re_.md) |
| 932 | A lonely diamond... / 以程序几何为核心的三维 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/ltfXDM-A_lonely_diamond.md) |
| 933 | post: bokeh blur, octagon 4pass / 屏幕空间后处理效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 92 | [doc](../curation/deep-generated/shaders/lst3Df-post_bokeh_blur_octagon_4pass.md) |
| 934 | filtered checker (box, 2D) / 屏幕空间后处理效果 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/XlcSz2-filtered_checker_box_2D_.md) |
| 935 | in space / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 2 | core | 87 | [doc](../curation/deep-generated/shaders/sldGDf-in_space.md) |
| 936 | simple refraction test / 以程序几何为核心的三维 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | tutorial | 91 | [doc](../curation/deep-generated/shaders/flcSW2-simple_refraction_test.md) |
| 937 | RiverScape / 水体峡湾 progressive path tracer | PBR、BRDF、粗糙度与金属度 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/dlSGWD-RiverScape.md) |
| 938 | Glossy Gradients / Glossy Gradients 相关的程序视觉效果 | 坐标系统、时间驱动与调色 | 1 | case-study | 82 | [doc](../curation/deep-generated/shaders/lX2GDR-Glossy_Gradients.md) |
| 939 | Mycorrhizae [294] / 以程序几何为核心的三维 shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/33VGzW-Mycorrhizae_294_.md) |
| 940 | Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page | 体素、网格遍历与离散空间 | 5 | reference | 98 | [doc](../curation/deep-generated/shaders/WdjfDG-Isosurface_with_SSS.md) |
| 941 | oklab - optimized color mix / 太空、星云或天体视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 1 | tutorial | 94 | [doc](../curation/deep-generated/shaders/ttcyRS-oklab_-_optimized_color_mix.md) |
| 942 | Reservoir sampling / 以程序几何为核心的三维 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/stVfWc-Reservoir_sampling.md) |
| 943 | smoke rings / 2D 程序烟环 | 云、雾、烟与体积积分 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4dVXDt-smoke_rings.md) |
| 944 | Snowy / 程序化自然地形或植被场景 | Hash、随机、噪声与 fBM | 2 | case-study | 86 | [doc](../curation/deep-generated/shaders/4dl3R4-Snowy.md) |
| 945 | Drippy Room / 早期 multipass 水面房间示例 | 流体、粒子、反应扩散与元胞自动机 | 4 | tutorial | 94 | [doc](../curation/deep-generated/shaders/MstGWX-Drippy_Room.md) |
| 946 | Sparse grid marching / 以程序几何为核心的三维 shader | 体素、网格遍历与离散空间 | 3 | tutorial | 93 | [doc](../curation/deep-generated/shaders/XlfGDs-Sparse_grid_marching.md) |
| 947 | Windows 95 / 程序化水体或海面效果 | 风格化插画、海报、笔触与非真实感渲染 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/XstXR2-Windows_95.md) |
| 948 | font morph / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 1 | case-study | 85 | [doc](../curation/deep-generated/shaders/ltcXzs-font_morph.md) |
| 949 | My First Shader Sound / 完整的 shader sound 示例 | 音频、鼠标、键盘与交互控制 | 4 | tutorial | 96 | [doc](../curation/deep-generated/shaders/MtGSWc-My_First_Shader_Sound.md) |
| 950 | Möbius balls / Möbius balls 是一个以程序几何为核心的三维 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/ldl3zr-M_bius_balls.md) |
| 951 | Sphere mappings / Sphere mappings 相关的程序视觉效果 | 坐标系统、时间驱动与调色 | 2 | tutorial | 92 | [doc](../curation/deep-generated/shaders/4sjXW1-Sphere_mappings.md) |
| 952 | Hangman+Alphabet Recognizer CNN / 程序视觉效果与 shader 技法 | Shader 内应用、小游戏、GUI 与文字系统 | 5 | reference | 96 | [doc](../curation/deep-generated/shaders/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| 953 | More Fractal Ropes / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/7sscW4-More_Fractal_Ropes.md) |
| 954 | BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 98 | [doc](../curation/deep-generated/shaders/7dscD2-BattleShips.md) |
| 955 | Decodering / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 1 | case-study | 84 | [doc](../curation/deep-generated/shaders/cdKBWG-Decodering.md) |
| 956 | Haunted Forest / 自然景观场景，包含地形、天空或云层 | 地形、山谷、沙漠与自然场景 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/4dl3z7-Haunted_Forest.md) |
| 957 | 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 91 | [doc](../curation/deep-generated/shaders/lsVSRt-80_s_raymarching.md) |
| 958 | Dynamical Flame / 太空、星云或天体视觉效果 | 流体、粒子、反应扩散与元胞自动机 | 4 | core | 92 | [doc](../curation/deep-generated/shaders/lld3z8-Dynamical_Flame.md) |
| 959 | Light Circles / 太空、星云或天体视觉效果 | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 82 | [doc](../curation/deep-generated/shaders/MlyGzW-Light_Circles.md) |
| 960 | I've seen... / 太空、星云或天体视觉效果 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../curation/deep-generated/shaders/ll3fz4-I_ve_seen.md) |
| 961 | Paper-cut Light Box / 程序化自然地形或植被场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/tsfGW4-Paper-cut_Light_Box.md) |
| 962 | Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/MlSXzG-Are_Gee_Be.md) |
| 963 | Reflect Refract TIR Fresnel RayT / 路径追踪与真实感渲染 | Hash、随机、噪声与 fBM | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md) |
| 964 | Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md) |
| 965 | galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/Ms3czX-galaxy_spirals_ellipmod_Perlin.md) |
| 966 | Paroi Jaune / 黄色岩壁/地貌特写 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XdycWG-Paroi_Jaune.md) |
| 967 | Smoothstep Integral / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/sdBSWc-Smoothstep_Integral.md) |
| 968 | Basic Color Picker / 以程序几何为核心的三维 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | tutorial | 87 | [doc](../curation/deep-generated/shaders/4cjBDc-Basic_Color_Picker.md) |
| 969 | Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md) |
| 970 | Phosphor 2 [318] / 太空、星云或天体视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/WXKGRd-Phosphor_2_318_.md) |
| 971 | Anatomy of an explosion / 太空、星云或天体视觉效果 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/Xss3DS-Anatomy_of_an_explosion.md) |
| 972 | Area lights / 以程序几何为核心的三维 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 71 | [doc](../curation/deep-generated/shaders/ldfGWs-Area_lights.md) |
| 973 | Audio Eclipse / Audio Eclipse 相关的程序视觉效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/MdsXWM-Audio_Eclipse.md) |
| 974 | Noise Holes / Noise Holes 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/XdyXz3-Noise_Holes.md) |
| 975 | DragonBall / 以程序几何为核心的三维 shader | 纹理、Cubemap、视频与外部媒体 | 3 | core | 79 | [doc](../curation/deep-generated/shaders/Mtd3DB-DragonBall_.md) |
| 976 | Oldschool Tube / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/Mly3WV-Oldschool_Tube.md) |
| 977 | Submerge / 水下氛围 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/NdBBzm-Submerge.md) |
| 978 | Torus Hive / 火焰、能量或发光体效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/NsdXzf-Torus_Hive.md) |
| 979 | Glowing Offset Triangles / 程序化发光三角裂缝 shader | Hash、随机、噪声与 fBM | 3 | core | 82 | [doc](../curation/deep-generated/shaders/flt3zl-Glowing_Offset_Triangles.md) |
| 980 | Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p... | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/7lsGRf-Pistons_with_Motion_Blur.md) |
| 981 | Storm in a teacup / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/tsVcWt-Storm_in_a_teacup.md) |
| 982 | Decorated Christmas Spiral / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 3 | core | 82 | [doc](../curation/deep-generated/shaders/3dVfDc-Decorated_Christmas_Spiral.md) |
| 983 | anime water splash FX / 程序化水体或海面效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/wldcW2-anime_water_splash_FX.md) |
| 984 | cables2 / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/wlKXWc-cables2.md) |
| 985 | SDF Texture Font / 高价值的 SDF 字体参考 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/llcXRl-SDF_Texture_Font.md) |
| 986 | Numbers / 程序化水体或海面效果 | 水体与海面 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/4sf3RN-Numbers.md) |
| 987 | Just snow / 程序化水体或海面效果 | 水体与海面 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/ldsGDn-Just_snow.md) |
| 988 | Raymarched Surface Displacement / 以程序几何为核心的三维 shader | 音频、鼠标、键盘与交互控制 | 4 | advanced | 72 | [doc](../curation/deep-generated/shaders/4dj3Dw-Raymarched_Surface_Displacement.md) |
| 989 | Texture Repetition I / Texture Repetition I 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 85 | [doc](../curation/deep-generated/shaders/4tsGzf-Texture_Repetition_I.md) |
| 990 | [twitch] Ink & Silver / [twitch] Ink & Silver 是一个以程序几何为... | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/wsB3Rz-_twitch_Ink_Silver.md) |
| 991 | Fur Space 3 / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/4ddSDS-Fur_Space_3.md) |
| 992 | [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/MttGz4-_SH16B_Mach_1.md) |
| 993 | Fractal Audio 01 / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/llB3W1-Fractal_Audio_01.md) |
| 994 | Sprite Sheet" Text Rendering / "Sprite Sheet" Text Rendering 是... | Hash、随机、噪声与 fBM | 2 | core | 81 | [doc](../curation/deep-generated/shaders/XtfyRS-_Sprite_Sheet_Text_Rendering.md) |
| 995 | Simpler dither godrays / 图像后处理或屏幕滤镜效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/ltsyWl-Simpler_dither_godrays.md) |
| 996 | Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch | Hash、随机、噪声与 fBM | 4 | advanced | 70 | [doc](../curation/deep-generated/shaders/md2GDD-Inercia_Royaliptic.md) |
| 997 | Path Tracing (Disney BRDF) / 以程序几何为核心的三维 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/cll3R4-Path_Tracing_Disney_BRDF_.md) |
| 998 | Easy Text in Shaders / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | advanced | 71 | [doc](../curation/deep-generated/shaders/dsGXDt-Easy_Text_in_Shaders.md) |
| 999 | Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景 | Hash、随机、噪声与 fBM | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/W3V3zR-Snub_Polygon_Raymarch_Traversal.md) |
| 1000 | Nox / 单 pass 短代码月夜云雾 shader | 云、雾、烟与体积积分 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/WfKGRD-Nox.md) |
