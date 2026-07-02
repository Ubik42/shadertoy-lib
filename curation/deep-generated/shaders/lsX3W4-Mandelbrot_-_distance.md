# Mandelbrot - distance

```yaml
id: lsX3W4
name: Mandelbrot - distance
author: iq
source_url: https://www.shadertoy.com/view/lsX3W4
local_folder: assets/love-top-1000/000186-lsX3W4-Mandelbrot_-_distance
render_sample: artifacts/render-samples/lsX3W4-Mandelbrot_-_distance.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白 Mandelbrot 距离场。集合内部是白色实心区域，外部用灰阶距离衰减显示边界附近的枝状细节，黑色细丝围绕主 cardioid 和小圆泡展开。

这不是普通 iteration count 彩色图，而是 distance estimation 可视化，因此边界外侧有连续距离灰度。

## 代码理解

单 Image pass，无外部资源。`distanceToMandelbrot` 迭代 `z = z*z + c`，同时维护导数 `dz`，最多 300 次。逃逸后使用公式 `0.5*sqrt(dot(z,z)/dot(dz,dz))*log(dot(z,z))` 估算点到 Mandelbrot 集合的距离。

`mainImage` 将像素映射到复平面，调用距离估计后用灰度曲线可视化。源码注释直接指出它来自 IQ 的 distance fractals 思路。

## 重写简介

一个 Mandelbrot distance estimation 示例。它在迭代复数轨道的同时传播导数，逃逸后用 `|z|/|z'| * log|z|` 估算到集合边界的距离，并以连续灰阶显示边界细节。

## 可复用技巧

- 分形距离估计要同时迭代值和导数，不能只保留 escape iteration。
- 连续距离场适合做抗锯齿、轮廓、阴影和后续 SDF 混合。
- 黑白距离图比彩色 iteration 更适合解释公式。
- 该条目可作为 2D fractal distance field 的基础模板。

## 局限

- 只处理 Mandelbrot，Julia 或其他复映射要重写导数递推。
- 高迭代数在深 zoom 时仍有性能和精度压力。
- 权利标记含再分发限制，训练/公开数据集应过滤。
