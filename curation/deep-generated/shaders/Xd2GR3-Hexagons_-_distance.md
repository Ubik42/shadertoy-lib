# Hexagons - distance

```yaml
id: Xd2GR3
name: Hexagons - distance
author: iq
source_url: https://www.shadertoy.com/view/Xd2GR3
local_folder: assets/love-top-1000/000286-Xd2GR3-Hexagons_-_distance
render_sample: artifacts/render-samples/Xd2GR3-Hexagons_-_distance.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是二维六边形网格图案，黑灰底上有红、粉、白色六边形区域，许多格子里还有同心六边形线。它看起来像蜂窝地图、数据热区或策略游戏地块可视化。

## 代码理解

单 Image pass。`hexagon` 是重点：它先把 2D 坐标变换到倾斜的六边形格坐标 `q`，通过 `floor/fract` 得到格子 id 和局部坐标。`v = mod(pi.x + pi.y, 3.0)` 用于处理三类错位单元，`ca/cb/ma` 决定当前点属于哪种六边形区域。

函数返回四个量：2D cell id、到边界的距离、到中心的距离。主图用它先画一层灰色蜂窝，再用 noise 生成红色区域遮罩；同一 distance 值还驱动格子内部的同心线和阴影层。

## 重写简介

一个二维六边形距离函数演示。它把屏幕坐标映射到斜六边形网格，一次返回 cell id、边界距离和中心距离，再用这些距离画出蜂窝边、同心纹和噪声驱动的红色区域。

## 可复用技巧

- 六边形网格最好同时输出 cell id 和局部距离，后续颜色、噪声、动画都会更方便。
- `mod(pi.x + pi.y, 3)` 可处理六边形格的三种错位分类。
- 距离到边界和距离到中心可以分别控制外轮廓与内部装饰线。
- 先画灰层再用噪声图层覆盖，是做六边形地图热区的简单方法。

## 局限

- 源码声明了严格限制，包括不能分发、商用、再托管或用于训练 AI 模型；这里仅作为本地理解笔记记录。
- 代码是“dirty maths”风格，偏数学技巧展示，不是完整 UI 组件。
- 只做二维图案，没有交互选格、寻路或语义数据绑定。

