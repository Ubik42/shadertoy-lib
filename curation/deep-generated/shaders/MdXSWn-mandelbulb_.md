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

