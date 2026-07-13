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

## 简介

一个经典 Apollonian/Kleinian 分形 raymarch shader。它通过重复空间折叠和球反演生成无限多孔结构，用 orbit trap 控制金色材质和遮蔽，再用高步数距离估计和简单光照渲染出金属蜂窝般的分形空间。

## 视觉理解

截图是金色 Apollonian/Kleinian 分形空间，充满大小层层嵌套的圆孔和管状壳面。画面中央形成深洞，周围像蜂窝、珊瑚和建筑拱廊混合的连续结构，材质偏金属/陶瓷，细节非常密。

## 代码理解与教学拆解

### 当前代码阅读

核心是 `map(vec3 p, float s)`。它在 8 次循环中先把空间通过 `fract` 折叠回 `[-1,1]` 区间，再根据 `r2 = dot(p,p)` 做球反演缩放：`k = s/r2`，同时累积 `scale`。最终距离估计返回 `0.25*abs(p.y)/scale`，得到无限嵌套的 Apollonian 结构。

`orb` 是 orbit trap，循环中记录 `abs(p)` 和 `r2` 的最小值；渲染时用它控制金色/橙色材质变化和假遮蔽。`trace` 最多 512 步 raymarch，`calcNormal` 用四面体式有限差分估算法线，`render` 叠加方向光、背光、Fresnel 和指数雾化。

### 教学拆解建议

- 教学书中标注 restricted，只做机制解释和原始链接引用。
- 可补“fold -> inversion -> scale compensation -> orbit trap”的结构图。
- 前端标签建议增加 restricted、apollonian-DE、sphere-inversion、orbit-trap.

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个经典 Apollonian/Kleinian 分形 raymarch shader。它通过重复空间折叠和球反演生成无限多孔结构，用 orbit trap 控制金色材质和遮蔽，再用高步数距离估计和简单光照渲染出金属蜂窝般的分形空间。

学习要点：
- 这篇是 Apollonian/Kleinian 分形 DE 核心样本，结构来自折叠和球反演，不是逐个建模球洞。
- `p = -1 + 2*fract(.5*p+.5)` 把世界折回单位重复域，负责无限重复的基础空间。
- `k = s/dot(p,p)` 做球反演式缩放，`scale *= k` 是距离补偿；没有累计尺度，最终距离会失真。
- `0.25*abs(p.y)/scale` 把折叠空间中的平面距离除以累计缩放，得到可 raymarch 的世界距离估计。
- `orb` orbit trap 记录迭代过程中的最小 `abs(p)` 和 `r2`，同时服务金色材质、假 AO 和孔洞层级强调。
- 单色金属/陶瓷调色是为了突出复杂几何；颜色太丰富会削弱 Apollonian 孔洞结构的可读性。
- 源码许可严格受限，应在手册中标为机制学习案例，不进入可复用代码库或训练材料。

练习方向：
- 从二维截面开始画 `fract` 折叠网格，再加入球反演 `p *= s/dot(p,p)`；用网格线和半径色带观察空间如何被反复折回并向中心压缩。
- 写一个最小 `map`：循环 fold、计算 `r2`、更新 `k/scale`，只输出距离灰度和 step count，不做金属材质；先验证距离估计能稳定 raymarch。
- 把 `scale` 补偿关闭一次，比较 raymarch 步进错误、孔洞变形和表面穿透，理解 DE 中累计尺度为什么必须参与最终距离。
- 单独输出 `orb` 的不同分量作为颜色、AO 和层级线，观察 orbit trap 为什么能揭示分形孔洞层次，并记录颜色太丰富时如何削弱结构可读性。
- 和 Mandelbulb DE 做表格对照：本例是 fold/inversion/scale compensation，Mandelbulb 是幂迭代/导数估计；两者都叫分形 DE，但数学构造和调参手感不同。
- 做步数和质量档位。比较 64、128、256、512 步 trace 下的孔洞稳定性、阴影漏光和性能，说明经典分形 DE 往往靠高步数换稳定。不要把最终精细图误解成低成本结构。
- 做材质克制实验。分别用单色金属、彩色 orbit trap、强噪声纹理三种着色，观察哪种最能读出 Apollonian 孔洞。复杂分形通常需要克制调色来保留形体。
- 教学手册中标为 restricted 机制学习案例，只讲 fold -> inversion -> scale compensation -> orbit trap 的结构，不进入可复用代码库或训练材料。分类上应放入 sphere inversion / Kleinian-Apollonian 分形，而不是普通蜂窝材质。
- 增加 Apollonian 迭代 stepper。显示每轮 `fract` 折叠、球反演、`k=s/r2` 缩放、累计 `scale`、当前距离估计和迭代次数热力图。
- 做 sphere packing / gap viewer。标出主孔洞、子孔洞、间隙、接触区域、曲率层级和不同迭代深度下的填充密度，帮助学习 Apollonian packing 的层级结构。
- 建材质与 orbit trap 面板。显示迭代轨迹、最小 `abs(p)`、最小 `r2`、颜色相位、假 AO、边缘高光和最终金色材质之间的映射。
- 做距离估计稳定性对照。比较低/高迭代、不同 bailout、step scale、normal epsilon 和近缝隙区域的穿透、漏采样、阴影噪声。
- 前端展示建议：提供 Apollonian-iteration viewer、packing hierarchy map、orbit-trap/material inspector、distance-estimator stability table、iteration-depth slider、restricted badge 和“分形球填隙非真实球体模型”提示。

## 其他信息

### 可复用技巧

- `fract` 空间折叠加 `p *= s/dot(p,p)` 是 Apollonian 类分形的核心套路。
- orbit trap 可同时服务颜色、假 AO 和局部细节强化。
- 对高频分形，法线精度应随命中距离缩放。
- 单色金属调色能突出复杂几何而不让画面过乱。

### 局限

- 源码明确禁止托管、再分发、商业/非商业项目使用以及未授权神经网络训练；这里只能作为本地理解资料。
- 分形结构不可局部编辑，参数变化会整体改变空间。
- 512 步 marching 成本较高，适合展示而非轻量实时场景。

### 二次复查记录

Apollonian 是“折叠 + 球反演”分形距离估计的核心样本，但属于严格受限源码条目。它的教学价值是理解 Apollonian/Kleinian 多孔结构从哪里来：不是用很多球或洞逐个建模，而是在重复折叠后的空间里不断做反演缩放。

`map` 的 8 次循环非常集中：`p = -1 + 2*fract(.5*p+.5)` 把空间折回 `[-1,1]`，`r2 = dot(p,p)` 计算离原点的平方距离，`k = s/r2` 做球反演式缩放，同时 `scale *= k` 记录总缩放。最终 `0.25*abs(p.y)/scale` 把当前折叠空间中的平面距离除以累计尺度，得到世界空间距离估计。

`orb` 是理解材质的关键。循环中持续记录 `abs(p)` 和 `r2` 的最小值，渲染时用 `orb` 控制金色材质变化和假 AO。分形表面几何非常密，如果没有 orbit trap，单色光照会难以读出孔洞层级；如果颜色太复杂，又会淹没结构。这里的金色/橙色是服务分形可读性的调色。

手册应把它和 Mandelbulb 区分：Mandelbulb 通过球坐标幂迭代和导数估计距离；Apollonian 通过空间折叠与反演缩放形成嵌套孔洞。两者都属于分形 DE，但迭代意义完全不同。

### 质量审计记录

审计结论：这篇是受限许可的 Apollonian/Kleinian 分形 DE 核心案例。截图里的金色多孔空间来自折叠和球反演，而不是逐个布置球洞；源码明确禁止托管、分发、项目使用和神经网络训练，教学库只能做机制解释与链接引用。

学习重点是 `map` 的四步循环：`fract` 把空间折回 `[-1,1]`，`r2=dot(p,p)` 计算反演半径，`k=s/r2` 缩放坐标，`scale*=k` 做距离补偿；`orb` orbit trap 记录最小 `abs(p)` 与 `r2`，用于金色材质和假 AO。这和 Mandelbulb 的幂迭代/导数估计是不同分形家族。

质量边界：512 步 trace 成本高，参数变化会整体改变结构，无法局部编辑。教学手册要标 restricted，并把它放在 sphere inversion / orbit trap / fold compensation 小节。
