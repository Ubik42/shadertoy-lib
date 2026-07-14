# Shadertoy 1000 Shader 学习地图与教学书

生成时间：2026-07-14T08:45:02.105Z

这份书不是按“画面像什么”浏览，而是按“学习者应该拿它学什么”组织 1000 个 shader。每个 shader 只有一个主学习章节，另有若干辅助章节；主章节用于安排学习路线，辅助章节用于交叉索引。

## 使用方法

1. 先按阶段阅读：基础语言 -> 程序几何 -> 材质 -> 自然现象 -> 状态系统 -> 完整作品。
2. 每章先看“核心样本”，再看“进阶/案例/封顶样本”。
3. 遇到大型 shader，不要从第一行开始硬读；先定位 pass、相机、几何、材质、后处理，再回到章节练习。
4. 当前 1000 篇主章节、辅助章节、难度与角色均已完成人工深读校正；分类判断以人工覆盖记录为准。

## 全书状态

- Shader 总数：1000
- 人工阅读校正：1000
- 已人工读到序号：1000
- 学习阶段：6
- 学习章节：28

## 学习路线总览

### 1. 基础语言：坐标、形状、随机与读代码

让学习者能读懂单个 fragment 如何从坐标、时间和颜色函数生成画面。

本阶段样本：119，人工校正：119

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 坐标系统、时间驱动与调色 | 8 | 掌握 fragCoord 到 UV、屏幕比例修正、时间动画、palette、gamma 和基础颜色输出。 |
| 2D 形状函数、mask 与抗锯齿 | 63 | 用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。 |
| Hash、随机、噪声与 fBM | 43 | 理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。 |
| 读 ShaderToy 工程、拆函数与调试 | 5 | 建立读源码顺序：先找 pass、入口、相机、map、shade、后处理，再记录可复用函数。 |

### 2. 程序几何：射线、SDF、高度场、体素与空间折叠

从二维图形进入三维程序场景，理解射线如何命中几何以及几何如何被程序生成。

本阶段样本：234，人工校正：234

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 相机射线与解析几何求交 | 18 | 掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。 |
| SDF 基元、布尔组合与 Raymarching | 91 | 理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。 |
| 空间重复、镜像、折叠与分形距离估计 | 92 | 学习少量公式如何通过坐标变换放大成复杂结构。 |
| 高度场追踪：海面、地形与单值表面 | 5 | 掌握海面、山地、沙丘等单值表面如何用高度函数和区间搜索快速求交。 |
| 体素、网格遍历与离散空间 | 28 | 理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。 |

### 3. 材质与画面可信度：光照、透明、PBR 与后处理

理解画面从“有形体”变成“可信且好看”的关键公式。

本阶段样本：139，人工校正：139

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 法线、阴影、AO 与基础光照 | 15 | 掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。 |
| 反射、折射、Fresnel 与玻璃/水/晶体 | 41 | 学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。 |
| PBR、BRDF、粗糙度与金属度 | 21 | 理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。 |
| 半透明、次表面散射与有机材质 | 16 | 学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。 |
| Bloom、景深、运动模糊、色调映射与风格化后期 | 46 | 理解最终画面如何通过后处理获得摄影感、复古感或插画感。 |

### 4. 自然与能量现象：水、地形、云、火焰、宇宙

把前面的几何、噪声和材质组合成可识别的自然/宇宙效果。

本阶段样本：196，人工校正：196

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 水体与海面 | 37 | 学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。 |
| 地形、山谷、沙漠与自然场景 | 33 | 学习大尺度地貌、地平线雾、植被假象、相机路径和构图。 |
| 云、雾、烟与体积积分 | 49 | 掌握沿射线累积密度、透射率、散射、步长和体积光照。 |
| 火焰、极光、闪电、等离子与能量线 | 40 | 学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。 |
| 星空、星云、行星与宇宙尺度 | 37 | 学习星点、分形星云、球面行星、大气边缘和空间构图。 |

### 5. 状态系统：多 Pass、反馈、模拟、音频与交互

理解 shader 不只是单帧公式，也可以变成小型实时系统。

本阶段样本：175，人工校正：175

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 多 Pass 管线、反馈 Buffer 与时间累积 | 11 | 掌握 Buffer A/B/C/D、上一帧反馈、历史累积、重投影和 pass 分工。 |
| 流体、粒子、反应扩散与元胞自动机 | 60 | 学习如何把状态压进纹理，在 GPU 上推进动态系统。 |
| 音频、鼠标、键盘与交互控制 | 28 | 学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。 |
| 纹理、Cubemap、视频与外部媒体 | 17 | 理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。 |
| Shader 内应用、小游戏、GUI 与文字系统 | 59 | 学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。 |

### 6. 完整作品：风格、工程组织、性能与改写

把单项技术整理成完整可读、可改、可复用的作品结构。

本阶段样本：137，人工校正：137

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 风格化插画、海报、笔触与非真实感渲染 | 40 | 学习如何用有限形状、线条、色板和后期构成明确风格。 |
| 大型场景组织、材质 ID、模块化与镜头 | 47 | 学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。 |
| 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 38 | 学习短代码、高性价比近似、循环预算和视觉错觉。 |
| 复刻、致敬、完整 demo 与工程案例 | 12 | 学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。 |

## 分卷目录

| 分卷 | 样本数 | 内容 |
|---|---:|---|
| [第 1 卷：基础语言：坐标、形状、随机与读代码](学习书分卷/01-基础语言.md) | 119 | 让学习者能读懂单个 fragment 如何从坐标、时间和颜色函数生成画面。 |
| [第 2 卷：程序几何：射线、SDF、高度场、体素与空间折叠](学习书分卷/02-程序几何.md) | 234 | 从二维图形进入三维程序场景，理解射线如何命中几何以及几何如何被程序生成。 |
| [第 3 卷：材质与画面可信度：光照、透明、PBR 与后处理](学习书分卷/03-材质与后处理.md) | 139 | 理解画面从“有形体”变成“可信且好看”的关键公式。 |
| [第 4 卷：自然与能量现象：水、地形、云、火焰、宇宙](学习书分卷/04-自然与能量现象.md) | 196 | 把前面的几何、噪声和材质组合成可识别的自然/宇宙效果。 |
| [第 5 卷：状态系统：多 Pass、反馈、模拟、音频与交互](学习书分卷/05-状态系统.md) | 175 | 理解 shader 不只是单帧公式，也可以变成小型实时系统。 |
| [第 6 卷：完整作品：风格、工程组织、性能与改写](学习书分卷/06-完整作品.md) | 137 | 把单项技术整理成完整可读、可改、可复用的作品结构。 |
| [附录 A：全部 Shader 按原始热度序号排列](学习书分卷/附录-全量Shader索引.md) | 1000 | 全量索引，适合按原始热门顺序查找。 |

## 深度教学手册

轻量分卷用于快速浏览；真正的学习与拆解入口在 [深度教学手册](深度教学手册/说明.md)。
这套手册按 28 个学习章节拆分，每章包含技术分布、同类 shader 合并阅读、案例做法拆解、独特亮点和对照阅读。

## 人工阅读校正样本

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 1 | Undulating Urchin / 彩色极坐标管束 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 87 | [doc](../01-深读源文档/逐篇分析/332XWd-Undulating_Urchin.md) |
| 2 | Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../01-深读源文档/逐篇分析/33cGDj-Clearly_a_bug.md) |
| 3 | Mycorrhizae [294] / code-golf 风格的菌丝隧道密度 shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 86 | [doc](../01-深读源文档/逐篇分析/33VGzW-Mycorrhizae_294_.md) |
| 4 | Root Sanctum / 沿弯曲路径飞行的分形根系洞穴 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../01-深读源文档/逐篇分析/3c2fz1-Root_Sanctum.md) |
| 5 | Singularity [381] / 极短公式写成的旋转黑洞视觉 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../01-深读源文档/逐篇分析/3csSWB-Singularity_381_.md) |
| 6 | Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 89 | [doc](../01-深读源文档/逐篇分析/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) |
| 7 | Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 地形、山谷、沙漠与自然场景 | 5 | reference | 94 | [doc](../01-深读源文档/逐篇分析/3dGSWR-Sphere_FBM_Terrain.md) |
| 8 | GRIS Pause Menu / 键盘驱动的极简暂停菜单 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | tutorial | 92 | [doc](../01-深读源文档/逐篇分析/3dl3RH-GRIS_Pause_Menu.md) |
| 9 | STARRY NIGHT / 月光星空体积云 shader | 云、雾、烟与体积积分 | 5 | reference | 95 | [doc](../01-深读源文档/逐篇分析/3dlfWs-STARRY_NIGHT.md) |
| 10 | GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 94 | [doc](../01-深读源文档/逐篇分析/3dlSzs-GLSL_Auto_Tetris.md) |
| 11 | Cube Circle Sketch / 纯 2D 的等轴测立方体环素描 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../01-深读源文档/逐篇分析/3dtBWX-Cube_Circle_Sketch.md) |
| 12 | Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../01-深读源文档/逐篇分析/3dVfDc-Decorated_Christmas_Spiral.md) |
| 13 | Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle... | Hash、随机、噪声与 fBM | 4 | reference | 96 | [doc](../01-深读源文档/逐篇分析/3dVXDc-Tileable_Perlin-Worley_3D.md) |
| 14 | Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +... | 相机射线与解析几何求交 | 5 | reference | 95 | [doc](../01-深读源文档/逐篇分析/3dXGWB-Stop_Motion_Fox.md) |
| 15 | Protean clouds / 完全程序化的三维体积云/星云 shader | 云、雾、烟与体积积分 | 4 | advanced | 91 | [doc](../01-深读源文档/逐篇分析/3l23Rh-Protean_clouds.md) |
| 16 | Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | Shader 内应用、小游戏、GUI 与文字系统 | 5 | capstone | 95 | [doc](../01-深读源文档/逐篇分析/3lKyDR-Marble_Marcher_SE.md) |
| 17 | Happy Jumping / 用 SDF 搭出的软体卡通角色动画 | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 82 | [doc](../01-深读源文档/逐篇分析/3lsSzf-Happy_Jumping.md) |
| 18 | [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../01-深读源文档/逐篇分析/3lyXDm-_TWITCH_Mandelbox_Sweeper.md) |
| 19 | GLOW TUTORIAL / 极简 glow 教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 1 | tutorial | 95 | [doc](../01-深读源文档/逐篇分析/3s3GDn-GLOW_TUTORIAL.md) |
| 20 | [4k] The vanishing of Ashlar / PC 4k intro 风格的路径追踪/解析几何演出案例 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 91 | [doc](../01-深读源文档/逐篇分析/3sBBRK-_4k_The_vanishing_of_Ashlar.md) |
| 21 | Even faster procedural ocean / 追求速度的单 pass 程序海面 | 水体与海面 | 3 | tutorial | 95 | [doc](../01-深读源文档/逐篇分析/3scfD7-Even_faster_procedural_ocean.md) |
| 22 | VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | 云、雾、烟与体积积分 | 5 | reference | 97 | [doc](../01-深读源文档/逐篇分析/3sffzj-VOLUMETRIC_CLOUD.md) |
| 23 | Corridor Travel / 低采样路径追踪风格的赛博走廊 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 90 | [doc](../01-深读源文档/逐篇分析/3sXyRN-Corridor_Travel.md) |
| 24 | CineShader Lava / 简洁的 CineShader raymarch 模板 | SDF 基元、布尔组合与 Raymarching | 2 | core | 89 | [doc](../01-深读源文档/逐篇分析/3sySRK-CineShader_Lava.md) |
| 25 | UI noise halo / UI 风格的噪声发光环 | Shader 内应用、小游戏、GUI 与文字系统 | 2 | core | 88 | [doc](../01-深读源文档/逐篇分析/3tBGRm-UI_noise_halo.md) |
| 26 | Biological Particles / 高度压缩的多缓冲生态模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | reference | 96 | [doc](../01-深读源文档/逐篇分析/3tBGzh-Biological_Particles.md) |
| 27 | Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 94 | [doc](../01-深读源文档/逐篇分析/3tfcRS-Liquid_in_glass.md) |
| 28 | PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas... | PBR、BRDF、粗糙度与金属度 | 5 | reference | 98 | [doc](../01-深读源文档/逐篇分析/3tlBW7-PBR_IBL.md) |
| 29 | Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s... | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../01-深读源文档/逐篇分析/3tsyzl-Julia_-_Quaternion_3.md) |
| 30 | crumpledWave / 极简坐标反馈 shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 82 | [doc](../01-深读源文档/逐篇分析/3ttSzr-crumpledWave.md) |
| 31 | Hologram Boxes / 全息沙盘式 raymarch 场景 | SDF 基元、布尔组合与 Raymarching | 3 | core | 87 | [doc](../01-深读源文档/逐篇分析/3tX3R4-Hologram_Boxes.md) |
| 32 | Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须... | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 90 | [doc](../01-深读源文档/逐篇分析/3tXXRn-Tentacle_Object.md) |
| 33 | Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | advanced | 91 | [doc](../01-深读源文档/逐篇分析/3ty3Dy-Crowdy_waves_2.md) |
| 34 | Just another cube / 极简但完整的发光圆角立方体 raymarch shader | SDF 基元、布尔组合与 Raymarching | 2 | core | 87 | [doc](../01-深读源文档/逐篇分析/3XdXRr-Just_another_cube.md) |
| 35 | 3D Fire [340] / 340 字符级 3D 火焰 raymarch | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 88 | [doc](../01-深读源文档/逐篇分析/3XXSWS-3D_Fire_340_.md) |
| 36 | Saturday weirdness / 极简的旋转 superquadric raymarch 练习 | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 88 | [doc](../01-深读源文档/逐篇分析/43jXWt-Saturday_weirdness.md) |
| 37 | Weird Truchet / New Keyboard / log-polar Truchet 图案练习 | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../01-深读源文档/逐篇分析/4ccfRn-Weird_Truchet_New_Keyboard.md) |
| 38 | Basic Color Picker / Shadertoy 内可复用 HSV 取色器 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | tutorial | 92 | [doc](../01-深读源文档/逐篇分析/4cjBDc-Basic_Color_Picker.md) |
| 39 | Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../01-深读源文档/逐篇分析/4ctcRl-Segmented_spiral_whirlpool.md) |
| 40 | Hexagon X5 / log-polar 六边形 Truchet 图案 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 88 | [doc](../01-深读源文档/逐篇分析/4cVfWG-Hexagon_X5.md) |
| 41 | Splitting DNA / 原子级 DNA 双螺旋 SDF shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../01-深读源文档/逐篇分析/4d2cWd-Splitting_DNA.md) |
| 42 | Bokeh disc / 圆盘 bokeh 后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 91 | [doc](../01-深读源文档/逐篇分析/4d2Xzw-Bokeh_disc.md) |
| 43 | 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射... | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../01-深读源文档/逐篇分析/4d3GW7-2015_12_12.md) |
| 44 | Spherical polyhedra / 球面正多面体投影 demo | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 89 | [doc](../01-深读源文档/逐篇分析/4dBXWD-Spherical_polyhedra.md) |
| 45 | expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 86 | [doc](../01-深读源文档/逐篇分析/4dcGW2-expansive_reaction-diffusion.md) |
| 46 | Stockholms Ström / 水流高度场 shader | 水体与海面 | 4 | core | 91 | [doc](../01-深读源文档/逐篇分析/4dd3Rl-Stockholms_Str_m.md) |
| 47 | stochastic path tracer v1 / 教学型随机路径追踪器 | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../01-深读源文档/逐篇分析/4ddcRn-stochastic_path_tracer_v1.md) |
| 48 | The Sanctuary / “氛围音乐驱动视觉”的代表样本 | 音频、鼠标、键盘与交互控制 | 5 | reference | 94 | [doc](../01-深读源文档/逐篇分析/4ddfWX-The_Sanctuary.md) |
| 49 | Fur Space 3 / 用重复横截面和半透明累积构造的空间光丝 shader | 云、雾、烟与体积积分 | 1 | case-study | 82 | [doc](../01-深读源文档/逐篇分析/4ddSDS-Fur_Space_3.md) |
| 50 | Noise 3D Fly Through / 三维噪声等值面飞行 raymarch shader | Hash、随机、噪声与 fBM | 3 | core | 89 | [doc](../01-深读源文档/逐篇分析/4ddXW4-Noise_3D_Fly_Through.md) |
| 51 | Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../01-深读源文档/逐篇分析/4df3DS-Infinite_City.md) |
| 52 | Mandelbrot - smooth / 用于讲解 Mandelbrot 平滑迭代计数的基础 shader | 空间重复、镜像、折叠与分形距离估计 | 2 | tutorial | 90 | [doc](../01-深读源文档/逐篇分析/4df3Rn-Mandelbrot_-_smooth.md) |
| 53 | Voxel Edges / 体素边缘检测 shader | 体素、网格遍历与离散空间 | 3 | core | 84 | [doc](../01-深读源文档/逐篇分析/4dfGzs-Voxel_Edges.md) |
| 54 | 2d signed distance functions / 2D SDF 教程型 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 96 | [doc](../01-深读源文档/逐篇分析/4dfXDn-2d_signed_distance_functions.md) |
| 55 | 2D Cloth / 极简 2D Verlet 布料模拟 | 流体、粒子、反应扩散与元胞自动机 | 3 | tutorial | 92 | [doc](../01-深读源文档/逐篇分析/4dG3R1-2D_Cloth.md) |
| 56 | Flower of life RGB / 基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 84 | [doc](../01-深读源文档/逐篇分析/4dGGzc-Flower_of_life_RGB.md) |
| 57 | Re-entry / 单 pass 的重返大气体积火球 | 火焰、极光、闪电、等离子与能量线 | 4 | core | 92 | [doc](../01-深读源文档/逐篇分析/4dGyRh-Re-entry.md) |
| 58 | Raymarched Surface Displacement / raymarched 纹理位移表面示例 | 纹理、Cubemap、视频与外部媒体 | 3 | tutorial | 91 | [doc](../01-深读源文档/逐篇分析/4dj3Dw-Raymarched_Surface_Displacement.md) |
| 59 | Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | 体素、网格遍历与离散空间 | 5 | reference | 95 | [doc](../01-深读源文档/逐篇分析/4djGWR-Rounded_Voxels.md) |
| 60 | Sphere - occlusion / 解析球体环境遮蔽教学 shader | 法线、阴影、AO 与基础光照 | 2 | tutorial | 94 | [doc](../01-深读源文档/逐篇分析/4djSDy-Sphere_-_occlusion.md) |
