# Simplicity Galaxy

```yaml
id: MslGWN
name: Simplicity Galaxy
author: CBS
source_url: https://www.shadertoy.com/view/MslGWN
local_folder: assets/love-top-1000/000603-MslGWN-Simplicity_Galaxy
render_sample: artifacts/render-samples/MslGWN-Simplicity_Galaxy.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是黑色宇宙中大面积绿色星云和密集星点，中间有暗区，左右有缓慢视差层。它不是三维星系模型，而是屏幕空间的分形场叠层。

## 代码理解

单 Image pass，输入是 music。`field` 和 `field2` 是核心：它们在 3D 点上反复执行 `p = abs(p)/dot(p,p) + offset`，用 fractal inversion 迭代产生云状密度。第一层 26 次迭代，第二层 18 次迭代，形成前后两层 parallax galaxy。

音频采样 `freqs[0..3]` 调制颜色通道和密度强度。星点不是粒子 buffer，而是对屏幕 seed 做 `nrand3`，再用 `pow(rnd.y,40.0)` 选出稀疏亮点。`v` 是边缘衰减，让画面中心更暗、更像向星云内部看。

## 重写简介

一个音乐响应的分形星云 shader。它用反复 `abs(p)/r^2` 的分形迭代生成两层可视差滚动的星云密度，再用随机哈希撒星点，音频频段参与颜色和亮度。适合学习简单分形星云、视差层叠和音频驱动宇宙背景。

## 可复用技巧

- 两个不同迭代数/尺度的 fractal field 可以快速形成深度层。
- 稀疏星点可由屏幕格点 hash 加高次幂筛选生成。
- 音频不必控制结构，调颜色和强度也能有响应感。
- `abs(p)/dot(p,p)` 是生成宇宙/星云纹理的高性价比公式。

## 局限

- 没有真实天体数据、星系旋臂动力学或体积遮挡。
- 颜色主题偏单一，当前截图主要是绿色星云。
- 结构可控性弱，适合作背景而非具体星系设计。
