# Flame

```yaml
id: MdX3zr
name: Flame
author: XT95
source_url: https://www.shadertoy.com/view/MdX3zr
local_folder: assets/love-top-1000/000868-MdX3zr-Flame
render_sample: artifacts/render-samples/MdX3zr-Flame.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

黑色背景中间是一团竖直火焰体。底部是青蓝色冷焰，上方逐渐变成灰黑烟和橙黄色高温亮斑。火焰轮廓不是尖锐贴图，而是半透明体积中被噪声扰动的火舌。

## 代码理解

单 Image pass，无外部输入。代码很短：`noise` 生成三维扰动，`flame` 定义一个随高度变化的距离/密度场，`scene` 把火焰场和包围体结合，`raymarch` 沿视线采样并累积颜色。

它用距离场形式控制火焰大形，再用噪声随时间向上滚动，形成火焰运动。

## 重写简介

一个简洁的距离场火焰 shader。它用球/柱状包围体定义火焰范围，用随时间上升的三维噪声扰动距离场，再在 raymarch 中按命中/密度累积蓝色底焰、暗烟和橙色高光。适合学习低代码体积火焰的基础结构。

## 可复用技巧

- 火焰可以先用一个简单 SDF 限定轮廓，再用噪声破坏边缘。
- 颜色沿高度和密度变化，底部冷色、上部暖色会增加可信度。
- 黑底能隐藏低成本体积采样的缺陷。

## 局限

- 没有真实流体、燃料或烟雾模拟。
- 单个火焰柱效果好，扩展到场景照明需要额外光照模型。

