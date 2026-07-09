# Simplex Truchet Tubing

```yaml
id: XsffWj
name: Simplex Truchet Tubing
author: Shane
source_url: https://www.shadertoy.com/view/XsffWj
local_folder: assets/love-top-1000/000158-XsffWj-Simplex_Truchet_Tubing
render_sample: artifacts/render-samples/XsffWj-Simplex_Truchet_Tubing.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑暗隧道中密集缠绕的金属管道。管道在空间中像随机连接的 Truchet 花纹，表面有螺纹和螺栓，整体带 sepia 金属色和强阴影。

## 代码理解

单 Image pass，核心是 3D simplex/tetrahedral Truchet pattern。作者注释解释得很清楚：把空间拆成 packed tetrahedrons，每个四面体有四个面，取两对面中心，用管道连接，类似立方体 Truchet tile 换成四面体版本。

`simplexTruchet(p)` 先用 simplex noise 常见的 skew/unskew 方式把 cubic grid 分解成四面体。`i1`/`i2` 判断点落在哪个 tetrahedron，并生成四个顶点 `p0..p3`。每个 tetrahedron 用 `hash31` 得到随机值，按三种排列重排顶点，相当于随机旋转 tile。

每个 tile 生成两段 torus 管。对于一对顶点 `t0,t1`，代码取边中点作为 torus center，用 `basis(normalize(t0-t1))` 构造局部正交基，把点变换到 torus 坐标，再调用 `tor(q, rad, rad2)`。`tor` 除了基础环面距离，还在环上按角度重复 6 个 hex bolt，并返回 torus 与 bolt 两个距离，`objID` 用于后续分材质。

`map` 对管道整体应用随 z 变化的 `path(p.z)` 扰动，让相机沿弯曲隧道前进。`trace` 做 96 步 raymarch；`getNormal` 同时估计法线和 edge 强度；`bumpMap` 用 triplanar texture 做微表面扰动。`doColor` 组合 soft shadow、AO、diffuse、specular、fresnel、fake environment map、edge darkening 和距离雾。

## 重写简介

一个四面体 simplex Truchet 管道 shader。它把空间划分为 tetrahedral tiles，在每个 tile 中随机配对面/边并放置两段 torus 管，附加螺栓、triplanar bump、软阴影和 AO，形成无限金属管道隧道。

## 可复用技巧

- Simplex grid 不只适合噪声，也可作为 3D Truchet tile 的空间剖分。
- 对四面体边/面构造局部 basis，可把标准 torus 对齐到任意 tile 连接。
- 距离函数返回主物体和小配件的分离距离，方便保留 object id 做材质。
- edge/curvature 估计可直接用于金属边缘压暗，增强管道细节。

## 局限

- 四面体几何推导较专门，直接改 tile 连接关系需要重新验证。
- 大量 texture、shadow、AO 和 bump 采样让单 pass 成本偏高。
- 作者注释提到动画版本存在边界问题，当前版本主要是飞行相机。

## 二次复查记录

这条应放进“3D Truchet 与非立方剖分：simplex/tetrahedral tile、torus 管道和金属表面”章节。`simplexTruchet` 不是普通 cube repeat，而是用 simplex noise 的 skew/unskew 思路把空间拆成 packed tetrahedrons，通过 `i1/i2` 判断当前点落在哪个四面体。

每个 tetrahedron 的随机性来自 `hash31`。随机值决定四个顶点的重排，也就是 Truchet tile 的连接方式。两对顶点各生成一段 torus 管：代码取边中点作为 torus center，用 `basis(normalize(t0-t1))` 对齐局部坐标，再调用 `tor(q, rad, rad2)` 得到管道和 bolt 距离，`objID` 记录主管/螺栓材质。

渲染侧是完整硬表面包装：`path(p.z)` 让空间随飞行路径弯曲，`getNormal` 同时估计 edge/curvature，`bumpMap` 做三平面纹理扰动，`doColor` 组合 AO、soft shadow、specular、Fresnel、fake env 和边缘暗化。手册中应强调它是“复杂空间剖分 + 标准材质管线”的案例。

## 后续复查重点

- 标签建议：simplex grid、tetrahedral Truchet、torus tubing、bolt detail、triplanar bump、metal tunnel。
- 手册中建议先解释四面体剖分，再解释两对顶点如何转成 torus 管。
- 可和 Maze Lattice 区分：Maze 偏 cell hash 方管，本条偏 simplex/tetrahedral 曲管。

## 质量审计记录

审计结论：这是一个 3D simplex/tetrahedral Truchet 管道案例，源码没有明确统一许可证。它的价值在于把 simplex 剖分从噪声算法扩展成空间 tiling，再用 torus 管和金属材质包装成隧道。

教学拆解应先讲 `simplexTruchet` 如何通过 skew/unskew 和 `i1/i2` 找到当前 tetrahedron，再讲 hash 如何随机重排四个顶点，形成不同连接。两对顶点各自生成 torus 管，局部 basis 把标准 torus 对齐到任意边/面方向，`tor` 同时返回主管和 bolt 距离并写 `objID`。

质量边界：四面体连接推导专门，材质/阴影/bump 成本高；不适合作为入门 Truchet。手册中应先让读者掌握 2D/立方体 Truchet，再进入本条。
