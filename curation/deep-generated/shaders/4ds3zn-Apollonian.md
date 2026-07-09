# Apollonian

```yaml
id: 4ds3zn
name: Apollonian
author: iq
source_url: https://www.shadertoy.com/view/4ds3zn
local_folder: assets/love-top-1000/000263-4ds3zn-Apollonian
render_sample: artifacts/render-samples/4ds3zn-Apollonian.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是金色 Apollonian/Kleinian 分形空间，充满大小层层嵌套的圆孔和管状壳面。画面中央形成深洞，周围像蜂窝、珊瑚和建筑拱廊混合的连续结构，材质偏金属/陶瓷，细节非常密。

## 代码理解

核心是 `map(vec3 p, float s)`。它在 8 次循环中先把空间通过 `fract` 折叠回 `[-1,1]` 区间，再根据 `r2 = dot(p,p)` 做球反演缩放：`k = s/r2`，同时累积 `scale`。最终距离估计返回 `0.25*abs(p.y)/scale`，得到无限嵌套的 Apollonian 结构。

`orb` 是 orbit trap，循环中记录 `abs(p)` 和 `r2` 的最小值；渲染时用它控制金色/橙色材质变化和假遮蔽。`trace` 最多 512 步 raymarch，`calcNormal` 用四面体式有限差分估算法线，`render` 叠加方向光、背光、Fresnel 和指数雾化。

## 重写简介

一个经典 Apollonian/Kleinian 分形 raymarch shader。它通过重复空间折叠和球反演生成无限多孔结构，用 orbit trap 控制金色材质和遮蔽，再用高步数距离估计和简单光照渲染出金属蜂窝般的分形空间。

## 可复用技巧

- `fract` 空间折叠加 `p *= s/dot(p,p)` 是 Apollonian 类分形的核心套路。
- orbit trap 可同时服务颜色、假 AO 和局部细节强化。
- 对高频分形，法线精度应随命中距离缩放。
- 单色金属调色能突出复杂几何而不让画面过乱。

## 局限

- 源码明确禁止托管、再分发、商业/非商业项目使用以及未授权神经网络训练；这里只能作为本地理解资料。
- 分形结构不可局部编辑，参数变化会整体改变空间。
- 512 步 marching 成本较高，适合展示而非轻量实时场景。

## 二次复查记录

Apollonian 是“折叠 + 球反演”分形距离估计的核心样本，但属于严格受限源码条目。它的教学价值是理解 Apollonian/Kleinian 多孔结构从哪里来：不是用很多球或洞逐个建模，而是在重复折叠后的空间里不断做反演缩放。

`map` 的 8 次循环非常集中：`p = -1 + 2*fract(.5*p+.5)` 把空间折回 `[-1,1]`，`r2 = dot(p,p)` 计算离原点的平方距离，`k = s/r2` 做球反演式缩放，同时 `scale *= k` 记录总缩放。最终 `0.25*abs(p.y)/scale` 把当前折叠空间中的平面距离除以累计尺度，得到世界空间距离估计。

`orb` 是理解材质的关键。循环中持续记录 `abs(p)` 和 `r2` 的最小值，渲染时用 `orb` 控制金色材质变化和假 AO。分形表面几何非常密，如果没有 orbit trap，单色光照会难以读出孔洞层级；如果颜色太复杂，又会淹没结构。这里的金色/橙色是服务分形可读性的调色。

手册应把它和 Mandelbulb 区分：Mandelbulb 通过球坐标幂迭代和导数估计距离；Apollonian 通过空间折叠与反演缩放形成嵌套孔洞。两者都属于分形 DE，但迭代意义完全不同。

## 后续复查重点

- 教学书中标注 restricted，只做机制解释和原始链接引用。
- 可补“fold -> inversion -> scale compensation -> orbit trap”的结构图。
- 前端标签建议增加 restricted、apollonian-DE、sphere-inversion、orbit-trap.

## 质量审计记录

审计结论：这篇是受限许可的 Apollonian/Kleinian 分形 DE 核心案例。截图里的金色多孔空间来自折叠和球反演，而不是逐个布置球洞；源码明确禁止托管、分发、项目使用和神经网络训练，教学库只能做机制解释与链接引用。

学习重点是 `map` 的四步循环：`fract` 把空间折回 `[-1,1]`，`r2=dot(p,p)` 计算反演半径，`k=s/r2` 缩放坐标，`scale*=k` 做距离补偿；`orb` orbit trap 记录最小 `abs(p)` 与 `r2`，用于金色材质和假 AO。这和 Mandelbulb 的幂迭代/导数估计是不同分形家族。

质量边界：512 步 trace 成本高，参数变化会整体改变结构，无法局部编辑。教学手册要标 restricted，并把它放在 sphere inversion / orbit trap / fold compensation 小节。
