# Voronoi - basic

```yaml
id: MslGD8
name: Voronoi - basic
author: iq
source_url: https://www.shadertoy.com/view/MslGD8
local_folder: assets/love-top-1000/000170-MslGD8-Voronoi_-_basic
render_sample: artifacts/render-samples/MslGD8-Voronoi_-_basic.png
deep_status: reviewed_visual_and_code
```

## 简介

一个最小 2D Voronoi/Worley 教学 shader。它遍历 3x3 邻域找最近 feature point，返回距离和 cell ID，并用动画 feature point、palette 和距离衰减生成彩色细胞图案。

## 视觉理解

截图是彩色 2D Voronoi 图案，cell 以蓝、黄、红、青等颜色区分，内部有从 feature point 向边界渐暗的阴影，每个 cell 中心有黑点。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。`hash(vec2)` 把 cell ID 映射成二维随机点。`voronoi` 对当前坐标 `x` 取 `floor/fract`，遍历 3x3 邻域，计算每个 feature point 到当前点的平方距离。feature point 不是静态 `o`，而是 `0.5+0.5*sin(iTime+TAU*o)`，所以点会在 cell 内周期运动。

函数返回两个值：最近距离 `sqrt(m.x)` 和 cell id 的简单编码 `m.y+m.z`。主函数用 `(14+6*sin(.2*time))*p` 控制整体频率，再用 cell id 走 cosine palette。颜色乘 `1-.4*d^2` 做中心到边界的衰减，并在 `c.x<.09` 附近减色，画出 feature point 黑点。

### 教学拆解建议

- 标签建议：基础 Voronoi、F1 distance、3x3 邻域、animated feature points、cell palette。
- 手册中应画出 `floor/fract -> neighbor feature -> nearest distance`。
- 可与 Smooth Voronoi Contours 区分：本条只讲最近点，不讲连续场和等值线。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿。难度 1，定位：教程样本。

学习说明：

一个最小 2D Voronoi/Worley 教学 shader。它遍历 3x3 邻域找最近 feature point，返回距离和 cell ID，并用动画 feature point、palette 和距离衰减生成彩色细胞图案。

学习要点：
- 基础 Voronoi 只需当前 cell 周围 3x3 feature points。
- 返回距离和 cell ID，可以同时做边界/中心效果和随机配色。
- 让 feature point 在 cell 内用 sin 动起来，可以保持拓扑变化但不需要重新生成数据。
- 用距离直接调暗 cell 边缘，是最便宜的体积感处理。

练习方向：
- 第一阶段可视化 lattice。显示 `floor(x)` 的 cell id、`fract(x)` 的局部坐标和网格线，确认 Voronoi 从整数格和局部坐标开始。
- 第二阶段显示 feature point。遍历 3x3 邻域，对每个 cell 的 feature point 画小点，并标出当前像素到各点的向量。
- 第三阶段求最近点 F1。显示最近 cell offset、当前 F1 值、最近点位置和 winner cell id，理解最近点选择如何形成细胞区域。
- 第四阶段用结果着色。用 F1 做明暗衰减，用 cell id 接 cosine palette，分别输出距离场、id 色、中心 glow 和最终合成图。
- 第五阶段加入 feature 动画。用 `0.5+0.5*sin(time+hash)` 让 feature point 在 cell 内移动，观察拓扑变化、颜色归属和最近点切换时的边界跳变。
- 第六阶段扩展 F2。记录第二近距离 F2，单独画 `F2-F1` 边界、裂纹宽度和 cell center glow，为后续 Voronoi metrics/裂纹案例做衔接。
- 第七阶段测试邻域范围。比较只查 1x1、3x3、5x5 在动态 feature point 下的错误，解释为什么基础 Voronoi 通常至少查周围 9 个 cell。
- 第八阶段写课程边界。本条只讲 F1 最近点基础；准确边界、metric 变体、多 octave Worley、smooth Voronoi 和材质法线属于后续章节。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 Voronoi/Worley 第一课，应放在 hash/random 和 grid 坐标之后，作为 F1 最近点算法的最小闭环。
- 前端教学顺序：先显示 `floor/fract` 网格，再显示 3x3 feature points，随后显示最近点 winner、F1 距离、cell id 配色和最终颜色。
- 关键边界说明：它只求最近点 F1，没有 F2，所以不能直接讲准确 cell 边线；后续 F2-F1、smooth Voronoi、Voronoi terrain 应作为进阶链接。
- 练习面板建议：feature 动画开关、邻域范围、频率、palette、距离衰减和黑点半径都适合做滑条或开关。
- 前端展示建议：做成“Voronoi 基础可视化课”，用步骤播放器逐步打开 lattice、feature point、F1 距离、cell color 和 final。

## 其他信息

### 可复用技巧

- 基础 Voronoi 只需当前 cell 周围 3x3 feature points。
- 返回距离和 cell ID，可以同时做边界/中心效果和随机配色。
- 让 feature point 在 cell 内用 sin 动起来，可以保持拓扑变化但不需要重新生成数据。
- 用距离直接调暗 cell 边缘，是最便宜的体积感处理。

### 局限

- 只计算最近点距离，没有第二近距离，所以不能直接画准确 cell border。
- cell id 用 `o.x+o.y` 编码，可能有颜色碰撞。
- 作为基础教程很清晰，但复杂纹理需要增加 F2、边界距离或多层噪声。

### 二次复查记录

这条应放进“Voronoi/Worley 基础第一课”章节。它是非常干净的 F1 Voronoi：`floor(x)` 得到当前整数 cell，`fract(x)` 得到 cell 内坐标，遍历周围 3x3 cell，对每个 feature point 算平方距离，保留最近点。feature point 用 `0.5+0.5*sin(iTime+TAU*o)` 在 cell 内周期运动。

返回值只有两个：`sqrt(m.x)` 是最近距离，`m.y+m.z` 是一个简单 cell id 编码。主函数把 cell id 输入 cosine palette 得到随机颜色，再用 `1 - .4*d*d` 给 cell 从 feature point 到边界的亮度衰减，最后在 `c.x < .09` 附近减色画出黑色 feature 点。

手册中应把它作为 Voronoi 家族的起点：先理解 3x3 邻域和 F1 距离，再进入 F2-F1 边界、smooth Voronoi、Voronoi height/terrain、Voronoi prism traversal。它的优点是少而清楚。

### 质量审计记录

审计结论：这条应作为 Voronoi/Worley 第一课保留。它代码短、变量少、无资源依赖，准确展示了 F1 Voronoi 的最小流程：cell id、cell 内坐标、3x3 邻域 feature point、最近距离和 cell 随机配色。

教学拆解建议逐行讲 `voronoi(x)`。`n=floor(x)` 定位整数 cell，`f=fract(x)` 是局部坐标，双循环遍历周围 9 个 cell，`hash(n+g)` 生成 feature point，`g-f+animatedOffset` 得到当前像素到 feature point 的向量，保留最小 `dot(r,r)`。返回的 `sqrt(m.x)` 是最近距离，`m.y+m.z` 是简化 cell id。

它适合和后续条目形成路线：本条只求 F1；下一步才是 F2-F1 边界、Voronoi border distance、smooth Voronoi、Voronoi height map、Voronoi prism traversal。读者不应在这条里寻找准确边线或多层纹理，它的价值就是最小概念闭环。

复用边界：源码是 MIT License，无外部纹理或 pass。知识库中可作为可改写基础实验，并保留版权声明。
