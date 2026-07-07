# Shader 学习分类进度

生成时间：2026-07-07T05:08:42.955Z

- 总数：1000
- 人工阅读校正：640
- 已人工读到序号：640
- 自动分类待人工复核：360

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 209 | 80 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 173 | 138 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 140 | 92 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 158 | 129 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 229 | 110 |
| 完整作品：风格、工程组织、性能与改写 | 91 | 91 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 11 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 51 | 41 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 144 | 29 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 8 | 8 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 71 | 55 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 79 | 60 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 12 | 12 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 12 | 12 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 36 | 28 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 12 | 10 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 15 | 13 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 65 | 29 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 25 | 19 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 21 | 21 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 53 | 32 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 31 | 31 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 28 | 26 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 92 | 7 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 41 | 37 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 34 | 18 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 24 | 16 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 38 | 32 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 23 | 23 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 31 | 31 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 27 | 27 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 10 | 10 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 641 | Cubic Dispersal / 动态递归细分立方阵列 shader | 半透明、次表面散射与有机材质 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/fldXWS-Cubic_Dispersal.md) |
| 642 | Random Subdivision Traversal / 随机细分透光方块 traversal shader | 半透明、次表面散射与有机材质 | 5 | capstone | 82 | [doc](../curation/deep-generated/shaders/W3VXWc-Random_Subdivision_Traversal.md) |
| 643 | GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 73 | [doc](../curation/deep-generated/shaders/3dlSzs-GLSL_Auto_Tetris.md) |
| 644 | Atmospheric scattering explained / MIT 许可的大气散射教学 shader | 云、雾、烟与体积积分 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/wlBXWK-Atmospheric_scattering_explained.md) |
| 645 | [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader | 坐标系统、时间驱动与调色 | 4 | advanced | 67 | [doc](../curation/deep-generated/shaders/7lcczj-_4k_Fantasy_Escape.md) |
| 646 | [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) |
| 647 | Entangled Vines / Log-bisection 藤蔓穿行 shader | 云、雾、烟与体积积分 | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/MlBSDW-Entangled_Vines.md) |
| 648 | Meditation for dummies / SDF 人头角色建模 shader | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/Md3GR4-Meditation_for_dummies.md) |
| 649 | La calanque / 峡湾浅海 raymarch shader | Hash、随机、噪声与 fBM | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/Mst3Wr-La_calanque.md) |
| 650 | Relentless / 科幻高速 UI/场景 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/lss3WS-Relentless.md) |
| 651 | smoke columns / 体积烟柱 raymarch shader | Hash、随机、噪声与 fBM | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/MdjGWc-smoke_columns.md) |
| 652 | 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader | Hash、随机、噪声与 fBM | 2 | core | 86 | [doc](../curation/deep-generated/shaders/XsX3zB-3d_simplex_noise.md) |
| 653 | Swirly Thing / Curl noise 纹理流动 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/4s23WK-Swirly_Thing.md) |
| 654 | Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader | PBR、BRDF、粗糙度与金属度 | 3 | core | 81 | [doc](../curation/deep-generated/shaders/4ljGRd-Annotated_Ray_Tracing.md) |
| 655 | Radiolarian #3 / 二十面体折叠的放射虫 SDF shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 72 | [doc](../curation/deep-generated/shaders/4sdGzs-Radiolarian_3.md) |
| 656 | Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/Dtl3WS-Path_Tracing_Disney_BSDF_.md) |
| 657 | Straight Flagstone Tiles / 非对称矩形石板 tiling shader | Hash、随机、噪声与 fBM | 2 | core | 82 | [doc](../curation/deep-generated/shaders/7tKGRc-Straight_Flagstone_Tiles.md) |
| 658 | Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader | Hash、随机、噪声与 fBM | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/tsScDG-Volumetric_Raymarching_Sample.md) |
| 659 | Extruded Truchet Pattern / 挤出式 Truchet SDF shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 82 | [doc](../curation/deep-generated/shaders/ttVBzd-Extruded_Truchet_Pattern.md) |
| 660 | Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader | Hash、随机、噪声与 fBM | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/wl3czN-Day_at_the_Lake.md) |
| 661 | International Shipping / CC0 折纸船水面 heightmap shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/tlXyzr-International_Shipping.md) |
| 662 | Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/slSXRW-Production_Sky_Rendering.md) |
| 663 | Cloudy crystal / CC0 云晶体 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/fdlSDl-Cloudy_crystal.md) |
| 664 | Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹 | Hash、随机、噪声与 fBM | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/tljyRR-Hyperbolic_Poincare_Weave.md) |
| 665 | On the salt lake / 单 pass SDF 人物步行动画 | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/fsXcR8-On_the_salt_lake.md) |
| 666 | The Typist / 紧凑的字符散景 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 84 | [doc](../curation/deep-generated/shaders/sd3czM-The_Typist.md) |
| 667 | Waveform [315] / 极短的霓虹波形 raymarch | 坐标系统、时间驱动与调色 | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/Wcc3z2-Waveform_315_.md) |
| 668 | Crystal Drops / 多 pass 透明液滴光学 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/XlSBRW-Crystal_Drops.md) |
| 669 | Menger Sponge Variation / 木纹化的 Menger 分形走廊 | PBR、BRDF、粗糙度与金属度 | 5 | capstone | 75 | [doc](../curation/deep-generated/shaders/ldyGWm-Menger_Sponge_Variation.md) |
| 670 | Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/4sKGWw-Bloody.md) |
| 671 | 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono... | Hash、随机、噪声与 fBM | 4 | advanced | 78 | [doc](../curation/deep-generated/shaders/ld3Szs-3D_Cellular_Tiling.md) |
| 672 | Ray Marching: Part 2 / ray marching 教程 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/lt33z7-Ray_Marching_Part_2.md) |
| 673 | Matroshka! / 音频生成或音画同步 | Hash、随机、噪声与 fBM | 4 | advanced | 77 | [doc](../curation/deep-generated/shaders/XlcSzM-Matroshka_.md) |
| 674 | Root Sanctum / 沿弯曲路径飞行的分形根系洞穴 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/3c2fz1-Root_Sanctum.md) |
| 675 | FFT Fluid / 太空、星云或天体视觉效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/wdBGWG-FFT_Fluid.md) |
| 676 | Cosmic Marble / 透明 marble blob 的 raymarch 示例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 82 | [doc](../curation/deep-generated/shaders/llSSWW-Cosmic_Marble.md) |
| 677 | tripney spears / tripney spears 是“视频亮度高度图 + 程序版画... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/4ssBWS-tripney_spears.md) |
| 678 | Piano / 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景 | Hash、随机、噪声与 fBM | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/ldl3zN-Piano.md) |
| 679 | Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需... | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/MdB3Dw-Analytical_Motionblur_3D.md) |
| 680 | Radial Blur / 经典径向模糊 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 83 | [doc](../curation/deep-generated/shaders/4sfGRn-Radial_Blur.md) |
