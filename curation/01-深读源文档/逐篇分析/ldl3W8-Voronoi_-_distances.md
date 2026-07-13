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

## 简介

一个正确计算 Voronoi 细胞内部距离和边界的教学 shader。它先找到最近特征点，再用最近点与邻居点的中垂线计算 cell 内部到边界的真实距离，从而得到不退化的灰色等距线和精确黄色边界。

## 视觉理解

截图是橙色 Voronoi 边界构成的蜂窝/不规则细胞图案，内部有灰黑色等距线，特征点是发光黄色点。它是非常清楚的数学可视化：边界、特征点和 cell interior distance 都被分层展示。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，MIT 许可证。`voronoi` 不是只求最近点距离，而是两阶段。第一阶段在 3x3 邻域找最近特征点 `mr`。第二阶段再扫描邻域，对每个其他特征点构造两点中垂线，并计算当前点到 cell 边界的正确 interior distance。

`mainImage` 用 `c.x` 画内部等距线和边界，用 `c.yz` 画特征点。`ANIMATE` 会让随机点随时间在格子内移动，所以边界会活起来。

### 教学拆解建议

- 可把两遍 Voronoi 算法整理成独立技术页。
- 与 `Perspex Web Lattice` 做“数学可视化 -> height map 材质化”的对照。
- 许可证为 MIT，复用说明里应保留版权声明。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。

学习说明：

一个正确计算 Voronoi 细胞内部距离和边界的教学 shader。它先找到最近特征点，再用最近点与邻居点的中垂线计算 cell 内部到边界的真实距离，从而得到不退化的灰色等距线和精确黄色边界。

学习要点：
- 这篇是 Voronoi 距离数学参考，不只是蜂窝图案；它讲清最近点距离和 cell 边界距离的区别。
- 第一遍 3x3 扫描只负责找到最近 feature point，确定当前像素属于哪个 cell。
- 第二遍围绕最近 cell 扫邻居点，用最近点和邻点的中垂线计算真正的 interior border distance。
- 特征点、黄色边界和灰色内部等距线都来自同一组距离数据，适合做分层可视化教学。
- 这是蜂窝、裂纹、细胞膜、湿地纹理、材质 ID 分区等 Voronoi 派生效果的前置基础。

练习方向：
- 第一阶段先实现普通 Worley 最近点距离。扫描 3x3 邻域，画出 feature point、最近点方向向量、最近点 id 和最近点距离灰度图；目标是把“到最近点的距离”和“属于哪个 cell”分开理解。
- 第二阶段加入真正的 cell 边界距离。围绕最近 cell 再扫邻居点，用最近点与邻点的中垂线距离计算当前像素到 cell border 的 interior distance；和普通最近点距离并排比较，说明为什么 Worley 距离不能直接生成稳定边线。
- 第三阶段做分层可视化。分别显示 feature point、黄色 cell border、灰色 interior isolines、cell id 色块和最近点方向箭头；同一组数据服务多个图层，是这篇最适合教学的地方。
- 第四阶段开启动画 feature point。让 feature point 在 cell 内运动，观察边界和等距线是否稳定跟随，并记录 feature point 靠近或穿过 cell 边界时的跳变；这样能把 Voronoi 的拓扑切换现象讲清楚。
- 第五阶段测试邻域范围。把第二遍扫描从 3x3、5x5 到更大范围对比，记录边界错误、性能和视觉差异；学习者需要知道“正确”边界距离背后也有邻域预算。
- 第六阶段做四个材质派生。把 border distance 分别用作高度、颜色带、发光线宽和裂纹 mask，生成蜂窝、细胞膜、干裂地面、湿地水线四个小案例；重点是从数学距离迁移到材质控制。
- 第七阶段和 Voronoise 对照。把本篇的“边界/距离几何”与 Voronoise 的“feature point 随机值加权混合”放在一起，解释两者都基于 feature point，但输出语义完全不同。
- 最后把它保存为 MIT 可复用基础技术页，保留作者和许可；后续蜂窝、裂纹、细胞膜、湿地纹理、材质 ID 分区都可以反向链接到这条。

### 学习拆解与前端展示补充

- 增加 two-pass Voronoi diagram。第一遍显示 3x3 最近 feature point、`mr/mg` 和 cell id；第二遍显示 5x5 邻居、中垂线、border distance 和最小边界距离。
- 做 nearest-distance-vs-border-distance comparison。并排展示 Worley 最近点距离、真实 cell interior distance、边界线、等距线和退化错误案例。
- 建 animated-feature stability view。打开/关闭 `ANIMATE`，观察 feature point 移动时 cell 拓扑切换、边界跟随和等距线稳定性。
- 做 material-derivative examples。把 border distance 变成蜂窝高度、裂纹 mask、细胞膜发光、湿地水线和材质 ID 分区五个小例子。
- 前端展示建议：提供 MIT badge、feature-point overlay、bisector-line visualizer、distance-channel toggles、hard/Worley mistake warning 和“Voronoi 内部边界距离基础教程非普通蜂窝装饰图案”提示。

## 其他信息

### 可复用技巧

- 普通 Worley 最近点距离不等于 cell 边界距离，做边线要二次扫描。
- 特征点、边界、内部等距线可以从同一组距离数据分层着色。
- 这是高价值基础样本，适合进入“几何距离/程序纹理”知识库。

### 局限

- 只展示 2D Voronoi，不包含三维或多层材质。
- 输入使用噪声纹理；也提供了可替换的纯程序 hash 注释。
- 重点是数学正确性，不是美术完整场景。

### 二次复查记录

这篇适合放在“Voronoi 距离数学”的核心基础页。它的重要性在于纠正一个常见误解：最近特征点距离可以生成 Worley 纹理，但它并不等于 cell 内部到边界的距离。如果要画稳定边线、等距线或后续做材质分区，必须计算到最近 cell 边界的正确距离。

`voronoi()` 分两遍。第一遍在 3x3 邻域中找离当前点最近的特征点，记录最近点相对向量 `mr` 和格子偏移 `mg`。这一步得到的是“我属于哪个 cell”。第二遍从这个最近 cell 出发扫 5x5 邻域，对每个其它特征点 `r` 构造最近点与邻点之间的中垂线，用 `dot(0.5*(mr+r), normalize(r-mr))` 求当前点到边界的距离，并取最小值。

返回值 `vec3(md, mr)` 同时服务三层可视化。`md` 用于内部灰色等距线和黄色 cell 边界；`mr` 的长度用于画特征点。这样一张图同时展示了 feature point、cell border 和 interior distance，教学信息密度非常高。

`ANIMATE` 宏让特征点通过 `sin(iTime + TAU*o)` 在格子内移动。这个动画不仅是装饰，也能证明算法的稳定性：当点移动时，边界和等距线仍然正确贴合中垂线结构，而不是出现普通最近点距离常见的退化边线。

手册中应把它作为所有 Voronoi 派生 shader 的前置知识。`Perspex Web Lattice`、裂纹、蜂窝、细胞膜、湿地纹理等条目都可以回链到这里：先理解正确 cell 边界距离，再理解如何把它变成高度、颜色、发光或材质 ID。

### 质量审计记录

这篇应归到“Voronoi 内部距离 / 程序纹理基础参考”。它不是装饰蜂窝图案，而是精确解释如何计算 cell 内部到边界的距离。学习上它应作为所有蜂窝、裂纹、细胞、网格材质的前置条目。

源码是两阶段 `voronoi()`。第一阶段扫 3x3 邻域，找到最近 feature point，记录 `mr` 和 `mg`；第二阶段围绕最近 cell 再扫 5x5 邻域，用最近点和邻点的中垂线距离 `dot(0.5*(mr+r), normalize(r-mr))` 求真正 cell border distance。`mainImage()` 再把 `c.x` 用作等距线和黄色边界，把 `length(c.yz)` 用于 feature point 可视化。

`ANIMATE` 让 feature points 在 cell 内运动，这不仅是视觉变化，也验证边界距离在动态情况下仍稳定。源码完整标注 MIT 和 Inigo Quilez 版权，复用时保留版权声明即可。教学书里应把它和普通 Worley 最近点距离明确区分。
