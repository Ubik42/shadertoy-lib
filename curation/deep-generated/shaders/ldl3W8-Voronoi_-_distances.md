# Voronoi - distances

```yaml
id: ldl3W8
name: Voronoi - distances
author: iq
source_url: https://www.shadertoy.com/view/ldl3W8
local_folder: assets/love-top-1000/000444-ldl3W8-Voronoi_-_distances
render_sample: artifacts/render-samples/ldl3W8-Voronoi_-_distances.png
deep_status: reviewed_visual_and_code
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

