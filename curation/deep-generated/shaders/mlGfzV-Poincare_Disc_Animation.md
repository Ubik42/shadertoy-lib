# Poincare Disc Animation

```yaml
id: mlGfzV
name: Poincare Disc Animation
author: Shane
source_url: https://www.shadertoy.com/view/mlGfzV
local_folder: assets/love-top-1000/000152-mlGfzV-Poincare_Disc_Animation
render_sample: artifacts/render-samples/mlGfzV-Poincare_Disc_Animation.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个圆盘内的双曲万花筒图案。中央和边缘都有密集三角/弧线分割，彩色多边形向圆盘边缘无限缩小，圆外还有装饰性延展。

## 代码理解

单 Image pass。开头通过 `POLY` 选择 3-8 三角或 4-6 四边形平铺，本样本使用 `POLY 0`，即 `N=3`、`Q=8`。`initDomain` 根据多边形边数和每顶点相邻数计算相邻圆心距离、相邻圆半径和当前 polygon 半径。

核心是 `transform(p, domInfo)`。它在最多 24 次循环中做极角重复，找到当前边对应的反演圆；如果点落在反演圆内，就执行 `p = pc*rSq/lSq + vert` 的圆反演/Mobius 反射，并增加 `count`。反射结束后，函数返回当前局部 polygon 坐标和 CSG polygon 距离 `gPoly`。

主函数先做鼠标反演和整体旋转，把圆外点用 `p /= dot(p,p)` 折回圆盘。颜色按反射次数 `count` 调 IQ palette。随后在局部 polygon 中绘制顶点、边弧和沿边移动的矩形。弧线来自相邻圆心的距离场，运动物体沿弧的极角重复移动，并根据反射奇偶 `flip` 反向。

## 重写简介

一个基于圆反演的 Poincare disc 平铺动画。它把点反复反射回中心 polygon，利用反射次数着色，再在局部 polygon 的边弧上绘制随时间运动的矩形图案。

## 可复用技巧

- 双曲平铺可以用“极角重复 + 圆反演”把任意点映射回基域。
- 反射次数 `count` 是天然的颜色/动画随机种子。
- 圆外区域可以通过反演折回圆盘，形成连续的外部装饰。
- 在基域绘制点、线、弧后再经反演映射，会自然复制到整个 Poincare disc。

## 局限

- 作者注释说明当前实现只可靠支持 3-8 与 4-6 两种组合。
- 弧线和移动矩形有若干 magic numbers，几何推导不完整。
- 抗锯齿主要靠经验 smoothing，不是严格解析覆盖率。
