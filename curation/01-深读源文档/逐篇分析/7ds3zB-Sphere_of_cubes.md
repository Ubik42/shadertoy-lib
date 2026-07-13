# Sphere of cubes

```yaml
id: 7ds3zB
name: Sphere of cubes
author: henryseg
source_url: https://www.shadertoy.com/view/7ds3zB
local_folder: assets/love-top-1000/000132-7ds3zB-Sphere_of_cubes
thumbnail: assets/love-top-1000/000132-7ds3zB-Sphere_of_cubes/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_grid_traversal
```

## 简介

Sphere of cubes 是一个用网格穿越算法渲染“球形体素块阵”的小型 ray tracing 样本。它先用解析球体裁剪射线范围，再在规则立方体网格中逐格前进，找到第一个中心落入球体内部的立方体并按命中面轴上色。适合学习 DDA/grid traversal、体素占用判断和无需 SDF 的程序几何求交。

## 视觉理解

Sphere of cubes 是一个把立方体体素阵列裁成球体的几何/ray tracing 教学样本。缩略图里是灰色背景上的完整球形轮廓，球内部由大量小立方体构成，正面能看到红、绿、蓝三种方向色条纹。颜色并不是材质贴图，而是当前命中的立方体面法向轴：命中 x/y/z 方向面时分别写入 RGB 分量。

原始标签包括：raytracing。

原始描述线索：作者说明画面中“圆环”来自球体中规则立方体切片的视觉错觉，代码派生自 Bruno Levy 的 ray tracing tutorial step 1。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为单 Image pass，无外部输入，复杂度 medium。它不是 SDF sphere tracing，而是“包围球求交 + 规则网格 DDA 穿越 + 体素占用判断”的显式 ray tracing。

主要技术归类为：analytic ray tracing、voxel/grid traversal、sphere clipping、procedural geometry、face-axis coloring、cheap contact/edge darkening。

- GLSL 行数：182
- GLSL 字节数：5464
- 主要函数名：`camera`, `launch`, `intersect_sphere`, `step_forward`, `mysmoothstep`, `mainImage`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

核心链路：

- `camera` / `launch` 建立一个传统 pinhole camera，视点固定在球体斜上方，朝向原点。
- `intersect_sphere` 先和半径为 1 的包围球做解析求交，只处理穿过球体的像素。
- `cubeWidth = 1.0/time`，`time = (100+iFrame)/100`，因此帧数越高立方体越细，球面内体素数量逐渐增加。
- 初始命中点用 `round(point/cubeWidth)*cubeWidth` 对齐到最近体素中心。
- `step_forward` 是核心 DDA：分别算射线到当前体素 x/y/z 三个出口面的参数，选择最近的出口，推进到相邻体素。
- 体素是否为实心只看 `length(roundpoint) < cubesRad`。中心落在球内的体素保留，外部体素跳过。
- 命中实心体素时，用穿出的坐标轴 `coord` 决定 RGB 颜色，所以球面呈现三组相互交错的方向色条纹。
- 邻居体素检测和 `mysmoothstep` 只做局部变暗，近似表现相邻立方体贴合处的遮挡。

### 教学拆解建议

- 可作为“网格 DDA / voxel traversal”检索入口，和 jump flooding、heightfield traversal、voxel terrain 类 shader 建立关联。
- 如果后续做改写，可把 `length(roundpoint) < cubesRad` 替换成任意 occupancy 函数，保留相同穿越框架。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：相机射线与解析几何求交、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。

学习说明：

Sphere of cubes 是一个用网格穿越算法渲染“球形体素块阵”的小型 ray tracing 样本。它先用解析球体裁剪射线范围，再在规则立方体网格中逐格前进，找到第一个中心落入球体内部的立方体并按命中面轴上色。适合学习 DDA/grid traversal、体素占用判断和无需 SDF 的程序几何求交。

学习要点：
- 对规则体素世界，DDA 穿越比逐步 raymarch 更直接，步数和穿过的 cell 数相关。
- 先用包围球求出 t/max_t，可以把网格遍历限制在物体附近。
- 用命中面轴直接编码颜色，适合做几何调试和教学可视化。
- 体素邻居查询可以作为廉价 AO/接缝暗化，不必引入完整光照模型。

练习方向：
- 先用解析包围球求出 ray 进入/离开区间，只在区间内做 voxel traversal，避免全屏无意义走格。这个包围球不是最终视觉，而是加速结构：视线如果不穿过球体，就不需要遍历任何体素；穿过球体后也只在 `[tEnter,tExit]` 范围内推进。
- 用 `round(point/cubeWidth)*cubeWidth` 把初始点对齐到最近体素中心，并显示当前 cell center。理解 cell center、cell boundary 和 ray position 的区别是 DDA 的基础。建议先把每个格子的中心画成彩色点，再让相机旋转，确认格子在世界空间中稳定。
- 实现 `step_forward`：计算到 x/y/z 三个 voxel 出口面的距离，选择最近轴推进，并返回穿出的坐标轴。这个轴信息可以直接用于调试着色：x 面红、y 面绿、z 面蓝。和 SDF sphere tracing 不同，DDA 每次跨过一个网格单元，步长由网格边界决定，而不是由距离场决定。
- 用 `length(cellCenter)<radius` 判断二值占用，再替换成噪声、迷宫或任意 occupancy 函数，复用同一 DDA 框架。二值球只是最小例子；真正有用的是“只要能回答当前 cell 是否占用，就能渲染任意体素结构”。可以扩展成体素地形、破碎物、城市块、低分辨率模型或程序迷宫。
- 用命中轴输出 RGB 调试色，并加入邻居体素查询做廉价接缝暗化，区分几何 traversal 与光照包装。邻居查询可以模拟 AO 或缝隙阴影，让立方体球看起来更有体积。但要记住视觉立体感主要来自命中面法线、边缘暗化和颜色包装；核心算法仍是规则网格的 DDA 遍历。
- 增加 DDA step list。对选中像素列出每一步的 cell center、三轴出口 t、选择轴、是否占用和累计步数，直接展示“穿过哪些格子”。
- 做包围体裁剪图。显示 sphere `tEnter/tExit`、进入点、退出点和实际 traversal 区间，说明包围球是加速/限制范围，不是被直接绘制的表面。
- 建 occupancy 函数替换面板。球体、噪声块、棋盘、空洞球壳、迷宫五种占用规则共用同一 DDA，帮助学习网格遍历与内容生成解耦。
- 做步数/体素尺寸扫描。`cubeWidth`、最大步数、漏穿风险和画面细度并排，解释为什么体素越细不一定越稳。
- 前端展示建议：提供 voxel DDA inspector、axis-color legend、occupancy rule switcher、bounding-sphere interval view、step budget heatmap 和 tutorial-source note。

## 其他信息

### 可复用技巧

- 对规则体素世界，DDA 穿越比逐步 raymarch 更直接，步数和穿过的 cell 数相关。
- 先用包围球求出 `t/max_t`，可以把网格遍历限制在物体附近。
- 用命中面轴直接编码颜色，适合做几何调试和教学可视化。
- 体素邻居查询可以作为廉价 AO/接缝暗化，不必引入完整光照模型。

### 局限

- 这是解析几何教学，不是物理材质或真实体素渲染器。
- 循环最多 50 步，体素过细或视角改变后可能漏穿复杂路径。
- 只有包围球内的二值占用，没有法线连续性、软阴影或真实光照。
- 原始代码派生自外部 tutorial，复用时应保留来源链路。
- no external media dependency detected

### 二次复查记录

这条应放在“体素网格 traversal 的最小几何样本”章节。它先用 `intersect_sphere()` 和单位包围球求出射线进入/离开范围，再只在这段范围里做规则网格 DDA。这样教学者可以清楚看到：包围体裁剪负责限定工作范围，DDA 负责逐 cell 前进，占用函数负责决定哪些 cell 可见。

`step_forward()` 是核心。它计算当前点到 x/y/z 三个体素出口面的参数，选择最小轴推进，并更新 `roundpoint` 到相邻体素中心。命中判断只是 `length(roundpoint) < cubesRad`，也就是“体素中心是否位于球内”。这比 SDF sphere tracing 更接近 voxel engine 的思路。

颜色按 `coord` 轴写 RGB，是很好的调试可视化：命中 x/y/z 面会显示不同颜色，球面上出现的环状错觉来自规则立方体切片和观察角度。改写时可以保留 DDA 框架，把 occupancy 换成噪声体、迷宫、稀疏 voxel 模型或距离场阈值。

### 质量审计记录

审计结论：这是规则体素网格 DDA traversal 的最小几何教学样本，源码没有明确统一许可证且派生自外部 ray tracing tutorial。它应放在 geometry.voxel-grid / grid traversal basics 节点，而不是 SDF sphere tracing 或材质案例。

教学拆解应按四个阶段讲：先用 `intersect_sphere` 得到包围球内的 ray 区间；再把进入点对齐到体素中心；`step_forward` 计算到 x/y/z 三个 voxel 出口面的距离并选择最近轴推进；最后用 `length(roundpoint)<cubesRad` 判断当前 cell 是否属于球体。命中面轴 `coord` 直接映射为 RGB，非常适合展示 DDA 穿越的当前出口方向。

质量边界：它是二值 occupancy 教学，不是完整 voxel renderer；步数上限和体素细度会影响命中完整性。手册中应把它和 `Outline #1: Voxel tunnel` 对照：一个是包围球内体素占用，一个是沿隧道的体素化 SDF。
