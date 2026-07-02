# Smooth Voronoi Contours

```yaml
id: 4sdXDX
name: Smooth Voronoi Contours
author: Shane
source_url: https://www.shadertoy.com/view/4sdXDX
local_folder: assets/love-top-1000/000173-4sdXDX-Smooth_Voronoi_Contours
render_sample: artifacts/render-samples/4sdXDX-Smooth_Voronoi_Contours.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的高对比抽象等值线，主体是荧光黄绿、白色和红色的闭合曲线。线条有 Voronoi 的细胞感，但边界非常平滑，像把平滑标量场切成多条 contour bands。

## 代码理解

单 Image pass，无外部输入。`smoothVoronoi` 遍历周围 `-1..2` 的 4x4 cell，对每个 feature point 计算距离平方后累积 `1/pow(d, falloff)`，最后再取反幂，得到类似 metaball 的平滑 Voronoi 值。`func2D` 混合两层不同频率的 smooth Voronoi，并 `sqrt` 改变分布。

抗锯齿核心不是多采样，而是数值梯度。主函数用两个偏移点估算 `f` 的梯度长度 `g`，然后取 `1/max(g,0.001)`。等值线由 `cos(f*freq*TAU)` 产生，线宽再乘上 `g*iResolution.y*0.0125`，让函数变化快的地方自动变窄、变化慢的地方自动变宽。最后按 contour value 混合灰白、荧光绿和局部红色。

## 重写简介

一个平滑 Voronoi 等值线示例。它用 inverse-power 累积生成连续 Voronoi 标量场，再用数值梯度调节 contour 宽度，在不做多采样的情况下得到稳定的平滑轮廓。

## 可复用技巧

- 平滑 Voronoi 可用 `sum(1/d^falloff)` 再反幂得到，比硬 min 更适合做等值线。
- 程序化 contour 的线宽应参考标量场梯度，否则曲率变化处会糊或闪。
- `cos(f*freq*TAU)` 比直接 `fract` 更容易做亮线 band。
- 单独保留 `func2D`，可以把同一套 contour 平滑技术迁移到 noise、SDF slice 或高度场。

## 局限

- 每像素会多次调用 4x4 邻域 Voronoi，虽然是 2D，成本仍高于普通噪声。
- 颜色是展示型调色，不包含材质或空间信息。
- 数值梯度 epsilon 与分辨率、频率相关，换尺度后要重调平滑因子。
