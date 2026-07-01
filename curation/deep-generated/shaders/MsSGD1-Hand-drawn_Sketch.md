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

