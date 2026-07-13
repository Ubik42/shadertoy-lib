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

## 简介

一个 Coxeter triangle group tiling shader。它根据 `p/q/r` 判断球面、欧氏或双曲空间，构造反射平面并反复折叠点到基本三角域，再用到三条边的距离绘制抗锯齿 tiling 线。

## 视觉理解

截图是白底黑线的圆盘 tiling。圆盘内部由三角群反射生成大量曲线边，外圈越靠近边界越密集，当前参数呈现双曲 Poincare disk 风格。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，源码注释说明它是 triangle group tilings generator，基于 Coxeter group `p-q-r` 和 stereographic projection。当前参数 `p=3, q=3, r=4`，通过 `1/p+1/q+1/r` 判断嵌入空间类型：大于 1 是球面，等于 1 是欧氏平面，小于 1 是双曲平面。这个配置落在双曲情形。

`init()` 根据 `p/q/r` 计算三个反射平面的法线：`na` 隐含为 `(1,0,0)`，`nb`、`nc` 由角度 `pi/p`、`pi/q`、`pi/r` 推出。随后求三角形顶点 `pA/pB/pC`，并用动画权重 `U/V/W` 组合出当前 vertex `p`。`animUVW` 让这些权重随时间变化，因此 tiling 的内部基点会缓慢漂移。

`fold(pos)` 是反射群核心。它迭代 20 次，先对 x 取绝对值，再分别对 `nb`、`nc` 半空间做反射，把任意点折回基本三角域。这个折叠过程相当于重复应用 Coxeter 反射。

`color(pos)` 先把 2D uv 通过 stereographic/Poincare 公式映射到三维模型坐标 `z3`。双曲情形下，圆盘外直接返回白色。圆盘内先调用 `fold` 折回基本域，再用 `dist2Segments` 计算到三条反射边的距离，并通过 `smoothstep` 做抗锯齿黑线。边界处还额外用 `(1-r)` 平滑去掉圆盘边缘锯齿。

### 教学拆解建议

- 标签建议：Coxeter group、triangle tiling、hyperbolic geometry、Poincare disk、reflection folding、free license。
- 手册中建议画出 `p/q/r -> reflection planes -> fold -> edge distance`。
- 可与 Escher/Droste 放在相邻高级章节：两者都用非普通平面几何，但技术路径不同。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、坐标系统、时间驱动与调色。难度 4，定位：进阶样本。

学习说明：

一个 Coxeter triangle group tiling shader。它根据 `p/q/r` 判断球面、欧氏或双曲空间，构造反射平面并反复折叠点到基本三角域，再用到三条边的距离绘制抗锯齿 tiling 线。

学习要点：
- 这篇要按 Coxeter triangle group 学习，不是普通 `mod` 平铺或装饰纹样。
- `p/q/r` 决定三角群角度，`1/p+1/q+1/r` 判断球面、欧氏或双曲空间类型。
- `init()` 根据参数计算反射平面法线和基本三角形顶点，空间类型一变，后续度量和投影都随之变化。
- `fold(pos)` 反复对 x 和 `nb/nc` 半空间做反射，把任意点折回基本三角域。
- 图案生成方式是“折回基本域后画边界”，而不是显式生成所有 tile。
- `color(pos)` 在 Poincare/stereographic 映射后的点上计算到三条边的距离，再用 smoothstep 画抗锯齿线。
- `animUVW` 移动基本域内的 barycentric 基点，让严格数学图案也能连续动画化。

练习方向：
- 先固定 `p=3,q=3,r=4`，画出基本三角形、三条反射边、Poincare 圆盘边界和圆盘外背景；把 `1/p+1/q+1/r` 的空间类型判断写在调试 HUD 或注释里，明确当前为什么落在双曲 tiling。
- 实现最小 `fold`：先只做 x 轴镜像，再逐步加入 `nb`、`nc` 半空间反射，用颜色显示一个点经过多少次反射才回到基本域；这能帮助理解图案不是显式枚举 tile，而是对采样点反复折叠。
- 只在基本域里画三条边的距离场，再接上折叠映射，让整张图都复用同一套边界距离；同时调试 `smoothstep` 线宽和圆盘边缘抗锯齿，观察双曲圆盘外圈为什么线会越来越密。关键是“采样点折回基本域”，不是把无数 tile 显式画出来。
- 把边距离、顶点距离和 tile 内部坐标分成三个调试通道，确认线条、角点和填充色分别来自哪里。很多 tiling shader 难读，是因为折叠、距离场和调色都压在一个表达式里；拆开后学习成本会低很多。
- 改动 `p/q/r`，分别选一组球面、一组欧氏、一组双曲参数，记录空间类型、图案密度、投影方式、线宽和边界处理需求如何变化。这一步要把非欧 tiling 和普通 `mod` 平铺明确区分开：前者是度量空间/反射群，后者只是欧氏坐标重复。
- 做一张参数速查表：`p/q/r`、空间类型、基本域角度、折叠迭代次数、边缘密度、动画稳定性。之后学习同类 shader 时，可以先用这张表判断它是在做壁纸群、万花筒、Poincare 圆盘还是一般网格图案。
- 加入 `animUVW` 或等价 barycentric 基点动画，让基本域内部点缓慢移动，观察动画不是 tile 的屏幕平移，而是反射群/度量空间中的结构变化。调试时暂停时间，看单个采样点在基本域内的落点如何变化。
- 最后记录该 shader 的 free license 状态和适合复用的范围。它适合作为非欧几何、反射折叠、Poincare 圆盘和数学图案的学习样例；不要把它只归到普通 kaleidoscope 或 2D pattern。
- 增加 Coxeter parameter inspector。显示 `p/q/r`、基本三角形角度、`1/p+1/q+1/r`、球面/欧氏/双曲分类和当前投影模型。
- 做 reflection-folding stepper。逐步展示 x 轴镜像、`nb` 半空间反射、`nc` 半空间反射、迭代次数、基本域落点和 tile 层级。
- 建 Poincare disk 边界面板。显示屏幕 uv 到模型坐标映射、圆盘内外、三条边距离、线宽 AA、外圈密度和边界平滑。
- 做参数族对照。选球面、欧氏、双曲三组 `p/q/r`，比较图案密度、投影、线宽、折叠次数和动画稳定性。
- 前端展示建议：提供 p-q-r space-type calculator、reflection-folding visualizer、basic-domain edge-distance viewer、Poincare disk AA controls、parameter family gallery、free-license badge 和“Coxeter 非欧 tiling 非普通 mod 平铺”提示。

## 其他信息

### 可复用技巧

- 三角群 tiling 可以用“反射折叠到基本域 + 画基本域边界”实现。
- 同一套代码可根据 `1/p+1/q+1/r` 切换球面、欧氏和双曲度量。
- Poincare disk 外圈锯齿需要单独按半径做平滑。
- 顶点 barycentric 权重动画能让数学图案有连续变化。

### 局限

- 当前输出是黑白线稿，材质和填色需要另加规则。
- 参数变化会改变空间类型，部分组合需要重新调线宽和抗锯齿。
- 代码依赖非欧度量推导，阅读门槛高于普通 2D tiling。

### 二次复查记录

这条应放进“非欧 tiling：Coxeter 三角群、反射折叠与 Poincare disk”章节。`init` 根据 `p/q/r` 计算反射平面法线 `nb/nc` 和基本三角形顶点，并通过 `1/p+1/q+1/r` 判断球面、欧氏或双曲空间。当前参数落在双曲 Poincare disk 风格。

`fold(pos)` 是算法核心：反复对 x 取绝对值，再对 `nb`、`nc` 半空间做反射，把任意点折回基本三角域。`color(pos)` 将屏幕 uv 映射到对应几何模型坐标，圆盘外直接返回背景，圆盘内先 `fold`，再用 `dist2Segments` 到三条基本域边的距离绘制抗锯齿线。

教学上它说明“tiling 不一定靠显式画所有 tile，而是把点折回基本域再画边界”。`animUVW` 用 barycentric 权重移动三角形内部基点，让数学图案有连续动画。手册中应把它和普通 Euclidean repeat/mod tiling 区分，突出空间类型和度量变化。

### 质量审计记录

审计结论：这是 free license 标注的 Coxeter triangle group tiling 教程案例。它适合放在非欧几何/反射折叠章节，解释球面、欧氏、双曲 tiling 如何由同一组 `p/q/r` 参数驱动。

教学拆解应按 `p/q/r -> space type -> reflection planes -> fold -> edge distance` 讲：`init` 计算反射平面和基本三角域，`fold` 反复把点折回基本域，`color` 再在 Poincare/stereographic 映射后的点上画基本域边界。`animUVW` 提供连续变化的基点动画。

质量边界：输出是黑白线稿，非欧度量推导门槛高；参数变化会影响线宽和 AA。手册中应把它与普通 repeat/mod tiling 区分开。
