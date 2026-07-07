# Shadertoy 1000 Shader 学习地图与教学书

生成时间：2026-07-07T13:32:27.573Z

这份书不是按“画面像什么”浏览，而是按“学习者应该拿它学什么”组织 1000 个 shader。每个 shader 只有一个主学习章节，另有若干辅助章节；主章节用于安排学习路线，辅助章节用于交叉索引。

## 使用方法

1. 先按阶段阅读：基础语言 -> 程序几何 -> 材质 -> 自然现象 -> 状态系统 -> 完整作品。
2. 每章先看“核心样本”，再看“进阶/案例/封顶样本”。
3. 遇到大型 shader，不要从第一行开始硬读；先定位 pass、相机、几何、材质、后处理，再回到章节练习。
4. 当前分类由深读摘要全量生成，并叠加人工阅读覆盖；后续会继续按批次扩大人工覆盖范围。

## 全书状态

- Shader 总数：1000
- 人工阅读校正：1000
- 已人工读到序号：1000
- 学习阶段：6
- 学习章节：28

## 学习路线总览

### 1. 基础语言：坐标、形状、随机与读代码

让学习者能读懂单个 fragment 如何从坐标、时间和颜色函数生成画面。

本阶段样本：118，人工校正：118

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 坐标系统、时间驱动与调色 | 9 | 掌握 fragCoord 到 UV、屏幕比例修正、时间动画、palette、gamma 和基础颜色输出。 |
| 2D 形状函数、mask 与抗锯齿 | 58 | 用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。 |
| Hash、随机、噪声与 fBM | 46 | 理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。 |
| 读 ShaderToy 工程、拆函数与调试 | 5 | 建立读源码顺序：先找 pass、入口、相机、map、shade、后处理，再记录可复用函数。 |

### 2. 程序几何：射线、SDF、高度场、体素与空间折叠

从二维图形进入三维程序场景，理解射线如何命中几何以及几何如何被程序生成。

本阶段样本：233，人工校正：233

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 相机射线与解析几何求交 | 18 | 掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。 |
| SDF 基元、布尔组合与 Raymarching | 91 | 理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。 |
| 空间重复、镜像、折叠与分形距离估计 | 92 | 学习少量公式如何通过坐标变换放大成复杂结构。 |
| 高度场追踪：海面、地形与单值表面 | 5 | 掌握海面、山地、沙丘等单值表面如何用高度函数和区间搜索快速求交。 |
| 体素、网格遍历与离散空间 | 27 | 理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。 |

### 3. 材质与画面可信度：光照、透明、PBR 与后处理

理解画面从“有形体”变成“可信且好看”的关键公式。

本阶段样本：138，人工校正：138

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 法线、阴影、AO 与基础光照 | 15 | 掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。 |
| 反射、折射、Fresnel 与玻璃/水/晶体 | 40 | 学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。 |
| PBR、BRDF、粗糙度与金属度 | 20 | 理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。 |
| 半透明、次表面散射与有机材质 | 16 | 学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。 |
| Bloom、景深、运动模糊、色调映射与风格化后期 | 47 | 理解最终画面如何通过后处理获得摄影感、复古感或插画感。 |

### 4. 自然与能量现象：水、地形、云、火焰、宇宙

把前面的几何、噪声和材质组合成可识别的自然/宇宙效果。

本阶段样本：201，人工校正：201

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 水体与海面 | 39 | 学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。 |
| 地形、山谷、沙漠与自然场景 | 34 | 学习大尺度地貌、地平线雾、植被假象、相机路径和构图。 |
| 云、雾、烟与体积积分 | 49 | 掌握沿射线累积密度、透射率、散射、步长和体积光照。 |
| 火焰、极光、闪电、等离子与能量线 | 39 | 学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。 |
| 星空、星云、行星与宇宙尺度 | 40 | 学习星点、分形星云、球面行星、大气边缘和空间构图。 |

### 5. 状态系统：多 Pass、反馈、模拟、音频与交互

理解 shader 不只是单帧公式，也可以变成小型实时系统。

本阶段样本：176，人工校正：176

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 多 Pass 管线、反馈 Buffer 与时间累积 | 11 | 掌握 Buffer A/B/C/D、上一帧反馈、历史累积、重投影和 pass 分工。 |
| 流体、粒子、反应扩散与元胞自动机 | 60 | 学习如何把状态压进纹理，在 GPU 上推进动态系统。 |
| 音频、鼠标、键盘与交互控制 | 28 | 学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。 |
| 纹理、Cubemap、视频与外部媒体 | 18 | 理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。 |
| Shader 内应用、小游戏、GUI 与文字系统 | 59 | 学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。 |

### 6. 完整作品：风格、工程组织、性能与改写

把单项技术整理成完整可读、可改、可复用的作品结构。

本阶段样本：134，人工校正：134

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 风格化插画、海报、笔触与非真实感渲染 | 38 | 学习如何用有限形状、线条、色板和后期构成明确风格。 |
| 大型场景组织、材质 ID、模块化与镜头 | 47 | 学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。 |
| 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 37 | 学习短代码、高性价比近似、循环预算和视觉错觉。 |
| 复刻、致敬、完整 demo 与工程案例 | 12 | 学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。 |

## 分卷目录

| 分卷 | 样本数 | 内容 |
|---|---:|---|
| [第 1 卷：基础语言：坐标、形状、随机与读代码](shader-learning-book/01-foundation.md) | 118 | 让学习者能读懂单个 fragment 如何从坐标、时间和颜色函数生成画面。 |
| [第 2 卷：程序几何：射线、SDF、高度场、体素与空间折叠](shader-learning-book/02-geometry.md) | 233 | 从二维图形进入三维程序场景，理解射线如何命中几何以及几何如何被程序生成。 |
| [第 3 卷：材质与画面可信度：光照、透明、PBR 与后处理](shader-learning-book/03-material.md) | 138 | 理解画面从“有形体”变成“可信且好看”的关键公式。 |
| [第 4 卷：自然与能量现象：水、地形、云、火焰、宇宙](shader-learning-book/04-natural.md) | 201 | 把前面的几何、噪声和材质组合成可识别的自然/宇宙效果。 |
| [第 5 卷：状态系统：多 Pass、反馈、模拟、音频与交互](shader-learning-book/05-systems.md) | 176 | 理解 shader 不只是单帧公式，也可以变成小型实时系统。 |
| [第 6 卷：完整作品：风格、工程组织、性能与改写](shader-learning-book/06-composition.md) | 134 | 把单项技术整理成完整可读、可改、可复用的作品结构。 |
| [附录 A：全部 Shader 按原始热度序号排列](shader-learning-book/appendix-all-shaders.md) | 1000 | 全量索引，适合按原始热门顺序查找。 |

## 深度教学手册

轻量分卷用于快速浏览；真正的学习与拆解入口在 [Teaching Manual](teaching-manual/README.md)。
这套手册按 28 个学习章节拆分，每章包含技术分布、同类 shader 合并阅读、案例做法拆解、独特亮点和对照阅读。

## 首批人工阅读校正样本

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 1 | Seascape / 完全程序生成的海面 shader | 水体与海面 | 3 | core | 98 | [doc](../deep-generated/shaders/Ms2SD1-Seascape.md) |
| 2 | Raymarching - Primitives / SDF/raymarching 基元图鉴 | SDF 基元、布尔组合与 Raymarching | 2 | reference | 100 | [doc](../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) |
| 3 | Clouds / 基于 fbm 密度场的体积云 raymarcher | 云、雾、烟与体积积分 | 3 | core | 94 | [doc](../deep-generated/shaders/XslGRr-Clouds.md) |
| 4 | Protean clouds / 完全程序化的三维体积云/星云 shader | 云、雾、烟与体积积分 | 4 | advanced | 91 | [doc](../deep-generated/shaders/3l23Rh-Protean_clouds.md) |
| 5 | Creation by Silexars / 极简 demoscene 风格的抽象光学 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 68 | [doc](../deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) |
| 6 | Rainforest / 程序化山地雨林渲染器 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../deep-generated/shaders/4ttSWf-Rainforest.md) |
| 7 | Star Nest / 体积化的 kaliset 分形星云 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 90 | [doc](../deep-generated/shaders/XlfGRj-Star_Nest.md) |
| 8 | Heartfelt / 屏幕空间雨窗 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 93 | [doc](../deep-generated/shaders/ltffzl-Heartfelt.md) |
| 9 | Shader Art Coding Introduction / shader art 入门型发光图案 | 坐标系统、时间驱动与调色 | 1 | tutorial | 99 | [doc](../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) |
| 10 | Fractal Land / 卡通化分形飞行场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 84 | [doc](../deep-generated/shaders/XsBXWt-Fractal_Land.md) |
| 11 | expansive reaction-diffusion / 多 buffer 反应扩散系统 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) |
| 12 | Cube lines / 可配置的发光线条立方体 shader | 相机射线与解析几何求交 | 3 | core | 88 | [doc](../deep-generated/shaders/NslGRN-Cube_lines.md) |
| 13 | Happy Jumping / 用 SDF 搭出的软体卡通角色动画 | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 82 | [doc](../deep-generated/shaders/3lsSzf-Happy_Jumping.md) |
| 14 | Flame / 简洁的距离场火焰 shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 87 | [doc](../deep-generated/shaders/MdX3zr-Flame.md) |
| 15 | Snail / 高度完整的程序化微距自然场景 | 半透明、次表面散射与有机材质 | 5 | capstone | 92 | [doc](../deep-generated/shaders/ld3Gz2-Snail.md) |
| 16 | Playing marble / 玻璃弹珠/大理石球 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 86 | [doc](../deep-generated/shaders/MtX3Ws-Playing_marble.md) |
| 17 | The Drive Home / 雨夜驾驶镜头 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | case-study | 89 | [doc](../deep-generated/shaders/MdfBRX-The_Drive_Home.md) |
| 18 | Elevated / 程序化山地飞行场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 93 | [doc](../deep-generated/shaders/MdX3Rr-Elevated.md) |
| 19 | Tribute - Journey! / Journey 风格的程序化沙漠场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 91 | [doc](../deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md) |
| 20 | Voxel Edges / 体素边缘检测 shader | 体素、网格遍历与离散空间 | 3 | core | 84 | [doc](../deep-generated/shaders/4dfGzs-Voxel_Edges.md) |
| 21 | Plasma Globe / 程序化等离子球 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 85 | [doc](../deep-generated/shaders/XsjXRm-Plasma_Globe.md) |
| 22 | Hash without Sine / 跨平台 hash 函数工具 shader | Hash、随机、噪声与 fBM | 2 | reference | 97 | [doc](../deep-generated/shaders/4djSRW-Hash_without_Sine.md) |
| 23 | Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 82 | [doc](../deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) |
| 24 | Auroras / 全程序极光 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../deep-generated/shaders/XtGGRt-Auroras.md) |
| 25 | 2D Clouds / 轻量 2D 程序云 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 87 | [doc](../deep-generated/shaders/4tdSWr-2D_Clouds.md) |
| 26 | Multiscale MIP Fluid / 实验性多尺度流体模拟 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 86 | [doc](../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) |
| 27 | Very fast procedural ocean / 追求速度的程序海面 shader | 水体与海面 | 3 | core | 91 | [doc](../deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) |
| 28 | fractal pyramid / 短小的分形 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 82 | [doc](../deep-generated/shaders/tsXBzS-fractal_pyramid.md) |
| 29 | Selfie Girl / 复杂的程序化角色 SDF shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 90 | [doc](../deep-generated/shaders/WsSBzh-Selfie_Girl.md) |
| 30 | The Universe Within / 音乐响应的抽象网络飞行 shader | 音频、鼠标、键盘与交互控制 | 3 | core | 86 | [doc](../deep-generated/shaders/lscczl-The_Universe_Within.md) |
| 31 | [NV15] Space Curvature / 空间弯曲主题的科幻 shader | 星空、星云、行星与宇宙尺度 | 4 | case-study | 88 | [doc](../deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) |
| 32 | Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 80 | [doc](../deep-generated/shaders/XXyGzh-Zippy_Zaps_394_Chars_.md) |
| 33 | spilled / 用反馈纹理做出的快速黏稠流体 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../deep-generated/shaders/MsGSRd-spilled.md) |
| 34 | GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集 | 坐标系统、时间驱动与调色 | 1 | tutorial | 99 | [doc](../deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) |
| 35 | Paint streams / 像素粒子追踪的保守流体/颜料流 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 83 | [doc](../deep-generated/shaders/WtfyDj-Paint_streams.md) |
| 36 | [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | PBR、BRDF、粗糙度与金属度 | 3 | tutorial | 100 | [doc](../deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| 37 | Sirenian Dawn / 程序化外星黎明地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 88 | [doc](../deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) |
| 38 | Simplicity Galaxy / 音乐响应的分形星云 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 84 | [doc](../deep-generated/shaders/MslGWN-Simplicity_Galaxy.md) |
| 39 | Perspex Web Lattice / 二阶 Voronoi 高度场晶格 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 87 | [doc](../deep-generated/shaders/Mld3Rn-Perspex_Web_Lattice.md) |
| 40 | Coastal Landscape / 完全程序绘制的梵高风海岸景观 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 89 | [doc](../deep-generated/shaders/fstyD4-Coastal_Landscape.md) |
| 41 | Warping - procedural 2 / IQ 的 domain warping 教学型 shader | Hash、随机、噪声与 fBM | 3 | tutorial | 96 | [doc](../deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) |
| 42 | Cloud Ten / 低空穿越云海的体积云 shader | 云、雾、烟与体积积分 | 4 | core | 90 | [doc](../deep-generated/shaders/XtS3DD-Cloud_Ten.md) |
| 43 | Palettes / 余弦调色板公式演示 shader | 坐标系统、时间驱动与调色 | 1 | tutorial | 98 | [doc](../deep-generated/shaders/ll2GD3-Palettes.md) |
| 44 | Hex Glitch / 复杂的六边形故障/干扰 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 89 | [doc](../deep-generated/shaders/lfscD7-Hex_Glitch.md) |
| 45 | notebook drawings / 视频到手绘笔记本风格的后处理 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | case-study | 88 | [doc](../deep-generated/shaders/XtVGD1-notebook_drawings.md) |
| 46 | Volumetric explosion / 球形体积爆炸 shader | 火焰、极光、闪电、等离子与能量线 | 4 | core | 88 | [doc](../deep-generated/shaders/lsySzd-Volumetric_explosion.md) |
| 47 | VolumetricIntegration / 参与介质体积积分教学 shader | 云、雾、烟与体积积分 | 3 | tutorial | 96 | [doc](../deep-generated/shaders/XlBSRz-VolumetricIntegration.md) |
| 48 | up in the cloud sea / 分层插画云海 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 90 | [doc](../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) |
| 49 | 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader | SDF 基元、布尔组合与 Raymarching | 4 | case-study | 86 | [doc](../deep-generated/shaders/cs2GWD-20221105_inercia_intended_one.md) |
| 50 | Music - Pirates / 以程序音乐为核心的 shader | 音频、鼠标、键盘与交互控制 | 4 | case-study | 90 | [doc](../deep-generated/shaders/ldXXDj-Music_-_Pirates.md) |
| 51 | Goo / 半透明黏液材质 shader | 半透明、次表面散射与有机材质 | 4 | core | 92 | [doc](../deep-generated/shaders/lllBDM-Goo.md) |
| 52 | [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻 | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 92 | [doc](../deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) |
| 53 | Octagrams / 短小的 octagram/arabesque 风格 rayma... | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../deep-generated/shaders/tlVGDt-Octagrams.md) |
| 54 | Lover 2 / 多 buffer 的生成式一笔画曲线 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 84 | [doc](../deep-generated/shaders/ssjyWc-Lover_2.md) |
| 55 | Volcanic / 外星火山地形 shader | 地形、山谷、沙漠与自然场景 | 5 | capstone | 93 | [doc](../deep-generated/shaders/XsX3RB-Volcanic.md) |
| 56 | Tileable Water Caustic / 极简可平铺水下焦散 shader | 水体与海面 | 2 | core | 91 | [doc](../deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) |
| 57 | Hell / 体积地狱/火焰云 shader | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 88 | [doc](../deep-generated/shaders/MdfGRX-Hell.md) |
| 58 | Cubescape / 音乐响应的圆角方块地景 shader | 体素、网格遍历与离散空间 | 4 | advanced | 88 | [doc](../deep-generated/shaders/Msl3Rr-Cubescape.md) |
| 59 | Gargantua With HDR Bloom / 四 pass 的 Gargantua 黑洞复刻 shader | 星空、星云、行星与宇宙尺度 | 5 | capstone | 91 | [doc](../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) |
| 60 | Chimera's Breath / 带 vorticity confinement 的实时 2D... | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 92 | [doc](../deep-generated/shaders/4tGfDW-Chimera_s_Breath.md) |
