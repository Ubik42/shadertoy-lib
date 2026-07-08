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

## 二次复查记录

Hexagons - distance 是二维六边形网格距离函数的高质量学习条目，但同样属于受限源码，只能做机制总结和链接引用。它的核心价值在于一个 `hexagon` 函数同时返回 cell id、到边界的距离、到中心的距离，让颜色、阴影、内部纹理和区域遮罩都能建立在同一套坐标上。

`hexagon` 先把平面点变成倾斜坐标 `q`，通过 `floor(q)` 得到格子整数 id，通过 `fract(q)` 得到局部坐标。`mod(pi.x + pi.y, 3.0)` 把六边形网格拆成三种错位情况，`ca/cb/ma` 决定当前点在格子内属于哪条边界关系。返回的 `h.z` 控制边缘距离，`h.w` 控制中心距离。

主图展示了这个返回值的多用途：灰层用边界/中心距离画蜂窝和同心线；噪声层用 cell id 做红色区域遮罩；再用偏移后的六边形采样做阴影，形成类似地图热区的深度。它说明好的坐标函数不只是“画一个六边形”，而是提供后续所有图层共用的语义坐标。

复用时应重新实现同类数学思路，而不是复制源码。工程化版本应输出稳定 cell id、局部 uv、边界距离、中心距离，并对坐标缩放、选中状态、hover、数据值做 uniform/属性输入。

## 后续复查重点

- 教学书中标注 restricted，保留机制解释，不派生源码模板。
- 可和 Full Spectrum Cyber、Hexagonal Maze Flow、Digital Brain 对照，整理 hex/Voronoi/grid 三类程序网络。
- 前端标签建议增加 restricted、hex-grid-distance、cell-id-coordinate。
