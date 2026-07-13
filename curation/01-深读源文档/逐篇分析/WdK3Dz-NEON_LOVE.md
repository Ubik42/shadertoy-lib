# NEON LOVE

```yaml
id: WdK3Dz
name: NEON LOVE
author: alro
source_url: https://www.shadertoy.com/view/WdK3Dz
local_folder: assets/love-top-1000/000257-WdK3Dz-NEON_LOVE
render_sample: artifacts/render-samples/WdK3Dz-NEON_LOVE.png
deep_status: reviewed_visual_and_code
```

## 简介

一个二次贝塞尔 SDF 霓虹心形 shader。它从参数心形曲线取点，拼成移动的 Bezier 曲线段，用距离场生成白色核心和粉/蓝 glow，形成沿心形轨迹流动的霓虹灯笔划。

## 视觉理解

截图是暗紫蓝背景上的两段霓虹心形笔划：上方粉色，下方蓝色，都有白色核心和柔和 glow。当前帧只显示心形曲线的一部分，像两条正在沿心形轨迹绘制的发光线。

## 代码理解与教学拆解

### 当前代码阅读

`getHeartPosition` 使用经典 heart curve 参数方程生成心形点。`getSegment` 每帧沿心形轨迹取 8 个点，使用相邻点的中点构造多段 quadratic Bezier，并通过 `sdBezier` 计算当前像素到这些曲线段的最小距离。两个 segment 使用不同 offset，因此显示成两条相隔的心形笔划。

`getGlow(dist, radius, intensity)` 用 `pow(radius/dist, intensity)` 生成霓虹外发光，核心则用 `smoothstep` 做白色细线。主函数先渲染粉色段，再渲染蓝色段，最后做 `1-exp(-col)` tonemap 和 gamma。

### 教学拆解建议

- 教学书中和 2D SDF glyph、Bezier neon、trail glow 放在一组。
- 可补“参数曲线采样点如何变成连续 Bezier 距离场”的过程图。
- 前端标签建议补 bezier-sdf、parametric-curve、neon-glow-template。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。

学习说明：

一个二次贝塞尔 SDF 霓虹心形 shader。它从参数心形曲线取点，拼成移动的 Bezier 曲线段，用距离场生成白色核心和粉/蓝 glow，形成沿心形轨迹流动的霓虹灯笔划。

学习要点：
- 复杂曲线可先采样成点，再用相邻中点组成连续 quadratic Bezier。
- sdBezier 可用于高质量曲线描边，比折线距离更平滑。
- 霓虹 glow 可以从 pow(radius/dist, intensity) 开始，再加白色核心。
- 多个 offset segment 能制造“沿路径流动”的动画。

练习方向：
- 先用参数方程画出完整 heart curve 点列，显示采样点编号、切线方向和随 `t` 连续移动的光点；确认曲线本体正确后再处理霓虹效果。
- 把相邻采样点的中点作为 Bezier 端点、原始点作为控制点，构造连续 quadratic Bezier 段；调试每段起点、控制点、终点和段间切线连续性。
- 用 `sdBezier` 计算曲线距离，并与折线 segment distance 对比尖角、拐弯和远场误差；特别记录作者提到的远场 crease 在什么缩放和半径下可见。
- 把白色核心 `smoothstep`、彩色边缘、外发光 `pow(radius/dist,intensity)` 和背景衰减分开调试，避免 glow 掩盖曲线断点或 Bezier 拼接问题。
- 添加两个不同 offset 的 segment 做粉/蓝双轨流动，再把 offset、速度、线宽和 glow 强度做成参数表，观察“沿路径流动”是由路径窗口移动而不是粒子系统产生。
- 做路径替换练习。把 heart 参数曲线换成圆、星形、Logo 轮廓或手写路径采样点，验证 Bezier SDF 与霓虹材质是否能复用。复用时只替换路径点，不应重写 glow 管线。
- 做背景对照。黑底、暗色 UI、复杂照片背景三种情况下检查白色核心和外 glow 的可读性。霓虹效果在复杂背景上可能需要遮罩、bloom 或局部暗化。
- 教学上把它归到“参数曲线采样 -> Bezier SDF -> 霓虹发光模板”，并保留 MIT 风格许可说明；适合与 2D glyph、trail glow 和 UI neon 边框一起学习。

## 其他信息

### 可复用技巧

- 复杂曲线可先采样成点，再用相邻中点组成连续 quadratic Bezier。
- `sdBezier` 可用于高质量曲线描边，比折线距离更平滑。
- 霓虹 glow 可以从 `pow(radius/dist, intensity)` 开始，再加白色核心。
- 多个 offset segment 能制造“沿路径流动”的动画。

### 局限

- Common 里是 MIT 风格许可，复用时保留版权和许可文本。
- 源码注释提到锐角处远场 SDF 会有 crease，作者也引用了修复方向。
- 当前效果是局部心形笔划，不是完整文字排版系统。

### 二次复查记录

NEON LOVE 是“参数曲线 -> Bezier SDF -> 发光线段”的漂亮教学样本。它不是贴图心形，也不是粒子轨迹，而是先用数学心形公式生成点列，再把相邻点转换成二次 Bezier 的距离场，最后用白色细芯和指数式 glow 做霓虹灯管。它适合放在 2D SDF 曲线章节，用来连接参数曲线、曲线距离和发光材质。

`getHeartPosition` 使用经典 heart curve：x 是 `16*sin^3(t)`，y 由多个 cos 谐波组合。`getSegment` 每帧取 8 个点，`fract(speed*t)*6.28` 让取样窗口沿心形参数移动；相邻点的中点作为 Bezier 两端，原始点作为控制点，`sdBezier(pos, A, B, C)` 给出当前像素到这段曲线的最短距离。两个 offset 分别生成粉色和蓝色移动线段，因此画面有双轨流动感。

材质层非常直接：`smoothstep(0.006,0.003,dist)` 生成白色管芯，`getGlow(dist,radius,intensity)` 用 `pow(radius/dist, intensity)` 生成随距离衰减的光晕。最后 `1.0-exp(-col)` 做简易 tone mapping，再 gamma 到屏幕。这个结构把“线条形状”和“霓虹外观”拆得很清楚，换一条参数曲线就能复用成文字、Logo、花纹或路径动画。

需要提醒的是，`sdBezier` 本身是解析求距，代码复杂度集中在三次方程分支；远距离或尖锐连接处可能有 crease，原作者也在注释里指向修复版本。Common 中是 MIT 风格授权，保留版权声明后可复用；教学手册应把它列为可移植的曲线霓虹模板。

### 质量审计记录

审计结论：这篇应归入 2D 曲线 SDF / 霓虹描边模板。截图里的粉蓝心形不是贴图或粒子，而是用心形参数方程采点后，转换为多段二次 Bezier 距离场，再用白色核心和 glow 函数完成材质。

教学手册中建议把它作为“参数曲线如何变成可渲染线条”的入门案例：`getHeartPosition` 负责路径，`getSegment` 负责沿时间窗口取 8 个点并用相邻中点构造 Bezier，`sdBezier` 负责精确曲线距离，`getGlow` 和 `smoothstep` 再把距离翻译成灯管外观。这个结构很适合扩展到 Logo、路径动画、手写线条和 UI neon。

质量边界：Common 中是 MIT 风格许可，复用时保留版权和许可文本。`sdBezier` 在尖角和远场可能有 crease，教学书里应说明它是优秀模板但不是所有曲线连接问题的最终解法。
