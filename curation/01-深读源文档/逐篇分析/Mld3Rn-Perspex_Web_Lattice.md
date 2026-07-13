# Perspex Web Lattice

```yaml
id: Mld3Rn
name: Perspex Web Lattice
author: Shane
source_url: https://www.shadertoy.com/view/Mld3Rn
local_folder: assets/love-top-1000/000602-Mld3Rn-Perspex_Web_Lattice
render_sample: artifacts/render-samples/Mld3Rn-Perspex_Web_Lattice.png
deep_status: reviewed_visual_and_code_voronoi_heightfield_perspex_quality
```

## 简介

一个二阶 Voronoi 高度场晶格 shader。它把 Voronoi 变形为起伏的网状 web lattice，通过 raymarch 命中高度表面，再用差分法线、边缘遮蔽、三平面纹理和假环境映射做出红蓝透明塑料/玻璃质感。适合学习 Voronoi 图案立体化、height-map raymarch 和程序材质组合。

## 视觉理解

本地截图可信。画面是近距离的黑色网状晶格，格子里像嵌着红蓝透明塑料/玻璃片，有强烈反射、折射感和边缘阴影。它看起来像 3D 结构，但几何本质来自高度场/Voronoi。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入一张 texture 作为表面纹理/环境素材。作者注释说明核心是 raymarched second-order Voronoi。`Voronoi` 计算二阶 Voronoi 值；`heightMap` 对 Voronoi 值做变形，得到黑色 web lattice 和内部彩色面。`m` 是高度场距离，`nr` 从高度场差分出法线和 edge 信息，`cAO` 做简易环境遮蔽。

材质上，`tex3D` 根据法线做三平面纹理采样，`eMap` 用噪声和反射方向伪造环境映射，`rotHue` 可旋转色相。最终在命中点混合高度图值、纹理、边缘、反射和 specular，让格子像半透明 perspex。

### 教学拆解建议

- 可抽取一页“Voronoi 从 2D 图案到 height map 的路线”。
- 源码跳转重点为 `Voronoi()`、`heightMap()`、`nr()`、`eMap()`。
- 授权和外部纹理依赖需在复用说明中保留。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。

学习说明：

一个二阶 Voronoi 高度场晶格 shader。它把 Voronoi 变形为起伏的网状 web lattice，通过 raymarch 命中高度表面，再用差分法线、边缘遮蔽、三平面纹理和假环境映射做出红蓝透明塑料/玻璃质感。适合学习 Voronoi 图案立体化、height-map raymarch 和程序材质组合。

学习要点：
- 二阶 Voronoi 的最近/次近距离差不仅能画平面纹理，也能被 `heightMap` 改造成可 raymarch 的起伏晶格。
- `heightMap` 同时区分黑色 web lattice 和内部彩色面片，说明程序图案可以直接驱动几何高度和材质 ID。
- `nr()` 在差分高度法线时顺手累计 `edge`，让几何边缘暗化和法线计算共用一次局部采样。
- `tex3D` 三平面采样避免斜面纹理拉伸，`eMap` 假环境反射则把高度场材质推成红蓝 perspex 质感。
- 它的透明感主要是反射、高光、颜色和边缘阴影的视觉欺骗，不是真正多层折射或可穿透 3D 网格。

练习方向：
- 第一阶段实现二阶 Voronoi。分别可视化最近距离、次近距离、`d2-d1` 边界值、cell id 和内部随机色，确认网格边界来自特征点距离关系，而不是手画线条。
- 第二阶段把 Voronoi 变成高度。`heightMap` 对低区反转、smooth 和高度缩放，并输出高度图、黑色 web lattice mask、彩色面片 mask、材质 id 四张调试图。先让图案和材质分区共享同一逻辑。
- 第三阶段做单值高度场 raymarch。写 `m(p)` 让高度图贴到背板上，命中后显示步数、表面高度、材质 id 和 miss 区域。明确它是高度场近似，不是真正可穿透三维网格。
- 第四阶段合并法线与边缘。`nr()` 做差分高度法线时额外累计 edge mask，用 edge 压暗晶格边界和强化接触阴影。对比只算法线、法线+edge、edge 过强三版的厚度感。
- 第五阶段逐层做 perspex 欺骗。加入 `tex3D` 三平面纹理、`eMap` 假环境反射、色相旋转、高光和 Fresnel-like 提亮，比较普通漫反射、高光材质、红蓝透明塑料错觉三版读感。
- 第六阶段写边界和来源。标明透明感主要来自颜色、反射、高光和边缘暗化，不是多层折射/透明排序。源码许可未明且依赖纹理，复用要保守处理。
- 第七阶段做高度尺度测试。降低/提高 heightMap 振幅和 raymarch 精度，观察晶格从平面花纹到浮雕再到穿透/漏判的变化，明确高度场不是任意厚度几何。
- 第八阶段做材质替换。保持同一 Voronoi 高度，调成透明塑料、陶瓷浮雕、金属网、彩色玻璃四版，区分几何图案和材质包装。
- 第九阶段做 Voronoi 系列链接。把它和 Smooth Voronoi Contours、Voronoi distance 基础、Voronoi fire 对照，说明同一距离关系可用于等值线、高度、裂纹和燃烧组织。

### 学习拆解与前端展示补充

- 这篇应作为 Voronoi 图案立体化和 perspex 材质欺骗案例。前端要先显示最近/次近距离、`d2-d1`、heightMap、web lattice mask、彩色面片 mask，再显示最终材质。
- 高度场 raymarch 要可调试：命中步数、表面高度、材质 id、miss 区域、height 振幅和 raymarch 精度都应可视化。
- `nr()` 的法线与 edge 要拆开：只算法线、只看 edge、法线+edge 暗边三版对照，说明边缘压暗如何增强晶格分隔感。
- Perspex 材质要逐层打开：三平面纹理、假环境反射、色相旋转、高光、Fresnel-like 提亮和边缘阴影，明确透明感不是物理折射。
- 前端展示建议：做成“Perspex Web Lattice 高度场材质页”，包含 Voronoi 距离链路、height/material id 图、法线/edge 调试、假环境反射、材质替换实验和纹理/许可证保守提示。

## 其他信息

### 可复用技巧

- 二阶 Voronoi 的边界差值很适合做网格、裂纹、蜂窝和晶格。
- 高度场加 edge 参数可以同时控制几何和材质边缘。
- 假环境映射能显著提升透明/反射材质的立体感。
- 三平面采样可避免简单平面贴图在斜面上拉伸。

### 局限

- 结构是高度场近似，不是真正可穿透的 3D 网格。
- perspex 透明感主要靠反射/颜色欺骗，不是物理折射追踪。
- 视角和尺度固定时效果最好。

### 二次复查记录

这篇适合放在“Voronoi 立体化 / 高度场材质”的章节。它不是一张平面 Voronoi 纹理，也不是完整 3D 网格，而是把二阶 Voronoi 值改造成一个可 raymarch 的起伏背板，再通过材质和假环境映射让它看起来像红蓝透明塑料和黑色晶格。

核心路径是 `Voronoi()` -> `heightMap()` -> `m()`。`Voronoi()` 在 3x3 邻域中保存最近和次近特征点距离，用 `d.y/1.2 - d.x` 得到类似 cell 边界厚度的值。`heightMap()` 把很低的 Voronoi 区域反转、smooth，并设置全局 `id = 1`，这部分就变成黑色 web lattice；其它区域保留为彩色半透明面片。`m()` 再把高度图贴到 `z=1` 的背板上，返回 `1 - p.z - h*.1`。

法线函数 `nr()` 值得单独讲。它并不只返回梯度法线，还把 hit point 两侧的距离采样差异累成 `edge`，等于把几何边缘检测和法线计算合并。最终着色时 `c.xyz *= 1. - edge*.8`，边缘会被压暗，形成轻微 comic outline，增强网格分隔感。

材质欺骗是这篇的亮点。`tex3D()` 用三平面采样避免高度场斜面拉伸；`eMap()` 用反射方向进入 3D noise，生成假环境反射；`id` 控制红蓝区域和黑色晶格的高光强度。所谓 perspex 透明感主要来自颜色、反射和高光，不是多层折射或真正透明排序。

手册中应把它和 `Voronoi - distances` 对照：IQ 的条目解释 cell 距离如何正确计算，本篇展示 Voronoi 值如何进入高度场、材质 ID、边缘检测和环境反射。它是从“数学纹理”走向“材质物体”的很好中间台阶。

### 质量审计记录

这篇主分类应放在“材质/反射折射 Fresnel”或“程序纹理立体化”的交叉位置，但核心技术更偏二阶 Voronoi 高度场。它不是物理透明晶格，也不是真三维网格；预览里的红蓝 perspex 感主要由高度场、纹理、假环境反射和边缘暗化共同骗出来。

源码路径是 `Voronoi` 到 `heightMap` 到 `m`，命中后 `nr` 同时算高度场法线和几何 edge，`tex3D` 做三平面纹理，`eMap` 用反射方向采样 3D noise 伪造环境映射。教学上应把它作为 `Voronoi - distances` 的后续案例：先懂 cell 距离，再懂如何把距离差变成高度、材质 ID 和边缘。

源码未见明确许可证注释，并且依赖纹理输入；复用说明中应保守标注。前端索引可把 `Voronoi()`、`heightMap()`、`nr()`、`eMap()` 标成重点源码入口。
