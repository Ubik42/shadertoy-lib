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

## 视觉判断

截图是暗紫蓝背景上的两段霓虹心形笔划：上方粉色，下方蓝色，都有白色核心和柔和 glow。当前帧只显示心形曲线的一部分，像两条正在沿心形轨迹绘制的发光线。

## 代码理解

`getHeartPosition` 使用经典 heart curve 参数方程生成心形点。`getSegment` 每帧沿心形轨迹取 8 个点，使用相邻点的中点构造多段 quadratic Bezier，并通过 `sdBezier` 计算当前像素到这些曲线段的最小距离。两个 segment 使用不同 offset，因此显示成两条相隔的心形笔划。

`getGlow(dist, radius, intensity)` 用 `pow(radius/dist, intensity)` 生成霓虹外发光，核心则用 `smoothstep` 做白色细线。主函数先渲染粉色段，再渲染蓝色段，最后做 `1-exp(-col)` tonemap 和 gamma。

## 重写简介

一个二次贝塞尔 SDF 霓虹心形 shader。它从参数心形曲线取点，拼成移动的 Bezier 曲线段，用距离场生成白色核心和粉/蓝 glow，形成沿心形轨迹流动的霓虹灯笔划。

## 可复用技巧

- 复杂曲线可先采样成点，再用相邻中点组成连续 quadratic Bezier。
- `sdBezier` 可用于高质量曲线描边，比折线距离更平滑。
- 霓虹 glow 可以从 `pow(radius/dist, intensity)` 开始，再加白色核心。
- 多个 offset segment 能制造“沿路径流动”的动画。

## 局限

- Common 里是 MIT 风格许可，复用时保留版权和许可文本。
- 源码注释提到锐角处远场 SDF 会有 crease，作者也引用了修复方向。
- 当前效果是局部心形笔划，不是完整文字排版系统。

## 二次复查记录

NEON LOVE 是“参数曲线 -> Bezier SDF -> 发光线段”的漂亮教学样本。它不是贴图心形，也不是粒子轨迹，而是先用数学心形公式生成点列，再把相邻点转换成二次 Bezier 的距离场，最后用白色细芯和指数式 glow 做霓虹灯管。它适合放在 2D SDF 曲线章节，用来连接参数曲线、曲线距离和发光材质。

`getHeartPosition` 使用经典 heart curve：x 是 `16*sin^3(t)`，y 由多个 cos 谐波组合。`getSegment` 每帧取 8 个点，`fract(speed*t)*6.28` 让取样窗口沿心形参数移动；相邻点的中点作为 Bezier 两端，原始点作为控制点，`sdBezier(pos, A, B, C)` 给出当前像素到这段曲线的最短距离。两个 offset 分别生成粉色和蓝色移动线段，因此画面有双轨流动感。

材质层非常直接：`smoothstep(0.006,0.003,dist)` 生成白色管芯，`getGlow(dist,radius,intensity)` 用 `pow(radius/dist, intensity)` 生成随距离衰减的光晕。最后 `1.0-exp(-col)` 做简易 tone mapping，再 gamma 到屏幕。这个结构把“线条形状”和“霓虹外观”拆得很清楚，换一条参数曲线就能复用成文字、Logo、花纹或路径动画。

需要提醒的是，`sdBezier` 本身是解析求距，代码复杂度集中在三次方程分支；远距离或尖锐连接处可能有 crease，原作者也在注释里指向修复版本。Common 中是 MIT 风格授权，保留版权声明后可复用；教学手册应把它列为可移植的曲线霓虹模板。

## 后续复查重点

- 教学书中和 2D SDF glyph、Bezier neon、trail glow 放在一组。
- 可补“参数曲线采样点如何变成连续 Bezier 距离场”的过程图。
- 前端标签建议补 bezier-sdf、parametric-curve、neon-glow-template。

## 质量审计记录

审计结论：这篇应归入 2D 曲线 SDF / 霓虹描边模板。截图里的粉蓝心形不是贴图或粒子，而是用心形参数方程采点后，转换为多段二次 Bezier 距离场，再用白色核心和 glow 函数完成材质。

教学手册中建议把它作为“参数曲线如何变成可渲染线条”的入门案例：`getHeartPosition` 负责路径，`getSegment` 负责沿时间窗口取 8 个点并用相邻中点构造 Bezier，`sdBezier` 负责精确曲线距离，`getGlow` 和 `smoothstep` 再把距离翻译成灯管外观。这个结构很适合扩展到 Logo、路径动画、手写线条和 UI neon。

质量边界：Common 中是 MIT 风格许可，复用时保留版权和许可文本。`sdBezier` 在尖角和远场可能有 crease，教学书里应说明它是优秀模板但不是所有曲线连接问题的最终解法。
