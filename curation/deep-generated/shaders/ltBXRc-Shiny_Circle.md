# Shiny Circle

```yaml
id: ltBXRc
name: Shiny Circle
author: phil
source_url: https://www.shadertoy.com/view/ltBXRc
local_folder: assets/love-top-1000/000193-ltBXRc-Shiny_Circle
render_sample: artifacts/render-samples/ltBXRc-Shiny_Circle.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的蓝紫色发光圆环。圆边不是硬边，而是由多层渐变、扰动和 glow 叠加出来的呼吸感边缘，局部有青色和紫色的色相偏移。

主体很适合归入 2D SDF/glow 小品：它不追求几何复杂度，而是把一个圆形轮廓做成有生命感的能量环。

## 代码理解

单 Image pass，没有外部资源。代码里 `paintCircle` 负责根据半径距离生成圆形边缘强度，`variation` 提供随时间变化的扰动，`rotate2d` 用来给采样坐标做旋转。`mainImage` 把归一化屏幕坐标送入这些函数，再把结果映射到蓝紫色 glow。

这里的关键不是 lighting，而是距离函数到颜色的映射：先得到“离圆边多近”的标量，再用非线性增强、渐变色和时间扰动把这个标量做亮。

## 重写简介

一个低复杂度的 2D 发光圆环。它以圆形距离场作为结构，用时间变化的旋转和扰动打破完美圆形，再通过蓝紫渐变和 glow 强化边缘，得到会呼吸的能量圈。

## 可复用技巧

- 用 `abs(length(uv)-r)` 表达圆环，比直接画圆更容易加 glow。
- 先做单通道强度，再统一调色，便于快速替换视觉风格。
- 小幅坐标旋转和时间扰动足以避免静态 UI 图标感。
- 适合作为 HUD、传送门、音频响应圆环等效果的最小模板。

## 局限

- 结构只有一个圆，耐看度主要依赖调色和动画。
- 没有抗锯齿策略时，高分辨率缩放外的边缘品质可能不稳定。
- 缺少外部输入，若要做交互需要把半径、扰动或色相绑定到鼠标/音频。
