# Filtered grid (box, 2D)

```yaml
id: XtBfzz
name: "Filtered grid (box, 2D)"
author: iq
source_url: https://www.shadertoy.com/view/XtBfzz
local_folder: assets/love-top-1000/000159-XtBfzz-Filtered_grid_box_2D_
render_sample: artifacts/render-samples/XtBfzz-Filtered_grid_box_2D_.png
deep_status: reviewed_visual_and_code_mit
```

## 视觉判断

截图是一个左右对比画面：同样的网格贴在球体和地面上，一侧有明显锯齿/闪烁倾向，另一侧网格线被平滑过滤。它是程序化网格抗锯齿的教学 shader。

## 代码理解

单 Image pass，主题是不用 supersampling 或 mipmap，直接解析过滤程序化 2D grid。`gridTexture(p)` 是朴素版，用 `fract(p)` 和 `step` 判断格线，远处或斜视角下会 alias。`gridTextureGradBox(p, ddx, ddy)` 是过滤版，先估计一个像素在纹理空间里的覆盖宽度 `w=max(abs(ddx),abs(ddy))+0.01`，再解析积分格线在 `[p-w/2, p+w/2]` 内覆盖了多少比例。

过滤函数的关键式是把坐标端点 `a`、`b` 拆成 `floor` 与 `fract`，并用 `min(fract(x)*N,1)` 计算每个周期内格线占比。最终返回 `(1-i.x)*(1-i.y)`，相当于 box filter 下的格子填充率。

场景部分是常规解析 raytrace：一个平面和四个球，配软阴影、AO 和简单光照。更重要的是它手动计算 ray differentials：对邻近像素的相机射线求交，再转成当前命中面的纹理坐标差分 `ddx_uv/ddy_uv`。这样即使不是 rasterizer pipeline，也能给程序化纹理提供过滤 footprint。

屏幕分割由 `iMouse.x` 或默认阈值控制，左/右分别显示 naive 与 filtered 结果，方便直接比较。

## 重写简介

一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 `fract + step` 网格进行左右对比。

## 可复用技巧

- 程序化纹理也需要 footprint；raytracing/raymarching 中可手动追踪邻近像素射线来估计。
- 对周期性线条，解析积分通常比简单 smoothstep 更稳定。
- 教学型 shader 可用屏幕分割同时显示错误版和修正版。
- 平面和球体都能统一到 texCoords + differentials 接口。

## 局限

- 当前过滤核是 box filter，视觉上稳定但不一定最锐利。
- 只演示 2D grid，对更复杂的程序化图案需要重新推导积分。
- 手动 ray differentials 会增加场景代码复杂度。
