# Raymarching - Primitives

```yaml
id: Xds3zN
name: Raymarching - Primitives
author: iq
source_url: https://www.shadertoy.com/view/Xds3zN
local_folder: assets/love-top-1000/001671-Xds3zN-Raymarching_-_Primitives
render_sample: artifacts/render-samples/Xds3zN-Raymarching_-_Primitives.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个灰色棋盘地面上的 SDF 几何陈列柜：球、盒、圆锥、圆柱、胶囊体、马蹄、U 形管、盒框、棱柱、金字塔、八面体等依次排开。每个物体带不同颜色、软阴影和接触阴影。

它不是艺术场景，而是“距离函数库”的可视化展示。

## 代码理解

单 Image pass，无外部输入。源码前半部分几乎就是一套 3D SDF 基元函数：

- `sdSphere`
- `sdBox`
- `sdBoxFrame`
- `sdEllipsoid`
- `sdTorus`
- `sdCappedTorus`
- `sdCapsule`
- `sdCone`
- `sdPyramid`
- `sdHorseshoe`
- `sdU`

`map` 把这些对象摆到不同位置，用 `opU` 取最近距离，同时返回材质 id。`raycast` 做 sphere tracing，`calcNormal` 从距离场估算法线，`calcSoftshadow` 和 `calcAO` 增加阴影与环境遮蔽。棋盘地面用了过滤函数，避免远处格子严重闪烁。

## 重写简介

一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。

## 可复用技巧

- 写新 SDF 场景时，可以直接借鉴“距离 + 材质 id”的 `map` 结构。
- 基元单独写函数，组合时用 union/min 逻辑。
- 软阴影、AO、法线估计和棋盘过滤是 SDF 场景的基础配套。
- 这是很适合作为 AI 学习“几何词汇表”的样本：每个函数都对应一个明确形体。

## 局限

- 画面是静态教学陈列，不提供复杂构图或叙事场景。
- SDF 组合主要是并集展示，没有深入演示平滑布尔、形变或材质系统。

