# Shader 学习分类进度

生成时间：2026-07-07T04:32:50.229Z

- 总数：1000
- 人工阅读校正：120
- 已人工读到序号：120
- 自动分类待人工复核：880

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 333 | 15 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 99 | 18 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 165 | 15 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 107 | 36 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 276 | 16 |
| 完整作品：风格、工程组织、性能与改写 | 20 | 20 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 31 | 3 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 27 | 3 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 274 | 8 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 1 | 1 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 1 | 1 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 41 | 7 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 55 | 8 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 0 | 0 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 2 | 2 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 1 | 1 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 37 | 6 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 4 | 1 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 8 | 4 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 115 | 3 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 11 | 5 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 6 | 6 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 69 | 8 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 9 | 8 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 12 | 9 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 165 | 1 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 38 | 10 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 50 | 2 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 11 | 0 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 12 | 3 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 4 | 4 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 10 | 10 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | 5 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 1 | 1 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 121 | Atmospheric Scattering Sample / 大气散射教学样本 | 云、雾、烟与体积积分 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/lslXDr-Atmospheric_Scattering_Sample.md) |
| 122 | isovalues 3 / 短小的噪声等值线反馈 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/ldfczS-isovalues_3.md) |
| 123 | oilArt / 把图像藏进音频再在 shader 中解码的实验 | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | advanced | 72 | [doc](../curation/deep-generated/shaders/lsKGDW-oilArt.md) |
| 124 | Noise Contour / 多 pass 非真实感轮廓渲染 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/MscSzf-Noise_Contour.md) |
| 125 | Wythoff explorer / Wythoff 构造交互探索器 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/Md3yRB-Wythoff_explorer.md) |
| 126 | Voronoise / Voronoi 与噪声之间的连续泛化函数 | Hash、随机、噪声与 fBM | 1 | core | 95 | [doc](../curation/deep-generated/shaders/Xd23Dh-Voronoise.md) |
| 127 | Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | 2D 形状函数、mask 与抗锯齿 | 4 | advanced | 85 | [doc](../curation/deep-generated/shaders/ltj3Wc-Brush_Experiment_3.md) |
| 128 | Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市 | Hash、随机、噪声与 fBM | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/WlKXzm-Orbital_Megastructure.md) |
| 129 | sound - acid jam / Shadertoy Sound pass 的 acid tec... | 音频、鼠标、键盘与交互控制 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/ldfSW2-sound_-_acid_jam.md) |
| 130 | STELLAR CLOUDS / 多 buffer 体积星云渲染器 | Hash、随机、噪声与 fBM | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/DtdSz7-STELLAR_CLOUDS.md) |
| 131 | Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader | 音频、鼠标、键盘与交互控制 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/WfcGWj-Trailing_the_Twinkling_Tunnel_...md) |
| 132 | Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 85 | [doc](../curation/deep-generated/shaders/ttscWn-Mandelbrot_Pattern_Decoration.md) |
| 133 | Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的... | Hash、随机、噪声与 fBM | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/4td3zj-Raymarched_Hexagonal_Truchet.md) |
| 134 | Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/mtScRc-Inside_the_mandelbulb_II.md) |
| 135 | Bubble rings / 用 stereographic projection 渲染 4... | 坐标系统、时间驱动与调色 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/WdB3Dw-Bubble_rings.md) |
| 136 | Hot Shower / 短小的热流冲刷行星 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 88 | [doc](../curation/deep-generated/shaders/4lf3Rj-Hot_Shower.md) |
| 137 | Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma... | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/Ms3XWN-Pacman_Game.md) |
| 138 | Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面 | 云、雾、烟与体积积分 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/MsVfz1-Neon_Lit_Hexagons.md) |
| 139 | Oceanic / 早期 Shadertoy 程序海洋场景 | Hash、随机、噪声与 fBM | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/4sXGRM-Oceanic.md) |
| 140 | curtain and ball / 多 buffer 布料物理实验 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/MldXWX-curtain_and_ball.md) |
| 141 | Discoteq 2 / 18 行的极简发光线条 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/DtXfDr-Discoteq_2.md) |
| 142 | Voxel game Evolution / 把 Minecraft-like 体素游戏塞进 Shadert... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 73 | [doc](../curation/deep-generated/shaders/wsByWV-Voxel_game_Evolution.md) |
| 143 | HOWTO: Ray Marching / ray marching 入门教学 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 96 | [doc](../curation/deep-generated/shaders/XllGW4-HOWTO_Ray_Marching.md) |
| 144 | Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We... | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | tutorial | 90 | [doc](../curation/deep-generated/shaders/lsKfWd-Quake_Introduction.md) |
| 145 | h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/4sVczV-h_e_e_e_l_i_x.md) |
| 146 | Canyon / IQ 的程序峡谷地形 shader | 云、雾、烟与体积积分 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/MdBGzG-Canyon.md) |
| 147 | Analytic Motionblur 2D / 解析 2D 运动模糊示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 86 | [doc](../curation/deep-generated/shaders/MdSGDm-Analytic_Motionblur_2D.md) |
| 148 | Starry planes / CC0 的星形平面隧道 | 2D 形状函数、mask 与抗锯齿 | 2 | core | 91 | [doc](../curation/deep-generated/shaders/MfjyWK-Starry_planes.md) |
| 149 | Spout / 折射水柱 raymarch 实验 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 87 | [doc](../curation/deep-generated/shaders/lsXGzH-Spout.md) |
| 150 | Mountains / 程序山脉/森林海岸地形 shader | 云、雾、烟与体积积分 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/4slGD4-Mountains.md) |
| 151 | Sinuous / 用粒子和反馈伪装流体的多 pass shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 88 | [doc](../curation/deep-generated/shaders/4sGSDw-Sinuous.md) |
| 152 | Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的... | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../curation/deep-generated/shaders/wlSGWy-Raymarching_in_Raymarching.md) |
| 153 | square wave / Fourier epicycle 方波/三角波构造示意 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/4tXSzM-square_wave.md) |
| 154 | Interactive thinks / 带内置滑杆的交互式体积噪声 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 87 | [doc](../curation/deep-generated/shaders/Xt3SR4-Interactive_thinks.md) |
| 155 | Ladybug / 高度手工建模的 IQ 微距 SDF 场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/4tByz3-Ladybug.md) |
| 156 | Synaptic / 3D 粒子反馈光轨 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 87 | [doc](../curation/deep-generated/shaders/MdG3Dd-Synaptic.md) |
| 157 | Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/dtVSzw-Hybrid_SDF-Voxel_Traversal.md) |
| 158 | Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader | Hash、随机、噪声与 fBM | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/ldyXRw-Tiny_Planet_Clouds.md) |
| 159 | Sphere Gears / 高度优化的球面齿轮 SDF shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/tt2XzG-Sphere_Gears.md) |
| 160 | Galaxy of Universes / 极简的分形星系 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/MdXSzS-Galaxy_of_Universes.md) |
