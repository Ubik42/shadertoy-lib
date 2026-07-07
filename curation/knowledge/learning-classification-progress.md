# Shader 学习分类进度

生成时间：2026-07-07T05:23:46.836Z

- 总数：1000
- 人工阅读校正：840
- 已人工读到序号：840
- 自动分类待人工复核：160

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 162 | 102 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 210 | 193 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 138 | 119 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 179 | 167 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 198 | 146 |
| 完整作品：风格、工程组织、性能与改写 | 113 | 113 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 7 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 54 | 50 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 96 | 40 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 14 | 14 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 84 | 76 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 88 | 79 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 19 | 19 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 14 | 14 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 35 | 34 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 17 | 17 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 14 | 14 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 58 | 40 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 33 | 28 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 28 | 28 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 49 | 44 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 34 | 34 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 35 | 33 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 43 | 10 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 55 | 53 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 26 | 21 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 23 | 16 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 51 | 46 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 29 | 29 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 39 | 39 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 34 | 34 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 11 | 11 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 841 | Deform - square tunnel / Deform - square tunnel 相关的程序视觉效果 | 纹理、Cubemap、视频与外部媒体 | 3 | core | 79 | [doc](../curation/deep-generated/shaders/Ms2SWW-Deform_-_square_tunnel.md) |
| 842 | The Eye / 图像后处理或屏幕滤镜效果 | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/Xd2XDm-The_Eye.md) |
| 843 | Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景 | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/MlfGR4-Voxel_Pac-Man.md) |
| 844 | Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader | 2D 形状函数、mask 与抗锯齿 | 1 | core | 79 | [doc](../curation/deep-generated/shaders/4lGSDw-Fourier_-_interpolation.md) |
| 845 | Rotating Structure / 高质量 distance field 空间变形样本 | Hash、随机、噪声与 fBM | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/XtSGDK-Rotating_Structure.md) |
| 846 | Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim... | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/ltfSWn-Mandelbulb_-_derivative.md) |
| 847 | Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/Msc3z8-Shadering_Chameleon_V2.0.md) |
| 848 | Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景 | 云、雾、烟与体积积分 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/4dtGWM-Arlo.md) |
| 849 | A river / 程序化水体或海面效果 | 纹理、Cubemap、视频与外部媒体 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/MsSGWK-A_river.md) |
| 850 | Noise animation - Watery / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/MssSRS-Noise_animation_-_Watery.md) |
| 851 | Ohanami Stipple / 程序化自然地形或植被场景 | Hash、随机、噪声与 fBM | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/4tVcWR-Ohanami_Stipple.md) |
| 852 | Glow City / 火焰、能量或发光体效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/XlsyWB-Glow_City.md) |
| 853 | Starship_reentry / 太空、星云或天体视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/XX3fDH-Starship_reentry.md) |
| 854 | Hexagon X5 / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 2 | core | 82 | [doc](../curation/deep-generated/shaders/4cVfWG-Hexagon_X5.md) |
| 855 | The Chaos Factory / 太空、星云或天体视觉效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/XfdyRX-The_Chaos_Factory.md) |
| 856 | Bubble Buckey Balls / 以程序几何为核心的三维 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/lslSRf-Bubble_Buckey_Balls.md) |
| 857 | Server Room / 分形结构或迭代形体效果 | Hash、随机、噪声与 fBM | 3 | core | 85 | [doc](../curation/deep-generated/shaders/MdySzc-Server_Room.md) |
| 858 | Beneath the Sea / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/4ljXWh-Beneath_the_Sea.md) |
| 859 | Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra... | Hash、随机、噪声与 fBM | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/MtGcWh-Eroded_Terrain_Noise.md) |
| 860 | Video Glitch / Video Glitch 相关的程序视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/XtK3W3-Video_Glitch.md) |
| 861 | Gradient Flow / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 2 | core | 85 | [doc](../curation/deep-generated/shaders/wdyczG-Gradient_Flow.md) |
| 862 | liquid warp / liquid warp 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 85 | [doc](../curation/deep-generated/shaders/wtXXD2-liquid_warp.md) |
| 863 | 3D Audio Visualizer / 火焰、能量或发光体效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/dtl3Dr-3D_Audio_Visualizer.md) |
| 864 | pyroclastic explosion / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/XdfGz8-pyroclastic_explosion.md) |
| 865 | Rainy London / 太空、星云或天体视觉效果 | Hash、随机、噪声与 fBM | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XdSGDc-Rainy_London.md) |
| 866 | Abandoned Construction / 程序化 herringbone 建筑场景 shader | 云、雾、烟与体积积分 | 5 | capstone | 75 | [doc](../curation/deep-generated/shaders/wdVGD3-Abandoned_Construction.md) |
| 867 | Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | 纹理、Cubemap、视频与外部媒体 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/Wt33zH-Geometric_Cellular_Surfaces.md) |
| 868 | Cube Circle Sketch / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/3dtBWX-Cube_Circle_Sketch.md) |
| 869 | [4k] The vanishing of Ashlar / [4k] The vanishing of Ashlar 是一... | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/3sBBRK-_4k_The_vanishing_of_Ashlar.md) |
| 870 | Crypt Roots / Crypt Roots 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/wdXSWn-Crypt_Roots.md) |
| 871 | Non-Euclidean world / 以 face traversal 和 portal trans... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 72 | [doc](../curation/deep-generated/shaders/WsXcWn-Non-Euclidean_world.md) |
| 872 | Seigaiha Mandala / 太空、星云或天体视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/WdtGWf-Seigaiha_Mandala.md) |
| 873 | Flying into digital tunnel / 清楚的程序化数字隧道 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/wsGSRz-Flying_into_digital_tunnel.md) |
| 874 | Curved Surface Reflection / Curved Surface Reflection 相关的程序... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/msjXDR-Curved_Surface_Reflection.md) |
| 875 | Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/Ns2fzy-Kleinian_Seahorse.md) |
| 876 | Bim Boom Bam / Bim Boom Bam 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/lcKGRc-Bim_Boom_Bam.md) |
| 877 | Wax (fake subsurface) / SDF 蜡质材质演示 | Hash、随机、噪声与 fBM | 4 | advanced | 68 | [doc](../curation/deep-generated/shaders/lslXRj-Wax_fake_subsurface_.md) |
| 878 | Morning city / Morning city 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/XsBSRG-Morning_city.md) |
| 879 | Space Race / 大型单 pass 太空赛车 raymarch shader | 云、雾、烟与体积积分 | 5 | capstone | 75 | [doc](../curation/deep-generated/shaders/XtfGzj-Space_Race.md) |
| 880 | fractal pulse / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/MlsfR4-fractal_pulse.md) |
