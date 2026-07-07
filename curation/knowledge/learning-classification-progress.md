# Shader 学习分类进度

生成时间：2026-07-07T04:38:29.096Z

- 总数：1000
- 人工阅读校正：200
- 已人工读到序号：200
- 自动分类待人工复核：800

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 317 | 24 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 116 | 42 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 154 | 22 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 115 | 51 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 269 | 32 |
| 完整作品：风格、工程组织、性能与改写 | 29 | 29 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 28 | 4 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 29 | 9 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 258 | 9 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 48 | 15 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 62 | 21 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 0 | 0 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 4 | 4 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 2 | 2 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 38 | 10 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 5 | 2 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 8 | 4 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 101 | 4 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 14 | 8 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 9 | 9 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 65 | 11 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 12 | 11 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 15 | 12 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 149 | 1 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 40 | 15 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 48 | 4 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 12 | 1 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 20 | 11 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 7 | 7 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 13 | 13 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 7 | 7 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 2 | 2 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 201 | Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 72 | [doc](../curation/deep-generated/shaders/XlcSDr-Clickable_Starfield.md) |
| 202 | Viscous Fingering / 流体感连续元胞自动机 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 82 | [doc](../curation/deep-generated/shaders/Xst3Dj-Viscous_Fingering.md) |
| 203 | Undulating Urchin / 彩色极坐标管束 shader | 坐标系统、时间驱动与调色 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/332XWd-Undulating_Urchin.md) |
| 204 | Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader | Hash、随机、噪声与 fBM | 2 | core | 90 | [doc](../curation/deep-generated/shaders/llSyDh-Hexagonal_Maze_Flow.md) |
| 205 | Apollonian / 经典 Apollonian/Kleinian 分形 rayma... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/4ds3zn-Apollonian.md) |
| 206 | Noise blur / 沿噪声方向场做积分模糊的 2D shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/4dlGDN-Noise_blur.md) |
| 207 | Corridor Travel / 低采样路径追踪风格的赛博走廊 shader | Hash、随机、噪声与 fBM | 2 | core | 90 | [doc](../curation/deep-generated/shaders/3sXyRN-Corridor_Travel.md) |
| 208 | Tokyo / 雨夜东京街景 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/Xtf3zn-Tokyo.md) |
| 209 | Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/4l2XWK-Bumped_Sinusoidal_Warp.md) |
| 210 | Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader | Hash、随机、噪声与 fBM | 1 | reference | 95 | [doc](../curation/deep-generated/shaders/XlGcRh-Hash_Functions_for_GPU_Rendering.md) |
| 211 | Bokeh disc / 圆盘 bokeh 后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 93 | [doc](../curation/deep-generated/shaders/4d2Xzw-Bokeh_disc.md) |
| 212 | [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader | 云、雾、烟与体积积分 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/XtdGR7-_SH16B_WIP_Warp_Tunnel.md) |
| 213 | Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/XdcGWS-Shader_Rally.md) |
| 214 | Tissue / 把二维纹理堆叠成组织隧道的 shader | Hash、随机、噪声与 fBM | 2 | core | 90 | [doc](../curation/deep-generated/shaders/XdBSzd-Tissue.md) |
| 215 | Multistep Fluid Simulation / 多步二维不可压流体模拟 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/MdSczK-Multistep_Fluid_Simulation.md) |
| 216 | NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 85 | [doc](../curation/deep-generated/shaders/WdK3Dz-NEON_LOVE.md) |
| 217 | Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader | Hash、随机、噪声与 fBM | 4 | advanced | 77 | [doc](../curation/deep-generated/shaders/cljGR3-Power_Chainsaw_Man_.md) |
| 218 | Lens Flare Example / 可复用的程序化镜头光斑 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 88 | [doc](../curation/deep-generated/shaders/4sX3Rs-Lens_Flare_Example.md) |
| 219 | Storm / 基于体积 raymarch 的风暴云 shader | Hash、随机、噪声与 fBM | 4 | advanced | 85 | [doc](../curation/deep-generated/shaders/Xd23zh-Storm.md) |
| 220 | Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/X3XfRM-Radiance_Cascades_3D.md) |
| 221 | Hex marching / 六边形平面层叠出来的霓虹隧道 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 87 | [doc](../curation/deep-generated/shaders/NdKyDw-Hex_marching.md) |
| 222 | Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/4tl3RM-Robin_.md) |
| 223 | Will it blend / 颜色插值方式对比 shader | 音频、鼠标、键盘与交互控制 | 2 | core | 86 | [doc](../curation/deep-generated/shaders/lsdGzN-Will_it_blend.md) |
| 224 | Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader | 音频、鼠标、键盘与交互控制 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/4ldGDB-Displacement_with_Dispersion.md) |
| 225 | Just another cube / 极简但完整的发光圆角立方体 raymarch shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 91 | [doc](../curation/deep-generated/shaders/3XdXRr-Just_another_cube.md) |
| 226 | Texture - Better Filtering / 单次纹理采样的改进滤波演示 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 91 | [doc](../curation/deep-generated/shaders/XsfGDn-Texture_-_Better_Filtering.md) |
| 227 | Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | Shader 内应用、小游戏、GUI 与文字系统 | 2 | tutorial | 94 | [doc](../curation/deep-generated/shaders/lsXcWn-Smiley_Tutorial.md) |
| 228 | Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader | 坐标系统、时间驱动与调色 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/Ns3XWf-Spiraled_Layers.md) |
| 229 | UI Test 5 / 科幻 HUD 组件实验 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/Dsf3WH-UI_Test_5.md) |
| 230 | Abstract Terrain Objects / 抽象科幻地形装置 shader | Hash、随机、噪声与 fBM | 2 | core | 91 | [doc](../curation/deep-generated/shaders/ttXGWH-Abstract_Terrain_Objects.md) |
| 231 | Alien Core / 小而有效的异形核心 raymarch shader | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../curation/deep-generated/shaders/4tcXRr-Alien_Core.md) |
| 232 | Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 87 | [doc](../curation/deep-generated/shaders/MdGBWG-Global_Wind_Circulation.md) |
| 233 | glow shader test 2 / 极坐标噪声驱动的发光环测试 shader | Hash、随机、噪声与 fBM | 2 | core | 91 | [doc](../curation/deep-generated/shaders/4dSfDK-glow_shader_test_2.md) |
| 234 | Pegasus Galaxy / 4k intro 风格的银河生成 shader | Hash、随机、噪声与 fBM | 2 | core | 85 | [doc](../curation/deep-generated/shaders/lty3Rt-Pegasus_Galaxy.md) |
| 235 | Dynamism / “噪声梯度的散度”可视化 shader | Hash、随机、噪声与 fBM | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/MtKSWW-Dynamism.md) |
| 236 | Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须... | 半透明、次表面散射与有机材质 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/3tXXRn-Tentacle_Object.md) |
| 237 | Flux Core / CC0 的科幻能量核心 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/ltlSWf-Flux_Core.md) |
| 238 | Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形... | Hash、随机、噪声与 fBM | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/4dSGW1-Grid_of_Cylinders.md) |
| 239 | prism liquid / 透明棱镜与液滴的 raymarch 小品 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/WtSBzh-prism_liquid.md) |
| 240 | Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器 | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/wXdfzj-Kerr_Newman_Black_Hole.md) |
