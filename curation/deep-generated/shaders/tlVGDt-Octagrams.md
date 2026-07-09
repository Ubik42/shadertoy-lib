# Octagrams

```yaml
id: tlVGDt
name: Octagrams
author: whisky_shusuky
source_url: https://www.shadertoy.com/view/tlVGDt
local_folder: assets/love-top-1000/000535-tlVGDt-Octagrams
render_sample: artifacts/render-samples/tlVGDt-Octagrams.png
deep_status: reviewed_visual_and_code_periodic_sdf_glow_octagram_quality
```

## 视觉判断

本地截图可信。画面是蓝紫色发光的对称八角/星形晶体阵列，像阿拉伯纹样与体积发光方块混合。中心有同心星形，四周由重复的方块/八角结构延展。

## 代码理解

单 Image pass，无输入，代码很短。`box` 用 `sdBox` 生成扁平方盒，并在局部坐标里旋转/缩放；`box_set` 把同一盒子向上下左右和中心重复，随 `sin(gTime*0.4)` 改变位置和缩放；`map` 返回这个组合距离。

主函数沿 z 方向前进，空间用 `mod(pos-2.,4.)-2.` 重复成周期 cell。raymarch 中不只找命中，而是把 `exp(-d*23.)` 累加到 `ac`，因此图像是发光体积/距离场密度，而不是硬表面。

## 重写简介

一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow raymarch。

## 可复用技巧

- SDF box 经过旋转、重复和对称排列，可以形成复杂纹样。
- `mod` 周期空间非常适合走廊/花纹/晶格。
- 距离指数累积能让硬几何变成发光体。
- 动画可通过改变重复单元内的 scale/offset，而不是移动相机。

## 局限

- 没有材质、阴影或真实表面光照。
- 结构语义抽象，主要用于纹样/视觉氛围。
- 距离估计和 alpha 不追求物理准确。

## 二次复查记录

这篇适合放在“周期空间 / SDF 图案发光”的入门案例。它用的是非常少的几何积木：一个 `sdBox()`，一个把盒子上下左右和中心重复的 `box_set()`，再加上 `mod()` 周期空间。最终画面像复杂八角纹样，但结构上并不复杂。

`box()` 先把局部坐标缩放，再用 `sdBox(pos, vec3(.4,.4,.1))` 得到扁平方盒距离；后续局部旋转、缩放和符号反转把它变成一个可参与 max 组合的形状块。`box_set()` 分别把形状沿 x/y 正负方向偏移，再叠加中心两个盒子，并用 `sin(gTime*.4)` 改变 offset 和 scale，形成呼吸式展开。

空间重复发生在 raymarch 循环内部：`pos = mod(pos-2.,4.)-2.` 把世界坐标折回 4 单位大小的 cell。相机沿 z 方向前进，所以射线会穿过一连串相似的发光单元。它不是先建一个大场景，而是让任意远处的空间都映射到同一个局部图案。

着色方式和普通 SDF 表面不同。循环里 `d = max(abs(d), 0.01)` 后并不等待命中，而是 `ac += exp(-d*23.)`，距离越接近形状边界，发光密度越高。这样硬盒子会变成蓝紫色体积光纹，而不是金属或塑料表面。

手册中可把它放在 `fractal pyramid` 旁边，但学习重点不同：`fractal pyramid` 是迭代折叠制造复杂度，`Octagrams` 是周期 cell + 局部 SDF 组合制造复杂度。它适合解释 abstract shader 中常见的“距离场作为雾密度”套路。

## 后续复查重点

- 和 `fractal pyramid` 共用“非表面式 raymarch”术语。
- 可补一个 `mod` 周期 cell 的教学示意。
- 前端源码重点跳到 `box_set()` 和主循环的 `ac += exp(-d*23.)`。

## 质量审计记录

本轮复核把它稳定归入“周期空间 / SDF 图案发光”。本地样张显示蓝紫色八角纹样和重复方块晶格；源码也只使用 `sdBox()`、`box_set()`、`mod(pos-2.,4.)-2.` 和距离指数累积构成画面。

它的教学价值不是建模复杂度，而是“简单局部图案如何通过周期空间变成大场景”。`box_set()` 把同一个扁平方盒沿中心和四向重复，再用时间控制 offset/scale；主循环把世界坐标折回 4 单位 cell，沿 z 穿过一串重复图案。`ac += exp(-d*23.)` 把距离场当作发光密度，因此画面看起来像体积晶格，而不是硬表面渲染。

本地源码未见明确开源许可文本；知识库中按学习分析归档。适合抽取的概念是周期 cell、局部 SDF 组合和非表面式 glow 累积。
