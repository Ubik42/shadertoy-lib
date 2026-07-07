# Shader 学习分类进度

生成时间：2026-07-07T04:51:33.645Z

- 总数：1000
- 人工阅读校正：400
- 已人工读到序号：400
- 自动分类待人工复核：600

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 268 | 50 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 145 | 87 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 146 | 51 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 134 | 89 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 251 | 67 |
| 完整作品：风格、工程组织、性能与改写 | 56 | 56 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 18 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 41 | 24 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 206 | 16 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 63 | 38 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 68 | 35 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 7 | 7 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 7 | 7 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 39 | 20 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 8 | 6 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 9 | 7 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 83 | 11 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 17 | 11 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 15 | 15 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 59 | 23 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 22 | 21 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 21 | 19 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 120 | 1 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 44 | 28 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 39 | 8 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 18 | 8 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 30 | 22 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 14 | 14 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 21 | 21 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 16 | 16 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 5 | 5 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 401 | Branchless Voxel Raycasting / branchless DDA 体素 raycaster | SDF 基元、布尔组合与 Raymarching | 3 | core | 87 | [doc](../curation/deep-generated/shaders/4dX3zl-Branchless_Voxel_Raycasting.md) |
| 402 | marble / 玻璃弹珠 raymarch shader | Hash、随机、噪声与 fBM | 3 | core | 91 | [doc](../curation/deep-generated/shaders/XsSGDh-marble.md) |
| 403 | Warping - procedural 4 / 经典 2D FBM domain warping 示例 | Hash、随机、噪声与 fBM | 3 | core | 92 | [doc](../curation/deep-generated/shaders/MdSXzz-Warping_-_procedural_4.md) |
| 404 | LEGO Denoising / 大型 LEGO 场景 denoising pipeline | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 72 | [doc](../curation/deep-generated/shaders/msG3zG-LEGO_Denoising.md) |
| 405 | 4D Beats / 音频同步的 4D 网格发光 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 80 | [doc](../curation/deep-generated/shaders/tfK3Dy-4D_Beats.md) |
| 406 | glowingMarblingBlack / 极短的黑白 marbling 片元 shader | Hash、随机、噪声与 fBM | 1 | core | 90 | [doc](../curation/deep-generated/shaders/WtdXR8-glowingMarblingBlack.md) |
| 407 | More spheres / 简单但完整的彩球 path tracer | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/lsX3DH-More_spheres.md) |
| 408 | Steel Lattice / raymarched 钢铁晶格通道 | 坐标系统、时间驱动与调色 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4tlSWl-Steel_Lattice.md) |
| 409 | Cloudy spikeball / 云状 spikeball 体积 shader | 云、雾、烟与体积积分 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/MljXDw-Cloudy_spikeball.md) |
| 410 | Bokeh Paralax / 程序化 2D bokeh 背景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4s2yW1-Bokeh_Paralax.md) |
| 411 | Mandelbrot - distance / Mandelbrot distance estimation 示例 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/lsX3W4-Mandelbrot_-_distance.md) |
| 412 | Vorocracks marble / Voronoi 裂纹 marble 纹理 | Hash、随机、噪声与 fBM | 3 | core | 92 | [doc](../curation/deep-generated/shaders/Xs3fR4-Vorocracks_marble.md) |
| 413 | Stockholms Ström / 水流高度场 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/4dd3Rl-Stockholms_Str_m.md) |
| 414 | Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/XsG3z1-Reaction_Diffusion_-_2_Pass.md) |
| 415 | Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例 | 坐标系统、时间驱动与调色 | 1 | core | 88 | [doc](../curation/deep-generated/shaders/WtScDt-Bandlimited_Synthesis_1.md) |
| 416 | [TWITCH] Sous l'ocean / Voronoi stained-glass 海底图 | Hash、随机、噪声与 fBM | 1 | core | 91 | [doc](../curation/deep-generated/shaders/wsfXDS-_TWITCH_Sous_l_ocean.md) |
| 417 | Techno Song (sound) / GPU techno song + 可视化界面 | 音频、鼠标、键盘与交互控制 | 3 | core | 84 | [doc](../curation/deep-generated/shaders/sls3WM-Techno_Song_sound_.md) |
| 418 | Starleidoscope / 音乐驱动的星空万花筒 | Hash、随机、噪声与 fBM | 2 | core | 88 | [doc](../curation/deep-generated/shaders/ftt3R7-Starleidoscope.md) |
| 419 | [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting... | Hash、随机、噪声与 fBM | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/md2GWW-_In_rcia_2022_Glowing_Fibers.md) |
| 420 | Fire!Fire! / 三 buffer 假流体火焰 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/sdGBzt-Fire_Fire_.md) |
| 421 | Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/mtlBzX-Radiance_Cascades.md) |
| 422 | Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/wljSz1-Subsurface_lattice.md) |
| 423 | Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/XdtSRn-Light_Propagation_Volume.md) |
| 424 | Heart - 2D / 极简 2D 心形公式 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/XsfGRn-Heart_-_2D.md) |
| 425 | enlightened dark cloud / 解析薄层散射实验 | Hash、随机、噪声与 fBM | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/4slGWM-enlightened_dark_cloud.md) |
| 426 | GLSL smallpt / GLSL 版 smallpt path tracer | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/4sfGDB-GLSL_smallpt.md) |
| 427 | Motion Blur Visualization / 极简 motion blur 教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XdXXz4-Motion_Blur_Visualization.md) |
| 428 | Analytic Normals 3D / 3D value noise 解析法线教学 shader | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/XttSz2-Analytic_Normals_3D.md) |
| 429 | Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader | Hash、随机、噪声与 fBM | 2 | core | 90 | [doc](../curation/deep-generated/shaders/ldscWH-Smooth_Noise_Contours.md) |
| 430 | Shiny sphere lights / 解析几何灯光 demo | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 82 | [doc](../curation/deep-generated/shaders/ltjGDd-Shiny_sphere_lights.md) |
| 431 | Noise Lab (3D) / 3D noise lab 教学 shader | Hash、随机、噪声与 fBM | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4sc3z2-Noise_Lab_3D_.md) |
| 432 | Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch... | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/lltBWB-Planet_Fall.md) |
| 433 | Topologica / CC0 的低频噪声密度场可视化 | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4djXzz-Topologica.md) |
| 434 | Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass... | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 79 | [doc](../curation/deep-generated/shaders/cdVXDK-Plants_growing_from_nowhere.md) |
| 435 | Playing around shader / 实验性 buffer 光斑/分形后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/NdscDf-Playing_around_shader.md) |
| 436 | Green Field Diorama / 多 pass 的 stylized SDF diorama | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/7dSGW1-Green_Field_Diorama.md) |
| 437 | Sparks from fire / 纯 2D 火星素材生成 shader | Hash、随机、噪声与 fBM | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/wl2Gzc-Sparks_from_fire.md) |
| 438 | Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起... | 云、雾、烟与体积积分 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/tl3GW2-Portal_1.md) |
| 439 | MetaHexaBalls / 早期 metaball/hexa-ball raymarch... | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/Mss3WN-MetaHexaBalls.md) |
| 440 | ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md) |
