# Ether

```yaml
id: MsjSW3
name: Ether
author: nimitz
source_url: https://www.shadertoy.com/view/MsjSW3
local_folder: assets/love-top-1000/000481-MsjSW3-Ether
render_sample: artifacts/render-samples/MsjSW3-Ether.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的蓝紫色发光体，像一个被烟雾包裹的软质三叶结构。它没有明确表面，更多是透明体积和距离场边缘的亮度叠加。局部亮线来自距离场差分造成的伪法线/梯度光。

这个 shader 的特色不是复杂，而是“短”：画面看起来像体积 raymarch，但源码只有几十行。

## 代码理解

单 Image pass，27 行。`map(vec3 p)` 先对空间做两个平面旋转，再把点位、时间和嵌套 `sin` 组合成一个距离近似。它不是严格 SDF，更像可被步进采样的密度函数。

`mainImage` 只走 6 次循环。每一步沿视线推进 `d`，调用 `map` 得到 `rz`，再用 `rz - map(p + .1)` 估算局部变化，把变化值转成青紫色光。颜色用 `cl = cl*l + smoothstep(...)` 累积，所以越靠近隐式体边缘越亮。

## 重写简介

一个极简体积距离场练习。它用旋转的三维正弦场生成软质隐式形体，再用少量 raymarch 步数沿视线累积梯度亮度，做出像以太、等离子或透明能量块一样的蓝紫发光效果。

## 可复用技巧

- 非严格 SDF 也可以用于短步数体积视觉，只要把距离/密度解释为亮度。
- 用 `map(p) - map(p + offset)` 可以快速得到边缘高光。
- 极少循环配合高对比调色，适合实时背景或小型特效。

## 局限

- 几何不可控，形状主要由公式偶然生成。
- 步数很少，局部细节会闪烁或过糊。
- 源码许可证为 CC BY-NC-SA，本地理解没有问题，后续公开复用要单独过滤。

