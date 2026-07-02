# A Spiral of Circles

```yaml
id: Md2yWR
name: A Spiral of Circles
author: knarkowicz
source_url: https://www.shadertoy.com/view/Md2yWR
local_folder: assets/love-top-1000/000155-Md2yWR-A_Spiral_of_Circles
render_sample: artifacts/render-samples/Md2yWR-A_Spiral_of_Circles.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深绿黑背景上由白色圆点组成的螺旋环。圆点沿圆形路径排列，部分点有橙/蓝色轻微色差，整体像 Dave Whyte 风格的极简 GIF。

## 代码理解

单 Image pass，代码短而直接。主函数把屏幕坐标放大到约 1000 像素尺度，然后遍历 `iCircle=1..63`。每个圆的归一化序号 `circleN` 与时间相加后取 `t=fract(circleN+iTime*.2)`，控制圆点在生命周期内从外到内或从内到外变化。

圆心位置由两个参数决定：`offset=-180-330*t` 给出沿局部 x 方向的距离，`angle=fract(iCircle/16 + iTime*.01 + circleN/8)` 给出旋转角。把当前像素 `p` 旋转到该圆的局部坐标后平移 `-offset`，再计算 `length(p2)-radius`。`radius` 使用 `mix(50,0, 1 - saturate(1.2*(1-abs(2*t-1))))`，让圆在生命周期中间变大、两端缩小。

循环中保留所有圆的最小 SDF，同时记录命中最近圆的 `dirX=p2.x/radius`。颜色方面，背景是深色 `colorA`，圆是白色 `colorB`；边缘附近根据 `dirX` 混入橙色或蓝色，形成类似横向 chromatic aberration 的色边。

## 重写简介

一个极简螺旋圆点动画 shader。它遍历 63 个圆，根据序号和时间计算旋转角、径向偏移和半径，用最小圆 SDF 画出螺旋点阵，并按局部 x 方向给圆边加橙蓝色差。

## 可复用技巧

- 多圆点图案可用单循环取 min SDF，不需要数组或纹理。
- `fract(indexOffset + time)` 很适合做每个元素错相生命周期。
- 记录最近 primitive 的局部坐标，可用于边缘色差或方向性着色。
- 极简 GIF 复刻通常重在时间函数和排序，不需要复杂渲染。

## 局限

- 圆数量固定，分辨率和缩放参数硬编码。
- 只是 2D SDF 动画，没有物理粒子或轨迹缓存。
- 参考 GIF 风格明显，复用时应视为学习时间/构图技巧。
