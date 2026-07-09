# Lonely Waters

```yaml
id: NlKGWK
name: Lonely Waters
author: Tater
source_url: https://www.shadertoy.com/view/NlKGWK
local_folder: assets/love-top-1000/000209-NlKGWK-Lonely_Waters
render_sample: artifacts/render-samples/NlKGWK-Lonely_Waters.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是粉紫色落日海面。低机位贴近水面，远处太阳发光，天空有少量软云，前景波面有很强的镜面反射和高光条纹。画面目标是“快而漂亮的程序海面”，不是物理精确海浪。

## 代码理解

这是单 pass 海面 raymarch。`wave` 用一组旋转方向波叠加，核心形状是 `exp(sin(x)-1)`，每个 octave 更新方向、频率、时间和权重，并用 `wavPos -= wavDir*wave*DRAG*cos(x)` 做类似 choppy wave 的水平拖拽。`wavedx` 计算同一波函数的导数近似，用于法线 `norm`。`map` 只是 `p.y - wave(p.xz)`，所以几何本质是高度场。

天空函数直接画太阳盘、辉光和程序云；云不是体积，而是多层 sin/cos 扰动提供“有云的暗示”。命中水面后，shader 计算 Fresnel、反射天空、折射方向对太阳的次表面/透射高光，并把远处水面按距离混回天空形成雾化。

## 重写简介

一个轻量程序海洋 shader。它用多方向 choppy 波高度场做水面，用导数近似法线，再把天空反射、Fresnel、夸张的太阳透射高光和距离雾混合，形成粉紫落日下的快速海面场景。

## 可复用技巧

- 快速海面可从高度场开始，不必一上来做复杂体积或 FFT。
- `exp(sin(x)-1)` 叠加方向波能产生比普通 sine 更尖锐的波峰。
- 反射天空和折射太阳高光一起用，能让低成本水面显得更湿、更亮。

## 局限

- 云是公式暗示，不是可遮挡/可穿透的体积云。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这条应放在“轻量高度场海面 / choppy wave”的学习支线。它没有 FFT，也没有真正体积水；`map(p)` 本质上就是 `p.y - wave(p.xz)`，raymarch 在高度场上找交点。复杂波形来自多方向 octave：每层旋转波向、提高频率和时间尺度，并用 `wavPos -= wavDir * wave * DRAG * cos(x)` 把采样位置沿波向拖拽，制造更尖的波峰。

法线没有通过多次 `map` 差分，而是用 `wavedx` 计算波函数导数近似，这对高度场水面很重要：几何命中可以低迭代，法线却用更多层 `ITERS_NORM` 细化。教学中应把“用于追踪的低频高度”和“用于法线的高频细节”分开讲。

着色是明显的艺术化组合：天空函数画太阳盘、辉光和公式云；水面用 Fresnel 反射天空，用折射方向对太阳做夸张的 subRefract 高光，再按距离混回天空形成雾化。它不追求物理精确，但非常适合解释低成本海面如何靠天空、水面法线和太阳方向建立画面。

## 后续复查重点

- 标签建议：高度场海面、choppy wave、导数法线、Fresnel 反射、落日水面、低成本天空。
- 教学中应明确：云是背景暗示，水面是主技术点。
- 可与 Seascape、FFT 海面、屏幕空间反射水面放在同一海洋章节对比。

## 质量审计记录

审计结论：这篇应归入 lightweight heightfield ocean / choppy directional waves / artistic sunset water shading。它不是 FFT 海洋或物理海浪，而是用高度场波函数、导数法线和天空反射快速做出低机位落日海面。

教学手册中建议把几何和着色分开：`map` 本质是 `p.y - wave(p.xz)`，追踪只用 `ITERS_TRACE 9` 的高度场；`wave` 每层旋转波向、提高频率和时间尺度，用 `exp(sin(x)-1.0)` 做尖波峰，并通过 `wavPos -= wavDir*wave*DRAG*cos(x)` 加 choppy 拖拽；`norm` 则用 `ITERS_NORM 20` 的 `wavedx` 做更细法线。着色阶段用 Fresnel 反射 `sky(rfl)`，用折射方向与太阳方向的 `subRefract` 做夸张透射高光，再按距离混回天空。

质量边界：源码未见明确许可证。天空云只是公式暗示，主技术点是水面高度场与艺术化反射/透射组合；学习书中应把它和 Seascape、FFT、真实体积水区分开。
