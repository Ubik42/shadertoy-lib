# Octagrams

```yaml
id: tlVGDt
name: Octagrams
author: whisky_shusuky
source_url: https://www.shadertoy.com/view/tlVGDt
local_folder: assets/love-top-1000/000535-tlVGDt-Octagrams
render_sample: artifacts/render-samples/tlVGDt-Octagrams.png
deep_status: reviewed_visual_and_code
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
