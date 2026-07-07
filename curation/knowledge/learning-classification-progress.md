# Shader 学习分类进度

生成时间：2026-07-07T05:15:38.423Z

- 总数：1000
- 人工阅读校正：720
- 已人工读到序号：720
- 自动分类待人工复核：280

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 189 | 90 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 194 | 162 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 135 | 104 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 169 | 145 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 215 | 121 |
| 完整作品：风格、工程组织、性能与改写 | 98 | 98 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 9 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 50 | 44 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 125 | 34 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 10 | 10 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 82 | 66 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 86 | 70 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 13 | 13 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 12 | 12 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 36 | 33 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 13 | 13 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 13 | 13 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 61 | 33 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 30 | 24 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 23 | 23 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 54 | 38 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 32 | 32 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 30 | 28 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 73 | 9 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 45 | 42 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 31 | 18 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 24 | 16 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 42 | 36 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 24 | 24 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 34 | 34 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 29 | 29 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 11 | 11 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 721 | Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/ts2cWm-Primitive_Portrait.md) |
| 722 | Biological Particles / 高度压缩的多缓冲生态模拟 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/3tBGzh-Biological_Particles.md) |
| 723 | Procedural Swords / 完整的像素剑生成管线 | Hash、随机、噪声与 fBM | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/slBXWc-Procedural_Swords.md) |
| 724 | Unstable Universe / 多 pass 后处理链条示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/wtlfz8-Unstable_Universe.md) |
| 725 | kbmarcher genuary14 2024 / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 80 | [doc](../curation/deep-generated/shaders/lcfXD8-kbmarcher_genuary14_2024.md) |
| 726 | ValleyRace / 面向速度感的多 pass 程序场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/MlKGWK-ValleyRace.md) |
| 727 | The Cave / 以程序几何为核心的三维 shader | 纹理、Cubemap、视频与外部媒体 | 4 | advanced | 72 | [doc](../curation/deep-generated/shaders/MsX3RH-The_Cave.md) |
| 728 | Quadtree Truchet / 程序化自然地形或植被场景 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/4t3BW4-Quadtree_Truchet.md) |
| 729 | Blurry Spheres / 紧凑的单 pass 景深示例 | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/4scBW8-Blurry_Spheres.md) |
| 730 | Glorious Line Algorithm / 图像后处理或屏幕滤镜效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/4tc3DX-Glorious_Line_Algorithm.md) |
| 731 | Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的... | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/4l23Rh-Elevated_coast.md) |
| 732 | Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader | Hash、随机、噪声与 fBM | 2 | core | 83 | [doc](../curation/deep-generated/shaders/4lSXzh-Traced_Minkowski_Tube.md) |
| 733 | Warp Speed 2 / 太空、星云或天体视觉效果 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/4tjSDt-Warp_Speed_2.md) |
| 734 | Soap bubbles 2D / 绿色背景上的多层透明肥皂泡 | Hash、随机、噪声与 fBM | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/llsSDf-Soap_bubbles_2D.md) |
| 735 | Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本 | 云、雾、烟与体积积分 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XlSSzV-Another_Cloudy_Tunnel_2.md) |
| 736 | Snow (as shown in sweden) / Snow (as shown in sweden) 相关的程序... | SDF 基元、布尔组合与 Raymarching | 3 | core | 80 | [doc](../curation/deep-generated/shaders/Mdt3Df-Snow_as_shown_in_sweden_.md) |
| 737 | Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示 | 云、雾、烟与体积积分 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md) |
| 738 | Time Coordinates / Time Coordinates 相关的程序视觉效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 80 | [doc](../curation/deep-generated/shaders/Xd2XWR-Time_Coordinates.md) |
| 739 | Britney's Spaceship / video texture 驱动的分形飞船 raymarch... | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/4tX3Rj-Britney_s_Spaceship.md) |
| 740 | Squishy balls / 把简化物理状态写进 feedback buffer | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/ltjBzK-Squishy_balls.md) |
| 741 | Noise Flow Lines / 二维噪声流线实时近似方案 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/lsyfDV-Noise_Flow_Lines.md) |
| 742 | Lava blaster / 流体、烟雾或粒子类动态效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/WdtXzs-Lava_blaster.md) |
| 743 | Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示 | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 75 | [doc](../curation/deep-generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md) |
| 744 | Flying Centipede / 单 pass 程序生物 shader | 2D 形状函数、mask 与抗锯齿 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/ttlGR4-Flying_Centipede.md) |
| 745 | PBR + IBL / PBR + IBL 是一个在 Shadertoy 中实现完整... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/3tlBW7-PBR_IBL.md) |
| 746 | One Way Trip / 太空、星云或天体视觉效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/WlSSWV-One_Way_Trip.md) |
| 747 | crumpledWave / 程序化水体或海面效果 | 水体与海面 | 3 | core | 81 | [doc](../curation/deep-generated/shaders/3ttSzr-crumpledWave.md) |
| 748 | Outline #1: Voxel tunnel / 程序视觉效果与 shader 技法 | SDF 基元、布尔组合与 Raymarching | 3 | core | 80 | [doc](../curation/deep-generated/shaders/MscBRs-Outline_1_Voxel_tunnel.md) |
| 749 | Protoplanet / 程序 crater 行星 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XsGBDt-Protoplanet.md) |
| 750 | Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/4sX3Rn-Menger_Sponge.md) |
| 751 | [SH16B] valley flight / 山谷飞行 raymarch | 云、雾、烟与体积积分 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XldGR7-_SH16B_valley_flight.md) |
| 752 | Transparent Lattice / 透明晶格体积累积 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/Xd3SDs-Transparent_Lattice.md) |
| 753 | Everything's A Caustic / “流体场驱动焦散”的多 pass shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/WdBGDm-Everything_s_A_Caustic.md) |
| 754 | Xor - Cool Lake / 短小的水面折射/反射参考 | Hash、随机、噪声与 fBM | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/MlXGWf-Xor_-_Cool_Lake.md) |
| 755 | CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/lsfGDB-CoordSys_-_intersection.md) |
| 756 | Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | Hash、随机、噪声与 fBM | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| 757 | Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景 | 云、雾、烟与体积积分 | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/mdB3Rh-Alien_Space_Jockey.md) |
| 758 | [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/csjGDD-_In_rcia_2022_Energetic_Flyby.md) |
| 759 | Fast Atmosphere / 面向实时用途的半物理大气散射 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/lcfSRl-Fast_Atmosphere.md) |
| 760 | Music - Always With Me / Music - Always With Me 的价值在两个方向 | 音频、鼠标、键盘与交互控制 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/t3cfWf-Music_-_Always_With_Me.md) |
