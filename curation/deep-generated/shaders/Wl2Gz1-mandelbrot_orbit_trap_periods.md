# mandelbrot orbit trap periods

```yaml
id: Wl2Gz1
name: mandelbrot orbit trap periods
author: elenzil
source_url: https://www.shadertoy.com/view/Wl2Gz1
local_folder: assets/love-top-1000/000201-Wl2Gz1-mandelbrot_orbit_trap_periods
render_sample: artifacts/render-samples/Wl2Gz1-mandelbrot_orbit_trap_periods.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是 Mandelbrot 集合的局部/整体视图，黑色主体周围有蓝色逃逸区域、白色轨迹线和多彩弧形标记。它不是传统平滑逃逸时间调色，而是在迭代轨道碰到某些圆形 trap 时，把碰撞发生的周期映射成颜色。

## 代码理解

`mandelEscapeIters` 执行标准 `Z = Z^2 + C` 迭代，并记录逃逸步数。额外的两个 orbit trap 分别是绕 `orbitCenter1` 半径约 1.0 的圆环，以及绕 `orbitCenter2` 半径约 0.2 的圆环。当轨道点第一次接近这些 trap 时，函数记录当时的迭代数 `cycleLength1/2`。

主函数选定 Mandelbrot 的观察中心和范围，做 2x2 AA。基础颜色来自逃逸步数归一化后的蓝色调；如果某个像素的轨道碰到第一个 trap，就叠加灰白周期亮度；如果碰到第二个 trap，就把周期数除以采样数后送入 HSV，产生彩色弧线。鼠标可以移动 orbit trap 的偏移。

## 重写简介

一个 Mandelbrot orbit trap 周期可视化。它在常规逃逸时间之外追踪迭代轨道何时穿过两个移动圆形 trap，并把命中的迭代周期转成灰白线和 HSV 彩色弧线，从而显示集合附近轨道的周期结构。

## 可复用技巧

- orbit trap 不只可用于贴图式调色，也可以记录首次命中迭代数来显示周期信息。
- 多个 trap 使用不同颜色映射，可以把同一 fractal 的轨道结构分层显示。
- 小 AA 对细线 fractal 很重要，否则 trap 线条容易闪烁或断裂。

## 局限

- 视觉主要服务数学结构展示，场景性和材质性较弱。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这条应归入“分形数学可视化 / orbit trap 信息编码”，而不是普通 Mandelbrot 调色。标准逃逸时间只关心轨道什么时候离开半径 2 的边界；这里还在迭代过程中检测轨道点是否第一次靠近两个移动圆环 trap，并记录当时的迭代序号 `cycleLength1/2`。这些序号本质上是轨道的时间信息，所以画面中彩色弧线不是表面纹理，而是周期结构的可视化。

两个 trap 的职责不同。第一个半径约 1 的圆环把命中周期转成灰白余弦亮度，像在 Mandelbrot 周围画出一层轨道线；第二个半径约 0.2 的圆环把周期除以 `spectrumSamples` 后送入 HSV，形成彩色周期带。鼠标偏移 `ocOff` 会同时移动两个 trap，因此读者可以观察同一个 fractal 区域在不同观测圆环下呈现怎样的周期模式。

教学上它适合放在逃逸时间分形之后：先学 `z=z^2+c` 和 escape count，再学习如何把轨道历史中的“经过哪里、何时经过”转成额外图层。它能帮助理解 orbit trap 不只是美术调色，也可以是分形动力系统的分析工具。

## 后续复查重点

- 标签建议：Mandelbrot、orbit trap、周期可视化、HSV 编码、数学图案、2x2 AA。
- 教学中应区分 escape count 和 trap hit iteration 两种信息来源。
- 可与 Julia orbit trap、distance estimation fractal、周期域标记放在同一数学可视化章节。

## 质量审计记录

审计结论：这篇应归入 Mandelbrot orbit-trap period visualization / escape-count plus trajectory-history encoding。它不是普通逃逸时间调色，而是把轨道首次命中 trap 的迭代序号作为周期信息画出来。

教学手册中建议先讲标准 `Z = Z^2 + C` 逃逸，再加入轨道历史：`mandelEscapeIters` 除了返回 escape iterations，还检测轨道点是否第一次接近两个移动圆环 trap；半径约 1 的 `orbitCenter1` 记录 `cycleLength1`，用余弦灰白亮度叠加轨道线；半径约 0.2 的 `orbitCenter2` 记录 `cycleLength2`，用 `fract(cycleLength2/spectrumSamples)` 送入 HSV 产生彩色周期弧。鼠标偏移 `ocOff` 会移动 trap，从而改变观察到的周期结构。

质量边界：源码未见明确许可证。画面主要服务数学结构展示，没有材质、光照或场景空间；学习书中应把它放入分形分析与信息编码章节，和装饰性 orbit trap 调色分开。
