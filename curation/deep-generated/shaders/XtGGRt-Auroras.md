# Auroras

```yaml
id: XtGGRt
name: Auroras
author: nimitz
source_url: https://www.shadertoy.com/view/XtGGRt
local_folder: assets/love-top-1000/000723-XtGGRt-Auroras
render_sample: artifacts/render-samples/XtGGRt-Auroras.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是夜空极光：绿色帘幕横跨天空，底部有暗山/水面，水面反射极光，背景有星点。极光不是厚云块，而是薄、竖向拉伸、半透明的光幕。

## 代码理解

单 Image pass，无外部输入。源码注释指出难点：极光需要大体积范围，但又不能像云一样受限在紧密 volume。作者的方案是让极光计算先产生低分辨率/低噪声基础，再把其他细节建立在这个低频结构上。

核心函数：

- `aurora` 沿视线积累极光帘幕。
- `triNoise2d` / `tri` 生成流动的条带噪声。
- `bg` 和 `stars` 构造夜空、地平线和星点。

## 重写简介

一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。

## 可复用技巧

- 极光要保持薄帘幕感，不能按普通烟云团处理。
- 大范围 volume 可以先用低频结构确定形状，再叠细节。
- 水面反射和星空能显著强化场景完整度。

## 局限

- 非物理模拟，颜色和形态主要靠风格化参数。
- 适合远景天空，不适合近距离体积穿行。

