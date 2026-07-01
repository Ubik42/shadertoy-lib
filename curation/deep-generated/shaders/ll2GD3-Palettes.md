# Palettes

```yaml
id: ll2GD3
name: Palettes
author: iq
source_url: https://www.shadertoy.com/view/ll2GD3
local_folder: assets/love-top-1000/000584-ll2GD3-Palettes
render_sample: artifacts/render-samples/ll2GD3-Palettes.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是 7 条横向颜色带，每条带内沿 x 方向平滑循环渐变，带边有暗边和轻微纵向明暗。它是调色板公式演示，不是场景或纹理作品。

## 代码理解

单 Image pass，无输入，MIT 许可注释。核心只有一个 `pal(t,a,b,c,d)`：

`a + b*cos(6.28318*(c*t+d))`

其中 `a` 是中心色，`b` 是振幅，`c` 是频率，`d` 是相位。`mainImage` 根据 p.y 落在哪个七分之一高度，选择不同参数组；p.x 加上 `0.01*iTime` 产生横向动画。最后用 `fract(p.y*7.0)` 做每条带的暗边和中部鼓起感。

## 重写简介

一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。

## 可复用技巧

- 余弦 palette 比手工插值多段颜色更短、更连续。
- 相位 `d` 控制 RGB 之间错位，是产生丰富色相的关键。
- 频率 `c` 不必相同，可以让某些通道更快循环。
- 适合驱动分形、距离场、粒子和任何标量到颜色的映射。

## 局限

- 它是工具/公式展示，不提供几何或场景。
- 参数需要审美调试，不是自动配色算法。
- 只能表达周期性渐变，不能直接表示离散品牌色或语义颜色。
