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

## 二次复查记录

从教学角度看，这个 shader 适合放在“程序化图案/网格坐标入门”的最前段。它没有复杂材质，也没有真正的场景建模，价值集中在 `fract` 与 `floor` 的双重坐标拆分：`fract(scaled_uv)` 负责 tile 内部形状，`floor(scaled_uv)` 负责每个 tile 的身份和相位。学这类短代码时，重点不是记住这一套图案，而是理解“同一个 uv 可以同时服务于局部图形和全局节奏”。

它的独特亮点是用 tile id 到中心的距离 `square_dist` 驱动径向波，再让方块在边缘距离和中心距离之间切换。这样看起来像一个不断翻转的方形波纹场。`edge = mod(edge * edge, edge / edge)` 是很 shader toy 的写法：它把一个不稳定表达式用作视觉折叠，效果能跑，但不适合作为稳健模板。整理成学习案例时，可以把它和更规范的 `fract`、`smoothstep`、`abs(sin())` 写法并排比较。

这个案例最适合做练习：先固定旋转矩阵，观察 tile 网格如何成形；再只看 `tile_dist`，理解边缘距离；最后恢复 `square_dist` 相位，看局部图形如何被全局节奏调制。它说明短 shader 的核心经常不是“画了什么物体”，而是“坐标被怎样折叠和重解释”。

## 后续复查重点

- 补一张教学示意图，拆成 `uv`、`fract`、`floor`、`square_dist` 四个中间结果。
- 给出一个稳定版改写，替换掉 `edge/edge`，用于教学手册里的可复现练习。
- 对比 checker、polar tiling、Voronoi tiling，说明 grid pattern 与 cell pattern 的学习边界。

## 质量审计记录

审计结论：这是一个短小的 grid/tile 坐标实验，源码没有明确统一许可证。它适合放在程序化图案入门，用来说明同一 UV 同时拆成 tile 内局部形状和 tile 级全局节奏。

教学拆解应先固定旋转，只看 `fract` 得到的 tile 内坐标与 `tile_dist`，再恢复 `floor` 得到的 cell id 和 `square_dist` 径向相位，最后看相位如何在边缘距离与中心距离之间切换。这样能把复杂图案还原成“局部形状 + 全局调制”。

质量边界：`edge/edge` 数值不稳，适合当 Shadertoy 风格技巧讨论，不适合作为稳健模板。手册中应提供稳定改写对照。
