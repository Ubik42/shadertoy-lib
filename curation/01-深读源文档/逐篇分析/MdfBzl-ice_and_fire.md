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

## 简介

一个抖动三角晶格着色器。它让规则三角网格的顶点沿 Catmull-Rom 随机轨迹运动，对邻近三角做重心坐标插值和边界抗锯齿，形成冰火渐变的动态三角剖分。

## 视觉理解

截图是一张由三角形拼成的抽象图案，左下是橙红火色，右上是蓝青冰色，中间通过大量小三角过渡。它像动态 Delaunay/三角网格可视化，而不是普通像素噪声。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。代码先定义三角晶格和笛卡尔坐标互转矩阵 `tri2cart/cart2tri`，再用 `randCircleSpline` 为每个整数格点生成随时间平滑移动的扰动点。这个 spline 基于 Catmull-Rom，在整数时间取 hash 出来的圆内随机点，保证格点位置不会突跳。

主函数把像素转换到三角晶格坐标，预计算周围 3x3 共 9 个扰动点，然后遍历 2x2 个 quad，每个 quad 拆成上下两个三角。`tri_color` 对每个三角计算 barycentric 坐标、到三条边的距离和有符号内外距离，只在距离边界半个像素范围内参与加权。颜色由三角顶点 hash 混合出 palette index，再用 barycentric 插值得到平滑色彩。

### 教学拆解建议

- 标签建议：三角晶格、Catmull-Rom 随机动画、barycentric、程序 AA、palette interpolation。
- 手册中应画出 `cart2tri 定位 -> 邻域顶点 -> quad 拆三角 -> barycentric 上色`。
- 可与 Delaunay/Voronoi 区分：本条是扰动规则三角格，不是拓扑会翻边的剖分。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Hash、随机、噪声与 fBM。难度 3，定位：教程样本。

学习说明：

一个抖动三角晶格着色器。它让规则三角网格的顶点沿 Catmull-Rom 随机轨迹运动，对邻近三角做重心坐标插值和边界抗锯齿，形成冰火渐变的动态三角剖分。

学习要点：
- 三角网格可先在 lattice 坐标中定位，再映射到笛卡尔空间，邻域查找更简单。
- 随机顶点位置用 spline 过渡，比逐帧 hash 更适合动画。
- 重心坐标既能判断 inside/outside，也能插值每个顶点的颜色属性。
- 以距离三角边界的 smoothstep 做权重，可以给程序化三角剖分提供稳定 AA。

练习方向：
- 第一阶段先实现三角晶格坐标。写 `tri2cart/cart2tri`，把屏幕点映射到 lattice 坐标，用颜色标出当前 cell、局部坐标轴、邻域范围和三角方向；先确认坐标系稳定。
- 第二阶段生成连续运动顶点。对每个整数格点用 hash 生成随机偏移，再用 Catmull-Rom/spline 在整数时间之间平滑连接；和逐帧 hash 跳变版本对比，观察随机动画如何保持时间连续。
- 第三阶段做局部三角查找。取当前点周围 3x3 顶点邻域，把 2x2 quad 拆成上下三角，逐个判断像素落在哪个三角内；输出命中三角 id、三个顶点 id 和最近边。
- 第四阶段手写 barycentric 坐标。用 barycentric 同时做 inside/outside 判断、顶点 palette 颜色插值和距离边界的权重；观察顶点颜色如何在三角内部平滑过渡。
- 第五阶段添加边界 AA。计算到三条边的 signed distance，用 `smoothstep` 做抗锯齿边界，再与无 AA 版本对照闪烁、锯齿、边界宽度和运动稳定性。
- 第六阶段拆配色。让 palette 从冷蓝到暖橙变化，单独显示顶点 palette index、插值色和边缘线；说明“ice/fire”主要是顶点颜色插值和调色主题，不是热力模拟。
- 第七阶段测试拓扑边界。放大顶点偏移、降低晶格尺寸、改变时间速度，观察三角翻转、交叉或边界错判；解释它是扰动规则三角格，不是真正 Delaunay 翻边剖分。
- 最后把它作为 2D 程序几何/barycentric 入门：局部晶格查询、连续随机顶点、三角内插值、边界 AA 是核心，可迁移到低多边形背景、热力图和抽象 UI。

### 学习拆解与前端展示补充

- 这篇应作为三角晶格与重心坐标教学案例。前端要从 `tri2cart/cart2tri` 坐标系开始，显示 lattice cell、局部坐标轴、邻域范围和三角方向。
- 动画层要拆出 `randCircleSpline`：整数时间随机点、Catmull-Rom 平滑、逐帧 hash 跳变对照。用户能看到随机顶点动画为什么需要时间连续性。
- `tri_color` 是核心学习面板：命中三角 id、三个顶点 id、barycentric 坐标、inside/outside、最近边距离、AA 权重和顶点 palette 插值。
- 需要明确它不是严格 Delaunay。前端可以提供大扰动导致三角翻转/交叉的测试，说明它是扰动规则三角格，而不是会翻边优化的剖分算法。
- 前端展示建议：做成“Ice and Fire 三角晶格实验台”，包含 lattice 坐标、运动顶点、局部三角查找、barycentric/AA、palette 插值、扰动边界和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- 三角网格可先在 lattice 坐标中定位，再映射到笛卡尔空间，邻域查找更简单。
- 随机顶点位置用 spline 过渡，比逐帧 hash 更适合动画。
- 重心坐标既能判断 inside/outside，也能插值每个顶点的颜色属性。
- 以距离三角边界的 `smoothstep` 做权重，可以给程序化三角剖分提供稳定 AA。

### 局限

- 这是 2D triangulation 演示，没有真实 Delaunay 翻边优化。
- 颜色完全由 hash 和 palette 决定，语义层次较少。
- 三角邻域范围固定，极端扰动或尺度变化时需要重新验证覆盖范围。

### 二次复查记录

这条应放进“三角晶格、重心坐标与程序 AA”章节。它先用 `tri2cart/cart2tri` 在三角晶格和笛卡尔坐标之间切换，定位当前像素附近的 lattice cell，再用 3x3 邻域缓存扰动后的顶点位置。这样主循环只需要检查周围 2x2 个 quad 拆成的三角形，结构比直接在屏幕空间找三角更清楚。

动画的关键是 `randCircleSpline`。每个整数格点不是逐帧 hash 跳动，而是在整数时间采随机圆内点，再通过 Catmull-Rom 一类 spline 做平滑过渡。顶点位置因此像动态流体网格一样连续移动，适合讲“随机程序动画也需要时间连续性”。

`tri_color` 是最值得拆解的函数：用三角顶点差向量算 barycentric 坐标，既判断当前点是否在三角内部，又用重心权重插值每个顶点的 palette index。边界 AA 则来自到三条边的有符号距离和 `smoothstep(0.5*scl, -0.5*scl, d)`。它适合放在 2D 几何章节，和普通矩形 grid、Voronoi cell 对照。

### 质量审计记录

审计结论：这条应归入“2D 程序几何：三角晶格与重心坐标”，不是泛泛的抽象背景。它最有教学价值的地方是把规则三角 lattice、时间连续的随机顶点、三角内外判断、边界 AA 和调色插值组成了一套很干净的 2D 几何 pipeline。

教学拆解建议从坐标系开始。`tri2cart/cart2tri` 让像素能在三角晶格空间中定位，随后只需要取 3x3 邻域点，再检查 2x2 个 quad 拆出的上下三角。这个结构说明“程序化网格”不必先建立真实 mesh，也能在 fragment shader 中按需评估局部三角。

动画和着色要分开讲。`randCircleSpline` 用 hash 生成整数时间上的圆内随机点，再用 Catmull-Rom 平滑连接，解决了随机动画突跳问题；`tri_color` 用 barycentric 坐标判断 inside/outside 并插值顶点 palette index，边缘用距离到线段的 signed distance 和 `smoothstep` 做像素级 AA。它是学习 barycentric 的很好案例。

质量边界：源码许可是 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。标签里有 fakedelaunay，本质仍是扰动规则三角格，没有执行 Delaunay 翻边优化。前端分类和手册标题应避免把它写成严格 Delaunay 算法。
