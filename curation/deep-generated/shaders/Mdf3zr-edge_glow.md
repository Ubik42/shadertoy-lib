# edge glow

```yaml
id: Mdf3zr
name: edge glow
author: jmk
source_url: https://www.shadertoy.com/view/Mdf3zr
local_folder: assets/love-top-1000/000165-Mdf3zr-edge_glow
render_sample: artifacts/render-samples/Mdf3zr-edge_glow.png
deep_status: reviewed_code_local_preview_issue
```

## 视觉判断

本地截图是黑底，只有播放器或画面边缘的少量 UI 亮度，不能代表原作。源码依赖 `iChannel0` 视频输入，当前本地视频纹理没有正常供给。

## 代码理解

单 Image pass，目标是对视频画面做 Sobel 边缘检测并叠加发光。全局 `d = sin(iTime*5)*.5 + 1.5` 控制采样核偏移，让边缘光随时间轻微呼吸。

`lookup` 用当前 uv 加上 `dx/dy*d` 偏移采样视频，把 RGB 转成 luma。`gx` 和 `gy` 是标准 3x3 Sobel 卷积，分别检测水平和垂直梯度。最终 `g = gx*gx + gy*gy`，`g2 = g*(sin(iTime)/2+.5)` 作为第二层动态强度，然后把 `vec4(0,g,g2,1)` 加到原视频颜色上，形成绿/青色边缘辉光。

注释提到使用平方后的梯度是为了掩盖视频噪声，避免弱纹理全部发光。

## 重写简介

一个视频后处理边缘发光 shader。它对视频 luma 做 Sobel 梯度检测，再把梯度平方后的结果叠加到绿色和青色通道，形成动态 edge glow。

## 可复用技巧

- 对 noisy video 做 edge detect 时，梯度平方能压低弱噪声、突出强边缘。
- Sobel 核偏移可随时间轻微变化，让后处理有呼吸感但不改变主画面。
- 视频后处理 shader 的文档要记录输入类型，否则本地黑屏容易被误判为代码问题。

## 局限

- 当前本地视频输入不可用，视觉效果只能按源码判断。
- 只基于 luma 梯度，没有做阈值、方向色彩或 temporal smoothing，适合轻量 demo。
