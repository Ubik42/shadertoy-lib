# Shader 学习分类进度

生成时间：2026-07-07T04:46:28.845Z

- 总数：1000
- 人工阅读校正：320
- 已人工读到序号：320
- 自动分类待人工复核：680

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 287 | 39 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 129 | 66 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 155 | 44 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 127 | 73 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 255 | 51 |
| 完整作品：风格、工程组织、性能与改写 | 47 | 47 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 23 | 6 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 34 | 16 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 228 | 15 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 53 | 24 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 65 | 31 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 1 | 1 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 7 | 7 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 7 | 7 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 42 | 18 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 6 | 4 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 8 | 6 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 92 | 9 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 16 | 10 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 13 | 13 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 64 | 19 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 17 | 16 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 17 | 15 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 130 | 1 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 41 | 21 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 43 | 7 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 16 | 5 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 25 | 17 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 13 | 13 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 17 | 17 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 13 | 13 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 4 | 4 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 321 | Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader | 纹理、Cubemap、视频与外部媒体 | 4 | advanced | 80 | [doc](../curation/deep-generated/shaders/ld3SDl-Fast_Thin-Film_Interference.md) |
| 322 | Julia - Quaternion 1 / 四元数 Julia 集 raymarch shader | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/MsfGRr-Julia_-_Quaternion_1.md) |
| 323 | [SH2014] Cellular / 简洁的 2D 细胞图案动画 | Hash、随机、噪声与 fBM | 1 | core | 88 | [doc](../curation/deep-generated/shaders/Xs2GDd-_SH2014_Cellular.md) |
| 324 | noise distributions / 随机分布教学 shader | Hash、随机、噪声与 fBM | 1 | core | 90 | [doc](../curation/deep-generated/shaders/4ssXRX-noise_distributions.md) |
| 325 | Weird Truchet / New Keyboard / log-polar Truchet 图案练习 | Hash、随机、噪声与 fBM | 2 | core | 89 | [doc](../curation/deep-generated/shaders/4ccfRn-Weird_Truchet_New_Keyboard.md) |
| 326 | Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles... | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/wtS3W3-Sunset_Drive_Unlimited.md) |
| 327 | Morning Commute / 清晨列车通勤场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/wdKBz1-Morning_Commute.md) |
| 328 | 20210930_CLUB-CAVE-09 / 现场 live-coded 的反馈路径追踪洞穴 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 87 | [doc](../curation/deep-generated/shaders/ss3SD8-20210930_CLUB-CAVE-09.md) |
| 329 | Supah frosted glass / 极简 frosted glass 遮罩实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/7tyyDy-Supah_frosted_glass.md) |
| 330 | Ball Of Fire / 紧凑的程序火球/日冕 shader | Hash、随机、噪声与 fBM | 2 | core | 92 | [doc](../curation/deep-generated/shaders/lsf3RH-Ball_Of_Fire.md) |
| 331 | Lightsaber Duel / 程序动画光剑对决 shader | 云、雾、烟与体积积分 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/lsVXRh-Lightsaber_Duel.md) |
| 332 | Columns and Lights / 程序化地下柱廊 raymarch | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/lsf3zr-Columns_and_Lights.md) |
| 333 | FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 92 | [doc](../curation/deep-generated/shaders/XsjSzR-FixingPixelArt.md) |
| 334 | Worms / 程序化 SDF 蠕虫/软管场景 | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/XsjXR1-Worms.md) |
| 335 | quadtree 3 / 极短的 quadtree 可视化 shader | 坐标系统、时间驱动与调色 | 1 | core | 85 | [doc](../curation/deep-generated/shaders/lljSDy-quadtree_3.md) |
| 336 | Sand Rain / 反馈 buffer 粒子雨 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/wdGSzw-Sand_Rain.md) |
| 337 | Lonely Waters / 轻量程序海洋 shader | 云、雾、烟与体积积分 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/NlKGWK-Lonely_Waters.md) |
| 338 | Cheap Cloud Flythrough / 低成本云层穿飞 shader | 云、雾、烟与体积积分 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/Xsc3R4-Cheap_Cloud_Flythrough.md) |
| 339 | Cook-Torrance / Cook-Torrance 材质教学 ray tracer | 云、雾、烟与体积积分 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/XsXXDB-Cook-Torrance.md) |
| 340 | Bender / 教育用途的 SDF 卡通角色建模示例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/4slSWf-Bender.md) |
| 341 | Overly satisfying / 极坐标同心弧动画 shader | Hash、随机、噪声与 fBM | 1 | core | 89 | [doc](../curation/deep-generated/shaders/Mts3zM-Overly_satisfying.md) |
| 342 | Truchet Tentacles / 3D Truchet 管道场景 | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/ldfGWn-Truchet_Tentacles.md) |
| 343 | Abstract Plane / 随机 3D tile 抽象地表 shader | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4sGSRV-Abstract_Plane.md) |
| 344 | Isoline triangle / fwidth 等值线三角图案 shader | Hash、随机、噪声与 fBM | 2 | core | 89 | [doc](../curation/deep-generated/shaders/Xt3yDS-Isoline_triangle.md) |
| 345 | [SH18] Woman / 固定视角的程序人体雕塑 shader | Hash、随机、噪声与 fBM | 2 | core | 89 | [doc](../curation/deep-generated/shaders/4tdcWS-_SH18_Woman.md) |
| 346 | Sunrise on saturn / CC0 的环状行星日出 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/DldXDX-Sunrise_on_saturn.md) |
| 347 | physics engine / 在 Shadertoy buffer 中实现的刚体方块物理引擎 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/MdXBD8-physics_engine.md) |
| 348 | Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/Wt2BR1-Emergence_of_life.md) |
| 349 | Echeveria II / 程序化多肉莲座花 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/WtGXWm-Echeveria_II.md) |
| 350 | Hologram Boxes / 全息沙盘式 raymarch 场景 | Hash、随机、噪声与 fBM | 2 | core | 90 | [doc](../curation/deep-generated/shaders/3tX3R4-Hologram_Boxes.md) |
| 351 | Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫 | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 79 | [doc](../curation/deep-generated/shaders/4l2cD3-Dual_3D_Truchet_Tiles.md) |
| 352 | Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch | 音频、鼠标、键盘与交互控制 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/4tySDW-Blueprint_of_the_Architekt.md) |
| 353 | Surfer Boy / 为固定镜头精心建模的多 pass SDF 卡通人物场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/ldd3DX-Surfer_Boy.md) |
| 354 | Weather / 快速海上天气 shader | Hash、随机、噪声与 fBM | 4 | advanced | 70 | [doc](../curation/deep-generated/shaders/4dsXWn-Weather.md) |
| 355 | Biomine / gyroid 驱动的有机矿洞 raymarch | Hash、随机、噪声与 fBM | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/4lyGzR-Biomine.md) |
| 356 | Branching Paths / 多 buffer 反馈式分叉路径模拟 | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/ts33DS-Branching_Paths.md) |
| 357 | mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/Wl2Gz1-mandelbrot_orbit_trap_periods.md) |
| 358 | Alien corridor / 多 pass 异星有机走廊 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/4slyRs-Alien_corridor.md) |
| 359 | Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/Xs2cR1-Super_Shader_GUI_98.md) |
| 360 | 2D Cloth / 极简 2D Verlet 布料模拟 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/4dG3R1-2D_Cloth.md) |
