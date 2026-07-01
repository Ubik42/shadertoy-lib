# Warped Extruded Skewed Grid

```yaml
id: wtfBDf
name: Warped Extruded Skewed Grid
author: Shane
source_url: https://www.shadertoy.com/view/wtfBDf
local_folder: assets/love-top-1000/000372-wtfBDf-Warped_Extruded_Skewed_Grid
render_sample: artifacts/render-samples/wtfBDf-Warped_Extruded_Skewed_Grid.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是沿镜头前进方向延伸的挤出网格城市。大量小方柱被扭曲成弯曲通道，表面带粉紫色高光和黑色沟槽，整体是早期 demoscene 风格的高速飞行空间。

## 代码理解

单 Image pass，但代码结构很工程化。`hm` 从纹理读灰度值作为高度图，`opExtrusion` 把二维 signed box 挤出成立体柱。`skewXY`/`unskewXY` 先把平面坐标倾斜，再在倾斜空间中重复格子，形成 skewed grid。

`blocks` 对每个重复单元检查四个角位，生成一大一小两种 face，并用高度图决定每根 pylon 的高度。`map` 再把整个网格沿 `path(p.z)` 弯曲，并按 `getTwist(p.z)` 绕 z 方向扭转；`p.y = abs(p.y) - 1.25` 把一个平面镜像成上下双面通道。raymarch 的 `trace` 在行进中顺手累积发光块的 glow，命中后用 block id 取纹理颜色、画横向沟槽、中心点、高光、AO 和软阴影。

## 重写简介

一个扭曲的挤出网格飞行通道。它把高度图纹理采样成大量方柱高度，在倾斜重复网格中生成大小交错的挤出块，再沿路径弯曲和扭转整个空间，配合发光块、AO、软阴影和粉紫色调做出 demoscene 式未来城市/网格隧道。

## 可复用技巧

- 纹理灰度可以直接驱动重复柱体高度，快速生成“数据城市”。
- skew/unskew 坐标比直接旋转单个物体更适合生成倾斜平铺。
- 在 raymarch 循环里累计 glow，可以避免额外的发光 pass。

## 局限

- 几何本质是重复方柱，不是可语义拆分的建筑群。
- 高度依赖输入纹理；换纹理会明显改变结构。
- 代码注释和宏选项很多，后续复用应先抽出 `blocks`、`map`、`trace` 三层。

