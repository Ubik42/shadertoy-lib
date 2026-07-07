# 2.5 体素、网格遍历与离散空间

[返回教学手册目录](../README.md)

所属阶段：程序几何：射线、SDF、高度场、体素与空间折叠

理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。

## 学习定位

### 要掌握的概念

- DDA
- voxel
- grid traversal
- cell id
- voxel AO
- edge rendering

### 练习目标

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #940 Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page | 已深读，可直接学习（reviewed_visual_and_code_isosurface_sss_cubemap） | 一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。 | [doc](../../../deep-generated/shaders/WdjfDG-Isosurface_with_SSS.md) |
| #837 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap | 已深读，可直接学习（reviewed_visual_and_code_voxel_cone_tracing） | 一个把 SDF 场景离散成体素 mipmap，再在最终 pass 中用 cone tracing 近似全局光照的 Shadertoy 工程样本。重点不在几何复杂度，而在“如何用 cubemap pass 当作 3D voxel textu… | [doc](../../../deep-generated/shaders/WdlyWs-Voxel_Cone_Tracing.md) |
| #896 Cube Castle / 程序化体素城堡生成器 | 已深读，可直接学习（reviewed_visual_and_code_procedural_voxel_castle_feedback） | 一个程序化体素城堡生成器。它先在 Buffer A/B 里生成建筑、窗户、树木和旗帜语义，再在 Buffer C 中用 voxel DDA、AO、DOF 和时间积累渲染成玩具模型般的城堡场景。 | [doc](../../../deep-generated/shaders/DtBGzt-Cube_Castle.md) |
| #554 Minecraft / 完整的程序化 Minecraft 体素渲染器 | 已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_4） | 一个完整的程序化 Minecraft 体素渲染器。它用高度场和 hash 生成地形、树和云，再用整数格 DDA 沿射线逐块遍历，命中后按方块材质、面方向、阴影和邻居 AO 着色。 | [doc](../../../deep-generated/shaders/4ds3WS-Minecraft.md) |
| #720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap | 已深读，可直接学习（reviewed_visual_and_code_texture_input） | Voxel Terrain Minmax Traversal 是一个把高度场压进 cubemap，并用 minmax mipmap/quadtree traversal 加速体素地形求交的复杂地形 shader。画面上是块状峡谷、草地、蓝… | [doc](../../../deep-generated/shaders/csscD4-Voxel_Terrain_Minmax_Traversal.md) |
| #816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 已深读，可直接学习（reviewed_visual_and_code_texture_input） | Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image p… | [doc](../../../deep-generated/shaders/tsGXWm-Asteroid_Debris.md) |
| #867 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | 已深读，可直接学习（reviewed_visual_and_code_geometric_cellular_cubemap） | 一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。 | [doc](../../../deep-generated/shaders/Wt33zH-Geometric_Cellular_Surfaces.md) |
| #969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果 | 已深读，可直接学习（reviewed_visual_and_code） | Polar Grid Raymarch Traversal 是一个图像后处理或屏幕滤镜效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distanc… | [doc](../../../deep-generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md) |

### 横向比较顺序

- SDF 基元、布尔组合与 Raymarching：9 个。先读 #969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果、#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#568 Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素...，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 相机射线与解析几何求交：6 个。先读 #194 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader、#793 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...、#839 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 多 Pass 管线、反馈 Buffer 与时间累积：4 个。先读 #837 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap、#896 Cube Castle / 程序化体素城堡生成器、#816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 地形、山谷、沙漠与自然场景：2 个。先读 #554 Minecraft / 完整的程序化 Minecraft 体素渲染器、#720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 半透明、次表面散射与有机材质：1 个。先读 #940 Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #946 Sparse grid marching / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Sparse grid marching 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural no… | [doc](../../../deep-generated/shaders/XlfGDs-Sparse_grid_marching.md) |
| #157 Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验 | 生成记录，待确认深度（reviewed_code_preview_failed） | 一个混合 SDF 与体素 DDA 的遍历实验：远离表面时用 sphere tracing 快速推进，接近表面后切换到体素格遍历，并在命中后用三平面贴图、生物群落混合、水面反射和雾完成地形着色。本地预览目前缺少对其 volume 通道的兼容… | [doc](../../../deep-generated/shaders/dtVSzw-Hybrid_SDF-Voxel_Traversal.md) |
| #797 Voxel Corridor / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Voxel Corridor 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance fiel… | [doc](../../../deep-generated/shaders/MdVSDh-Voxel_Corridor.md) |
| #748 Outline #1: Voxel tunnel / 程序视觉效果与 shader 技法 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Outline #1: Voxel tunnel 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / dis… | [doc](../../../deep-generated/shaders/MscBRs-Outline_1_Voxel_tunnel.md) |

本章学习目标：理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。

## 本章技术分布

- Shader 数量：27
- 难度范围：2-5
- 角色结构：参考 10，核心 9，进阶 4，教程 3，案例 1
- 预览能力：完整可预览 25，视觉可预览 2
- 整理质量：已深读 23，结构化草稿 3，其他生成/未知 1

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 25 |
| 技术实现/渲染与材质/法线_阴影_AO | 24 |
| 技术实现/几何生成/体素_网格遍历 | 23 |
| 技术实现/几何生成/SDF_Raymarching | 22 |
| 技术实现/音视频与输入/纹理采样 | 17 |
| 技术实现/运行能力/依赖外部媒体 | 17 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 14 |
| 技术实现/程序信号/Hash_随机 | 13 |
| 技术实现/几何生成/解析几何求交 | 11 |
| 技术实现/渲染与材质/体积渲染 | 10 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 8 |
| 技术实现/运行能力/依赖 Volume 资源 | 8 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 基元、布尔组合与 Raymarching（9）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果 | 5 | 参考 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用上一帧… |
| #999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景 | 5 | 参考 | 对非规则 cell raymarch，不能只依赖 SDF 距离；用 cell crossing distance 限制步长可以减少穿透错误。；多边形 ID 驱动高度、塔楼概率和材… |
| #568 Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | 5 | 参考 | 体素 DDA 负责宏观加速，cell 内 SDF 负责微观形状，这是硬 voxel 到软 voxel 的有效桥接。；阴影可先细查少量近处 voxel，再用粗占用判断远处遮挡。；周… |
| #894 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader | 4 | 教程 | 距离场如果跨 cell 容易出错，可以在 map() 里额外返回到 cell 边界的距离，raymarch 时取 min(distance, cellBoundary)。；用全局… |
| #946 Sparse grid marching / 以程序几何为核心的三维 shader | 3 | 教程 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；体素、网格遍历与离散空间：理解 DDA、vox… |
| #157 Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验 | 5 | 进阶 | 用 SDF 的距离值判断何时从连续 raymarch 切换到离散体素遍历。；在 DDA 中用 min(t2.x,t2.y,t2.z) 选择下一次跨越的体素面，并把跨面方向直接作为… |

### 相机射线与解析几何求交（6）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/体素_网格遍历、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #194 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader | 4 | 进阶 | 六边形网格可在整数 ID 空间中遍历，避免固定步长 raymarch。；对规则棱柱，直接求入口/出口面比 SDF marching 更快。；相邻格子的顶面和侧面可用于解析 AO，… |
| #793 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin... | 3 | 教程 | 对规则体素世界，DDA 穿越比逐步 raymarch 更直接，步数和穿过的 cell 数相关。；先用包围球求出 t/max_t，可以把网格遍历限制在物体附近。；用命中面轴直接编码… |
| #839 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr... | 4 | 核心 | 无限/大规模重复对象场景可以用 grid traversal，只生成当前访问 cell 的几何。；将 cell id 作为随机种子，可让物体位置、大小、颜色和发光保持稳定。；周围… |
| #238 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形... | 4 | 进阶 | 对规则重复物体，可先在 2D 网格中遍历 cell，再只测试当前 cell 的局部几何。；顶盖/侧面命中类型可以直接驱动法线和材质差异。；邻近高度差能便宜地估算柱阵的局部遮蔽。；… |
| #401 Branchless Voxel Raycasting / branchless DDA 体素 raycaster | 3 | 核心 | DDA 的状态核心是当前格子、每轴步长、每轴到边界距离和步进方向。；用向量 mask 代替 if，可以让三轴选择更适合 SIMD/GPU 执行。；灰模体素场适合单独验证 trav… |
| #553 A lot of spheres / 用规则网格加速的动态球体光线追踪 shader | 4 | 核心 | 对大量程序化实例，可用格子 hash 生成对象，并用 DDA 只访问射线穿过的格子。；移动实例和灯光可以共用一套位置生成函数，让动态效果与照明一致。；小范围邻域光照比全局遍历更适… |

### 多 Pass 管线、反馈 Buffer 与时间累积（4）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/几何生成/体素_网格遍历。 本章目标仍然是：理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #837 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap | 5 | 参考 | 用 cubemap 的 2D face 打包 3D 体素切片，可以绕开普通 2D buffer 不方便表达体数据的问题。；先 SDF raymarch 命中表面，再按材质分支选择… |
| #896 Cube Castle / 程序化体素城堡生成器 | 5 | 参考 | 把场景生成数据写进低分辨率 Buffer，再由渲染 pass 采样，可避免每条光线重复生成复杂布局。；体素场景可以把高度、窗户、屋顶、树、旗帜压进 vec4 通道，后续渲染按语义… |
| #816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 5 | 参考 | 用 cubemap face 当 2D atlas 存 3D voxel field，可在 Shadertoy 中绕开没有 3D texture 的限制。；RGB 三通道可一次 … |
| #867 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | 5 | 参考 | 3D 体素坐标和 2D texel 坐标都先转成一维 index，能简化 pack/unpack 逻辑。；RGBA 四通道打包 x 方向相邻体素，可把 1024x1024 单 f… |

### 地形、山谷、沙漠与自然场景（2）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/后处理/色调映射。 本章目标仍然是：理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #554 Minecraft / 完整的程序化 Minecraft 体素渲染器 | 5 | 参考 | 体素世界可直接在整数格函数 map(c) 中生成，不必存完整地图。；DDA 遍历天然给出命中面法线，适合方块材质按面采样。；邻居占用查询可以做出低成本方块 AO，明显提升体积感。… |
| #720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap | 5 | 参考 | 把高度场和 mip/minmax 信息编码到 cubemap face 中，绕开普通 2D texture mip 结构不方便存自定义层级数据的问题。；先用粗 LOD 做“可能命… |

## 案例详解

### #940 Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page

- 原站：https://www.shadertoy.com/view/WdjfDG
- 深读：[doc](../../../deep-generated/shaders/WdjfDG-Isosurface_with_SSS.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_isosurface_sss_cubemap）
- 技术标签：半透明、次表面散射与有机材质、多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Shader 内应用、小游戏、GUI 与文字系统、体素_网格遍历、Cubemap、键盘、鼠标
- Pass/Input：pass buffer 2，common 1，cubemap 1，image 1；input cubemap 5，buffer 3，keyboard 1；预览 视觉可预览

**为什么读它**

一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。

**做法拆解**

这是 Common + Cube A + Buffer A + Buffer B + Image 的复杂体数据 shader。Common 里先定义 128^3 voxel 的打包方式：三个 page，每个 page 占 cubemap 的两个 face，每个 face 用 8x8 个 128x128 切片。vcubeFromLMN() / lmnFromVCube() 负责 world/voxel/cubemap 之间转换。 密度由 fDensity() 生成：当前启用的是 Mandelbulb distance estimation，distanceEstimation() 迭代 8 次，最后用 smoothstep(0.1, -0.1, dRaw) 转成体密度。Cube A 写两类数据：page 1 存密度，page 2 用 march() 从 voxel 朝光源积分，得到光穿透量 lightAmount。 Buffer A 读取 keyboard：A 只看 SSS，S 禁用 SSS，D 显示法线，F 显示深度/blur mask。正常情况下它调用 mainRender()：相机自动绕物体运动或由鼠标控制，hitSurface() 在体盒中步进寻找 density > D_SURF 的等值面，再用二分细化命中点。命中后用 getNormalInterp() 求密度梯度法线，用 getLightInterp() 从 cubemap page 2 三线性采样光穿透量，最后混合 SSS 颜色、Schlick 反射和 Blinn specular。 Buffer B 对 Buffer A 做竖向 blur；Image…

**独特亮点**

cubemap face 可被当作 3D voxel page 存储，适合在 Shadertoy 中实现体数据缓存。；先把密度和 light penetration 分 page 存储，再由最终渲染 pass 查询，可分摊复杂体积分。；density > threshold 的 level surface 命中后用二分细化，能得到比固定步长更稳定的表面。；用键盘切换 only SSS / no SSS / normal / depth，是复杂材质调试的好模式。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#837 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap、#896 Cube Castle / 程序化体素城堡生成器、#720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap、#816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场

**边界与注意**

- 本地预览标记为 visual-only，因为 cubemap feedback、page packing、keyboard debug 和多 buffer blur 都需要样本级验证。
- 128^3 voxel + 150 步 light march 的成本较高，实时性依赖 Shadertoy 的 cubemap pass 行为。
- 目前密度函数写死为 Mandelbulb；替换成其他体数据需要同时考虑 density、normal 和 light page。

### #837 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap

- 原站：https://www.shadertoy.com/view/WdlyWs
- 深读：[doc](../../../deep-generated/shaders/WdlyWs-Voxel_Cone_Tracing.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_voxel_cone_tracing）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、PBR、BRDF、粗糙度与金属度、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、体素_网格遍历、Cubemap、键盘、鼠标
- Pass/Input：pass buffer 1，common 1，cubemap 1，image 1；input buffer 3，cubemap 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个把 SDF 场景离散成体素 mipmap，再在最终 pass 中用 cone tracing 近似全局光照的 Shadertoy 工程样本。重点不在几何复杂度，而在“如何用 cubemap pass 当作 3D voxel texture 和 temporal mipmap 存储”。

**做法拆解**

这是 Common + Buffer A + Cube A + Image 的多 pass shader。Common 定义 SDF 场景、材质编号和相机辅助函数；场景里有地面、墙、棋盘发光面、旋转发光盒、重复球体和 glossy plane。TraceRay() 仍然用 SDF raymarch 找第一交点。 Buffer A 不是画面缓存，而是状态缓存：前几个像素存鼠标、视角向量、玩家位置和太阳方向。它读取 keyboard 纹理，WASD 移动，Shift 加速，, / . 调整太阳角度，鼠标拖动改视角。 Cube A 把 SDF 场景写成 64x40x64 体素和一组 mipmap。mainCubemap() 只在 cubemap 的正 z 面中打包数据：低区域是 LOD0，高区域是逐级 mip。Image pass 通过 SampleMip0..5() / VoxelFetch() 读取这个体素 mipmap，并用 Cone()、Cone60() 沿若干方向做 cone tracing，近似反射、漫反射间接光和天空补光。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 3:cubemap Cube A/previz cubemap<br>0:buffer Buffer A<br>2:texture noise/blue-noise texture | 0:4dfGRr | | Common | common | common.glsl | - …

**独特亮点**

用 cubemap 的 2D face 打包 3D 体素切片，可以绕开普通 2D buffer 不方便表达体数据的问题。；先 SDF raymarch 命中表面，再按材质分支选择 emissive、glossy reflection 或 diffuse cone tracing。；把相机/太阳状态写进 Buffer A 前几个像素，能让复杂 pass 共享交互状态。；多级 VoxelFetch() 让远距离 cone 采样天然变粗，减少锯齿和采样成本。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#940 Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page、#896 Cube Castle / 程序化体素城堡生成器、#969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果、#720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap

**边界与注意**

- 本地预览能力标记为 visual-only，因为该 shader 依赖 cubemap feedback、键盘交互和部分 previz cubemap 资源；实际质量需要专门抽检。
- 体素分辨率固定为 64x40x64，细节和漏光都受这个离散化限制。
- 代码和 pass 组织偏实验性，扩展场景时要同步维护 SDF、voxel packing、mip layout 和 cone sampling。

### #896 Cube Castle / 程序化体素城堡生成器

- 原站：https://www.shadertoy.com/view/DtBGzt
- 深读：[doc](../../../deep-generated/shaders/DtBGzt-Cube_Castle.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_procedural_voxel_castle_feedback）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、体素_网格遍历、鼠标、抗锯齿、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 7；预览 完整可预览

**为什么读它**

一个程序化体素城堡生成器。它先在 Buffer A/B 里生成建筑、窗户、树木和旗帜语义，再在 Buffer C 中用 voxel DDA、AO、DOF 和时间积累渲染成玩具模型般的城堡场景。

**做法拆解**

这个 shader 是典型多 Buffer 流水线：Common 放全局尺寸和 hash；Buffer A 生成并缓存城堡平面高度与交互状态；Buffer B 从高度图派生窗户、屋顶、树和旗帜信息；Buffer C 负责体素 DDA、AO、DOF、抗锯齿和历史帧积累；Image pass 只做最终 gamma/亮度输出。 Buffer A 的 run(pos) 会用随机矩形块叠加城堡楼层高度，并在少量像素中记录帧计数、鼠标状态和旗帜位置。点击或分辨率变化会触发新城堡生成。Buffer B 的 buildWindow 和 run 把高度字段转成建筑语义，决定哪里是窗、蓝色屋顶、树冠、旗杆和旗面。 Buffer C 的 scene 从 Buffer B 采样体素属性，castRay 用 DDA 在网格中前进，最多 600 次主光线步进，阴影用较短步数。voxelColor 根据体素类型给出城堡、屋顶、树、旗帜、地面和雪色；pass 叠加 AA jitter、DOF 镜头采样、AO 半球采样和上一帧颜色，形成较干净的成片。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Common | common | common.glsl | - | - | | Image | image | image.glsl | 0:buffer Buffer C | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer Buffer A self-feedback | 0:…

**独特亮点**

把场景生成数据写进低分辨率 Buffer，再由渲染 pass 采样，可避免每条光线重复生成复杂布局。；体素场景可以把高度、窗户、屋顶、树、旗帜压进 vec4 通道，后续渲染按语义着色。；DDA 适合格子建筑和体素物体，比普通 SDF march 更容易得到锐利直角边。；用历史帧计数控制 mix(oldColor, color, 1.0/frame)，能把 AO/DOF 的随机采样逐步收敛。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap、#940 Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page、#837 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap、#816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场

**边界与注意**

- 动态交互或重新生成城堡时需要重置积累，否则会出现历史帧残影。
- 建筑语义强绑定到固定 blockSize、blockHeight 和 Buffer 编码，扩展到其它建筑类型要先抽象数据布局。
- 源码中未看到明确授权，公开复用前需要回查页面和作者信息。

### #554 Minecraft / 完整的程序化 Minecraft 体素渲染器

- 原站：https://www.shadertoy.com/view/4ds3WS
- 深读：[doc](../../../deep-generated/shaders/4ds3WS-Minecraft.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_4）
- 技术标签：地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、高度场追踪、SDF_Raymarching、体素_网格遍历、纹理采样、色调映射
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个完整的程序化 Minecraft 体素渲染器。它用高度场和 hash 生成地形、树和云，再用整数格 DDA 沿射线逐块遍历，命中后按方块材质、面方向、阴影和邻居 AO 着色。

**做法拆解**

单 Image pass，思路是把 Minecraft 世界压缩成一个程序化 voxel DDA renderer。mapTerrain 用纹理噪声和 2D noise 生成高度场，并用 SEALEVEL 限制最低高度。map(c) 在整数格坐标上判断是否有方块：低于地形高度的是地面，哈希选出的格点长出树干和树冠，高空按 sin/noise 条件生成云。代码里还保留房子相关分支，但默认未开启。 castRay 是核心体素遍历。它从相机位置所在格开始，计算射线到三个方向格子边界的距离，每步进入最近的相邻格，最多走 MAXSTEPS=180。当 map 判断当前格有实体时，返回命中距离、方块坐标和命中的面方向。阴影/可见性用短版 castVRay 做，步数更少。 材质由 mapMaterial 和 getMaterialColor 决定。草、泥土、石头、木头、树叶、水、云都有不同的贴图坐标和颜色分支；面朝向也会改变采样方式。命中后根据法线构建面内 uv，再算漫反射、太阳阴影、背光、天空光和环境遮蔽。edges/corners 查询邻居占用，给方块边缘和角落增加 AO。 相机沿 path(t) 在地形上方飞行，路径会根据地形高度抬升，避免穿地。最后叠加雾、gamma 和 vignette，让硬边体素场景更接近完整游戏画面。

**独特亮点**

体素世界可直接在整数格函数 map(c) 中生成，不必存完整地图。；DDA 遍历天然给出命中面法线，适合方块材质按面采样。；邻居占用查询可以做出低成本方块 AO，明显提升体积感。；相机路径跟随高度场，是程序化地形 flythrough 的常用安全做法。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap、#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#238 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#469 Volumetric Stanford Bunny / 把 32 立方 Stanford Bunny 体素硬编码进 s...

**边界与注意**

- 世界内容是函数生成，缺少编辑、破坏、加载区块等游戏系统。
- 阴影步数短，主要是视觉提示，不是全局光照。
- 纹理依赖噪声输入，本地渲染要保证输入通道完整。

### #720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap

- 原站：https://www.shadertoy.com/view/csscD4
- 深读：[doc](../../../deep-generated/shaders/csscD4-Voxel_Terrain_Minmax_Traversal.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_texture_input）
- 技术标签：地形、山谷、沙漠与自然场景、高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、高度场追踪、SDF_Raymarching、体素_网格遍历、Cubemap
- Pass/Input：pass common 1，cubemap 1，image 1；input texture 5，cubemap 2；预览 完整可预览

**为什么读它**

Voxel Terrain Minmax Traversal 是一个把高度场压进 cubemap，并用 minmax mipmap/quadtree traversal 加速体素地形求交的复杂地形 shader。画面上是块状峡谷、草地、蓝天和云，但知识库里更值得索引的是它的数据组织方式：cubemap 不只是环境贴图，而是承载高度、标记和层级 minmax 的查询结构。它适合作为“体素地形加速结构”“高度场转体素渲染”“cubemap 作为 GPU 数据容器”的重点案例。

**做法拆解**

代码结构为 cubemap + image，复杂度为 high。Cube A 负责把高度信息和 minmax mip 层写进 cubemap，Image 再用这个 cubemap 做地形穿越、体素命中和最终着色。 主要技术归类应收敛为：voxel terrain、minmax mipmap traversal、quadtree traversal、height-field displacement、cubemap data storage、terrain shading、fake 2D clouds、voxel ambient occlusion、texture-driven material blending。 - GLSL 行数：1102 - GLSL 字节数：29339 - 主要函数名：ACESFilm, CatmullRomSpline, ReinhardExtLuma, SampleCubemapLod, SampleCubemapLodNearest, asign, cubeID, cubeIntersect, cubeNearest, cubePosToUV, cubeUVToPos, getCamPath, getCameraMatrix, getClouds, getLodSize, getVoxel, grad, hash11, hash12, hash13, hash22, hash23, hash33, henyeyGreenstein, intersectObject, linearTosRGB, luminance, mainCubemap, mainImage, map, noise,…

**独特亮点**

把高度场和 mip/minmax 信息编码到 cubemap face 中，绕开普通 2D texture mip 结构不方便存自定义层级数据的问题。；先用粗 LOD 做“可能命中”判断，再逐级细分到 voxel/cell 级别，可显著减少地形 ray traversal 的无效步进。；在高度场之上叠加 getVoxel 和 intersectObject，可以把连续高度图转成块状地形、草、特殊物件等混合表达。；体素 AO 可以用邻接块占用情况快速估计，比纯法线/噪声 AO 更贴合块状地形边缘。；远景云层不必总上体积积分；2D 云 + 假阴影 + 雾能在地形 shader 中提供足够空间层次。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#554 Minecraft / 完整的程序化 Minecraft 体素渲染器、#816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场、#157 Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验、#896 Cube Castle / 程序化体素城堡生成器

**边界与注意**

- 该 shader 依赖多张地形/细节纹理和 cubemap 预览资源，本地资源完整性会影响最终画面一致性；当前历史拉取中 cubemap 部分 face 曾出现过预览路径 404，需要渲染时再核对实际可用资源。
- 算法理解成本高，重点不在“复制视觉”，而在理解 minmax mip 层如何驱动 traversal。
- 如果要迁移到普通 WebGL/Three.js 工程，建议把 cubemap 数据结构重做成明确的 2D texture array 或多张纹理，调试会更直观。

### #816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场

- 原站：https://www.shadertoy.com/view/tsGXWm
- 深读：[doc](../../../deep-generated/shaders/tsGXWm-Asteroid_Debris.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_texture_input）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、星空、星云、行星与宇宙尺度、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，texture 1；预览 完整可预览

**为什么读它**

Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image pass 再通过 8 邻域插值读回并合成岩石距离场。知识库中它适合作为“GPU texture/cubemap 作为体数据缓存”“程序小行星场”“实时 raymarch 预计算距离场”的重点案例。

**做法拆解**

代码结构为 cubemap + image，复杂度为 high。Cube A 预计算并打包三种 3D 等值场，Image 用平滑 3D 读取重建距离场并 raymarch。 主要技术归类应收敛为：cubemap data packing、3D distance field atlas、voxel field precomputation、asteroid field raymarching、Voronoi/gradient noise rocks、trilinear interpolation from cubemap face、triplanar rock texture、bump mapping、space fog/glow。 - GLSL 行数：1096 - GLSL 字节数：42100 - 主要函数名：BlurTri, Voronoi, bumpSurf3D, calcAO, convertCoord, doBumpMap, fBm, fBm2, getView, gradN3D, hash33, hash33G, hash41, mainCubemap, mainImage, map, n3D, normal, path, rot2, smax, smaxExp, smin, sminExp, softShadow, tMap, tMapSm, tex3D, texMapSmooth, trace, tx - bufferReads: 0 - textureSamples: 0 - loops: 12 - noiseMentions: 42 - raymarchMentions: 2 - sdfMenti…

**独特亮点**

用 cubemap face 当 2D atlas 存 3D voxel field，可在 Shadertoy 中绕开没有 3D texture 的限制。；RGB 三通道可一次 texel read 取回多个场：低频密度、坑洼/中频 Voronoi、结构 mask 等。；昂贵 Voronoi/gradient noise 可在 Cube pass 初始化时预计算，Image pass 只做插值读取和组合。；用路径函数切出飞行隧道，既保证相机不撞岩石，又保留周围密集碎石。；体数据读取出来后仍可叠加三平面纹理和函数 bump，让低分辨率 voxel field 看起来更细。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap、#969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果、#867 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本、#554 Minecraft / 完整的程序化 Minecraft 体素渲染器

**边界与注意**

- 当前只使用一个 cubemap face 的一部分容量，作者也提到还有更高效的 packing 空间。
- texMapSmooth 每次 8 次 texel read，距离函数里重复调用会有成本；扩大体分辨率或增加场数量需要重新权衡。
- cubemap 预计算依赖初始化标记和上一帧内容，本地渲染器需要确认 cubemap feedback 行为与 Shadertoy 一致。

### #867 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本

- 原站：https://www.shadertoy.com/view/Wt33zH
- 深读：[doc](../../../deep-generated/shaders/Wt33zH-Geometric_Cellular_Surfaces.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_geometric_cellular_cubemap）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、体素_网格遍历、Cubemap、纹理采样、色调映射
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，texture 1；预览 完整可预览

**为什么读它**

一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。

**做法拆解**

这是 multi-pass shader，包含 Common、Cube A 和 Image。Common 定义 cubemapRes = vec2(1024)、dimsVox = vec3(160) 和一系列 2D/3D 坐标打包读取函数。核心思想是把 160x160x160 的体素场压进 cubemap 某个 face 的 RGBA 通道：x 维每 4 个体素对应一个 texel 的 4 个 channel。 Voronoi(p, rd) 在 Common 中实现 3D cellular field。它先找最近 cell point，再二次遍历邻居求到 cell border 的距离，并用 smooth minimum 得到圆滑边界。texMapSmoothCh() 从 cubemap 中按 8 个角采样并手动插值，解决体素场读取时的平滑问题。 Cube A pass 负责初始化 cubemap。funcFace0(p) 把 3D Voronoi isovalue 写入第一个 cube face 的四个通道；funcFace1(uv) 把一个 2D slice/邻域值写入第二个 face，用于背景墙面。mainCubemap() 通过 CubeFaceCoords(rayDir) 识别 face，首次运行时填充数据，并在第 5 face 的 w 通道记录分辨率作为初始化标记；后续帧直接回读已有 cubemap。 Image pass 用 surfFunc3D() 从 cubemap 读取 3D cellular surface，用 surfFunc2D() 读取 2D 面数据。map(p) 组合四类对象：球形银色…

**独特亮点**

3D 体素坐标和 2D texel 坐标都先转成一维 index，能简化 pack/unpack 逻辑。；RGBA 四通道打包 x 方向相邻体素，可把 1024x1024 单 face 提升到 160^3 级别。；初始化 pass 写入分辨率标记，可避免每帧重新计算体数据。；objID 在 map() 中缓存各对象距离，命中后可快速分材质。；预计算场不仅能用于表面距离，也能用于假反射、墙面纹理和颜色遮罩。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场、#720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap、#969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果、#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景

**边界与注意**

- Pass 结构复杂，依赖 cubemap 输出和回读；本地预览若 cubemap 初始化或 face 映射不一致，结果可能偏差。
- Metadata 中存在 cubemap 侧面历史 404 记录，当前本地只确认基础 cubemap seed 文件存在。
- 体素分辨率和手动插值决定细节上限，仍无法完全等同实时高精度 Voronoi 计算。

### #969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果

- 原站：https://www.shadertoy.com/view/XXscRs
- 深读：[doc](../../../deep-generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、Cubemap、音乐 FFT、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 1，common 1，image 1；input texture 2，buffer 1，cubemap 1；预览 完整可预览

**为什么读它**

Polar Grid Raymarch Traversal 是一个图像后处理或屏幕滤镜效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：1108 - GLSL 字节数：36650 - 主要函数名：BRDF, D_GGX, DpthFld, G1_GGX_Schlick, G_Smith, bokeh, calcAO, circleIntersect, cosDir, getGrid, hash11B, hash21, hash23, hash31, hm, mainImage, map, normal,…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场、#720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap、#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#793 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal/thumbnail.jpg

### #999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景

- 原站：https://www.shadertoy.com/view/W3V3zR
- 深读：[doc](../../../deep-generated/shaders/W3V3zR-Snub_Polygon_Raymarch_Traversal.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_snub_polygon_raymarch_traversal）
- 技术标签：SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、纹理采样、色调映射、Hash_随机
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

一个基于 snub polygon 镶嵌的 raymarch 城市场景。它把空间划分为非正交多边形单元，每个单元按噪声高度挤出成建筑或塔，再用 cell 边界约束步长来稳定遍历复杂镶嵌结构。

**做法拆解**

Common 提供多边形距离、八面体距离、hash 和旋转工具；Image pass 是主体。输入纹理通过 tex3D 做三平面采样，用来给地面和建筑表面增加颗粒材质。 df 和 map 是核心。代码把空间点折算到 snub 3,3,4,3,4 棱柱镶嵌的局部多边形单元中，得到单元 ID、边界距离和局部多边形点集。高度来自 hm(id)，多边形被 opExtrusion 挤出成柱体；部分单元再生成塔、尖顶或屋顶。rayLine/distLineS 用于计算到单元边界的距离，并用全局 gCD 限制 raymarch 步长，避免穿过 cell 边界漏检。 trace 最多 128 步，步长使用 min(d*.8, gCD)。命中后 render 计算法线、软阴影、AO、bump、边线和 fog，最后在 mainImage 做 tone mapping。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Common | common | common.glsl | - | - | | Image | image | image.glsl | 0:texture shared image texture | 0:4dfGRr |

**独特亮点**

对非规则 cell raymarch，不能只依赖 SDF 距离；用 cell crossing distance 限制步长可以减少穿透错误。；多边形 ID 驱动高度、塔楼概率和材质变化，是程序城市场景的核心控制点。；三平面纹理采样适合给程序几何快速增加粗糙表面，不需要 UV 展开。；AO、边线和远雾一起用，能让复杂多边形结构更容易读。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#554 Minecraft / 完整的程序化 Minecraft 体素渲染器、#894 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader、#568 Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素...、#797 Voxel Corridor / 以程序几何为核心的三维 shader

**边界与注意**

- map 同时负责 cell 归属、建筑生成、材质 ID 和步长限制，后续维护难度较高。
- 动态路径固定在 path(z)，如果改成自由相机，需要重新检查 traversal 稳定性。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #568 Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素...

- 原站：https://www.shadertoy.com/view/4djGWR
- 深读：[doc](../../../deep-generated/shaders/4djGWR-Rounded_Voxels.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、体素_网格遍历、纹理采样、视频输入
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个混合 voxel DDA 与 cell 内 SDF 的圆角体素 renderer。它先用整数网格快速找到被占用 voxel，再在当前 cell 中 raymarch 圆角盒距离场，让每个方块拥有圆润边缘、局部法线和更丰富的光照。

**做法拆解**

单 Image pass，源码说明思路是“regular voxel renderer + cell 内距离场”。map(c) 先在整数体素坐标上决定该 cell 是否存在：高度来自 iChannel0 纹理，沿相机 path 附近压低形成通道，还会从 iChannel2 采样额外高度扰动。返回值 h - p.y 大于 0 表示该 voxel 被占用。 castRay 是整数网格 DDA。它沿射线进入一个个 voxel cell，一旦 map(pos)>0，先求 ray 与当前 cube 的精确入口距离，再在 cell 局部坐标里调用 map2 做几步内部 SDF march。map2 是圆角盒距离场，圆角半径由 hash31(pos) 控制，所以每个 voxel 的圆润程度不同。命中后返回距离、voxel 坐标和进入面。 阴影 castShadowRay 也分两段：前几步对占用 cell 做内部圆角 SDF 细查，后面用粗 voxel 占用快速判断遮挡。render 对命中点取局部法线，用 LIG_SAMPLES 个半球采样估计来自周围发光 voxel 的间接光和 specular response。发光颜色由 getVoxelColor(vos) 的 hash、sin 闪烁和高度决定。 材质混合了 voxel 自发光、纹理采样、triplanar texture、AO/visibility、specular 和雾。主函数用多次 VIS_SAMPLES 做 Monte Carlo 抖动抗锯齿/运动采样，相机沿 path(time) 在体素空间飞行，并有 VR 入口。

**独特亮点**

体素 DDA 负责宏观加速，cell 内 SDF 负责微观形状，这是硬 voxel 到软 voxel 的有效桥接。；阴影可先细查少量近处 voxel，再用粗占用判断远处遮挡。；周围发光 voxel 的半球采样能低成本模拟局部 GI。；每个 cell 用 hash 控制圆角半径和材质，可让规则网格不显得重复。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#894 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader、#554 Minecraft / 完整的程序化 Minecraft 体素渲染器、#797 Voxel Corridor / 以程序几何为核心的三维 shader

**边界与注意**

- 源码包含严格限制声明，本条仅作为个人理解资料，不作为训练候选。
- 多重 Monte Carlo 与光照采样成本高，低质量模式才适合实时预览。
- 依赖多个纹理通道，输入不完整会改变地形和材质。

### #894 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader

- 原站：https://www.shadertoy.com/view/mltyDX
- 深读：[doc](../../../deep-generated/shaders/mltyDX-2D_SDF_Quadtree_Prisms.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：4 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_quadtree_sdf）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、2D SDF 图形、体素_网格遍历、Cubemap、纹理采样
- Pass/Input：pass image 1；input texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个 quadtree 方格棱柱 raymarch shader。它把二维 SDF 方块按 quadtree 规则细分，再挤出为不同高度的 3D prism，并用 cell-boundary 距离限制步进，是学习“网格结构 + SDF raymarch + 准遍历”的高价值样本。

**做法拆解**

这是 single image pass。核心不是常规 voxel traversal，而是在 raymarch 的距离函数里同时计算 quadtree cell 与 cell 边界距离，形成“准遍历”。 关键路径： - hm(p) 用旋转的 2D box SDF 生成高度图，同时把结果写入全局 gBx 供颜色使用。 - getGrid(p, sc) 从基础尺度 GSCALE 开始，根据 hm(ip) 决定是否继续细分，最多二级 quadtree，并返回局部坐标和 cell ID。 - map(q3) 用 getGrid() 得到当前 cell，把 sBoxS() 的 2D 方形距离通过 opExtrusion() 拉成棱柱。它还计算到下一条 cell 边界的距离 gCD，让 raymarch 不会在跨 cell 时过冲。 - rayMarch() 每步使用 t += min(d*.9, gCD)，结合 iq 的 edge desparkle trick，在方格边界处减少闪烁和漏步。 - render() 保存命中时的 cell 尺寸、局部坐标、ID 和 gBx，再做顶面/侧面材质、三平面贴图、cubemap 反射、边缘线、soft shadow 和 AO。 - mainImage() 相机沿 z 方向缓慢推进，CAM_Z = 1./3.，并用 fbm 轻微扭曲 ray 方向，让方格通道更有动态感。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:t…

**独特亮点**

距离场如果跨 cell 容易出错，可以在 map() 里额外返回到 cell 边界的距离，raymarch 时取 min(distance, cellBoundary)。；用全局变量缓存命中 cell 的局部坐标、尺寸和 ID，可以把几何信息带到 shading 阶段做边缘线和材质分面。；顶面与侧面可以通过法线主轴判断，再套不同配色逻辑。；cubemap 反射可以给抽象几何增加空间感，不需要真实环境模型。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#568 Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素...、#797 Voxel Corridor / 以程序几何为核心的三维 shader、#554 Minecraft / 完整的程序化 Minecraft 体素渲染器

**边界与注意**

- getGrid() 只有有限层级细分，不是通用可扩展 quadtree 数据结构。
- 几何由 shader 中的高度函数实时生成，没有持久化网格或编辑接口。
- 全局状态较多，改 raymarch 或 shading 时要注意 gSc/gP/gID/gCD/gBx 的更新顺序。

### #194 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader

- 原站：https://www.shadertoy.com/view/WtSfWK
- 深读：[doc](../../../deep-generated/shaders/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：4 / 进阶，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、2D 形状函数、mask 与抗锯齿、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、体素_网格遍历、纹理采样、Blur_Gaussian_Bokeh
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个展示 3D 六边形网格 ray traversal 的 shader。它把场景看成高度不同的六棱柱阵列，射线按出口面逐格穿过 hex cell，并用解析环境遮蔽给柱体接缝和高度差增加立体感。

**做法拆解**

这个 shader 的核心不是“画六边形”，而是 3D 六边形网格的高效遍历。hexagonID 和 hexagonCenFromID 在整数坐标里定位当前 hex cell，map 给每个 cell 一个随时间变化的高度。castRay 从射线起点所在 hex cell 开始，预先计算三组侧面法线和顶部方向的交点参数，然后每次只检查当前六棱柱；如果没命中，就根据最近的出口面把 cell ID 移到下一个六边形。 这样每个格子只访问一次，而且顺序正确，比在整个空间做普通 raymarch 稳定。着色阶段还有 calcOcclusion：它用周围面片对当前点的 solid angle 贡献近似解析 AO，castShadowRay 用同样思路做简化阴影。最终材质只是在这个遍历算法上附加木纹、随机色块、镜面和雾化。

**独特亮点**

六边形网格可在整数 ID 空间中遍历，避免固定步长 raymarch。；对规则棱柱，直接求入口/出口面比 SDF marching 更快。；相邻格子的顶面和侧面可用于解析 AO，移动端也能保持稳定。；材质随机色块可以由 cell ID hash 派生，不需要额外纹理表。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#238 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#793 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...、#839 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果

**边界与注意**

- 源码头部明确禁止托管、再分发、商业/非商业项目使用和 AI 训练；这里只能作为本地理解资料，后续训练或发布必须排除。
- 算法服务规则六边形柱网，不适用于任意网格。
- 高度函数是示范用程序波形，不是外部地形数据。

### #793 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...

- 原站：https://www.shadertoy.com/view/7ds3zB
- 深读：[doc](../../../deep-generated/shaders/7ds3zB-Sphere_of_cubes.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_grid_traversal）
- 技术标签：相机射线与解析几何求交、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、体素_网格遍历、纹理采样、视频输入、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Sphere of cubes 是一个用网格穿越算法渲染“球形体素块阵”的小型 ray tracing 样本。它先用解析球体裁剪射线范围，再在规则立方体网格中逐格前进，找到第一个中心落入球体内部的立方体并按命中面轴上色。适合学习 DDA/grid traversal、体素占用判断和无需 SDF 的程序几何求交。

**做法拆解**

代码结构为单 Image pass，无外部输入，复杂度 medium。它不是 SDF sphere tracing，而是“包围球求交 + 规则网格 DDA 穿越 + 体素占用判断”的显式 ray tracing。 主要技术归类为：analytic ray tracing、voxel/grid traversal、sphere clipping、procedural geometry、face-axis coloring、cheap contact/edge darkening。 - GLSL 行数：182 - GLSL 字节数：5464 - 主要函数名：camera, launch, intersect_sphere, step_forward, mysmoothstep, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 核心链路： - camera / launch 建立一个传统 pinhole camera，视点固定在球体斜上方，朝向原点。 - intersect_sphere 先和半径为 1 的包围球…

**独特亮点**

对规则体素世界，DDA 穿越比逐步 raymarch 更直接，步数和穿过的 cell 数相关。；先用包围球求出 t/max_t，可以把网格遍历限制在物体附近。；用命中面轴直接编码颜色，适合做几何调试和教学可视化。；体素邻居查询可以作为廉价 AO/接缝暗化，不必引入完整光照模型。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#194 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader、#969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果、#238 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#894 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader

**边界与注意**

- 这是解析几何教学，不是物理材质或真实体素渲染器。
- 循环最多 50 步，体素过细或视角改变后可能漏穿复杂路径。
- 只有包围球内的二值占用，没有法线连续性、软阴影或真实光照。

### #839 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...

- 原站：https://www.shadertoy.com/view/4sB3D1
- 深读：[doc](../../../deep-generated/shaders/4sB3D1-Lanterns.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_grid_lanterns_restricted）
- 技术标签：相机射线与解析几何求交、法线、阴影、AO 与基础光照、火焰、极光、闪电、等离子与能量线、解析几何求交、体素_网格遍历、Blur_Gaussian_Bokeh、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个使用 2D grid DDA 加速程序化灯笼场景的 raytracing 示例。每个格子隐式生成一盏灯，射线按格子遍历，只测试当前格子的球/杆，再用邻域解析公式近似 AO 和发光贡献。

**做法拆解**

单 Image pass。makeSphere(pos) 用 grid cell 坐标 hash 出每个灯笼的位置、高度、半径和轻微动画；同一个 cell 还通过 makeColor() 和 makeEmission() 生成材质颜色和间歇发光强度。 castRay(ro, rd) 是性能核心：它在 xz 平面上做 2D DDA grid traversal，最多走 24 个 cell。每个 cell 只测试一个 procedural sphere 和一个竖直 cylinder/stem。命中后返回 vec4(distance, hitType, cellX, cellZ)，hitType 区分球、杆和地面。 着色阶段先计算命中物体的法线和材质，再混合两类遮蔽：一类是根据高度/法线的 procedural occlusion，另一类是 occSphere() 对邻近 cell 球体的解析 ambient occlusion。直接光照不是 shadow ray，而是 emmSphere() 对周围 8 邻域和本 cell 的发光球进行解析贡献累积。主函数还根据 HW_PERFORMANCE 在 2 和 8 个 VIS samples 间切换，并加入 DOF/镜头路径。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - |

**独特亮点**

无限/大规模重复对象场景可以用 grid traversal，只生成当前访问 cell 的几何。；将 cell id 作为随机种子，可让物体位置、大小、颜色和发光保持稳定。；周围格子的球体可用解析 AO/lighting 近似，避免发射大量 shadow rays。；HW_PERFORMANCE 控制采样数，适合给复杂 shader 做质量/性能分级。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#194 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader、#238 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#553 A lot of spheres / 用规则网格加速的动态球体光线追踪 shader、#793 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...

**边界与注意**

- 版权限制非常强，只应作为学习和引用 URL 使用；不要复制、改作、训练或直接集成。
- 光照是 shadowless 的解析近似，真实遮挡和全局光照都被省略。
- 每个 cell 只有一盏灯，结构规则性较强，变化主要来自 hash。

### #843 Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景

- 原站：https://www.shadertoy.com/view/MlfGR4
- 深读：[doc](../../../deep-generated/shaders/MlfGR4-Voxel_Pac-Man.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_voxel_pacman）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、体素_网格遍历、鼠标、Bloom_Glow、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景。代码用 SDF 拼出 Pac-Man、gum、地面和 ghost，再用特殊追踪器在靠近表面时切入 voxel cell 检查，得到像素游戏角色变成三维方块体的效果。

**做法拆解**

单 Image pass，无外部资源。distScene(p, out P) 构造场景距离和材质色相：Pac-Man 主体用球壳、眼睛和嘴部平面组合；gum 用沿 z 方向重复的球；ground 用余弦波地面；ghost 用球壳、眼睛和底部波浪裁切。返回的 vec2(d, hue) 同时表示距离和颜色类别。 dist(inout p, ray, voxelized, rayLengthMax) 是核心追踪器。它既能按普通 SDF sphere tracing 前进，也能在进入体素模式时检查当前 voxel、计算到下一个 voxel 边界的距离，并在 cell 内用 distVoxel(fract(p+.5)-.5) 渲染圆角小方块。这样同一套场景可以在 smooth 和 voxel 两种视觉之间切换。 mainImage 根据时间生成 modeVoxel、mode3D 和 modeSwitch，形成二维/三维、平滑/体素之间的过渡；鼠标可在 3D 模式下调整 yaw/pitch。命中后用 normal、diffuse/specular、阴影追踪和距离 fade 着色，并用 glowCounter 根据 march 次数叠加橙色 glow。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

distScene 返回距离 + hue，可以把材质类别压进一个 vec2，适合短代码场景。；在 SDF 距离小于半个体素对角线时再进入 voxel 检查，能减少全程 DDA 的成本。；时间驱动的 modeVoxel 和 mode3D 可让同一 shader 演示多种渲染模式。；glowCounter 用 march 调用次数估算 glow，简单但能增强体素能量感。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#797 Voxel Corridor / 以程序几何为核心的三维 shader、#20 Voxel Edges / 体素边缘检测 shader、#940 Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page、#896 Cube Castle / 程序化体素城堡生成器

**边界与注意**

- 场景是 fan art 方向，公开复用需要额外注意角色/IP 风险。
- 体素模式和 smooth 模式共用很多全局宏，扩展新角色前需要先理清距离函数组合。
- MOUSE 交互只在本地查看器支持鼠标输入时完整可见。

### #946 Sparse grid marching / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/XlfGDs
- 深读：[doc](../../../deep-generated/shaders/XlfGDs-Sparse_grid_marching.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：3 / 教程，优先级 93
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、空间重复、镜像、折叠与分形距离估计、解析几何求交、SDF_Raymarching、fBM_多层噪声、分形_空间折叠、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Sparse grid marching 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、fractal iteration / folding、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 bg、bnoise、bump、cc、cells 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading。 - GLSL 行数：280 - GLSL 字节数：6861 - 主要函数名：bg, bnoise, bump, cc, cells, dBox, flare, hash, hash13, mainImage, map, maptex, maptex2, march, mm2, normal, rotx, roty, shade, slength, tetra - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 8 - raymarchMentions: 2 - sdfMentions: 6 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 bg、bnoise、bump、cc、cells、dBox 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；体素、网格遍历与离散空间：理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。；技术实现/几何生成/解析几何求交

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#894 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader、#58 Cubescape / 音乐响应的圆角方块地景 shader、#969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果、#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000117-XlfGDs-Sparse_grid_marching/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 bg、bnoise、bump、cc、cells、dBox 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #238 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...

- 原站：https://www.shadertoy.com/view/4dSGW1
- 深读：[doc](../../../deep-generated/shaders/4dSGW1-Grid_of_Cylinders.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：4 / 进阶，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、体素_网格遍历、纹理采样、抗锯齿
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个用 2D regular grid 作为加速结构的无限圆柱地形 raytracer。它沿射线在 xz 网格中 DDA 前进，每格只与当前柱体求交，首次命中即停止，从而高效渲染大量高度不同的圆柱阵列。

**做法拆解**

这不是对所有圆柱逐个 brute force。map(vec2 p) 从纹理高度图和噪声纹理得到当前网格单元的柱高。raycast(ro, rd) 先在 xz 平面上做 DDA 网格遍历，每到一个 cell，只测试这个 cell 内的 capped cylinder：侧面用圆柱二次方程相交，顶盖用平面相交。找到第一个有效命中后立即停止。 阴影 castShadowRay 也用同样的 2D 网格遍历，只是步数更少。render 根据命中是侧面还是顶盖计算法线，用 texcyl 做圆柱纹理投影，再用邻近柱高估计 occlusion、直射光、背光、rim 和雾。相机沿 cameraPath 在无限柱阵上方飞行。

**独特亮点**

对规则重复物体，可先在 2D 网格中遍历 cell，再只测试当前 cell 的局部几何。；顶盖/侧面命中类型可以直接驱动法线和材质差异。；邻近高度差能便宜地估算柱阵的局部遮蔽。；同一加速结构可复用于主射线和阴影射线。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#194 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader、#554 Minecraft / 完整的程序化 Minecraft 体素渲染器、#793 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...、#839 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...

**边界与注意**

- 源码有非常严格的作者声明：不能托管、分发、商用或非商用项目使用，也不能用于训练 AI 模型；本记录只做本地理解和技法说明。
- 适用于规则网格里的局部几何，不适合任意散乱物体。
- 高度来自纹理输入，换数据后画面语义会完全变化。

### #401 Branchless Voxel Raycasting / branchless DDA 体素 raycaster

- 原站：https://www.shadertoy.com/view/4dX3zl
- 深读：[doc](../../../deep-generated/shaders/4dX3zl-Branchless_Voxel_Raycasting.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：3 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、体素_网格遍历、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 branchless DDA 体素 raycaster。它把体素遍历中的“选择下一个轴”改写成向量 mask 运算，减少 GPU 上的分支分歧，并用程序体素场渲染灰白方块通道。

**做法拆解**

单 Image pass，无外部资源。mainImage 构造相机射线，计算 mapPos、deltaDist、rayStep 和 sideDist，随后进入最多 MAX_RAY_STEPS 的体素遍历。getVoxel 用程序函数决定当前体素是否占用。 关键点是分支消除：传统 DDA 用 if 判断下一步沿 x/y/z 哪个轴推进，这里用 mask = lessThanEqual(sideDist.xyz, min(sideDist.yzx, sideDist.zxy)) 之类的向量比较选出最小轴，再用 mask 同时更新 sideDist 和 mapPos。

**独特亮点**

DDA 的状态核心是当前格子、每轴步长、每轴到边界距离和步进方向。；用向量 mask 代替 if，可以让三轴选择更适合 SIMD/GPU 执行。；灰模体素场适合单独验证 traversal，再逐步加材质和光照。；这个条目可作为 voxel raycasting 与 SDF raymarching 的对照。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#194 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader、#793 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...、#238 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...、#748 Outline #1: Voxel tunnel / 程序视觉效果与 shader 技法

**边界与注意**

- 当前示例只展示占用体素，没有纹理、AO 或复杂光照。
- branchless 写法可读性低于传统 if DDA。
- 性能收益依赖硬件和编译器，实际项目中仍需 profiling。

### #469 Volumetric Stanford Bunny / 把 32 立方 Stanford Bunny 体素硬编码进 s...

- 原站：https://www.shadertoy.com/view/MdlyDs
- 深读：[doc](../../../deep-generated/shaders/MdlyDs-Volumetric_Stanford_Bunny.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、体素_网格遍历、纹理采样、色散_RGB Shift、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把 32 立方 Stanford Bunny 体素硬编码进 shader 的体积散射示例。它通过 bit-packed occupancy、噪声侵蚀、包围盒裁剪和体积阴影，在单 pass 中做出带地面投影的半透明兔子云。

**做法拆解**

单 Image pass，输入一张地面纹理。核心数据是 packedBunny[1024]，每个 uint 用 32 个 bit 存一列体素密度，组合成 32^3 的 bunny volume。sampleBunny 把世界坐标映射到体素坐标，默认做手写三线性过滤；注释里也说明某些平台需要把 VOLUME_FILTERING_NEAREST 打开。 getDensity 在 bunny occupancy 上叠加 linearRandFBM 噪声侵蚀。主渲染先用 cube 求相机光线和体积包围盒的 near/far，再以 0.01 步长积分体积。每个 sample 会沿光源方向调用 getShadowTransmittance 估算体积阴影，并用 Frostbite 风格的改进散射积分更新 scatteredLuminance 和 transmittance。地面部分单独用纹理和纹理差分法线渲染，再被体积透射和散射混合。

**独特亮点**

小体素资产可以用 bit-packed uint 数组直接塞进 shader，适合演示固定 volume。；体积 raymarch 先求包围盒 near/far，可以避免在空空间浪费步数。；密度采样、光源透射、视线透射要分层写，调参会清楚很多。；地面先渲染，再用 transmittance * surface + scattered 合成，是体积和实体场景混合的基础模式。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#554 Minecraft / 完整的程序化 Minecraft 体素渲染器、#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#568 Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素...、#894 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader

**边界与注意**

- 巨大的常量数组对编译器和驱动都敏感，原作者也标注了平台兼容问题。
- 单 pass 同时做体积、阴影和地面，步数高，移动端风险较大。
- bunny 数据是固定资产，泛化到任意模型需要外部 3D texture 或预处理管线。

### #553 A lot of spheres / 用规则网格加速的动态球体光线追踪 shader

- 原站：https://www.shadertoy.com/view/lsX3WH
- 深读：[doc](../../../deep-generated/shaders/lsX3WH-A_lot_of_spheres.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_4）
- 技术标签：相机射线与解析几何求交、法线、阴影、AO 与基础光照、解析几何求交、体素_网格遍历、Hash_随机、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用规则网格加速的动态球体光线追踪 shader。它在每个空间格里用 hash 生成静态球和跳动的发光球，射线用 DDA 穿格，只解析测试经过格子的球体，再叠加点光、阴影和一次反射。

**做法拆解**

单 Image pass，核心是一个带网格遍历的简化光线追踪器。静态球体按 GRIDSIZE=8 落在地面网格里，getSphereOffset 用 hash 给每个格子稳定生成偏移，getSpherePosition 决定静态球位置和半径。移动球由 getMovingSpherePosition 生成，y 坐标使用 abs(4*t*(1-t)) 做抛物线起落，既是可见球体，也是彩色点光源。 trace 先求与地面的交点，再用类似 voxel DDA 的方法沿射线穿过网格格子。它维护当前格子原点、射线倒数、下一格边界距离，并用 step(dis.xyz, dis.zyx) 判断下一步跨越哪个轴。每进入一个格子，就解析测试该格中的移动发光球和静态球，保留最近命中。这样不需要遍历所有球体，只检查射线经过的少量格子。 着色阶段把材质分成地面、发光球和普通球。地面与普通球都会遍历命中点附近 3x3 格的移动发光球作为光源，并对地面额外测试附近静态球阴影。发光球颜色来自格子 hash，并加入与法线相关的亮度。最后还有一次反射追踪，地面使用 Fresnel 风格的弱反射，球体反射更强。 相机沿 z 方向持续飞行，x/y 方向轻微摆动。场景看起来有大量球体，但每帧实际是用网格哈希和 DDA 把无限重复空间裁成局部查询问题。

**独特亮点**

对大量程序化实例，可用格子 hash 生成对象，并用 DDA 只访问射线穿过的格子。；移动实例和灯光可以共用一套位置生成函数，让动态效果与照明一致。；小范围邻域光照比全局遍历更适合 Shadertoy 这类实时场景。；先求地面交点再进入格子遍历，可以给开放场景提供稳定的最大距离。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#839 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#194 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader、#793 Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...、#238 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...

**边界与注意**

- 加速结构固定为规则网格，对非均匀分布或大尺寸对象不够通用。
- 阴影只检查局部邻域，远距离遮挡不会参与。
- 反射只有一次，主要服务视觉丰富度而不追求物理准确。

### #157 Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验

- 原站：https://www.shadertoy.com/view/dtVSzw
- 深读：[doc](../../../deep-generated/shaders/dtVSzw-Hybrid_SDF-Voxel_Traversal.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：生成记录，待确认深度（reviewed_code_preview_failed）
- 技术标签：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、体素_网格遍历、鼠标、纹理采样
- Pass/Input：pass common 1，image 1；input texture 3，volume 1；预览 完整可预览

**为什么读它**

一个混合 SDF 与体素 DDA 的遍历实验：远离表面时用 sphere tracing 快速推进，接近表面后切换到体素格遍历，并在命中后用三平面贴图、生物群落混合、水面反射和雾完成地形着色。本地预览目前缺少对其 volume 通道的兼容，截图不能代表真实效果。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

Image + Common 两个 pass。map 用体积噪声 iChannel1 生成基础距离场，再用 smax 限制高度并挖出沿相机路径前进的圆形隧道。水面、地貌纹理、生物群落和雾是在命中后叠加的 shading，不是独立几何。 核心是 trace：在普通模式下，它先用 sphere tracing 快速向前跳步；当距离小于一个体素包围半径 VOXEL_SIZE * sqrt(3) 时，切换到 voxel traversal。进入体素模式后，代码在网格中心 vpos 上采样 SDF，用 DDA 的 t2 比较找出下一条穿出的体素面；如果 d < 0 就命中体素，如果远离表面超过包围半径并且已经走过几个体素，就退出体素模式回到 sphere tracing。 这个设计的重点不是“把 SDF 变成方块”，而是用 SDF 给 DDA 提供接近表面的进入点。远处走大步，近处走格子，因此可以得到体素感的命中法线和更稳定的遍历，同时避免纯体素从相机一路扫格子的高成本。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 SDF 的距离值判断何时从连续 raymarch 切换到离散体素遍历。；在 DDA 中用 min(t2.x,t2.y,t2.z) 选择下一次跨越的体素面，并把跨面方向直接作为体素法线。；远距离走 SDF、近距离走 voxel，可以给“程序地形 + 方块化细节”提供一个中间方案。；三平面贴图、biome mask、水面法线和雾可以作为命中后的独立材质层，和遍历算法解耦。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#554 Minecraft / 完整的程序化 Minecraft 体素渲染器、#720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap、#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#238 Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形...

**边界与注意**

- 本地渲染失败，原因大概率是 volume texture 与本地预览器的 sampler 类型不匹配。
- 技术重点在 traversal，视觉数据暂时不能作为可靠截图样本。
- 依赖 volume 通道和多张贴图，迁移时要先保证资源类型、采样器和 WebGL 版本一致。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #244 Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster

- 原站：https://www.shadertoy.com/view/4sfGWX
- 深读：[doc](../../../deep-generated/shaders/4sfGWX-Wolfenstein_3D.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：纹理、Cubemap、视频与外部媒体、2D 形状函数、mask 与抗锯齿、解析几何求交、体素_网格遍历、纹理采样、视频输入、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯程序贴图的 Wolfenstein 3D raycaster。它在 2D 网格里行进射线，命中墙、门或 sprite 后用手写图形函数实时生成低分辨率材质，复现经典 FPS 走廊、门板、木墙和旗帜效果。

**做法拆解**

这个 shader 的重点是 textureless：getMaterialColor 用大量 onRect、onCircle、onLine、bevel 和 hash 直接生成砖墙、蓝门、木墙、门框、旗帜等材质图案，没有外部贴图。getObjectColor 用同类 2D 图形函数生成灯等 sprite。 空间结构由 isWall、isDoor、isObject 和 map 在 2D 网格上判断。castRay 沿 xz 平面做格子穿越，遇到墙或门后用命中面法线和局部 uv 调用 getColorForPosition，对象则用 intersectSprite 做 billboard 相交。path 让相机按房间节奏移动。

**独特亮点**

早期 raycaster 可用 2D 网格 DDA + 局部 uv 材质函数实现。；低分辨率纹理可以完全由 onRect/onLine/onCircle 等屏幕图形函数生成。；sprite 物体可用 billboard 线段相交，不必建模。；最后做量化/抖动能强化 8-bit/早期 3D 风格。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#194 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader、#469 Volumetric Stanford Bunny / 把 32 立方 Stanford Bunny 体素硬编码进 s...、#554 Minecraft / 完整的程序化 Minecraft 体素渲染器、#816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场

**边界与注意**

- 源码标注 CC BY-NC-SA 4.0。
- Wolfenstein 3D 属于 id Software 既有游戏 IP，公开复用画面元素需注意。
- 适合复古 raycaster 学习，不是现代 3D 场景管线。

### #265 Descent 3D / 基于 grid marching 的程序化霓虹城市俯冲 shader

- 原站：https://www.shadertoy.com/view/wdfGW4
- 深读：[doc](../../../deep-generated/shaders/wdfGW4-Descent_3D.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、体素_网格遍历、Bloom_Glow、Hash_随机、Value_Perlin_Simplex 噪声、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于 grid marching 的程序化霓虹城市俯冲 shader。它用哈希生成楼块高度、窗带和竖向招牌，用 DDA 穿越城市格子求交，再叠加紫蓝雾和水平光束，形成高速下降穿楼群的赛博夜景。

**做法拆解**

castRay 是核心，它从相机所在 block 开始，用 3D grid marching/DDA 穿过楼群格子，返回命中距离、建筑高度偏移和命中的面向。楼的位置和高度来自 hash/noise，因此城市没有模型数据。命中后 window 根据局部坐标和高度生成横向窗带，addSign 依据楼块 hash 随机挂出发光广告牌。 环境氛围由距离雾和水平光束叠加。addLight 在多个高度平面上计算穿过城市的彩色光带，主函数把四个方向的光束加回画面，再用雾色混合远处楼群。顶部的 FAST_DESCENT 与 BLACK_AND_WHITE 是两个可选模式，说明作者把这个 shader 当作 Descent 2D 版本的 3D 扩展实验。

**独特亮点**

城市楼群适合用网格 DDA 求交，比逐个 box raymarch 更直接。；楼块 hash 可以同时驱动高度、窗色、招牌出现概率和广告样式。；多个固定高度的光束能快速增强城市体积感。；可选宏保留不同速度/调色版本，方便后续批量实验。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#839 Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr...、#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#816 Asteroid Debris / 用 cubemap face 预计算 3D 距离场、#969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果

**边界与注意**

- 源码中未看到明确许可声明。
- 几何主要是格子楼块，不适合归为自由形态建筑建模。
- 画面强依赖雾和霓虹调色，换色后识别度会下降。

### #797 Voxel Corridor / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/MdVSDh
- 深读：[doc](../../../deep-generated/shaders/MdVSDh-Voxel_Corridor.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：4 / 核心，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、体素_网格遍历、音乐 FFT、纹理采样、视频输入
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Voxel Corridor 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、Voronoi / cellular、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 brick、brickMorter、brickShade、bumpSurf3D、calcVoxAO 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；voronoi-cellular: Voronoi / cellular；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：441 - GLSL 字节数：14612 - 主要函数名：brick, brickMorter, brickShade, bumpSurf3D, calcVoxAO, doBumpMap, mainImage, map, path, rot2, tex3D, voxShadow, voxelAO, voxelTrace - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 1 - raymarchMentions: 1 - sdfMentions: 14 - lightingMentions: 20 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/95b90082f799f48677b4f206d856ad572…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#894 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader、#568 Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素...、#554 Minecraft / 完整的程序化 Minecraft 体素渲染器

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000132-MdVSDh-Voxel_Corridor/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 brick、brickMorter、brickShade、bumpSurf3D、calcVoxAO、doBumpMap 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #58 Cubescape / 音乐响应的圆角方块地景 shader

- 原站：https://www.shadertoy.com/view/Msl3Rr
- 深读：[doc](../../../deep-generated/shaders/Msl3Rr-Cubescape.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、解析几何求交、SDF_Raymarching、体素_网格遍历、音乐 FFT、纹理采样、Hash_随机
- Pass/Input：pass image 1；input music 1，texture 1；预览 完整可预览

**为什么读它**

一个音乐响应的圆角方块地景 shader。它把世界分成 2D 网格，每格根据 hash 和音频生成不同高度/材质的 rounded cube，渲染时先 DDA 穿格，再在单元内 raymarch 方块，最后加纹理、阴影和光照。适合学习 grid DDA 与 cell 内 SDF 混合、音频驱动几何和 VR 兼容渲染。

**做法拆解**

单 Image pass，输入 texture 和 music。mapH 根据 2D cell 位置和音频频段生成每个格子的高度、材质/随机值；trace 先在 xz 平面的规则网格中做 2D DDA 遍历，找到可能命中的 cell，再在 cell 内对 rounded box 做 raymarch。这比全场景盲目 raymarch 高效。 命中后 calcNormal、softshadow、doLighting 计算光照；texcube 三平面采样给方块表面加材质纹理。代码还提供 mainVR，可用于 VR 入口。

**独特亮点**

大量重复 SDF 物体可先用 DDA 找 cell，再局部 raymarch。；每格高度受音乐频段影响，能做结构化音频反应。；texcube 适合给程序方块快速加木/石材质。；mainVR 说明这种格子场景很适合沉浸式视角。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果、#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#894 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader、#946 Sparse grid marching / 以程序几何为核心的三维 shader

**边界与注意**

- 场景结构局限于规则网格。
- 音频影响主要在高度/节奏，不是完整音乐分析。
- 方块材质和布局依赖固定 hash 规则。

### #748 Outline 1: Voxel tunnel / 程序视觉效果与 shader 技法

- 原站：https://www.shadertoy.com/view/MscBRs
- 深读：[doc](../../../deep-generated/shaders/MscBRs-Outline_1_Voxel_tunnel.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：2 / 案例，优先级 87
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、体素_网格遍历、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Outline #1: Voxel tunnel 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 de、mainImage、path、r2d 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading。 - GLSL 行数：110 - GLSL 字节数：3046 - 主要函数名：de, mainImage, path, r2d - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 1 - sdfMentions: 1 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 de、mainImage、path、r2d 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；体素、网格遍历与离散空间：理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。；技术实现/几何生成/SDF_Raymarching；技术实现/几何生成/体素_网格遍历

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#946 Sparse grid marching / 以程序几何为核心的三维 shader、#401 Branchless Voxel Raycasting / branchless DDA 体素 raycaster、#969 Polar Grid Raymarch Traversal / 图像后处理或屏幕滤镜效果、#999 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000138-MscBRs-Outline_1_Voxel_tunnel/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 de、mainImage、path、r2d 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #20 Voxel Edges / 体素边缘检测 shader

- 原站：https://www.shadertoy.com/view/4dfGzs
- 深读：[doc](../../../deep-generated/shaders/4dfGzs-Voxel_Edges.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间
- 难度与角色：3 / 核心，优先级 84
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、Hash、随机、噪声与 fBM、解析几何求交、SDF_Raymarching、体素_网格遍历、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个体素边缘检测 shader。它用 DDA 风格 raycast 穿过程序体素地形，并在命中体素后判断局部位置是否处在边/角附近，从而给体素块描出稳定的橙色发光轮廓。适合学习 voxel traversal、体素 AO 和非后处理式边缘检测。

**做法拆解**

单 Image pass，依赖一张纹理。源码注释指向 voxel lines 技术。mapTerrain 用噪声定义体素分布，raycast 使用 DDA 风格体素遍历。isEdge 判断当前命中位置是否靠近体素边，渲染时把边缘单独增强。 这不是 SDF 场景，而是体素网格遍历 + 精确边线着色。

**独特亮点**

体素边线最好在三维相交信息里判断，而不是只做屏幕空间 edge detect。；DDA traversal 适合方块世界，比 SDF 更贴合 voxel 数据。；发光边线能把低几何复杂度体素场景变得清晰。

**学习动作**

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

**对照阅读**

#843 Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景、#554 Minecraft / 完整的程序化 Minecraft 体素渲染器、#720 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap、#946 Sparse grid marching / 以程序几何为核心的三维 shader

**边界与注意**

- 适合轴对齐体素，不适合任意网格。
- 视觉依赖边线风格，去掉边线后场景会普通很多。
