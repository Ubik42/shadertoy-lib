# Shader 学习分类进度

生成时间：2026-07-07T05:30:12.444Z

- 总数：1000
- 人工阅读校正：920
- 已人工读到序号：920
- 自动分类待人工复核：80

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 133 | 108 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 226 | 218 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 139 | 128 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 193 | 187 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 184 | 154 |
| 完整作品：风格、工程组织、性能与改写 | 125 | 125 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 7 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 54 | 53 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 67 | 43 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 17 | 17 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 89 | 84 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 92 | 89 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 23 | 23 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 15 | 15 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 37 | 36 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 17 | 17 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 16 | 16 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 54 | 44 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 39 | 36 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 31 | 31 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 48 | 47 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 38 | 38 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 37 | 35 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 32 | 10 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 56 | 55 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 27 | 23 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 17 | 16 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 52 | 50 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 32 | 32 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 45 | 45 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 36 | 36 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 12 | 12 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 921 | Raytraced Quartic Surface / 解析四次曲面 ray tracing shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/XsGyDh-Raytraced_Quartic_Surface.md) |
| 922 | Terrian / 程序雪山峡谷与水面场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/Xd3fR7-Terrian.md) |
| 923 | Towers of Life / 把 Conway's Game of Life 历史堆叠成三维... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 73 | [doc](../curation/deep-generated/shaders/MsXfRH-Towers_of_Life.md) |
| 924 | Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre... | Hash、随机、噪声与 fBM | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/4tXcRl-Simple_Greeble_-_Split4.md) |
| 925 | [SH18] Humanity / [SH18] Humanity 是一个程序化水体或海面效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/XttcWn-_SH18_Humanity.md) |
| 926 | [SH18] Ink Drawing / [SH18] Ink Drawing 是一个以程序几何为核心的... | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/MltcDB-_SH18_Ink_Drawing.md) |
| 927 | Beautypi / Beautypi 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/lsfGRr-Beautypi.md) |
| 928 | Cell / 受音乐频段驱动的有机细胞管线 shader | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/Xdl3R4-Cell.md) |
| 929 | BlackHole / 太空、星云或天体视觉效果 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/XdjXDy-BlackHole.md) |
| 930 | 2D SDF Toy / 以程序几何为核心的三维 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 82 | [doc](../curation/deep-generated/shaders/XsyGRW-2D_SDF_Toy.md) |
| 931 | Aurora Explorer [re] / 太空、星云或天体视觉效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/4dtSzX-Aurora_Explorer_re_.md) |
| 932 | A lonely diamond... / 以程序几何为核心的三维 shader | 音频、鼠标、键盘与交互控制 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/ltfXDM-A_lonely_diamond.md) |
| 933 | post: bokeh blur, octagon 4pass / 屏幕空间后处理效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/lst3Df-post_bokeh_blur_octagon_4pass.md) |
| 934 | filtered checker (box, 2D) / 屏幕空间后处理效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/XlcSz2-filtered_checker_box_2D_.md) |
| 935 | in space / 太空、星云或天体视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/sldGDf-in_space.md) |
| 936 | simple refraction test / 以程序几何为核心的三维 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/flcSW2-simple_refraction_test.md) |
| 937 | RiverScape / 水体峡湾 progressive path tracer | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/dlSGWD-RiverScape.md) |
| 938 | Glossy Gradients / Glossy Gradients 相关的程序视觉效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/lX2GDR-Glossy_Gradients.md) |
| 939 | Mycorrhizae [294] / 以程序几何为核心的三维 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/33VGzW-Mycorrhizae_294_.md) |
| 940 | Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 72 | [doc](../curation/deep-generated/shaders/WdjfDG-Isosurface_with_SSS.md) |
| 941 | oklab - optimized color mix / 太空、星云或天体视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/ttcyRS-oklab_-_optimized_color_mix.md) |
| 942 | Reservoir sampling / 以程序几何为核心的三维 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/stVfWc-Reservoir_sampling.md) |
| 943 | smoke rings / 2D 程序烟环 | Hash、随机、噪声与 fBM | 3 | core | 81 | [doc](../curation/deep-generated/shaders/4dVXDt-smoke_rings.md) |
| 944 | Snowy / 程序化自然地形或植被场景 | Hash、随机、噪声与 fBM | 3 | core | 85 | [doc](../curation/deep-generated/shaders/4dl3R4-Snowy.md) |
| 945 | Drippy Room / 早期 multipass 水面房间示例 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/MstGWX-Drippy_Room.md) |
| 946 | Sparse grid marching / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/XlfGDs-Sparse_grid_marching.md) |
| 947 | Windows 95 / 程序化水体或海面效果 | 水体与海面 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/XstXR2-Windows_95.md) |
| 948 | font morph / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 79 | [doc](../curation/deep-generated/shaders/ltcXzs-font_morph.md) |
| 949 | My First Shader Sound / 完整的 shader sound 示例 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/MtGSWc-My_First_Shader_Sound.md) |
| 950 | Möbius balls / Möbius balls 是一个以程序几何为核心的三维 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/ldl3zr-M_bius_balls.md) |
| 951 | Sphere mappings / Sphere mappings 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 2 | core | 81 | [doc](../curation/deep-generated/shaders/4sjXW1-Sphere_mappings.md) |
| 952 | Hangman+Alphabet Recognizer CNN / 程序视觉效果与 shader 技法 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| 953 | More Fractal Ropes / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/7sscW4-More_Fractal_Ropes.md) |
| 954 | BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/7dscD2-BattleShips.md) |
| 955 | Decodering / 文字、UI 或交互游戏类 shader | Hash、随机、噪声与 fBM | 2 | core | 82 | [doc](../curation/deep-generated/shaders/cdKBWG-Decodering.md) |
| 956 | Haunted Forest / 自然景观场景，包含地形、天空或云层 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/4dl3z7-Haunted_Forest.md) |
| 957 | 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/lsVSRt-80_s_raymarching.md) |
| 958 | Dynamical Flame / 太空、星云或天体视觉效果 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/lld3z8-Dynamical_Flame.md) |
| 959 | Light Circles / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/MlyGzW-Light_Circles.md) |
| 960 | I've seen... / 太空、星云或天体视觉效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 75 | [doc](../curation/deep-generated/shaders/ll3fz4-I_ve_seen.md) |
