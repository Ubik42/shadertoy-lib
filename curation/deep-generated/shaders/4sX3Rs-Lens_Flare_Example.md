# Lens Flare Example

```yaml
id: 4sX3Rs
name: Lens Flare Example
author: mu6k
source_url: https://www.shadertoy.com/view/4sX3Rs
local_folder: assets/love-top-1000/000255-4sX3Rs-Lens_Flare_Example
render_sample: artifacts/render-samples/4sX3Rs-Lens_Flare_Example.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个暗暖色背景上的镜头光斑演示：主光源在右上，周围有放射状 streak、淡淡的圆形 ghost、横向眩光和轻微彩色偏移。效果非常适合叠加到太阳、车灯、爆炸高光等强光源上。

## 代码理解

核心函数 `lensflare(uv, pos)` 以像素相对光源的位置为输入，先计算距离、角度和噪声，再生成多个沿光源轴线分布的 flare 分量。不同分量有不同半径、衰减、偏移和颜色通道权重，因此会出现大圆斑、小 ghost、星芒和横向拖尾。

`mainImage` 中光源位置可以由鼠标控制，也可以按时间自动移动。最终颜色经过暖色调乘法、噪声压暗和 `cc` 色彩校正，使 flare 不只是白色叠加，而有胶片感的亮部偏色。

## 重写简介

一个可复用的程序化镜头光斑 shader。它根据光源屏幕位置生成多层 ghost、星芒和径向眩光，并加入噪声与色彩校正，适合学习如何在纯 fragment shader 中合成电影式强光镜头缺陷。

## 可复用技巧

- 镜头 ghost 可以沿 `uv - lightPos` 的反方向多次取点并设置不同衰减。
- 角度函数、径向距离和噪声相乘，可以生成不规则星芒。
- 彩色通道用略不同的强度和位置叠加，可得到自然的色散感。
- 鼠标控制光源位置很适合做调参预览。

## 局限

- 作者注释给出 Unlicense/public domain 取向，但复用时仍建议保留来源说明。
- 这是屏幕空间后期效果，不包含真实镜头光学模拟。
- 需要和场景亮部配合使用，孤立观看时只是 flare 样例。
