# 整理质量与补写路线

[返回教学手册](README.md)

这页用于区分“已经可以直接作为教学案例阅读”的深读样本，以及“已经进入索引、但还需要截图和源码关键路径复核”的结构化草稿。手册会持续收纳两者：深读样本负责教学深度，草稿样本负责覆盖完整技术分布和后续补写队列。

## 全量质量概况

- Shader 总数：1000
- 已深读可直接学习：939
- 结构化草稿待补写：31
- 其他生成/未知状态：30
- 有本地源码：1000
- 有本地渲染样张：663
- 完整可预览：849

## 按阶段看质量

| 阶段 | 总数 | 已深读 | 草稿 | 完整可预览 | 下一步补写方向 |
|---|---:|---:|---:|---:|---|
| 基础语言：坐标、形状、随机与读代码 | 118 | 114 | 4 | 115 | Hash、随机、噪声与 fBM；先补 #974 Noise Holes / Noise Holes 相关的程序视觉效果 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 233 | 212 | 15 | 223 | SDF 基元、布尔组合与 Raymarching；先补 #946 Sparse grid marching / 以程序几何为核心的三维 shader |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 138 | 126 | 4 | 118 | Bloom、景深、运动模糊、色调映射与风格化后期；先补 #477 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和 preview overlay |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 201 | 191 | 3 | 173 | 火焰、极光、闪电、等离子与能量线；先补 #662 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 176 | 170 | 0 | 120 | 纹理、Cubemap、视频与外部媒体；先补 #319 pixelScreen / LED 屏幕音频可视化与 bloom 管线 |
| 完整作品：风格、工程组织、性能与改写 | 134 | 126 | 5 | 100 | 风格化插画、海报、笔触与非真实感渲染；先补 #595 Elephant / 复杂的 procedural SDF 象群场景 |

## 按章节看质量

| 章节 | 总数 | 已深读 | 草稿 | 完整可预览 | 优先补写样本 |
|---|---:|---:|---:|---:|---|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 9 | 9 | 0 | 9 | 已无高优先草稿 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 58 | 57 | 1 | 57 | #959 Light Circles / 太空、星云或天体视觉效果 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 46 | 43 | 3 | 45 | #974 Noise Holes / Noise Holes 相关的程序视觉效果 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 5 | 5 | 0 | 4 | 已无高优先草稿 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 18 | 16 | 2 | 18 | #874 Curved Surface Reflection / Curved Surface Reflection 相关的程序... |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 91 | 78 | 8 | 86 | #451 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 92 | 88 | 4 | 89 | #758 [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 5 | 5 | 0 | 5 | 已无高优先草稿 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 27 | 25 | 1 | 25 | #946 Sparse grid marching / 以程序几何为核心的三维 shader |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 15 | 14 | 0 | 14 | #220 Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实... |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 40 | 37 | 2 | 34 | #856 Bubble Buckey Balls / 以程序几何为核心的三维 shader |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 20 | 19 | 0 | 15 | #477 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和 preview overlay |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 16 | 15 | 0 | 11 | #422 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 47 | 41 | 2 | 44 | #618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 39 | 37 | 1 | 34 | #277 OCEAN ELEMENTAL / MIT 许可的水元素实体 shader |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 34 | 34 | 0 | 31 | 已无高优先草稿 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 49 | 46 | 1 | 44 | #662 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 39 | 35 | 1 | 38 | #538 LIGHTNING / 雷暴体积云 shader |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 40 | 39 | 0 | 26 | #472 Nebula Explained / 极短的反馈式体积星云 shader |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 11 | 11 | 0 | 7 | 已无高优先草稿 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 60 | 60 | 0 | 39 | 已无高优先草稿 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 28 | 26 | 0 | 20 | #319 pixelScreen / LED 屏幕音频可视化与 bloom 管线 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 18 | 16 | 0 | 17 | #563 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 59 | 57 | 0 | 37 | #187 vt220 coding at night edition / 复古 VT220 夜间编码 shader |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 38 | 33 | 4 | 30 | #851 Ohanami Stipple / 程序化自然地形或植被场景 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 47 | 45 | 0 | 34 | #595 Elephant / 复杂的 procedural SDF 象群场景 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 37 | 36 | 1 | 26 | #725 kbmarcher genuary14 2024 / 以程序几何为核心的三维 shader |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 12 | 12 | 0 | 10 | 已无高优先草稿 |

## 下一批优先补写

这些条目已经有分类、源码摘要和 pass 信息，但要达到“教学案例”质量，还需要补充截图判断、核心函数路径、独特亮点和改写边界。

| 序号 | Shader | 主章节 | 优先级 | 质量 | 补写焦点 | 文档 |
|---:|---|---|---:|---|---|---|
| 477 | Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和 preview overlay | PBR、BRDF、粗糙度与金属度 | 96 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/麦克风_摄像头、技术实现/音视频与输入/纹理采样、技术实现/后处理/抗锯齿 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/MsXfz4-Path_Tracer_MIS_progressive_.md) |
| 595 | Elephant / 复杂的 procedural SDF 象群场景 | 大型场景组织、材质 ID、模块化与镜头 | 96 | 生成记录，待确认深度（reviewed_code_local_preview_issue_restricted_source） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判… | [doc](../../deep-generated/shaders/4dKGWm-Elephant.md) |
| 662 | Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader | 云、雾、烟与体积积分 | 96 | 生成记录，待确认深度（reviewed_code_local_preview_issue_production_sky） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/slSXRW-Production_Sky_Rendering.md) |
| 498 | Ishigami Kouko / 大型程序化漫画角色 shader | 大型场景组织、材质 ID、模块化与镜头 | 95 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/2D SDF 图形 是否真的构成画面主体；结合本地预览能力“视觉可预览”补… | [doc](../../deep-generated/shaders/lcV3Dt-Ishigami_Kouko.md) |
| 532 | STARRY NIGHT / 月光星空体积云 shader | 云、雾、烟与体积积分 | 95 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/3dlfWs-STARRY_NIGHT.md) |
| 618 | One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 95 | 生成记录，待确认深度（reviewed_code_local_preview_issue_cc_by_nc_sa_3） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/Blur_Gaussian_Bokeh 是否真的构成画面主体；结合本地预览能力… | [doc](../../deep-generated/shaders/MsdGD2-One_Sample_Blur.md) |
| 220 | Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实... | 法线、阴影、AO 与基础光照 | 94 | 生成记录，待确认深度（reviewed_code_preview_limited） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/音视频与输入/Cubemap、技术实现/渲染与材质/路径追踪 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/X3XfRM-Radiance_Cascades_3D.md) |
| 277 | OCEAN ELEMENTAL / MIT 许可的水元素实体 shader | 水体与海面 | 94 | 生成记录，待确认深度（reviewed_code_preview_limited） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判… | [doc](../../deep-generated/shaders/NdS3zK-OCEAN_ELEMENTAL.md) |
| 538 | LIGHTNING / 雷暴体积云 shader | 火焰、极光、闪电、等离子与能量线 | 94 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/WscyWB-LIGHTNING.md) |
| 319 | pixelScreen / LED 屏幕音频可视化与 bloom 管线 | 音频、鼠标、键盘与交互控制 | 93 | 生成记录，待确认深度（reviewed_code_preview_limited） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/XdG3Wc-pixelScreen.md) |
| 946 | Sparse grid marching / 以程序几何为核心的三维 shader | 体素、网格遍历与离散空间 | 93 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 bg、bnoise、bump、cc、cells、dBox 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地… | [doc](../../deep-generated/shaders/XlfGDs-Sparse_grid_marching.md) |
| 451 | DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader | SDF 基元、布尔组合与 Raymarching | 92 | 生成记录，待确认深度（reviewed_code_preview_limited） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/渲染与材质/法线_阴影_AO 是否真的构成画面主体；结合本地预览能力“完整可预览… | [doc](../../deep-generated/shaders/DlyyWR-DULL_SKULL_-_Prometheus.md) |
| 484 | tardigrade / 多 pass 的程序化水熊虫模型 | SDF 基元、布尔组合与 Raymarching | 92 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/麦克风_摄像头、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判… | [doc](../../deep-generated/shaders/ldcyW4-tardigrade.md) |
| 420 | Fire!Fire! / 三 buffer 假流体火焰 shader | 火焰、极光、闪电、等离子与能量线 | 92 | 生成记录，待确认深度（reviewed_code_preview_limited） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/鼠标、技术实现/后处理/Bloom_Glow、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/sdGBzt-Fire_Fire_.md) |
| 856 | Bubble Buckey Balls / 以程序几何为核心的三维 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 92 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 animateGlobals、buckeyballsobj、calcAO、calcNormal、calcSoftShadow、cartesianToPolar 的职责；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生… | [doc](../../deep-generated/shaders/lslSRf-Bubble_Buckey_Balls.md) |
| 996 | Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch | 音频、鼠标、键盘与交互控制 | 92 | 生成记录，待确认深度（reviewed_code_musicstream_missing_media） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“媒体缺失”补截图判… | [doc](../../deep-generated/shaders/md2GDD-Inercia_Royaliptic.md) |
| 157 | Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验 | 体素、网格遍历与离散空间 | 91 | 生成记录，待确认深度（reviewed_code_preview_failed） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判… | [doc](../../deep-generated/shaders/dtVSzw-Hybrid_SDF-Voxel_Traversal.md) |
| 331 | Lightsaber Duel / 程序动画光剑对决 shader | 火焰、极光、闪电、等离子与能量线 | 91 | 生成记录，待确认深度（reviewed_code_preview_failed） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/渲染与材质/体积渲染 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/lsVXRh-Lightsaber_Duel.md) |
| 187 | vt220 coding at night edition / 复古 VT220 夜间编码 shader | Shader 内应用、小游戏、GUI 与文字系统 | 91 | 生成记录，待确认深度（reviewed_code_preview_limited） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/2D SDF 图形、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/XdtfzX-vt220_coding_at_night_edition.md) |
| 422 | Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验 | 半透明、次表面散射与有机材质 | 91 | 生成记录，待确认深度（reviewed_code_preview_limited） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/抗锯齿 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/wljSz1-Subsurface_lattice.md) |
| 563 | Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader | 纹理、Cubemap、视频与外部媒体 | 91 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/tsdXDB-Extruded_Video_Image.md) |
| 899 | Pixel Art Aesthetics / Pixel Art Aesthetics 相关的程序视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 91 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 ACESFilm、IntersectCone、IntersectSphere、IntersectUnitCube、IntersectXUnitCylinder、SlotMask_PixelPerfect 的职责；确认 技术实现… | [doc](../../deep-generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md) |
| 860 | Video Glitch / Video Glitch 相关的程序视觉效果 | Bloom、景深、运动模糊、色调映射与风格化后期 | 91 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、mod289、permute、rand、snoise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/视频输入 是否真的构成画… | [doc](../../deep-generated/shaders/XtK3W3-Video_Glitch.md) |
| 370 | Insect / 固定输入纹理驱动的程序化昆虫动画 | SDF 基元、布尔组合与 Raymarching | 90 | 生成记录，待确认深度（reviewed_code_preview_failed_restricted） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/Mss3zM-Insect.md) |
| 189 | Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 90 | 生成记录，待确认深度（reviewed_code_preview_failed） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截… | [doc](../../deep-generated/shaders/DtjSWh-Refractive_Polyhedron.md) |
| 236 | Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须... | SDF 基元、布尔组合与 Raymarching | 90 | 生成记录，待确认深度（reviewed_code_preview_failed） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图… | [doc](../../deep-generated/shaders/3tXXRn-Tentacle_Object.md) |
| 505 | [SH16B]Escape / 高速隧道逃离场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 90 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/4lcGWr-_SH16B_Escape.md) |
| 783 | GCLH [Commented] / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 90 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 calculateAO、helix、lighting、mainImage、map、normal 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/… | [doc](../../deep-generated/shaders/Mt33W2-GCLH_Commented_.md) |
| 874 | Curved Surface Reflection / Curved Surface Reflection 相关的程序... | 相机射线与解析几何求交 | 90 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 FindCurveBounds、GetCtrlPos、GetCurvePos、GetUIValue、GetValue、NearestPercentSegment 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生… | [doc](../../deep-generated/shaders/msjXDR-Curved_Surface_Reflection.md) |
| 504 | Load Custom Textures / 自定义纹理加载示例和地球渲染 demo | 纹理、Cubemap、视频与外部媒体 | 90 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/Bloom_Glow 是否真的构成画面主体；结合本地预览能力“完整可预览”补截… | [doc](../../deep-generated/shaders/lsGGDd-Load_Custom_Textures.md) |
| 851 | Ohanami Stipple / 程序化自然地形或植被场景 | 风格化插画、海报、笔触与非真实感渲染 | 90 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 f、hash、mainImage、noise、rand、samp 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合… | [doc](../../deep-generated/shaders/4tVcWR-Ohanami_Stipple.md) |
| 597 | Ascii Art / 经典 bitmap-to-ASCII shader | Shader 内应用、小游戏、GUI 与文字系统 | 90 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/鼠标、技术实现/音视频与输入/视频输入、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/lssGDj-Ascii_Art.md) |
| 368 | Whack-A-Mole Pistons / CC0 的程序化活塞阵列 | SDF 基元、布尔组合与 Raymarching | 89 | 生成记录，待确认深度（reviewed_code_preview_failed_cc0） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判… | [doc](../../deep-generated/shaders/WtXcWB-Whack-A-Mole_Pistons.md) |
| 472 | Nebula Explained / 极短的反馈式体积星云 shader | 星空、星云、行星与宇宙尺度 | 89 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/色散_RGB Shift 是否真的构成画面主体；结合本地预览能力“完整可预览”… | [doc](../../deep-generated/shaders/DlySDD-Nebula_Explained.md) |
| 887 | Fur Distance Field / 以程序几何为核心的三维 shader | 云、雾、烟与体积积分 | 89 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 cartesianToSpherical、furDensity、furNormal、furShade、gradient、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输… | [doc](../../deep-generated/shaders/XsfSR8-Fur_Distance_Field.md) |
| 909 | Page Curl Effect on Ball / 图像后处理或屏幕滤镜效果 | SDF 基元、布尔组合与 Raymarching | 89 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 antiAlias、backside、calcAO、calcNormal、displacement、distanceToEdge 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cub… | [doc](../../deep-generated/shaders/XtX3R2-Page_Curl_Effect_on_Ball.md) |
| 976 | Oldschool Tube / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 89 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 Voronoi、bumpFunction、bumpFunction2、doBumpMap、hash22、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glo… | [doc](../../deep-generated/shaders/Mly3WV-Oldschool_Tube.md) |
| 981 | Storm in a teacup / 程序化水体或海面效果 | 水体与海面 | 89 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 ao、applyLighting、calcNormal、calcShadow、cloudAo、cloudLighting 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/2D SDF 图形… | [doc](../../deep-generated/shaders/tsVcWt-Storm_in_a_teacup.md) |
| 513 | edge glow / 视频后处理边缘发光 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 89 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/视频输入、技术实现/后处理/Bloom_Glow、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“… | [doc](../../deep-generated/shaders/Mdf3zr-edge_glow.md) |
| 45 | notebook drawings / 视频到手绘笔记本风格的后处理 shader | 风格化插画、海报、笔触与非真实感渲染 | 88 | 生成记录，待确认深度（reviewed_code_render_input_limited） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/麦克风_摄像头、技术实现/音视频与输入/纹理采样、技术实现/音视频与输入/视频输入 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/XtVGD1-notebook_drawings.md) |
| 758 | [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法 | 空间重复、镜像、折叠与分形距离估计 | 88 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 coso、de、fractal、lookat、mainImage、march 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_… | [doc](../../deep-generated/shaders/csjGDD-_In_rcia_2022_Energetic_Flyby.md) |
| 870 | Crypt Roots / Crypt Roots 相关的程序视觉效果 | SDF 基元、布尔组合与 Raymarching | 88 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、getNormal、hash、look、mainImage、map 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构… | [doc](../../deep-generated/shaders/wdXSWn-Crypt_Roots.md) |
| 880 | fractal pulse / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 88 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 calcAO、calcNormal、camera、fractal、length6、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/V… | [doc](../../deep-generated/shaders/MlsfR4-fractal_pulse.md) |
| 881 | Stateless Fight / 图像后处理或屏幕滤镜效果 | 相机射线与解析几何求交 | 88 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 getSphere、hash1、hash3、linesTextureGradBox、mainImage、occlusion 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技… | [doc](../../deep-generated/shaders/tslGz7-Stateless_Fight.md) |
| 914 | yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个以程序几何为核心的三维... | SDF 基元、布尔组合与 Raymarching | 88 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 bk、braid、braid3、braidx、dlian、drawms 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/程序信号/Value_Perlin_Simple… | [doc](../../deep-generated/shaders/X3GGW3-yoke_-_mouse.md) |
| 514 | mpeg artifacts / 视频故障后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 88 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/纹理采样、技术实现/音视频与输入/视频输入、技术实现/后处理/色散_RGB Shift 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。 | [doc](../../deep-generated/shaders/Md2GDw-mpeg_artifacts.md) |
| 784 | Brush Experiment 2 / 以程序几何为核心的三维 shader | 风格化插画、海报、笔触与非真实感渲染 | 88 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 colorAxisAlignedBrushStroke、colorBrushStroke、dtoa、hash、mainImage、ncos 的职责；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raym… | [doc](../../deep-generated/shaders/lt23D3-Brush_Experiment_2.md) |
| 974 | Noise Holes / Noise Holes 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 88 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 getDepth、getNoise、hsv2rgb、mainImage、mod289、permute 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输… | [doc](../../deep-generated/shaders/XdyXz3-Noise_Holes.md) |
| 876 | Bim Boom Bam / Bim Boom Bam 相关的程序视觉效果 | 火焰、极光、闪电、等离子与能量线 | 86 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、gyroid、hash12、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地… | [doc](../../deep-generated/shaders/lcKGRc-Bim_Boom_Bam.md) |
| 897 | Neon Tunnel / 火焰、能量或发光体效果 | SDF 基元、布尔组合与 Raymarching | 86 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 displacement、intersect、mainImage、map、opSmoothUnion、rotationX 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术… | [doc](../../deep-generated/shaders/wl2SRK-Neon_Tunnel.md) |
| 910 | Iterations - inversion 2 / Iterations - inversion 2 相关的程序视觉效果 | 空间重复、镜像、折叠与分形距离估计 | 86 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、shape 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截… | [doc](../../deep-generated/shaders/4t3SzN-Iterations_-_inversion_2.md) |
| 919 | Ray Marching Experiment 43 / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 86 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 calcAO、calcNormal、displ、mainImage、map、march 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/鼠标 是… | [doc](../../deep-generated/shaders/lstXRl-Ray_Marching_Experiment_43.md) |
| 975 | DragonBall / 以程序几何为核心的三维 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 86 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 calcLookAtMatrix、getNormal、mainImage、raymarch、scene 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频… | [doc](../../deep-generated/shaders/Mtd3DB-DragonBall_.md) |
| 725 | kbmarcher genuary14 2024 / 以程序几何为核心的三维 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 85 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、map、norm 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；… | [doc](../../deep-generated/shaders/lcfXD8-kbmarcher_genuary14_2024.md) |
| 984 | cables2 / 以程序几何为核心的三维 shader | SDF 基元、布尔组合与 Raymarching | 85 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 de、mainImage、rotate2D、trace 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否… | [doc](../../deep-generated/shaders/wlKXWc-cables2.md) |
| 990 | [twitch] Ink & Silver / [twitch] Ink & Silver 是一个以程序几何为... | 风格化插画、海报、笔触与非真实感渲染 | 85 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 bettersign、cage、field、field2、mainImage、outershape 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/视频输入、技术实现/程序信号/Val… | [doc](../../deep-generated/shaders/wsB3Rz-_twitch_Ink_Silver.md) |
| 828 | String theory / 分形结构或迭代形体效果 | 空间重复、镜像、折叠与分形距离估计 | 84 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 f、mainImage、mm2 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结… | [doc](../../deep-generated/shaders/XdSSz1-String_theory.md) |
| 861 | Gradient Flow / 程序化水体或海面效果 | Hash、随机、噪声与 fBM | 84 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 Rot、hash、mainImage、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Domain Warping、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；… | [doc](../../deep-generated/shaders/wdyczG-Gradient_Flow.md) |
| 927 | Beautypi / Beautypi 相关的程序视觉效果 | Hash、随机、噪声与 fBM | 84 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、hash、length2、mainImage、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体… | [doc](../../deep-generated/shaders/lsfGRr-Beautypi.md) |
| 947 | Windows 95 / 程序化水体或海面效果 | 风格化插画、海报、笔触与非真实感渲染 | 84 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 frame、logo、mainImage、square、trail、trail_piece 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、… | [doc](../../deep-generated/shaders/XstXR2-Windows_95.md) |
| 959 | Light Circles / 太空、星云或天体视觉效果 | 2D 形状函数、mask 与抗锯齿 | 82 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预… | [doc](../../deep-generated/shaders/MlyGzW-Light_Circles.md) |
