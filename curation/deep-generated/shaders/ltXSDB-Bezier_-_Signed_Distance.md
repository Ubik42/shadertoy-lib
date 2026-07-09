# Bezier - Signed Distance

```yaml
id: ltXSDB
name: Bezier - Signed Distance
author: ajs15822
source_url: https://www.shadertoy.com/view/ltXSDB
local_folder: assets/love-top-1000/000166-ltXSDB-Bezier_-_Signed_Distance
render_sample: artifacts/render-samples/ltXSDB-Bezier_-_Signed_Distance.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是二维二次 Bezier 曲线的 signed distance 可视化。橙色和蓝色分别代表曲线两侧，白线显示曲线本体，周围有等距线和控制点，属于算法教学型 shader。

## 代码理解

单 Image pass，核心是求点到二次 Bezier 的有符号距离。`testCross` 先做线段侧向测试，`signBezier(A,B,C,p)` 把采样点放进 Bezier 的重心/参数化关系里，得到稳定的符号判断。

距离部分由 `sdBezier` 完成。它先在控制点接近共线时轻微扰动 B，避免退化导致求根不稳定；随后根据二次 Bezier 到点距离的导数构造三次方程。`solveCubic` 分别处理判别式正负两种情况，求出候选根。候选 t 被 clamp 到 `[0,1]` 后，代码评估三个候选点到 p 的距离，取最小值并乘以符号。

主函数固定 A 和 C，B 由鼠标或时间控制。绘制阶段把 signed distance 映射成橙蓝两侧，用周期函数叠加 iso-lines，并用小圆点和线段显示控制多边形。

## 重写简介

一个二次 Bezier SDF 的教学实现。它完整展示了如何通过三次方程求最近点，并补上曲线两侧符号、控制点和等距线可视化。

## 可复用技巧

- 曲线 SDF 的关键不是采样，而是对距离函数导数求根，找到有限个候选最近点。
- 对退化控制点做微小扰动，是 shader 中避免 NaN 和不稳定分支的实用办法。
- signed distance 可视化时同时画控制点、曲线和 iso-lines，能快速验证算法正确性。

## 局限

- 这里只覆盖二次 Bezier，三次 Bezier 或 spline 需要不同的最近点求解策略。
- `solveCubic` 的数值稳定性足够教学和实时视觉，但工程字体渲染场景仍需更严格测试。

## 二次复查记录

这条应放进“解析几何 SDF：曲线、最近点与符号判定”章节。它是少见的非常干净的二次 Bezier signed distance 教材：`sdBezier` 不是采样曲线，而是对点到曲线距离的导数建三次方程，再用 `solveCubic` 得到候选参数并选择最近点。

符号部分也值得单独讲。`signBezier` 结合控制三角形的 cross 测试和参数关系，解决“离曲线最近”之外的“点在曲线哪一侧”问题；`B = mix(B + vec2(1e-4), B, step(...))` 则展示了 shader 里处理近共线退化的工程手段。画面中的橙蓝两侧、白色曲线、控制点和等距线都直接服务算法验证。

教学上它应作为曲线 SDF 的解析入口，而不是 UI 字体的完整方案。学习者可以先掌握二次 Bezier 的候选根、端点 clamp 和符号逻辑，再讨论三次曲线、多段 spline 或字体轮廓需要更复杂的稳定性处理。

## 后续复查重点

- 标签建议：Bezier SDF、closest point、cubic equation、signed distance、degenerate case、iso-line debug。
- 手册中建议配公式说明“距离平方求导 -> 三次方程 -> 候选 t -> 最近点”。
- 前端可标注“算法教学型 shader”，避免被误归到普通抽象图案。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的二次 Bezier signed distance 教学例，源码注释、可视化和算法结构都很适合直接进入教学手册。它应放在解析几何 SDF 章节，而不是风格图案章节。

教学拆解应把 `sdBezier` 的最近点求解写成公式链路：距离平方对参数求导得到三次方程，`solveCubic` 求候选根，`clamp` 到 `[0,1]` 后评估三组候选点并取最小距离。符号部分要单独讲 `signBezier`，因为“最近距离”和“有符号侧向”是两个问题。

质量边界：该实现只覆盖二次 Bezier；近共线退化通过微小扰动 B 规避，足够实时教学，但不能替代字体/矢量轮廓系统里的完整数值鲁棒性方案。前端可把控制点互动作为学习入口保留。
