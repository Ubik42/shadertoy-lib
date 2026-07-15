# 3.5 规则网格 DDA、体素与单元内求交

[返回教学手册目录](../说明.md)

所属阶段：03 相机射线与直接几何查询

理解边界时间、步进轴、格元 ID、占据查询和体素表面。

## 学习定位

### 要掌握的概念

- 规则网格 DDA、体素与单元内求交
- 理解边界时间、步进轴、格元 ID、占据查询和体素表面。

### 练习目标

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### Traversal 案例分层读法

本章的主线不是“体素外观”，而是射线如何在离散或半离散空间里安全前进：

| 分层 | 代表案例 | 学习重点 |
|---|---|---|
| 规则 voxel DDA | #554 Minecraft、#401 Branchless Voxel Raycasting、#793 Sphere of cubes | 当前格子、下一边界距离、步进方向和命中面法线；这是一切网格遍历的基础。 |
| 规则网格加速实例 | #839 Lanterns、#238 Grid of Cylinders、#553 A lot of spheres | 射线只访问经过的 cell，每个 cell 内再生成局部物体；适合大量重复实例。 |
| 连续 SDF 与离散遍历混合 | #568 Rounded Voxels、#157 Hybrid SDF-Voxel Traversal、#797 Voxel Corridor | 远处用距离场或 cell 跳步，近处用 DDA 或 cell 内 SDF；重点是切换条件和安全步长。 |
| 非正交/非方格 cell | #969 Polar Grid Raymarch Traversal、#999 Snub Polygon Raymarch Traversal、#194 Hexagonal Grid Traversal - 3D | cell 不再是普通方格，需要计算极坐标、六边形或 snub polygon 边界的 crossing distance，防止一步跨过局部单元。 |
| 预计算地形层级 | #236 Voxel Terrain Minmax Traversal | Cube A face 0 存高度/标记，face 1 存 max pyramid；Image.trace 在粗细 LOD 间下降/回升，用层级高度跳过空 cell。 |
| 预计算体数据 | #867 Geometric Cellular Surfaces -> #816 Asteroid Debris -> #837 Voxel Cone Tracing / #737 Isosurface with SSS / #87 Volumetric lighting | 先学 packed scalar field 和 RGB atlas；随后分三路：VCT 把 SDF 场景体素化给 cone GI，SSS 把 density/light penetration 给等值面材质，Volumetric lighting 把同类 page 用于相机前向体积合成。 |

读 #969 和 #999 时尤其要注意：它们不是普通“后处理”或“城市外观”条目，真正的教学价值在于 traversal。#969 用极坐标网格与 SDF raymarch 结合，#999 用 snub 多边形 cell 边界距离 `gCD` 限制步长；两者都说明 `t += distance` 在复杂 cell 空间里不一定足够安全。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #255 Cube Castle / 程序化体素城堡生成器 | 已深读，已有二次复查记录（reviewed_visual_and_code_procedural_voxel_castle_feedback） | 一个程序化体素城堡生成器。它先在 Buffer A/B 里生成建筑、窗户、树木和旗帜语义，再在 Buffer C 中用 voxel DDA、AO、DOF 和时间积累渲染成玩具模型般的城堡场景。 | [doc](../../../01-深读源文档/逐篇分析/DtBGzt-Cube_Castle.md) |
| #71 Minecraft / 完整的程序化 Minecraft 体素渲染器 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_4） | 一个完整的程序化 Minecraft 体素渲染器。它用高度场和 hash 生成地形、树和云，再用整数格 DDA 沿射线逐块遍历，命中后按方块材质、面方向、阴影和邻居 AO 着色。 | [doc](../../../01-深读源文档/逐篇分析/4ds3WS-Minecraft.md) |
| #607 Towers of Life / 把 Conway's Game of Life 历史堆叠成三维... | 已深读，已有二次复查记录（reviewed_visual_and_code_towers_of_life_keyboard_feedback） | Towers of Life 是一个把 Conway's Game of Life 历史堆叠成三维体素塔的 shader。Buffer B 控制 tick/reset，Buffer A 用 bit packing 保存 64x64 棋盘和… | [doc](../../../01-深读源文档/逐篇分析/MsXfRH-Towers_of_Life.md) |
| #59 Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted） | 一个混合 voxel DDA 与 cell 内 SDF 的圆角体素 renderer。它先用整数网格快速找到被占用 voxel，再在当前 cell 中 raymarch 圆角盒距离场，让每个方块拥有圆润边缘、局部法线和更丰富的光照。 | [doc](../../../01-深读源文档/逐篇分析/4djGWR-Rounded_Voxels.md) |
| #620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec... | 已深读，已有二次复查记录（reviewed_visual_and_code_voxel_game_engine） | 一个在 Shadertoy 多 pass 中运行的微型 Minecraft-like 体素引擎。Buffer A 保存玩家输入、物理和选择状态，Buffer B 在二维反馈纹理里生成和维护三维 voxel 世界与光照，Buffer C 生… | [doc](../../../01-深读源文档/逐篇分析/MtcGDH-_SH16C_Voxel_Game.md) |
| #880 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示 | 已深读，已有二次复查记录（reviewed_visual_and_code_triangulated_heightfield） | 一个针对规则高度场三角网格的 ray traversal 技巧演示。它把 grid DDA、对角线划分和滚动更新三角顶点结合起来，实现每步单 height sample 的 ray-triangle 测试。 | [doc](../../../01-深读源文档/逐篇分析/XlcBRX-Triangulated_Heightfield_Trick.md) |
| #776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例 | 已深读，已有二次复查记录（reviewed_visual_and_code_voxel_evolution_engine） | 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例。它把“输入与玩家状态”“近处体素缓存”“远处表面缓存”“体素 raycast 渲染”“游戏 UI”拆成多个 pass，用 RGBA 纹理保存世界和运行状态。它的教学价值不只是某… | [doc](../../../01-深读源文档/逐篇分析/wsByWV-Voxel_game_Evolution.md) |
| #125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr... | 已深读，已有二次复查记录（reviewed_visual_and_code_grid_lanterns_restricted） | 一个使用 2D grid DDA 加速程序化灯笼场景的 raytracing 示例。每个格子隐式生成一盏灯，射线按格子遍历，只测试当前格子的球/杆，再用邻域解析公式近似 AO 和发光贡献。 | [doc](../../../01-深读源文档/逐篇分析/4sB3D1-Lanterns.md) |

### 横向比较顺序

- DDA、体素与离散网格遍历：19 个。先读 #559 Outline #1: Voxel tunnel / live-coding 风格的体素隧道 shader、#85 Branchless Voxel Raycasting / branchless DDA 体素 raycaster、#207 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。
- 交互状态、GUI 与 Shader 应用：2 个。先读 #620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...、#776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例，比较输入纹理语义、FFT/waveform 采样、交互状态保存，以及输入是改颜色、改几何还是改时间结构。
- 反馈纹理与状态生命周期：1 个。先读 #607 Towers of Life / 把 Conway's Game of Life 历史堆叠成三维...，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 高度场求根与单值表面：1 个。先读 #880 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示，比较高度来源、求交方式、法线差分、远近 LOD、雾和水色/地表材质如何共同成立。
- 屏幕空间过滤与后处理：1 个。先读 #580 when voxels wed pixels / 把 SDF、体素 DDA 和图像排线结合的 shader，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #889 Sparse grid marching / 稀疏重复网格 marching 技术示例 | 已深读，建议二次审计（reviewed_visual_and_code_sparse_grid_cell_exit_marching_deep） | Sparse grid marching 是一个稀疏重复网格 marching 技术示例。它把空间划成 cell，绝大多数 cell 为空；空 cell 返回当前射线到 cell 边界的退出距离，少数 cell 才返回球、四面体或盒形物体… | [doc](../../../01-深读源文档/逐篇分析/XlfGDs-Sparse_grid_marching.md) |
| #903 Glow City / 基于 grid DDA 的程序城市夜景 shader | 已深读，建议二次审计（reviewed_visual_and_code_grid_dda_glow_city_fog_windows_deep） | 一个基于 grid DDA 的程序城市夜景 shader。它让射线在 xy 街区网格中逐格前进，每个格子用 hash/noise 生成随机高度和多层盒体，命中后用世界坐标量化生成窗格；街道 glow、指数雾和随机楼顶 beacon 共同塑… | [doc](../../../01-深读源文档/逐篇分析/XlsyWB-Glow_City.md) |

本章学习目标：理解边界时间、步进轴、格元 ID、占据查询和体素表面。

## 本章技术分布

- Shader 数量：25
- 难度范围：2-5
- 角色结构：核心 12，参考 4，进阶 4，封顶 2，教程 2，案例 1
- 预览能力：完整可预览 22，视觉可预览 3
- 整理质量：初次深读 25，二次复查 23，二次审计候选 22

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Buffer 管线、反馈初始化与状态生命周期 | 3 |
| 扭曲、弯曲、位移与非严格距离场 | 2 |
| 球、平面、盒与解析最近命中 | 2 |
| 状态纹理布局、寻址与紧凑数据结构 | 2 |
| Shader GUI、编辑器与可视化工具 | 2 |
| Shaping、阈值、Mask 与图层混合 | 2 |
| 波面、海洋、水滴与水面光学 | 1 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 1 |
| 程序地形、LOD 与大尺度景观 | 1 |
| 反应扩散、元胞自动机与邻域迭代 | 1 |
| 高度场步进、割线与单值表面求根 | 1 |
| 景深、CoC、Bokeh 与镜头采样 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### DDA、体素与离散网格遍历（19）

合并读法：这一组重点看射线如何跨 cell 前进：cell id、下一边界距离、步进方向和局部命中信息，比最终方块外观更重要。 共享技术主要是 扭曲、弯曲、位移与非严格距离场、球、平面、盒与解析最近命中、Shaping、阈值、Mask 与图层混合。 本章目标仍然是：理解边界时间、步进轴、格元 ID、占据查询和体素表面。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #559 Outline #1: Voxel tunnel / live-coding 风格的体素隧道 shader | 2 | 案例 | 3D DDA 适合 voxel、Minecraft 风格空间、栅格迷宫和体素隧道。；mask = step(side, side.yzx) * step(side, side.z… |
| #85 Branchless Voxel Raycasting / branchless DDA 体素 raycaster | 3 | 核心 | DDA 的状态核心是当前格子、每轴步长、每轴到边界距离和步进方向。；用向量 mask 代替 if，可以让三轴选择更适合 SIMD/GPU 执行。；灰模体素场适合单独验证 trav… |
| #207 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin... | 3 | 教程 | 对规则体素世界，DDA 穿越比逐步 raymarch 更直接，步数和穿过的 cell 数相关。；先用包围球求出 t/max_t，可以把网格遍历限制在物体附近。；用命中面轴直接编码… |
| #889 Sparse grid marching / 稀疏重复网格 marching 技术示例 | 3 | 教程 | 稀疏 SDF 场景应尽量跳过空空间，而不是只靠普通 sphere tracing。；cell id hash 可以生成可重复的随机物体分布。；cell exit distance… |
| #53 Voxel Edges / 体素边缘检测 shader | 3 | 核心 | 体素边线最好在三维相交信息里判断，而不是只做屏幕空间 edge detect。；DDA traversal 适合方块世界，比 SDF 更贴合 voxel 数据。；发光边线能把低几… |
| #137 Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster | 3 | 核心 | 早期 raycaster 可用 2D 网格 DDA + 局部 uv 材质函数实现。；低分辨率纹理可以完全由 onRect/onLine/onCircle 等屏幕图形函数生成。；s… |

### 交互状态、GUI 与 Shader 应用（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期、Shader GUI、编辑器与可视化工具。 本章目标仍然是：理解边界时间、步进轴、格元 ID、占据查询和体素表面。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec... | 5 | 封顶 | 三维体素世界可以映射到二维反馈 texture，关键是稳定的 chunk swizzle 和 voxel-to-texcoord 编码。；交互 shader 中，玩家状态、世界状… |
| #776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例 | 5 | 封顶 | 用 Common 集中定义状态 texel、编码/解码和坐标映射，可以让多 pass 共享同一套数据协议。；把玩家输入、世界缓存、表面缓存、渲染和 UI 分层，是复杂 shade… |

## 案例详解

### #255 Cube Castle / 程序化体素城堡生成器

- 原站：https://www.shadertoy.com/view/DtBGzt
- 深读：[doc](../../../01-深读源文档/逐篇分析/DtBGzt-Cube_Castle.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_procedural_voxel_castle_feedback）
- 技术标签：景深、CoC、Bokeh 与镜头采样、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 7；预览 完整可预览

**为什么读它**

一个程序化体素城堡生成器。它先在 Buffer A/B 里生成建筑、窗户、树木和旗帜语义，再在 Buffer C 中用 voxel DDA、AO、DOF 和时间积累渲染成玩具模型般的城堡场景。

**做法拆解**

### 当前代码阅读 这个 shader 是典型多 Buffer 流水线：Common 放全局尺寸和 hash；Buffer A 生成并缓存城堡平面高度与交互状态；Buffer B 从高度图派生窗户、屋顶、树和旗帜信息；Buffer C 负责体素 DDA、AO、DOF、抗锯齿和历史帧积累；Image pass 只做最终 gamma/亮度输出。 Buffer A 的 run(pos) 会用随机矩形块叠加城堡楼层高度，并在少量像素中记录帧计数、鼠标状态和旗帜位置。点击或分辨率变化会触发新城堡生成。Buffer B 的 buildWindow 和 run 把高度字段转成建筑语义，决定哪里是窗、蓝色屋顶、树冠、旗杆和旗面。 Buffer C 的 scene 从 Buffer B 采样体素属性，castRay 用 DDA 在网格中前进，最多 600 次主光线步进，阴影用较短步数。voxelColor 根据体素类型给出城堡、屋顶、树、旗帜、地面和雪色；pass 叠加 AA jitter、DOF 镜头采样、AO 半球采样和上一帧颜色，形成较干净的成片。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Common | common | common.glsl | - | - | | Image | image | image.glsl | 0:buffer Buffer C | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer Buffer A self-fe…

**独特亮点**

把场景生成数据写进低分辨率 Buffer，再由渲染 pass 采样，可避免每条光线重复生成复杂布局。；体素场景可以把高度、窗户、屋顶、树、旗帜压进 vec4 通道，后续渲染按语义着色。；DDA 适合格子建筑和体素物体，比普通 SDF march 更容易得到锐利直角边。；用历史帧计数控制 mix(oldColor, color, 1.0/frame)，能把 AO/DOF 的随机采样逐步收敛。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...、#776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#53 Voxel Edges / 体素边缘检测 shader

**边界与注意**

- 动态交互或重新生成城堡时需要重置积累，否则会出现历史帧残影。
- 建筑语义强绑定到固定 blockSize、blockHeight 和 Buffer 编码，扩展到其它建筑类型要先抽象数据布局。
- 源码中未看到明确授权，公开复用前需要回查页面和作者信息。

### #71 Minecraft / 完整的程序化 Minecraft 体素渲染器

- 原站：https://www.shadertoy.com/view/4ds3WS
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ds3WS-Minecraft.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_4）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个完整的程序化 Minecraft 体素渲染器。它用高度场和 hash 生成地形、树和云，再用整数格 DDA 沿射线逐块遍历，命中后按方块材质、面方向、阴影和邻居 AO 着色。

**做法拆解**

### 当前代码阅读 单 Image pass，思路是把 Minecraft 世界压缩成一个程序化 voxel DDA renderer。mapTerrain 用纹理噪声和 2D noise 生成高度场，并用 SEALEVEL 限制最低高度。map(c) 在整数格坐标上判断是否有方块：低于地形高度的是地面，哈希选出的格点长出树干和树冠，高空按 sin/noise 条件生成云。代码里还保留房子相关分支，但默认未开启。 castRay 是核心体素遍历。它从相机位置所在格开始，计算射线到三个方向格子边界的距离，每步进入最近的相邻格，最多走 MAXSTEPS=180。当 map 判断当前格有实体时，返回命中距离、方块坐标和命中的面方向。阴影/可见性用短版 castVRay 做，步数更少。 材质由 mapMaterial 和 getMaterialColor 决定。草、泥土、石头、木头、树叶、水、云都有不同的贴图坐标和颜色分支；面朝向也会改变采样方式。命中后根据法线构建面内 uv，再算漫反射、太阳阴影、背光、天空光和环境遮蔽。edges/corners 查询邻居占用，给方块边缘和角落增加 AO。 相机沿 path(t) 在地形上方飞行，路径会根据地形高度抬升，避免穿地。最后叠加雾、gamma 和 vignette，让硬边体素场景更接近完整游戏画面。 ### 教学拆解建议 - 标签建议：voxel DDA、Minecraft terrain、integer occupancy、block material、neighbor AO、procedural trees。 - 手册中建议和连续 SDF raymarch 并列，说明命中…

**独特亮点**

体素世界可直接在整数格函数 map(c) 中生成，不必存完整地图。；DDA 遍历天然给出命中面法线，适合方块材质按面采样。；邻居占用查询可以做出低成本方块 AO，明显提升体积感。；相机路径跟随高度场，是程序化地形 flythrough 的常用安全做法。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#77 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#53 Voxel Edges / 体素边缘检测 shader、#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#263 Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验

**边界与注意**

- 世界内容是函数生成，缺少编辑、破坏、加载区块等游戏系统。
- 阴影步数短，主要是视觉提示，不是全局光照。
- 纹理依赖噪声输入，本地渲染要保证输入通道完整。

### #607 Towers of Life / 把 Conway's Game of Life 历史堆叠成三维...

- 原站：https://www.shadertoy.com/view/MsXfRH
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsXfRH-Towers_of_Life.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_towers_of_life_keyboard_feedback）
- 技术标签：反应扩散、元胞自动机与邻域迭代
- Pass/Input：pass buffer 2，image 1；input buffer 5，keyboard 2；预览 视觉可预览

**为什么读它**

Towers of Life 是一个把 Conway's Game of Life 历史堆叠成三维体素塔的 shader。Buffer B 控制 tick/reset，Buffer A 用 bit packing 保存 64x64 棋盘和多代历史，Image pass 通过 DDA 遍历体素体并提供鼠标/二维视图切换。适合作为“元胞自动机可视化”“feedback buffer”“voxel 时间体”的学习样本。

**做法拆解**

### 当前代码阅读 结构是 Buffer A、Buffer B 和 Image。Buffer A 保存 Life board 以及过去多代状态，Buffer B 管理 tick/time/reset，Image 用体素遍历渲染堆叠历史。 Buffer A 的棋盘大小为 64x64，历史高度约 96 层。它把每个 cell 的多代状态压缩进 RGBA 的 24-bit bit stacks：当 Buffer B 的 tick 标记为 1 时，check() 统计八邻居，按标准 Life 规则计算新状态，然后把旧位向高位移动，把新 alive bit 插到最低位。iFrame==0 或键盘 ENTER 触发时，会用 iDate 参与随机种子重新初始化。 Buffer B 是节拍器。它读取自身上一帧状态和键盘输入，控制约 20 ticks/s 的更新节奏，并把 reset/tick 状态写给 Buffer A。这样模拟更新和渲染帧率解耦，避免每个渲染帧都推进 Life。 Image pass 负责三维显示。它把 64x64 的 Life 平面和历史 z 层看成体素体，用 DDA/grid traversal 沿射线查找 occupied voxel。check(pos) 从 Buffer A 对应通道和 bit 位取出某个历史层是否存活。相机随时间旋转，也支持鼠标控制；当鼠标拖到顶部时，会平滑切换到二维俯视/规则显示。最终颜色以洋红体素、天空渐变和地面组成。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image …

**独特亮点**

把模拟 tick 放进单独 Buffer B，可以让状态更新不受显示帧率直接影响。；用 RGBA bit packing 保存多代历史，能在有限 buffer 中构建三维时间体。；二维元胞自动机可以沿时间轴堆叠，转化成可 ray traversal 的 voxel 场景。；DDA 遍历比对每个体素暴力采样更适合网格体渲染。；键盘 reset 和鼠标相机让教学演示更容易观察规则变化。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...、#776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例、#173 Inside the Matrix / 真正 3D 的 Matrix 数字雨 shader、#255 Cube Castle / 程序化体素城堡生成器

**边界与注意**

- 依赖自反馈 buffer 和键盘输入；如果本地查看器没有正确保留历史或键盘贴图，模拟会失真。
- Bit packing 可读性较差，扩展到更多状态或更多历史层需要重新设计编码。
- 视觉美术相对简洁，重点是数据结构和可视化，不是复杂光照材质。

### #59 Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素...

- 原站：https://www.shadertoy.com/view/4djGWR
- 深读：[doc](../../../01-深读源文档/逐篇分析/4djGWR-Rounded_Voxels.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个混合 voxel DDA 与 cell 内 SDF 的圆角体素 renderer。它先用整数网格快速找到被占用 voxel，再在当前 cell 中 raymarch 圆角盒距离场，让每个方块拥有圆润边缘、局部法线和更丰富的光照。

**做法拆解**

### 当前代码阅读 单 Image pass，源码说明思路是“regular voxel renderer + cell 内距离场”。map(c) 先在整数体素坐标上决定该 cell 是否存在：高度来自 iChannel0 纹理，沿相机 path 附近压低形成通道，还会从 iChannel2 采样额外高度扰动。返回值 h - p.y 大于 0 表示该 voxel 被占用。 castRay 是整数网格 DDA。它沿射线进入一个个 voxel cell，一旦 map(pos)>0，先求 ray 与当前 cube 的精确入口距离，再在 cell 局部坐标里调用 map2 做几步内部 SDF march。map2 是圆角盒距离场，圆角半径由 hash31(pos) 控制，所以每个 voxel 的圆润程度不同。命中后返回距离、voxel 坐标和进入面。 阴影 castShadowRay 也分两段：前几步对占用 cell 做内部圆角 SDF 细查，后面用粗 voxel 占用快速判断遮挡。render 对命中点取局部法线，用 LIG_SAMPLES 个半球采样估计来自周围发光 voxel 的间接光和 specular response。发光颜色由 getVoxelColor(vos) 的 hash、sin 闪烁和高度决定。 材质混合了 voxel 自发光、纹理采样、triplanar texture、AO/visibility、specular 和雾。主函数用多次 VIS_SAMPLES 做 Monte Carlo 抖动抗锯齿/运动采样，相机沿 path(time) 在体素空间飞行，并有 VR 入口。 ### 教学拆解建议 -…

**独特亮点**

体素 DDA 负责宏观加速，cell 内 SDF 负责微观形状，这是硬 voxel 到软 voxel 的有效桥接。；阴影可先细查少量近处 voxel，再用粗占用判断远处遮挡。；周围发光 voxel 的半球采样能低成本模拟局部 GI。；每个 cell 用 hash 控制圆角半径和材质，可让规则网格不显得重复。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#77 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#413 A lot of spheres / 用规则网格加速的动态球体光线追踪 shader、#497 Volumetric Stanford Bunny / 把 32 立方 Stanford Bunny 体素硬编码进 s...

**边界与注意**

- 源码包含严格限制声明，本条仅作为个人理解资料，不作为训练候选。
- 多重 Monte Carlo 与光照采样成本高，低质量模式才适合实时预览。
- 依赖多个纹理通道，输入不完整会改变地形和材质。

### #620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...

- 原站：https://www.shadertoy.com/view/MtcGDH
- 深读：[doc](../../../01-深读源文档/逐篇分析/MtcGDH-_SH16C_Voxel_Game.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voxel_game_engine）
- 技术标签：Shader GUI、编辑器与可视化工具、状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，image 1；input buffer 14，keyboard 2，musicstream 1，texture 1；预览 视觉可预览

**为什么读它**

一个在 Shadertoy 多 pass 中运行的微型 Minecraft-like 体素引擎。Buffer A 保存玩家输入、物理和选择状态，Buffer B 在二维反馈纹理里生成和维护三维 voxel 世界与光照，Buffer C 生成方块纹理图集，Buffer D 用 DDA raycasting 渲染方块世界，Image pass 叠加物品栏 GUI。适合学习 GPU 体素存储、反馈 buffer 游戏状态、DDA 光线步进和 shader 交互原型。

**做法拆解**

### 当前代码阅读 这是 Image + Buffer A + Buffer B + Buffer C + Buffer D 的完整微型 voxel game engine。它没有传统模型资源；世界、方块、纹理、光照、玩家状态和 GUI 都在 GLSL 中维护。外部输入主要是键盘通道、一个 texture、反馈 buffer 和 musicstream。 Buffer A 是玩家与游戏状态层。源码用 var(name, x, y) 风格的固定像素变量保存 _pos、_angle、_mouse、_vel、_pick、_pickTimer、_renderScale、_selectedInventory、_flightMode、_sprintMode、_time 等状态。键盘输入覆盖 WASD、跳跃、飞行、疾跑、物品栏选择、破坏/放置和渲染缩放。这个 pass 还处理玩家速度、重力、碰撞、视角、方块拾取、放置/破坏计时和世界加载范围。 Buffer B 是体素世界存储和更新层。它把三维 chunk / voxel 坐标 swizzle 到二维 texture storage 中：世界坐标先转为 chunk 坐标和 chunk 内坐标，再通过 voxToTexCoord 映射到 RGBA buffer 的像素。每个 voxel 被编码为 id、sunlight、torchlight、hue 等信息。overworld 使用 simplex noise 生成地形高度和方块类型；如果 chunk 超出加载范围或第一帧初始化，就生成新的地形块。玩家在 Buffer A 中产生的 _pick 修改也会在这里应用：破坏方块、放置当…

**独特亮点**

三维体素世界可以映射到二维反馈 texture，关键是稳定的 chunk swizzle 和 voxel-to-texcoord 编码。；交互 shader 中，玩家状态、世界状态、材质生成、主渲染和 GUI 应分 pass 处理。；体素 DDA 比 SDF raymarch 更适合方块世界，因为它天然沿网格推进并返回命中面。；光照传播可以在反馈 buffer 中逐帧迭代，先做局部近似，再逐步改善稳定性。；程序纹理图集能让方块世界有材质差异，同时避免依赖外部贴图集。；本地 viewer 调试复杂多 pass 游戏时，应保存中间 buffer，而不只看最终 Image。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例、#255 Cube Castle / 程序化体素城堡生成器、#53 Voxel Edges / 体素边缘检测 shader、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器

**边界与注意**

- 本地预览目前只看到 GUI，缺少完整世界画面；后续需要足够多帧 warm-up、键盘/鼠标输入仿真和 buffer 尺寸校验。
- 体素世界受 Shadertoy buffer 大小限制，是局部加载和半持久化世界，不是无限开放世界引擎。
- 光照传播是 shader 环境下的近似迭代，适合展示概念，但与完整游戏引擎的 chunk 光照、存盘和多线程更新差距很大。

### #880 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示

- 原站：https://www.shadertoy.com/view/XlcBRX
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlcBRX-Triangulated_Heightfield_Trick.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：4 / 进阶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_triangulated_heightfield）
- 技术标签：高度场步进、割线与单值表面求根、程序地形、LOD 与大尺度景观、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个针对规则高度场三角网格的 ray traversal 技巧演示。它把 grid DDA、对角线划分和滚动更新三角顶点结合起来，实现每步单 height sample 的 ray-triangle 测试。

**做法拆解**

### Pass 与数据流 单 Image pass。height() 用 value noise + fbm 生成高度场。核心函数是 tr2(o, r)：它先把射线推进到高度场上界 maxh，再在 xz 平面的 uniform grid 中做 DDA 遍历。 每个 grid cell 被对角线分成两个三角形。算法维护三个三角顶点 ta/tb/tc，每走到新 cell 或跨过 cell 对角线，只更新新进入的那个顶点高度。这样每步只需要一次 height()，而不是为当前三角形重新采三次高度。命中测试用 hn = cross(ta-tb, tc-tb) 得到三角面法线，hh = dot(ta-o,hn)/dot(r,hn) 是 ray-plane 交点；如果交点落在本 step 的 t0..t1 区间内，就认为命中当前三角。 主函数还用同一个 tr2() 发射 shadow ray。命中后用 checkerboard 区分三角边、按高度调色，再加 directional light 和 fog。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 数据流很短：height() 生成规则网格顶点高度，tr2() 沿 xz grid 遍历三角形并返回命中点，nn 保存命中三角法线；mainImage() 用同一个 tr2() 先追主射线，再沿光线追一次阴影。它的重点不在材质，而在“无需 mesh buffer，也能把规则高度场当三角…

**独特亮点**

高度场 ray tracing 可以沿 xz grid 遍历，不必做 SDF sphere tracing。；将每个方格拆成两个三角面后，可把 ray-vs-triangle 简化为 ray-vs-plane + 当前 step 区间判断。；保留上一步三角顶点，只更新一个新顶点，是减少 height sampling 的关键。；主射线和阴影射线可共用同一个 traversal 函数，算法结构清晰。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#77 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#263 Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验

**边界与注意**

- 仅适用于规则网格高度场，不处理悬垂、洞穴或多层地形。
- tr2() 最多 450 步，远距离或低角度视线仍可能成本较高。
- 法线来自命中三角面，刻意保留 low-poly 外观，不适合光滑地形材质。

### #776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例

- 原站：https://www.shadertoy.com/view/wsByWV
- 深读：[doc](../../../01-深读源文档/逐篇分析/wsByWV-Voxel_game_Evolution.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voxel_evolution_engine）
- 技术标签：Shader GUI、编辑器与可视化工具、状态纹理布局、寻址与紧凑数据结构、小游戏、规则系统与状态机、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 17，keyboard 1；预览 视觉可预览

**为什么读它**

这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例。它把“输入与玩家状态”“近处体素缓存”“远处表面缓存”“体素 raycast 渲染”“游戏 UI”拆成多个 pass，用 RGBA 纹理保存世界和运行状态。它的教学价值不只是某个漂亮效果，而是展示复杂实时系统如何在 fragment shader 的限制下组织数据、拆分阶段、持久化状态并保持可交互。

**做法拆解**

### 当前代码阅读 这是一个工程型 shader，源码明确说明它基于 [SH16C] Voxel Game 继续扩展。它的结构接近一个小型体素引擎： - Common：定义全局开关、体素编码、chunk 坐标映射、世界生成、材质、结构生成、工具函数和共享状态 texel。 - Buffer A：玩家和交互状态层，处理键盘、鼠标、视角、飞行、奔跑、地图、背包、方块选择、破坏、放置、形状切换和旋转。 - Buffer B：近区 voxel cache，维护玩家附近方块、光照扩散、树叶/树干状态、水流、火把、地面连接和玩家修改后的方块。 - Buffer C：surface / height cache，用更大范围缓存表面块和高度，让远景、地图和查找表不必每次全量生成。 - Buffer D：主渲染器，用体素遍历和 subvoxel intersection 处理方块、草、水、树、阴影、AO、雾、天空和选中高亮。 - Image：最终合成与 UI，包括背包、地图、调试信息、选择框和屏幕覆盖元素。 Common 里最重要的是 voxel 编码。struct voxel 包含 id、修改状态、光照、生命值、形状、旋转、ground / surface 标记等字段，再通过 RGBA 通道打包到纹理。这样每个体素既可以表示材质，也可以携带“是否被玩家修改”“是否有水量”“是否是树叶传播结果”“是否被选中”等运行状态。 Buffer A 相当于游戏主控。它读取 WASD、空格、Shift、Q/E、R、F/G、M、I、F7/F8 等键位，把玩家位置、视角、背包选项、地图模式、火把、水流开关和鼠标选中结果写回状态纹理。它还会从 Bu…

**独特亮点**

用 Common 集中定义状态 texel、编码/解码和坐标映射，可以让多 pass 共享同一套数据协议。；把玩家输入、世界缓存、表面缓存、渲染和 UI 分层，是复杂 shader 游戏的基本架构。；RGBA 编码不只存颜色，也可以存 id、光照、形状、水量、生命周期和修改标记。；近区完整缓存 + 远区表面缓存，是体素世界在有限 buffer 下兼顾交互和视野的实用方式。；水、草、树、火把和阴影都可以建立在同一套 voxel 状态上，而不是各自独立生成。；通过固定键鼠回放和 warm-up 帧数来测试这类 shader，比单帧截图更可靠。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...、#255 Cube Castle / 程序化体素城堡生成器、#53 Voxel Edges / 体素边缘检测 shader、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器

**边界与注意**

- 本地预览黑屏，说明自动 renderer 对多 buffer 游戏工程支持还不够，需要专门的初始化、键鼠注入和缓存观测工具。
- 源码规模很大，适合作为系统案例；如果学习者只想学单个水面或草地效果，应先拆子模块。
- 它有明确的继承来源，应与原 [SH16C] Voxel Game 对比阅读，区分基础结构和后续扩展。

### #125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...

- 原站：https://www.shadertoy.com/view/4sB3D1
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sB3D1-Lanterns.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_grid_lanterns_restricted）
- 技术标签：球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个使用 2D grid DDA 加速程序化灯笼场景的 raytracing 示例。每个格子隐式生成一盏灯，射线按格子遍历，只测试当前格子的球/杆，再用邻域解析公式近似 AO 和发光贡献。

**做法拆解**

### 当前代码阅读 单 Image pass。makeSphere(pos) 用 grid cell 坐标 hash 出每个灯笼的位置、高度、半径和轻微动画；同一个 cell 还通过 makeColor() 和 makeEmission() 生成材质颜色和间歇发光强度。 castRay(ro, rd) 是性能核心：它在 xz 平面上做 2D DDA grid traversal，最多走 24 个 cell。每个 cell 只测试一个 procedural sphere 和一个竖直 cylinder/stem。命中后返回 vec4(distance, hitType, cellX, cellZ)，hitType 区分球、杆和地面。 着色阶段先计算命中物体的法线和材质，再混合两类遮蔽：一类是根据高度/法线的 procedural occlusion，另一类是 occSphere() 对邻近 cell 球体的解析 ambient occlusion。直接光照不是 shadow ray，而是 emmSphere() 对周围 8 邻域和本 cell 的发光球进行解析贡献累积。主函数还根据 HW_PERFORMANCE 在 2 和 8 个 VIS samples 间切换，并加入 DOF/镜头路径。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | ### 教学拆解建议 - 在知识库 rights 标记中突出“强限制，仅教育引用”。 - 与 grid …

**独特亮点**

无限/大规模重复对象场景可以用 grid traversal，只生成当前访问 cell 的几何。；将 cell id 作为随机种子，可让物体位置、大小、颜色和发光保持稳定。；周围格子的球体可用解析 AO/lighting 近似，避免发射大量 shadow rays。；HW_PERFORMANCE 控制采样数，适合给复杂 shader 做质量/性能分级。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#207 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...、#889 Sparse grid marching / 稀疏重复网格 marching 技术示例、#733 Descent 3D / 基于 grid marching 的程序化霓虹城市俯冲 shader、#53 Voxel Edges / 体素边缘检测 shader

**边界与注意**

- 版权限制非常强，只应作为学习和引用 URL 使用；不要复制、改作、训练或直接集成。
- 光照是 shadowless 的解析近似，真实遮挡和全局光照都被省略。
- 每个 cell 只有一盏灯，结构规则性较强，变化主要来自 hash。

### #207 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...

- 原站：https://www.shadertoy.com/view/7ds3zB
- 深读：[doc](../../../01-深读源文档/逐篇分析/7ds3zB-Sphere_of_cubes.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_grid_traversal）
- 技术标签：球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Sphere of cubes 是一个用网格穿越算法渲染“球形体素块阵”的小型 ray tracing 样本。它先用解析球体裁剪射线范围，再在规则立方体网格中逐格前进，找到第一个中心落入球体内部的立方体并按命中面轴上色。适合学习 DDA/grid traversal、体素占用判断和无需 SDF 的程序几何求交。

**做法拆解**

### 当前代码阅读 代码结构为单 Image pass，无外部输入，复杂度 medium。它不是 SDF sphere tracing，而是“包围球求交 + 规则网格 DDA 穿越 + 体素占用判断”的显式 ray tracing。 主要技术归类为：analytic ray tracing、voxel/grid traversal、sphere clipping、procedural geometry、face-axis coloring、cheap contact/edge darkening。 - GLSL 行数：182 - GLSL 字节数：5464 - 主要函数名：camera, launch, intersect_sphere, step_forward, mysmoothstep, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 核心链路： - camera / launch 建立一个传统 pinhole camera，视点固定在球体斜上方，朝向原点。 - intersect_sphere 先…

**独特亮点**

对规则体素世界，DDA 穿越比逐步 raymarch 更直接，步数和穿过的 cell 数相关。；先用包围球求出 t/max_t，可以把网格遍历限制在物体附近。；用命中面轴直接编码颜色，适合做几何调试和教学可视化。；体素邻居查询可以作为廉价 AO/接缝暗化，不必引入完整光照模型。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#53 Voxel Edges / 体素边缘检测 shader、#889 Sparse grid marching / 稀疏重复网格 marching 技术示例、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器

**边界与注意**

- 这是解析几何教学，不是物理材质或真实体素渲染器。
- 循环最多 50 步，体素过细或视角改变后可能漏穿复杂路径。
- 只有包围球内的二值占用，没有法线连续性、软阴影或真实光照。

### #529 Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景

- 原站：https://www.shadertoy.com/view/MlfGR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlfGR4-Voxel_Pac-Man.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voxel_pacman）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景。代码用 SDF 拼出 Pac-Man、gum、地面和 ghost，再用特殊追踪器在靠近表面时切入 voxel cell 检查，得到像素游戏角色变成三维方块体的效果。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。distScene(p, out P) 构造场景距离和材质色相：Pac-Man 主体用球壳、眼睛和嘴部平面组合；gum 用沿 z 方向重复的球；ground 用余弦波地面；ghost 用球壳、眼睛和底部波浪裁切。返回的 vec2(d, hue) 同时表示距离和颜色类别。 dist(inout p, ray, voxelized, rayLengthMax) 是核心追踪器。它既能按普通 SDF sphere tracing 前进，也能在进入体素模式时检查当前 voxel、计算到下一个 voxel 边界的距离，并在 cell 内用 distVoxel(fract(p+.5)-.5) 渲染圆角小方块。这样同一套场景可以在 smooth 和 voxel 两种视觉之间切换。 mainImage 根据时间生成 modeVoxel、mode3D 和 modeSwitch，形成二维/三维、平滑/体素之间的过渡；鼠标可在 3D 模式下调整 yaw/pitch。命中后用 normal、diffuse/specular、阴影追踪和距离 fade 着色，并用 glowCounter 根据 march 次数叠加橙色 glow。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 本地动态预览，记录模式切换时间点和鼠标旋转行为。 - 抽出 smooth SDF -> vo…

**独特亮点**

distScene 返回距离 + hue，可以把材质类别压进一个 vec2，适合短代码场景。；在 SDF 距离小于半个体素对角线时再进入 voxel 检查，能减少全程 DDA 的成本。；时间驱动的 modeVoxel 和 mode3D 可让同一 shader 演示多种渲染模式。；glowCounter 用 march 调用次数估算 glow，简单但能增强体素能量感。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#53 Voxel Edges / 体素边缘检测 shader、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#889 Sparse grid marching / 稀疏重复网格 marching 技术示例

**边界与注意**

- 场景是 fan art 方向，公开复用需要额外注意角色/IP 风险。
- 体素模式和 smooth 模式共用很多全局宏，扩展新角色前需要先理清距离函数组合。
- MOUSE 交互只在本地查看器支持鼠标输入时完整可见。

### #889 Sparse grid marching / 稀疏重复网格 marching 技术示例

- 原站：https://www.shadertoy.com/view/XlfGDs
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlfGDs-Sparse_grid_marching.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sparse_grid_cell_exit_marching_deep）
- 技术标签：Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Sparse grid marching 是一个稀疏重复网格 marching 技术示例。它把空间划成 cell，绝大多数 cell 为空；空 cell 返回当前射线到 cell 边界的退出距离，少数 cell 才返回球、四面体或盒形物体的 SDF。它的核心学习价值是：在程序 SDF 场景中，空间划分和空区域跳跃往往比单个距离函数更重要。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部媒体依赖。源码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。 - GLSL 行数：280 - GLSL 字节数：6861 - 主要函数名：dBox, tetra, map, march, normal, shade, bump, cells, bg, flare - 关键技术：sparse repeated grid、ray-box cell exit、procedural object selection、SDF primitives、columns、bump/noise shading、fog/flare ### 稀疏格子的核心 场景用重复因子 c = 2.6 划分 3D 网格。对任意点 p，代码计算： - iq = floor(p / c)：当前 cell 的整数 id。 - q = fract(p / c) * c - c/2：cell 内局部坐标。 - rn = hash13(iq)：这个 cell 是否有物体、放哪种物体。 scr = 0.98 表示物体很稀少。绝大多数 cell 都是空的。 ### 空 cell 如何快速退出 dBox(q) 不是普通物体距离，而是“当前射线到 cell 边界的退出距离”。当一个 cell 没有物体时，map 返回这个 cell exit distance，raymarch 下一步就能直接跳到 cell 外，而不是在空 cell 内慢慢小步前进。 这就是标题里的 sparse grid marching。它介于纯 spher…

**独特亮点**

稀疏 SDF 场景应尽量跳过空空间，而不是只靠普通 sphere tracing。；cell id hash 可以生成可重复的随机物体分布。；cell exit distance 能和 SDF 统一在 map 返回值里使用。；大结构和稀疏小物体可以分层组合，不必都放进同一个 grid。；技术 demo 也要做基础光照和雾，否则优化结构不容易被读懂。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#733 Descent 3D / 基于 grid marching 的程序化霓虹城市俯冲 shader、#529 Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景、#559 Outline #1: Voxel tunnel / live-coding 风格的体素隧道 shader

**边界与注意**

- 这是稀疏重复网格技术演示，不是完整通用加速结构。
- 空 cell exit 依赖当前全局 rd，map 不再是纯位置函数。
- 物体随机分布和运动是 hash 驱动，导演性较弱。

### #77 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...

- 原站：https://www.shadertoy.com/view/4dSGW1
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dSGW1-Grid_of_Cylinders.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：4 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个用 2D regular grid 作为加速结构的无限圆柱地形 raytracer。它沿射线在 xz 网格中 DDA 前进，每格只与当前柱体求交，首次命中即停止，从而高效渲染大量高度不同的圆柱阵列。

**做法拆解**

### 当前代码阅读 这不是对所有圆柱逐个 brute force。map(vec2 p) 从纹理高度图和噪声纹理得到当前网格单元的柱高。raycast(ro, rd) 先在 xz 平面上做 DDA 网格遍历，每到一个 cell，只测试这个 cell 内的 capped cylinder：侧面用圆柱二次方程相交，顶盖用平面相交。找到第一个有效命中后立即停止。 阴影 castShadowRay 也用同样的 2D 网格遍历，只是步数更少。render 根据命中是侧面还是顶盖计算法线，用 texcyl 做圆柱纹理投影，再用邻近柱高估计 occlusion、直射光、背光、rim 和雾。相机沿 cameraPath 在无限柱阵上方飞行。 ### 教学拆解建议 - 作为“DDA traversal / regular grid acceleration”章节样本，与 SDF sphere tracing 分开讲。 - 保留 restricted 标记，只总结算法结构，不生成可复制源码。 - 可补图：ray 在 xz 网格穿格，每格只测试一个 capped cylinder。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：相机射线与解析几何求交、地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。 学习说明： 一个用 2D regular grid 作为加速结构的无限圆柱地形 raytracer。它沿射线在 xz 网格中 DDA 前进，每格只与当前柱体求交，首次命中即停止，从而高效渲染大量高度不同的圆柱阵列。 学习要点：…

**独特亮点**

对规则重复物体，可先在 2D 网格中遍历 cell，再只测试当前 cell 的局部几何。；顶盖/侧面命中类型可以直接驱动法线和材质差异。；邻近高度差能便宜地估算柱阵的局部遮蔽。；同一加速结构可复用于主射线和阴影射线。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#880 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示、#263 Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验、#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...

**边界与注意**

- 源码有非常严格的作者声明：不能托管、分发、商用或非商用项目使用，也不能用于训练 AI 模型；本记录只做本地理解和技法说明。
- 适用于规则网格里的局部几何，不适合任意散乱物体。
- 高度来自纹理输入，换数据后画面语义会完全变化。

### #85 Branchless Voxel Raycasting / branchless DDA 体素 raycaster

- 原站：https://www.shadertoy.com/view/4dX3zl
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dX3zl-Branchless_Voxel_Raycasting.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：3 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 branchless DDA 体素 raycaster。它把体素遍历中的“选择下一个轴”改写成向量 mask 运算，减少 GPU 上的分支分歧，并用程序体素场渲染灰白方块通道。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。mainImage 构造相机射线，计算 mapPos、deltaDist、rayStep 和 sideDist，随后进入最多 MAX_RAY_STEPS 的体素遍历。getVoxel 用程序函数决定当前体素是否占用。 关键点是分支消除：传统 DDA 用 if 判断下一步沿 x/y/z 哪个轴推进，这里用 mask = lessThanEqual(sideDist.xyz, min(sideDist.yzx, sideDist.zxy)) 之类的向量比较选出最小轴，再用 mask 同时更新 sideDist 和 mapPos。 ### 教学拆解建议 - 标签建议：voxel raycasting、DDA、branchless mask、离散网格、axis face shading、SDF 对照。 - 手册中应画出 sideDist.x/y/z 哪个最小就跨哪个网格面的示意。 - 可补充一个传统 if DDA 伪代码，再映射到 mask 写法，降低理解门槛。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：相机射线与解析几何求交、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：核心样本。 学习说明： 一个 branchless DDA 体素 raycaster。它把体素遍历中的“选择下一个轴”改写成向量 mask 运算，减少 GPU 上的分支分歧，并用程序体素场渲染灰白方块通道。 学习要点： - 这篇是离散体素 DDA traversal 的基础对照条…

**独特亮点**

DDA 的状态核心是当前格子、每轴步长、每轴到边界距离和步进方向。；用向量 mask 代替 if，可以让三轴选择更适合 SIMD/GPU 执行。；灰模体素场适合单独验证 traversal，再逐步加材质和光照。；这个条目可作为 voxel raycasting 与 SDF raymarching 的对照。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#511 Voxel Corridor / 体素化隧道走廊 shader、#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#733 Descent 3D / 基于 grid marching 的程序化霓虹城市俯冲 shader、#889 Sparse grid marching / 稀疏重复网格 marching 技术示例

**边界与注意**

- 当前示例只展示占用体素，没有纹理、AO 或复杂光照。
- branchless 写法可读性低于传统 if DDA。
- 性能收益依赖硬件和编译器，实际项目中仍需 profiling。

### #413 A lot of spheres / 用规则网格加速的动态球体光线追踪 shader

- 原站：https://www.shadertoy.com/view/lsX3WH
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsX3WH-A_lot_of_spheres.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_4）
- 技术标签：Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用规则网格加速的动态球体光线追踪 shader。它在每个空间格里用 hash 生成静态球和跳动的发光球，射线用 DDA 穿格，只解析测试经过格子的球体，再叠加点光、阴影和一次反射。

**做法拆解**

### 当前代码阅读 单 Image pass，核心是一个带网格遍历的简化光线追踪器。静态球体按 GRIDSIZE=8 落在地面网格里，getSphereOffset 用 hash 给每个格子稳定生成偏移，getSpherePosition 决定静态球位置和半径。移动球由 getMovingSpherePosition 生成，y 坐标使用 abs(4*t*(1-t)) 做抛物线起落，既是可见球体，也是彩色点光源。 trace 先求与地面的交点，再用类似 voxel DDA 的方法沿射线穿过网格格子。它维护当前格子原点、射线倒数、下一格边界距离，并用 step(dis.xyz, dis.zyx) 判断下一步跨越哪个轴。每进入一个格子，就解析测试该格中的移动发光球和静态球，保留最近命中。这样不需要遍历所有球体，只检查射线经过的少量格子。 着色阶段把材质分成地面、发光球和普通球。地面与普通球都会遍历命中点附近 3x3 格的移动发光球作为光源，并对地面额外测试附近静态球阴影。发光球颜色来自格子 hash，并加入与法线相关的亮度。最后还有一次反射追踪，地面使用 Fresnel 风格的弱反射，球体反射更强。 相机沿 z 方向持续飞行，x/y 方向轻微摆动。场景看起来有大量球体，但每帧实际是用网格哈希和 DDA 把无限重复空间裁成局部查询问题。 ### 教学拆解建议 - 标签建议：grid acceleration、DDA traversal、procedural instancing、moving point lights、sphere tracing、local shadows。 - 手册中建议画出 cell hash ->…

**独特亮点**

对大量程序化实例，可用格子 hash 生成对象，并用 DDA 只访问射线穿过的格子。；移动实例和灯光可以共用一套位置生成函数，让动态效果与照明一致。；小范围邻域光照比全局遍历更适合 Shadertoy 这类实时场景。；先求地面交点再进入格子遍历，可以给开放场景提供稳定的最大距离。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#77 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#137 Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster

**边界与注意**

- 加速结构固定为规则网格，对非均匀分布或大尺寸对象不够通用。
- 阴影只检查局部邻域，远距离遮挡不会参与。
- 反射只有一次，主要服务视觉丰富度而不追求物理准确。

### #497 Volumetric Stanford Bunny / 把 32 立方 Stanford Bunny 体素硬编码进 s...

- 原站：https://www.shadertoy.com/view/MdlyDs
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdlyDs-Volumetric_Stanford_Bunny.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散、密度采样、吸收与前到后体积合成
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把 32 立方 Stanford Bunny 体素硬编码进 shader 的体积散射示例。它通过 bit-packed occupancy、噪声侵蚀、包围盒裁剪和体积阴影，在单 pass 中做出带地面投影的半透明兔子云。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张地面纹理。核心数据是 packedBunny[1024]，每个 uint 用 32 个 bit 存一列体素密度，组合成 32^3 的 bunny volume。sampleBunny 把世界坐标映射到体素坐标，默认做手写三线性过滤；注释里也说明某些平台需要把 VOLUME_FILTERING_NEAREST 打开。 getDensity 在 bunny occupancy 上叠加 linearRandFBM 噪声侵蚀。主渲染先用 cube 求相机光线和体积包围盒的 near/far，再以 0.01 步长积分体积。每个 sample 会沿光源方向调用 getShadowTransmittance 估算体积阴影，并用 Frostbite 风格的改进散射积分更新 scatteredLuminance 和 transmittance。地面部分单独用纹理和纹理差分法线渲染，再被体积透射和散射混合。 ### 教学拆解建议 - 标签建议：bit-packed volume、Stanford Bunny、体素密度、体积阴影、包围盒裁剪、Frostbite 散射。 - 手册中应画出 uint bit occupancy -> density sample -> shadow transmittance -> surface composite。 - 可与 3D texture 管线对比：本条把固定小体素资产直接硬编码进 shader。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：云、雾、烟与体积积分…

**独特亮点**

小体素资产可以用 bit-packed uint 数组直接塞进 shader，适合演示固定 volume。；体积 raymarch 先求包围盒 near/far，可以避免在空空间浪费步数。；密度采样、光源透射、视线透射要分层写，调参会清楚很多。；地面先渲染，再用 transmittance * surface + scattered 合成，是体积和实体场景混合的基础模式。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#137 Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#77 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#263 Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验

**边界与注意**

- 巨大的常量数组对编译器和驱动都敏感，原作者也标注了平台兼容问题。
- 单 pass 同时做体积、阴影和地面，步数高，移动端风险较大。
- bunny 数据是固定资产，泛化到任意模型需要外部 3D texture 或预处理管线。

### #580 when voxels wed pixels / 把 SDF、体素 DDA 和图像排线结合的 shader

- 原站：https://www.shadertoy.com/view/MsKfRw
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsKfRw-when_voxels_wed_pixels.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：5 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 1，image 1；input texture 2，buffer 1；预览 完整可预览

**为什么读它**

一个把 SDF、体素 DDA 和图像排线结合的 shader。第一 pass 同时追踪光滑 torus SDF 与体素化版本，第二 pass 根据亮度和图像梯度叠加轮廓、纸张噪声和多方向 crosshatch。

**做法拆解**

### 当前代码阅读 两 pass 结构。Buffer A 渲染 3D 物体和基础灰度明暗，Image pass 把它变成手绘排线风格。 Buffer A 的几何来自一组扭转/旋转的 torus SDF。distTor 使用 quaternion 辅助构造两个噪声扰动的环面，随机纹理在多个尺度上扰动距离场。场景同时提供连续 SDF march 和体素 DDA：gridStep 以 GRID=.05 穿过体素格，checkSolid 在体素中心采样 SDF 判断占用；march 则做传统连续 raymarch。 stepAny 是标题里 voxels wed pixels 的关键。它分别跑体素版本和连续版本，并通过 distGradX 让两者的半径略有差异，返回背景、平滑 SDF 或体素命中中更近的结果。这样同一个物体既有连续曲面，又有局部块状截面。阴影也调用 stepAny，AO 可以用真实随机半球采样或简化的 fake voxel AO。 Image pass 读取 Buffer A，并用随机纹理扰动采样位置。getGrad 从图像亮度估计边缘梯度，三层 outline 根据梯度强度逐步压暗。排线部分准备 5 个方向的 hatch pattern，根据亮度阈值逐层启用，再叠加纸张噪声和 vignette，得到铅笔素描感。 ### 教学拆解建议 - 标签建议：SDF voxel hybrid、DDA voxelization、crosshatch、screen-space outline、stylized rendering、CC BY-NC-SA。 - 手册中建议画出 Buffer A 几何混合与 Image p…

**独特亮点**

同一距离场可同时用于连续 raymarch 和体素占用测试，形成混合材质。；stepAny 这类统一命中接口可以让阴影/AO 同时兼容两种几何表达。；后处理排线不必知道 3D 几何，只需要亮度、梯度和随机纹理。；多层不同尺度 outline 能模拟手绘描边的不均匀感。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#53 Voxel Edges / 体素边缘检测 shader、#255 Cube Castle / 程序化体素城堡生成器、#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器

**边界与注意**

- 真实 AO 采样较贵，复杂场景需要控制采样数。
- 排线来自屏幕空间，物体移动时可能出现贴屏感。
- 体素和连续 SDF 的边界关系依赖参数微调。

### #137 Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster

- 原站：https://www.shadertoy.com/view/4sfGWX
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sfGWX-Wolfenstein_3D.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯程序贴图的 Wolfenstein 3D raycaster。它在 2D 网格里行进射线，命中墙、门或 sprite 后用手写图形函数实时生成低分辨率材质，复现经典 FPS 走廊、门板、木墙和旗帜效果。

**做法拆解**

### 当前代码阅读 这个 shader 的重点是 textureless：getMaterialColor 用大量 onRect、onCircle、onLine、bevel 和 hash 直接生成砖墙、蓝门、木墙、门框、旗帜等材质图案，没有外部贴图。getObjectColor 用同类 2D 图形函数生成灯等 sprite。 空间结构由 isWall、isDoor、isObject 和 map 在 2D 网格上判断。castRay 沿 xz 平面做格子穿越，遇到墙或门后用命中面法线和局部 uv 调用 getColorForPosition，对象则用 intersectSprite 做 billboard 相交。path 让相机按房间节奏移动。 ### 教学拆解建议 - 教学书中和 Doom/raycasting、voxel traversal、2D map game shader 对照。 - 可补“DDA 网格穿越”小图，说明 dis/ri/rs/mm 的含义。 - 前端标签建议补 grid-raycaster、procedural-retro-textures、billboard-sprite、noncommercial-license。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：纹理、Cubemap、视频与外部媒体、2D 形状函数、mask 与抗锯齿。难度 3，定位：核心样本。 学习说明： 一个纯程序贴图的 Wolfenstein 3D raycaster。它在 2D 网格里行进射线，命中墙、门或 sprite 后用手写图形函数…

**独特亮点**

早期 raycaster 可用 2D 网格 DDA + 局部 uv 材质函数实现。；低分辨率纹理可以完全由 onRect/onLine/onCircle 等屏幕图形函数生成。；sprite 物体可用 billboard 线段相交，不必建模。；最后做量化/抖动能强化 8-bit/早期 3D 风格。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#53 Voxel Edges / 体素边缘检测 shader、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#77 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...

**边界与注意**

- 源码标注 CC BY-NC-SA 4.0。
- Wolfenstein 3D 属于 id Software 既有游戏 IP，公开复用画面元素需注意。
- 适合复古 raycaster 学习，不是现代 3D 场景管线。

### #173 Inside the Matrix / 真正 3D 的 Matrix 数字雨 shader

- 原站：https://www.shadertoy.com/view/4t3BWl
- 深读：[doc](../../../01-深读源文档/逐篇分析/4t3BWl-Inside_the_Matrix.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：字形寻址、位图数据与 Shader 排版
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个真正 3D 的 Matrix 数字雨 shader。它用网格遍历找到射线穿过的字符柱，再按 strip 局部坐标生成随机符号和头尾亮度，最后用自动街区相机制造穿行感。

**做法拆解**

### 当前代码阅读 单 Image pass。字符不是字体纹理，而是 procedural runes：rune 用四条随机线段生成一个符号，每条线段端点都吸附到 2x3 网格，并保证四个方向都有触边感。random_char 用外部 seed 生成不同字符。 rain(ro, rd, time) 是核心。空间水平面被划成 XYCELL_SIZE 网格，每个 xy cell 是一根可能存在数字雨的柱。函数用 2D grid traversal 沿射线穿过 cell，并跳过街区 gap。进入某个 cell 后，再沿 z 方向检查最近两个 vertical cell，计算当前 strip 的长度、位置、下落偏移和字符数。 如果射线段靠近某条 strip，就把横向坐标映射到字符宽度，把 z 映射到字符序号。首字符变化更快且更亮，尾部通过 (chars_count - c) 衰减。结果按 alpha 前向合成，累积接近不透明时提前返回。 主函数负责自动相机路径。它把世界分为大块街区，沿四边和转角循环行走，并在转弯时调节 yaw/roll/up_down。鼠标有输入时会覆盖自动视角。 ### 教学拆解建议 - 画出 ray 穿过 xy cell、再检查 z cell 的遍历示意。 - 对比 2D 数字雨、3D billboard 粒子雨和这篇的程序 strip 方法。 - 记录 ITERATIONS、cell 尺寸和 alpha 提前退出对性能/密度的影响。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：Shader 内应用、小游戏、GUI 与文…

**独特亮点**

对稀疏竖向粒子/字符柱，先做 xy grid traversal，再局部检查 z cell，比全空间采样高效。；字符头部可用更快 hash 更新时间和更高亮度，形成经典数字雨头光。；街区 gap 让数字雨列出现空间组织，而不是均匀噪声墙。；alpha 累积接近 1 时提前退出，可节省密集区域的迭代。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#53 Voxel Edges / 体素边缘检测 shader、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...、#207 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...

**边界与注意**

- 性能主要受 ITERATIONS 和 grid traversal 影响，低端设备需要降低迭代。
- 符号是随机线段 runes，不是可读文字。
- 相机路径和 block 参数强绑定，想做自由飞行需要重新处理碰撞/密度。

### #263 Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验

- 原站：https://www.shadertoy.com/view/dtVSzw
- 深读：[doc](../../../01-深读源文档/逐篇分析/dtVSzw-Hybrid_SDF-Voxel_Traversal.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_failed_volume_sampler）
- 技术标签：波面、海洋、水滴与水面光学、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass common 1，image 1；input texture 3，volume 1；预览 完整可预览

**为什么读它**

一个混合 SDF 与体素 DDA 的遍历实验：远离表面时用 sphere tracing 快速推进，接近表面后切换到体素格遍历，并在命中后用三平面贴图、生物群落混合、水面反射和雾完成地形着色。本地预览目前缺少对其 volume 通道的兼容，截图不能代表真实效果。

**做法拆解**

### 当前代码阅读 Image + Common 两个 pass。map 用体积噪声 iChannel1 生成基础距离场，再用 smax 限制高度并挖出沿相机路径前进的圆形隧道。水面、地貌纹理、生物群落和雾是在命中后叠加的 shading，不是独立几何。 核心是 trace：在普通模式下，它先用 sphere tracing 快速向前跳步；当距离小于一个体素包围半径 VOXEL_SIZE * sqrt(3) 时，切换到 voxel traversal。进入体素模式后，代码在网格中心 vpos 上采样 SDF，用 DDA 的 t2 比较找出下一条穿出的体素面；如果 d < 0 就命中体素，如果远离表面超过包围半径并且已经走过几个体素，就退出体素模式回到 sphere tracing。 这个设计的重点不是“把 SDF 变成方块”，而是用 SDF 给 DDA 提供接近表面的进入点。远处走大步，近处走格子，因此可以得到体素感的命中法线和更稳定的遍历，同时避免纯体素从相机一路扫格子的高成本。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体。难度 5，定位：进阶样本。 学习说明： 一个混合 SDF 与体素 DDA 的遍历实验：远离表面时用 sphere tracing 快速推进，接近表面后切换到体素格遍历，并在命中后用三平面贴图、生物群落混合、水面反射和雾完成地形着色。本地预览目前缺少对其 volume 通道的兼容，截图不能代表真实效果…

**独特亮点**

用 SDF 的距离值判断何时从连续 raymarch 切换到离散体素遍历。；在 DDA 中用 min(t2.x,t2.y,t2.z) 选择下一次跨越的体素面，并把跨面方向直接作为体素法线。；远距离走 SDF、近距离走 voxel，可以给“程序地形 + 方块化细节”提供一个中间方案。；三平面贴图、biome mask、水面法线和雾可以作为命中后的独立材质层，和遍历算法解耦。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#77 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#137 Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster、#53 Voxel Edges / 体素边缘检测 shader

**边界与注意**

- 本地渲染失败，原因大概率是 volume 纹理与本地预览器的 sampler 类型不匹配。
- 技术重点在 traversal，视觉数据暂时不能作为可靠截图样本。
- 依赖 volume 通道和多张贴图，迁移时要先保证资源类型、采样器和 WebGL 版本一致。

### #733 Descent 3D / 基于 grid marching 的程序化霓虹城市俯冲 shader

- 原站：https://www.shadertoy.com/view/wdfGW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdfGW4-Descent_3D.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于 grid marching 的程序化霓虹城市俯冲 shader。它用哈希生成楼块高度、窗带和竖向招牌，用 DDA 穿越城市格子求交，再叠加紫蓝雾和水平光束，形成高速下降穿楼群的赛博夜景。

**做法拆解**

### 当前代码阅读 castRay 是核心，它从相机所在 block 开始，用 3D grid marching/DDA 穿过楼群格子，返回命中距离、建筑高度偏移和命中的面向。楼的位置和高度来自 hash/noise，因此城市没有模型数据。命中后 window 根据局部坐标和高度生成横向窗带，addSign 依据楼块 hash 随机挂出发光广告牌。 环境氛围由距离雾和水平光束叠加。addLight 在多个高度平面上计算穿过城市的彩色光带，主函数把四个方向的光束加回画面，再用雾色混合远处楼群。顶部的 FAST_DESCENT 与 BLACK_AND_WHITE 是两个可选模式，说明作者把这个 shader 当作 Descent 2D 版本的 3D 扩展实验。 ### 教学拆解建议 - 教学书中和 Neon World、cityscape 类条目对照：grid city、SDF corridor、heightfield city 的空间组织差异。 - 可补 DDA 穿格子的二维示意，用于解释为什么它适合城市楼块。 - 前端标签建议补 grid-marching-city、procedural-neon-windows、cyberpunk-descent。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：大型场景组织、材质 ID、模块化与镜头、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。 学习说明： 一个基于 grid marching 的程序化霓虹城市俯冲 shader。它用哈希生成楼块高度、窗带和竖向招牌，用 DDA 穿越城…

**独特亮点**

城市楼群适合用网格 DDA 求交，比逐个 box raymarch 更直接。；楼块 hash 可以同时驱动高度、窗色、招牌出现概率和广告样式。；多个固定高度的光束能快速增强城市体积感。；可选宏保留不同速度/调色版本，方便后续批量实验。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#889 Sparse grid marching / 稀疏重复网格 marching 技术示例、#529 Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景、#137 Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster

**边界与注意**

- 源码中未看到明确许可声明。
- 几何主要是格子楼块，不适合归为自由形态建筑建模。
- 画面强依赖雾和霓虹调色，换色后识别度会下降。

### #511 Voxel Corridor / 体素化隧道走廊 shader

- 原站：https://www.shadertoy.com/view/MdVSDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdVSDh-Voxel_Corridor.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voxel_dda_corridor_brick_bump_deep）
- 技术标签：Shaping、阈值、Mask 与图层混合、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个体素化隧道走廊 shader。它先用连续距离函数描述沿正弦路径弯曲的椭圆隧道和地板，再用 voxel DDA 按网格逐格穿行，把连续形体量化成方块表面；命中后用 hit face mask 得到法线，叠加 tri-planar 砖纹、程序砖缝 bump、体素 AO、体素 shadow、specular 和雾，形成湿润砖块走廊。 在学习地图里，它是“从 SDF 到 voxel aesthetic”的案例。它说明距离函数不一定只能 sphere tracing，也可以作为 voxel 占用判断，服务完全不同的视觉风格。

**做法拆解**

### 当前代码阅读 场景入口是 map(vec3 p)。它先把 xy 按 z 方向路径偏移： path(z) 是一条随 z 变化的正弦路线，决定走廊弯曲。5 - length(...) 定义椭圆隧道内部，p.y + 3 给出地板平面；min 让地板和隧道共同构成可占用空间。注意这里 map 不是直接用于平滑 raymarch 最终画面，而是给 voxel traversal 判断一个格子是否“实体”。 voxelTrace 是核心。它从相机所在 voxel 中心开始： side 表示射线到下一个 x/y/z voxel 边界的距离，dRd 表示跨一个 voxel 后对应轴距离增加多少。循环中先测试 map(p)<0，如果当前 voxel 中心在隧道实体内，就认为击中；否则用 mask 选择最近的 voxel 边界并前进： 这个 mask 同时记录命中来自哪个轴面。主函数用它计算 voxel 法线： 命中距离没有从 raymarch 累加得到，而是用命中 voxel 的 cube 面反推： 材质分两层。第一层是外部纹理 tri-planar： 它根据法线绝对值在 yz/zx/xy 三个投影之间混合，避免普通 2D UV 在不同墙面方向上断裂。第二层是程序砖缝 bump：brickMorter 生成砖缝 mask，bumpSurf3D 根据法线选择当前表面平面，doBumpMap 用小偏移差分把这个 mask 变成法线扰动。 AO 与阴影都是体素版本。voxelAO 在命中面附近读取四个边和四个角的占用情况，把 side/corner 是否被 map 判为实体转成遮蔽值；voxShadow 沿光线方向再做一次 vox…

**独特亮点**

连续距离函数可以被用作 voxel occupancy，而不必直接 sphere trace。；DDA traversal 的 mask 不只用于前进，也可以直接给出命中面法线。；Tri-planar 采样很适合无 UV 的 voxel/墙体/岩石表面。；体素 AO 可以通过查询命中面周围 side/corner 占用得到。；砖缝、瓷砖、墙板这类规则 bump 可以用函数差分生成，不一定要法线贴图。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#85 Branchless Voxel Raycasting / branchless DDA 体素 raycaster、#53 Voxel Edges / 体素边缘检测 shader、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#559 Outline #1: Voxel tunnel / live-coding 风格的体素隧道 shader

**边界与注意**

- 几何被 voxel center 采样量化，薄结构和斜面会出现块状误差。
- 1./abs(rd) 在射线分量接近 0 时可能数值很大，移植时最好加下限保护。
- 纹理 bump 和函数 bump 都是局部法线扰动，不改变真实 voxel 轮廓。

### #903 Glow City / 基于 grid DDA 的程序城市夜景 shader

- 原站：https://www.shadertoy.com/view/XlsyWB
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlsyWB-Glow_City.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_grid_dda_glow_city_fog_windows_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于 grid DDA 的程序城市夜景 shader。它让射线在 xy 街区网格中逐格前进，每个格子用 hash/noise 生成随机高度和多层盒体，命中后用世界坐标量化生成窗格；街道 glow、指数雾和随机楼顶 beacon 共同塑造出雾中发光城市的规模感。 在学习地图里，它是“大量建筑如何避免遍历”的案例。它的核心经验是：当场景天然落在规则网格上时，DDA traversal 比对所有建筑 raymarch 更直接、更可控。

**做法拆解**

### 当前代码阅读 castRay(vec3 eye, vec3 ray) 是主渲染器。它先确定相机所在 grid cell： dis 是射线到下一个 x/y 网格边界的参数距离。循环最多 200 次，每次只处理当前 block。 每个 block 的建筑高度来自 hash 与低频 noise： 低频噪声让一片区域的楼高相关，避免每栋楼完全独立随机。之后每个 block 内测试 3 个嵌套或错位 box： lo/hi 是建筑盒在当前格子内的最小/最大角，j 让同一栋楼有多层体块。射线与盒子的交点用 slab 思路直接算： dim 选出最先碰到的那个面，随后检查交点 p 是否在 lo/hi 范围内。如果命中，返回最近距离、信标累积、是否是侧面等信息。 如果当前格子没有命中建筑，就沿最近的 x/y 网格边界前进： 这就是城市规模得以扩展的关键：每条射线只访问沿途格子，而不是遍历所有建筑。 楼顶 beacon 在命中建筑之前被估算。若某个 block 的 hash 小于 beaconProb * height^3，就在楼顶放一个红灯；如果红灯在当前建筑命中点之前，就按与灯心距离、相位闪烁和雾透过率累积： 主函数命中后根据交点生成窗户。window = floor(p/windowSize) 把世界位置量化成窗格，hash1(block, window.x/y/z) 控制开关和变化。窗口色是蓝紫色基调加 block 随机偏差。 街道 glow 用高度指数衰减： 越靠近地面越亮，给楼群底部一层青色雾光。全局雾不是体积积分，而是沿 ray z 方向的解析指数： 最后加上红色 beacon 和 beacon 的白色平方亮度，形…

**独特亮点**

程序城市适合用 grid DDA，只访问射线经过的街区。；楼高用低频 noise 调制 hash，能让 skyline 既随机又有区域趋势。；世界坐标直接量化成窗格，是无贴图建筑窗户的高效做法。；地面指数 glow 能快速增加城市夜景的纵深。；少量高亮 beacon 可以给大面积重复楼群提供视觉锚点。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#733 Descent 3D / 基于 grid marching 的程序化霓虹城市俯冲 shader、#889 Sparse grid marching / 稀疏重复网格 marching 技术示例、#529 Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景

**边界与注意**

- 建筑都是 axis-aligned box，没有道路几何、屋顶设备或真实立面结构。
- 窗户是基于世界坐标 hash 的发光格，不考虑室内空间。
- 雾是解析指数近似，不是真正体积散射。

### #581 Cubescape / 音乐响应的圆角方块地景 shader

- 原站：https://www.shadertoy.com/view/Msl3Rr
- 深读：[doc](../../../01-深读源文档/逐篇分析/Msl3Rr-Cubescape.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_music_grid_dda_cubescape_quality）
- 技术标签：音频纹理、频谱分析与音画映射
- Pass/Input：pass image 1；input music 1，texture 1；预览 完整可预览

**为什么读它**

一个音乐响应的圆角方块地景 shader。它把世界分成 2D 网格，每格根据 hash 和音频生成不同高度/材质的 rounded cube，渲染时先 DDA 穿格，再在单元内 raymarch 方块，最后加纹理、阴影和光照。适合学习 grid DDA 与 cell 内 SDF 混合、音频驱动几何和 VR 兼容渲染。

**做法拆解**

### 当前代码阅读 单 Image pass，输入 texture 和 music。mapH 根据 2D cell 位置和音频频段生成每个格子的高度、材质/随机值；trace 先在 xz 平面的规则网格中做 2D DDA 遍历，找到可能命中的 cell，再在 cell 内对 rounded box 做 raymarch。这比全场景盲目 raymarch 高效。 命中后 calcNormal、softshadow、doLighting 计算光照；texcube 三平面采样给方块表面加材质纹理。代码还提供 mainVR，可用于 VR 入口。 ### 教学拆解建议 - 前端源码重点跳转 mapH()、trace() 的 DDA、cell 内 udBox() raymarch、mainVR()。 - 可补“规则网格 DDA 和全局 raymarch 的成本对比”说明。 - 音频输入缺失时应说明高度会退化为低响应，而不是 shader 结构失效。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制。难度 4，定位：进阶样本。 学习说明： 一个音乐响应的圆角方块地景 shader。它把世界分成 2D 网格，每格根据 hash 和音频生成不同高度/材质的 rounded cube，渲染时先 DDA 穿格，再在单元内 raymarch 方块，最后加纹理、阴影和光照。适合学习 grid DDA 与 cell 内 SDF 混合、音频驱动几何和 VR 兼容渲染。 学习要点： - 大量圆角…

**独特亮点**

大量重复 SDF 物体可先用 DDA 找 cell，再局部 raymarch。；每格高度受音乐频段影响，能做结构化音频反应。；texcube 适合给程序方块快速加木/石材质。；mainVR 说明这种格子场景很适合沉浸式视角。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#137 Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster、#53 Voxel Edges / 体素边缘检测 shader、#77 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...

**边界与注意**

- 场景结构局限于规则网格。
- 音频影响主要在高度/节奏，不是完整音乐分析。
- 方块材质和布局依赖固定 hash 规则。

### #559 Outline 1: Voxel tunnel / live-coding 风格的体素隧道 shader

- 原站：https://www.shadertoy.com/view/MscBRs
- 深读：[doc](../../../01-深读源文档/逐篇分析/MscBRs-Outline_1_Voxel_tunnel.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：2 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voxel_tunnel_dda_livecoding_deep）
- 技术标签：扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 live-coding 风格的体素隧道 shader。它沿弯曲路径放置相机，用简短的距离函数定义 inverted cylinder tunnel 和移动 octahedron，但射线推进不是普通 sphere tracing，而是 3D DDA：从当前 voxel 中心开始，比较到 x/y/z 三个网格边界的距离，每次跨入最近的相邻 voxel，并用 de(p)<0 判断命中。体素面方向、glow accumulation、红色环和 fog 共同生成高速穿越的彩色块状隧道。 在学习地图里，它是区分 SDF raymarch 和 voxel grid traversal 的好案例：两者都可以问 de(p)，但前进策略完全不同，视觉风格也完全不同。

**做法拆解**

### 当前代码阅读 源码是单 Image pass，无外部媒体。作者注释里提到算法参考了社区实现，并声明为 Shadertoy 默认 CC-BY-NC-SA。 path(t) 定义隧道中心线： 相机 ro 和目标点 ta 都沿 z 方向高速前进，并把 xy 加上 path(z)，形成弯曲隧道。相机基向量由 fwd/right/up 组成，rd.xy *= r2d(...) 又加入一点滚转，让飞行更有动感。 距离函数 de(p) 先把点移动到当前路径中心： 这是一条 inverted cylinder tunnel：圆柱内部和外部的符号关系被用来判断隧道空间。随后代码再添加一个移动 octahedron： 这不是主结构，而是竞赛中后期加入的块状扰动。g += .015 / (.01 + d*d) 是经典 glow accumulation 变体；在这里它不只让边缘发光，还会给颜色 patchwork 和透明体素感提供能量。 最关键的是主循环中的 3D DDA： p 是当前体素中心，drd 是沿每个轴跨过一个 voxel 需要的 ray 参数增量，side 是到下一个 x/y/z voxel 边界的距离。循环里不做 sphere tracing，而是： mask 选出最近要跨过的轴，然后把 p 推进到相邻体素。每经过一个 voxel，就用 de(p) < 0. 测试这个体素中心是否进入隧道/物体场。这样 ray 是按网格格子走的，所以画面天然呈体素块状。 着色也很简短：mask 决定当前命中的面方向，因此 length(mask * vec3(1., .5, .75)) 给不同轴一个颜色权重；随后在蓝紫色之间混合，加…

**独特亮点**

3D DDA 适合 voxel、Minecraft 风格空间、栅格迷宫和体素隧道。；mask = step(side, side.yzx) * step(side, side.zxy) 是选择最近轴的紧凑写法。；可以把连续距离函数用作 voxel occupancy test，让 SDF 形体呈现体素化外观。；在 de 中累计 glow 能以很低成本增加能量感和透明层次。；面方向 mask 可以直接转成颜色或法线，是体素着色的基础信号。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#889 Sparse grid marching / 稀疏重复网格 marching 技术示例、#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#733 Descent 3D / 基于 grid marching 的程序化霓虹城市俯冲 shader、#511 Voxel Corridor / 体素化隧道走廊 shader

**边界与注意**

- 作者标注为 CC-BY-NC-SA，复用需要保留非商用/署名/相同方式共享约束。
- 这是 live-coding 作品，部分结构更偏效果优先，不是严谨体素引擎。
- 命中测试在 voxel 中心进行，几何精度和连续 SDF 不同。

### #53 Voxel Edges / 体素边缘检测 shader

- 原站：https://www.shadertoy.com/view/4dfGzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dfGzs-Voxel_Edges.md)
- 学习位置：03 相机射线与直接几何查询 / 规则网格 DDA、体素与单元内求交
- 难度与角色：3 / 核心，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_voxel_dda_edge_topology_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个体素边缘检测 shader。它用 DDA 风格 raycast 穿过程序体素地形，并在命中体素后判断局部位置是否处在边/角附近，从而给体素块描出稳定的橙色发光轮廓。适合学习 voxel traversal、体素 AO 和非后处理式边缘检测。

**做法拆解**

### 当前代码阅读 单 Image pass，依赖一张纹理。源码注释指向 voxel lines 技术。mapTerrain 用噪声定义体素分布，raycast 使用 DDA 风格体素遍历。isEdge 判断当前命中位置是否靠近体素边，渲染时把边缘单独增强。 这不是 SDF 场景，而是体素网格遍历 + 精确边线着色。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个体素边缘检测 shader。它用 DDA 风格 raycast 穿过程序体素地形，并在命中体素后判断局部位置是否处在边/角附近，从而给体素块描出稳定的橙色发光轮廓。适合学习 voxel traversal、体素 AO 和非后处理式边缘检测。 学习要点： - 这篇的线条来自体素拓扑，不是屏幕空间 depth/normal 后处理；命中体素后查询邻居，才能稳定判断真正暴露的边和角。 - DDA traversal 从当前 cell 出发，按射线到下一个 x/y/z 网格面的距离逐格前进，比固定步长或 SDF 更适合方块世界。 - raycast 不只返回距离，还要返回体素坐标、入射面方向和局部命中位置，这些信息是后续边线判断的基础。 - isEdge 在命中面内用 uv 接近边/角的程度，加上邻接体素占用关系，决定某条边是否应该显示。 - 发光边线把低复杂度体素地形的轮廓、台阶和孔洞全部读出来，适合体素编辑器、扫描可视化和方块世界高亮。 练习方向： - 第一…

**独特亮点**

体素边线最好在三维相交信息里判断，而不是只做屏幕空间 edge detect。；DDA traversal 适合方块世界，比 SDF 更贴合 voxel 数据。；发光边线能把低几何复杂度体素场景变得清晰。

**学习动作**

- 在源码中定位“规则网格 DDA、体素与单元内求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#125 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#71 Minecraft / 完整的程序化 Minecraft 体素渲染器、#529 Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景、#137 Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster

**边界与注意**

- 适合轴对齐体素，不适合任意网格。
- 视觉依赖边线风格，去掉边线后场景会普通很多。
