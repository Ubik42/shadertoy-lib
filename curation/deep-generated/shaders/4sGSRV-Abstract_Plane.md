# Abstract Plane

```yaml
id: 4sGSRV
name: Abstract Plane
author: Shane
source_url: https://www.shadertoy.com/view/4sGSRV
local_folder: assets/love-top-1000/000207-4sGSRV-Abstract_Plane
render_sample: artifacts/render-samples/4sGSRV-Abstract_Plane.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是贴近地面的抽象低多边形平面，灰白碎片为主，夹杂红色和蓝色块，表面带粗糙凹凸和强高光。它像一片由随机 3D tile 切出来的晶体/岩面，而不是自然地形。

## 代码理解

这是单 pass raymarch。`drawObject` 对重复域内的局部坐标做距离度量，`cellTile` 在同一 tile 里放四个变换后的 object，然后取最大/次大与最小/次小差值，得到类似二阶 Voronoi 的 beveled 区域边界。`cellTileColor` 复用同样逻辑，根据最近 object id 给局部区域染红或保持灰色。

`map` 把这个 tile 值作为扰动叠到一个沿 z 前进的 warped plane 上。命中后用中心差分 normal、tri-planar texture、texture bump、AO、曲率阴影、两个跟随相机的点光和伪 environment map 合成。相机沿 `path(z)` 正弦曲线前进，所以平面像不断向前铺开。

## 重写简介

一个随机 3D tile 抽象地表 shader。它在重复空间里用四个局部形状做二阶距离差，生成带倒角的 Voronoi/晶体块，再把它作为高度扰动铺到弯曲平面上，叠加 triplanar 纹理、bump、AO、曲率阴影和假环境反射。

## 可复用技巧

- 二阶距离差可以快速得到 beveled tile/晶体边界，比单纯最近点 Voronoi 更有厚度。
- 同一 tile 函数既可返回高度，也可返回 cell id 做局部配色。
- 伪环境映射不一定采 cubemap；把反射方向送入同类 3D 函数也能给抽象材质补光。

## 局限

- 依赖一张纹理做 triplanar bump/color。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这条应作为“二阶距离差 / 抽象地表材质”的案例。作者注释里明确说核心是对随机 3D tile 做 second order distance checks，再把结果加到 warped plane 上。`cellTile` 并不取最近点本身，而是计算几组局部 object 的最小、次小关系，用“次近 - 最近”得到 beveled Voronoi 式区域边界，因此表面有晶体块的厚度和切面感。

一个重要教学点是同一套 tile 逻辑被复用两次：`map` 用 `(.5-cellTile(p))*1.5` 作为高度扰动，`cellTileColor` 用最近 object id 给某些区域染红。这样“几何高度”和“局部配色”共享同一个空间划分，画面不会出现颜色和形状脱节。

shading 部分展示了抽象场景如何补可信度：triplanar 纹理给表面粗糙度，texture bump 增加微法线，curve/cellTile 充当便宜缝隙阴影，两个跟随路径的点光提供高光，`envMap(reflect(rd,sn))` 用伪环境映射补反射。它适合放在 Voronoi/tiling 之后，作为“程序分区如何变成材质表面”的进阶。

## 后续复查重点

- 标签建议：二阶距离差、beveled Voronoi、抽象平面、triplanar bump、伪环境映射、路径相机。
- 教学中应强调它不是自然地形，而是 tile-based abstract surfacing。
- 可与普通 Voronoi、cellular bump、crystal surface 案例建立索引。

## 质量审计记录

审计结论：这篇应归入 second-order tile surfacing / beveled Voronoi heightfield / abstract triplanar material plane。它不是自然地形，而是把随机 3D tile 的二阶距离差铺到 warped plane 上形成晶体/碎片表面。

教学手册中建议重点讲 `cellTile` 的二阶差：四个 `drawObject` 经过局部旋转/变换后得到距离集合，`min(v.z,v.w)-min(v.x,v.y)` 近似“次近 - 最近”的 beveled Voronoi 边界；同一套逻辑在 `map` 中作为高度扰动 `(.5-cellTile(p))*1.5`，在 `cellTileColor` 中作为局部颜色 id。shading 通过 triplanar 纹理、`texBump`、AO、`curve` 缝隙阴影、两盏跟随相机的点光和伪 `envMap` 补可信度。

质量边界：源码未见明确许可证，依赖一张纹理。学习书中应把它放在 Voronoi/cellular surfacing 之后，强调它是 tile-based abstract surfacing，不是地貌模拟或传统高度图地形。
