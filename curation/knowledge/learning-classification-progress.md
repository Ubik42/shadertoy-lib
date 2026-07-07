# Shader 学习分类进度

生成时间：2026-07-07T04:43:54.258Z

- 总数：1000
- 人工阅读校正：280
- 已人工读到序号：280
- 自动分类待人工复核：720

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 299 | 34 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 127 | 58 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 151 | 36 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 121 | 65 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 259 | 44 |
| 完整作品：风格、工程组织、性能与改写 | 43 | 43 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 24 | 6 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 32 | 14 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 241 | 12 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 54 | 22 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 63 | 26 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 1 | 1 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 7 | 7 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 6 | 6 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 40 | 15 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 5 | 2 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 7 | 5 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 93 | 8 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 15 | 9 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 12 | 12 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 63 | 16 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 15 | 14 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 16 | 14 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 136 | 1 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 41 | 19 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 44 | 5 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 15 | 4 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 23 | 15 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 11 | 11 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 17 | 17 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 12 | 12 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 3 | 3 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 281 | Liberation of the True Self / 反射式分形结构 raymarch shader | Hash、随机、噪声与 fBM | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/tlGfzd-Liberation_of_the_True_Self.md) |
| 282 | The Inversion Machine / 带程序化声音的空间反演机器 shader | Hash、随机、噪声与 fBM | 5 | capstone | 82 | [doc](../curation/deep-generated/shaders/4dsGD7-The_Inversion_Machine.md) |
| 283 | Noise - value - 3D / MIT 许可的 3D value noise 教程 shader | Hash、随机、噪声与 fBM | 2 | core | 92 | [doc](../curation/deep-generated/shaders/4sfGzS-Noise_-_value_-_3D.md) |
| 284 | [SH17A] Tiny Clouds / 极短体积云 shader | 云、雾、烟与体积积分 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/lsBfDz-_SH17A_Tiny_Clouds.md) |
| 285 | Ray Marching Experiment n°35 / 贴图位移球体 raymarch 实验 | PBR、BRDF、粗糙度与金属度 | 4 | advanced | 80 | [doc](../curation/deep-generated/shaders/4t2SWW-Ray_Marching_Experiment_n_35.md) |
| 286 | Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader | Hash、随机、噪声与 fBM | 1 | core | 91 | [doc](../curation/deep-generated/shaders/MdlXRS-Noise_animation_-_Flow.md) |
| 287 | Apollian with a twist / CC0 的 2D Apollonian 分形发光图 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/Wl3fzM-Apollian_with_a_twist.md) |
| 288 | 3D Fire [340] / 340 字符级 3D 火焰 raymarch | Hash、随机、噪声与 fBM | 3 | core | 89 | [doc](../curation/deep-generated/shaders/3XXSWS-3D_Fire_340_.md) |
| 289 | Star Nursery / 基于 IQ Clouds 的星云育星区 shader | Hash、随机、噪声与 fBM | 4 | advanced | 77 | [doc](../curation/deep-generated/shaders/XsfGzH-Star_Nursery.md) |
| 290 | IcePrimitives / 可调参数的 SDF 冰材质基元展示 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/MscXzn-IcePrimitives.md) |
| 291 | glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh... | 坐标系统、时间驱动与调色 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/XsVcDy-glyphspinner.md) |
| 292 | rosace 3c / 短代码极坐标花结 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 87 | [doc](../curation/deep-generated/shaders/Ms3SzB-rosace_3c.md) |
| 293 | Ray Marching: Part 1 / SDF ray marching 入门教程 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 87 | [doc](../curation/deep-generated/shaders/llt3R4-Ray_Marching_Part_1.md) |
| 294 | strange fluid / 反馈采样式“怪流体” shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/XdcGW2-strange_fluid.md) |
| 295 | synthetic aperture / 合成孔径/相控阵干涉可视化 shader | 音频、鼠标、键盘与交互控制 | 2 | core | 84 | [doc](../curation/deep-generated/shaders/ldlSzX-synthetic_aperture.md) |
| 296 | Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | Hash、随机、噪声与 fBM | 5 | capstone | 77 | [doc](../curation/deep-generated/shaders/WljSWz-Copper_Flesh.md) |
| 297 | Reclaim the streets / live-coded 正交城市 morph shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 80 | [doc](../curation/deep-generated/shaders/fdSGWw-Reclaim_the_streets.md) |
| 298 | Miracle Snowflakes / 带程序化音乐的雪花场景 shader | Hash、随机、噪声与 fBM | 3 | core | 91 | [doc](../curation/deep-generated/shaders/Xsd3zf-Miracle_Snowflakes.md) |
| 299 | Chain Spell / 魔法链环 raymarch 草图 | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/Ms2BRz-Chain_Spell.md) |
| 300 | starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN... | Hash、随机、噪声与 fBM | 3 | core | 89 | [doc](../curation/deep-generated/shaders/4sSSWz-starDust.md) |
| 301 | Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s... | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/tsBSWD-Colored_lines.md) |
| 302 | Palette Dithering Test / C64 调色板抖动实验 | Hash、随机、噪声与 fBM | 3 | core | 88 | [doc](../curation/deep-generated/shaders/MtjGRd-Palette_Dithering_Test.md) |
| 303 | Outrun The Rain / 雨中 synthwave 驾驶场景 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/ltccRl-Outrun_The_Rain.md) |
| 304 | Wave Propagation Effect / 经典二维水波传播示例 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/Xsd3DB-Wave_Propagation_Effect.md) |
| 305 | Input - Sound / Shadertoy 声音输入教学 shader | 音频、鼠标、键盘与交互控制 | 2 | core | 83 | [doc](../curation/deep-generated/shaders/Xds3Rr-Input_-_Sound.md) |
| 306 | Circle pattern / 交错双网格程序图案 | Hash、随机、噪声与 fBM | 2 | core | 83 | [doc](../curation/deep-generated/shaders/lss3Df-Circle_pattern.md) |
| 307 | [SH18] The Eye / 程序化眼部特写 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/MsKBDG-_SH18_The_Eye.md) |
| 308 | Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画 | Hash、随机、噪声与 fBM | 3 | core | 83 | [doc](../curation/deep-generated/shaders/7dGfWW-Giant_Ventifacts_Of_Calientis_V.md) |
| 309 | Transparent Cube Field / 低成本透明立方体体积场 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/ll2SRy-Transparent_Cube_Field.md) |
| 310 | Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | tutorial | 89 | [doc](../curation/deep-generated/shaders/MsdGzl-Basic_Montecarlo.md) |
| 311 | 1D, 2D & 3D Value Noise / value noise 教学 shader | Hash、随机、噪声与 fBM | 2 | core | 92 | [doc](../curation/deep-generated/shaders/4dS3Wd-_1D_2D_3D_Value_Noise.md) |
| 312 | Neptune Racing / 带声音的外星地形竞速飞行 shader | 音频、鼠标、键盘与交互控制 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/XtX3Rr-Neptune_Racing.md) |
| 313 | Image Based PBR Material / Shadertoy 版 image based PBR 材质实验 | Hash、随机、噪声与 fBM | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/ld3SRr-Image_Based_PBR_Material.md) |
| 314 | Ray Tracing - Primitives / ray-primitive intersection 函数库加... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/tl23Rm-Ray_Tracing_-_Primitives.md) |
| 315 | Structured Vol Sampling / 体积云采样算法演示 | Hash、随机、噪声与 fBM | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/Mt3GWs-Structured_Vol_Sampling.md) |
| 316 | Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例 | 云、雾、烟与体积积分 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/XlKSDR-Physically-based_SDF.md) |
| 317 | Cloudy Shapes / 程序化体积云形态实验 | Hash、随机、噪声与 fBM | 3 | core | 92 | [doc](../curation/deep-generated/shaders/WdXGRj-Cloudy_Shapes.md) |
| 318 | Monster / 受限授权的有机分形角色/雕塑 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/4sX3R2-Monster.md) |
| 319 | pixelScreen / LED 屏幕音频可视化与 bloom 管线 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/XdG3Wc-pixelScreen.md) |
| 320 | sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 87 | [doc](../curation/deep-generated/shaders/XfXGz4-sincos_3d.md) |
