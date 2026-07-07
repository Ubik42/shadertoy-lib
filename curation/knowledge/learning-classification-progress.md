# Shader 学习分类进度

生成时间：2026-07-07T05:21:08.336Z

- 总数：1000
- 人工阅读校正：800
- 已人工读到序号：800
- 自动分类待人工复核：200

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 175 | 98 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 202 | 181 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 137 | 113 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 179 | 161 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 198 | 138 |
| 完整作品：风格、工程组织、性能与改写 | 109 | 109 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 9 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 54 | 49 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 107 | 37 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 12 | 12 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 81 | 71 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 88 | 77 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 16 | 16 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 13 | 13 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 35 | 33 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 16 | 16 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 14 | 14 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 59 | 37 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 33 | 28 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 27 | 27 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 53 | 42 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 34 | 34 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 32 | 30 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 49 | 9 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 54 | 52 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 26 | 20 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 23 | 16 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 46 | 41 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 29 | 29 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 36 | 36 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 33 | 33 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 11 | 11 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 801 | Light rays / 非常干净的 2D light rays 函数样本 | 云、雾、烟与体积积分 | 3 | core | 81 | [doc](../curation/deep-generated/shaders/lljGDt-Light_rays.md) |
| 802 | A faster triangle noise / A faster triangle noise 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 2 | core | 83 | [doc](../curation/deep-generated/shaders/4t2SDh-A_faster_triangle_noise.md) |
| 803 | The road to Hell / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/Mds3Rn-The_road_to_Hell.md) |
| 804 | RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 86 | [doc](../curation/deep-generated/shaders/WtGXDD-RayMarching_starting_point.md) |
| 805 | Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/tlX3zs-Lattice_Reaction.md) |
| 806 | Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/lds3zr-Ribbons.md) |
| 807 | Equi-Angular Sampling / 参与介质重要性采样教学 shader | 云、雾、烟与体积积分 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/Xdf3zB-Equi-Angular_Sampling.md) |
| 808 | Voronoi - metrics / Voronoi - metrics 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 2 | core | 85 | [doc](../curation/deep-generated/shaders/MdSGRc-Voronoi_-_metrics.md) |
| 809 | runes / 文字、UI 或交互游戏类 shader | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/MsXSRn-runes.md) |
| 810 | Terrain Tubes / 程序化自然地形或植被场景 | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/4sjXzG-Terrain_Tubes.md) |
| 811 | Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/MdGfDG-Space_Glider_2020_VR.md) |
| 812 | Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区 | 云、雾、烟与体积积分 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/Xttcz2-Volumetric_Overcast_Clouds.md) |
| 813 | [SIG15] sigmoids n sines / 纯数学 2D procedural 条目 | 多 Pass 管线、反馈 Buffer 与时间累积 | 3 | core | 83 | [doc](../curation/deep-generated/shaders/ltfXzj-_SIG15_sigmoids_n_sines.md) |
| 814 | Orbital Flights / 太空、星云或天体视觉效果 | Hash、随机、噪声与 fBM | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/4lVGRy-Orbital_Flights.md) |
| 815 | Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 云、雾、烟与体积积分 | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/tcccRl-Stormy_Torus_527_.md) |
| 816 | Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | Hash、随机、噪声与 fBM | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/tsGXWm-Asteroid_Debris.md) |
| 817 | Input - Time / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/lsXGz8-Input_-_Time.md) |
| 818 | Iterations - trigonometric / Iterations - trigonometric 相关的程... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/Mdl3RH-Iterations_-_trigonometric.md) |
| 819 | Input - Mouse / Input - Mouse 相关的程序视觉效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/Mss3zH-Input_-_Mouse.md) |
| 820 | VCR distortion / 单 pass 老录像带劣化滤镜 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 84 | [doc](../curation/deep-generated/shaders/ldjGzV-VCR_distortion.md) |
| 821 | Kepler 256o / 解析球体行星渲染样本 | 云、雾、烟与体积积分 | 5 | capstone | 75 | [doc](../curation/deep-generated/shaders/XsjGRd-Kepler_256o.md) |
| 822 | SH - visualizer / MIT 许可的 spherical harmonics 教学可视化 | 坐标系统、时间驱动与调色 | 3 | core | 81 | [doc](../curation/deep-generated/shaders/lsfXWH-SH_-_visualizer.md) |
| 823 | Sphere - occlusion / Sphere - occlusion 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/4djSDy-Sphere_-_occlusion.md) |
| 824 | Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +... | Hash、随机、噪声与 fBM | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/3dXGWB-Stop_Motion_Fox.md) |
| 825 | [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/XlccWH-_SH18_Rabbit_Character.md) |
| 826 | Noise 3D Fly Through / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/4ddXW4-Noise_3D_Fly_Through.md) |
| 827 | ♫ Neuron proximitors / ♫ Neuron proximitors 是一个♫ Neuro... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/XlsBDj-_Neuron_proximitors_.md) |
| 828 | String theory / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 72 | [doc](../curation/deep-generated/shaders/XdSSz1-String_theory.md) |
| 829 | Simple path tracer / 教学型单 pass path tracer | Hash、随机、噪声与 fBM | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/4tl3z4-Simple_path_tracer.md) |
| 830 | Wonderland / 单 pass SDF 童话 diorama | Hash、随机、噪声与 fBM | 5 | capstone | 75 | [doc](../curation/deep-generated/shaders/W3fBR7-Wonderland.md) |
| 831 | Space Orb / 2D 风格化行星 renderer | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/4fsXDj-Space_Orb.md) |
| 832 | GM Shaders: CRT / 结构清楚的 CRT 后处理教程 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/DtscRf-GM_Shaders_CRT.md) |
| 833 | CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/slccDX-CURIOUS_CRYSTAL.md) |
| 834 | UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra... | 云、雾、烟与体积积分 | 5 | capstone | 75 | [doc](../curation/deep-generated/shaders/NddGzH-UV_Mapping_Truchet_Tiles.md) |
| 835 | Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景 | Hash、随机、噪声与 fBM | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/tlSSDV-Robotic_Arm_Hunting_Lights.md) |
| 836 | You Are Here / 程序化沙发静物场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/fdSGRy-You_Are_Here.md) |
| 837 | Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 73 | [doc](../curation/deep-generated/shaders/WdlyWs-Voxel_Cone_Tracing.md) |
| 838 | Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | 音频、鼠标、键盘与交互控制 | 3 | core | 74 | [doc](../curation/deep-generated/shaders/lsXGzf-Input_-_Keyboard.md) |
| 839 | Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr... | Hash、随机、噪声与 fBM | 2 | core | 81 | [doc](../curation/deep-generated/shaders/4sB3D1-Lanterns.md) |
| 840 | Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果 | 坐标系统、时间驱动与调色 | 2 | core | 81 | [doc](../curation/deep-generated/shaders/lsXSDn-Matrix_Rain_Shader.md) |
