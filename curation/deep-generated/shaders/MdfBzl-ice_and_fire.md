# ice and fire

```yaml
id: MdfBzl
name: ice and fire
author: mattz
source_url: https://www.shadertoy.com/view/MdfBzl
local_folder: assets/love-top-1000/000174-MdfBzl-ice_and_fire
render_sample: artifacts/render-samples/MdfBzl-ice_and_fire.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张由三角形拼成的抽象图案，左下是橙红火色，右上是蓝青冰色，中间通过大量小三角过渡。它像动态 Delaunay/三角网格可视化，而不是普通像素噪声。

## 代码理解

单 Image pass，无外部输入。代码先定义三角晶格和笛卡尔坐标互转矩阵 `tri2cart/cart2tri`，再用 `randCircleSpline` 为每个整数格点生成随时间平滑移动的扰动点。这个 spline 基于 Catmull-Rom，在整数时间取 hash 出来的圆内随机点，保证格点位置不会突跳。

主函数把像素转换到三角晶格坐标，预计算周围 3x3 共 9 个扰动点，然后遍历 2x2 个 quad，每个 quad 拆成上下两个三角。`tri_color` 对每个三角计算 barycentric 坐标、到三条边的距离和有符号内外距离，只在距离边界半个像素范围内参与加权。颜色由三角顶点 hash 混合出 palette index，再用 barycentric 插值得到平滑色彩。

## 重写简介

一个抖动三角晶格着色器。它让规则三角网格的顶点沿 Catmull-Rom 随机轨迹运动，对邻近三角做重心坐标插值和边界抗锯齿，形成冰火渐变的动态三角剖分。

## 可复用技巧

- 三角网格可先在 lattice 坐标中定位，再映射到笛卡尔空间，邻域查找更简单。
- 随机顶点位置用 spline 过渡，比逐帧 hash 更适合动画。
- 重心坐标既能判断 inside/outside，也能插值每个顶点的颜色属性。
- 以距离三角边界的 `smoothstep` 做权重，可以给程序化三角剖分提供稳定 AA。

## 局限

- 这是 2D triangulation 演示，没有真实 Delaunay 翻边优化。
- 颜色完全由 hash 和 palette 决定，语义层次较少。
- 三角邻域范围固定，极端扰动或尺度变化时需要重新验证覆盖范围。
