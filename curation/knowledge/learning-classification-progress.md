# Shader 学习分类进度

生成时间：2026-07-07T05:03:41.025Z

- 总数：1000
- 人工阅读校正：560
- 已人工读到序号：560
- 自动分类待人工复核：440

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 235 | 73 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 161 | 119 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 138 | 76 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 148 | 116 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 237 | 95 |
| 完整作品：风格、工程组织、性能与改写 | 81 | 81 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 14 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 51 | 37 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 167 | 26 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 6 | 6 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 69 | 52 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 72 | 47 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 11 | 11 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 11 | 11 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 36 | 26 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 11 | 9 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 12 | 10 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 68 | 20 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 21 | 15 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 19 | 19 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 52 | 29 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 29 | 28 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 27 | 25 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 102 | 6 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 43 | 34 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 37 | 14 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 20 | 12 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 35 | 29 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 21 | 21 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 28 | 28 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 24 | 24 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 8 | 8 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 561 | when voxels wed pixels / 把 SDF、体素 DDA 和图像排线结合的 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/MsKfRw-when_voxels_wed_pixels.md) |
| 562 | Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/MsVfWy-Sinking.md) |
| 563 | Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader | Hash、随机、噪声与 fBM | 3 | core | 82 | [doc](../curation/deep-generated/shaders/tsdXDB-Extruded_Video_Image.md) |
| 564 | Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/ttyGzW-Alexander_horned_sphere_zoom.md) |
| 565 | Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/3tsyzl-Julia_-_Quaternion_3.md) |
| 566 | Splitting DNA / 原子级 DNA 双螺旋 SDF shader | 音频、鼠标、键盘与交互控制 | 4 | advanced | 68 | [doc](../curation/deep-generated/shaders/4d2cWd-Splitting_DNA.md) |
| 567 | Escher's prentententoonstelling / Escher Droste 画廊 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 80 | [doc](../curation/deep-generated/shaders/Mdf3zM-Escher_s_prentententoonstelling.md) |
| 568 | Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | Hash、随机、噪声与 fBM | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/4djGWR-Rounded_Voxels.md) |
| 569 | Waves Remix / 音频响应版发光波形 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 81 | [doc](../curation/deep-generated/shaders/4ljGD1-Waves_Remix.md) |
| 570 | Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader | Hash、随机、噪声与 fBM | 3 | core | 89 | [doc](../curation/deep-generated/shaders/XsffWj-Simplex_Truchet_Tubing.md) |
| 571 | RME4 - Crater / 程序化陨石坑地貌 shader | Hash、随机、噪声与 fBM | 2 | core | 89 | [doc](../curation/deep-generated/shaders/MlSBDt-RME4_-_Crater.md) |
| 572 | Dying Universe / 解析星点和反射地面的宇宙粒子 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 70 | [doc](../curation/deep-generated/shaders/MllSDX-Dying_Universe.md) |
| 573 | Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/ld3GWS-Magic_Particles_Multi-Pass.md) |
| 574 | Linear To Hilbert / Hilbert 曲线重排可视化 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/llGcDm-Linear_To_Hilbert.md) |
| 575 | Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 71 | [doc](../curation/deep-generated/shaders/wdBGWD-Mist_by_Ohno_-_part2.md) |
| 576 | Tilings / 白底黑线的圆盘 tiling | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 82 | [doc](../curation/deep-generated/shaders/4sf3zX-Tilings.md) |
| 577 | KITTIES!! / 完全程序化的 2D 小猫贴纸 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/7lcyz8-KITTIES_.md) |
| 578 | Fractal Texturing / 多尺度纹理采样教学 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 83 | [doc](../curation/deep-generated/shaders/mds3R4-Fractal_Texturing.md) |
| 579 | AI not included / CC0 的霓虹心形 shader | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/ctd3Rl-AI_not_included.md) |
| 580 | Distorted TV / 电视故障后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/ldXGW4-Distorted_TV.md) |
| 581 | Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 87 | [doc](../curation/deep-generated/shaders/ltScRG-Single-pass_gaussian_blur_-_fast.md) |
| 582 | Mobius Object / 莫比乌斯拓扑装置的 SDF 场景 | Hash、随机、噪声与 fBM | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/XldSDs-Mobius_Object.md) |
| 583 | Horizon Clouds / 地平线体积云 raymarch shader | Hash、随机、噪声与 fBM | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/XtBXDw-Horizon_Clouds.md) |
| 584 | @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/WtscW4-_Party_Concert_Visuals_2020.md) |
| 585 | Waving particle surface / 多 pass 粒子波面 shader | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/ttB3Rt-Waving_particle_surface.md) |
| 586 | A Spiral of Circles / 极简螺旋圆点动画 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/Md2yWR-A_Spiral_of_Circles.md) |
| 587 | tiles, interesting patterns / 短小的旋转 tile pattern shader | 坐标系统、时间驱动与调色 | 2 | core | 87 | [doc](../curation/deep-generated/shaders/mdBSRt-tiles_interesting_patterns.md) |
| 588 | tm gyroid 2 / 双 gyroid 周期曲面 raymarch shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/tXtyW8-tm_gyroid_2.md) |
| 589 | Malmousque / 多 pass 海岸 raymarch shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/fldSRB-Malmousque.md) |
| 590 | GLOW TUTORIAL / 极简 glow 教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 89 | [doc](../curation/deep-generated/shaders/3s3GDn-GLOW_TUTORIAL.md) |
| 591 | Buffer pass bloom / buffer atlas 版 bloom pipeline | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/lsBfRc-Buffer_pass_bloom.md) |
| 592 | Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | Hash、随机、噪声与 fBM | 1 | core | 82 | [doc](../curation/deep-generated/shaders/4ljSRR-Gabor_2.md) |
| 593 | SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器 | 音频、鼠标、键盘与交互控制 | 3 | core | 83 | [doc](../curation/deep-generated/shaders/XlBGz3-SHTOY128.md) |
| 594 | Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh... | 音频、鼠标、键盘与交互控制 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/4l2XWh-Cross-Galactic_Ocean.md) |
| 595 | Elephant / 复杂的 procedural SDF 象群场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/4dKGWm-Elephant.md) |
| 596 | Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader | Hash、随机、噪声与 fBM | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/4df3DS-Infinite_City.md) |
| 597 | Ascii Art / 经典 bitmap-to-ASCII shader | 音频、鼠标、键盘与交互控制 | 3 | core | 79 | [doc](../curation/deep-generated/shaders/lssGDj-Ascii_Art.md) |
| 598 | AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/XsSGzG-AsciiArt_Teapot_-_1117ch.md) |
| 599 | Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo | Hash、随机、噪声与 fBM | 2 | core | 82 | [doc](../curation/deep-generated/shaders/4s2XRd-Fast_edge_detection.md) |
| 600 | Inside the Matrix / 真正 3D 的 Matrix 数字雨 shader | Hash、随机、噪声与 fBM | 2 | core | 89 | [doc](../curation/deep-generated/shaders/4t3BWl-Inside_the_Matrix.md) |
