# Polar Grid Raymarch Traversal

```yaml
id: XXscRs
name: Polar Grid Raymarch Traversal
author: Shane
source_url: https://www.shadertoy.com/view/XXscRs
local_folder: assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal
thumbnail: assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
manual_focus: polar_grid_traversal_sdf_hybrid
```

## 简介

Polar Grid Raymarch Traversal 是一个极坐标网格 traversal 与 SDF raymarch 混合案例。它把径向线和圆弧构成的 polar cell 当作空间分区，用 `gCD` 约束 raymarch 步长，避免跨过 cell 边界；局部几何则由高度函数、纹理和 `opExtrusion()` 挤出成不同高度的径向柱块。Buffer A 输出颜色和深度，Image pass 再用深度做 bokeh/DOF。

在学习地图里，它应该和 voxel DDA、Sparse grid marching、Quadtree Prisms、Snub Polygon Raymarch Traversal 放在一起。它的价值是说明：raymarch 和 grid traversal 可以协作，SDF 负责局部形体，cell boundary 负责安全前进。

## 视觉理解

画面是一个由极坐标网格挤出的径向建筑/柱块动画，像从中心向外展开的环形城市或机械地形。表面有粗糙材质、微表面高光、AO、软阴影和焦外模糊；画面末端确实有 DOF/bokeh 后处理，但主体不是图像滤镜，而是“polar grid traversal + SDF raymarch”的几何技术演示。

原始标签包括：raymarching, grid, bokeh, geometry, polar, traversal。

原始描述线索：Combining raymarching and traversal methods to produce an extruded radial animation.

它适合放在“非笛卡尔网格 traversal”章节。极坐标 cell 的边界不是普通 x/y/z 体素面，而是径向线和圆弧边界；代码把这些边界距离和 SDF 表面距离一起用于步进，避免 raymarch 一步跨过当前 cell。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是 Common + Buffer A + Image，但学习主线在 Buffer A。Common 只提供 `BRDF()`、GGX 分布/遮蔽项和 `smax()`；Buffer A 负责极坐标 cell 计算、混合步进、材质光照和深度输出；Image pass 只读取 Buffer A 的颜色与 alpha 深度做焦外模糊。

核心不是普通 `map()`。`getGrid(inout p)` 先按 `length(p)` 得到径向 ring id `iR`，再令 `aNum = max(floor(iR*3.), 1.)`，让外圈拥有更多角向分段。每个 ring 还有随时间变化的 `gRot`，所以 cell 本身在转动；随后用 `atan` 得到极角 `a`，把角度量化成 angular id `ia`。这一步得到的是“当前点属于哪个极坐标格子”，不是几何表面距离。

`map(q3)` 同时做两件事。第一件事是计算 cell traversal 的安全步长：外圆和内圆边界用 `circleIntersect(q3.xz, rdXZ, vec2(0), r)` 求交，两条径向边界用 `rayLine(q3.xz, gRd.xz, vec2(0), n)` 求交；四个候选距离取最小后写入全局 `gCD = t + .0015`。第二件事才是构造当前格子的实体：根据 ring/id 去采 `hm(rCoord)` 得到块高，用局部极坐标把环形 cell 转成近似矩形截面，`smax()` 裁出 wedge 边界，`opExtrusion(d2, q3.y - h/2., h/2., 0.)` 把 2D cell 挤出成有高度的柱块。`HOLES` 分支还会用 `hash21(rCoord)` 随机掏空一些 cell。

`rayMarch()` 的关键句是 `t += min(d*.9, gCD)`。`d` 是离当前局部 SDF 表面的距离，`gCD` 是沿当前 ray 到下一个 polar cell 边界的距离。只用 `d` 可能一步跨过 cell 边界，导致下一次 `map()` 在错误 cell 中求距离；只用 traversal 又不知道 cell 内部的挤出几何在哪里。两者取最小，就把 sphere tracing 的表面推进和空间分区的边界推进绑在一起。

命中后，`render()` 保存 `gP/gID` 作为局部材质参数。颜色不是 traversal 的核心：它用 `tex3D()` 做三向纹理投影，用 `BRDF()` 做近似 Cook-Torrance/GGX，用 `softShadow()` 和 `calcAO()` 增强接触阴影。Buffer A 最后输出 `vec4(col, t)`，alpha 通道就是相机到命中的距离。

Image pass 的 `bokeh()` 是表现层。它从 `texture(iChannel0, uv).w` 取深度，按焦点 `sqrt(10.)` 和 `coc=.8` 算模糊半径，再用 96 次 golden-angle/Fibonacci 样本做亮斑增强。它能让画面更像镜头，但不参与 polar traversal；学习时应先关掉 Image pass 或直接看 Buffer A。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>2:cubemap /media/a/488bd40303a2e2b9a71987e48c66ef41f5e937174bf316d3ed0e86410784b919.jpg<br>1:texture /media/a/8979352a182bde7c3c651ba2b2f4e0615de819585cc37b7175bcefbca15a6683.jpg | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |

### 教学拆解建议

- 把 `getGrid`、`rayLine`、`rayCircle` 和 `gCD` 抽成独立教学卡。
- 做一个无材质/无 DOF 的最小 polar traversal demo，和普通 voxel DDA 对照。
- 和 #999 Snub Polygon Raymarch Traversal 并排说明：两者都用 cell boundary 限步，但 cell 几何不同。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。

学习说明：

Polar Grid Raymarch Traversal 是一个极坐标网格 traversal 与 SDF raymarch 混合案例。它把径向线和圆弧构成的 polar cell 当作空间分区，用 `gCD` 约束 raymarch 步长，避免跨过 cell 边界；局部几何则由高度函数、纹理和 `opExtrusion()` 挤出成不同高度的径向柱块。Buffer A 输出颜色和深度，Image pass 再用深度做 bokeh/DOF。

在学习地图里，它应该和 voxel DDA、Sparse grid marching、Quadtree Prisms、Snub Polygon Raymarch Traversal 放在一起。它的价值是说明：raymarch 和 grid traversal 可以协作，SDF 负责局部形体，cell boundary 负责安全前进。

学习要点：
- `getGrid()` 用径向 ring id 和角向 id 定义 polar cell，外圈角向分段更多，每圈还可随时间独立旋转。
- `circleIntersect()` 处理内外圆边界，`rayLine()` 处理两条径向边界，四类 crossing distance 合成 `gCD`。
- `map()` 不是纯 SDF：它先更新 `gCD`，再用高度函数、局部极坐标、`smax()` 和 `opExtrusion()` 生成当前 cell 的挤出柱块。
- `rayMarch()` 的 `t += min(d*.9, gCD)` 是混合算法核心，让 SDF 表面距离和 polar cell 边界共同约束步长。
- Buffer A 输出 `vec4(col,t)`，Image pass 的 bokeh 只消费深度做镜头效果；学习 traversal 时应先关闭 DOF 和复杂 BRDF。

练习方向：
- 第一阶段做最小 polar traversal。只显示 ring id、angle id、cell 边界和每圈旋转量，先把极坐标格子分类器调清楚。
- 第二阶段拆边界距离。分别输出内圆、外圆、左径向线、右径向线的 crossing distance，再合成 `gCD` 调试图，记录 ray 方向变化时哪条边界成为限制。
- 第三阶段比较步进规则。将 `t += min(d*.9,gCD)` 改成只用 `d`、只用 `gCD` 和混合三种版本，比较跨 cell 漏判、卡边界和无法命中局部形体的问题。
- 第四阶段先用纯色几何。用纯色挤出柱块替代 BRDF/纹理，确认 traversal 主线后再逐层加入高度纹理、AO、shadow、反射和材质状态。
- 第五阶段工程化状态返回。把 `gCD/gID/gP/gRd` 这类全局状态改写成显式返回结构伪代码，理解 Shadertoy 写法和工程接口的差异。
- 第六阶段拆后处理接口。保留 Buffer A 深度 alpha，单独实现简化 bokeh pass，理解主渲染与镜头后期的接口。
- 第七阶段写学习排序。学习 traversal 时先关闭复杂 DOF 和 BRDF；它应与 voxel DDA、Sparse grid marching、Quadtree Prisms 对照。
- 做 polar cell 走格表：记录当前 ring id、angle id、内圆边界距离、外圆边界距离、两条径向边界距离和最终 `gCD`。极坐标 traversal 的难点是边界类型不同，表格能把它讲清楚。
- 对比笛卡尔 DDA 和 polar traversal：同一条 ray 分别显示经过的 voxel cell 与 polar cell，观察圆弧边界和径向边界如何改变步进节奏。这样能把它和普通体素遍历放在同一学习坐标系里。
- 做重入风险说明：normal、AO、shadow 调用 `map()` 时如果依赖全局 `gCD/gID`，需要明确哪些值只对主 ray 有意义。工程化时应把 traversal 数据和纯距离查询拆开。

## 其他信息

### 可复用技巧

- 非笛卡尔网格也可以做 traversal，关键是算清每类 cell 边界的 crossing distance。
- `t += min(sdfDistance, cellBoundaryDistance)` 是混合 SDF 与空间分区的核心模式。
- 极坐标 cell 可用于径向城市、环形机械结构、放射状地形和仪表盘式 3D 网格。
- 主 pass 写深度，后处理 pass 做 bokeh，是 Shadertoy 中组织 DOF 的实用方式。
- BRDF/纹理/DOF 都是表现层，学习时应先把 traversal 主线拆清。
- 用全局变量传递 `gRd/gCD/gID/gP` 不够工程化，但在 Shadertoy 单文件里能把“距离估计”和“cell 边界估计”连接起来，读源码时要特别追踪这些隐式状态。

### 局限

- 代码体量大，BRDF、纹理和 DOF 会干扰阅读；初学者应先只看 grid traversal 与 `gCD`。
- 它不是通用极坐标 DDA 库，而是面向当前 radial extrusion 场景的工程实现。
- DOF 后处理依赖 Buffer A 写出的深度，本地改 pass 时要保留 alpha/depth 语义。
- `gCD` 依赖 `map()` 内部根据当前 `gRd` 写全局状态，提取成库时应改成显式返回结构，避免 normal/AO/shadow 重入调用时读者误解。

### 二次复查记录

复查日期：2026-07-03

这是一个 raymarch 与 polar grid traversal 结合的技术演示。Buffer A 不是时间反馈模拟，而是把主渲染结果和深度写进 buffer；Image pass 再用深度通道做 bokeh / depth-of-field 后处理。应归为“polar traversal / SDF raymarch / microfacet shading / depth postprocess”。

源码关键路径：

- `getGrid()` 是分类器：径向距离给 `iR`，极角给 `ia`，`aNum=floor(iR*3.)` 让越外圈角向分段越多，`gRot` 让每圈按自己的节奏旋转。
- `circleIntersect()` 处理内/外圆边界，`rayLine()` 处理 wedge 的两条径向边界。四个边界距离合成 `gCD`。
- `map()` 不是纯 SDF。它先更新 `gCD`，再用 `hm()`、局部极坐标、`smax()` 和 `opExtrusion()` 生成当前 cell 的挤出块。
- `rayMarch()` 每步使用 `t += min(d*.9, gCD)`，这是“距离场推进 + cell traversal 约束”的关键。
- `normal()`、`softShadow()`、`calcAO()` 都会重新调用 `map()`，所以 `gRd` 要在主 ray 和 shadow ray 前设置成对应方向。
- Buffer A 最终输出 `vec4(col, t)`，alpha/w 通道保存场景距离。
- Image pass 的 `bokeh()` 读取深度，使用 golden-angle 采样做焦外模糊；注释里的 `DpthFld()` 是较早的简单 DOF 版本，当前主路径用 `bokeh()`。

可学习点：

- 这条适合学习非笛卡尔网格 traversal：极坐标 cell 有两条径向线边界和两条圆边界。
- raymarch 与 traversal 并不是互斥关系；这里用 SDF 负责表面，用 cell boundary 控制安全步长。
- 深度写入 buffer 再后处理，是 Shadertoy 里实现 DOF 的常见工程结构。
- 真正可复刻的最小版本可以只保留 `getGrid/circleIntersect/rayLine/gCD/rayMarch`，先用纯色块验证边界限步，再逐步加高度纹理、AO、BRDF 和 DOF。

### 质量审计记录

- 分类确认：应归入 voxel/grid traversal 与 SDF raymarch 混合技术章节。早期草稿把它归到后处理不准确，主线是 polar cell 边界约束步进，Image pass 的 bokeh 是后处理层。
- 技术可信度：已按源码重读并补齐核心路径：`getGrid`、`circleIntersect`、`rayLine`、`gCD`、`t += min(d*.9,gCD)`、`opExtrusion`、`gP/gID` 材质状态和深度 DOF。当前文档可作为教学手册的极坐标 traversal 样本。
- 学习价值：适合讲非笛卡尔网格 traversal。读者能看到 raymarch 和 grid traversal 可以协作，不必二选一。
- 对照关系：可与 Sparse grid marching、Quadtree Prisms、voxel DDA 和 Polar/spiral SDF 案例对照；本例代表极坐标网格安全步进。
