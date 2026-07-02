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
