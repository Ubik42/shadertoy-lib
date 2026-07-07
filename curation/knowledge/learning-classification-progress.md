# Shader 学习分类进度

生成时间：2026-07-07T05:32:43.384Z

- 总数：1000
- 人工阅读校正：960
- 已人工读到序号：960
- 自动分类待人工复核：40

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 127 | 115 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 231 | 225 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 138 | 133 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 197 | 193 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 178 | 165 |
| 完整作品：风格、工程组织、性能与改写 | 129 | 129 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 9 | 9 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 56 | 56 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 57 | 45 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 18 | 18 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 89 | 85 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 94 | 92 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 25 | 25 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 15 | 15 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 39 | 38 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 18 | 18 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 16 | 16 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 50 | 46 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 38 | 36 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 33 | 33 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 49 | 48 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 38 | 38 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 39 | 38 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 20 | 11 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 60 | 59 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 26 | 25 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 17 | 16 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 55 | 54 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 35 | 35 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 46 | 46 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 36 | 36 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 12 | 12 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 961 | Paper-cut Light Box / 程序化自然地形或植被场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/tsfGW4-Paper-cut_Light_Box.md) |
| 962 | Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/MlSXzG-Are_Gee_Be.md) |
| 963 | Reflect Refract TIR Fresnel RayT / 路径追踪与真实感渲染 | Hash、随机、噪声与 fBM | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md) |
| 964 | Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md) |
| 965 | galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/Ms3czX-galaxy_spirals_ellipmod_Perlin.md) |
| 966 | Paroi Jaune / 黄色岩壁/地貌特写 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XdycWG-Paroi_Jaune.md) |
| 967 | Smoothstep Integral / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/sdBSWc-Smoothstep_Integral.md) |
| 968 | Basic Color Picker / 以程序几何为核心的三维 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | tutorial | 87 | [doc](../curation/deep-generated/shaders/4cjBDc-Basic_Color_Picker.md) |
| 969 | Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md) |
| 970 | Phosphor 2 [318] / 太空、星云或天体视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/WXKGRd-Phosphor_2_318_.md) |
| 971 | Anatomy of an explosion / 太空、星云或天体视觉效果 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/Xss3DS-Anatomy_of_an_explosion.md) |
| 972 | Area lights / 以程序几何为核心的三维 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 71 | [doc](../curation/deep-generated/shaders/ldfGWs-Area_lights.md) |
| 973 | Audio Eclipse / Audio Eclipse 相关的程序视觉效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/MdsXWM-Audio_Eclipse.md) |
| 974 | Noise Holes / Noise Holes 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/XdyXz3-Noise_Holes.md) |
| 975 | DragonBall / 以程序几何为核心的三维 shader | 纹理、Cubemap、视频与外部媒体 | 3 | core | 79 | [doc](../curation/deep-generated/shaders/Mtd3DB-DragonBall_.md) |
| 976 | Oldschool Tube / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/Mly3WV-Oldschool_Tube.md) |
| 977 | Submerge / 水下氛围 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/NdBBzm-Submerge.md) |
| 978 | Torus Hive / 火焰、能量或发光体效果 | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/NsdXzf-Torus_Hive.md) |
| 979 | Glowing Offset Triangles / 程序化发光三角裂缝 shader | Hash、随机、噪声与 fBM | 3 | core | 82 | [doc](../curation/deep-generated/shaders/flt3zl-Glowing_Offset_Triangles.md) |
| 980 | Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p... | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/7lsGRf-Pistons_with_Motion_Blur.md) |
| 981 | Storm in a teacup / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/tsVcWt-Storm_in_a_teacup.md) |
| 982 | Decorated Christmas Spiral / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 3 | core | 82 | [doc](../curation/deep-generated/shaders/3dVfDc-Decorated_Christmas_Spiral.md) |
| 983 | anime water splash FX / 程序化水体或海面效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/wldcW2-anime_water_splash_FX.md) |
| 984 | cables2 / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/wlKXWc-cables2.md) |
| 985 | SDF Texture Font / 高价值的 SDF 字体参考 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/llcXRl-SDF_Texture_Font.md) |
| 986 | Numbers / 程序化水体或海面效果 | 水体与海面 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/4sf3RN-Numbers.md) |
| 987 | Just snow / 程序化水体或海面效果 | 水体与海面 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/ldsGDn-Just_snow.md) |
| 988 | Raymarched Surface Displacement / 以程序几何为核心的三维 shader | 音频、鼠标、键盘与交互控制 | 4 | advanced | 72 | [doc](../curation/deep-generated/shaders/4dj3Dw-Raymarched_Surface_Displacement.md) |
| 989 | Texture Repetition I / Texture Repetition I 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 85 | [doc](../curation/deep-generated/shaders/4tsGzf-Texture_Repetition_I.md) |
| 990 | [twitch] Ink & Silver / [twitch] Ink & Silver 是一个以程序几何为... | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/wsB3Rz-_twitch_Ink_Silver.md) |
| 991 | Fur Space 3 / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/4ddSDS-Fur_Space_3.md) |
| 992 | [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/MttGz4-_SH16B_Mach_1.md) |
| 993 | Fractal Audio 01 / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/llB3W1-Fractal_Audio_01.md) |
| 994 | Sprite Sheet" Text Rendering / "Sprite Sheet" Text Rendering 是... | Hash、随机、噪声与 fBM | 2 | core | 81 | [doc](../curation/deep-generated/shaders/XtfyRS-_Sprite_Sheet_Text_Rendering.md) |
| 995 | Simpler dither godrays / 图像后处理或屏幕滤镜效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/ltsyWl-Simpler_dither_godrays.md) |
| 996 | Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch | Hash、随机、噪声与 fBM | 4 | advanced | 70 | [doc](../curation/deep-generated/shaders/md2GDD-Inercia_Royaliptic.md) |
| 997 | Path Tracing (Disney BRDF) / 以程序几何为核心的三维 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/cll3R4-Path_Tracing_Disney_BRDF_.md) |
| 998 | Easy Text in Shaders / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 4 | advanced | 71 | [doc](../curation/deep-generated/shaders/dsGXDt-Easy_Text_in_Shaders.md) |
| 999 | Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景 | Hash、随机、噪声与 fBM | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/W3V3zR-Snub_Polygon_Raymarch_Traversal.md) |
| 1000 | Nox / 单 pass 短代码月夜云雾 shader | 云、雾、烟与体积积分 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/WfKGRD-Nox.md) |
