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

## 简介

一个扭曲的挤出网格飞行通道。它把高度图纹理采样成大量方柱高度，在倾斜重复网格中生成大小交错的挤出块，再沿路径弯曲和扭转整个空间，配合发光块、AO、软阴影和粉紫色调做出 demoscene 式未来城市/网格隧道。

## 视觉理解

截图是沿镜头前进方向延伸的挤出网格城市。大量小方柱被扭曲成弯曲通道，表面带粉紫色高光和黑色沟槽，整体是早期 demoscene 风格的高速飞行空间。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，但代码结构很工程化。`hm` 从纹理读灰度值作为高度图，`opExtrusion` 把二维 signed box 挤出成立体柱。`skewXY`/`unskewXY` 先把平面坐标倾斜，再在倾斜空间中重复格子，形成 skewed grid。

`blocks` 对每个重复单元检查四个角位，生成一大一小两种 face，并用高度图决定每根 pylon 的高度。`map` 再把整个网格沿 `path(p.z)` 弯曲，并按 `getTwist(p.z)` 绕 z 方向扭转；`p.y = abs(p.y) - 1.25` 把一个平面镜像成上下双面通道。raymarch 的 `trace` 在行进中顺手累积发光块的 glow，命中后用 block id 取纹理颜色、画横向沟槽、中心点、高光、AO 和软阴影。

### 教学拆解建议

- 教学书中可拆成“平面平铺设计 -> 高度挤出 -> 空间扭曲 -> 材质/雾/发光”四层。
- 适合和 Voxel Edges、Triangulated Heightfield Trick、Random Subdivision Traversal 对照，形成程序格网专题。
- 前端搜索关键词应覆盖 skew grid、extrusion、height-map city、demoscene tunnel。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线。难度 3，定位：核心样本。

学习说明：

一个扭曲的挤出网格飞行通道。它把高度图纹理采样成大量方柱高度，在倾斜重复网格中生成大小交错的挤出块，再沿路径弯曲和扭转整个空间，配合发光块、AO、软阴影和粉紫色调做出 demoscene 式未来城市/网格隧道。

学习要点：
- 这篇的主线是“2D 平铺图案 -> 高度图 -> SDF 挤出 -> 空间扭曲”，适合学习如何把平面信息转成三维飞行空间。
- `skewXY/unskewXY` 让重复 cell 处在倾斜网格中，比逐个旋转物体更适合生成连续、有节奏的 skewed grid。
- `hm()` 用纹理灰度或程序值驱动每个 face 的挤出高度，说明数据城市、网格柱阵和抽象建筑可以共享同一套高度入口。
- `path(p.z)`、`getTwist(p.z)` 和上下镜像把平铺柱阵变成可穿行通道，空间变形比给每根柱子做动画更便宜。
- `trace` 在 raymarch 中顺手累计 glow，配合雾、沟槽、高光和粉紫调色，形成 demoscene 式高复杂度读感。

练习方向：
- 第一阶段只在 2D 中实现 `skewXY/unskewXY` 倾斜平铺。可视化每个 cell id、四个候选角位、大小两类 face 和网格边界，确认倾斜格子的邻接关系稳定，再进入三维挤出。
- 第二阶段用纹理灰度或程序 hash 作为 `hm()` 高度。把每个平面 face 经 `opExtrusion` 拉成 pylon，先使用正交相机和纯色材质检查柱体高度、边界、相邻 face 重叠和高度跳变。这个阶段只关心“2D 图案 -> 高度挤出”是否成立。
- 第三阶段加入表面细节。分别调试沟槽、中心点、小发光块、材质色和暗线 mask，观察这些很便宜的细节如何让重复方柱读成高密度数据城市或抽象建筑，而不是一堆普通盒子。
- 第四阶段把整片格网接入空间变形。加入 `path(p.z)` 弯曲轨迹、`getTwist(p.z)` 扭转和 `abs(p.y)-height` 上下镜像通道，对比平直柱阵、弯曲柱阵、扭曲飞行隧道和上下双面通道四种空间感。
- 第五阶段在 raymarch 中顺手累计 glow。把靠近发光块的距离转成 `gGlow`，再加入雾、Fresnel、specular 和粉紫调色，观察低成本发光与空间雾如何放大速度和尺度感。
- 最后整理成四层学习路径：平面平铺设计、高度图挤出、空间扭曲、demoscene 材质/雾/发光。它适合数据城市、网格隧道和高速抽象通道，不是语义建筑模型或真实城市生成器。
- 增加 skew grid 调试器。显示 skew/unskew 前后坐标、cell id、四角候选 face、大小 face mask 和局部 UV，帮助读者先在 2D 中理解倾斜平铺。
- 做高度纹理来源面板。纹理灰度、程序 fallback、高度直方图、柱体高度和异常高度 clamp 分别输出，说明结构强依赖 `hm()` 输入。
- 建空间变形剥离。平直高度柱阵、path 弯曲、twist 扭转、上下镜像、最终相机推进五版并排，解释高速通道不是单个柱体动画。
- 做 glow 累积热力图。显示 raymarch 中靠近发光块的位置、`gGlow` 累积量、雾前后和最终高光，说明低成本发光如何嵌入主 march。
- 前端展示建议：提供 skew-grid viewer、heightmap preview、extrusion mode、space-warp stack、glow heatmap、texture dependency 和 demoscene pipeline 提示。

## 其他信息

### 可复用技巧

- 纹理灰度可以直接驱动重复柱体高度，快速生成“数据城市”。
- skew/unskew 坐标比直接旋转单个物体更适合生成倾斜平铺。
- 在 raymarch 循环里累计 glow，可以避免额外的发光 pass。

### 局限

- 几何本质是重复方柱，不是可语义拆分的建筑群。
- 高度依赖输入纹理；换纹理会明显改变结构。
- 代码注释和宏选项很多，后续复用应先抽出 `blocks`、`map`、`trace` 三层。

### 二次复查记录

Warped Extruded Skewed Grid 是“从二维图案到三维飞行通道”的代表样本。它的核心不是复杂建模，而是把一个有秩序的 skewed/pinwheel 平铺转成高度柱，再用相机、扭曲和调色把它包装成早期 demoscene 式空间。教学时应把它放在程序平铺、挤出和空间变形的交叉位置。

`blocks` 是第一层重点。代码先把 `q.xz` skew 到倾斜格子空间，再对四个 corner center 检查两个不同尺寸的方形 face；每个 face 通过 `hm(id)` 从纹理灰度取高度，再经 `opExtrusion` 变成立体 pylon。这个过程说明了一个实用原则：只要平面图案足够有节奏，挤出后就能得到很强的三维信息密度。

`map` 是第二层重点。它先用 `path(p.z)` 弯曲空间，再用 `getTwist(p.z)` 沿 z 扭转，最后 `p.y = abs(p.y) - 1.25` 把一个地面镜像成上下双面通道。这里的“空间被扭曲”比单个物体动画更便宜，也更适合高速飞行镜头。`trace` 在 marching 时顺带累计靠近发光块的 glow，是典型的低成本发光策略。

这篇最适合讲 demoscene 工程取舍：作者注释里反复强调低成本高视觉收益。纹理驱动高度、扭曲相机路径、彩色雾、Fresnel/specular、暗线沟槽和小发光点都不复杂，但组合后产生了强烈的速度和尺度感。学习者应看到“画面复杂度”并不全来自几何复杂度，而来自图案、运动、调色和后处理协同。

### 质量审计记录

这篇应归到“倾斜平铺 / 高度图挤出 / 空间扭曲飞行通道”。本地样张显示上下镜像的柱状城市通道、粉色雾光和大量发光小块；视觉复杂度来自重复方柱、路径扭曲、相机运动和调色，而不是语义建筑模型。

源码依据清楚：`hm()` 从 `iChannel0` 纹理取灰度高度，`skewXY()`/`unskewXY()` 把平面变成倾斜格，`blocks()` 在四个角位生成大小两类 face 并用 `opExtrusion()` 拉成 pylon；`map()` 再用 `path(p.z)` 和 `getTwist(p.z)` 弯曲/扭转整片空间，`p.y = abs(p.y) - 1.25` 形成上下双面。`trace()` 在 raymarch 中顺手累积 `gGlow`，减少额外发光 pass。

教学重点是“2D 图案 -> 高度场 -> SDF 挤出 -> 空间变形 -> demoscene 材质”。它适合和体素边缘、程序城市、网格隧道放在同一专题。源码未见明确标准许可证；知识库应保留结构拆解和思路，不默认标为可直接复用。
