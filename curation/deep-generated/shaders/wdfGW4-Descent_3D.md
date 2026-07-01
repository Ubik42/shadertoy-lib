# Descent 3D

```yaml
id: wdfGW4
name: Descent 3D
author: mhnewman
source_url: https://www.shadertoy.com/view/wdfGW4
local_folder: assets/love-top-1000/000232-wdfGW4-Descent_3D
render_sample: artifacts/render-samples/wdfGW4-Descent_3D.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是紫蓝色赛博城市的高空俯冲视角。画面里有密集方形高楼、横向蓝色窗带、霓虹竖牌和粉紫雾气，视角像从楼群之间向下滑落。它不是传统室内 Descent 迷宫，而是把 grid marching 用到城市峡谷里。

## 代码理解

`castRay` 是核心，它从相机所在 block 开始，用 3D grid marching/DDA 穿过楼群格子，返回命中距离、建筑高度偏移和命中的面向。楼的位置和高度来自 hash/noise，因此城市没有模型数据。命中后 `window` 根据局部坐标和高度生成横向窗带，`addSign` 依据楼块 hash 随机挂出发光广告牌。

环境氛围由距离雾和水平光束叠加。`addLight` 在多个高度平面上计算穿过城市的彩色光带，主函数把四个方向的光束加回画面，再用雾色混合远处楼群。顶部的 `FAST_DESCENT` 与 `BLACK_AND_WHITE` 是两个可选模式，说明作者把这个 shader 当作 Descent 2D 版本的 3D 扩展实验。

## 重写简介

一个基于 grid marching 的程序化霓虹城市俯冲 shader。它用哈希生成楼块高度、窗带和竖向招牌，用 DDA 穿越城市格子求交，再叠加紫蓝雾和水平光束，形成高速下降穿楼群的赛博夜景。

## 可复用技巧

- 城市楼群适合用网格 DDA 求交，比逐个 box raymarch 更直接。
- 楼块 hash 可以同时驱动高度、窗色、招牌出现概率和广告样式。
- 多个固定高度的光束能快速增强城市体积感。
- 可选宏保留不同速度/调色版本，方便后续批量实验。

## 局限

- 源码中未看到明确许可声明。
- 几何主要是格子楼块，不适合归为自由形态建筑建模。
- 画面强依赖雾和霓虹调色，换色后识别度会下降。
