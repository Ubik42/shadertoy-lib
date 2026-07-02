# Quasi Infinite Zoom Voronoi

```yaml
id: XlBXWw
name: Quasi Infinite Zoom Voronoi
author: Shane
source_url: https://www.shadertoy.com/view/XlBXWw
local_folder: assets/love-top-1000/000182-XlBXWw-Quasi_Infinite_Zoom_Voronoi_
render_sample: artifacts/render-samples/XlBXWw-Quasi_Infinite_Zoom_Voronoi_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是紫红色的连续缩放纹理，中心区域有白蓝色高光，像细胞、矿物晶体或半透明 Voronoi 组织在向内无限放大。表面有明显 bump 和 specular，高光让纯 2D 图案有凹凸材质感。

## 代码理解

单 Image pass。`Voronoi` 是标准 3x3 邻域最近点算法，`hash22` 给 cell 放随机点。无限缩放部分使用 8 层循环：每层用 `s = fract((i - t*2.)/L)` 计算相位，`e = exp2(s*L)*gFreq` 作为频率，`a = (1 - cos(s*TAU))/e` 作为随频率衰减的振幅。层与层之间还通过矩阵 `M *= M` 旋转，减少重复感。

为了做 bump mapping，循环中同时采样当前点、x 偏移点和 y 偏移点，累积出 `f`、`fx`、`fy`。循环结束后用差分梯度扰动平面法线，再加点光衰减、diffuse 和 specular，最后用紫红色映射输出。

## 重写简介

一个 Voronoi 版 quasi infinite zoom shader。它把多层按时间循环放大的 Voronoi 纹理平滑叠加，并在同一循环中累积偏移采样来做 bump normal，得到持续向内缩放的细胞/晶体质感。

## 可复用技巧

- Infinite zoom 可理解为多层 fBm：频率随时间放大，振幅反向衰减，层间错相。
- 旋转每一层能减少缩放纹理的方向重复。
- 若要给程序纹理做 bump，可以在主循环内同步计算邻近采样，避免封装函数后重复三遍循环。
- Voronoi 比噪声更有细胞/矿物边界感，适合作为 infinite zoom 的替代纹理源。

## 局限

- “Quasi infinite” 仍是有限 8 层循环，缩放范围和连续性受层数限制。
- 3 次 Voronoi 采样乘 8 层，成本高于普通 2D 纹理。
- 它是屏幕空间材质演示，不包含真实几何深度。
