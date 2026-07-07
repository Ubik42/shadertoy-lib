# Shader 学习分类进度

生成时间：2026-07-07T05:18:26.317Z

- 总数：1000
- 人工阅读校正：760
- 已人工读到序号：760
- 自动分类待人工复核：240

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 185 | 95 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 197 | 173 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 136 | 108 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 173 | 154 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 206 | 127 |
| 完整作品：风格、工程组织、性能与改写 | 103 | 103 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 9 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 52 | 47 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 119 | 36 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 12 | 12 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 80 | 68 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 86 | 74 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 14 | 14 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 12 | 12 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 35 | 33 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 14 | 14 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 14 | 14 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 61 | 35 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 32 | 27 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 25 | 25 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 52 | 40 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 32 | 32 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 32 | 30 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 62 | 9 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 48 | 46 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 30 | 19 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 23 | 16 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 43 | 37 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 24 | 24 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 36 | 36 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 32 | 32 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 11 | 11 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 761 | Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/tslfWs-Rubik_s_Ball.md) |
| 762 | Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/Xd2GW3-Industry_II_sound_.md) |
| 763 | Creepy Mountains / 很适合学习 2D 氛围剪影的样本 | Hash、随机、噪声与 fBM | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/Xlf3Rj-Creepy_Mountains.md) |
| 764 | Flower of life RGB / Flower of life RGB 相关的程序视觉效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/4dGGzc-Flower_of_life_RGB.md) |
| 765 | 96-bit 8x12 Font / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/Mt2GWD-96-bit_8x12_Font.md) |
| 766 | The Sanctuary / “氛围音乐驱动视觉”的代表样本 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/4ddfWX-The_Sanctuary.md) |
| 767 | Fluid solver / 压缩到单 buffer 的流体模拟参考 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XlsBDf-Fluid_solver.md) |
| 768 | Flame in the wind / 火焰、能量或发光体效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/4tXXRn-Flame_in_the_wind.md) |
| 769 | Gravitational waves / 把水波反馈用于引力波视觉化的 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/ldy3zK-Gravitational_waves.md) |
| 770 | VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md) |
| 771 | Mountains & Lakes / Mountains & Lakes 是一个“可看见边界的水文模... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/7tSSDD-Mountains_Lakes.md) |
| 772 | UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader | 音频、鼠标、键盘与交互控制 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/7t3fzs-UI_Test_4.md) |
| 773 | grass field with blades / SDF 独立草叶草场 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/dd2cWh-grass_field_with_blades.md) |
| 774 | Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| 775 | Underwater Sun Rays / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/tdlXDM-Underwater_Sun_Rays.md) |
| 776 | Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo... | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | tutorial | 82 | [doc](../curation/deep-generated/shaders/Xs3XW4-Commodore_64.md) |
| 777 | Vein Melter / Vein Melter 相关的程序视觉效果 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/Mtc3Dj-Vein_Melter.md) |
| 778 | The cubitree / 分形方块树 raymarch | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/4dXSzn-The_cubitree.md) |
| 779 | Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader | 云、雾、烟与体积积分 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/lslfRN-Dry_Rocky_Gorge.md) |
| 780 | deadly_halftones / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/MddcRr-deadly_halftones.md) |
| 781 | Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/Xtt3Wn-Fractal_Cave.md) |
| 782 | Circle & Polygon Lens Flare / Circle & Polygon Lens Flare 是一个... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 75 | [doc](../curation/deep-generated/shaders/Xlc3D2-Circle_Polygon_Lens_Flare_.md) |
| 783 | GCLH [Commented] / 以程序几何为核心的三维 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/Mt33W2-GCLH_Commented_.md) |
| 784 | Brush Experiment 2 / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/lt23D3-Brush_Experiment_2.md) |
| 785 | Industry / 纯程序 2D 工业场景 | Hash、随机、噪声与 fBM | 1 | core | 83 | [doc](../curation/deep-generated/shaders/Msf3D7-Industry.md) |
| 786 | Everflow / 程序化水体或海面效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/ttBcWm-Everflow.md) |
| 787 | My virtual slime molds / 二维黏菌反馈系统 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/WtBcDG-My_virtual_slime_molds.md) |
| 788 | Endless living creature / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 2 | core | 80 | [doc](../curation/deep-generated/shaders/tljXWy-Endless_living_creature.md) |
| 789 | Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本 | Hash、随机、噪声与 fBM | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/tlcXWX-Math_Zoo_-_Alien_Orb.md) |
| 790 | Smoothsteps / Smoothsteps 相关的程序视觉效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/st2BRd-Smoothsteps.md) |
| 791 | Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本 | Hash、随机、噪声与 fBM | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/mlsSWH-Visualizing_Curl_Noise.md) |
| 792 | Aurora [399 chars] / 极短 volumetric godray 参考 | Hash、随机、噪声与 fBM | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/M3dSzs-Aurora_399_chars_.md) |
| 793 | Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin... | Hash、随机、噪声与 fBM | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/7ds3zB-Sphere_of_cubes.md) |
| 794 | Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/4sSXWt-Direct_Light_using_MIS.md) |
| 795 | kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 72 | [doc](../curation/deep-generated/shaders/4lX3RB-kali-traps_d.md) |
| 796 | hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/MlB3Wt-hypertexture_-_trabeculum_2.md) |
| 797 | Voxel Corridor / 以程序几何为核心的三维 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/MdVSDh-Voxel_Corridor.md) |
| 798 | Disco Sun Vortex / 暖色抽象太阳涡旋 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 82 | [doc](../curation/deep-generated/shaders/7cfGzn-Disco_Sun_Vortex.md) |
| 799 | Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/dlcXR4-Analytic_Direct_Lighting.md) |
| 800 | watercolor / 视频水彩风格化 shader | Hash、随机、噪声与 fBM | 3 | core | 80 | [doc](../curation/deep-generated/shaders/ltyGRV-watercolor.md) |
