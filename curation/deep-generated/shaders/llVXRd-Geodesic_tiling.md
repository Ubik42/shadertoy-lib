# Geodesic tiling

```yaml
id: llVXRd
name: Geodesic tiling
author: tdhooper
source_url: https://www.shadertoy.com/view/llVXRd
local_folder: assets/love-top-1000/000481-llVXRd-Geodesic_tiling
render_sample: artifacts/render-samples/llVXRd-Geodesic_tiling.png
deep_status: reviewed_visual_and_code_geodesic_sphere_tiling_quality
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

## 二次复查记录

这篇适合放在“球面铺砖 / 对称域折叠”的高级图案章节。它解决的是经纬度 UV 常见的两极挤压问题：如果直接在球面上用平面纹理，会在极点附近出现严重畸变；这里先把球面折进二十面体对称域，再在局部三角面里生成 tile，最后投回球面。

第一层是二十面体折叠。`initIcosahedron()` 建立面平面和折叠平面，`pModIcosahedron()` 通过 `abs()` 和 `pReflect()` 把任意空间点折到一个基本面域。学习时可以把它理解成球面版的 `mod`：普通重复空间把点折回方格 cell，这里把方向折回二十面体的一个代表面。

第二层是局部三角铺砖。`icosahedronFaceCoordinates()` 把球面方向投到当前二十面体面的 2D 坐标，`closestTriPoints()` 在该 2D 平面上求最近三角 tile 的顶点、边中点和中心，`faceToSphere()` 再把这些 2D 点投回球面。这样图案是在局部平面里生成，但最终顶点和边都落在球面方向上。

第三层才是 SDF 建模。`geodesicModel()` 对一个三角 tile 的三个顶点分别调用 `hexModel()`，用球面上的大圆边界、outer/inner shell 和 rounded max 组合出有厚度的发光面片。`Model` 同时带 `dist/albedo/glow`，让 raymarch、材质和 glow 信息一起返回。

这篇可和 `Octagrams` 对照：两者都是重复图案，但 `Octagrams` 是笛卡尔空间的周期 cell，`Geodesic tiling` 是球面对称域的重复。它很适合教学“重复不只有 mod，一切对称群折叠都可以成为重复生成器”。

## 后续复查重点

- 可补二十面体基本域、局部三角 tile、球面投影三阶段图。
- 把 `pModIcosahedron()` 与普通 `mod()` 重复空间放在同一知识页对照。
- 前端源码重点跳转 `initIcosahedron()`、`geodesicTriPoints()`、`hexModel()`。

## 质量审计记录

本轮复核把它稳定归入“球面对称域折叠 / 测地线铺砖”。本地样张是覆盖球面的六边形/三角近似发光壳；源码核心不是经纬度 UV，而是 `initIcosahedron()`、`pModIcosahedron()`、`geodesicTriPoints()`、`faceToSphere()` 和 `hexModel()` 的组合。

学习价值在三阶段结构：先用二十面体镜像折叠把方向归入基本面域，再在局部三角平面里求最近 tile 点，最后把局部点投回球面并用 SDF 建出有厚度的发光面片。这个条目适合与普通 `mod()` 重复空间对照，说明重复生成不只发生在直角网格，也可以发生在对称群基本域里。

本地源码未见明确开源许可文本；知识库中按学习分析归档。复用时优先抽取“球面铺砖方法”和 `Model(dist/albedo/glow)` 返回结构，而不是整体搬运。
