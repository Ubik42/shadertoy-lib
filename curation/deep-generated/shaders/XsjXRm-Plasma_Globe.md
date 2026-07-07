# Plasma Globe

```yaml
id: XsjXRm
name: Plasma Globe
author: nimitz
source_url: https://www.shadertoy.com/view/XsjXRm
local_folder: assets/love-top-1000/000765-XsjXRm-Plasma_Globe
render_sample: artifacts/render-samples/XsjXRm-Plasma_Globe.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑紫背景中的玻璃等离子球：中心粉色发光核伸出多条蓝白电弧，电弧末端贴近球壳形成粉色亮斑。外层球壳有淡紫色体积边界。

## 代码理解

单 Image pass，采样一张噪声纹理。核心是两套 march：

- `march` 找到电弧路径附近的距离。
- `vmarch` 做体积发光累积。
- `path` 为每条电弧生成从中心到球壳的弯曲路径。
- `iSphere2` 求射线穿过单位球的进入/退出距离。

`NUM_RAYS` 控制电弧数量，`VOLUMETRIC_STEPS` 控制体积采样。它不是真实电场模拟，而是多条程序曲线的体积发光。

## 重写简介

一个程序化等离子球 shader。它在透明球体内部生成多条从中心伸向球壳的随机弯曲路径，通过体积 march 累积蓝白电弧和粉色端点发光，再加上球壳暗紫边界。适合学习曲线路径体积发光、球体裁剪和电弧类效果。

## 可复用技巧

- 电弧可以建模为“到动态曲线的距离”，不必模拟电磁。
- 先用球体求交限制体积，再在球内 march，能节省计算。
- 端点亮斑能显著增强“电弧打到玻璃壳”的感觉。

## 局限

- 真实物理性弱，主要是视觉拟态。
- 电弧数量增加很快变贵。

## 二次复查记录

这篇适合放在“曲线距离场的体积发光”章节。它不是电磁模拟，而是把每条电弧看成从中心伸向球壳的一条动态曲线，再在曲线附近累积发光。这个思路非常通用：闪电、电弧、魔法射线、神经束都可以用“到曲线的距离 + 体积 march”来做。

`path(i, d)` 为第 i 条电弧生成端点方向。它从 `vec3(0,0,1)` 开始，用 hash 和 `sins()` 随距离 d 变化的扰动旋转 xz/xy 平面，使路径从中心到球壳时不断弯曲。`map(p, i)` 计算当前点到中心-端点线段的距离 `segm(p,bg,en)`，再用 `ins/outs` 把电弧限制在球体内部和靠近球壳的区域。

渲染分两步。`march(ro, rd, start, maxd, j)` 先沿视线找到接近第 j 条电弧的位置；`vmarch(pos, rd, j, bro)` 再做 `VOLUMETRIC_STEPS=19` 次小步进，读取 `map()` 的距离，把靠近曲线的地方转成蓝白/粉色发光。外层对 `NUM_RAYS=13` 条电弧循环，取 max/累积得到多条从中心射向球壳的放电。

最后 `iSphere2()` 求单位球壳交点，用它限制体积和增加玻璃球边界感。亮斑来自电弧靠近球壳的地方，中心核和末端同时发光，视觉上就像真实等离子球。复用时最该控制的是曲线数量、路径扰动频率、体积步数和球壳裁剪；这些参数一高就会迅速变贵，且容易从“电弧”变成一团噪声。
