# Ring Twister

```yaml
id: Xt23z3
name: Ring Twister
author: Flyguy
source_url: https://www.shadertoy.com/view/Xt23z3
local_folder: assets/love-top-1000/000181-Xt23z3-Ring_Twister
render_sample: artifacts/render-samples/Xt23z3-Ring_Twister.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的扭转环带，形体像一个四面分段的 torus/twister。环面上有青色到橙色的渐变、棋盘状明暗变化和较干净的抗锯齿边缘，视觉上是经典 2D polar trick 做出的伪 3D 几何。

## 代码理解

单 Image pass。`mainImage` 把像素转为以屏幕中心为原点的坐标，再用 `vec2(length(uv), atan(...))` 得到极坐标。半径方向减去 `OUT_RADIUS` 后，环带被当成沿角度展开的一条窄 strip。

`NUM_FACES = 4` 决定四个面。每个面用当前角度 `angle = uvr.y + 2.0*iTime + sin(uvr.y)*sin(iTime)*pi` 计算两个边界 `x0/x1`，再交给 `slice`。`slice` 根据局部参数 `u` 做青橙渐变、近似 lighting、边缘 smoothstep 和滚动 checker。alpha/clip 用平滑窗口裁掉区间外区域，主循环按 face alpha 混合到背景，从而获得“前后面覆盖”的错觉。

## 重写简介

一个完全 2D 的扭转环带 shader。它把屏幕坐标转成极坐标，在半径轴上画多个随角度正弦摆动的 slice，通过渐变、条纹和按序混合制造出类似扭转四棱环的空间感。

## 可复用技巧

- 极坐标不只适合画圆，也可以把环展开成一维 strip 后再做分段动画。
- 伪 3D 结构可以用多个 slice 的 alpha 覆盖实现，不一定需要 raymarch。
- `aaSize = 2.0 / iResolution.y` 让 smoothstep 抗锯齿随分辨率稳定。
- 棋盘纹理可直接基于局部 `u` 和滚动的 `uv.y`，不用额外纹理。

## 局限

- 深度关系来自循环顺序和区间覆盖，不是真实几何相交。
- 只适合中心环形构图；要做复杂相机或遮挡需要换成 SDF/mesh 思路。
- `NUM_FACES`、半径和速度都是宏常量，交互参数化较弱。

## 二次复查记录

这条应放在“2D 极坐标伪 3D”章节。它的关键是把屏幕空间转成 `uvr = vec2(length(uv), atan(uv.y,uv.x)+pi)`，再把半径减去外半径，使圆环变成一条沿角度展开的 strip。后续所有“扭转体”都是在这条 strip 上做区间裁切。

`NUM_FACES=4` 让每个角度位置生成四个 face 边界。`angle = uvr.y + 2*iTime + sin(uvr.y)*sin(iTime)*pi` 给 face 边界加非线性扭转，`slice` 根据局部 `u` 做渐变、宽度相关 lighting、边缘暗化和滚动 checker。主循环按顺序把每个 slice 的 alpha 混进背景，形成面片前后覆盖的错觉。

教学上它非常适合说明：很多看似 3D 的图形可以通过坐标选择和覆盖顺序完成，不必马上上 raymarch。它也展示了分辨率相关 AA：`aaSize=2/iResolution.y` 保持边界平滑，不让中心环形 UI 在不同分辨率下崩边。

## 后续复查重点

- 标签建议：极坐标、伪 3D、twisted ring、slice alpha、checker、resolution-aware AA。
- 可与 torus SDF 对比，说明本条没有真实体积、法线和遮挡。
- 手册中应把“圆环展开成 strip”作为主要图解。

## 质量审计记录

审计结论：这篇应归入 2D polar-space pseudo-3D / strip slice compositing / resolution-aware shape AA。它看起来像扭转环体，但没有真实 torus 几何、法线或深度交互。

教学手册中建议用一张图说明：屏幕坐标先变成 `vec2(length(uv), atan(...))`，圆环被展开成沿角度方向的一条窄 strip；`NUM_FACES=4` 把 strip 切成四个随角度和时间摆动的 slice。`slice` 内部负责局部渐变、边缘 smoothstep、伪 lighting 和滚动 checker；主循环按固定顺序 alpha 混合，制造面片前后覆盖错觉。

质量边界：源码未见明确许可证。它适合 UI、motion graphic 或教学 demo；若需要相机穿越、真实遮挡、阴影或与其他物体交互，应改为 SDF/mesh torus，而不是继续堆 2D slice。
