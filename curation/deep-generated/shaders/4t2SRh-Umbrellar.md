# Umbrellar

```yaml
id: 4t2SRh
name: Umbrellar
author: candycat
source_url: https://www.shadertoy.com/view/4t2SRh
local_folder: assets/love-top-1000/000161-4t2SRh-Umbrellar
render_sample: artifacts/render-samples/4t2SRh-Umbrellar.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一把扁平插画风的雨伞。背景是浅暖色，伞面为青绿色，带黄色波纹条纹，下面有细长伞柄和弯钩。

## 代码理解

单 Image pass，完全是 2D SDF 插画。基础函数包括圆、椭圆、线段距离，以及 union/difference/intersection 三种布尔操作。`render(d,color,stroke)` 用 `fwidth(d)` 做抗锯齿，并可绘制深色描边。

伞面由两个椭圆相交得到：一个控制上部弧形，一个控制下边界，结果形成半圆伞盖。`layer1` 使用青绿色，并带描边。

条纹层在循环中绘制 10 条黄色带。代码先构造 `sinuv`，让 y 坐标随 x 的高频正弦轻微波动。每条带用两个椭圆做 difference 得到环形条，再与伞面 `b` 相交。`t=mod(iTime+0.3*i,3.0)*0.2` 让条纹随时间移动，形成伞面波纹动画。

伞柄由圆环差集、竖直线段和小圆端点 union 组成。最后背景用位置和 vignette 生成暖色渐变，按 layer alpha 依次混合手柄、伞面和条纹，并做 gamma 校正。

## 重写简介

一个 2D SDF 雨伞插画。它用椭圆相交做伞盖、椭圆差集做动态波纹条、线段和圆环做伞柄，最后用 fwidth 保持干净抗锯齿。

## 可复用技巧

- 复杂扁平插画可以拆成 SDF 图层，再按 alpha 从后往前混合。
- 对坐标做轻微正弦扰动，可以让规则条纹变得柔和、手绘。
- `fwidth` 描边函数能让 2D SDF 在不同分辨率下保持边缘稳定。

## 局限

- 只是正交 2D 插画，没有真实伞面厚度、阴影或材质。
- 条纹动画是装饰性位移，不模拟布料或雨水。
