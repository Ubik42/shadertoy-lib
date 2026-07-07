# Shader 学习分类进度

生成时间：2026-07-07T05:12:37.705Z

- 总数：1000
- 人工阅读校正：680
- 已人工读到序号：680
- 自动分类待人工复核：320

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 198 | 85 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 182 | 149 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 136 | 99 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 163 | 136 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 225 | 115 |
| 完整作品：风格、工程组织、性能与改写 | 96 | 96 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 9 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 50 | 42 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 135 | 32 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 4 | 4 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 9 | 9 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 77 | 61 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 81 | 64 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 12 | 12 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 12 | 12 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 36 | 31 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 11 | 11 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 13 | 13 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 64 | 32 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 28 | 22 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 21 | 21 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 55 | 36 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 31 | 31 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 28 | 26 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 84 | 7 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 42 | 39 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 34 | 18 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 24 | 16 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 41 | 35 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 23 | 23 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 34 | 34 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 29 | 29 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 10 | 10 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 681 | Blocks / 纹理化二维 Voronoi 方块 shader | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/lsSGRc-Blocks.md) |
| 682 | Interactive Fluid Simulation / Interactive Fluid Simulation 可作... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/XtGcDK-Interactive_Fluid_Simulation.md) |
| 683 | Jump Flooding / 多 buffer 的 2D 距离场生成演示 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/4syGWK-Jump_Flooding.md) |
| 684 | Raymarched reaction-diffusion / Raymarched reaction-diffusion 可... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/MstXWS-Raymarched_reaction-diffusion.md) |
| 685 | No Man's Starfield / 程序化星图飞行 shader | Hash、随机、噪声与 fBM | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/MtcGDf-No_Man_s_Starfield.md) |
| 686 | Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/4ljXDy-Rain_Screen.md) |
| 687 | Advanced Terrain Erosion Filter / 程序化水体或海面效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/wXcfWn-Advanced_Terrain_Erosion_Filter.md) |
| 688 | Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/3dGSWR-Sphere_FBM_Terrain.md) |
| 689 | Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/tl33Rn-Overcast_Cloud.md) |
| 690 | Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/wllczX-Phyllotaxes.md) |
| 691 | Impossible Ring / 极简不可能环 raymarch shader | 2D 形状函数、mask 与抗锯齿 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/WslyzX-Impossible_Ring.md) |
| 692 | Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r... | Hash、随机、噪声与 fBM | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/WdGcDt-Desert_Passage_II.md) |
| 693 | SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | 反射、折射、Fresnel 与玻璃/水/晶体 | 2 | tutorial | 86 | [doc](../curation/deep-generated/shaders/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |
| 694 | Favela / “六边形网格里的等距城市生成器” | Hash、随机、噪声与 fBM | 4 | advanced | 70 | [doc](../curation/deep-generated/shaders/ldGcDh-Favela.md) |
| 695 | Rhodium Fractalscape / 分形结构或迭代形体效果 | Hash、随机、噪声与 fBM | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/ltKGzc-Rhodium_Fractalscape.md) |
| 696 | Moebius Ants / Moebius Ants 是纯程序 SDF 场景 | Hash、随机、噪声与 fBM | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/XssczX-Moebius_Ants.md) |
| 697 | Type 2 Supernova / 太空、星云或天体视觉效果 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/lsyXDK-Type_2_Supernova.md) |
| 698 | Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械... | Hash、随机、噪声与 fBM | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/lt3cz7-Polyhedral_Gears.md) |
| 699 | 20240331_Brainfiller / 20240331_Brainfiller 更适合归档为“程序化... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/lctGRB-20240331_Brainfiller.md) |
| 700 | Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/ssycDR-Pseudo_Realtime_Path_Tracing.md) |
| 701 | Sea the Night / 夜色海面摄影感 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/ssG3Wt-Sea_the_Night.md) |
| 702 | ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/wtf3RM-_s_.md) |
| 703 | Synth waves / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/Wts3DB-Synth_waves.md) |
| 704 | Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/fljGWV-Refractive_Index.md) |
| 705 | GRIS Pause Menu / 键盘驱动的极简暂停菜单 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 72 | [doc](../curation/deep-generated/shaders/3dl3RH-GRIS_Pause_Menu.md) |
| 706 | wave greek frieze 5 (animated) / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 2 | core | 81 | [doc](../curation/deep-generated/shaders/XtSBDK-wave_greek_frieze_5_animated_.md) |
| 707 | Real time PBR Volumetric Clouds / 实时体积云学习案例 | 云、雾、烟与体积积分 | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/MstBWs-Real_time_PBR_Volumetric_Clouds.md) |
| 708 | Mike / 高质量的 SDF 角色建模案例 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/MsXGWr-Mike.md) |
| 709 | Mandelbrot - smooth / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/4df3Rn-Mandelbrot_-_smooth.md) |
| 710 | Gaussian Blur / 单 pass 视频高斯模糊示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 85 | [doc](../curation/deep-generated/shaders/XdfGDH-Gaussian_Blur.md) |
| 711 | 2D Vector Field Flow / 矢量场/速度场可视化工具 | 2D 形状函数、mask 与抗锯齿 | 3 | core | 81 | [doc](../curation/deep-generated/shaders/4s23DG-2D_Vector_Field_Flow.md) |
| 712 | Repelling / 解析球体渲染和简易碰撞排斥案例 | Hash、随机、噪声与 fBM | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/XdjXWK-Repelling.md) |
| 713 | Fractal Explorer / 太空、星云或天体视觉效果 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/4s3GW2-Fractal_Explorer.md) |
| 714 | Veach 1997 Fig 9.4 / 太空、星云或天体视觉效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/lsV3zV-Veach_1997_Fig_9.4.md) |
| 715 | Foamy water / 低成本 2D 水面泡沫纹理 | 云、雾、烟与体积积分 | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/llcXW7-Foamy_water.md) |
| 716 | Paper scroll / 文字、UI 或交互游戏类 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/WtjGRc-Paper_scroll.md) |
| 717 | Volumetric 3D fluid / 太空、星云或天体视觉效果 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/wlG3RW-Volumetric_3D_fluid.md) |
| 718 | HexaGold 2 / 结构清晰的六边形 SDF 隧道 | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/sltSR2-HexaGold_2.md) |
| 719 | Electric Eel Universe / 火焰、能量或发光体效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 85 | [doc](../curation/deep-generated/shaders/cdV3DW-Electric_Eel_Universe.md) |
| 720 | Voxel Terrain Minmax Traversal / 把高度场压进 cubemap | 云、雾、烟与体积积分 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/csscD4-Voxel_Terrain_Minmax_Traversal.md) |
