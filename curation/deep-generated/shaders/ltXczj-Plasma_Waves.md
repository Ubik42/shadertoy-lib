# Plasma Waves

```yaml
id: ltXczj
name: Plasma Waves
author: scarletshark
source_url: https://www.shadertoy.com/view/ltXczj
local_folder: assets/love-top-1000/000165-ltXczj-Plasma_Waves
render_sample: artifacts/render-samples/ltXczj-Plasma_Waves.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑蓝背景上的多条发光蓝色曲线，像 PS3/PS4 动态壁纸或音频示波线。画面没有几何深度，重点是曲线群的流动、宽窄变化和叠加辉光。

## 代码理解

单 Image pass。代码先把屏幕转成 `space` 坐标，并用 `horizontalFade`、`verticalFade` 控制边缘淡出。`random(t)` 不是随机表，而是三个余弦频率叠加，作为平滑的 Fourier 风格伪随机函数。

`space` 先经过两次非线性扰动：y 方向按 x 和时间扭曲，x 方向再按 y 和时间扭曲，形成风/湍流感。随后循环 `linesPerGroup=16` 条线，每条线用不同的 offset、宽度和 `getPlasmaY` 曲线位置。`drawSmoothLine` 负责宽的柔和能量带，`drawCrispLine` 负责中心亮线，小圆点沿曲线移动增加粒子感。

背景是两种蓝色横向渐变再乘以垂直淡出，最后把所有线按随机强度叠加到背景上。注释中保留了网格调试函数，但最终没有启用。

## 重写简介

一个纯 2D 的发光曲线壁纸 shader。它用余弦叠加当平滑随机源，驱动多条不同宽度的曲线、空间扭曲和移动亮点，得到流动的 plasma wave 效果。

## 可复用技巧

- 用少量余弦叠加可以得到连续、可动画的伪随机控制量，适合线条和波形。
- 线束效果可以拆成柔和宽线加中心锐线，比单一 smoothstep 更有发光层次。
- 边缘 fade 先乘背景再乘曲线强度，能让壁纸类画面自然收进暗部。

## 局限

- 这是屏幕空间曲线合成，不适合表达真实流体或三维能量场。
- 颜色和构图比较单一，主要价值在低成本动态线束的实现。
