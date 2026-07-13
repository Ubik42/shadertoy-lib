# 技术簇：体素、DDA、网格遍历与离散空间

[返回技术簇目录](README.md)

对应章节：[体素、网格遍历与离散空间](../02-geometry/05-voxel-grid.md)

体素章节的学习重点不是“画成方块”，而是射线如何在离散空间中前进。连续 SDF 依赖距离估计，体素和网格 traversal 依赖 cell 边界、当前格子、跨面距离、占用查询和数据布局。读这类 shader 时，要先判断它是在遍历可见几何、加速大量程序实例、混合 SDF 与 cell、处理非正交 cell，还是把昂贵体数据预计算到 texture/cubemap 中。

## 簇 1：基础 Voxel DDA 与整数方块世界

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何让射线逐格跨越 x/y/z 网格边界，并从命中 cell 得到方块坐标、面法线和材质入口。 |
| 最小案例 | `Branchless Voxel Raycasting` |
| 标准案例 | `Minecraft` |
| 变体案例 | `Sphere of cubes`、`when voxels wed pixels`、`Voxel Edges` |
| 边界案例 | 普通 SDF cube raymarch：外观也像方块，但步进逻辑和法线来源完全不同。 |

核心读法：

1. 先找 DDA 四个状态：当前格 `mapPos`、每轴步长 `deltaDist`、步进方向 `rayStep`、到下一格边界的 `sideDist`。
2. 看每步选择哪一轴边界：传统 if、branchless mask、还是向量比较。
3. 命中条件来自整数格 `map(c)` 或占用函数，不是距离趋近 0。
4. 命中面法线天然来自跨越轴和方向，适合方块材质按顶面/侧面分支。
5. 完整体素世界还要读邻居：边、角、阴影和 AO 都依赖周围格占用。

常见误解：

- DDA 每步跨的是网格边界，不是 SDF 距离估计。
- Branchless 写法不是更好懂；教学时应先写传统 if 版，再映射到 mask。
- Minecraft 类 shader 展示的是程序化体素渲染器雏形，不等于可编辑游戏引擎。

练习路线：

1. 写 2D DDA，输出当前 cell、选中轴和 `sideDist`。
2. 扩展到 3D，占用函数只做一个台阶房间或球形体素阵。
3. 加方块材质路由：顶面、侧面、树叶、水、云分开。
4. 加邻居 AO、短 DDA 阴影和距离雾。

前端展示建议：

- Voxel-DDA stepper：当前格、边界距离、跨越轴、命中 block、面法线。
- DDA/SDF 同场景步长对照。
- block material routing table。
- neighbor AO inspector 和阴影短步数调试。

## 簇 2：规则 Grid Traversal 与程序实例加速

| 字段 | 内容 |
|---|---|
| 学习问题 | 当场景是大量重复灯笼、圆柱、球体、城市建筑时，如何只生成射线经过的 cell 内实例。 |
| 最小案例 | `Grid of Cylinders` |
| 标准案例 | `Lanterns` |
| 变体案例 | `A lot of spheres`、`Procedural city`、`Impossible City` |
| 边界案例 | 全局 SDF 合并所有实例：逻辑简单，但大量实例时会重复评估无关对象。 |

核心读法：

1. 找 traversal 是 2D grid、3D grid，还是只在地面 xz 平面走格。
2. 看 cell id 如何作为随机种子，生成局部实例的位置、尺寸、颜色、动画和材质。
3. 每进入一个 cell，只测试当前 cell 或少数邻域内的对象。
4. 大规模灯阵/城市通常用解析球、圆柱、盒子或局部 SDF，而不是一个全场景距离函数。
5. 光照可用邻域解析近似：例如 `occSphere`、`emmSphere`，避免全局 shadow ray。

常见误解：

- 程序实例不是每帧随机；hash 必须由稳定 cell id 驱动。
- Grid traversal 的价值不只是“重复图案”，而是按需生成和测试对象。
- 解析光照近似很快，但不能当作真实 shadow/GI。

练习路线：

1. 用 2D grid 生成稳定柱子或灯球，只显示 cell id 和局部坐标。
2. 让 ray 在 grid 中前进，每格只测试当前实例。
3. 加邻域解析 AO/发光贡献，比较 shadow ray 与近似光照。
4. 把实例从灯笼换成街区、窗格、树林或漂浮信标。

前端展示建议：

- 2D grid traversal viewer。
- cell procedural instance inspector：seed、位置、半径、颜色、相位。
- 当前 ray 访问 cell 顺序和对象测试次数。
- 解析 AO/emission 面板与真实 shadow 对照。

## 簇 3：SDF 与 Voxel 的混合遍历

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何让连续距离场负责远处大步推进，让离散 cell 或 cell 内 SDF 负责近处稳定命中。 |
| 最小案例 | `Hybrid SDF-Voxel Traversal` |
| 标准案例 | `Rounded Voxels` |
| 变体案例 | `Sparse grid marching`、`2D SDF Quadtree Prisms`、`Voxel Corridor` |
| 边界案例 | 只把 SDF 结果量化成像素风外观：视觉方块化，但没有真正的 cell traversal。 |

核心读法：

1. 找切换条件：距离小于 voxel 包围半径、进入占用 cell、或需要约束 cell 边界。
2. `Rounded Voxels` 是“宏观 DDA 找 cell，cell 内 SDF 做圆角盒细查”。
3. `Hybrid SDF-Voxel Traversal` 是“远处 sphere tracing，接近表面后进入 voxel DDA，再可能退出回 SDF”。
4. `Sparse grid marching` 和 `Quadtree Prisms` 重点在跳过空空间和用 cell boundary 限制步长。
5. 混合算法要分开显示：连续 SDF 法线、DDA 跨面法线、cell 内 SDF 法线。

常见误解：

- 混合 traversal 不是把 SDF 简单像素化；关键是模式切换和安全步长。
- Cell 内 SDF 会带来更好法线和圆角，但成本比硬 voxel 高。
- volume/texture 资源失败时，视觉样张可能不可用，但算法仍可通过源码学习。

练习路线：

1. 用简单球 SDF 做切换实验：远处 sphere trace，近处进入固定体素。
2. 输出 mode timeline：SDF 模式、voxel 模式、退出原因、最终命中。
3. 在占用 cell 中加入 rounded box SDF，比较硬体素和圆角体素。
4. 加两级阴影：近处细查、远处粗占用。

前端展示建议：

- traversal-mode timeline。
- SDF/voxel/hybrid 三版 step count 与命中法线对照。
- cell 内 SDF hit viewer。
- volume sampler/resource diagnostics。

## 簇 4：非正交、非方格 Cell Traversal

| 字段 | 内容 |
|---|---|
| 学习问题 | 当 cell 是极坐标环、六边形、snub polygon 或其它非笛卡尔空间时，如何计算到下一边界的 crossing distance。 |
| 最小案例 | `Hexagonal Grid Traversal - 3D` |
| 标准案例 | `Polar Grid Raymarch Traversal` |
| 变体案例 | `Snub Polygon Raymarch Traversal`、`Raymarched Hexagonal Truchet` |
| 边界案例 | 普通 polar pattern：只是坐标调色或图案重复，没有沿 cell 边界安全前进。 |

核心读法：

1. 先找 cell 分类器：ring/angle id、hex id、polygon id、局部坐标。
2. 非方格 cell 的边界不是固定 x/y/z 面，必须单独计算圆弧、径向线、多边形边或六边形面。
3. `Polar Grid Raymarch Traversal` 用内外圆和两条径向线合成 `gCD`。
4. `Snub Polygon Raymarch Traversal` 用 `rayLine/distLineS` 得到多边形 cell crossing distance。
5. 步进常见模式是 `t += min(sdfDistance, cellBoundaryDistance)`。

常见误解：

- 非正交 traversal 不是后处理，也不是普通程序城市外观；技术核心是边界限步。
- `map()` 往往同时做 cell 归属、距离、材质和 crossing distance，阅读时要拆职责。
- BRDF、纹理、DOF 很容易干扰阅读，先关掉表现层更容易学 traversal。

练习路线：

1. 只画 cell 分类图：ring/angle、hex id 或 polygon id。
2. 输出每类边界 crossing distance，标出当前最小边。
3. 比较只用 SDF、只用 cell boundary、两者取 min 三种步进。
4. 加局部挤出几何，再逐层恢复材质、AO、雾和 DOF。

前端展示建议：

- cell atlas 和边界距离表。
- `gCD`/cellBoundary debugger。
- `map` 职责拆分图：归属、几何、材质、限步。
- 非正交 traversal 与笛卡尔 DDA 对照。

## 簇 5：多 Buffer 语义体素场与体素小引擎

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何先把世界语义写入 buffer，再由渲染 pass 用 DDA 消费，而不是每条射线重新生成整套世界。 |
| 最小案例 | `Cube Castle` |
| 标准案例 | `Cube Castle` |
| 变体案例 | `Minecraft-like voxel game engine`、`SH16C`、`Towers of Life` |
| 边界案例 | 单 pass 程序体素：更容易读，但无法展示状态缓存、重置和渐进积累。 |

核心读法：

1. 先画 pass 图：生成层、语义层、渲染层、最终显示层。
2. `Cube Castle` 的 Buffer A 生成高度场，Buffer B 派生窗户/屋顶/树/旗帜，Buffer C 才做 DDA/AO/DOF/历史积累。
3. 一个 `vec4` 通道可能压入多种语义，例如正负号区分屋顶和树。
4. 交互、重新生成、分辨率变化需要重置历史积累，否则新旧世界会混帧。
5. 体素小引擎还要关注状态纹理布局、玩家状态、近远区缓存和 UI pass。

常见误解：

- 多 buffer 体素场景不是静态模型，而是数据管线。
- Image pass 简单不代表 shader 简单；工程核心常常在 Buffer A/B/C。
- 通道压缩省资源，但会让调试和扩展更难。

练习路线：

1. 只做 Buffer A 高度图调试视图。
2. 把语义通道拆成 height/window/roof/tree/flag 色图。
3. 用 DDA 渲染纯色材质 ID，再接真实颜色和 AO。
4. 做 restart/frame counter 面板，验证点击或 resize 后无残影。

前端展示建议：

- generator-to-renderer flowchart。
- semantic-buffer inspector。
- voxel DDA step debugger。
- progressive render lab：AA、DOF、AO、history average、reset。

## 簇 6：Packed Volume、Cubemap/Atlas 体数据缓存

| 字段 | 内容 |
|---|---|
| 学习问题 | Shadertoy 没有标准 3D storage texture 时，如何把 3D scalar field 打包进 2D texture/cubemap，再像体纹理一样读回。 |
| 最小案例 | `Asteroid Debris` |
| 标准案例 | `Geometric Cellular Surfaces` |
| 变体案例 | `Isosurface with SSS`、`Copper / Flesh`、`Geometric Cellular Surfaces` |
| 边界案例 | 只用普通噪声实时算距离场：不用打包体数据，也没有初始化/回读协议。 |

核心读法：

1. 先画数据流：3D voxel 坐标 -> 一维 index -> 2D atlas/cubemap face UV -> texel/channel。
2. `Asteroid Debris` 把 100^3 体数据切片铺进 1024^2 face，RGB 存三种场。
3. `Geometric Cellular Surfaces` 用 RGBA 四通道打包 x 方向相邻体素，承载 160^3 级别 cellular field。
4. 平滑读取通常需要手写 8 邻域三线性插值，否则等值面会显块。
5. 初始化标记、分辨率变化和 cubemap face 映射是这类 shader 的主要风险点。

常见误解：

- Cubemap 在这里不是环境贴图，而是被当作体数据数据库。
- 视觉复杂度来自预计算体场，不是 Image pass 每步实时算完整 Voronoi。
- 迁移到真实引擎时应改成 3D texture、texture array 或明确的 volume cache。

练习路线：

1. 从 16^3 scalar field 开始，打包到 2D texture 并反查坐标。
2. 加 RGBA channel packing，输出误差和边界错位图。
3. 实现手写 trilinear，与 nearest 采样对比。
4. 做一个最小 isosurface，再替换成 cellular/Voronoi 或 asteroid field。

前端展示建议：

- packed volume atlas viewer。
- 3D coord -> atlas UV -> 8 texel trilinear 权重反查工具。
- R/G/B/A 通道贡献矩阵。
- cubemap 初始化/feedback 审计页。

## 簇 7：体素 GI、Minmax/Mip 与体数据光照查询

| 字段 | 内容 |
|---|---|
| 学习问题 | 体素不只用于可见几何，也可以缓存间接光、minmax 层级、透射光或粗糙反射。 |
| 最小案例 | `Voxel Terrain Minmax Traversal` |
| 标准案例 | `Voxel Cone Tracing` |
| 变体案例 | `Isosurface with SSS`、`Voxel Terrain Minmax Traversal`、`Light Propagation Volume` |
| 边界案例 | 普通 postprocess bloom/SSS：看起来有光扩散，但没有体素缓存和空间查询。 |

核心读法：

1. 区分可见性路径和缓存查询路径：`Voxel Cone Tracing` 主首交仍是 SDF，体素 mip 服务 GI/反射/漫反射。
2. 看体素 mip/minmax 如何生成：自反馈、mip 区域、quadtree/minmax 层级或 light penetration page。
3. Cone tracing 根据距离和 cone 半径选择 LOD；越远 footprint 越大，采样越粗。
4. Minmax terrain 先用粗层判断可能命中，再逐级细化，减少地形 traversal 的无效步进。
5. Isosurface/SSS 类会把密度和光穿透分 page 存储，最终 pass 查询 density、normal 和 light amount。

常见误解：

- Voxel cone tracing 不是把画面直接渲成方块；体素体主要是间接光缓存。
- Minmax/mip 的核心是层级查询，不是视觉上看起来块状。
- 体素缓存分辨率会带来漏光、模糊、细节丢失和初始化延迟。

练习路线：

1. 先只做精确首交，不启用体素缓存。
2. 显示 voxel cache 的 LOD0、mip/minmax 或 light page。
3. 单独输出 emissive cache、diffuse cone、specular cone 或 minmax hit level。
4. 改 cone 半径/LOD/体素分辨率，观察漏光、锯齿、模糊和性能。

前端展示建议：

- visibility path vs cache query path 对照。
- cubemap/mip/minmax layout viewer。
- cone radius -> LOD 曲线和采样点 overlay。
- 体素分辨率/初始化帧数/漏光风险提示。
