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

## 教学拆解建议

- 标签建议：Bezier SDF、closest point、cubic equation、signed distance、degenerate case、iso-line debug。
- 手册中建议配公式说明“距离平方求导 -> 三次方程 -> 候选 t -> 最近点”。
- 前端可标注“算法教学型 shader”，避免被误归到普通抽象图案。

## 学习地图定位

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：SDF 基元、布尔组合与 Raymarching、读 ShaderToy 工程、拆函数与调试。难度 3，定位：教程样本。

学习说明：

一个二次 Bezier SDF 的教学实现。它完整展示了如何通过三次方程求最近点，并补上曲线两侧符号、控制点和等距线可视化。

学习要点：
- 这条是二次 Bezier signed distance 的解析教程，不是通过密集采样近似曲线距离。
- `sdBezier` 对点到曲线距离平方求导，得到三次方程，再由 `solveCubic` 求候选参数。
- 候选 `t` 需要 clamp 到 `[0,1]` 并评估多个候选点，端点和曲线内部最近点都要覆盖。
- `signBezier` 单独解决点在曲线哪一侧的问题，最近距离和符号判断不是同一个问题。
- 对接近共线的控制点做微小扰动，是 shader 中规避 NaN 和退化根的实用稳定性处理。

练习方向：
- 先实现二次 Bezier 取点函数，画出 A/B/C 控制点、控制多边形、曲线本体和鼠标控制的 B 点；在曲线周围叠一个简单采样近似距离作为参考，帮助后面验证解析 SDF 是否偏离。
- 推导并实现“点到曲线距离平方对参数求导 -> 三次方程 -> 候选 t”的链路，把 `solveCubic` 得到的候选根用不同颜色显示在曲线上；这一步的目标是理解曲线 SDF 的核心不是密集采样，而是找到有限个最近点候选。
- 给所有候选 `t` 加 clamp 到 `[0,1]`，并专门把采样点拖到曲线端点外侧，对比不 clamp 时最近点跑出曲线段造成的错误距离；同时评估端点和曲线内部候选，确认二次 Bezier 线段和无限参数曲线的区别。
- 实现 `signBezier` 或等价侧向判断，用橙蓝两侧、白色曲线、iso-lines 和零距离线验证 signed distance 是否稳定；单独写下“距离最近点”和“曲线哪一侧”的逻辑差异，避免把 unsigned distance 误当 SDF。
- 构造近共线控制点、极短控制边、B 点接近 A/C 的退化案例，观察不扰动和微扰 B 时的 NaN、闪烁、候选根异常或符号错误。最后说明这个实现适合作二次 Bezier 教学，但三次曲线、多段 spline 和字体轮廓还需要更严格的数值鲁棒性。
- 做解析距离与采样距离误差热力图：用 32/64/128 点密集采样作为粗参考，与 `sdBezier` 的解析结果相减。采样法不够精确，但能帮助学习者直观看到解析最近点求解为什么更稳定。
- 为 `solveCubic` 建立候选根表：显示每个根的原始值、clamp 后值、对应曲线点、距离平方和是否被选为最近点。曲线 SDF 教学应该让“候选根筛选”可见，而不是只给最终距离。
- 单独测试符号边界：采样点跨过曲线、跨过端点外延、落在控制三角形边界附近时，记录符号是否翻转合理。曲线 signed distance 的侧向判定比直线段更容易在端点附近出错。
- 前端练习建议提供可拖拽 A/B/C 控制点、退化 preset 和 iso-line 密度滑块。这个 shader 非常适合做交互算法页，手动拖动比静态公式更容易暴露数值问题。

## 学习拆解与前端展示补充

- 这篇应作为二次 Bezier signed distance 的交互算法页。前端要提供可拖拽 A/B/C 控制点、控制多边形、曲线本体、iso-lines、橙蓝符号区和最近点候选。
- `sdBezier` 的教学重点是解析最近点：距离平方求导、三次方程、`solveCubic` 候选根、clamp 到 `[0,1]`、评估候选点并取最小。前端应显示每个候选根的原始 t、clamp 后 t、曲线点和距离平方。
- 符号判断必须和距离判断分开展示。前端可显示 `signBezier` 区域、端点外侧符号、控制三角形边界和符号翻转测试，让用户理解 unsigned distance 不等于 SDF。
- 退化案例要做成 preset：近共线控制点、极短控制边、B 接近 A/C、点在端点外侧。每个 preset 显示微扰 B 前后的 NaN/闪烁/候选根变化。
- 前端展示建议：做成“Bezier SDF 解析求解器”，包含公式链路、候选根表、最近点可视化、符号区、退化 preset、解析距离 vs 采样近似误差热力图和二次/三次曲线边界说明。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的二次 Bezier signed distance 教学例，源码注释、可视化和算法结构都很适合直接进入教学手册。它应放在解析几何 SDF 章节，而不是风格图案章节。

教学拆解应把 `sdBezier` 的最近点求解写成公式链路：距离平方对参数求导得到三次方程，`solveCubic` 求候选根，`clamp` 到 `[0,1]` 后评估三组候选点并取最小距离。符号部分要单独讲 `signBezier`，因为“最近距离”和“有符号侧向”是两个问题。

质量边界：该实现只覆盖二次 Bezier；近共线退化通过微小扰动 B 规避，足够实时教学，但不能替代字体/矢量轮廓系统里的完整数值鲁棒性方案。前端可把控制点互动作为学习入口保留。
