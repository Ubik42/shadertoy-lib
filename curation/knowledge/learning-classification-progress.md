# Shader 学习分类进度

生成时间：2026-07-07T05:06:07.852Z

- 总数：1000
- 人工阅读校正：600
- 已人工读到序号：600
- 自动分类待人工复核：400

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 222 | 75 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 167 | 129 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 135 | 82 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 153 | 122 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 236 | 105 |
| 完整作品：风格、工程组织、性能与改写 | 87 | 87 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 13 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 51 | 39 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 155 | 26 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 6 | 6 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 69 | 53 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 77 | 55 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 12 | 12 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 11 | 11 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 34 | 26 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 11 | 9 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 12 | 10 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 67 | 26 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 23 | 17 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 20 | 20 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 53 | 30 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 29 | 29 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 28 | 26 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 97 | 7 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 44 | 36 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 35 | 16 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 23 | 15 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 37 | 31 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 22 | 22 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 30 | 30 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 26 | 26 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 9 | 9 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 601 | Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader | 云、雾、烟与体积积分 | 4 | advanced | 80 | [doc](../curation/deep-generated/shaders/7cjGRR-Blue_Red_Shiny_2.md) |
| 602 | Synthwave song (sound) / 完整 GPU synthwave 音画 demo | 音频、鼠标、键盘与交互控制 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/NddSzl-Synthwave_song_sound_.md) |
| 603 | 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner | Hash、随机、噪声与 fBM | 2 | core | 87 | [doc](../curation/deep-generated/shaders/MfVfz3-_-_Tunnel_Cable.md) |
| 604 | Fidget Cube / 环境光驱动的 SDF 折叠玩具 | 2D 形状函数、mask 与抗锯齿 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/M3sXDS-Fidget_Cube.md) |
| 605 | Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画 | 坐标系统、时间驱动与调色 | 2 | core | 87 | [doc](../curation/deep-generated/shaders/mlGfzV-Poincare_Disc_Animation.md) |
| 606 | Icosahedron twist / “按最近 icosahedron 顶点扭曲空间”的 SDF demo | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 78 | [doc](../curation/deep-generated/shaders/Mtc3RX-Icosahedron_twist.md) |
| 607 | Multiple Transparency / 手动 ray stack 的多透明物体实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/XtyGWD-Multiple_Transparency.md) |
| 608 | sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/XsfBRH-sphere_intersect_pub.md) |
| 609 | 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射... | Hash、随机、噪声与 fBM | 2 | core | 89 | [doc](../curation/deep-generated/shaders/4d3GW7-2015_12_12.md) |
| 610 | Over the Moon / 纯 2D 月夜冬林 shader | Hash、随机、噪声与 fBM | 3 | core | 76 | [doc](../curation/deep-generated/shaders/4s33zf-Over_the_Moon.md) |
| 611 | 70s Melt / 正弦迭代 warp 的迷幻色场 | 坐标系统、时间驱动与调色 | 2 | core | 81 | [doc](../curation/deep-generated/shaders/XsX3zl-70s_Melt.md) |
| 612 | Postcard / 动态云层明信片风景 | 云、雾、烟与体积积分 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XdBSWd-Postcard.md) |
| 613 | Noise - value - 2D / 这是一个 2D value noise 教学 shader | Hash、随机、噪声与 fBM | 2 | core | 86 | [doc](../curation/deep-generated/shaders/lsf3WH-Noise_-_value_-_2D.md) |
| 614 | Larval / KIFS 外星分形发光体 | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/ldB3Rz-Larval.md) |
| 615 | [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader | Hash、随机、噪声与 fBM | 5 | capstone | 71 | [doc](../curation/deep-generated/shaders/lldyWn-_SH18_BabyToy.md) |
| 616 | Homecomputer / SoundCloud 音乐可视化 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 73 | [doc](../curation/deep-generated/shaders/XdVGWt-Homecomputer.md) |
| 617 | Lindenmayer Systems / 2D L-system 分形树 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/XtyGzh-Lindenmayer_Systems.md) |
| 618 | One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/MsdGD2-One_Sample_Blur.md) |
| 619 | Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader | Hash、随机、噪声与 fBM | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/XdyyDV-Shuto_Highway_83.md) |
| 620 | Raytraced Rolling Ball / 实时伪路径追踪走廊场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/DstcWn-Raytraced_Rolling_Ball.md) |
| 621 | Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md) |
| 622 | Plasma [238] / 短代码 plasma 能量球案例 | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/WfS3Dd-Plasma_238_.md) |
| 623 | Moana Water Shader / 可交互的体积水体 shader | Hash、随机、噪声与 fBM | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/wlsyzH-Moana_Water_Shader.md) |
| 624 | Castaway / 海滩与浅海完整场景 shader | 音频、鼠标、键盘与交互控制 | 5 | capstone | 73 | [doc](../curation/deep-generated/shaders/wt3XDj-Castaway.md) |
| 625 | Planetary gears / 2D 程序齿轮动画 | 2D 形状函数、mask 与抗锯齿 | 2 | core | 86 | [doc](../curation/deep-generated/shaders/MsGczV-Planetary_gears.md) |
| 626 | Bridge / 单 pass raymarch 雪地桥梁场景 | Hash、随机、噪声与 fBM | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/Mds3z2-Bridge.md) |
| 627 | Realistic Eye / 眼球材质 R&D shader | 音频、鼠标、键盘与交互控制 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/XsfGWj-Realistic_Eye.md) |
| 628 | Photoshop blends / GLSL 图层混合公式库 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 79 | [doc](../curation/deep-generated/shaders/XdS3RW-Photoshop_blends.md) |
| 629 | Sphere - projection / 解析投影教学 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/XdBGzd-Sphere_-_projection.md) |
| 630 | 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | tutorial | 85 | [doc](../curation/deep-generated/shaders/lslXW8-2D_Vector_Graphics_Library.md) |
| 631 | [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader | Hash、随机、噪声与 fBM | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md) |
| 632 | Electro / 横向电弧 glow shader | Hash、随机、噪声与 fBM | 2 | core | 83 | [doc](../curation/deep-generated/shaders/4scGWj-Electro.md) |
| 633 | Single Scattering / 均匀介质单次散射教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/ltj3zW-Single_Scattering.md) |
| 634 | Rorschach test / 镜像阈值噪声生成墨迹图案的 shader | Hash、随机、噪声与 fBM | 2 | core | 89 | [doc](../curation/deep-generated/shaders/Md33zB-Rorschach_test.md) |
| 635 | Alien cocoons / 外星生物茧 raymarch shader | Hash、随机、噪声与 fBM | 4 | advanced | 69 | [doc](../curation/deep-generated/shaders/MsdGz2-Alien_cocoons.md) |
| 636 | Weaved 3D Truchet / 三维交织 Truchet 管线 shader | Hash、随机、噪声与 fBM | 3 | core | 82 | [doc](../curation/deep-generated/shaders/4lSBzm-Weaved_3D_Truchet.md) |
| 637 | Noise - gradient - 2D / gradient noise 教学 shader | Hash、随机、噪声与 fBM | 2 | core | 86 | [doc](../curation/deep-generated/shaders/XdXGW8-Noise_-_gradient_-_2D.md) |
| 638 | Camera Obsession #1 / 相机景深与衍射星芒粒子 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/MssXDn-Camera_Obsession_1.md) |
| 639 | Bacterium / 显微镜风格 SDF 细菌场景 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/MdBSDt-Bacterium.md) |
| 640 | Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md) |
