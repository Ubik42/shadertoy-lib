# Heart - 2D

```yaml
id: XsfGRn
name: Heart - 2D
author: iq
source_url: https://www.shadertoy.com/view/XsfGRn
local_folder: assets/love-top-1000/000184-XsfGRn-Heart_-_2D
render_sample: artifacts/render-samples/XsfGRn-Heart_-_2D.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个居中的红色心形，背景为暖米色到棕色的柔和渐变，心形内部有随半径变化的明暗和高光。它是典型的 2D 程序形状教学样本，重点在简洁公式和动画缩放。

## 代码理解

单 Image pass。背景 `bcol` 根据 y 坐标和离中心距离做暖色衰减。动画段用 `mod(iTime, 1.5)` 得到周期，再通过指数衰减的正弦项模拟心跳式缩放，且 x/y 方向缩放相反，让形状有弹性。

形状本身不是贴图，而是极坐标公式：先计算 `a = atan(p.x, p.y) / pi`、`r = length(p)` 和 `h = abs(a)`，再用有理多项式 `d = (13h - 22h^2 + 10h^3)/(6 - 5h)` 得到给定角度下的心形半径。`smoothstep(d-r)` 做边缘混合，内部颜色按 x、r 和靠近边缘程度调整。

## 重写简介

一个极简 2D 心形公式 shader。它用极坐标半径函数定义心形轮廓，用 smoothstep 抗锯齿混合背景和心形颜色，再叠加周期性非均匀缩放表现心跳。

## 可复用技巧

- 规则 2D 图形可用“角度到半径”的极坐标函数表达，代码量比 SDF 组合更少。
- 心跳动画不只是 uniform scale，x/y 反向缩放更有弹性。
- 背景和主体都用同一坐标系做轻微 shading，能让纯 2D 形状更有体积感。
- 公式类 shader 的文档应记录轮廓函数，而不是只描述最终形状。

## 局限

- 原作声明有严格使用限制，只适合做本地学习和链接引用。
- 它是平面图形公式，不包含通用 SDF boolean 或复杂 UI icon 系统。
- 自动截图只能捕捉心跳周期中的一个相位。
