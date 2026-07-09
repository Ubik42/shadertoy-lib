# Tilings

```yaml
id: 4sf3zX
name: Tilings
author: knighty
source_url: https://www.shadertoy.com/view/4sf3zX
local_folder: assets/love-top-1000/000157-4sf3zX-Tilings
render_sample: artifacts/render-samples/4sf3zX-Tilings.png
deep_status: reviewed_visual_and_code_free
```

## 视觉判断

截图是白底黑线的圆盘 tiling。圆盘内部由三角群反射生成大量曲线边，外圈越靠近边界越密集，当前参数呈现双曲 Poincare disk 风格。

## 代码理解

单 Image pass，源码注释说明它是 triangle group tilings generator，基于 Coxeter group `p-q-r` 和 stereographic projection。当前参数 `p=3, q=3, r=4`，通过 `1/p+1/q+1/r` 判断嵌入空间类型：大于 1 是球面，等于 1 是欧氏平面，小于 1 是双曲平面。这个配置落在双曲情形。

`init()` 根据 `p/q/r` 计算三个反射平面的法线：`na` 隐含为 `(1,0,0)`，`nb`、`nc` 由角度 `pi/p`、`pi/q`、`pi/r` 推出。随后求三角形顶点 `pA/pB/pC`，并用动画权重 `U/V/W` 组合出当前 vertex `p`。`animUVW` 让这些权重随时间变化，因此 tiling 的内部基点会缓慢漂移。

`fold(pos)` 是反射群核心。它迭代 20 次，先对 x 取绝对值，再分别对 `nb`、`nc` 半空间做反射，把任意点折回基本三角域。这个折叠过程相当于重复应用 Coxeter 反射。

`color(pos)` 先把 2D uv 通过 stereographic/Poincare 公式映射到三维模型坐标 `z3`。双曲情形下，圆盘外直接返回白色。圆盘内先调用 `fold` 折回基本域，再用 `dist2Segments` 计算到三条反射边的距离，并通过 `smoothstep` 做抗锯齿黑线。边界处还额外用 `(1-r)` 平滑去掉圆盘边缘锯齿。

## 重写简介

一个 Coxeter triangle group tiling shader。它根据 `p/q/r` 判断球面、欧氏或双曲空间，构造反射平面并反复折叠点到基本三角域，再用到三条边的距离绘制抗锯齿 tiling 线。

## 可复用技巧

- 三角群 tiling 可以用“反射折叠到基本域 + 画基本域边界”实现。
- 同一套代码可根据 `1/p+1/q+1/r` 切换球面、欧氏和双曲度量。
- Poincare disk 外圈锯齿需要单独按半径做平滑。
- 顶点 barycentric 权重动画能让数学图案有连续变化。

## 局限

- 当前输出是黑白线稿，材质和填色需要另加规则。
- 参数变化会改变空间类型，部分组合需要重新调线宽和抗锯齿。
- 代码依赖非欧度量推导，阅读门槛高于普通 2D tiling。

## 二次复查记录

这条应放进“非欧 tiling：Coxeter 三角群、反射折叠与 Poincare disk”章节。`init` 根据 `p/q/r` 计算反射平面法线 `nb/nc` 和基本三角形顶点，并通过 `1/p+1/q+1/r` 判断球面、欧氏或双曲空间。当前参数落在双曲 Poincare disk 风格。

`fold(pos)` 是算法核心：反复对 x 取绝对值，再对 `nb`、`nc` 半空间做反射，把任意点折回基本三角域。`color(pos)` 将屏幕 uv 映射到对应几何模型坐标，圆盘外直接返回背景，圆盘内先 `fold`，再用 `dist2Segments` 到三条基本域边的距离绘制抗锯齿线。

教学上它说明“tiling 不一定靠显式画所有 tile，而是把点折回基本域再画边界”。`animUVW` 用 barycentric 权重移动三角形内部基点，让数学图案有连续动画。手册中应把它和普通 Euclidean repeat/mod tiling 区分，突出空间类型和度量变化。

## 后续复查重点

- 标签建议：Coxeter group、triangle tiling、hyperbolic geometry、Poincare disk、reflection folding、free license。
- 手册中建议画出 `p/q/r -> reflection planes -> fold -> edge distance`。
- 可与 Escher/Droste 放在相邻高级章节：两者都用非普通平面几何，但技术路径不同。

## 质量审计记录

审计结论：这是 free license 标注的 Coxeter triangle group tiling 教程案例。它适合放在非欧几何/反射折叠章节，解释球面、欧氏、双曲 tiling 如何由同一组 `p/q/r` 参数驱动。

教学拆解应按 `p/q/r -> space type -> reflection planes -> fold -> edge distance` 讲：`init` 计算反射平面和基本三角域，`fold` 反复把点折回基本域，`color` 再在 Poincare/stereographic 映射后的点上画基本域边界。`animUVW` 提供连续变化的基点动画。

质量边界：输出是黑白线稿，非欧度量推导门槛高；参数变化会影响线宽和 AA。手册中应把它与普通 repeat/mod tiling 区分开。
