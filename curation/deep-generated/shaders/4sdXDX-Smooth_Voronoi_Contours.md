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

## 二次复查记录

这条应放进“连续标量场 contour 的梯度抗锯齿”章节。`smoothVoronoi` 没有取 feature point 距离的硬 min，而是对 4x4 邻域累加 `1.0/pow(d, falloff)`，最后取反幂得到连续的 metaball-like Voronoi 场。这个场比普通 Voronoi 更适合做平滑等值线。

抗锯齿主线要讲清楚：`func2D` 先混合两层 smooth Voronoi，主函数对 `uv-e.xy` 和 `uv-e.yx` 再采两次来估算数值梯度长度 `g`。等值线来自 `cos(f*freq*TAU)`，但亮度会乘上 `g*smoothFactor`，让函数变化快的地方线条变窄，变化慢的地方线条变宽，避免 contour 粗细随场变化乱跳。

它可以和 `Smooth Noise Contours` 配成一组：前者强调对 `fract/floor` 跳变做导数平滑，这条强调对连续场的等值线宽度做梯度补偿。两者都属于程序纹理 AA，但处理的问题不同。

## 后续复查重点

- 标签建议：smooth Voronoi、inverse power field、contour AA、数值梯度、等值线、Shane。
- 手册中应对比硬 Voronoi min 与 inverse-power smooth Voronoi 的场形状。
- 可作为“contour 线宽等于像素宽度除以标量场梯度”的公式案例。

## 质量审计记录

审计结论：这条应放在“标量场等值线与导数感知 AA”章节。它的重点不是 Voronoi 图案本身，而是如何从一个连续 2D 标量场稳定地产生 contour line，并让线宽随梯度自动调整。

教学拆解应先对比硬 Voronoi 与 smooth Voronoi。普通 Voronoi 常取最近 feature point 的硬 min，而这里用 4x4 邻域累加 `1.0/pow(d, falloff)`，再取反幂得到连续场。这个场保留细胞感，但更像 metaball，因此适合用 `cos(f*freq*TAU)` 切出平滑等值线。

最关键公式是数值梯度。主函数多采两次 `func2D(uv-e.xy)` 和 `func2D(uv-e.yx)` 来估算梯度长度，再用其倒数调制 contour 亮度/宽度。手册应把它抽象成通用规则：屏幕上想要近似固定像素宽的等值线，需要知道标量值在屏幕空间变化有多快。

质量边界：每像素多次调用 4x4 smooth Voronoi，成本明显高于普通 noise；epsilon 和 `smoothFactor` 是手调参数，换频率、分辨率或标量场时需要重新校准。源码没有明确开放许可，适合作为算法学习案例和链接引用。
