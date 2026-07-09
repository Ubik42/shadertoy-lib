# Curved Surface Reflection

```yaml
id: msjXDR
name: Curved Surface Reflection
author: NuSan
source_url: https://www.shadertoy.com/view/msjXDR
local_folder: assets/love-top-1000/000123-msjXDR-Curved_Surface_Reflection
thumbnail: assets/love-top-1000/000123-msjXDR-Curved_Surface_Reflection/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_interactive_curve_reflection_feedback_deep
draft_source: curation/generated/shaders/msjXDR-Curved_Surface_Reflection.md
```

## 视觉判断

画面是一个 2D 光线反射教学工具：左侧有可拖动控制点组成的曲面，右侧有光源发射段和 spread 控制点，彩色光束射向曲线后发生反射，并通过反馈积累形成柔和光带。它不是材质渲染，也不是 3D 镜面，而是用 2D 线段交点和反射公式做的交互式 ray simulator。

这个案例适合学习“如何在 Shadertoy 的 buffer 中存 UI 状态、曲线数据和时间积累结果”。它的复杂度主要在数据组织，而不是光照公式。

原始标签包括：2d。

原始描述线索：Click and drag on the control points to change the surface；Top-left knob control the spread of emitted light。

## 代码理解

这是 common + self-feedback Buffer A + Image。Buffer A 的 iChannel0 读取自己上一帧，用若干行像素存储曲线、控制点、UI 状态和历史光照；Image pass 负责 tone mapping 和 UI 绘制。

- GLSL 行数：529
- GLSL 字节数：16705
- 主要函数名：`lineIntersection`, `curveIntersection`, `GetCtrlPos`, `GetCurvePos`, `GetValue`, `NearestPercentSegment`, `distanceToSegment`, `FindCurveBounds`, `mainImage`
- 关键技术：self-feedback state buffer、Bezier-like curve sampling、line segment intersection、2D reflection、temporal accumulation、interactive control points

### Buffer 行作为数据结构

Buffer A 不是只存颜色。它按 y 坐标划分数据：

- y < 1：存平滑后的曲线采样点，约 30 个点。
- 1 <= y < 2：存控制点、光源端点和 spread 控制点。
- 特定行/列：存当前鼠标选中的控制点 index。
- 其他区域：存光线渲染结果和上一帧历史。

这是一种很 Shadertoy 的工程技巧：没有对象/数组持久状态时，就把 buffer 像小型纹理数据库一样使用。

### 曲线和交点

曲线本身由 6 个控制点生成，Buffer A 先把控制点插值成 `line_points` 个曲线采样。`curveIntersection` 把曲线看成一串线段，测试光线线段与曲线线段是否相交，并选取离光线起点最近的交点。

命中后，根据交点附近的曲线切线估计法线，再用 `reflect(raydir, n)` 得到反射方向。最多反射 6 次。

### 每帧发射随机光线

每帧发射 `ray_per_frame = 20` 条光线。光线起点沿发射段随机分布，方向根据 spread 控制点扰动。颜色按发射段位置映射成 RGB 渐变，所以不同位置发出的光有不同色彩。

光线路径不是画成几何线，而是对当前像素到光线路段的距离做衰减，距离越近越亮。

### 时间积累

Buffer A 会把当前帧新光线结果和上一帧历史按 `timeblur = 0.9` 混合。这样每帧只发 20 条光线，也能在几秒内积累出平滑的彩色光束分布。Image pass 再做 smoothstep、gamma 和 UI 覆盖。

## 重写简介

Curved Surface Reflection 是一个交互式 2D 曲面反射模拟 shader。它用反馈 buffer 存储曲线采样、控制点和历史光照；每帧随机发射少量彩色光线，计算与曲线折线段的最近交点，用切线法线做反射，并通过时间积累形成连续光带。它的学习价值在于展示 Shadertoy 里如何把“UI 状态 + 几何数据 + 渲染历史”塞进同一个 buffer。

## 教学拆解

1. 用 buffer 的低几行保存控制点和曲线采样。
2. 把曲线离散成线段，先做稳定的线段相交。
3. 命中后从邻近曲线点估计切线和法线。
4. 用 `reflect` 迭代多次反射。
5. 每帧只发少量随机光线，用时间反馈积累平滑结果。
6. Image pass 单独做 UI 绘制和 tone mapping。

## 可复用技巧

- Shadertoy buffer 可以当状态纹理使用，保存 UI 和模拟数据。
- 交互式教学工具可以先用 2D 线段近似曲线，稳定性高。
- 随机采样 + 时间积累适合光线、粒子、散射等高采样问题。
- UI 控制点和渲染内容放同一个 buffer 时，要明确分区。
- 对学习反射，2D 工具比直接上复杂 3D 材质更直观。

## 局限

- 曲线是折线近似，局部法线会受采样密度影响。
- 反射只在 2D 中进行，没有折射、吸收、真实能量守恒。
- self-feedback 状态布局不易维护，扩展更多 UI 会变复杂。
- 每帧采样少，需要时间积累；快速拖动控制点时会有历史残影。

## 二次复查记录

### 学习定位

这个条目是“Shadertoy 交互工具化”和“2D 光线几何”的高价值样本。它比普通视觉 shader 更像一个小应用：buffer 同时承担数据表、UI 状态、曲线采样和历史光照缓存。

### 源码确认

源码的 Common 定义 `line_points=30`、`ctrl_points=6`、`maxReflect=6`、`ray_per_frame=20` 和 `timeblur=0.9`。Buffer A 前两行保存曲线采样与控制点，第 5 行附近保存当前选中点，其余区域做光线路径积累。`curveIntersection` 把曲线当折线段逐段测试最近交点，再通过邻近点估计切线，`reflect(raydir,n)` 做多次反射。

### 和相邻案例的区别

它和后处理 god rays 不同，光线路径是显式 2D 几何线段；它和 3D 透明材质也不同，反射公式很简单，复杂度主要来自状态组织和交互。它适合作为“把 shader 写成交互学习器”的教程条目。

### 学习建议

教学时先讲 buffer 行布局，再讲线段相交。练习可以把曲线采样点数量从 30 改低，观察反射法线抖动；再把 `timeblur` 调低，理解时间积累如何用少量随机光线形成连续光带。

## 质量审计记录

审计结论：这是 Shadertoy 交互工具化和 2D 光线反射模拟的高价值案例，应放在 geometry.ray-setup-intersections / interactive 2d ray reflection tool 节点。它不是 3D 材质反射，而是把曲线控制点、曲线采样、UI 状态和历史光照全部存在 self-feedback buffer 中。

教学拆解应先讲 Buffer A 的“纹理数据库”布局：低行保存曲线采样点和控制点，特定像素保存当前选中 index，其余区域保存光线积累结果；曲线由 6 个控制点插值成 30 段，`curveIntersection()` 把光线和折线段逐段求最近交点，再从邻近曲线点估计切线法线并 `reflect()`；每帧只发 `ray_per_frame=20` 条随机彩色光线，最多反射 6 次，再用 `timeblur=0.9` 与上一帧历史混合。Image pass 只做 tone map 和 UI 覆盖。

质量边界：曲线是折线近似，快速拖动会留下历史残影；状态布局扩展复杂。手册中应把它作为“shader 也能写交互学习器”的代表。
