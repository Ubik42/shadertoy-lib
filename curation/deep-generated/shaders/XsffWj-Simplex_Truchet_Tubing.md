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
