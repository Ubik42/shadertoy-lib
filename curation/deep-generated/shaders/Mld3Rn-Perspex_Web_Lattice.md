# Perspex Web Lattice

```yaml
id: Mld3Rn
name: Perspex Web Lattice
author: Shane
source_url: https://www.shadertoy.com/view/Mld3Rn
local_folder: assets/love-top-1000/000602-Mld3Rn-Perspex_Web_Lattice
render_sample: artifacts/render-samples/Mld3Rn-Perspex_Web_Lattice.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是近距离的黑色网状晶格，格子里像嵌着红蓝透明塑料/玻璃片，有强烈反射、折射感和边缘阴影。它看起来像 3D 结构，但几何本质来自高度场/Voronoi。

## 代码理解

单 Image pass，输入一张 texture 作为表面纹理/环境素材。作者注释说明核心是 raymarched second-order Voronoi。`Voronoi` 计算二阶 Voronoi 值；`heightMap` 对 Voronoi 值做变形，得到黑色 web lattice 和内部彩色面。`m` 是高度场距离，`nr` 从高度场差分出法线和 edge 信息，`cAO` 做简易环境遮蔽。

材质上，`tex3D` 根据法线做三平面纹理采样，`eMap` 用噪声和反射方向伪造环境映射，`rotHue` 可旋转色相。最终在命中点混合高度图值、纹理、边缘、反射和 specular，让格子像半透明 perspex。

## 重写简介

一个二阶 Voronoi 高度场晶格 shader。它把 Voronoi 变形为起伏的网状 web lattice，通过 raymarch 命中高度表面，再用差分法线、边缘遮蔽、三平面纹理和假环境映射做出红蓝透明塑料/玻璃质感。适合学习 Voronoi 图案立体化、height-map raymarch 和程序材质组合。

## 可复用技巧

- 二阶 Voronoi 的边界差值很适合做网格、裂纹、蜂窝和晶格。
- 高度场加 edge 参数可以同时控制几何和材质边缘。
- 假环境映射能显著提升透明/反射材质的立体感。
- 三平面采样可避免简单平面贴图在斜面上拉伸。

## 局限

- 结构是高度场近似，不是真正可穿透的 3D 网格。
- perspex 透明感主要靠反射/颜色欺骗，不是物理折射追踪。
- 视角和尺度固定时效果最好。
