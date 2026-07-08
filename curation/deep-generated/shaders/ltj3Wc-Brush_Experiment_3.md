# Brush Experiment 3

```yaml
id: ltj3Wc
name: Brush Experiment 3
author: "104"
source_url: https://www.shadertoy.com/view/ltj3Wc
local_folder: assets/love-top-1000/000340-ltj3Wc-Brush_Experiment_3
render_sample: artifacts/render-samples/ltj3Wc-Brush_Experiment_3.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像宣纸上的书法/水墨笔刷实验：米色纸面有颗粒和污点，粗红色横刷、几条淡红色细刷、黑色半圆形 enso 笔痕和红色方印叠在一起。最关键的不是形状，而是笔触边缘的纤维、墨迹衰减、纸面渗透和随机污点。

## 代码理解

单 Image pass。代码先定义大量 2D SDF、噪声和随机工具，然后把“几何路径”和“笔刷上色”拆开：`colorBrushStroke` 接收已经变换到笔刷局部坐标的 `uvLine`、纸面坐标、线宽/线长、几何距离场和颜色，在局部坐标里按笔画方向计算衰减。

直线笔画由 `colorBrushStrokeLine` 完成：它把任意两点线段旋到轴对齐矩形，给横向位置加入低频波动和噪声，再把距离场交给同一个笔刷函数。圆形笔画由 `colorBrushStrokeDonut` 完成：它把圆周角度和半径差映射成一条展开的直线坐标，再用 `humanizeBrushStrokeDonut` 扰动半径和局部坐标，做出像手腕转动时产生的粗细变化。最后叠加 fractal blotch、签名方框、纸纹随机噪声和暗角。

## 重写简介

一个把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验。直线和圆弧都被映射到统一的笔画坐标，沿笔画方向用噪声纤维、鼠标可调的衰减曲线、纸面渗墨和随机污点混合颜色，生成带纸张质感的红黑水墨痕迹。

## 可复用技巧

- 把线段/圆弧统一展开成 `uvLine`，笔刷质感就可以复用在不同几何路径上。
- 用多尺度噪声调制笔画 alpha，比单纯 SDF 边缘更像刷毛和墨水。
- 笔画衰减曲线由鼠标 X 控制，是一个很适合做交互式笔刷调参的结构。
- 纸面污点、签章和暗角都在同一 pass 中完成，适合轻量级生成式水墨背景。

## 局限

- 代码目标是解释思路，作者也说明没有优化，作为实时绘画笔刷还需要整理状态管理和性能。
- 圆弧笔画的 `sweepAmt` 注释里还没有真正实现，当前更像固定半圆/圆弧示例。
- 没有实际笔迹累积 buffer，不能像画布那样保存用户连续绘制的路径。

## 二次复查记录

Brush Experiment 3 是“2D 路径与材质笔触分离”的高价值样本。它不是画布系统，也没有把鼠标轨迹写入 buffer；它做的是把几何路径先转换成统一的笔触局部坐标，再用同一个 `colorBrushStroke` 给直线、圆弧和印章式元素上墨。这个结构比直接对 SDF 边缘做噪声更值得学。

`colorBrushStrokeLine` 的关键是先把任意线段旋到轴对齐空间，得到沿笔画方向的 `uvLine.y` 和横向 `uvLine.x`；`colorBrushStrokeDonut` 则把角度和半径差展开成一条“圆弧上的直线”。这样不同路径都能喂给 `colorBrushStroke`，后者只负责纤维噪声、沿笔画方向的衰减、纸面渗墨和颜色混合。

笔触质感来自几层廉价但有效的控制：多尺度 simplex noise 模拟刷毛，`pow(posInLineY, ...)` 控制墨迹从起笔到收笔的衰减，`dtoa(sdGeometry, paperBleedAmt)` 把 SDF 距离转成边缘渗透 alpha，`magicBox` 再叠成纸面污点。这说明“水墨感”不是单个噪声公式，而是路径、材质、纸面和后处理的组合。

教学书中应把它作为程序笔刷入门，而不是交互绘画系统。真正做绘画工具时，需要把路径采样、笔压、速度、历史帧累积和撤销状态外置；这里的价值是提供一个很清楚的 shader-side brush material 方案。

## 后续复查重点

- 可拆成“路径展开 -> 笔刷材质 -> 纸面噪声 -> 印章/暗角”四层教学图。
- 适合和 watercolor、ballpoint sketch、notebook drawings 对照，整理非真实渲染/手绘化专题。
- 前端标签建议增加 brush-stroke、ink-paper、path-local coordinates。
