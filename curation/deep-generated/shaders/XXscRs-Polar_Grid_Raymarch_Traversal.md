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
draft_source: curation/generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md
```

## 视觉判断

画面是一个由极坐标网格挤出的径向建筑/柱块动画，像从中心向外展开的环形城市或机械地形。表面有粗糙材质、微表面高光、AO、软阴影和焦外模糊；画面末端确实有 DOF/bokeh 后处理，但主体不是图像滤镜，而是“polar grid traversal + SDF raymarch”的几何技术演示。

原始标签包括：raymarching, grid, bokeh, geometry, polar, traversal。

原始描述线索：Combining raymarching and traversal methods to produce an extruded radial animation.

它适合放在“非笛卡尔网格 traversal”章节。极坐标 cell 的边界不是普通 x/y/z 体素面，而是径向线和圆弧边界；代码把这些边界距离和 SDF 表面距离一起用于步进，避免 raymarch 一步跨过当前 cell。

## 代码理解

代码结构是 Common + Buffer A + Image。Common 提供 BRDF、SDF、采样与几何辅助；Buffer A 做主 raymarch/traversal 渲染并把深度写到 alpha；Image pass 读取 Buffer A 做 bokeh / depth-of-field。

核心函数不是单一 `map()`。`getGrid()`、`rayLine()`、`rayCircle()` 用来计算 ray 与极坐标 cell 边界的关系；`map()` 既返回局部 SDF 距离，也更新全局 cell crossing distance `gCD`；`rayMarch()` 使用 `t += min(d*.9, gCD)`，把普通 sphere tracing 和 cell traversal 约束结合起来。

- GLSL 行数：1108
- GLSL 字节数：36650
- 主要函数名：`BRDF`, `D_GGX`, `DpthFld`, `G1_GGX_Schlick`, `G_Smith`, `bokeh`, `calcAO`, `circleIntersect`, `cosDir`, `getGrid`, `hash11B`, `hash21`, `hash23`, `hash31`, `hm`, `mainImage`, `map`, `normal`, `opExtrusion`, `rayLine`, `rayMarch`, `render`, `rot2`, `sBoxS`, `sign2`, `smax`, `smin`, `softShadow`, `tex3D`

- bufferReads: 0
- textureSamples: 3
- loops: 6
- noiseMentions: 7
- raymarchMentions: 8
- sdfMentions: 15
- lightingMentions: 28
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>2:cubemap /media/a/488bd40303a2e2b9a71987e48c66ef41f5e937174bf316d3ed0e86410784b919.jpg<br>1:texture /media/a/8979352a182bde7c3c651ba2b2f4e0615de819585cc37b7175bcefbca15a6683.jpg | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

Polar Grid Raymarch Traversal 是一个极坐标网格 traversal 与 SDF raymarch 混合案例。它把径向线和圆弧构成的 polar cell 当作空间分区，用 `gCD` 约束 raymarch 步长，避免跨过 cell 边界；局部几何则由高度函数、纹理和 `opExtrusion()` 挤出成不同高度的径向柱块。Buffer A 输出颜色和深度，Image pass 再用深度做 bokeh/DOF。

在学习地图里，它应该和 voxel DDA、Sparse grid marching、Quadtree Prisms、Snub Polygon Raymarch Traversal 放在一起。它的价值是说明：raymarch 和 grid traversal 可以协作，SDF 负责局部形体，cell boundary 负责安全前进。

## 可复用技巧

- 非笛卡尔网格也可以做 traversal，关键是算清每类 cell 边界的 crossing distance。
- `t += min(sdfDistance, cellBoundaryDistance)` 是混合 SDF 与空间分区的核心模式。
- 极坐标 cell 可用于径向城市、环形机械结构、放射状地形和仪表盘式 3D 网格。
- 主 pass 写深度，后处理 pass 做 bokeh，是 Shadertoy 中组织 DOF 的实用方式。
- BRDF/纹理/DOF 都是表现层，学习时应先把 traversal 主线拆清。

## 局限

- 代码体量大，BRDF、纹理和 DOF 会干扰阅读；初学者应先只看 grid traversal 与 `gCD`。
- 它不是通用极坐标 DDA 库，而是面向当前 radial extrusion 场景的工程实现。
- DOF 后处理依赖 Buffer A 写出的深度，本地改 pass 时要保留 alpha/depth 语义。
- 源码复杂，后续如果作为生成参考，应先抽出最小 polar cell stepping 示例。

## 后续复查重点

- 把 `getGrid`、`rayLine`、`rayCircle` 和 `gCD` 抽成独立教学卡。
- 做一个无材质/无 DOF 的最小 polar traversal demo，和普通 voxel DDA 对照。
- 和 #999 Snub Polygon Raymarch Traversal 并排说明：两者都用 cell boundary 限步，但 cell 几何不同。

## 二次复查记录

复查日期：2026-07-03

这是一个 raymarch 与 polar grid traversal 结合的技术演示。Buffer A 不是时间反馈模拟，而是把主渲染结果和深度写进 buffer；Image pass 再用深度通道做 bokeh / depth-of-field 后处理。应归为“polar traversal / SDF raymarch / microfacet shading / depth postprocess”。

源码关键路径：

- Common 实现 Cook-Torrance / GGX 风格 BRDF，供 Buffer A 的材质光照使用。
- Buffer A 的 `getGrid()`、`rayLine()`、`rayCircle()` 负责极坐标格子的直线边界与圆形边界求交。
- `map()` 不只是普通 SDF，它还计算当前 ray 到下一个 polar cell wall 的距离 `gCD`，让 raymarch 步长可以被格子边界裁剪。
- `rayMarch()` 每步使用 `t += min(d*.9, gCD)`，这是“距离场推进 + cell traversal 约束”的关键。
- 表面高度来自 `hm()` 和纹理采样，格子块被 `opExtrusion()` 拉成不同高度的径向柱块。
- Buffer A 最终输出 `vec4(col, t)`，alpha/w 通道保存场景距离。
- Image pass 的 `bokeh()` / `DpthFld()` 读取深度，做多样本焦外模糊。

可学习点：

- 这条适合学习非笛卡尔网格 traversal：极坐标 cell 有两条径向线边界和两条圆边界。
- raymarch 与 traversal 并不是互斥关系；这里用 SDF 负责表面，用 cell boundary 控制安全步长。
- 深度写入 buffer 再后处理，是 Shadertoy 里实现 DOF 的常见工程结构。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md`
- Local folder: `assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal`
- Thumbnail: `assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal/thumbnail.jpg`

## 质量审计记录

- 分类确认：应归入 voxel/grid traversal 与 SDF raymarch 混合技术章节。早期草稿把它归到后处理不准确，主线是 polar cell 边界约束步进，Image pass 的 bokeh 是后处理层。
- 技术可信度：二次复查已纠正核心路径：`getGrid`/`rayLine`/`rayCircle`、`gCD`、`t += min(d*.9,gCD)`、`opExtrusion` 和深度 DOF。需要后续补更细的人工源码解释，因为当前前半段仍保留机器草稿。
- 学习价值：适合讲非笛卡尔网格 traversal。读者能看到 raymarch 和 grid traversal 可以协作，不必二选一。
- 对照关系：可与 Sparse grid marching、Quadtree Prisms、voxel DDA 和 Polar/spiral SDF 案例对照；本例代表极坐标网格安全步进。
