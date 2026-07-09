# sphere intersect pub

```yaml
id: XsfBRH
name: sphere intersect pub
author: nt4t
source_url: https://www.shadertoy.com/view/XsfBRH
local_folder: assets/love-top-1000/000152-XsfBRH-sphere_intersect_pub
render_sample: artifacts/render-samples/XsfBRH-sphere_intersect_pub.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底中的红色发光球体。球面像熔岩或风暴表面，左侧有红色粒子/流体尾迹，整体亮度偏低但主体清楚。

## 代码理解

单 Image pass，依赖一个噪声/纹理输入。`RSph` 是解析 ray-sphere intersection，返回射线击中球体的距离；`cube` 是未启用的 AABB intersect。主函数设定绕原点的相机，用 `RSph` 命中一个随时间轻微移动、半径受纹理扰动的球。

命中后根据球面 normal 反射视线，先用 `background` 生成红色多光源环境。随后用 `snow(nml.xy)` 采样球面局部坐标，`snow` 内部沿伪体积步进累积 `wind(p)`。`wind` 把点按球体附近距离做径向扰动，再用 `abs(fract(...)-.5)` 和多轮 `p=abs(p)/dot(p,p)-fractparam` 生成类似 fractal flow 的热流纹理。

后面的条件分支把 `snoise` 加到红/蓝通道，并根据 normal xy 范围裁出球面中心区域和局部红斑。最终得到一个红色、带湍流发光纹理的球体。

## 重写简介

一个解析球体交点加 procedural 热流纹理的 shader。球体本身用 `RSph` 命中，表面颜色来自沿 normal 坐标采样的 fractal wind/snow 噪声，背景用红色高光环境增强反射。

## 可复用技巧

- 简单球体不必 raymarch，解析交点更便宜且法线直接可得。
- 把球面 normal 的 xy 当二维纹理坐标，可以快速做行星/熔岩表面。
- `abs(p)/dot(p,p)-c` 这类折叠迭代适合制造热流/等离子体纹理。

## 局限

- 代码里保留较多实验分支和注释，结构不够干净。
- 纹理输入参与噪声强度，本地缺失或替换纹理会明显改变外观。
- 光照和表面物理都很经验化，更像 procedural texture demo。

## 二次复查记录

这篇适合放在“解析几何交点 + 程序表面纹理”的章节。它的球体不是 raymarch 出来的，而是 `RSph` 直接求射线和球的解析交点，所以命中距离和法线都很便宜。复杂度主要转移到表面颜色：命中后用 normal 的 xy 坐标采样 `snow`/`wind` 这套热流纹理，把一个简单球包装成熔岩或能量体。

`wind(p)` 是纹理核心。它先按球附近距离做径向扰动，再反复执行 `p = abs(p) / dot(p,p) - fractparam`，制造折叠分形感；`snow(uv)` 又沿伪体积方向累积多层 `wind`，得到像热流或粒子尾迹的亮度。学习时可以把几何和纹理完全拆开：球体部分是解析相交教程，热流部分是 domain folding 纹理教程。

它也提醒一个常见问题：强视觉主体不一定意味着复杂几何。这里的球几乎是最简单的三维解析体，画面吸引力来自表面信号、反射背景和红色调色。适合作为“何时不需要 raymarch”的案例，和 SDF 球体、体积球、行星云图案例并排讲。

## 后续复查重点

- 写一个纯解析球 + normal uv 的最小版本，再逐步加入 `wind` 和反射背景。
- 标注噪声纹理输入对外观的影响，避免把它误判为完全无输入程序纹理。
- 和行星/熔岩球 shader 合并比较：解析交点、表面坐标、体积壳层的区别。

## 质量审计记录

审计结论：这是解析球相交与程序表面纹理组合案例，源码没有明确统一许可证。它应放在“何时不需要 raymarch”的几何入门后段，用简单解析体承载复杂表面信号。

教学拆解应先把 `RSph` 单独讲清楚：球命中距离和法线可以解析得到，成本低且稳定。随后再讲 normal.xy 如何作为表面坐标进入 `snow/wind`，通过折叠迭代和伪体积累积形成热流纹理，最后用红色背景和反射增强能量体观感。

质量边界：外观依赖噪声/纹理输入和经验调色，代码含实验分支；它不是物理行星或体积火球。手册中应把几何交点与程序纹理拆成两个可独立复用的小节。
