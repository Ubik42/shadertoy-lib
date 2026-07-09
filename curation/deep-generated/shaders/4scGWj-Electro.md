# Electro

```yaml
id: 4scGWj
name: Electro
author: sqrt_1
source_url: https://www.shadertoy.com/view/4scGWj
local_folder: assets/love-top-1000/000150-4scGWj-Electro
thumbnail: assets/love-top-1000/000150-4scGWj-Electro/thumbnail.jpg
render_sample: artifacts/render-samples/4scGWj-Electro.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3
draft_source: curation/generated/shaders/4scGWj-Electro.md
```

## 视觉判断

本地截图显示黑色背景中一条横向紫色电弧。电弧中心是高亮粉紫白线，周围有模糊的紫色辉光和烟雾状扰动，整体像横穿画面的电流束。它不是建筑/城市效果，应归入 space-energy、procedural-noise、postprocessing 和 visual-composition。

这个 shader 是 Humus Electro demo 的 Shadertoy 移植版，适合作为“用噪声扰动一条中心线，再用幂函数制造 glow falloff”的能量效果参考。

## 代码理解

单 Image pass，无外部输入。源码包含 3D simplex noise 实现和一个四层加权 `noise(vec3)`，第三维使用 `iTime*0.4` 让电弧沿时间变化。

`mainImage` 先把屏幕坐标归一化到 `uv` 和 `p`。`p3 = vec3(p, iTime*0.4)` 进入噪声，`intensity = noise(p3*12.0+12.0)` 作为电弧位移。`t = clamp((uv.x * -uv.x * 0.16) + 0.15, 0., 1.)` 给画面中心附近一个横向 envelope，`y = abs(intensity * -t + uv.y)` 计算当前像素到被噪声扰动后的电弧中心线距离。

`g = pow(y, 0.2)` 把距离压成很宽的 falloff，随后用紫白色 `col` 做 `col = col * -g + col`，再连续平方两次。这会让中心线变得非常亮，远处快速变暗，同时保留柔和辉光。

## 重写简介

Electro 是一个横向电弧 glow shader。它用 3D simplex fBM 生成随时间变化的线条扰动，把像素到噪声中心线的距离转成 glow falloff，再用高次颜色压缩得到紫色电流高光。适合学习闪电、电流、能量束和 UI 能量线的低成本做法。

## 可复用技巧

- 先定义一条基准线，再用噪声扰动线的位置，比直接画整屏噪声更可控。
- `abs(noiseOffset + uv.y)` 可以快速得到到曲线的距离。
- 横向 envelope 控制扰动强度，能让电弧中心更活跃、两端更平稳。
- 对颜色连续平方能制造强中心高光和柔和 glow，但要注意过曝。
- 旧 fixed-function/ARB fragment demo 可以翻译成现代 GLSL，保留“turbulence + glow falloff”的结构。

## 局限

- 电弧只有一条主线，没有分叉、打击点或场景交互。
- 使用的 simplex noise 片段带 CC BY-NC-SA 3.0 限制，后续复用要保留 attribution 并注意非商业/同协议要求。
- 亮度控制偏经验化，不是物理发光或 bloom pipeline。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/4scGWj-Electro.png`
- 本地源码：`assets/love-top-1000/000150-4scGWj-Electro/image.glsl`
- Pass：single image pass，无外部输入。

## 二次复查记录

这篇适合放在“能量线/电弧 glow”的基础案例。它不是完整闪电系统，而是从一条横向基准线开始，用 3D simplex fBM 给线的位置加时间扰动，再把像素到这条扰动中心线的距离变成辉光强度。结构非常清楚：中心线、噪声偏移、横向 envelope、距离场、颜色幂次。

`t = clamp((uv.x * -uv.x * 0.16) + 0.15, 0., 1.)` 是一个简单但重要的 envelope，让电弧中段更活跃、两端更稳定；`y = abs(intensity * -t + uv.y)` 得到到噪声线的距离；`pow(y, 0.2)` 把距离展开成很宽的 glow falloff。随后颜色连续平方强化中心高光。这是 UI 能量束、法术线、科幻电流非常实用的低成本结构。

教学时应把它和 bloom 区分开：这里的 glow 是解析距离衰减，不是从亮图做模糊扩散。它可以作为后续分叉闪电、打击点、粒子火花和屏幕后处理 bloom 的前置小案例。

## 后续复查重点

- 做一张“基准线 -> 噪声偏移 -> 距离 -> glow”的流程示意。
- 和 `GLOW TUTORIAL` 对比点光源 glow，与 `Buffer pass bloom` 对比后处理 bloom。
- 后续可记录如何添加分叉和端点交互，让它从单线电弧扩展为闪电系统。

## 质量审计记录

审计结论：这是单线电弧的解析距离 glow 案例，源码标注 CC BY-NC-SA 3.0。它适合作为闪电/能量束章节的基础样本，先讲可控中心线再讲分叉系统。

教学拆解应按流程展开：定义横向基准线，用 3D simplex fBM 随时间扰动线的位置，横向 envelope 控制中段活跃度，`abs(noiseOffset + uv.y)` 得到到曲线的距离，再用低次幂 falloff 和连续平方调色形成紫色中心高光与外侧辉光。

质量边界：没有分叉、端点、物体交互和真实 bloom；亮度完全经验化。手册中应把它和点 glow、后处理 bloom 做对比，说明三者的 glow 来源不同。
