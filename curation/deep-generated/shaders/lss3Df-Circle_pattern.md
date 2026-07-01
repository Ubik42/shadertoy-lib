# Circle pattern

```yaml
id: lss3Df
name: Circle pattern
author: iq
source_url: https://www.shadertoy.com/view/lss3Df
local_folder: assets/love-top-1000/000219-lss3Df-Circle_pattern
render_sample: artifacts/render-samples/lss3Df-Circle_pattern.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图是一张双层交错网格图案：青灰色圆角方形和橙色菱形/圆形彼此错半格排列，局部形状根据噪声变大变小，画面有柔和发光和边缘抗锯齿。它看起来像装饰瓷砖或动态图案墙。

## 代码理解

代码只有一个 image pass。`noise` 从纹理取平滑噪声，`map` 用噪声和时间控制每个格子的半径。`shapes` 是核心，它用可变指数 `p = pow(32.0, r - 0.5)` 构造 superellipse 距离，半径变化时形状会在圆、圆角方、菱形感之间过渡；`fwidth` 被用来做屏幕空间抗锯齿。

主函数分两层格子：teal 层使用 `floor(uv*NUM)`，orange 层使用 `floor(uv*NUM+0.5)` 做半格偏移。两层分别用 `map` 和 `1.0-map` 控制半径，因此颜色和形状会互补地呼吸。最后加轻微噪声扰动和 vignette。

## 重写简介

一个交错双网格程序图案。它用噪声驱动每个格子的 superellipse 半径，让青灰和橙色两层图形互补变形，并用 `fwidth` 保持柔和、稳定的边缘。

## 可复用技巧

- 半格偏移的双网格可以快速做出丰富的铺装/织物/墙面图案。
- superellipse 指数随噪声变化时，单一 SDF 能覆盖圆、方、菱形之间的过渡。
- `fwidth` 是这类细密图案抗锯齿的关键。

## 局限

- 源码声明限制托管、展示、分发、商业/非商业项目使用、NFT 和神经网络训练；本条仅作为个人理解资料，不作为训练候选。
- 依赖噪声纹理输入。
