# Geodesic tiling

```yaml
id: llVXRd
name: Geodesic tiling
author: tdhooper
source_url: https://www.shadertoy.com/view/llVXRd
local_folder: assets/love-top-1000/000481-llVXRd-Geodesic_tiling
render_sample: artifacts/render-samples/llVXRd-Geodesic_tiling.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个深色球体，上面覆盖白色六边形/三角形近似的测地线网格，边缘带绿色、洋红色霓虹光。它看起来像发光的足球、分子壳或科幻护盾。

这个 shader 的价值在于“球面均匀铺砖”。它避免了普通经纬度坐标在两极挤压的问题。

## 代码理解

单 Image pass，核心是二十面体域折叠。`initIcosahedron` 建立折叠平面，`pModIcosahedron`/`faceToSphere` 把空间点映射到二十面体面片，再投影回球面。随后在每个面内做三角/六边形 tile，构造 `Model`，用 SDF raymarch 命中球面上的边线和面片。

`map` 先做模型旋转，再调用 `geodesicModel`。`doLighting` 负责漫反射、背光、菲涅尔和 glow。相机可自动转动，也保留鼠标控制宏。

## 重写简介

一个基于二十面体折叠的球面测地线铺砖 shader。它把球面先分解到二十面体对称域，在局部三角面上生成 tile，再投影成均匀的球面网格，并用 SDF 光照和 glow 做成发光几何壳。

## 可复用技巧

- 球面图案不一定用经纬度 UV，二十面体折叠能显著减少极点畸变。
- 把铺砖算法放在局部面片，再投影到球面，适合护盾、星球分区、球形 UI。
- `Model` 结构同时保存距离、颜色、glow，便于复杂 SDF 着色。

## 局限

- 算法概念门槛较高，学习时要把“二十面体折叠”和“局部 tile”分开看。
- 它强调网格美术效果，不是严格拓扑建模。
- 近距离观察时边线厚度和抗锯齿仍依赖 raymarch 参数。

