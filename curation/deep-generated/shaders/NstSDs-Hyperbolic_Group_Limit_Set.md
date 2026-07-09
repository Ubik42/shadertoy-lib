# Hyperbolic Group Limit Set

```yaml
id: NstSDs
name: Hyperbolic Group Limit Set
author: neozhaoliang
source_url: https://www.shadertoy.com/view/NstSDs
local_folder: assets/love-top-1000/000181-NstSDs-Hyperbolic_Group_Limit_Set
render_sample: artifacts/render-samples/NstSDs-Hyperbolic_Group_Limit_Set.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个发光红色圆盘与球体，上面覆盖密集的双曲圆孔/三角铺砌图案，背景和球顶有深蓝灰几何纹理。画面像把 hyperbolic tiling / Coxeter group limit set 投影到球和地面上，再用金属高光照亮。

## 代码理解

单 Image pass。开头注释说明目标是 rank 4 hyperbolic Coxeter group 的 limit set。`A`、`B`、`D` 是平面镜面，`C` 是与单位球正交的反演球；它们由 `PQR` 对应的二面角余弦 `dihedral` 初始化。

`iterateSpherePoint` 对单位球上的点反复尝试四个反射：平面镜面用 `try_reflect(p, n)`，球面镜面用 inversion 版本 `try_reflect(p, C)`，并累计反射次数和 `orb` 缩放。若在 `MAX_REFLECTIONS` 内进入基本域，则用于 checker/fundamental color；若失败则近似认为接近 limit set，用 `MATERIAL` 和高亮因子强调。场景几何本身只有单位球和 y=-1 平面，`planeToSphere` 把平面点反投影到球面后也参与同一套反射着色。

## 重写简介

一个把 hyperbolic Coxeter group limit set 可视化到球面和平面上的 shader。它 raymarch 简单球/平面几何，再把命中点映射到单位球，通过反复平面反射和球面反演判断所属基本域或 limit set，最后用金属材质和暗弧线显示群结构。

## 可复用技巧

- 数学可视化可以把复杂图案放在 shading 阶段，几何保持简单球/平面。
- 反射次数 `count` 是很好的可视化变量，可用于 checker、亮度和 limit set 强调。
- 平面图案可通过 inverse stereographic projection 复用球面上的同一套群作用。
- 复杂数学 shader 文档应先解释数据对象：镜面、反演球、基本域、limit set。

## 局限

- Limit set 判断是有限迭代近似，阈值和 `MAX_REFLECTIONS` 会影响可见细节。
- 代码面向特定 `PQR` 和 Coxeter group，可参数化但不是通用双曲几何库。
- 图案高度依赖数学背景，普通视觉复用需要先抽象出 tiling/reflect 模块。

## 二次复查记录

这条应归入“数学群作用可视化”章节。场景几何本身很简单，主要是单位球和 y=-1 平面；复杂图案发生在 shading：命中球面点或把平面点经 `planeToSphere` 反投影到球面后，都送入同一套 Coxeter group 反射迭代。

`PQR=vec3(3,3,7)` 决定二面角，初始化出三个平面镜 `A/B/D` 和一个与单位球正交的反演球 `C`。`try_reflect` 对平面做镜面反射，对球做 inversion，并累计 `count` 和 `orb` 缩放；`iterateSpherePoint` 反复尝试四个镜面，若在 `MAX_REFLECTIONS` 内进入基本域就用于 checker/fundamental color，否则作为接近 limit set 的点高亮。

教学时应先解释数据对象，再解释视觉：镜面、反演球、基本域、轨道、limit set。它不是普通纹理噪声，也不是 SDF 分形体；它是在简单几何表面上可视化双曲 Coxeter 群的有限迭代近似。

## 后续复查重点

- 标签建议：hyperbolic geometry、Coxeter group、limit set、sphere inversion、reflection group、数学可视化。
- 手册中应单独解释 `MAX_REFLECTIONS` 对 limit set 可见性的影响。
- 可与 Mandelbrot distance 类条目并列为“数学结构驱动视觉”，但公式体系完全不同。

## 质量审计记录

审计结论：这篇应归入 hyperbolic Coxeter-group visualization / reflection-and-inversion orbit iteration / mathematical surface shading。它是群作用驱动的数学可视化，不是噪声纹理、普通 SDF 分形或几何洞洞球。

教学手册中建议先讲数据对象：`PQR=vec3(3,3,7)` 设定二面角，初始化三个平面镜 `A/B/D` 和一个与单位球正交的反演球 `C`；球面命中点或平面点经 `planeToSphere` 后进入 `iterateSpherePoint`，反复调用平面反射和球面 inversion。若有限步内进入基本域，就用反射次数 `count` 与 `orb` 做 checker/fundamental coloring；若到 `MAX_REFLECTIONS` 仍未稳定，则近似当作接近 limit set，并提高高亮。

质量边界：源码未见明确许可证。limit set 是有限迭代近似，细节受 `MAX_REFLECTIONS`、阈值和浮点精度影响；复用前应把数学参数、基本域判断和视觉材质拆开，不要把它当通用双曲纹理库。
