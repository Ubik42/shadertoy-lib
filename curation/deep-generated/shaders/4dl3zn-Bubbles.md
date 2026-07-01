# Bubbles

```yaml
id: 4dl3zn
name: Bubbles
author: iq
source_url: https://www.shadertoy.com/view/4dl3zn
local_folder: assets/love-top-1000/000360-4dl3zn-Bubbles
render_sample: artifacts/render-samples/4dl3zn-Bubbles.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是白灰背景上的半透明彩色圆形气泡。气泡大小差异很大，橙黄、蓝色和暗绿色互相叠加，左侧有大面积深色重叠区，整体是轻量二维动画而不是 3D 泡泡折射。

## 代码理解

单 Image pass，核心只有一个循环。每个气泡由循环索引 `i` 通过多个正弦种子生成相位、大小和横向位置。气泡半径由 `siz` 的高次幂控制，因此大部分气泡较小，少数会变得很大。

位置的 y 值使用 `mod(pha + time * speed, 1.0)` 从底部向上滚动，速度随大小变化。绘制时计算像素到圆心的距离，`sqrt(1.0 - f*f)` 近似球面厚度/透明度，再从背景颜色里减去气泡颜色的反向通道，形成半透明叠色。最后加一个简单 vignette。

## 重写简介

一个极简二维气泡动画。它用循环索引生成伪随机大小、颜色、横向位置和上升相位，再用圆形距离与球面厚度近似做半透明叠色，得到一组不断上浮、互相重叠的彩色气泡。

## 可复用技巧

- 只用索引正弦种子就能稳定生成一组可重复的 2D 粒子。
- `sqrt(1-r^2)` 可快速给圆形增加球面厚度感。
- 大小影响速度和透明度，能让简单粒子显得更自然。

## 局限

- 源码头部明确禁止用于训练 AI 模型；本文档仅作本地理解与教育分析。
- 没有真实折射、高光或碰撞，气泡只是半透明圆。
- 所有粒子都在单 pass 内解析计算，数量固定为 40。

