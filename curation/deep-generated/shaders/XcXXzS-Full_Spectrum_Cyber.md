# Full Spectrum Cyber

```yaml
id: XcXXzS
name: Full Spectrum Cyber
author: Kali
source_url: https://www.shadertoy.com/view/XcXXzS
local_folder: assets/love-top-1000/000286-XcXXzS-Full_Spectrum_Cyber
render_sample: artifacts/render-samples/XcXXzS-Full_Spectrum_Cyber.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是粉紫色的赛博蜂巢隧道，墙面布满六边形面板和亮边，中间有镜面球/多面体结构和发光条。整体很亮、很玻璃，像在一条程序生成的科幻通道里高速前进。

## 代码理解

单 Image pass。`path` 定义飞行路径，`de` 是距离估计器。它先把点减去路径偏移，得到沿隧道前进的局部坐标；`hexagon` 和 `hex` 构造墙面的六边形图案，`tcol` 与 `hexpos` 记录当前六边形细节颜色/强度。

中心几何是一个被球面映射的多面体结构。`icosahedronVerts` 找到最接近的二十面体面和顶点，然后在每个三角面内连接六个三分点，形成球面上的六边形线框。`march` 先 raymarch 主体，再对命中法线做反射继续 march 一次，反射路径里叠加 KIFS 式折叠纹理和闪烁线条，生成玻璃/镜面通道效果。

## 重写简介

一个赛博蜂巢隧道 shader：沿路径构造六边形墙面，并在中心放置一个带二十面体球面映射线框的反射物体。主射线与反射射线各 raymarch 一次，叠加 KIFS 折叠纹理、发光格线和粉紫色调，形成高亮的科幻空间。

## 可复用技巧

- 六边形管道可通过“路径局部坐标 + hex distance”快速构建。
- 球面上的多边形线框可以先找到最近多面体面，再在该面内构造边线。
- 一次反射 march 足以给镜面物体和通道增加深度。
- 记录 `hexpos`、`hitbol`、`tcol` 这类全局命中信息，可以在 shading 中区分墙面和中心物体。

## 局限

- 代码大量依赖全局临时变量，纯函数化和模块化难度较高。
- 视觉是强风格化赛博空间，不是物理准确的材质/照明。
- 粉紫色调和反射结构绑定很紧，换主题需要重调整体 palette。

## 二次复查记录

Full Spectrum Cyber 是“六边形通道 + 球面多面体线框 + 一次反射”的复合科幻样本。它不是单一 hex tile 练习，而是把通道、中心镜面物、反射空间和 KIFS 纹理叠在一起，形成高亮赛博飞行感。教学时应拆开成几何、命中状态、反射和调色四层。

通道层由 `path` 和 `de` 控制。点先减去路径偏移，`hexagon(pt.xy, 3.+fparam)` 得到管道墙面距离，`hex(pt.yz)` 记录蜂窝细节和 `tcol`。中心物体则通过 `icosahedronVerts` 找到最近的二十面体面与三个顶点，在该三角面内取六个三分点，再用 `sphereLineAB` 连接成球面六边形线框。

渲染层的特殊点是两段 march。第一段找主命中并累积中心物体 glow；命中后 `dir=reflect(dir,n)`，第二段沿反射方向再次 march。反射命中后把 `pt` 送进 KIFS 式折叠循环生成纹理强度 `m`，再叠加 hexpos 驱动的闪烁格线。一次反射足以让通道和球体互相“看见”，但成本仍控制在单 pass 内。

这篇的可迁移点是“全局命中信息驱动材质”。`hitbol`、`hexpos`、`tcol`、`bcol` 这些变量虽然不够纯函数化，却方便在 shading 中区分墙面、球体、线框和反射内容。重构时应把它们显式变成 hit record，而不是继续依赖全局副作用。

## 后续复查重点

- 教学书中可和 Hexagons - distance、Digital Brain、Warped Grid 组成科幻图案/通道专题。
- 可补“hit record 设计”建议，把全局变量改成结构体。
- 前端标签建议增加 cyber-tunnel、icosahedron-lines、single-bounce-reflection。

## 质量审计记录

审计结论：这篇应归入赛博通道/反射 raymarch 复合案例。截图里的粉紫蜂巢通道、中央多面体线框和镜面深度，都能对应到路径局部坐标、hex 距离函数、二十面体球面线框和一次反射 march。

教学拆分建议按四层讲：第一层是 `path` 把空间变成沿 z 前进的通道；第二层是 hex 网格提供墙面结构和发光细节；第三层是球面二十面体线框作为中心主体；第四层是第一次命中后反射方向继续 march，让主体与通道互相映照。这样学生能看到它不是“一个复杂公式”，而是几个视觉模块叠加。

工程化复用时最值得改的是命中信息管理。源码用 `hitbol`、`hexpos`、`tcol`、`bcol` 等全局状态在距离估计和着色之间传递信息，写 shader art 很快，但教学库中应把它抽象成 hit record，方便迁移到多物体、多材质和调试视图。
