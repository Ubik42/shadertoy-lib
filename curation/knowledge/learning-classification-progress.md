# Shader 学习分类进度

生成时间：2026-07-07T04:29:11.635Z

- 总数：1000
- 人工阅读校正：80
- 已人工读到序号：80
- 自动分类待人工复核：920

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 341 | 9 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 95 | 13 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 168 | 11 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 100 | 23 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 284 | 12 |
| 完整作品：风格、工程组织、性能与改写 | 12 | 12 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 32 | 3 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 25 | 1 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 284 | 5 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 0 | 0 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 1 | 1 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 38 | 3 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 54 | 7 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 0 | 0 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 2 | 2 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 1 | 1 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 38 | 5 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 4 | 1 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 6 | 2 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 119 | 2 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 9 | 3 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 3 | 3 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 71 | 6 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 7 | 6 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 10 | 5 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 170 | 1 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 39 | 8 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 53 | 2 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 11 | 0 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 11 | 1 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 4 | 4 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 4 | 4 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 3 | 3 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 1 | 1 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 81 | galaxy3 / 二维程序化旋涡星系 | Hash、随机、噪声与 fBM | 2 | core | 86 | [doc](../curation/deep-generated/shaders/Xsl3zX-galaxy3.md) |
| 82 | Himalayas / 雪山与实时体积云综合场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 89 | [doc](../curation/deep-generated/shaders/MdGfzh-Himalayas.md) |
| 83 | Enscape Cube / 海面体积云与漂浮立方体的综合渲染器 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/4dSBDt-Enscape_Cube.md) |
| 84 | CineShader Lava / 简洁的 CineShader raymarch 模板 | 坐标系统、时间驱动与调色 | 2 | core | 91 | [doc](../curation/deep-generated/shaders/3sySRK-CineShader_Lava.md) |
| 85 | Skyline / 程序化 SDF 城市生成器 | Hash、随机、噪声与 fBM | 3 | core | 92 | [doc](../curation/deep-generated/shaders/XtsSWs-Skyline.md) |
| 86 | Tiny Planet: Earth / 小型地球隐式表面渲染器 | Hash、随机、噪声与 fBM | 5 | capstone | 89 | [doc](../curation/deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) |
| 87 | Volumetric lighting / 体积数据光照实验 | Hash、随机、噪声与 fBM | 5 | capstone | 75 | [doc](../curation/deep-generated/shaders/tdjBR1-Volumetric_lighting.md) |
| 88 | Abstract Corridor / 抽象破碎隧道 raymarch | Hash、随机、噪声与 fBM | 2 | core | 92 | [doc](../curation/deep-generated/shaders/MlXSWX-Abstract_Corridor.md) |
| 89 | Starship [320] / 320/512 字符风格的飞船残骸发光轨迹 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/l3cfW4-Starship_320_.md) |
| 90 | Demo - Volumetric Lines / 音乐同步的体积线 demo | 云、雾、烟与体积积分 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/4slGz4-Demo_-_Volumetric_Lines.md) |
| 91 | [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | tutorial | 88 | [doc](../curation/deep-generated/shaders/4dSfRc-_SH17C_Raymarching_tutorial.md) |
| 92 | furball / raymarched 毛球 | 云、雾、烟与体积积分 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/XsfGWN-furball.md) |
| 93 | Cloudy Terrain / 体积树林和云层的地形飞行场景 | 云、雾、烟与体积积分 | 5 | capstone | 88 | [doc](../curation/deep-generated/shaders/MdlGW7-Cloudy_Terrain.md) |
| 94 | Base warp fBM / domain-warped fBM 基础纹理 | Hash、随机、噪声与 fBM | 2 | core | 94 | [doc](../curation/deep-generated/shaders/tdG3Rd-Base_warp_fBM.md) |
| 95 | Meta CRT / 把复古电脑屏幕、CRT 材质和电影级后处理打包在 Shader... | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | tutorial | 85 | [doc](../curation/deep-generated/shaders/4dlyWX-Meta_CRT.md) |
| 96 | Where the River Goes / 河流地形与水流渲染器 | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/Xl2XRW-Where_the_River_Goes.md) |
| 97 | Fires / 二维程序火焰对照实验 | Hash、随机、噪声与 fBM | 3 | core | 94 | [doc](../curation/deep-generated/shaders/XsXSWS-Fires.md) |
| 98 | Luminescence / 程序深海水母群渲染器 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/4sXBRn-Luminescence.md) |
| 99 | Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 88 | [doc](../curation/deep-generated/shaders/4sK3RD-Rock-Paper-Scissor-4D.md) |
| 100 | Interstellar / 高效的星场穿越效果 | 星空、星云、行星与宇宙尺度 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/Xdl3D2-Interstellar.md) |
| 101 | Tree in the wind / 全程序的风中树场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) |
| 102 | Buoy / 浮标与程序海面的交互渲染器 | Hash、随机、噪声与 fBM | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/XdsGDB-Buoy.md) |
| 103 | Generators / 抽象科幻发生器场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/Xtf3Rn-Generators.md) |
| 104 | Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道 | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../curation/deep-generated/shaders/wtfBDf-Warped_Extruded_Skewed_Grid.md) |
| 105 | Singularity [381] / 极短公式写成的旋转黑洞视觉 | 星空、星云、行星与宇宙尺度 | 2 | core | 91 | [doc](../curation/deep-generated/shaders/3csSWB-Singularity_381_.md) |
| 106 | Digital Brain / Voronoi 科技网络纹理 | Hash、随机、噪声与 fBM | 2 | core | 93 | [doc](../curation/deep-generated/shaders/4sl3Dr-Digital_Brain.md) |
| 107 | Frozen wasteland / 寒冷荒原 raymarch 场景 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/Xls3D2-Frozen_wasteland.md) |
| 108 | Suture Fluid / 二维反馈状态场的假流体系统 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 82 | [doc](../curation/deep-generated/shaders/XddSRX-Suture_Fluid.md) |
| 109 | Glitch transform / 物体驱动的 glitch 变形 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/XtyXzW-Glitch_transform.md) |
| 110 | Triangle Grid Contouring / 三角网格等值线绘制实验 | Hash、随机、噪声与 fBM | 2 | core | 91 | [doc](../curation/deep-generated/shaders/WtfGDX-Triangle_Grid_Contouring.md) |
| 111 | Bubbles / 极简二维气泡动画 | 流体、粒子、反应扩散与元胞自动机 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/4dl3zn-Bubbles.md) |
| 112 | Magnetismic / 扭曲磁场感的体积云 shader | Hash、随机、噪声与 fBM | 5 | capstone | 87 | [doc](../curation/deep-generated/shaders/XlB3zV-Magnetismic.md) |
| 113 | Supernova remnant / 超新星残骸体积云渲染器 | Hash、随机、噪声与 fBM | 4 | advanced | 78 | [doc](../curation/deep-generated/shaders/MdKXzc-Supernova_remnant.md) |
| 114 | Abstract Glassy Field / 发热玻璃 blob 通道 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/4ttGDH-Abstract_Glassy_Field.md) |
| 115 | Greek Temple / 程序希腊神庙场景 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/ldScDh-Greek_Temple.md) |
| 116 | iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/llySRh-iResolution_iMouse_iDate_etc.md) |
| 117 | Warping - procedural 1 / 经典二维域扭曲纹理 | Hash、随机、噪声与 fBM | 3 | core | 94 | [doc](../curation/deep-generated/shaders/4s23zz-Warping_-_procedural_1.md) |
| 118 | Oblivion radar / 纯 2D 科幻雷达界面 | Shader 内应用、小游戏、GUI 与文字系统 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/4s2SRt-Oblivion_radar.md) |
| 119 | English Lane / 无限英式乡间小路场景系统 | 云、雾、烟与体积积分 | 5 | capstone | 87 | [doc](../curation/deep-generated/shaders/fsXXzX-English_Lane.md) |
| 120 | Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/wtVyWK-Neural_Stanford_Bunny_5_kb_.md) |
