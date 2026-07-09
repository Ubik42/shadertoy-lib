# Ether

```yaml
id: MsjSW3
name: Ether
author: nimitz
source_url: https://www.shadertoy.com/view/MsjSW3
local_folder: assets/love-top-1000/000481-MsjSW3-Ether
render_sample: artifacts/render-samples/MsjSW3-Ether.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_minimal_implicit_ether_quality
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

## 二次复查记录

这篇适合放在“极简隐式体/梯度发光”的章节。它和严肃体积积分完全不同：没有 `sigmaS/sigmaE`，没有真实透明度，也没有稳定 SDF；它用一个可步进的隐式函数制造软体边界，再用极少次数的 raymarch 把边界变化转成蓝紫发光。

`map(p)` 先旋转空间，再把时间、点坐标和嵌套 `sin` 混成一个距离近似：`length(p+vec3(sin(t*0.7)))*log(length(p)+1.) + sin(...) - 1.`。这个值不严格等于表面距离，但在视觉上能指示 ray 离隐式体有多近。主循环只跑 6 次，每步计算 `rz=map(p)`，再用 `rz-map(p+.1)` 估计局部变化，像简化梯度或边缘响应。

颜色累积公式 `cl = cl*l + smoothstep(2.5, .0, rz)*.7*l` 把靠近隐式体的位置染亮，`l` 又来自局部变化的青紫色权重。步进 `d += min(rz,1.)` 让 ray 随隐式值向前推进，但不会做严格命中判断。结果像半透明以太团块，因为边界亮、内部雾化、外部黑。

手册中可把它作为“视觉上像体积，但不是物理体积”的例子。复用时适合背景、能量块、魔法雾；如果需要稳定几何、交互碰撞或真实光照，就要换成严格 SDF 或完整体积积分。

## 质量审计记录

本轮复核把它稳定归入“极简隐式体 / 梯度发光”。本地样张是黑底蓝紫色软体发光结构；源码只有一个 Image pass，核心是 `map()` 的旋转正弦隐式函数和主循环 6 次步进。

它的学习价值在“少量代码制造体积错觉”。`rz = map(p)` 给出可步进的近似距离，`rz - map(p+.1)` 估计局部变化并转成青紫色高光，`smoothstep(2.5,.0,rz)` 让靠近隐式体的区域变亮。它没有物理透明度、散射系数或严格 SDF，因此应作为轻量特效条目，而不是体积积分基础。

源码包含 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License 注释。知识库中按 CC BY-NC-SA 案例标记，适合学习结构和视觉思路。
