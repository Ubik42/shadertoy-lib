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

## 二次复查记录

这篇适合放在“非欧几何/反演平铺”的专题里。它不是简单 kaleidoscope，也不是普通极坐标重复，而是用 Poincare disc 中的圆反演把任意点反复映射回中心基域。核心学习对象是 `transform(p, domInfo)`：它通过极角重复找到当前边对应的反演圆，如果点落在圆内，就做一次 Mobius/圆反演式反射，并累计 `count`。

教学上要把它分成两个阶段。第一阶段是几何归一化：`initDomain()` 根据多边形边数和每顶点相邻数求出基域半径、相邻圆半径和圆心距离；`transform()` 把整个圆盘里的点折回中心 polygon。第二阶段才是绘图：在基域里画 polygon 边、顶点、弧线和沿弧运动的小矩形，再让反演自动复制到整张双曲平铺中。

独特亮点是 `count` 的复用。反演次数既代表双曲层级，也能驱动调色、flip 方向和动画相位。这样画面越靠边细节越密，颜色也自然分层。它适合和普通万花筒 shader 对比，说明“重复”可以来自欧式镜像、极坐标折叠，也可以来自双曲反演群。

## 后续复查重点

- 补一张 Poincare disc 基域、反演圆、反射次数的示意图。
- 标注 `POLY` 参数当前可靠范围，避免把它误写成通用双曲平铺引擎。
- 和 kaleidoscope、folding space、circle inversion shader 组成几何变换专题。

## 质量审计记录

审计结论：这是 Poincare disc 双曲反演平铺案例，源码没有明确统一许可证。它应作为非欧几何专题样本，区别于普通极坐标重复和欧式万花筒折叠。

教学拆解应先讲 `initDomain` 如何由多边形参数得到基域与反演圆，再讲 `transform` 如何反复做极角重复和圆反演，把任意点折回中心 polygon。随后只需要在基域绘制边、顶点、弧线和移动矩形，反演次数 `count` 就能同时驱动层级颜色、flip 和动画相位。

质量边界：当前实现只可靠覆盖特定 `{N,Q}` 组合，弧线/抗锯齿参数带经验性。手册中应补几何示意图，并把它放进“重复来自反演群”的学习路径。
