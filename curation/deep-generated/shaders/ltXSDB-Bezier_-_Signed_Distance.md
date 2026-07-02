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
