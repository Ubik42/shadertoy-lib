# Planetary gears

```yaml
id: MsGczV
name: Planetary gears
author: AntoineC
source_url: https://www.shadertoy.com/view/MsGczV
local_folder: assets/love-top-1000/000150-MsGczV-Planetary_gears
thumbnail: assets/love-top-1000/000150-MsGczV-Planetary_gears/thumbnail.jpg
render_sample: artifacts/render-samples/MsGczV-Planetary_gears.png
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/MsGczV-Planetary_gears.md
```

## 视觉判断

本地截图显示为一个金色 2D 行星齿轮机构：外圈大齿轮包住 8 个内齿轮，齿轮之间用深浅金色和软阴影分层，背景纯黑。它不是太空/行星视觉，而是一个 polar distance field 风格的机械图案动画。

这个 shader 应归入 patterns-geometry、shader-fundamentals、visual-composition。它适合学习如何用极坐标函数和距离估计绘制规则机械轮廓，以及如何用 back-to-front 顺序叠加多个 2D 形状。

## 代码理解

单 Image pass，无外部输入。源码定义 `Gear` 结构，包含时间、齿轮半径、齿高、齿圆润度、齿数、内/外边界半径和颜色。

`GearFunction` 是核心形状函数：先把点转成极坐标 `r` 和 `a`，再用 `sin(g.t + g.teethCount*a)` 生成周期齿形，通过 logistic 形式压缩成较圆润的齿顶/齿根。`gearR` 和 `diskR` 的大小关系决定这是外齿轮还是内边界。`GearDe` 对 `GearFunction` 做数值梯度，使用 `f/|grad(f)|` 得到更稳定的边界距离估计。

`GearShadow` 用偏移后的半径距离生成软阴影，`DrawGear` 用 `smoothstep(eps,-eps, GearDe(...))` 把距离转成覆盖率，再把当前颜色和齿轮颜色混合。`mainImage` 先画 8 个围绕中心旋转的内齿轮，再画外圈齿轮，形成行星齿轮结构。

## 重写简介

Planetary gears 是一个 2D 程序齿轮动画。它用极坐标 sine 周期函数生成齿形，用数值梯度把隐式函数转成边界距离，再用 smoothstep 抗锯齿绘制多个旋转齿轮。它适合作为机械图案、SVG-like shader shape 和 polar SDF 的参考。

## 可复用技巧

- 规则齿形可以用 `sin(teethCount*angle + time)` 在极坐标里生成。
- logistic 压缩能把正弦齿形变成更接近机械齿轮的平顶/圆角轮廓。
- 对任意隐式函数做数值梯度，可用 `f/|grad(f)|` 得到可抗锯齿的距离估计。
- 2D shape shader 可以先画内层对象，再画外层对象，用顺序解决遮挡。
- 用 `eps = 2.0/iResolution.y` 把边缘宽度绑定到像素尺寸，能保持分辨率稳定。

## 局限

- 齿轮啮合是视觉近似，不是严格机械约束或物理模拟。
- 使用数值梯度会增加函数调用次数，复杂图案中要留意性能。
- 没有明确源码许可证标记，作为改写参考时应保留来源链接并避免直接复制完整函数。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/MsGczV-Planetary_gears.png`
- 本地源码：`assets/love-top-1000/000150-MsGczV-Planetary_gears/image.glsl`
- Pass：single image pass，无外部输入。

## 二次复查记录

这篇应放在“2D 隐式形状/极坐标机械图案”的教学路径。它不是物理齿轮模拟，而是用极坐标角度 `a` 和半径 `r` 构造齿形边界。`GearFunction` 里 `sin(teethCount*a + t)` 生成齿周期，再用 logistic 压缩把正弦波变成更硬的齿顶/齿根；这比直接画三角齿更平滑，也更适合抗锯齿。

教学重点是从隐式函数到可绘制距离的转换。`GearFunction` 本身不是严格 SDF，只是一个边界函数；`GearDe` 通过数值梯度近似 `f/|grad(f)|`，把它转成可用于 `smoothstep` 的边界距离。这个技巧很通用：当你能写出“内外判定函数”但没有解析 SDF 时，可以用局部梯度得到屏幕空间稳定边缘。

它还适合讲 2D 遮挡顺序。多个内齿轮先画，再画外圈，阴影和颜色通过 back-to-front 的顺序叠加完成，而不是建立真实层级深度。对 UI、机械图标、程序 SVG 风格图形来说，这种组织方式比 3D 建模更直接。

## 后续复查重点

- 补一节“隐式函数、距离估计、抗锯齿覆盖率”的小教程。
- 对比 polar gear、regular polygon、flower/rose curve 的共同写法。
- 标注它是视觉啮合，不是严格机械运动约束。

## 质量审计记录

审计结论：这是 2D 极坐标隐式齿轮与距离估计案例，源码没有明确统一许可证。它应放在 shaping/2D implicit shape 章节，用来讲从内外函数到抗锯齿覆盖率的转换。

教学拆解应先讲 `GearFunction`：极坐标角度乘齿数得到周期齿形，logistic 压缩让正弦齿更像机械齿顶/齿根。再讲 `GearDe` 通过数值梯度近似 `f/|grad(f)|`，把非严格 SDF 转成可给 `smoothstep` 使用的边界距离。

质量边界：齿轮啮合是视觉动画，不是机械约束；数值梯度增加采样成本。手册中应把它作为“隐式函数 -> 距离估计 -> 像素稳定边缘”的教程。
