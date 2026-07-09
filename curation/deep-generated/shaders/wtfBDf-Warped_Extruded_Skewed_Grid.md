# Warped Extruded Skewed Grid

```yaml
id: wtfBDf
name: Warped Extruded Skewed Grid
author: Shane
source_url: https://www.shadertoy.com/view/wtfBDf
local_folder: assets/love-top-1000/000372-wtfBDf-Warped_Extruded_Skewed_Grid
render_sample: artifacts/render-samples/wtfBDf-Warped_Extruded_Skewed_Grid.png
deep_status: reviewed_visual_and_code_skew_grid_heightmap_extrusion_tunnel_quality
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

## 二次复查记录

Warped Extruded Skewed Grid 是“从二维图案到三维飞行通道”的代表样本。它的核心不是复杂建模，而是把一个有秩序的 skewed/pinwheel 平铺转成高度柱，再用相机、扭曲和调色把它包装成早期 demoscene 式空间。教学时应把它放在程序平铺、挤出和空间变形的交叉位置。

`blocks` 是第一层重点。代码先把 `q.xz` skew 到倾斜格子空间，再对四个 corner center 检查两个不同尺寸的方形 face；每个 face 通过 `hm(id)` 从纹理灰度取高度，再经 `opExtrusion` 变成立体 pylon。这个过程说明了一个实用原则：只要平面图案足够有节奏，挤出后就能得到很强的三维信息密度。

`map` 是第二层重点。它先用 `path(p.z)` 弯曲空间，再用 `getTwist(p.z)` 沿 z 扭转，最后 `p.y = abs(p.y) - 1.25` 把一个地面镜像成上下双面通道。这里的“空间被扭曲”比单个物体动画更便宜，也更适合高速飞行镜头。`trace` 在 marching 时顺带累计靠近发光块的 glow，是典型的低成本发光策略。

这篇最适合讲 demoscene 工程取舍：作者注释里反复强调低成本高视觉收益。纹理驱动高度、扭曲相机路径、彩色雾、Fresnel/specular、暗线沟槽和小发光点都不复杂，但组合后产生了强烈的速度和尺度感。学习者应看到“画面复杂度”并不全来自几何复杂度，而来自图案、运动、调色和后处理协同。

## 后续复查重点

- 教学书中可拆成“平面平铺设计 -> 高度挤出 -> 空间扭曲 -> 材质/雾/发光”四层。
- 适合和 Voxel Edges、Triangulated Heightfield Trick、Random Subdivision Traversal 对照，形成程序格网专题。
- 前端搜索关键词应覆盖 skew grid、extrusion、height-map city、demoscene tunnel。

## 质量审计记录

这篇应归到“倾斜平铺 / 高度图挤出 / 空间扭曲飞行通道”。本地样张显示上下镜像的柱状城市通道、粉色雾光和大量发光小块；视觉复杂度来自重复方柱、路径扭曲、相机运动和调色，而不是语义建筑模型。

源码依据清楚：`hm()` 从 `iChannel0` 纹理取灰度高度，`skewXY()`/`unskewXY()` 把平面变成倾斜格，`blocks()` 在四个角位生成大小两类 face 并用 `opExtrusion()` 拉成 pylon；`map()` 再用 `path(p.z)` 和 `getTwist(p.z)` 弯曲/扭转整片空间，`p.y = abs(p.y) - 1.25` 形成上下双面。`trace()` 在 raymarch 中顺手累积 `gGlow`，减少额外发光 pass。

教学重点是“2D 图案 -> 高度场 -> SDF 挤出 -> 空间变形 -> demoscene 材质”。它适合和体素边缘、程序城市、网格隧道放在同一专题。源码未见明确标准许可证；知识库应保留结构拆解和思路，不默认标为可直接复用。
