# Shader 学习分类进度

生成时间：2026-07-07T04:58:40.783Z

- 总数：1000
- 人工阅读校正：480
- 已人工读到序号：480
- 自动分类待人工复核：520

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 254 | 64 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 152 | 102 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 146 | 67 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 144 | 103 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 241 | 81 |
| 完整作品：风格、工程组织、性能与改写 | 63 | 63 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 16 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 47 | 30 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 188 | 24 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 3 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 65 | 44 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 71 | 42 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 9 | 9 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 11 | 11 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 36 | 24 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 9 | 7 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 11 | 9 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 79 | 16 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 19 | 13 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 18 | 18 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 58 | 26 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 26 | 25 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 23 | 21 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 108 | 4 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 44 | 31 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 39 | 13 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 18 | 8 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 32 | 25 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 17 | 17 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 22 | 22 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 18 | 18 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 6 | 6 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 481 | Angels / 用重复折叠 SDF 制作的群体飞翔场景 | 云、雾、烟与体积积分 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/lssGRM-Angels.md) |
| 482 | Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例 | SDF 基元、布尔组合与 Raymarching | 3 | core | 86 | [doc](../curation/deep-generated/shaders/4tcGDr-Ray_Marching_Part_6.md) |
| 483 | It's a Question of Time / 用 Descartes configuration 生成 Ap... | 2D 形状函数、mask 与抗锯齿 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/lljfRD-It_s_a_Question_of_Time.md) |
| 484 | tardigrade / 多 pass 的程序化水熊虫模型 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/ldcyW4-tardigrade.md) |
| 485 | Shield [284] / 极短的科幻 hex shield shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/cltfRf-Shield_284_.md) |
| 486 | cube wave 3 / 极简的线框立方体波 | 2D 形状函数、mask 与抗锯齿 | 1 | core | 86 | [doc](../curation/deep-generated/shaders/lcSGDD-cube_wave_3.md) |
| 487 | Jeweled Vortex / 以复平面/极坐标幂变换为核心的 2D 数学漩涡 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 80 | [doc](../curation/deep-generated/shaders/fdjfDc-Jeweled_Vortex.md) |
| 488 | Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景 | Hash、随机、噪声与 fBM | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/tdtyDs-Asymmetric_Hexagon_Landscape.md) |
| 489 | Frozen Lake / 平面冰湖 shader | Hash、随机、噪声与 fBM | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/MsXyzN-Frozen_Lake.md) |
| 490 | Metaballs - Quintic / 演示 quintic falloff 的 metaballs... | Hash、随机、噪声与 fBM | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/ld2GRz-Metaballs_-_Quintic.md) |
| 491 | Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 98 | [doc](../curation/deep-generated/shaders/MslGD8-Voronoi_-_basic.md) |
| 492 | a study of glass / 多阶段玻璃折射研究 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/lttBzN-a_study_of_glass.md) |
| 493 | maze worms / graffitis 3c / 极简 feedback automata shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/Xs2cRD-maze_worms_graffitis_3c.md) |
| 494 | Gas Giant! / 解析球体加程序化大气条带的 gas giant shader | Hash、随机、噪声与 fBM | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/llj3zV-Gas_Giant_.md) |
| 495 | Above the clouds / 经典体积云海 shader | 云、雾、烟与体积积分 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/ll2SWd-Above_the_clouds.md) |
| 496 | Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas... | 云、雾、烟与体积积分 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/cdlyWr-Imposter_Syndrome.md) |
| 497 | Dark Transit / 极短的低步数隧道 raymarch | Hash、随机、噪声与 fBM | 2 | core | 88 | [doc](../curation/deep-generated/shaders/WcdczB-Dark_Transit.md) |
| 498 | Ishigami Kouko / 大型程序化漫画角色 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 73 | [doc](../curation/deep-generated/shaders/lcV3Dt-Ishigami_Kouko.md) |
| 499 | Toon Cloud / 纯 2D 卡通云 shader | 云、雾、烟与体积积分 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/4t23RR-Toon_Cloud.md) |
| 500 | Venice / 夜间运河城市 SDF 场景 | Hash、随机、噪声与 fBM | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/MdXGW2-Venice.md) |
| 501 | I/O / 音频响应的抽象 I/O 可视化 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 80 | [doc](../curation/deep-generated/shaders/XsfGDS-I_O.md) |
| 502 | Texture Repetition V / iq 的纹理去重复示例 | Hash、随机、噪声与 fBM | 1 | core | 87 | [doc](../curation/deep-generated/shaders/Xtl3zf-Texture_Repetition_V.md) |
| 503 | Rainbow Laser Beam / 屏幕空间彩虹激光特效 | 云、雾、烟与体积积分 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/XtBXW3-Rainbow_Laser_Beam.md) |
| 504 | Load Custom Textures / 自定义纹理加载示例和地球渲染 demo | 云、雾、烟与体积积分 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/lsGGDd-Load_Custom_Textures.md) |
| 505 | [SH16B]Escape / 高速隧道逃离场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/4lcGWr-_SH16B_Escape.md) |
| 506 | Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S... | 坐标系统、时间驱动与调色 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/4tc3WB-Shaderdough.md) |
| 507 | Structures / 极简 SDF 结构实验 | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 78 | [doc](../curation/deep-generated/shaders/Ms2SDc-Structures.md) |
| 508 | [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader | 纹理、Cubemap、视频与外部媒体 | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/Ms2fWW-_SH17B_HellCarting.md) |
| 509 | Waterworld / 完整的程序化海岸地形 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 82 | [doc](../curation/deep-generated/shaders/lsBSWm-Waterworld.md) |
| 510 | Candy Crush / 把完整消除游戏塞进 Shadertoy 多 pass 的例子 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 73 | [doc](../curation/deep-generated/shaders/XdtSDH-Candy_Crush.md) |
| 511 | Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | SDF 基元、布尔组合与 Raymarching | 3 | core | 86 | [doc](../curation/deep-generated/shaders/ltXSDB-Bezier_-_Signed_Distance.md) |
| 512 | Refraction + post proc / 实时 SDF 折射和后处理示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/flGyDd-Refraction_post_proc.md) |
| 513 | edge glow / 视频后处理边缘发光 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 83 | [doc](../curation/deep-generated/shaders/Mdf3zr-edge_glow.md) |
| 514 | mpeg artifacts / 视频故障后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 85 | [doc](../curation/deep-generated/shaders/Md2GDw-mpeg_artifacts.md) |
| 515 | Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/4s3cRr-Spectral_Path_Tracer_Test.md) |
| 516 | Desert Sand / 程序化沙漠地形 shader | Hash、随机、噪声与 fBM | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/ld3BzM-Desert_Sand.md) |
| 517 | Plasma Waves / 纯 2D 的发光曲线壁纸 shader | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/ltXczj-Plasma_Waves.md) |
| 518 | Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/MdV3Wz-Fractal_Explorer_Multi-res.md) |
| 519 | Maze Lattice / 迷宫 lattice 的表面化版本 | Hash、随机、噪声与 fBM | 3 | core | 89 | [doc](../curation/deep-generated/shaders/llGGzh-Maze_Lattice.md) |
| 520 | A quine / 在黑底左上角显示一大块细小灰白文字 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 87 | [doc](../curation/deep-generated/shaders/llcyD2-A_quine.md) |
