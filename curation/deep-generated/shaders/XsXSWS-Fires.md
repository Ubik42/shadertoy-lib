# Fires

```yaml
id: XsXSWS
name: Fires
author: xbe
source_url: https://www.shadertoy.com/view/XsXSWS
local_folder: assets/love-top-1000/000390-XsXSWS-Fires
render_sample: artifacts/render-samples/XsXSWS-Fires.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的五组火焰，从左到右扰动强度逐步增强：左侧像蜡烛小火苗，右侧变成更宽、更破碎的湍流火焰。颜色主要是红橙黄，顶部逐渐淡出，没有烟、火星或场景物体。

## 代码理解

单 Image pass。核心是一个二维火焰形状函数，而不是真实燃烧模拟。`hash`/`noise`/`fbm` 生成向上滚动的噪声，`mainImage` 把屏幕横向切成五个栏目，并用 `strength = floor(q.x + 1.0)` 给每个栏目不同扰动尺度。

每个火焰先用 `q.y`、`pow(q.x, 2.0)` 和一个 fbm 位移得到火舌轮廓，再用 `c`/`c1` 两个强度量控制透明衰减和内部亮芯。颜色不是调色板采样，而是把火焰强度做幂次映射：红色覆盖更宽，绿色/黄色集中在内核，蓝色基本为零。

## 重写简介

一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。

## 可复用技巧

- 把同一公式横向分栏展示，是调参和教学型 shader 的好方法。
- 火焰可以先做单通道强度场，再用不同幂次映射成红橙黄层次。
- 噪声时间轴向上偏移即可形成火焰上升感，不一定需要反馈 pass。

## 局限

- 没有烟、热扰动、光照或粒子，属于二维形状近似。
- 火焰没有与物体或空气场交互，不能表达真实燃烧动力学。
- 五组火焰共享同一公式，变化主要来自扰动强度。

