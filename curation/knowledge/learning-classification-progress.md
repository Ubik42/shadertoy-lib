# Shader 学习分类进度

生成时间：2026-07-07T05:27:23.209Z

- 总数：1000
- 人工阅读校正：880
- 已人工读到序号：880
- 自动分类待人工复核：120

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 146 | 106 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 220 | 206 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 137 | 124 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 183 | 174 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 192 | 148 |
| 完整作品：风格、工程组织、性能与改写 | 122 | 122 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 7 | 7 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 56 | 53 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 78 | 41 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 15 | 15 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 87 | 80 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 92 | 85 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 5 | 5 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 21 | 21 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 14 | 14 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 36 | 35 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 17 | 17 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 15 | 15 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 55 | 43 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 36 | 31 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 29 | 29 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 46 | 44 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 36 | 36 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 36 | 34 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 38 | 10 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 56 | 54 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 27 | 22 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 20 | 16 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 51 | 46 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 32 | 32 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 44 | 44 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 35 | 35 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 11 | 11 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 881 | Stateless Fight / 图像后处理或屏幕滤镜效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/tslGz7-Stateless_Fight.md) |
| 882 | Promethean / 火焰、能量或发光体效果 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/4tB3zV-Promethean.md) |
| 883 | [SIG15] Eve Arrives / [SIG15] Eve Arrives 是一个程序化自然地形或... | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/llsXRX-_SIG15_Eve_Arrives.md) |
| 884 | Gameboy / 文字、UI 或交互游戏类 shader | 音频、鼠标、键盘与交互控制 | 3 | core | 81 | [doc](../curation/deep-generated/shaders/XdlGzr-Gameboy_.md) |
| 885 | Noise - simplex - 2D / Noise - simplex - 2D 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 3 | core | 84 | [doc](../curation/deep-generated/shaders/Msf3WH-Noise_-_simplex_-_2D.md) |
| 886 | Pangram / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 79 | [doc](../curation/deep-generated/shaders/XdXGRB-Pangram.md) |
| 887 | Fur Distance Field / 以程序几何为核心的三维 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/XsfSR8-Fur_Distance_Field.md) |
| 888 | Cheap curvature / 以程序几何为核心的三维 shader | 纹理、Cubemap、视频与外部媒体 | 4 | advanced | 71 | [doc](../curation/deep-generated/shaders/Xts3WM-Cheap_curvature.md) |
| 889 | Sky001 / 分形结构或迭代形体效果 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/XsVGz3-Sky001_.md) |
| 890 | Shadertext proportional spacing / 文字、UI 或交互游戏类 shader | Hash、随机、噪声与 fBM | 2 | core | 84 | [doc](../curation/deep-generated/shaders/4s3XDn-Shadertext_proportional_spacing.md) |
| 891 | [SH18] Humanimation / [SH18] Humanimation 是一个用硬编码动作采样... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/ltdcW7-_SH18_Humanimation_.md) |
| 892 | Creation Stone / 透明蓝色宝石/水晶 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XdcyDM-Creation_Stone.md) |
| 893 | kaleidoscopic iterative function / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/MdKyRw-kaleidoscopic_iterative_function.md) |
| 894 | 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 81 | [doc](../curation/deep-generated/shaders/mltyDX-2D_SDF_Quadtree_Prisms.md) |
| 895 | Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | Hash、随机、噪声与 fBM | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/DtBGWW-Rough_Seas_Porthole.md) |
| 896 | Cube Castle / 程序化体素城堡生成器 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/DtBGzt-Cube_Castle.md) |
| 897 | Neon Tunnel / 火焰、能量或发光体效果 | 2D 形状函数、mask 与抗锯齿 | 3 | core | 79 | [doc](../curation/deep-generated/shaders/wl2SRK-Neon_Tunnel.md) |
| 898 | Even faster procedural ocean / 追求速度的单 pass 程序海面 | 水体与海面 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/3scfD7-Even_faster_procedural_ocean.md) |
| 899 | Pixel Art Aesthetics / Pixel Art Aesthetics 相关的程序视觉效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md) |
| 900 | subsurface lighting model / SSS 近似材质测试 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/dltGWl-subsurface_lighting_model.md) |
| 901 | The Exorcist / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/ftGSDV-The_Exorcist.md) |
| 902 | Microraymarcher (156 chars) / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/DlBcz1-Microraymarcher_156_chars_.md) |
| 903 | Digital Rain / 文字、UI 或交互游戏类 shader | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 79 | [doc](../curation/deep-generated/shaders/ldccW4-Digital_Rain.md) |
| 904 | Re-entry / 单 pass 的重返大气体积火球 | Hash、随机、噪声与 fBM | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/4dGyRh-Re-entry.md) |
| 905 | Water / 程序化水体或海面效果 | 水体与海面 | 3 | core | 80 | [doc](../curation/deep-generated/shaders/4slGRM-Water.md) |
| 906 | Voronoi - smooth / Voronoi - smooth 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 2 | core | 85 | [doc](../curation/deep-generated/shaders/ldB3zc-Voronoi_-_smooth.md) |
| 907 | Wind Waker Ocean / 程序化水体或海面效果 | Shader 内应用、小游戏、GUI 与文字系统 | 3 | core | 79 | [doc](../curation/deep-generated/shaders/ltfGD7-Wind_Waker_Ocean.md) |
| 908 | Ancient Temple / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 72 | [doc](../curation/deep-generated/shaders/4lX3Rj-Ancient_Temple.md) |
| 909 | Page Curl Effect on Ball / 图像后处理或屏幕滤镜效果 | 纹理、Cubemap、视频与外部媒体 | 4 | advanced | 74 | [doc](../curation/deep-generated/shaders/XtX3R2-Page_Curl_Effect_on_Ball.md) |
| 910 | Iterations - inversion 2 / Iterations - inversion 2 相关的程序视觉效果 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 75 | [doc](../curation/deep-generated/shaders/4t3SzN-Iterations_-_inversion_2.md) |
| 911 | Where the River Goes (+ PostFX) / 程序水体与波浪效果 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md) |
| 912 | Volumetric cloud / 球形包围体内的体积云 raymarch shader | 云、雾、烟与体积积分 | 5 | capstone | 71 | [doc](../curation/deep-generated/shaders/4ldGRf-Volumetric_cloud.md) |
| 913 | desert / 程序化自然地形或植被场景 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/ltcGDl-desert.md) |
| 914 | yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个以程序几何为核心的三维... | SDF 基元、布尔组合与 Raymarching | 3 | core | 79 | [doc](../curation/deep-generated/shaders/X3GGW3-yoke_-_mouse.md) |
| 915 | HardSurface Sphere [2] / 以程序几何为核心的三维 shader | Hash、随机、噪声与 fBM | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/fdGfW1-HardSurface_Sphere_2_.md) |
| 916 | Night's Backbone / 纯程序化银河生成样本 | Hash、随机、噪声与 fBM | 2 | core | 82 | [doc](../curation/deep-generated/shaders/fdyfDm-Night_s_Backbone.md) |
| 917 | 3D Water Box / 程序化水体或海面效果 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/dscfRf-3D_Water_Box.md) |
| 918 | Raytraced Swept BSpline Surfaces / 以程序几何为核心的三维 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md) |
| 919 | Ray Marching Experiment 43 / 以程序几何为核心的三维 shader | 纹理、Cubemap、视频与外部媒体 | 4 | advanced | 73 | [doc](../curation/deep-generated/shaders/lstXRl-Ray_Marching_Experiment_43.md) |
| 920 | Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层 | Hash、随机、噪声与 fBM | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/Msf3zX-Foggy_Mountains_2.md) |
