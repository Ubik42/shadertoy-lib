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

## 简介

一个 Mandelbrot orbit trap 周期可视化。它在常规逃逸时间之外追踪迭代轨道何时穿过两个移动圆形 trap，并把命中的迭代周期转成灰白线和 HSV 彩色弧线，从而显示集合附近轨道的周期结构。

## 视觉理解

截图是 Mandelbrot 集合的局部/整体视图，黑色主体周围有蓝色逃逸区域、白色轨迹线和多彩弧形标记。它不是传统平滑逃逸时间调色，而是在迭代轨道碰到某些圆形 trap 时，把碰撞发生的周期映射成颜色。

## 代码理解与教学拆解

### 当前代码阅读

`mandelEscapeIters` 执行标准 `Z = Z^2 + C` 迭代，并记录逃逸步数。额外的两个 orbit trap 分别是绕 `orbitCenter1` 半径约 1.0 的圆环，以及绕 `orbitCenter2` 半径约 0.2 的圆环。当轨道点第一次接近这些 trap 时，函数记录当时的迭代数 `cycleLength1/2`。

主函数选定 Mandelbrot 的观察中心和范围，做 2x2 AA。基础颜色来自逃逸步数归一化后的蓝色调；如果某个像素的轨道碰到第一个 trap，就叠加灰白周期亮度；如果碰到第二个 trap，就把周期数除以采样数后送入 HSV，产生彩色弧线。鼠标可以移动 orbit trap 的偏移。

### 教学拆解建议

- 标签建议：Mandelbrot、orbit trap、周期可视化、HSV 编码、数学图案、2x2 AA。
- 教学中应区分 escape count 和 trap hit iteration 两种信息来源。
- 可与 Julia orbit trap、distance estimation fractal、周期域标记放在同一数学可视化章节。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：坐标系统、时间驱动与调色。难度 3，定位：核心样本。

学习说明：

一个 Mandelbrot orbit trap 周期可视化。它在常规逃逸时间之外追踪迭代轨道何时穿过两个移动圆形 trap，并把命中的迭代周期转成灰白线和 HSV 彩色弧线，从而显示集合附近轨道的周期结构。

学习要点：
- 这篇要放在 Mandelbrot 动力系统信息可视化里读，而不是普通逃逸时间调色。
- 标准 escape count 只记录“何时逃逸”，orbit trap period 额外记录轨道“何时第一次接近指定圆环”。
- 两个圆形 trap 承担不同图层：大圆环产生灰白周期线，小圆环把周期归一后送入 HSV 形成彩色弧带。
- 鼠标偏移移动的是观测 trap，不是 Mandelbrot 公式本身；它改变的是对同一轨道结构的取样方式。
- 2x2 AA 对周期细线很重要，因为 trap 命中区域很窄，采样不足会造成断线和闪烁。

练习方向：
- 先实现纯 escape-count Mandelbrot，用蓝色渐变显示逃逸步数，作为基线。保存一个没有 orbit trap 的版本，后面所有周期线都要能和这个基线分开比较。
- 加一个圆形 orbit trap，只记录轨道第一次接近 trap 的迭代数，并用灰度显示周期线。练习时同时显示 escape count 和 trap hit iteration，明确两者是不同信息来源。
- 再加第二个半径更小的 trap，把 `cycleLength/spectrumSamples` 映射到 HSV，比较两个 trap 图层的信息差异。记录大 trap 更像整体轨道线，小 trap 更像局部周期弧带。
- 给 trap 中心绑定鼠标，记录同一区域在不同观测圆环下出现的周期弧变化。这个练习要强调移动的是观测工具，不是 Mandelbrot 公式或视图中心。
- 为细线开启/关闭 2x2 AA，观察数学可视化中抗锯齿对结构判断的影响。把断线、闪烁和 false pattern 作为需要记录的问题，而不是只看颜色漂亮。
- 把同样的 orbit trap 逻辑移到一个 Julia 参数上，比较 escape count、trap hit iteration 和 HSV 周期映射哪些可以复用，哪些与迭代公式/参数有关。
- 加一张周期图例和命中直方图：统计不同 hit iteration 或周期色带在当前视窗内的占比，帮助学习者判断颜色是在表达周期结构，还是只是视觉装饰。
- 改写 trap 形状：圆、直线、十字、环带和小 cardioid 区域分别测试，比较它们如何改变可见弧线。orbit trap 的教学重点是“观测器形状改变了被强调的轨道信息”。
- 做采样稳定性表：trap 半径、缩放层级、AA 次数和最大迭代数逐项扫描，记录细线断裂、过密、颜色跳变的临界点。数学图像的可信度很依赖这些数值边界。

## 其他信息

### 可复用技巧

- orbit trap 不只可用于贴图式调色，也可以记录首次命中迭代数来显示周期信息。
- 多个 trap 使用不同颜色映射，可以把同一 fractal 的轨道结构分层显示。
- 小 AA 对细线 fractal 很重要，否则 trap 线条容易闪烁或断裂。

### 局限

- 视觉主要服务数学结构展示，场景性和材质性较弱。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

这条应归入“分形数学可视化 / orbit trap 信息编码”，而不是普通 Mandelbrot 调色。标准逃逸时间只关心轨道什么时候离开半径 2 的边界；这里还在迭代过程中检测轨道点是否第一次靠近两个移动圆环 trap，并记录当时的迭代序号 `cycleLength1/2`。这些序号本质上是轨道的时间信息，所以画面中彩色弧线不是表面纹理，而是周期结构的可视化。

两个 trap 的职责不同。第一个半径约 1 的圆环把命中周期转成灰白余弦亮度，像在 Mandelbrot 周围画出一层轨道线；第二个半径约 0.2 的圆环把周期除以 `spectrumSamples` 后送入 HSV，形成彩色周期带。鼠标偏移 `ocOff` 会同时移动两个 trap，因此读者可以观察同一个 fractal 区域在不同观测圆环下呈现怎样的周期模式。

教学上它适合放在逃逸时间分形之后：先学 `z=z^2+c` 和 escape count，再学习如何把轨道历史中的“经过哪里、何时经过”转成额外图层。它能帮助理解 orbit trap 不只是美术调色，也可以是分形动力系统的分析工具。

### 质量审计记录

审计结论：这篇应归入 Mandelbrot orbit-trap period visualization / escape-count plus trajectory-history encoding。它不是普通逃逸时间调色，而是把轨道首次命中 trap 的迭代序号作为周期信息画出来。

教学手册中建议先讲标准 `Z = Z^2 + C` 逃逸，再加入轨道历史：`mandelEscapeIters` 除了返回 escape iterations，还检测轨道点是否第一次接近两个移动圆环 trap；半径约 1 的 `orbitCenter1` 记录 `cycleLength1`，用余弦灰白亮度叠加轨道线；半径约 0.2 的 `orbitCenter2` 记录 `cycleLength2`，用 `fract(cycleLength2/spectrumSamples)` 送入 HSV 产生彩色周期弧。鼠标偏移 `ocOff` 会移动 trap，从而改变观察到的周期结构。

质量边界：源码未见明确许可证。画面主要服务数学结构展示，没有材质、光照或场景空间；学习书中应把它放入分形分析与信息编码章节，和装饰性 orbit trap 调色分开。
