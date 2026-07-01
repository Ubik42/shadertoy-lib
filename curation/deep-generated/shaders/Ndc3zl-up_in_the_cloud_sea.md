# up in the cloud sea

```yaml
id: Ndc3zl
name: up in the cloud sea
author: mdb
source_url: https://www.shadertoy.com/view/Ndc3zl
local_folder: assets/love-top-1000/000561-Ndc3zl-up_in_the_cloud_sea
render_sample: artifacts/render-samples/Ndc3zl-up_in_the_cloud_sea.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是扁平插画风云海：橙红云层占满天空，下方有桥/列车剪影，前景白雾横向飘过。它更像分层动画海报，不是 3D 体积云。

## 代码理解

Buffer A 负责完整绘制，Image 只是输出。`noise`、`fbm` 和 `fbm2` 生成云层边界；`layer(dh,v)` 宏把同一条云轮廓按不同高度阈值填成多层颜色，形成插画块面。`background` 画多组远景云层，颜色从深红到浅橙；`foreground` 画近景雾云。

主函数先取背景，再用多次时间偏移平均前景，实现一种廉价 motion blur/柔化。随后用 `box` 画桥、车厢、烟囱和列车元素，最后再叠前景雾。标题里的 parallax 来自背景/前景使用不同 uv、时间和层级偏移，而不是相机穿行。

## 重写简介

一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。

## 可复用技巧

- 同一 fbm 高度轮廓用多个阈值填色，可以快速得到插画块面。
- 背景、前景分开时间偏移，能制造云海视差。
- 简单矩形组合足够画远景桥梁和列车剪影。
- 多次采样前景层平均，可以得到柔和雾/运动模糊。

## 局限

- 不是体积云，云层只有 2D 轮廓和分层颜色。
- 列车/桥梁是硬编码图形，不能自由换模型。
- 画面依赖固定横向构图和橙红配色。
