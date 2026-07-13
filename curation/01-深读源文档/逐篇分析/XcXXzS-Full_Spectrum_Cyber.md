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

## 简介

一个赛博蜂巢隧道 shader：沿路径构造六边形墙面，并在中心放置一个带二十面体球面映射线框的反射物体。主射线与反射射线各 raymarch 一次，叠加 KIFS 折叠纹理、发光格线和粉紫色调，形成高亮的科幻空间。

## 视觉理解

截图是粉紫色的赛博蜂巢隧道，墙面布满六边形面板和亮边，中间有镜面球/多面体结构和发光条。整体很亮、很玻璃，像在一条程序生成的科幻通道里高速前进。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`path` 定义飞行路径，`de` 是距离估计器。它先把点减去路径偏移，得到沿隧道前进的局部坐标；`hexagon` 和 `hex` 构造墙面的六边形图案，`tcol` 与 `hexpos` 记录当前六边形细节颜色/强度。

中心几何是一个被球面映射的多面体结构。`icosahedronVerts` 找到最接近的二十面体面和顶点，然后在每个三角面内连接六个三分点，形成球面上的六边形线框。`march` 先 raymarch 主体，再对命中法线做反射继续 march 一次，反射路径里叠加 KIFS 式折叠纹理和闪烁线条，生成玻璃/镜面通道效果。

### 教学拆解建议

- 教学书中可和 Hexagons - distance、Digital Brain、Warped Grid 组成科幻图案/通道专题。
- 可补“hit record 设计”建议，把全局变量改成结构体。
- 前端标签建议增加 cyber-tunnel、icosahedron-lines、single-bounce-reflection。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。

学习说明：

一个赛博蜂巢隧道 shader：沿路径构造六边形墙面，并在中心放置一个带二十面体球面映射线框的反射物体。主射线与反射射线各 raymarch 一次，叠加 KIFS 折叠纹理、发光格线和粉紫色调，形成高亮的科幻空间。

学习要点：
- 六边形管道可通过“路径局部坐标 + hex distance”快速构建。
- 球面上的多边形线框可以先找到最近多面体面，再在该面内构造边线。
- 一次反射 march 足以给镜面物体和通道增加深度。
- 记录 hexpos、hitbol、tcol 这类全局命中信息，可以在 shading 中区分墙面和中心物体。

练习方向：
- 第一阶段建立路径通道。用 `path` 把空间变成沿 z 前进的局部通道坐标，再用 hex distance 做六边形蜂巢通道，输出 `hexpos/tcol` 调试色。
- 第二阶段拆 hex 墙面。单独显示通道半径、hex cell id、墙面边界、发光格线和路径弯曲，确认赛博通道的骨架成立。
- 第三阶段做中心多面体线框。找到最近二十面体三角面和顶点，在三角面内构造三分点，再用球面线段连接成六边形/三角混合线框。
- 第四阶段整理命中记录。主 raymarch 先只找通道和中心物体命中，输出灰模、hit id、距离和法线，把全局 `hitbol/hexpos/tcol/bcol` 改写成显式 hit record。
- 第五阶段加入一次反射。第一次命中后沿 `reflect(dir,n)` 做二次 march，让通道、球面线框和镜面物体互相映照，对比关闭反射时的空间深度损失。
- 第六阶段恢复 KIFS 纹理。把反射命中点送入 KIFS 折叠纹理，叠加闪烁格线、glow、粉紫 palette 和后期 bloom。
- 第七阶段做模块开关。分别关闭中心物体、hex 通道、反射、KIFS 纹理、glow，观察 full spectrum cyber 读感由哪些层组成。
- 第八阶段写工程边界。明确它是风格化赛博通道，不是物理准确镜面渲染；教学库中应优先重构 hit record，避免全局状态污染。
- 增加 hit record 重构图。把 `hitbol/hexpos/tcol/bcol` 这类全局变量映射成显式结构字段，说明距离函数如何把材质和命中信息传给着色层。
- 做 hex tunnel layer panel。显示路径偏移、hex wall distance、cell id、line glow、墙面/中心体 id 和色彩强度，先把通道骨架从反射/调色中拆出来。
- 建二十面体线框调试。显示最近面、三个顶点、三分点、球面线段距离和最终线框 mask，解释中心物体的几何来源。
- 做反射/KIFS 分离对照。关闭反射只看直视通道，开启反射但关闭 KIFS，最后开启 KIFS 纹理和 glow，逐层观察赛博复杂度如何增加。
- 前端展示建议：提供 hit record、hex tunnel、icosahedron lines、reflection pass、KIFS texture、module toggles 和全局状态改写提示。

## 其他信息

### 可复用技巧

- 六边形管道可通过“路径局部坐标 + hex distance”快速构建。
- 球面上的多边形线框可以先找到最近多面体面，再在该面内构造边线。
- 一次反射 march 足以给镜面物体和通道增加深度。
- 记录 `hexpos`、`hitbol`、`tcol` 这类全局命中信息，可以在 shading 中区分墙面和中心物体。

### 局限

- 代码大量依赖全局临时变量，纯函数化和模块化难度较高。
- 视觉是强风格化赛博空间，不是物理准确的材质/照明。
- 粉紫色调和反射结构绑定很紧，换主题需要重调整体 palette。

### 二次复查记录

Full Spectrum Cyber 是“六边形通道 + 球面多面体线框 + 一次反射”的复合科幻样本。它不是单一 hex tile 练习，而是把通道、中心镜面物、反射空间和 KIFS 纹理叠在一起，形成高亮赛博飞行感。教学时应拆开成几何、命中状态、反射和调色四层。

通道层由 `path` 和 `de` 控制。点先减去路径偏移，`hexagon(pt.xy, 3.+fparam)` 得到管道墙面距离，`hex(pt.yz)` 记录蜂窝细节和 `tcol`。中心物体则通过 `icosahedronVerts` 找到最近的二十面体面与三个顶点，在该三角面内取六个三分点，再用 `sphereLineAB` 连接成球面六边形线框。

渲染层的特殊点是两段 march。第一段找主命中并累积中心物体 glow；命中后 `dir=reflect(dir,n)`，第二段沿反射方向再次 march。反射命中后把 `pt` 送进 KIFS 式折叠循环生成纹理强度 `m`，再叠加 hexpos 驱动的闪烁格线。一次反射足以让通道和球体互相“看见”，但成本仍控制在单 pass 内。

这篇的可迁移点是“全局命中信息驱动材质”。`hitbol`、`hexpos`、`tcol`、`bcol` 这些变量虽然不够纯函数化，却方便在 shading 中区分墙面、球体、线框和反射内容。重构时应把它们显式变成 hit record，而不是继续依赖全局副作用。

### 质量审计记录

审计结论：这篇应归入赛博通道/反射 raymarch 复合案例。截图里的粉紫蜂巢通道、中央多面体线框和镜面深度，都能对应到路径局部坐标、hex 距离函数、二十面体球面线框和一次反射 march。

教学拆分建议按四层讲：第一层是 `path` 把空间变成沿 z 前进的通道；第二层是 hex 网格提供墙面结构和发光细节；第三层是球面二十面体线框作为中心主体；第四层是第一次命中后反射方向继续 march，让主体与通道互相映照。这样学生能看到它不是“一个复杂公式”，而是几个视觉模块叠加。

工程化复用时最值得改的是命中信息管理。源码用 `hitbol`、`hexpos`、`tcol`、`bcol` 等全局状态在距离估计和着色之间传递信息，写 shader art 很快，但教学库中应把它抽象成 hit record，方便迁移到多物体、多材质和调试视图。
