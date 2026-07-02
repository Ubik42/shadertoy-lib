# tiles, interesting patterns

```yaml
id: mdBSRt
name: "tiles, interesting patterns"
author: Johnrobmiller
source_url: https://www.shadertoy.com/view/mdBSRt
local_folder: assets/love-top-1000/000155-mdBSRt-tiles_interesting_patterns
render_sample: artifacts/render-samples/mdBSRt-tiles_interesting_patterns.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是旋转的方块瓷砖图案。画面中心是一组深浅蓝灰的嵌套方形，外侧大量白色/蓝灰小方块倾斜排列，像动态 checker/tile pattern。

## 代码理解

单 Image pass，只有 29 行。主函数先按 `iResolution.x` 归一化 uv，并减去中心，随后用 `rot=radians(-30-iTime)` 构造旋转矩阵，让整张 tile field 缓慢旋转。`scaled_uv=20*uv` 后，`tile=fract(scaled_uv)` 表示当前 tile 内坐标，`floor(scaled_uv)` 表示 tile id。

`tile_dist` 是当前像素到 tile 边界的最近距离：`min(tile.x,1-tile.x,tile.y,1-tile.y)`。`square_dist=length(floor(scaled_uv))` 用 tile id 到原点的距离给每个方块一个径向相位。

`edge=sin(iTime - square_dist*20)` 生成由中心向外传播的相位。随后一行 `edge = mod(edge * edge, edge / edge)` 利用 `edge/edge` 约等于 1 的性质保留一个折叠后的边缘值。`value=mix(tile_dist,1-tile_dist, step(1,edge))` 在 tile 边缘距离与中心距离之间切换，再用 `smoothstep(edge-.05, edge, .95*value)` 变成黑白/灰阶块。

最后加上 `square_dist*.1` 做径向亮度变化，并以不同指数输出 RGB，得到蓝灰色调。

## 重写简介

一个短小的旋转 tile pattern shader。它用 `fract` 得到 tile 内距离、`floor` 得到 tile id，再按 tile id 的径向距离驱动相位，让每个方块在边缘/中心填充之间切换，形成旋转嵌套方块图案。

## 可复用技巧

- `fract` 和 `floor` 同时使用，可分别获得 tile 内形状和 tile 级相位。
- 用 tile id 到中心的距离驱动 sin，相位会形成径向传播。
- 对 RGB 使用不同指数，是简单灰阶图案转蓝灰调色的办法。

## 局限

- 源码作者也说明数学可能比需要的复杂；这一版更像视觉实验。
- `edge/edge` 在 edge 接近 0 时数值不稳，依赖 GPU 容忍。
- 没有抗锯齿控制，高频方块在缩放时可能闪烁。
