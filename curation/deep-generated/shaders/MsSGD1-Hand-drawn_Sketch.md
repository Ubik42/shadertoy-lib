# Hand-drawn Sketch

```yaml
id: MsSGD1
name: Hand-drawn Sketch
author: HLorenzi
source_url: https://www.shadertoy.com/view/MsSGD1
local_folder: assets/love-top-1000/000288-MsSGD1-Hand-drawn_Sketch
render_sample: artifacts/render-samples/MsSGD1-Hand-drawn_Sketch.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一张米色纸上的铅笔素描，几何体由浅色轮廓和交叉排线组成：有圆环、胶囊、盒子、球体等简单 SDF 物体，暗部用密集斜线表现，边缘有轻微抖动和手绘不稳定感。

## 代码理解

单 Image pass。`distf` 用球、圆角盒、torus、capsule 等 primitive 组合出一个小静物场景。`raymarch` 除了返回距离和是否命中，还记录了一个 `edge` 值：当距离场曾经很近又开始变远时，就认为走过了轮廓边缘，后面用来加深线稿。

真正的手绘风格在 `getPixel`。它先根据法线和光线算一个简化 diffuse，再把 diffuse 转成排线阈值：两组不同方向、不同频率的 `sin(p.x * ... + p.y * ...)` 被 clamp 后叠加，亮部线条稀疏，暗部线条密集。`mainImage` 还把时间量化到 16fps，并给屏幕坐标加入三角波和随机偏移，模拟手绘线条的抖动。

## 重写简介

一个把简单 SDF 静物渲染成铅笔素描的 shader。几何由基础 SDF primitive 组合，raymarch 阶段额外检测轮廓，后处理阶段用两组斜向正弦排线按漫反射亮度控制密度，再叠加纸色、抖动和边缘暗线形成手绘效果。

## 可复用技巧

- 手绘排线可以从屏幕空间正弦条纹开始，再用光照亮度控制阈值。
- raymarch 中检测“接近后远离”的距离变化，可以得到廉价轮廓线。
- 时间量化加微小坐标抖动，能让静态图形带手绘动画质感。
- SDF 场景和风格化后处理解耦，换几何也能保留素描风格。

## 局限

- 物体是示范用静物组合，不是自动把任意场景变成素描。
- 阴影逻辑在源码里被关闭，画面主要靠 diffuse 和排线表现明暗。
- 排线是屏幕空间效果，极端视角或缩放下不一定像真实铅笔纹理。

## 二次复查记录

Hand-drawn Sketch 是“3D SDF 场景 + 屏幕空间素描化”的基础样本。它的几何很普通：球、圆角盒、胶囊和 torus 拼成静物；真正值得学的是如何把 raymarch 结果转成手绘线稿。教学时应把它放在非真实感渲染/NPR，而不是复杂建模章节。

`raymarch` 除了找命中，还记录 `edge`：如果距离场曾经小于 `EDGE_WIDTH`，随后又开始变大，就认为射线擦过了轮廓或内边缘。这个信号在 `getPixel` 里把颜色压暗，形成线稿感。它不是严格的几何 silhouette 算法，但在 SDF 场景里很便宜，能捕捉很多局部轮廓。

排线层完全在屏幕空间完成。`diffuse` 被转成阈值，两组斜向 `sin(p.x*... + p.y*...)` 根据明暗决定是否显线；亮部线少，暗部线密。`time = floor(iTime*16.0)/16.0` 把动画降到 16fps，再加三角波和 hash 坐标抖动，让线条像手绘动画那样轻微跳动。

复用时要把几何层和风格层分开。SDF 静物可以替换，排线、纸色、抖动和轮廓检测可以保留；如果用于真实场景后处理，最好把深度/法线/亮度作为输入，而不是强行把所有几何都改成 SDF。

## 后续复查重点

- 教学书中和 Brush Experiment 3、watercolor、notebook drawings 组成手绘/NPR 章节。
- 可补“raymarch edge signal vs Sobel edge detection”的对照。
- 前端标签建议增加 hatching、NPR-sketch、SDF-edge-detection。

## 质量审计记录

审计结论：这篇的学习价值应定位为 SDF 场景的 NPR 素描化，而不是复杂几何建模。截图中的米色纸面、斜向排线、边缘暗线和轻微抖动，都能在源码中的 `raymarch` 边缘信号、`getPixel` 排线阈值、16fps 时间量化和坐标扰动中找到对应。

最值得保留到教学手册的是“几何信号如何变成画法”：SDF 只负责提供命中、法线、距离变化和粗略光照；屏幕空间的两组正弦排线再按 diffuse 密度显隐。它适合放在手绘/NPR 小章，和 Brush Experiment、笔记本涂鸦类 shader 对照，说明线稿、排线、纸色和帧率抖动分别承担什么视觉角色。

复用边界也比较清楚：如果目标是 ShaderToy 内部的程序场景，可以直接沿用“raymarch 边缘 + 屏幕排线”的思路；如果目标是游戏后处理，则应该把场景的深度、法线、亮度作为输入重写排线层，而不是把所有对象都改造成 SDF。
