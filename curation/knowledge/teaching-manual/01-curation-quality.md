# 整理质量与二次审计路线

[返回教学手册](README.md)

这页用于区分三件事：初次深读是否已经覆盖、哪些 shader 已有二次复查记录、哪些复杂技术/媒体/预览条目还需要继续审计。当前 1000 个 shader 已完成初次深读，后续重点转向复杂技术解释、预览能力、媒体资源、音频交互和教学练习质量。

## 全量质量概况

- Shader 总数：1000
- 初次深读完成：1000
- 结构化草稿待补写：0
- 其他生成/未知状态：0
- 已有二次复查记录：904
- 二次审计候选：735
- 有本地源码：1000
- 有本地渲染样张：663
- 完整可预览：849
- 预览/媒体缺口：151
- 预览或渲染异常状态：33
- 缺失媒体输入：76

## 按阶段看质量

| 阶段 | 总数 | 初次深读 | 二次复查 | 二次审计候选 | 完整可预览 | 下一步方向 |
|---|---:|---:|---:|---:|---:|---|
| 基础语言：坐标、形状、随机与读代码 | 118 | 118 | 107 | 50 | 115 | 二次审计 #967 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 233 | 233 | 209 | 132 | 223 | 二次审计 #816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 138 | 138 | 122 | 105 | 118 | 二次审计 #900 subsurface lighting model / SSS 近似材质测试 shader |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 201 | 201 | 184 | 192 | 173 | 二次审计 #773 grass field with blades / SDF 独立草叶草场 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 176 | 176 | 158 | 146 | 120 | 二次审计 #891 [SH18] Humanimation / [SH18] Humanimation 是一个用硬编码动作采样... |
| 完整作品：风格、工程组织、性能与改写 | 134 | 134 | 124 | 110 | 100 | 二次审计 #757 Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景 |

## 按章节看质量

| 章节 | 总数 | 初次深读 | 二次复查 | 二次审计候选 | 完整可预览 | 优先二次审计样本 |
|---|---:|---:|---:|---:|---:|---|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 9 | 9 | 8 | 3 | 9 | 暂无未复查候选 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 58 | 58 | 52 | 16 | 57 | #967 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 46 | 46 | 42 | 28 | 45 | 暂无未复查候选 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 5 | 5 | 5 | 3 | 4 | 暂无未复查候选 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 18 | 18 | 14 | 13 | 18 | #755 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 91 | 91 | 80 | 46 | 86 | #756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 92 | 92 | 86 | 49 | 89 | #846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim... |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 5 | 5 | 5 | 3 | 5 | 暂无未复查候选 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 27 | 27 | 24 | 21 | 25 | #816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 15 | 15 | 14 | 11 | 14 | #799 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 40 | 40 | 35 | 30 | 34 | #892 Creation Stone / 透明蓝色宝石/水晶 shader |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 20 | 20 | 19 | 18 | 15 | 暂无未复查候选 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 16 | 16 | 15 | 15 | 11 | #900 subsurface lighting model / SSS 近似材质测试 shader |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 47 | 47 | 39 | 31 | 44 | #941 oklab - optimized color mix / OKLab 感知混色优化演示 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 39 | 39 | 36 | 34 | 34 | #775 Underwater Sun Rays / 水下仰视场景 shader |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 34 | 34 | 30 | 32 | 31 | #773 grass field with blades / SDF 独立草叶草场 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 49 | 49 | 46 | 49 | 44 | #812 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 39 | 39 | 36 | 37 | 38 | #971 Anatomy of an explosion / 体积爆炸入门 shader |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 40 | 40 | 36 | 40 | 26 | #916 Night's Backbone / 纯程序化银河生成样本 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 11 | 11 | 11 | 11 | 7 | 暂无未复查候选 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 60 | 60 | 59 | 60 | 39 | #805 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 28 | 28 | 23 | 27 | 20 | #760 Music - Always With Me / Music - Always With Me 的价值在两个方向 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 18 | 18 | 18 | 7 | 17 | 暂无未复查候选 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 59 | 59 | 47 | 41 | 37 | #891 [SH18] Humanimation / [SH18] Humanimation 是一个用硬编码动作采样... |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 38 | 38 | 34 | 26 | 30 | #763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 47 | 47 | 43 | 42 | 34 | #757 Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 37 | 37 | 36 | 31 | 26 | #815 Stormy Torus [527] / code golf 风格的体积环面风暴样本 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 12 | 12 | 11 | 11 | 10 | 暂无未复查候选 |

## 下一批优先二次审计

这些条目已经完成初次深读，但因为复杂技术、multi-pass、音频/交互、缺媒体或预览限制，还需要继续核对源码关键路径、运行行为、教学练习和改写边界。

| 序号 | Shader | 主章节 | 优先级 | 质量 | 审计焦点 | 文档 |
|---:|---|---|---:|---|---|---|
| 891 | [SH18] Humanimation / [SH18] Humanimation 是一个用硬编码动作采样... | Shader 内应用、小游戏、GUI 与文字系统 | 97 | 已深读，建议二次审计（reviewed_visual_and_code_humanimation_mocap_feedback） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/Bloom_Glow 是否真的构成画面主体；结合本地预览能… | [doc](../../deep-generated/shaders/ltdcW7-_SH18_Humanimation_.md) |
| 900 | subsurface lighting model / SSS 近似材质测试 shader | 半透明、次表面散射与有机材质 | 97 | 已深读，建议二次审计（reviewed_visual_and_code_subsurface_lighting_model） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching 是否真的构成画面主体；结合本地预览能力“… | [doc](../../deep-generated/shaders/dltGWl-subsurface_lighting_model.md) |
| 799 | Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 法线、阴影、AO 与基础光照 | 96 | 已深读，建议二次审计（reviewed_visual_and_code_analytic_2d_lighting） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching 是否真的构成画面主体；结合本地预览能力“… | [doc](../../deep-generated/shaders/dlcXR4-Analytic_Direct_Lighting.md) |
| 816 | Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 体素、网格遍历与离散空间 | 96 | 已深读，建议二次审计（reviewed_visual_and_code_texture_input） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 BlurTri、Voronoi、bumpSurf3D、calcAO、convertCoord、doBumpMap 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/C… | [doc](../../deep-generated/shaders/tsGXWm-Asteroid_Debris.md) |
| 846 | Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim... | 空间重复、镜像、折叠与分形距离估计 | 96 | 已深读，建议二次审计（reviewed_visual_and_code_restricted） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 isphere、map、calcNormal、softshadow、raycast、refVector 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技… | [doc](../../deep-generated/shaders/ltfSWn-Mandelbulb_-_derivative.md) |
| 892 | Creation Stone / 透明蓝色宝石/水晶 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 96 | 已深读，建议二次审计（reviewed_visual_and_code_creation_stone_density_feedback） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能… | [doc](../../deep-generated/shaders/XdcyDM-Creation_Stone.md) |
| 985 | SDF Texture Font / 高价值的 SDF 字体参考 | Shader 内应用、小游戏、GUI 与文字系统 | 96 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_texture_font_cc0） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap 是否真的构成画面主体；结合本地预览能… | [doc](../../deep-generated/shaders/llcXRl-SDF_Texture_Font.md) |
| 760 | Music - Always With Me / Music - Always With Me 的价值在两个方向 | 音频、鼠标、键盘与交互控制 | 95 | 已深读，建议二次审计（reviewed_visual_and_code_sound_fanart_rights_sensitive） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 bezier、evalBezier、fm、getNode、line、mainImage 的职责；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频… | [doc](../../deep-generated/shaders/t3cfWf-Music_-_Always_With_Me.md) |
| 773 | grass field with blades / SDF 独立草叶草场 | 地形、山谷、沙漠与自然场景 | 95 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_grass_taa） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/2D SDF 图形、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能… | [doc](../../deep-generated/shaders/dd2cWh-grass_field_with_blades.md) |
| 774 | Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | SDF 基元、布尔组合与 Raymarching | 95 | 已深读，建议二次审计（reviewed_visual_and_code_truchet_brdf） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 tr、m、opExtrusion、tex3D、softShadow、calcAO 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/麦克风_摄像头、技术实现/音视频与… | [doc](../../deep-generated/shaders/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| 805 | Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 流体、粒子、反应扩散与元胞自动机 | 95 | 已深读，建议二次审计（reviewed_visual_and_code_simulation） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 A、ln、mainImage 的职责；确认 技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预… | [doc](../../deep-generated/shaders/tlX3zs-Lattice_Reaction.md) |
| 833 | CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 95 | 已深读，建议二次审计（reviewed_visual_and_code_refractive_crystal_volume） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能… | [doc](../../deep-generated/shaders/slccDX-CURIOUS_CRYSTAL.md) |
| 756 | Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | SDF 基元、布尔组合与 Raymarching | 95 | 已深读，建议二次审计（reviewed_visual_and_code_mit） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching 是否真的构成画面主体；结合本地预览能力“… | [doc](../../deep-generated/shaders/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| 755 | CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 相机射线与解析几何求交 | 95 | 已深读，建议二次审计（reviewed_visual_and_code_coord_system_intersection_mit） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow 是否真的构成画面主体；结合本地预览能… | [doc](../../deep-generated/shaders/lsfGDB-CoordSys_-_intersection.md) |
| 757 | Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景 | 大型场景组织、材质 ID、模块化与镜头 | 94 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_alien_scene_restricted） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/渲染与材质/法线_阴影_AO 是… | [doc](../../deep-generated/shaders/mdB3Rh-Alien_Space_Jockey.md) |
| 761 | Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本 | Shader 内应用、小游戏、GUI 与文字系统 | 94 | 已深读，建议二次审计（reviewed_visual_and_code_sound_animation） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 applyMomentum、applyMove、mapBox、map、momentumLoop、qmul 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术… | [doc](../../deep-generated/shaders/tslfWs-Rubik_s_Ball.md) |
| 835 | Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景 | 相机射线与解析几何求交 | 94 | 已深读，建议二次审计（reviewed_visual_and_code_raytracer_ik） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 iPlane、iSphere、iCylinder、iCone、iBox、initDynamics 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现… | [doc](../../deep-generated/shaders/tlSSDV-Robotic_Arm_Hunting_Lights.md) |
| 879 | Space Race / 大型单 pass 太空赛车 raymarch shader | 大型场景组织、材质 ID、模块化与镜头 | 94 | 已深读，建议二次审计（reviewed_visual_and_code_raymarch_vehicle） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整… | [doc](../../deep-generated/shaders/XtfGzj-Space_Race.md) |
| 812 | Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区 | 云、雾、烟与体积积分 | 94 | 已深读，建议二次审计（reviewed_visual_and_code_textureless_overcast_clouds） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否… | [doc](../../deep-generated/shaders/Xttcz2-Volumetric_Overcast_Clouds.md) |
| 928 | Cell / 受音乐频段驱动的有机细胞管线 shader | 音频、鼠标、键盘与交互控制 | 94 | 已深读，建议二次审计（reviewed_visual_and_code_cell_restricted_music） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap 是否真的构成画面主体；结合本地预览… | [doc](../../deep-generated/shaders/Xdl3R4-Cell.md) |
| 941 | oklab - optimized color mix / OKLab 感知混色优化演示 | Bloom、景深、运动模糊、色调映射与风格化后期 | 94 | 已深读，建议二次审计（reviewed_visual_and_code_optimized_oklab_color_mix_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/后处理/色散_RGB Shift、技术实现/后处理/色调映射、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图… | [doc](../../deep-generated/shaders/ttcyRS-oklab_-_optimized_color_mix.md) |
| 866 | Abandoned Construction / 程序化 herringbone 建筑场景 shader | SDF 基元、布尔组合与 Raymarching | 93 | 已深读，建议二次审计（reviewed_visual_and_code_procedural_grid） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/2D SDF 图形 是否真的构成画面主体；结合本地预览能力… | [doc](../../deep-generated/shaders/wdVGD3-Abandoned_Construction.md) |
| 916 | Night's Backbone / 纯程序化银河生成样本 | 星空、星云、行星与宇宙尺度 | 93 | 已深读，建议二次审计（reviewed_visual_and_code_galactic_backbone_kaliset） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/鼠标、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/分形_空间折叠 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图… | [doc](../../deep-generated/shaders/fdyfDm-Night_s_Backbone.md) |
| 946 | Sparse grid marching / 稀疏重复网格 marching 技术示例 | 体素、网格遍历与离散空间 | 93 | 已深读，建议二次审计（reviewed_visual_and_code_sparse_grid_cell_exit_marching_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 dBox、tetra、map、march、normal、shade 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历 是… | [doc](../../deep-generated/shaders/XlfGDs-Sparse_grid_marching.md) |
| 751 | [SH16B] valley flight / 山谷飞行 raymarch | 地形、山谷、沙漠与自然场景 | 92 | 已深读，建议二次审计（reviewed_visual_and_code_valley_flight_motionblur） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预… | [doc](../../deep-generated/shaders/XldGR7-_SH16B_valley_flight.md) |
| 779 | Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader | 地形、山谷、沙漠与自然场景 | 92 | 已深读，建议二次审计（reviewed_visual_and_code_texture_input） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 calcAO、cloudLayers、doColor、fmap、getNormal、getObjectColor 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹… | [doc](../../deep-generated/shaders/lslfRN-Dry_Rocky_Gorge.md) |
| 789 | Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本 | 空间重复、镜像、折叠与分形距离估计 | 92 | 已深读，建议二次审计（reviewed_visual_and_code_alien_orb_cc_by_nc_sa） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/后处理/抗锯齿 是否真的构成画面主体；结合本地预览能力“完整可预览”补… | [doc](../../deep-generated/shaders/tlcXWX-Math_Zoo_-_Alien_Orb.md) |
| 806 | Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | 音频、鼠标、键盘与交互控制 | 92 | 已深读，建议二次审计（reviewed_visual_and_code_music_ribbons） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能… | [doc](../../deep-generated/shaders/lds3zr-Ribbons.md) |
| 821 | Kepler 256o / 解析球体行星渲染样本 | 星空、星云、行星与宇宙尺度 | 92 | 已深读，建议二次审计（reviewed_visual_and_code_kepler_planet_cc0） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完… | [doc](../../deep-generated/shaders/XsjGRd-Kepler_256o.md) |
| 933 | post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理 | Bloom、景深、运动模糊、色调映射与风格化后期 | 92 | 已深读，建议二次审计（reviewed_visual_and_code_multipass_octagon_bokeh_blur_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/鼠标、技术实现/音视频与输入/纹理采样、技术实现/后处理/Blur_Gaussian_Bokeh 是否真的构成画面主体；结合本地预览能力“… | [doc](../../deep-generated/shaders/lst3Df-post_bokeh_blur_octagon_4pass.md) |
| 838 | Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | Shader 内应用、小游戏、GUI 与文字系统 | 92 | 已深读，建议二次审计（reviewed_visual_and_code_keyboard_input_demo） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/键盘、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“视觉可… | [doc](../../deep-generated/shaders/lsXGzf-Input_-_Keyboard.md) |
| 873 | Flying into digital tunnel / 清楚的程序化数字隧道 | 空间重复、镜像、折叠与分形距离估计 | 91 | 已深读，建议二次审计（reviewed_visual_and_code_digital_tunnel_cc_by_3） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/视频输入、技术实现/后处理/Bloom_Glow 是否真的构成画面主体；结合本地预览能… | [doc](../../deep-generated/shaders/wsGSRz-Flying_into_digital_tunnel.md) |
| 899 | Pixel Art Aesthetics / 把 3D 解析几何转译成手绘像素艺术的多 pass shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 91 | 已深读，建议二次审计（reviewed_visual_and_code_3d_to_pixel_art_crt_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 IntersectUnitCube、IntersectSphere、IntersectXUnitCylinder、IntersectCone、getrendersample、SlotMask_PixelPe… | [doc](../../deep-generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md) |
| 840 | Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果 | Shader 内应用、小游戏、GUI 与文字系统 | 91 | 已深读，建议二次审计（reviewed_visual_and_code_matrix_video_overlay） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/纹理采样、技术实现/音视频与输入/视频输入、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图… | [doc](../../deep-generated/shaders/lsXSDn-Matrix_Rain_Shader.md) |
| 971 | Anatomy of an explosion / 体积爆炸入门 shader | 火焰、极光、闪电、等离子与能量线 | 91 | 已深读，建议二次审计（reviewed_visual_and_code_volume_explosion_bounding_sphere_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整… | [doc](../../deep-generated/shaders/Xss3DS-Anatomy_of_an_explosion.md) |
| 995 | Simpler dither godrays / 单 pass、无 buffer 的屏幕空间 god rays 示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 91 | 已深读，建议二次审计（reviewed_visual_and_code_bufferless_dither_godrays_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/音视频与输入/鼠标、技术实现/后处理/抗锯齿 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/ltsyWl-Simpler_dither_godrays.md) |
| 874 | Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader | 相机射线与解析几何求交 | 90 | 已深读，建议二次审计（reviewed_visual_and_code_interactive_curve_reflection_feedback_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 lineIntersection、curveIntersection、GetCtrlPos、GetCurvePos、GetValue、NearestPercentSegment 的职责；确认 技术实现/几何… | [doc](../../deep-generated/shaders/msjXDR-Curved_Surface_Reflection.md) |
| 763 | Creepy Mountains / 很适合学习 2D 氛围剪影的样本 | 风格化插画、海报、笔触与非真实感渲染 | 90 | 已深读，建议二次审计（reviewed_visual_and_code_creepy_mountains_2d） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/抗锯齿 是否真的构成画面主体；结合本地预览能力“完整可预览… | [doc](../../deep-generated/shaders/Xlf3Rj-Creepy_Mountains.md) |
| 775 | Underwater Sun Rays / 水下仰视场景 shader | 水体与海面 | 90 | 已深读，建议二次审计（reviewed_visual_and_code_underwater_surface_shafts_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览… | [doc](../../deep-generated/shaders/tdlXDM-Underwater_Sun_Rays.md) |
| 864 | pyroclastic explosion / pyroclastic noise 爆炸表面 shader | 火焰、极光、闪电、等离子与能量线 | 90 | 已深读，建议二次审计（reviewed_visual_and_code_pyroclastic_noise_displaced_sphere_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能… | [doc](../../deep-generated/shaders/XdfGz8-pyroclastic_explosion.md) |
| 889 | Sky001 / 单 pass 体积云入门 shader | 云、雾、烟与体积积分 | 90 | 已深读，建议二次审计（reviewed_visual_and_code_single_pass_volume_cloud_sky_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 noise、fractal_noise、density、planeIntersect、raymarching、setCamera 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_… | [doc](../../deep-generated/shaders/XsVGz3-Sky001_.md) |
| 932 | A lonely diamond... / raymarch 透明钻石 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 90 | 已深读，建议二次审计（reviewed_visual_and_code_transparent_diamond_refraction_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“… | [doc](../../deep-generated/shaders/ltfXDM-A_lonely_diamond.md) |
| 967 | Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader | 2D 形状函数、mask 与抗锯齿 | 90 | 已深读，建议二次审计（reviewed_visual_and_code_smoothstep_integral_motion_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/后处理/抗锯齿 是否真的构成画面主体；结合本地预览能力“完整可预… | [doc](../../deep-generated/shaders/sdBSWc-Smoothstep_Integral.md) |
| 801 | Light rays / 非常干净的 2D light rays 函数样本 | Bloom、景深、运动模糊、色调映射与风格化后期 | 90 | 已深读，建议二次审计（reviewed_visual_and_code_light_rays_2d） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/渲染与材质/体积渲染、技术实现/运行能力/可完整预览、技术实现/运行能力/依赖 Volume 资源 是否真的构成画面主体；结合本地预览能力“完整可预览”… | [doc](../../deep-generated/shaders/lljGDt-Light_rays.md) |
| 815 | Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 89 | 已深读，建议二次审计（reviewed_visual_and_code_stormy_torus_golf_cc_by_nc_sa） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/色调映射、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画… | [doc](../../deep-generated/shaders/tcccRl-Stormy_Torus_527_.md) |
| 852 | Glow City / 基于 grid DDA 的程序城市夜景 shader | 大型场景组织、材质 ID、模块化与镜头 | 89 | 已深读，建议二次审计（reviewed_visual_and_code_grid_dda_glow_city_fog_windows_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历 是否真的构成画面主体；结合本地预览能力“… | [doc](../../deep-generated/shaders/XlsyWB-Glow_City.md) |
| 887 | Fur Distance Field / SDF 表面毛发壳 shader | 云、雾、烟与体积积分 | 89 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_radial_fur_density_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 map、ray_marching、gradient、cartesianToSpherical、furDensity、furNormal 的职责；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/… | [doc](../../deep-generated/shaders/XsfSR8-Fur_Distance_Field.md) |
| 950 | Möbius balls / 结合 Möbius 带造型、环形球重复和 IBL 材质的 ra... | 空间重复、镜像、折叠与分形距离估计 | 89 | 已深读，建议二次审计（reviewed_visual_and_code_moebius_sdf_ibl_reflection_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能… | [doc](../../deep-generated/shaders/ldl3zr-M_bius_balls.md) |
| 981 | Storm in a teacup / 单 pass 微缩 SDF 场景 | 水体与海面 | 89 | 已深读，建议二次审计（reviewed_visual_and_code_teacup_sdf_cloud_sea_micro_scene_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 sdCup、sdSea、sdSaucer、sdCloud、sdPlane、map 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历、技术实现/音视频与输入… | [doc](../../deep-generated/shaders/tsVcWt-Storm_in_a_teacup.md) |
| 813 | [SIG15] sigmoids n sines / 纯数学 2D procedural 条目 | 2D 形状函数、mask 与抗锯齿 | 89 | 已深读，建议二次审计（reviewed_visual_and_code_sigmoids_sines_2d） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/后处理/抗锯齿、技术实现/后处理/Blur_Gaussian_Bokeh、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可… | [doc](../../deep-generated/shaders/ltfXzj-_SIG15_sigmoids_n_sines.md) |
| 881 | Stateless Fight / 无历史状态的多球碰撞渲染案例 | 相机射线与解析几何求交 | 88 | 已深读，建议二次审计（reviewed_visual_and_code_stateless_sphere_collision_motionblur_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 getSphere、hash1、hash3、linesTextureGradBox、occlusion、sphIntersect 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_… | [doc](../../deep-generated/shaders/tslGz7-Stateless_Fight.md) |
| 862 | liquid warp / 基于多层 domain warping 的液态抽象纹理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 88 | 已深读，建议二次审计（reviewed_visual_and_code_domain_warp_fbm_liquid_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/纹理采样、技术实现/后处理/抗锯齿、技术实现/程序信号/Domain Warping 是否真的构成画面主体；结合本地预览能力“完整可预览”… | [doc](../../deep-generated/shaders/wtXXD2-liquid_warp.md) |
| 884 | Gameboy / 复古 Game Boy 屏幕风格的音频可视化 shader | 音频、鼠标、键盘与交互控制 | 88 | 已深读，建议二次审计（reviewed_visual_and_code_gameboy_fft_screen_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/音乐 FFT、技术实现/后处理/抗锯齿、技术实现/运行能力/依赖音频 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/XdlGzr-Gameboy_.md) |
| 913 | desert / 轻量沙丘高度场 shader | 地形、山谷、沙漠与自然场景 | 88 | 已深读，建议二次审计（reviewed_visual_and_code_lightweight_dune_heightfield_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 hash、noise、terrainH、interesct、calcNormal、softShadow 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/曲线_线段距离、技术实现/几何生成… | [doc](../../deep-generated/shaders/ltcGDl-desert.md) |
| 935 | in space / 极坐标线场与行星地平线合成的太空图形 shader | 星空、星云、行星与宇宙尺度 | 87 | 已深读，建议二次审计（reviewed_visual_and_code_polar_space_lines_planet_horizon_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/抗锯齿、技术实现/后处理/Bloom_Glow 是否真的构成画面主体；结合本地预览能力“完整… | [doc](../../deep-generated/shaders/sldGDf-in_space.md) |
| 876 | Bim Boom Bam / 程序爆炸 atlas generator | 火焰、极光、闪电、等离子与能量线 | 86 | 已深读，建议二次审计（reviewed_visual_and_code_explosion_atlas_gyroid_sprite_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 fbm、gyroid、hash12、mainImage 的职责；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画… | [doc](../../deep-generated/shaders/lcKGRc-Bim_Boom_Bam.md) |
| 897 | Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心... | SDF 基元、布尔组合与 Raymarching | 86 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_neon_tunnel_glow_accumulation_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 displacement、sdBox、sdTube、sdTube2、sdTorus、opSmoothUnion 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/曲线_线段距离、技术实现/… | [doc](../../deep-generated/shaders/wl2SRK-Neon_Tunnel.md) |
| 919 | Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验 | SDF 基元、布尔组合与 Raymarching | 86 | 已深读，建议二次审计（reviewed_visual_and_code_displaced_refractive_shell_raymarch_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 calcAO、calcNormal、displ、mainImage、map、march 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音… | [doc](../../deep-generated/shaders/lstXRl-Ray_Marching_Experiment_43.md) |
| 929 | BlackHole / 朴素黑洞引力弯曲 shader | 星空、星云、行星与宇宙尺度 | 86 | 已深读，建议二次审计（reviewed_visual_and_code_naive_gravity_bent_blackhole_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可… | [doc](../../deep-generated/shaders/XdjXDy-BlackHole.md) |
| 828 | String theory / 极短的 2D 迭代线网 shader | 空间重复、镜像、折叠与分形距离估计 | 84 | 已深读，建议二次审计（reviewed_visual_and_code_2d_iterative_string_lattice_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对 f、mm2、mainImage 的职责；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/后处理/抗锯齿 是否真的构成画面主体；结合本地预览能力“完整可… | [doc](../../deep-generated/shaders/XdSSz1-String_theory.md) |
| 987 | Just snow / 纯程序多层视差降雪 shader | 风格化插画、海报、笔触与非真实感渲染 | 83 | 已深读，建议二次审计（reviewed_visual_and_code_hash_parallax_snow_dof_deep） | 二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/后处理/Blur_Gaussian_Bokeh 是否真的构成画面主体；… | [doc](../../deep-generated/shaders/ldsGDn-Just_snow.md) |
