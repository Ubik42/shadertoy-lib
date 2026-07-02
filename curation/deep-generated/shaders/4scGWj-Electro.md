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
