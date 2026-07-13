# 技术簇：SDF 基元、布尔组合与 Raymarching

[返回技术簇目录](README.md)

对应章节：[SDF 基元、布尔组合与 Raymarching](../02-程序几何/02-SDF基元组合与Raymarching.md)

SDF 章节样本最多，不能只按“用了 raymarch”合并。学习时应先判断几何复杂度来自哪里：基础基元、空间变换、曲线局部坐标、材质 ID、还是大型场景组织。

## 91 个条目的人工子路线

不要按热度把 91 个条目一路读完。先判断每个 shader 的几何问题属于哪一类，再选择代表案例深读：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| 最小 sphere tracing 与调试常量 | `Ray Marching: Part 1`、`RayMarching starting point` | `SDF Tutorial 1 : box & balloon`、`Ray Marching: Part 2` | 重点是 ray、`MAX_STEPS/MAX_DIST/SURF_DIST`、hit/miss、normal，而不是复杂造型。 |
| 基元词典、CSG 与材质 ID | `Raymarching - Primitives`、`HOWTO: Ray Marching` | `Ray Marching: Part 6`、`Raymarching Basic` | 主要学习 primitive 函数、union/subtract/intersect、smooth min、`vec2(distance,id)`。 |
| 曲线、路径局部坐标与管线 | `Quadratic Bezier - distance`、`cables2` | `Decorated Christmas Spiral`、`h e e e l i x`、`Tunnel Cable` | 复杂度来自 closest point、arc length、path local coord，而不是硬建每根线。 |
| 2D 图案挤出成 3D relief | `Extruded Truchet Pattern`、`Extruded Bauhaus Truchet Pattern` | `Abandoned Construction`、`Warped Extruded Skewed Grid`、`Truchet Tentacles` | 先有稳定 2D SDF pattern，再进入 `opExtrusion`、height、bevel、material。 |
| 重复、折叠、度量替换与细胞空间 | `Torus Hive`、`Cellular Tiled Tunnel` | `Dual 3D Truchet Tiles`、`Maze Lattice`、`Random Subdivision Traversal` | 复杂度来自 local space transform、cell id、norm 替换，而不是更多对象。 |
| 有机角色、骨架体块与平滑布尔 | `Happy Jumping`、`Mike` | `Arlo`、`Flying Centipede`、`Rabbit Character`、`DULL SKULL - Prometheus`、`Meditation for dummies` | 关注 ellipsoid/capsule/Bezier tube/segment、material id、简化 shadow SDF。 |
| 植物、分子、微观有机 SDF | `Echeveria`、`Echeveria II` | `Splitting DNA`、`Bacterium`、`Entangled Vines`、`Crypt Roots` | 重点是 phyllotaxis、cell repeat、biology semantics，而不是泛泛的抽象管线。 |
| 非严格 SDF、位移、抗锯齿与时间采样 | `Raymarching Antialiasing`、`Metaballs - Quintic` | `Page Curl Effect on Ball`、`Ray Marching Experiment 43`、`Pistons with Motion Blur` | distance 可能只是近似；主题是 step safety、filtering、temporal sampling。 |
| 大型道具、机械装置与场景工程 | `ED-209`、`CyberTruck` | `Simple Greeble - Split4`、`Shadering Chameleon V2.0`、`Storm in a teacup` | `map` 已经是工程协议，要看模块边界、材质 ID、镜头和渲染预算。 |

边界判断：如果主要问题是 cell boundary / DDA / quadtree traversal，应转到体素/网格遍历；如果主要问题是折叠递归/分形 DE，应转到空间重复折叠；如果主要问题是风格化构图/角色叙事，SDF 只是实现手段，主分类应跟学习目的走。

## SDF 学习判别地图

SDF 学习的第一问题不是“是不是 raymarch”，而是这个距离场在解决哪一层问题：最小步进、基元词典、布尔/材质 ID、局部坐标、空间重复、表面位移、抗锯齿、时间采样、复杂角色，还是和网格 traversal 混合。很多作品都会同时出现 `map`、normal、shadow 和 AO，但真正的学习入口通常由几何复杂度来源决定。

| 学习分支 | 先问的问题 | 代表案例 | 核心差异 | 适合学到什么 |
|---|---|---|---|---|
| 最小 sphere tracing 骨架 | 是否只需要讲清 `ray -> sceneSDF -> depth += dist -> hit/miss`？ | [Ray Marching: Part 1](../../../01-深读源文档/逐篇分析/llt3R4-Ray_Marching_Part_1.md)、[RayMarching starting point](../../../01-深读源文档/逐篇分析/WtGXDD-RayMarching_starting_point.md) | Part 1 用红球证明安全步进直觉；starting point 把 `GetDist/RayMarch/GetNormal/GetRayDir` 拆成可复用模板。 | SDF 安全步长、FOV 射线、`EPSILON/MAX_DIST/MAX_STEPS`、命中调试。 |
| 可读入门与材质 ID | 是否要让初学者看懂多个物体如何合并并分开上色？ | [SDF Tutorial 1 : box & balloon](../../../01-深读源文档/逐篇分析/Xl2XWt-SDF_Tutorial_1_box_balloon.md)、[Ray Marching: Part 2](../../../01-深读源文档/逐篇分析/lt33z7-Ray_Marching_Part_2.md) | `vec2(distance,id)` 同时服务几何最近命中和材质分派；长变量名/注释比短代码更适合零基础读者。 | sphere/box SDF、中心差分法线、normal debug、Lambert、对象 ID。 |
| 基元词典与 CSG | 作品是否主要是在展示距离函数库和布尔组合？ | [Raymarching - Primitives](../../../01-深读源文档/逐篇分析/Xds3zN-Raymarching_-_Primitives.md)、[HOWTO: Ray Marching](../../../01-深读源文档/逐篇分析/XllGW4-HOWTO_Ray_Marching.md) | 前者是 MIT 几何词典和标准渲染骨架；后者用 `LESSON` 宏组织 primitive、CSG、domain op、deformation、material 课程。 | sphere/box/capsule/torus、union/subtract/intersect、smooth min、lesson 化学习路线。 |
| 渲染配套与调试骨架 | 几何已经命中后，问题是否变成法线、shadow、AO、材质和地面过滤？ | [Raymarching - Primitives](../../../01-深读源文档/逐篇分析/Xds3zN-Raymarching_-_Primitives.md)、[HOWTO: Ray Marching](../../../01-深读源文档/逐篇分析/XllGW4-HOWTO_Ray_Marching.md) | `calcNormal`、soft shadow、AO、checkers filtering、reflection/transparency 是可拆开的 renderer 层，不应和 `map` 函数混读。 | 法线采样、软阴影、AO、材质模块、renderer/data separation。 |
| 曲线和路径局部坐标 | 复杂形体是否来自曲线最近点、弧长或路径展开？ | [Quadratic Bezier - distance](../../../01-深读源文档/逐篇分析/ldj3Wh-Quadratic_Bezier_-_distance.md)、[Decorated Christmas Spiral](../../../01-深读源文档/逐篇分析/3dVfDc-Decorated_Christmas_Spiral.md) | Bezier 案例求解析最近点和曲线参数；螺旋案例把路径展开成 `(arcLength, crossSection)` 后复用直棒装饰工厂。 | curve distance、局部 UV、arc length、路径装饰、曲线 SDF 的步长边界。 |
| 空间重复/折叠/度量替换 | 几何复杂度是否来自坐标折回、cell id 或替换 `length` 度量？ | [Torus Hive](../../../01-深读源文档/逐篇分析/NsdXzf-Torus_Hive.md)、[Dual 3D Truchet Tiles](../../../01-深读源文档/逐篇分析/4l2cD3-Dual_3D_Truchet_Tiles.md) | `Torus Hive` 把欧氏长度换成 hex norm；`Dual 3D Truchet` 用随机 cell swizzle、双拓扑 tile 和粗筛/细算组织高密度管网。 | `mod/abs` 折叠、非欧式度量、cell topology、coarse-to-detail SDF 优化。 |
| 纹理位移与非严格 SDF | 纹理、噪声或语义化 2D 算法是否直接写进 distance？ | [Raymarched Surface Displacement](../../../01-深读源文档/逐篇分析/4dj3Dw-Raymarched_Surface_Displacement.md)、[Page Curl Effect on Ball](../../../01-深读源文档/逐篇分析/XtX3R2-Page_Curl_Effect_on_Ball.md) | 纹理位移会改变命中、轮廓、AO 和 shadow，不只是改 normal；距离不再严格保守时要控制位移幅度和步长裕度。 | triplanar sampling、distance displacement、normal map vs geometry、SDF 保守性。 |
| SDF 抗锯齿与细结构过滤 | 问题是否是远处细线、薄管和斜边的覆盖率，而不是几何构造？ | [Raymarching Antialiasing](../../../01-深读源文档/逐篇分析/llXGR4-Raymarching_Antialiasing.md) | 它把 ray 近似成随距离变宽的 cone，用 `px*t` 估计像素覆盖；场景只是测试细管，主题是距离场覆盖率。 | cone coverage、partial hit、thin geometry filtering、SSAA/MSAA/analytic AA 对比。 |
| 机械结构与时间采样 | SDF 是否随快门时间改变，并需要真实几何 motion blur？ | [Pistons with Motion Blur](../../../01-深读源文档/逐篇分析/7lsGRf-Pistons_with_Motion_Blur.md)、[Whack-A-Mole Pistons](../../../01-深读源文档/逐篇分析/WtXcWB-Whack-A-Mole_Pistons.md) | 机械件由 SDF/CSG 构造，运动模糊来自在 `iTimeDelta` 内多次重算几何状态，不是屏幕拖影。 | dynamic SDF、mechanical CSG、temporal sampling、sound/visual phase sync、成本模型。 |
| 复杂角色和大型场景 | `map` 是否已经变成角色/地形/天空/材质/镜头系统？ | [Arlo](../../../01-深读源文档/逐篇分析/4dtGWM-Arlo.md)、[Mike](../../../01-深读源文档/逐篇分析/MsXGWr-Mike.md) | 复杂角色靠 ellipsoid、segment、Bezier tube、局部坐标、简化阴影 SDF、包围体和 ray differentials 共同成立。 | character decomposition、material ID、simple map for shadow、bounding、纹理过滤与许可边界。 |
| SDF 与 traversal 混合边界 | 步进是否同时受 SDF 表面距离和 cell boundary 限制？ | [Hybrid SDF-Voxel Traversal](../../../01-深读源文档/逐篇分析/dtVSzw-Hybrid_SDF-Voxel_Traversal.md)、[Polar Grid Raymarch Traversal](../../../01-深读源文档/逐篇分析/XXscRs-Polar_Grid_Raymarch_Traversal.md) | 这类不再是纯 SDF：远处可用 sphere tracing，近处或 cell 内用 DDA/polar boundary 约束安全步长。 | `min(sdfDistance, cellBoundaryDistance)`、DDA/polar cell、traversal 状态、volume/preview 能力边界。 |

推荐学习顺序：

1. 先读最小 sphere tracing 和 CC0 入门教程，把相机 ray、步进、命中阈值、法线和对象 ID 打通。
2. 再读基元词典和 HOWTO 课程，建立 primitive、CSG、domain op、deformation、material 的概念索引。
3. 再读曲线/路径和空间重复，理解复杂几何常来自局部坐标和坐标变换，而不是更多物体。
4. 再读表面位移、AA 和 motion blur，学习距离场进入生产画面时会遇到的稳定性、过滤和时间采样问题。
5. 最后读复杂角色、大场景和 traversal 混合案例，把 `map` 视为工程系统，而不是单个距离函数。

常见误分边界：

- Raymarching 模板不是视觉作品；它的价值在函数边界、调试常量和可扩展骨架。
- 基元图鉴不是大型场景；它负责提供几何词汇和 renderer 配套。
- `map` 返回材质 ID 是 SDF 工程的核心协议，不应只记录为“多个物体 min 合并”。
- 曲线、螺旋、管线和角色肢体往往要先建立局部坐标或路径参数，再复用基础 primitive。
- 位移、bump、smooth min、cell shortcut 都可能让距离不再严格；步长安全要单独验证。
- 抗锯齿、运动模糊和 DOF 是采样/后处理问题，不能反过来误判为几何更复杂。
- 一旦步进被 voxel/polar/quadtree cell boundary 约束，学习入口应转向 traversal，而不是继续按普通 SDF 基元读。

## 簇 1：Raymarching 最小骨架

| 字段 | 内容 |
|---|---|
| 学习问题 | 从相机射线到命中 SDF 表面，最少需要哪些函数。 |
| 最小案例 | `Ray Marching: Part 1` |
| 标准案例 | `RayMarching starting point` |
| 变体案例 | `SDF Tutorial 1 : box & balloon` |
| 边界案例 | `Raymarching Basic`：结构短，但有重复/正弦墙面，初学要先剥掉装饰。 |

核心读法：

1. `ro` 和 `rd` 如何从屏幕坐标生成。
2. `map/GetDist` 返回什么。
3. `MAX_STEPS`、`MAX_DIST`、`SURF_DIST` 如何影响稳定性。
4. `calcNormal` 如何有限差分。
5. 光照是否依赖 normal、shadow、AO。

练习路线：

1. 只渲染一个球。
2. 加一个盒子并用 `min` 合并。
3. 给命中点加 normal debug。
4. 加 diffuse 光照。
5. 加 soft shadow。

前端展示建议：

- ray step 数。
- 当前距离 `d`。
- 命中/未命中。
- normal debug。
- shadow ray debug。

## 簇 2：基元图鉴和布尔组合

| 字段 | 内容 |
|---|---|
| 学习问题 | 常用 SDF primitive 如何组合成可控物体。 |
| 最小案例 | `Raymarching - Primitives` |
| 标准案例 | `HOWTO: Ray Marching` |
| 变体案例 | `IcePrimitives` |
| 边界案例 | `Raymarched Surface Displacement`：重点已经进入纹理位移，不是纯基元。 |

核心读法：

1. 每个 primitive 独立成函数。
2. `min/max` 做 union/intersection/subtraction。
3. `smin` 做平滑连接。
4. `vec2(distance, materialId)` 或 `vec4(distance, color)` 传递材质。

常见误解：

- SDF primitive 图鉴的价值是函数库，不是最终画面。
- 布尔组合后的距离可能不再严格，需要更保守的步进。

练习路线：

1. 从 sphere、box、torus、capsule 各写一个。
2. 做一个由 3 个基元组成的道具。
3. 给每个基元分配材质 ID。
4. 把硬并集换成 smooth union。

前端展示建议：

- primitive 单独开关。
- union/intersection/subtraction 模式切换。
- material ID 伪彩色。
- strict SDF 与近似 SDF 标记。

## 簇 3：局部坐标、曲线和路径装饰

| 字段 | 内容 |
|---|---|
| 学习问题 | 复杂曲线、线束、螺旋装饰如何避免逐个硬建。 |
| 最小案例 | `Quadratic Bezier - distance` |
| 标准案例 | `Decorated Christmas Spiral` |
| 变体案例 | `cables2` |
| 边界案例 | `Neon Tunnel`：更偏路径和 glow accumulation，不是精确曲线建模。 |

核心读法：

1. 先建立路径参数或局部坐标。
2. 在局部域里复用圆管、棒、球、装饰图案。
3. 用最近点、arc length、cell id 或极角组织重复。
4. 命中后用局部参数生成 UV 或条纹。

常见误解：

- 复杂曲线不一定需要 mesh。
- 线束类 shader 经常是视觉近似，不代表真实拓扑可控。

练习路线：

1. 写一个线段 capsule 距离。
2. 写一个 Bezier 最近距离或采样近似。
3. 沿曲线放小球或条纹。
4. 把直线局部坐标套到螺旋路径上。

前端展示建议：

- 最近点位置。
- 曲线参数 `t`。
- 局部坐标轴。
- UV 展开图。
- 路径装饰 mask。

## 簇 4：重复、折叠和度量替换

| 字段 | 内容 |
|---|---|
| 学习问题 | 几何复杂度如何来自空间变换，而不是来自更多物体。 |
| 最小案例 | `Torus Hive` |
| 标准案例 | `Dual 3D Truchet Tiles` |
| 变体案例 | `Moebius Ants`、`Splitting DNA` |
| 边界案例 | `fractal pyramid`：更偏发光分形/体积累积，不是标准可命中表面 SDF。 |

核心读法：

1. `mod`、`fract`、`abs`、旋转和反演如何改写空间。
2. cell id 是否驱动随机形态或材质。
3. 形体是否仍有可靠距离界。
4. 改变 `length` 度量如何改变造型语言。

常见误解：

- 空间重复不是复制对象，而是每个采样点被折回局部域。
- 分形距离估计不等于普通 SDF，步进安全性和视觉风格都不同。

练习路线：

1. 用 `mod` 做重复球。
2. 用 `abs` 做镜像对称。
3. 把 `length` 换成 hex/polygon norm。
4. 给每个 cell 加 hash 颜色。

前端展示建议：

- 原始空间坐标和折叠后坐标。
- cell id。
- 重复边界。
- 距离估计值。
- 材质 ID。

## 簇 5：大型 SDF 场景和角色

| 字段 | 内容 |
|---|---|
| 学习问题 | 大型角色/场景如何组织 map、材质、镜头和预算。 |
| 最小案例 | `Happy Jumping` |
| 标准案例 | `Arlo`、`Mike` |
| 变体案例 | `Flying Centipede`、`Storm in a teacup` |
| 边界案例 | `Selfie Girl`：高复杂度角色需要分背景、角色、景深和资源兼容性一起读。 |

核心读法：

1. 先拆大体块：身体、头、四肢、背景、道具。
2. 找材质 ID 如何返回。
3. 找包围体和简化阴影距离。
4. 找相机和叙事构图。
5. 找哪些细节被放到 bump/texture/postprocess。

常见误解：

- 大型 SDF 不是把所有细节都写进精确距离。
- 很多角色靠轮廓、材质和镜头成立，而不是几何完全准确。

练习路线：

1. 用 3 个 ellipsoid 做一个软体角色。
2. 加材质 ID 区分身体和眼睛。
3. 加一个简单背景地面。
4. 加眨眼或跳跃时间曲线。

前端展示建议：

- map 模块开关。
- 材质 ID 伪彩色。
- 包围体命中。
- 简化阴影距离和精确距离对比。
- 相机路径。
