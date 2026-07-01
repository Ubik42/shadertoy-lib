# Demo - Volumetric Lines

```yaml
id: 4slGz4
name: Demo - Volumetric Lines
author: iq
source_url: https://www.shadertoy.com/view/4slGz4
local_folder: assets/love-top-1000/000406-4slGz4-Demo_-_Volumetric_Lines
render_sample: artifacts/render-samples/4slGz4-Demo_-_Volumetric_Lines.png
deep_status: reviewed_code_render_limited
```

## 视觉判断

本地截图是黑屏，只有 pass 标签。源码依赖 music 输入和 `iChannelTime[0]` 的段落同步，批量渲染环境可能没有正确推进音乐时间，因此当前截图不能代表原效果。

## 代码理解

单 Image pass。`usqdLineSegment` 计算视线到三维线段的最小平方距离和线段插值位置。`castRay` 沿随机噪声生成的空间折线遍历 128 段，每一段都根据视线距离用指数衰减累积体积线亮度。

音乐频段写入 `freqs[16]`，线宽、半径、亮度和相机速度都随音乐变化。`mainImage` 中还有大量基于 `iChannelTime[0]` 的时间段开关，用来做 demoscene 式节奏同步。

## 重写简介

一个音乐同步的体积线 demo。它用噪声在三维空间生成连续折线，逐段计算视线到线段的距离并以指数方式发光累积，再用音乐频段和时间段切换控制线宽、速度和相机运动，形成节奏化的发光线束场。

## 可复用技巧

- 视线到线段的解析距离是体积线渲染的核心。
- 多段折线可以当作发光体积，不必建 mesh。
- 音乐同步可以不只驱动颜色，还能驱动相机速度和线宽。

## 局限

- 源码包含非常严格的作者使用限制；本地理解可以，后续公开/训练/复用需过滤。
- 当前本地截图失败，需要带真实 music timeline 复核。
- 这类 demo 强依赖音乐段落，静态截图很难完整表达。

