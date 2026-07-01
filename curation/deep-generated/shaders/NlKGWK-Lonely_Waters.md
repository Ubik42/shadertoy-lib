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
