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

## 简介

一个基于二十面体折叠的球面测地线铺砖 shader。它把球面先分解到二十面体对称域，在局部三角面上生成 tile，再投影成均匀的球面网格，并用 SDF 光照和 glow 做成发光几何壳。

## 视觉理解

截图是一个深色球体，上面覆盖白色六边形/三角形近似的测地线网格，边缘带绿色、洋红色霓虹光。它看起来像发光的足球、分子壳或科幻护盾。

这个 shader 的价值在于“球面均匀铺砖”。它避免了普通经纬度坐标在两极挤压的问题。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，核心是二十面体域折叠。`initIcosahedron` 建立折叠平面，`pModIcosahedron`/`faceToSphere` 把空间点映射到二十面体面片，再投影回球面。随后在每个面内做三角/六边形 tile，构造 `Model`，用 SDF raymarch 命中球面上的边线和面片。

`map` 先做模型旋转，再调用 `geodesicModel`。`doLighting` 负责漫反射、背光、菲涅尔和 glow。相机可自动转动，也保留鼠标控制宏。

### 教学拆解建议

- 可补二十面体基本域、局部三角 tile、球面投影三阶段图。
- 把 `pModIcosahedron()` 与普通 `mod()` 重复空间放在同一知识页对照。
- 前端源码重点跳转 `initIcosahedron()`、`geodesicTriPoints()`、`hexModel()`。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、星空、星云、行星与宇宙尺度。难度 4，定位：进阶样本。

学习说明：

一个基于二十面体折叠的球面测地线铺砖 shader。它把球面先分解到二十面体对称域，在局部三角面上生成 tile，再投影成均匀的球面网格，并用 SDF 光照和 glow 做成发光几何壳。

学习要点：
- 球面图案不一定用经纬度 UV；二十面体对称域折叠能减少极点挤压，让 tile 在球面上更均匀。
- `pModIcosahedron` 类似球面版 `mod`：把任意方向折回一个二十面体基本面域，再在局部面片里处理图案。
- 局部三角 tile 先在 2D 面坐标中求点、边和中心，再通过 `faceToSphere` 投回球面，避免直接在球面上硬做平铺。
- `geodesicModel` 用大圆边界、outer/inner shell 和 rounded max 建出有厚度的发光面片，不只是画贴图线。
- `Model(dist/albedo/glow)` 同时携带距离、颜色和发光信息，适合复杂 SDF 场景中把几何和材质一起返回。

练习方向：
- 第一阶段在平面三角格中生成 tile 点、边和中心，确认局部铺砖规则，不急着上球面；输出最近点、最近边和 cell id 三张调试图。局部规则稳定后，再进入二十面体折叠。
- 第二阶段实现简化二十面体方向折叠，把球面方向归入基本面域，并用不同颜色可视化每个折叠域；这一步相当于球面版 `mod`。要记录折叠域边界，因为后续 seam 问题大多来自这里。
- 第三阶段把局部三角 tile 投影回球面，比较经纬度网格和二十面体折叠网格在极点附近的畸变差异；让学习者看到为什么不用普通经纬 UV。这个对照是本案例最重要的几何直觉。
- 第四阶段用 SDF 给球面边线添加厚度、inner/outer shell 和 rounded max，让它成为有几何厚度的壳而不是贴图线；分别显示外壳、内壳和边线厚度。厚度使它能进入 raymarch 场景，而不是只做屏幕图案。
- 第五阶段将 `Model(dist/albedo/glow)` 式返回结构用于距离、颜色和发光分离，做成科幻护盾、星球分区壳或几何能量罩。这个返回结构适合复杂 SDF 场景中把几何和材质一起传递。
- 第六阶段调整 tile 密度、边线厚度、glow 强度和球壳半径，记录从测地线网格、蜂巢护盾到星球分区外壳的变化。密度太高会变成噪声壳，太低则失去测地线均匀感。
- 第七阶段学习时分开“二十面体折叠”和“局部 tile”，不要把它误读成严格拓扑建模；它主要服务球面网格美术效果。若要真实 geodesic mesh，还需要单独的拓扑生成和网格索引。
- 第八阶段文档中标注源码许可未明时谨慎复用，优先抽取球面对称域折叠方法和返回结构思想。分类上应进入球面铺砖/对称域重复，而不是普通 hex pattern。

### 学习拆解与前端展示补充

- 学习入口应是“球面对称域折叠”。这篇不是经纬度贴图，而是先把方向折进二十面体基本域，再在局部三角面生成 tile 并投回球面。
- 前端应提供三阶段视图：二十面体折叠域、局部三角 tile、投回球面的 geodesic 壳。每阶段都显示当前点的局部坐标、cell/face id、边界和 seam 风险。
- 调试图建议包括经纬网对照、二十面体基本域颜色、局部 tile 点/边/中心、outer shell、inner shell、边线厚度、glow 通道和最终发光球壳。
- 可交互参数建议包括 tile 密度、球壳半径、边线厚度、inner/outer shell、glow、旋转、鼠标相机和经纬网/二十面体折叠对照。最重要的对照是极点附近畸变。
- 前端展示建议：详情页做“从 mod 到对称域折叠”的教学面板，左侧比较平面 mod、经纬 UV 和二十面体折叠，右侧显示最终 geodesic tiling 与 `Model(dist/albedo/glow)` 分层。

## 其他信息

### 可复用技巧

- 球面图案不一定用经纬度 UV，二十面体折叠能显著减少极点畸变。
- 把铺砖算法放在局部面片，再投影到球面，适合护盾、星球分区、球形 UI。
- `Model` 结构同时保存距离、颜色、glow，便于复杂 SDF 着色。

### 局限

- 算法概念门槛较高，学习时要把“二十面体折叠”和“局部 tile”分开看。
- 它强调网格美术效果，不是严格拓扑建模。
- 近距离观察时边线厚度和抗锯齿仍依赖 raymarch 参数。

### 二次复查记录

这篇适合放在“球面铺砖 / 对称域折叠”的高级图案章节。它解决的是经纬度 UV 常见的两极挤压问题：如果直接在球面上用平面纹理，会在极点附近出现严重畸变；这里先把球面折进二十面体对称域，再在局部三角面里生成 tile，最后投回球面。

第一层是二十面体折叠。`initIcosahedron()` 建立面平面和折叠平面，`pModIcosahedron()` 通过 `abs()` 和 `pReflect()` 把任意空间点折到一个基本面域。学习时可以把它理解成球面版的 `mod`：普通重复空间把点折回方格 cell，这里把方向折回二十面体的一个代表面。

第二层是局部三角铺砖。`icosahedronFaceCoordinates()` 把球面方向投到当前二十面体面的 2D 坐标，`closestTriPoints()` 在该 2D 平面上求最近三角 tile 的顶点、边中点和中心，`faceToSphere()` 再把这些 2D 点投回球面。这样图案是在局部平面里生成，但最终顶点和边都落在球面方向上。

第三层才是 SDF 建模。`geodesicModel()` 对一个三角 tile 的三个顶点分别调用 `hexModel()`，用球面上的大圆边界、outer/inner shell 和 rounded max 组合出有厚度的发光面片。`Model` 同时带 `dist/albedo/glow`，让 raymarch、材质和 glow 信息一起返回。

这篇可和 `Octagrams` 对照：两者都是重复图案，但 `Octagrams` 是笛卡尔空间的周期 cell，`Geodesic tiling` 是球面对称域的重复。它很适合教学“重复不只有 mod，一切对称群折叠都可以成为重复生成器”。

### 质量审计记录

本轮复核把它稳定归入“球面对称域折叠 / 测地线铺砖”。本地样张是覆盖球面的六边形/三角近似发光壳；源码核心不是经纬度 UV，而是 `initIcosahedron()`、`pModIcosahedron()`、`geodesicTriPoints()`、`faceToSphere()` 和 `hexModel()` 的组合。

学习价值在三阶段结构：先用二十面体镜像折叠把方向归入基本面域，再在局部三角平面里求最近 tile 点，最后把局部点投回球面并用 SDF 建出有厚度的发光面片。这个条目适合与普通 `mod()` 重复空间对照，说明重复生成不只发生在直角网格，也可以发生在对称群基本域里。

本地源码未见明确开源许可文本；知识库中按学习分析归档。复用时优先抽取“球面铺砖方法”和 `Model(dist/albedo/glow)` 返回结构，而不是整体搬运。
