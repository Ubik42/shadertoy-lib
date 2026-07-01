# Interstellar

```yaml
id: Xdl3D2
name: Interstellar
author: TekF
source_url: https://www.shadertoy.com/view/Xdl3D2
local_folder: assets/love-top-1000/000383-Xdl3D2-Interstellar
render_sample: artifacts/render-samples/Xdl3D2-Interstellar.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底星场隧道，中心视线像穿过一个规则网格或星点栅格。画面中有白色星点和纵深感，但不是电影式黑洞吸积盘，更接近高速穿越网格化星域。

## 代码理解

单 Image pass，思路很短。代码先把每个像素变成一条朝前的 ray，然后根据 ray 的最大横向分量得到 `stp`，等价于沿穿过二维网格的方向步进。循环 20 次，每一步取当前 `pos.xy` 所在格子的噪声值作为该格子里星点的 z 偏移。

星点不是逐个对象遍历，而是“每个网格单元有一个随机 z”，时间 `offset` 让这些 z 值向前滚动。`w` 根据像素离格子中心的距离做星点形状，`c` 把同一颗星在 z 方向前后错出 RGB 亮度，形成轻微彩色拖影。最后只做 gamma 输出。

## 重写简介

一个高效的星场穿越效果。它把空间压成二维网格，每个网格单元用噪声决定一颗星在 z 方向的位置，再沿视线步进这些格子，让星点随时间向镜头滚动，形成类似穿越星际隧道的速度感。

## 可复用技巧

- 用“2D 网格 + 每格随机深度”替代全量星体循环，能快速生成大量星点。
- 星点权重可由格子内局部坐标控制，避免为每颗星保存半径。
- RGB 在深度上错相可以制造廉价的速度拖影。

## 局限

- 作者也说明这种做法会有网格/采样伪影。
- 不是物理星空或黑洞渲染，标题更多是氛围命名。
- 依赖噪声纹理输入，纯函数复现时需要替换随机源。

