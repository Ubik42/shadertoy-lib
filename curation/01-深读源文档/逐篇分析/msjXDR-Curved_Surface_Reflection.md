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
```

## 简介

Curved Surface Reflection 是一个交互式 2D 曲面反射模拟 shader。它用反馈 buffer 存储曲线采样、控制点和历史光照；每帧随机发射少量彩色光线，计算与曲线折线段的最近交点，用切线法线做反射，并通过时间积累形成连续光带。它的学习价值在于展示 Shadertoy 里如何把“UI 状态 + 几何数据 + 渲染历史”塞进同一个 buffer。

## 视觉理解

画面是一个 2D 光线反射教学工具：左侧有可拖动控制点组成的曲面，右侧有光源发射段和 spread 控制点，彩色光束射向曲线后发生反射，并通过反馈积累形成柔和光带。它不是材质渲染，也不是 3D 镜面，而是用 2D 线段交点和反射公式做的交互式 ray simulator。

这个案例适合学习“如何在 Shadertoy 的 buffer 中存 UI 状态、曲线数据和时间积累结果”。它的复杂度主要在数据组织，而不是光照公式。

原始标签包括：2d。

原始描述线索：Click and drag on the control points to change the surface；Top-left knob control the spread of emitted light。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解

1. 用 buffer 的低几行保存控制点和曲线采样。
2. 把曲线离散成线段，先做稳定的线段相交。
3. 命中后从邻近曲线点估计切线和法线。
4. 用 `reflect` 迭代多次反射。
5. 每帧只发少量随机光线，用时间反馈积累平滑结果。
6. Image pass 单独做 UI 绘制和 tone mapping。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。

学习说明：

Curved Surface Reflection 是一个交互式 2D 曲面反射模拟 shader。它用反馈 buffer 存储曲线采样、控制点和历史光照；每帧随机发射少量彩色光线，计算与曲线折线段的最近交点，用切线法线做反射，并通过时间积累形成连续光带。它的学习价值在于展示 Shadertoy 里如何把“UI 状态 + 几何数据 + 渲染历史”塞进同一个 buffer。

学习要点：
- 这条是 Shadertoy 交互学习器案例，复杂度主要在 buffer 数据布局，而不是反射公式本身。
- Buffer A 把低行当作纹理数据库，分别保存曲线采样点、控制点、当前选中点和历史光照。
- 曲线先离散成折线段，`curveIntersection` 逐段找最近交点，再用邻近点估计切线/法线。
- 每帧只发少量随机彩色光线，最多 6 次反射，再用 `timeblur` 与上一帧积累成连续光带。
- Image pass 只做 tone mapping 和 UI 覆盖，说明交互状态、几何模拟和最终显示可以分层。

练习方向：
- 先设计一个明确的 buffer 行布局，把第 0 行用于曲线采样点、第 1 行用于 6 个控制点和光源/spread 控制点、某个固定像素用于当前选中点，其余区域用于历史光照积累；把这些坐标画成调试网格，确保“纹理数据库”没有和渲染区域混在一起。
- 实现线段与线段相交，再把 6 控制点曲线离散成 30 段做最近交点测试；练习时先只发一条光线，输出命中的曲线段 index、交点位置和到光源的距离，确认 `curveIntersection` 选的是最近有效交点。
- 从交点附近两段曲线估计切线和法线，用 `reflect(raydir,n)` 做 2D 多次反射；分别输出切线、法线、反射方向和每段路径衰减，理解这里的难点不是反射公式，而是曲线离散、命中排序和路径绘制的稳定性。
- 每帧发 10 到 20 条随机彩色光线，把起点沿发射段分布、方向受 spread 控制点影响，再用 feedback 混合观察采样如何逐渐收敛成连续光带；同时比较每帧高采样和低采样+时间积累的成本差异。
- 调低 `timeblur`、快速拖动控制点、增加/减少曲线采样段数，记录交互工具中历史残影、法线抖动、收敛速度和响应速度的取舍。最后把 Image pass 的 UI 绘制和 tone mapping 单独看一遍，理解这个 shader 是小型交互应用，不是单纯视觉特效。
- 做 buffer 布局文档化：把每一行/列对应的控制点、曲线采样、选中点和历史光照用表格列出，并在画面角落显示当前读写区域。交互 shader 最怕状态纹理布局只藏在代码里。
- 建立曲线采样密度测试：10、30、60、120 段折线分别反射同一束光，观察命中精度、法线抖动、性能和光带连续性。
- 输出单条 ray 路径日志：每次反射的交点、曲线段 index、切线、法线、反射方向和剩余能量都显示出来。这样能把彩色光带还原成可解释的几何路径。
- 做历史清除策略：拖动控制点时立即清空、快速衰减、保留历史三种模式对比，记录残影和响应速度。交互工具必须处理状态变化后的旧样本。
- 前端学习页建议把它标成“Shadertoy 小应用”，提供控制点拖拽、单 ray debug 和 accumulation 开关，而不是只作为静态反射效果展示。

### 学习拆解与前端展示补充

- 推荐学习定位：这是“shader 写成交互学习器”的代表案例，重点不是反射公式，而是 self-feedback buffer 如何同时保存 UI 状态、几何采样和历史光照。
- 前端应突出数据结构：把 Buffer A 的低行纹理数据库画出来，标明曲线采样点、控制点、选中点、光照历史分别写在哪里。
- 交互演示重点：用户拖动曲线控制点、光源端点和 spread 控制点时，应同步显示单条光线的交点、法线、反射方向和历史积累清除策略。
- 技术边界：它是 2D 折线近似的几何反射，没有真实能量守恒、折射或 3D 材质；适合教学和工具化，不适合作为物理光学模拟结论。
- 前端展示建议：做成“2D 光线反射实验台”，默认显示多 ray 积累效果，同时提供单 ray debug、buffer 布局和 accumulation 开关。

## 其他信息

### 可复用技巧

- Shadertoy buffer 可以当状态纹理使用，保存 UI 和模拟数据。
- 交互式教学工具可以先用 2D 线段近似曲线，稳定性高。
- 随机采样 + 时间积累适合光线、粒子、散射等高采样问题。
- UI 控制点和渲染内容放同一个 buffer 时，要明确分区。
- 对学习反射，2D 工具比直接上复杂 3D 材质更直观。

### 局限

- 曲线是折线近似，局部法线会受采样密度影响。
- 反射只在 2D 中进行，没有折射、吸收、真实能量守恒。
- self-feedback 状态布局不易维护，扩展更多 UI 会变复杂。
- 每帧采样少，需要时间积累；快速拖动控制点时会有历史残影。

### 二次复查记录

### 学习定位

这个条目是“Shadertoy 交互工具化”和“2D 光线几何”的高价值样本。它比普通视觉 shader 更像一个小应用：buffer 同时承担数据表、UI 状态、曲线采样和历史光照缓存。

### 源码确认

源码的 Common 定义 `line_points=30`、`ctrl_points=6`、`maxReflect=6`、`ray_per_frame=20` 和 `timeblur=0.9`。Buffer A 前两行保存曲线采样与控制点，第 5 行附近保存当前选中点，其余区域做光线路径积累。`curveIntersection` 把曲线当折线段逐段测试最近交点，再通过邻近点估计切线，`reflect(raydir,n)` 做多次反射。

### 和相邻案例的区别

它和后处理 god rays 不同，光线路径是显式 2D 几何线段；它和 3D 透明材质也不同，反射公式很简单，复杂度主要来自状态组织和交互。它适合作为“把 shader 写成交互学习器”的教程条目。

### 学习建议

教学时先讲 buffer 行布局，再讲线段相交。练习可以把曲线采样点数量从 30 改低，观察反射法线抖动；再把 `timeblur` 调低，理解时间积累如何用少量随机光线形成连续光带。

### 质量审计记录

审计结论：这是 Shadertoy 交互工具化和 2D 光线反射模拟的高价值案例，应放在 geometry.ray-setup-intersections / interactive 2d ray reflection tool 节点。它不是 3D 材质反射，而是把曲线控制点、曲线采样、UI 状态和历史光照全部存在 self-feedback buffer 中。

教学拆解应先讲 Buffer A 的“纹理数据库”布局：低行保存曲线采样点和控制点，特定像素保存当前选中 index，其余区域保存光线积累结果；曲线由 6 个控制点插值成 30 段，`curveIntersection()` 把光线和折线段逐段求最近交点，再从邻近曲线点估计切线法线并 `reflect()`；每帧只发 `ray_per_frame=20` 条随机彩色光线，最多反射 6 次，再用 `timeblur=0.9` 与上一帧历史混合。Image pass 只做 tone map 和 UI 覆盖。

质量边界：曲线是折线近似，快速拖动会留下历史残影；状态布局扩展复杂。手册中应把它作为“shader 也能写交互学习器”的代表。
