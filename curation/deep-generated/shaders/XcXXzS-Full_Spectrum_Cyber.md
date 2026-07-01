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

