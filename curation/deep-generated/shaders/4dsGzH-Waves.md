# Waves

```yaml
id: 4dsGzH
name: Waves
author: bonniem
source_url: https://www.shadertoy.com/view/4dsGzH
local_folder: assets/love-top-1000/000160-4dsGzH-Waves
render_sample: artifacts/render-samples/4dsGzH-Waves.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是粉紫色发光波带叠在红蓝网格背景上。波带从左下向右上穿过画面，中心非常亮，背景保留规则的竖向/横向色块。

## 代码理解

单 Image pass，是本批最短的 2D 效果之一。

背景先使用归一化 `uv`。`BLOCK_WIDTH=.01`，`mod(uv.x, 2*BLOCK_WIDTH)` 和 `mod(uv.y, 2*BLOCK_WIDTH)` 经过 `step` 形成棋盘/网格开关。`bg_color = mix(uv.x*COLOR1, uv.y*COLOR2, c1*c2)`，所以不同格区会在深蓝和暗红渐变之间切换。

波形阶段把 uv 映射到 `[-1,1]`，并略微上移。循环 10 次，每次用 `uv.y += 0.07*sin(uv.x+i/7.+iTime)` 叠加相位不同的正弦扰动。随后 `wave_width = abs(1.0/(150.0*uv.y))`，当扰动后的 `uv.y` 接近 0 时会产生很高亮度，形成一条发光曲线。

每次循环把 `vec3(wave_width*1.9, wave_width, wave_width*1.5)` 加到波形颜色里，最终与背景相加输出。整体就是用多个正弦偏移把一条 `1/y` 亮线拉宽成带状光波。

## 重写简介

一个极简发光波形 shader。它先生成红蓝网格背景，再反复用正弦扰动 y 坐标，并用 `1/abs(y)` 亮度函数叠加出粉紫色光带。

## 可复用技巧

- `1/abs(distanceToLine)` 是生成强发光线条的最短路径之一。
- 多次相位不同的正弦扰动能把单线变成有厚度的波带。
- 背景网格可用 `mod + step` 快速生成，不需要纹理。

## 局限

- 没有抗锯齿和 tonemapping，高亮区域可能随分辨率产生过曝或锯齿。
- 效果是纯 2D 数学图案，没有真实波动或透视。
