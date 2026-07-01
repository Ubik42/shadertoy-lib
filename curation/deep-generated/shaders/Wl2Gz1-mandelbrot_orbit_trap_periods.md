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
