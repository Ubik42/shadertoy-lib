# Shader 学习分类进度

生成时间：2026-07-07T04:49:17.921Z

- 总数：1000
- 人工阅读校正：360
- 已人工读到序号：360
- 自动分类待人工复核：640

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 278 | 45 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 137 | 76 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 151 | 48 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 129 | 79 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 252 | 59 |
| 完整作品：风格、工程组织、性能与改写 | 53 | 53 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 22 | 6 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 39 | 21 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 215 | 16 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 59 | 31 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 66 | 33 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 7 | 7 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 7 | 7 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 40 | 19 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 7 | 5 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 9 | 7 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 88 | 10 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 17 | 11 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 13 | 13 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 62 | 21 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 19 | 18 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 18 | 16 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 123 | 1 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 44 | 26 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 42 | 7 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 15 | 5 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 28 | 20 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 14 | 14 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 21 | 21 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 14 | 14 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 4 | 4 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 361 | electron / 球体内的电子云/等离子体体积效果 | Hash、随机、噪声与 fBM | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/MslGRn-electron.md) |
| 362 | Rolling hills / 低机位草坡 raymarch 场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/Xsf3zX-Rolling_hills.md) |
| 363 | Filtering procedurals / 程序纹理抗锯齿教学 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 81 | [doc](../curation/deep-generated/shaders/MdjGR1-Filtering_procedurals.md) |
| 364 | Pretty Hip / 极简 2D 菱形方格动效 | 2D 形状函数、mask 与抗锯齿 | 1 | core | 88 | [doc](../curation/deep-generated/shaders/XsBfRW-Pretty_Hip.md) |
| 365 | Jupiter and Io / billboard 行星渲染示例 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/XXjSRc-Jupiter_and_Io.md) |
| 366 | Raymarched Reflections / 清晰的 raymarch 反射教学场景 | 坐标系统、时间驱动与调色 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4dt3zn-Raymarched_Reflections.md) |
| 367 | Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | capstone | 71 | [doc](../curation/deep-generated/shaders/wdGXzK-Wait.._what_CyberTruck_.md) |
| 368 | Whack-A-Mole Pistons / CC0 的程序化活塞阵列 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/WtXcWB-Whack-A-Mole_Pistons.md) |
| 369 | Smooth HSV / 平滑 HSV 转 RGB 的颜色空间演示 | 坐标系统、时间驱动与调色 | 1 | core | 82 | [doc](../curation/deep-generated/shaders/MsS3Wc-Smooth_HSV.md) |
| 370 | Insect / 固定输入纹理驱动的程序化昆虫动画 | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/Mss3zM-Insect.md) |
| 371 | [NV15] Impact / 包含自生成音频的行星撞击短片 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/ltj3zR-_NV15_Impact.md) |
| 372 | Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体 | 坐标系统、时间驱动与调色 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4lGyW1-Shaderdough_fairy.md) |
| 373 | Stars and galaxy / CC0 的程序星空与银河背景 shader | Hash、随机、噪声与 fBM | 2 | core | 92 | [doc](../curation/deep-generated/shaders/stBcW1-Stars_and_galaxy.md) |
| 374 | Reprojection II / cubemap 重投影实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/Msf3z4-Reprojection_II.md) |
| 375 | E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader | 音频、鼠标、键盘与交互控制 | 5 | capstone | 87 | [doc](../curation/deep-generated/shaders/lsSXzD-E1M1_-_Hangar.md) |
| 376 | Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/Xl2GRc-Twisted_Columns.md) |
| 377 | Sculpture III / 单 pass 的抽象程序雕塑 shader | Hash、随机、噪声与 fBM | 2 | core | 89 | [doc](../curation/deep-generated/shaders/XtjSDK-Sculpture_III.md) |
| 378 | Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | 音频、鼠标、键盘与交互控制 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/3lKyDR-Marble_Marcher_SE.md) |
| 379 | Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/3ty3Dy-Crowdy_waves_2.md) |
| 380 | [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo... | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/3lyXDm-_TWITCH_Mandelbox_Sweeper.md) |
| 381 | Bokeh blur / 解析式 bokeh blur 实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/ldf3RN-Bokeh_blur.md) |
| 382 | Da Rasterizer / 手写极简 rasterizer shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 87 | [doc](../curation/deep-generated/shaders/MsjSzz-Da_Rasterizer.md) |
| 383 | single pass CFD / 单 buffer 自反馈的流体/CFD 实验 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 73 | [doc](../curation/deep-generated/shaders/MdKXRy-single_pass_CFD.md) |
| 384 | 301's Fire Shader - Remix 3 / 短小的 plasma-fire remix shader | Hash、随机、噪声与 fBM | 2 | core | 90 | [doc](../curation/deep-generated/shaders/4ttGWM-301_s_Fire_Shader_-_Remix_3.md) |
| 385 | Shiny Circle / 低复杂度的 2D 发光圆环 | 坐标系统、时间驱动与调色 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/ltBXRc-Shiny_Circle.md) |
| 386 | Chill Smoke Orb / 短小的单 pass 体积烟雾球 | 云、雾、烟与体积积分 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/tflBDM-Chill_Smoke_Orb.md) |
| 387 | Ethereal / 短代码的体积分形渲染 | 云、雾、烟与体积积分 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/ltB3DG-Ethereal.md) |
| 388 | Hexagone / 音频反应的六角线网 shader | 音频、鼠标、键盘与交互控制 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/wsl3WB-Hexagone.md) |
| 389 | Geomechanical / 工程化的距离场六边形柱阵 | 云、雾、烟与体积积分 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/MdcXzn-Geomechanical.md) |
| 390 | Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron... | 坐标系统、时间驱动与调色 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MscSDB-Cellular_Tiled_Tunnel.md) |
| 391 | Rasterizer - Object / 片元着色器实现的软件三角形光栅器 | SDF 基元、布尔组合与 Raymarching | 3 | core | 87 | [doc](../curation/deep-generated/shaders/4slGzn-Rasterizer_-_Object.md) |
| 392 | Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例 | Hash、随机、噪声与 fBM | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/Ws3XWl-Sphere_FBM.md) |
| 393 | Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例 | Hash、随机、噪声与 fBM | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/7ljcRW-Terrain_Erosion_Noise.md) |
| 394 | Torus_Thingy_8 / raymarched 发光 torus/knot 小品 | 云、雾、烟与体积积分 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/lt2fDz-Torus_Thingy_8.md) |
| 395 | SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh... | SDF 基元、布尔组合与 Raymarching | 3 | core | 87 | [doc](../curation/deep-generated/shaders/lslXD8-SDF_Tracing_Visualization.md) |
| 396 | Atmosphere system test / 真实尺度参数的大气散射测试 | 云、雾、烟与体积积分 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XtBXDz-Atmosphere_system_test.md) |
| 397 | Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/llXGR4-Raymarching_Antialiasing.md) |
| 398 | [SH16C] Contra / 多 buffer 的完整 2D 横版游戏 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/XltGDr-_SH16C_Contra.md) |
| 399 | [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt... | Hash、随机、噪声与 fBM | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) |
| 400 | Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/4ctcRl-Segmented_spiral_whirlpool.md) |
