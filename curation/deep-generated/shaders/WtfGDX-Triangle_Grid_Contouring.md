# Triangle Grid Contouring

```yaml
id: WtfGDX
name: Triangle Grid Contouring
author: Shane
source_url: https://www.shadertoy.com/view/WtfGDX
local_folder: assets/love-top-1000/000362-WtfGDX-Triangle_Grid_Contouring
render_sample: artifacts/render-samples/WtfGDX-Triangle_Grid_Contouring.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张三角形网格地图。蓝色、绿色和浅褐色区域像等高线或地形分区，边界是黑色轮廓并带一串白色节点，整个画面带手绘制图质感。

## 代码理解

单 Image pass，是 marching squares 的三角网格变体。`isoFunction` 是被取等值线的噪声场，`simplexContour` 把平面点映射到 2D simplex/三角格，找到当前三角形三个顶点及其函数值。

`isoLine` 根据三个顶点是否高于 isovalue 得到一个 3-bit case，然后在对应边上用 `inter` 插值出轮廓线端点。由于每个三角形最多只画一段线，轮廓比方格 marching squares 更自然。代码还叠加了三角单元内部的同心三角纹理、草地/干地/水体配色、边界描边和白色节点，用于解释和美化等值线构造。

## 重写简介

一个三角网格等值线绘制实验。它在 simplex 三角格上采样噪声函数，用 marching-triangles 方式按 isovalue 插值轮廓线，再给每个区域填充地形色、三角纹理、黑色边界和白色控制点，形成地图式等高线图案。

## 可复用技巧

- 三角格 contour 每个 cell 的线段更少，适合生成平滑且不太方格化的等值线。
- 顶点阈值 case + 边插值是 contour 生成的核心，可迁移到矢量线输出。
- 把算法可视化成地图风格，有助于理解 marching 类算法。

## 局限

- 这是 2D 算法演示，不是实际 GIS 或地形高度数据。
- 白色节点和三角填充是解释/美术层，不属于必要 contour 计算。
- 代码注释很多，后续可拆成“simplex 定位”和“triangle isoline case”两个教学文档。

