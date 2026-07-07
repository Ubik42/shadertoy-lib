# Shader 学习分类进度

生成时间：2026-07-07T05:01:11.570Z

- 总数：1000
- 人工阅读校正：520
- 已人工读到序号：520
- 自动分类待人工复核：480

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 245 | 68 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 157 | 110 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 144 | 73 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 145 | 110 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 239 | 89 |
| 完整作品：风格、工程组织、性能与改写 | 70 | 70 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 15 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 48 | 33 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 179 | 25 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 67 | 49 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 74 | 45 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 9 | 9 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 11 | 11 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 37 | 26 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 10 | 8 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 11 | 9 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 75 | 19 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 21 | 15 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 19 | 19 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 53 | 27 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 28 | 27 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 24 | 22 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 106 | 5 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 41 | 32 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 39 | 14 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 20 | 11 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 33 | 27 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 18 | 18 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 25 | 25 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 21 | 21 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 6 | 6 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 521 | Path to the colorful infinity / 极简分形层叠飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 79 | [doc](../curation/deep-generated/shaders/WtjyzR-Path_to_the_colorful_infinity.md) |
| 522 | Isometric City 2.5D / 纯 2D 片元实现的等距城市 | Hash、随机、噪声与 fBM | 2 | core | 88 | [doc](../curation/deep-generated/shaders/MljXzz-Isometric_City_2.5D.md) |
| 523 | TextCandy / 文字特效 shader | Hash、随机、噪声与 fBM | 3 | core | 91 | [doc](../curation/deep-generated/shaders/4sfGRH-TextCandy.md) |
| 524 | The Popular Shader / demoscene 风格的机器人舞台 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/XdB3Dw-The_Popular_Shader.md) |
| 525 | Spherical polyhedra / 球面正多面体投影 demo | Hash、随机、噪声与 fBM | 1 | core | 86 | [doc](../curation/deep-generated/shaders/4dBXWD-Spherical_polyhedra.md) |
| 526 | Terminator / 图像压缩和 FM 音乐合成组合 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/MdSXzG-Terminator.md) |
| 527 | Cartoon Galaxy / 可调参数的体积卡通星系 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/4lGGRG-Cartoon_Galaxy.md) |
| 528 | Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 81 | [doc](../curation/deep-generated/shaders/dtSfDD-Gaussian_Splatting_3.md) |
| 529 | Enter The Matrix [399 chars] / 399 字符 Matrix 隧道 | Hash、随机、噪声与 fBM | 3 | core | 88 | [doc](../curation/deep-generated/shaders/cl3XRX-Enter_The_Matrix_399_chars_.md) |
| 530 | For the neon style enjoyers / 程序化 synthwave 霓虹场景 | Hash、随机、噪声与 fBM | 4 | advanced | 71 | [doc](../curation/deep-generated/shaders/ddcGW8-For_the_neon_style_enjoyers.md) |
| 531 | Rocaille [200] / 200 字符级别的抽象光流 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/WXyczK-Rocaille_200_.md) |
| 532 | STARRY NIGHT / 月光星空体积云 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/3dlfWs-STARRY_NIGHT.md) |
| 533 | Echeveria / SDF 多肉植物生成器 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/wlVGRz-Echeveria.md) |
| 534 | Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻 | 云、雾、烟与体积积分 | 4 | advanced | 80 | [doc](../curation/deep-generated/shaders/ls2SDD-Unreal_Intro.md) |
| 535 | Rounded Voronoi Borders / 圆角 Voronoi 边界材质 | Hash、随机、噪声与 fBM | 2 | core | 89 | [doc](../curation/deep-generated/shaders/ll3GRM-Rounded_Voronoi_Borders.md) |
| 536 | Sphere - antialias / 解析球体抗锯齿 demo | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 83 | [doc](../curation/deep-generated/shaders/MsSSWV-Sphere_-_antialias.md) |
| 537 | Industrial Complex / 重复工业走廊 raymarch 场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 80 | [doc](../curation/deep-generated/shaders/MtdSWS-Industrial_Complex.md) |
| 538 | LIGHTNING / 雷暴体积云 shader | Hash、随机、噪声与 fBM | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/WscyWB-LIGHTNING.md) |
| 539 | Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/WtXfDs-Face_Generator_.md) |
| 540 | sin_wave / 黑白正弦高度场切片 shader | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 78 | [doc](../curation/deep-generated/shaders/tsKSzR-sin_wave.md) |
| 541 | Curling Smoke / curl noise 反馈烟雾 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/cl23Wt-Curling_Smoke.md) |
| 542 | Inside the torus / 从 torus 内壁观察的 gyroid raymarch | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 80 | [doc](../curation/deep-generated/shaders/XcS3zK-Inside_the_torus.md) |
| 543 | Balatro Background Shaders / Balatro 风格的程序化旋涡背景 | 坐标系统、时间驱动与调色 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/XXtBRr-Balatro_Background_Shaders.md) |
| 544 | Black hole with accretion disk / 近似黑洞透镜 shader | Hash、随机、噪声与 fBM | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/tsBXW3-Black_hole_with_accretion_disk.md) |
| 545 | M-O (from Wall-E) / 无贴图 SDF 角色场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/WdVfRc-M-O_from_Wall-E_.md) |
| 546 | protoplasm / 透明壳层原生质 shader | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/lllSWr-protoplasm.md) |
| 547 | Umbrellar / 2D SDF 雨伞插画 | 2D 形状函数、mask 与抗锯齿 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/4t2SRh-Umbrellar.md) |
| 548 | Satin Flow / 多 buffer 曲率驱动流动纹理 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/Mstczn-Satin_Flow.md) |
| 549 | Puffy / SDF 河豚角色 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/ltdyDl-Puffy.md) |
| 550 | Fake glints / 伪 glints 材质 demo | 纹理、Cubemap、视频与外部媒体 | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/Md2Xzm-Fake_glints.md) |
| 551 | Volume raycasting / 基础体积 raycasting 示例 | 云、雾、烟与体积积分 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/lss3zr-Volume_raycasting.md) |
| 552 | Waves / 极简发光波形 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/4dsGzH-Waves.md) |
| 553 | A lot of spheres / 用规则网格加速的动态球体光线追踪 shader | Hash、随机、噪声与 fBM | 2 | core | 82 | [doc](../curation/deep-generated/shaders/lsX3WH-A_lot_of_spheres.md) |
| 554 | Minecraft / 完整的程序化 Minecraft 体素渲染器 | 云、雾、烟与体积积分 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/4ds3WS-Minecraft.md) |
| 555 | Awesome star / 程序化恒星 shader | Hash、随机、噪声与 fBM | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4lfSzS-Awesome_star.md) |
| 556 | [SH16C] Doom / 把 Doom 式地图、状态机、敌人、武器、HUD 和输入系统塞... | 音频、鼠标、键盘与交互控制 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/lldGDr-_SH16C_Doom.md) |
| 557 | MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader | Hash、随机、噪声与 fBM | 5 | capstone | 73 | [doc](../curation/deep-generated/shaders/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md) |
| 558 | Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader | Hash、随机、噪声与 fBM | 2 | core | 88 | [doc](../curation/deep-generated/shaders/NlK3Wt-Cyberspace_data_warehouse.md) |
| 559 | Three Pass DOF Example / 多 pass 景深示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/MsG3Dz-Three_Pass_DOF_Example.md) |
| 560 | Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 音频、鼠标、键盘与交互控制 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/XtBfzz-Filtered_grid_box_2D_.md) |
