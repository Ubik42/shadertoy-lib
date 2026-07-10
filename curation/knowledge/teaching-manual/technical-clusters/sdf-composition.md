# 技术簇：SDF 基元、布尔组合与 Raymarching

[返回技术簇目录](README.md)

对应章节：[SDF 基元、布尔组合与 Raymarching](../02-geometry/02-sdf-primitives-composition.md)

SDF 章节样本最多，不能只按“用了 raymarch”合并。学习时应先判断几何复杂度来自哪里：基础基元、空间变换、曲线局部坐标、材质 ID、还是大型场景组织。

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
