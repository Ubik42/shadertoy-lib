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

## 简介

一个四面体 simplex Truchet 管道 shader。它把空间划分为 tetrahedral tiles，在每个 tile 中随机配对面/边并放置两段 torus 管，附加螺栓、triplanar bump、软阴影和 AO，形成无限金属管道隧道。

## 视觉理解

截图是黑暗隧道中密集缠绕的金属管道。管道在空间中像随机连接的 Truchet 花纹，表面有螺纹和螺栓，整体带 sepia 金属色和强阴影。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，核心是 3D simplex/tetrahedral Truchet pattern。作者注释解释得很清楚：把空间拆成 packed tetrahedrons，每个四面体有四个面，取两对面中心，用管道连接，类似立方体 Truchet tile 换成四面体版本。

`simplexTruchet(p)` 先用 simplex noise 常见的 skew/unskew 方式把 cubic grid 分解成四面体。`i1`/`i2` 判断点落在哪个 tetrahedron，并生成四个顶点 `p0..p3`。每个 tetrahedron 用 `hash31` 得到随机值，按三种排列重排顶点，相当于随机旋转 tile。

每个 tile 生成两段 torus 管。对于一对顶点 `t0,t1`，代码取边中点作为 torus center，用 `basis(normalize(t0-t1))` 构造局部正交基，把点变换到 torus 坐标，再调用 `tor(q, rad, rad2)`。`tor` 除了基础环面距离，还在环上按角度重复 6 个 hex bolt，并返回 torus 与 bolt 两个距离，`objID` 用于后续分材质。

`map` 对管道整体应用随 z 变化的 `path(p.z)` 扰动，让相机沿弯曲隧道前进。`trace` 做 96 步 raymarch；`getNormal` 同时估计法线和 edge 强度；`bumpMap` 用 triplanar texture 做微表面扰动。`doColor` 组合 soft shadow、AO、diffuse、specular、fresnel、fake environment map、edge darkening 和距离雾。

### 教学拆解建议

- 标签建议：simplex grid、tetrahedral Truchet、torus tubing、bolt detail、triplanar bump、metal tunnel。
- 手册中建议先解释四面体剖分，再解释两对顶点如何转成 torus 管。
- 可和 Maze Lattice 区分：Maze 偏 cell hash 方管，本条偏 simplex/tetrahedral 曲管。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个四面体 simplex Truchet 管道 shader。它把空间划分为 tetrahedral tiles，在每个 tile 中随机配对面/边并放置两段 torus 管，附加螺栓、triplanar bump、软阴影和 AO，形成无限金属管道隧道。

学习要点：
- 这篇是 3D simplex/tetrahedral Truchet 管道：simplex 剖分被用作空间 tiling，而不只是噪声。
- `simplexTruchet` 用 skew/unskew 和 `i1/i2` 判断当前点落在哪个 tetrahedron。
- 每个 tetrahedron 的四个顶点会被 hash 随机重排，决定 Truchet tile 的连接方式。
- 两对顶点各生成一段 torus 管，边中点作为 torus center，局部 `basis(normalize(t0-t1))` 对齐任意连接方向。
- `tor` 同时返回主管和 bolt 距离，`objID` 保留主管/螺栓材质差异。
- `path(p.z)` 弯曲飞行空间，`getNormal` 的 edge/curvature、triplanar bump、AO 和 soft shadow 完成金属隧道包装。
- 它比 2D/立方体 Truchet 难，适合在掌握基础 Truchet 后学习。

练习方向：
- 先实现 simplex/tetrahedral cell 可视化，用颜色显示当前点落在哪个 tetrahedron，并在切片图里标出四个顶点。这个阶段只研究 skew/unskew、`i1/i2` 和 cell id，不急着生成管道。
- 用 hash 重排四个顶点，画出三种可能的配对连接，并把连接线投影到调试切片或简化 3D 视图里。目标是理解随机性改变的是 tile 的拓扑连接方式，而不是简单改变颜色。
- 写一个标准 torus SDF，再用 `basis(normalize(t0-t1))` 把 torus 对齐到任意顶点对方向。练习时先只放一根管，确认中心点、半径和局部坐标都正确，再恢复每个 tetrahedron 的两根管。
- 加入 bolt 距离和 `objID`，分别渲染主管、螺栓和空背景材质。把距离场返回值拆成多个通道输出，可以帮助理解为什么复杂 SDF 场景需要同时保存最近距离和物体身份。
- 单独调试 `getNormal` 的 edge/curvature 输出，再接入 triplanar bump、AO、soft shadow 和 Fresnel。这样能看清几何细节、纹理微表面和金属光照各自负责哪一层可信度。
- 最后加入 `path(p.z)` 弯曲空间、飞行相机和距离雾，形成完整金属 Truchet 隧道。做一版关闭 path 的直隧道对照，说明空间弯曲如何增加运动镜头的复杂度。
- 增加 simplex cell 构造图。显示 skew/unskew 前后坐标、`i1/i2` 判断、四面体顶点和当前 cell id，先把非立方 tiling 讲清楚。
- 做顶点配对面板。每个 tetrahedron 的四个顶点、hash 重排、两对连接、torus center 和局部 basis 逐项可视化，解释随机性改变的是连接拓扑。
- 建 torus/bolt 分离视图。主管距离、bolt 距离、`objID`、材质选择和螺栓重复角度分别输出，避免小配件和主管混成一团。
- 做材质包装剥离。白模管道、edge/curvature、triplanar bump、soft shadow/AO、金属 Fresnel、distance fog 六层逐项开关，区分几何难点与渲染包装。
- 前端展示建议：提供 simplex cell viewer、pairing topology、torus basis debug、bolt/id layers、path bend compare 和高阶 Truchet 前置提示。

## 其他信息

### 可复用技巧

- Simplex grid 不只适合噪声，也可作为 3D Truchet tile 的空间剖分。
- 对四面体边/面构造局部 basis，可把标准 torus 对齐到任意 tile 连接。
- 距离函数返回主物体和小配件的分离距离，方便保留 object id 做材质。
- edge/curvature 估计可直接用于金属边缘压暗，增强管道细节。

### 局限

- 四面体几何推导较专门，直接改 tile 连接关系需要重新验证。
- 大量 texture、shadow、AO 和 bump 采样让单 pass 成本偏高。
- 作者注释提到动画版本存在边界问题，当前版本主要是飞行相机。

### 二次复查记录

这条应放进“3D Truchet 与非立方剖分：simplex/tetrahedral tile、torus 管道和金属表面”章节。`simplexTruchet` 不是普通 cube repeat，而是用 simplex noise 的 skew/unskew 思路把空间拆成 packed tetrahedrons，通过 `i1/i2` 判断当前点落在哪个四面体。

每个 tetrahedron 的随机性来自 `hash31`。随机值决定四个顶点的重排，也就是 Truchet tile 的连接方式。两对顶点各生成一段 torus 管：代码取边中点作为 torus center，用 `basis(normalize(t0-t1))` 对齐局部坐标，再调用 `tor(q, rad, rad2)` 得到管道和 bolt 距离，`objID` 记录主管/螺栓材质。

渲染侧是完整硬表面包装：`path(p.z)` 让空间随飞行路径弯曲，`getNormal` 同时估计 edge/curvature，`bumpMap` 做三平面纹理扰动，`doColor` 组合 AO、soft shadow、specular、Fresnel、fake env 和边缘暗化。手册中应强调它是“复杂空间剖分 + 标准材质管线”的案例。

### 质量审计记录

审计结论：这是一个 3D simplex/tetrahedral Truchet 管道案例，源码没有明确统一许可证。它的价值在于把 simplex 剖分从噪声算法扩展成空间 tiling，再用 torus 管和金属材质包装成隧道。

教学拆解应先讲 `simplexTruchet` 如何通过 skew/unskew 和 `i1/i2` 找到当前 tetrahedron，再讲 hash 如何随机重排四个顶点，形成不同连接。两对顶点各自生成 torus 管，局部 basis 把标准 torus 对齐到任意边/面方向，`tor` 同时返回主管和 bolt 距离并写 `objID`。

质量边界：四面体连接推导专门，材质/阴影/bump 成本高；不适合作为入门 Truchet。手册中应先让读者掌握 2D/立方体 Truchet，再进入本条。
