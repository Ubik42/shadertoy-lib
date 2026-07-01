# Overly satisfying

```yaml
id: Mts3zM
name: Overly satisfying
author: nimitz
source_url: https://www.shadertoy.com/view/Mts3zM
local_folder: assets/love-top-1000/000208-Mts3zM-Overly_satisfying
render_sample: artifacts/render-samples/Mts3zM-Overly_satisfying.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上由多层同心短弧组成的发光圆形结构。橙、红、紫、蓝的弧线按半径错位，像机械表盘或音频环形 UI，中心有更小的浅色弧段。

## 代码理解

源码说明基础 gif 效果本身大约十行，额外部分主要展示作者称为 triangle noise 的纹理扰动。主函数把屏幕坐标转极坐标，`lp` 决定半径，`id=floor(lp*NUM+.5)/NUM` 量化到 20 个环。每个环按 `id*11` 旋转偏移，再用 `sin(plr.x*pi*NUM)` 画同心圆，用 `enp = angle + sin(time+id*5.5)*1.52 - 1.5` 切成随时间开合的短弧。

`triangleNoise` 用 `tri/fract` 构造廉价三角噪声，多层旋转叠加后调制弧线亮度。颜色来自 `sin(PALETTE+id*5+time)`，因此不同半径自然分出彩色相位。

## 重写简介

一个极坐标同心弧动画 shader。它把半径量化成环，用角度窗口切出随时间旋转开合的短弧，再用廉价 triangle noise 和正弦调色板增加发光纹理，形成黑底上很“顺滑”的圆环 UI 动画。

## 可复用技巧

- 用半径量化 `floor(length*p)` 可以快速生成同心环层。
- 每个环用不同旋转/相位，静态公式也能产生复杂机械感。
- `tri(fract())` 多层叠加是比完整噪声更便宜的亮度扰动。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 主要是 2D 动态图案，没有场景空间、材质或真实光照。
