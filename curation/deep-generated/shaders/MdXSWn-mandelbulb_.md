# mandelbulb_

```yaml
id: MdXSWn
name: mandelbulb_
author: EvilRyu
source_url: https://www.shadertoy.com/view/MdXSWn
local_folder: assets/love-top-1000/000281-MdXSWn-mandelbulb_
render_sample: artifacts/render-samples/MdXSWn-mandelbulb_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个对称的 Mandelbulb 分形雕塑，表面布满细小孔洞、鳞片和重复突起。主色是青蓝、米白和暗红紫，背景为绿色，整体像一尊复杂的程序生成神像或机械浮雕。

## 代码理解

单 Image pass。`mb` 实现 power=8 的 Mandelbulb 距离估计。每轮把点转为球坐标，角度乘以 power，半径取 `pow(r,power)`，再转回笛卡尔并加上原点 `p`；同时维护导数 `dr`，最终返回 `0.5 * log(r) * r / dr` 作为距离估计，`t0` 作为颜色/轨道陷阱信息。

`intersect` 不是最朴素的 sphere tracing。它跟踪 `max_error` 和 `pixel_size`，保存误差最小的 `res_t`，并用 overshoot 修正 `os = 0.4*d*d/pd`，当距离变差时回退一步。这是为分形薄细节和平台兼容做的更保守追踪。着色则用法线、soft shadow、sun/sky/back light、specular 和轨道陷阱颜色调制。

## 重写简介

一个经典 power-8 Mandelbulb shader。它用球坐标幂迭代和导数估计距离，用保守的 overshoot/误差追踪寻找分形表面，再通过轨道陷阱值、软阴影和多方向光照渲染出青蓝暗红的复杂分形雕塑。

## 可复用技巧

- Mandelbulb 距离估计要同时更新半径、角度和导数 `dr`。
- 保存最小屏幕误差的命中点，可以减少分形 raymarch 的错过和抖动。
- 轨道陷阱值 `t0` 很适合驱动分形表面配色。
- 分形材质通常需要 soft shadow 和背光，否则孔洞细节会糊成一团。

## 局限

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。
- 代码只针对 Mandelbulb，不是通用 fractal explorer。
- 细节密度高，截图理解必须结合距离估计源码，否则很难区分真实结构和 shading。

## 二次复查记录

mandelbulb_ 是 Mandelbulb 距离估计和保守追踪的核心样本。它应该放在分形 raymarch 的基础章节，和普通 SDF primitive 明确区分：这里的距离不是几何公式直接给出，而是由迭代、导数 `dr` 和逃逸半径共同估算出来。

`mb` 每轮把 `z` 转成球坐标，角度乘以 `power=8`，半径取 `pow(r,power)`，再转回笛卡尔并加原始点 `p`。同时 `dr = pow(r,power-1.0)*dr*power + 1.0` 累积导数，最终用 `0.5*log(r)*r/dr` 得到距离估计。`t0=min(t0,r)` 是 orbit trap 信息，后续用于表面配色。

`intersect` 比普通 sphere tracing 更谨慎。它维护 `max_error`、`res_t` 和 `res_c`，保存屏幕误差最小的采样点；`os = 0.4*d*d/pd` 是 overshoot 估计，如果当前距离比 overshoot 小则回退。这类处理对 Mandelbulb 很重要，因为分形表面薄而复杂，过度相信 DE 容易越过细节。

着色层用法线差分、soft shadow、sun/sky/back light、specular 和 orbit trap 调色，把几何细节读出来。教学手册应提醒它的许可为 CC BY-NC-SA 3.0，适合学习和标注来源，不适合作为商业模板直接复制。

## 后续复查重点

- 教学书中和 Mandelbulb、Fractal Explorer、Kleinian Seahorse 对照，整理“距离估计分形”的共性。
- 可补 `dr` 导数和 `0.5*log(r)*r/dr` 的概念解释。
- 前端标签建议增加 mandelbulb-DE、orbit-trap、noncommercial-license。

## 质量审计记录

审计结论：这篇是 Mandelbulb 距离估计的核心教学条目。截图中对称、孔洞密集、像程序雕塑的形态，来自 power=8 球坐标迭代、导数 `dr` 距离估计和 orbit trap 配色，而不是传统 mesh 或基础 SDF primitive。

学习手册中应把它放在分形 raymarch 基础，而不是一般重复折叠章节。`mb` 的关键是每轮把角度乘以 power、半径取幂并累积导数，最后用 `0.5*log(r)*r/dr` 估计到分形表面的距离；`intersect` 再通过最小屏幕误差、overshoot 和回退减少越过细节的问题。这个追踪器比普通 sphere tracing 更能说明分形 DE 的不稳定性。

质量边界：许可为 CC BY-NC-SA 3.0；代码只覆盖一个固定 Mandelbulb 作品，不是完整分形浏览器。教学中应优先讲 DE 公式、orbit trap、保守步进和多方向光照如何让细节可读。
