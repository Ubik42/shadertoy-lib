# Voronoi - distances

```yaml
id: ldl3W8
name: Voronoi - distances
author: iq
source_url: https://www.shadertoy.com/view/ldl3W8
local_folder: assets/love-top-1000/000444-ldl3W8-Voronoi_-_distances
render_sample: artifacts/render-samples/ldl3W8-Voronoi_-_distances.png
deep_status: reviewed_visual_and_code_mit_voronoi_interior_distance_reference_quality
```

## 视觉判断

截图是橙色 Voronoi 边界构成的蜂窝/不规则细胞图案，内部有灰黑色等距线，特征点是发光黄色点。它是非常清楚的数学可视化：边界、特征点和 cell interior distance 都被分层展示。

## 代码理解

单 Image pass，MIT 许可证。`voronoi` 不是只求最近点距离，而是两阶段。第一阶段在 3x3 邻域找最近特征点 `mr`。第二阶段再扫描邻域，对每个其他特征点构造两点中垂线，并计算当前点到 cell 边界的正确 interior distance。

`mainImage` 用 `c.x` 画内部等距线和边界，用 `c.yz` 画特征点。`ANIMATE` 会让随机点随时间在格子内移动，所以边界会活起来。

## 重写简介

一个正确计算 Voronoi 细胞内部距离和边界的教学 shader。它先找到最近特征点，再用最近点与邻居点的中垂线计算 cell 内部到边界的真实距离，从而得到不退化的灰色等距线和精确黄色边界。

## 可复用技巧

- 普通 Worley 最近点距离不等于 cell 边界距离，做边线要二次扫描。
- 特征点、边界、内部等距线可以从同一组距离数据分层着色。
- 这是高价值基础样本，适合进入“几何距离/程序纹理”知识库。

## 局限

- 只展示 2D Voronoi，不包含三维或多层材质。
- 输入使用噪声纹理；也提供了可替换的纯程序 hash 注释。
- 重点是数学正确性，不是美术完整场景。

## 二次复查记录

这篇适合放在“Voronoi 距离数学”的核心基础页。它的重要性在于纠正一个常见误解：最近特征点距离可以生成 Worley 纹理，但它并不等于 cell 内部到边界的距离。如果要画稳定边线、等距线或后续做材质分区，必须计算到最近 cell 边界的正确距离。

`voronoi()` 分两遍。第一遍在 3x3 邻域中找离当前点最近的特征点，记录最近点相对向量 `mr` 和格子偏移 `mg`。这一步得到的是“我属于哪个 cell”。第二遍从这个最近 cell 出发扫 5x5 邻域，对每个其它特征点 `r` 构造最近点与邻点之间的中垂线，用 `dot(0.5*(mr+r), normalize(r-mr))` 求当前点到边界的距离，并取最小值。

返回值 `vec3(md, mr)` 同时服务三层可视化。`md` 用于内部灰色等距线和黄色 cell 边界；`mr` 的长度用于画特征点。这样一张图同时展示了 feature point、cell border 和 interior distance，教学信息密度非常高。

`ANIMATE` 宏让特征点通过 `sin(iTime + TAU*o)` 在格子内移动。这个动画不仅是装饰，也能证明算法的稳定性：当点移动时，边界和等距线仍然正确贴合中垂线结构，而不是出现普通最近点距离常见的退化边线。

手册中应把它作为所有 Voronoi 派生 shader 的前置知识。`Perspex Web Lattice`、裂纹、蜂窝、细胞膜、湿地纹理等条目都可以回链到这里：先理解正确 cell 边界距离，再理解如何把它变成高度、颜色、发光或材质 ID。

## 后续复查重点

- 可把两遍 Voronoi 算法整理成独立技术页。
- 与 `Perspex Web Lattice` 做“数学可视化 -> height map 材质化”的对照。
- 许可证为 MIT，复用说明里应保留版权声明。

## 质量审计记录

这篇应归到“Voronoi 内部距离 / 程序纹理基础参考”。它不是装饰蜂窝图案，而是精确解释如何计算 cell 内部到边界的距离。学习上它应作为所有蜂窝、裂纹、细胞、网格材质的前置条目。

源码是两阶段 `voronoi()`。第一阶段扫 3x3 邻域，找到最近 feature point，记录 `mr` 和 `mg`；第二阶段围绕最近 cell 再扫 5x5 邻域，用最近点和邻点的中垂线距离 `dot(0.5*(mr+r), normalize(r-mr))` 求真正 cell border distance。`mainImage()` 再把 `c.x` 用作等距线和黄色边界，把 `length(c.yz)` 用于 feature point 可视化。

`ANIMATE` 让 feature points 在 cell 内运动，这不仅是视觉变化，也验证边界距离在动态情况下仍稳定。源码完整标注 MIT 和 Inigo Quilez 版权，复用时保留版权声明即可。教学书里应把它和普通 Worley 最近点距离明确区分。
