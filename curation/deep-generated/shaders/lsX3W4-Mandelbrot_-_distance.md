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

## 二次复查记录

这条应作为“2D 分形 distance estimation”基础案例。它和常见 escape-time Mandelbrot 的区别在于同时传播复导数 `dz`：每次 `z = z^2 + c` 前后都维护 `dz = 2*z*dz + 1`。当轨道逃逸后，用 `|z|*log|z|/|z'|` 估算当前复平面点到集合边界的距离。

`mainImage` 还包含一个随时间变化的 zoom：`zoo = pow(0.5, 13*tz)` 把屏幕尺度压到局部细节，再用 `4*d/zoo` 把距离按当前缩放归一化。这样灰阶不是单纯迭代次数，而是尺度相关的连续边界距离，适合做抗锯齿轮廓、外发光、等距线或后续 SDF 混合。

教学时应把公式和代码逐行对应，否则读者容易把 `dz` 当成普通变量。源码版权限制明确，适合链接和公式讲解，不适合作为可复制训练素材。它可以作为后续 Mandelbox、Julia、Kleinian 等 distance estimator 的数学入口。

## 后续复查重点

- 标签建议：Mandelbrot、distance estimation、复导数、Hubbard-Douady potential、分形距离场、版权受限学习材料。
- 手册中应给出复数形式和 vec2 GLSL 形式的对应关系。
- 可与 iteration count 彩色 Mandelbrot 对比，说明连续距离为何更适合几何化处理。

## 质量审计记录

审计结论：这篇应归入 restricted-source 2D fractal distance estimation / Mandelbrot derivative propagation / continuous distance-field teaching reference。它是分形 DE 的基础数学入口，不是普通 escape-time 着色。

教学手册中建议把复数公式和 GLSL 同步讲：`z = z*z + c` 的同时维护 `dz = 2*z*dz + 1`，逃逸后用 `0.5*sqrt(dot(z,z)/dot(dz,dz))*log(dot(z,z))` 估计到集合边界的距离。`mainImage` 的 `zoo = pow(0.5, 13*tz)` 是动态缩放，`4*d/zoo` 把距离按当前尺度归一化，因此灰阶代表连续几何距离，而不是迭代次数。

质量边界：源码头部是 IQ 的严格限制授权，禁止托管、分发、项目使用、NFT 和神经网络训练。知识库中只做公式讲解、链接和未修改截图定位；不要把代码放入可复用片段或训练材料。
