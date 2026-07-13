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

## 简介

一个把 hyperbolic Coxeter group limit set 可视化到球面和平面上的 shader。它 raymarch 简单球/平面几何，再把命中点映射到单位球，通过反复平面反射和球面反演判断所属基本域或 limit set，最后用金属材质和暗弧线显示群结构。

## 视觉理解

截图是一个发光红色圆盘与球体，上面覆盖密集的双曲圆孔/三角铺砌图案，背景和球顶有深蓝灰几何纹理。画面像把 hyperbolic tiling / Coxeter group limit set 投影到球和地面上，再用金属高光照亮。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。开头注释说明目标是 rank 4 hyperbolic Coxeter group 的 limit set。`A`、`B`、`D` 是平面镜面，`C` 是与单位球正交的反演球；它们由 `PQR` 对应的二面角余弦 `dihedral` 初始化。

`iterateSpherePoint` 对单位球上的点反复尝试四个反射：平面镜面用 `try_reflect(p, n)`，球面镜面用 inversion 版本 `try_reflect(p, C)`，并累计反射次数和 `orb` 缩放。若在 `MAX_REFLECTIONS` 内进入基本域，则用于 checker/fundamental color；若失败则近似认为接近 limit set，用 `MATERIAL` 和高亮因子强调。场景几何本身只有单位球和 y=-1 平面，`planeToSphere` 把平面点反投影到球面后也参与同一套反射着色。

### 教学拆解建议

- 标签建议：hyperbolic geometry、Coxeter group、limit set、sphere inversion、reflection group、数学可视化。
- 手册中应单独解释 `MAX_REFLECTIONS` 对 limit set 可见性的影响。
- 可与 Mandelbrot distance 类条目并列为“数学结构驱动视觉”，但公式体系完全不同。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：读 ShaderToy 工程、拆函数与调试、PBR、BRDF、粗糙度与金属度。难度 4，定位：进阶样本。

学习说明：

一个把 hyperbolic Coxeter group limit set 可视化到球面和平面上的 shader。它 raymarch 简单球/平面几何，再把命中点映射到单位球，通过反复平面反射和球面反演判断所属基本域或 limit set，最后用金属材质和暗弧线显示群结构。

学习要点：
- 几何只有单位球和平面，复杂度发生在 shading：命中点被映射到单位球后进入 Coxeter group 反射/反演迭代。
- `PQR=vec3(3,3,7)` 先定义二面角，再初始化三个平面镜 `A/B/D` 和一个正交反演球 `C`；这些数学对象比最终颜色更重要。
- `try_reflect` 同时覆盖平面镜面反射和球面 inversion，`iterateSpherePoint` 用有限步判断点是否进入基本域或接近 limit set。
- `count`、`orb` 和是否超出 `MAX_REFLECTIONS` 都是可视化变量，可分别驱动 checker、亮度、边界高亮和金属材质变化。
- 平面图案通过 `planeToSphere` 复用球面同一套群作用，因此它不是两套纹理，而是同一数学结构在不同表面上的投影。

练习方向：
- 第一阶段只画单位球和平面。把球面命中点的坐标输出成颜色，并让平面点通过 `planeToSphere` 反投影到同一单位球入口，确认球面图案和平面图案确实复用同一套数学结构。
- 第二阶段从一个平面反射镜开始。实现单镜面反射，输出反射前后的点和镜面距离；再加入第二、第三个镜面，显示每一步迭代后的点、反射次数和 fundamental domain mask，观察基本域如何逐步缩小。
- 第三阶段单独实现反演球 `C`。用颜色显示反演前后的半径、方向变化、是否越过球面镜，以及 `orb` 缩放如何变化。这个练习要把球面 inversion 与普通平面反射区分开。
- 第四阶段实现完整 `iterateSpherePoint`。反复尝试平面镜和反演球，输出 `count`、`orb`、是否进入基本域、是否达到 `MAX_REFLECTIONS` 的 limit-set mask，再合并到 checker/fundamental coloring 中。
- 第五阶段把数学结果和 shading 包装分离。先只用伪色显示 count/orb/limit set，再逐步加入金属材质、暗弧线、高光和环境反射，明确哪些视觉来自 Coxeter 群迭代，哪些只是材质美化。
- 最后改变 `PQR`、`MAX_REFLECTIONS`、基本域阈值和浮点容差，记录图案密度、稳定性、性能和有限迭代近似 limit set 的边界。它应作为数学群作用可视化案例，不是普通噪声纹理或 SDF 分形。
- 增加 Coxeter 数据对象面板。显示 `PQR`、二面角、平面镜 `A/B/D`、反演球 `C`、基本域边界和单位球入口点。
- 做 reflection/inversion stepper。每轮显示平面反射候选、球面 inversion 候选、实际选中镜面、点位置、`count`、`orb` 和是否进入 fundamental domain。
- 建 limit-set 近似调试。`MAX_REFLECTIONS`、阈值、未收敛 mask、count heatmap、orb heatmap 和最终高亮边界并排。
- 做球面/平面投影对照。球面命中点、`planeToSphere` 反投影点、同一群作用结果和两种表面上的材质包装分开显示。
- 前端展示建议：提供 Coxeter-object diagram、reflection-orbit stepper、limit-set convergence heatmap、sphere-plane projection compare、PQR/MAX_REFLECTIONS controls 和“数学群作用非普通纹理”提示。

## 其他信息

### 可复用技巧

- 数学可视化可以把复杂图案放在 shading 阶段，几何保持简单球/平面。
- 反射次数 `count` 是很好的可视化变量，可用于 checker、亮度和 limit set 强调。
- 平面图案可通过 inverse stereographic projection 复用球面上的同一套群作用。
- 复杂数学 shader 文档应先解释数据对象：镜面、反演球、基本域、limit set。

### 局限

- Limit set 判断是有限迭代近似，阈值和 `MAX_REFLECTIONS` 会影响可见细节。
- 代码面向特定 `PQR` 和 Coxeter group，可参数化但不是通用双曲几何库。
- 图案高度依赖数学背景，普通视觉复用需要先抽象出 tiling/reflect 模块。

### 二次复查记录

这条应归入“数学群作用可视化”章节。场景几何本身很简单，主要是单位球和 y=-1 平面；复杂图案发生在 shading：命中球面点或把平面点经 `planeToSphere` 反投影到球面后，都送入同一套 Coxeter group 反射迭代。

`PQR=vec3(3,3,7)` 决定二面角，初始化出三个平面镜 `A/B/D` 和一个与单位球正交的反演球 `C`。`try_reflect` 对平面做镜面反射，对球做 inversion，并累计 `count` 和 `orb` 缩放；`iterateSpherePoint` 反复尝试四个镜面，若在 `MAX_REFLECTIONS` 内进入基本域就用于 checker/fundamental color，否则作为接近 limit set 的点高亮。

教学时应先解释数据对象，再解释视觉：镜面、反演球、基本域、轨道、limit set。它不是普通纹理噪声，也不是 SDF 分形体；它是在简单几何表面上可视化双曲 Coxeter 群的有限迭代近似。

### 质量审计记录

审计结论：这篇应归入 hyperbolic Coxeter-group visualization / reflection-and-inversion orbit iteration / mathematical surface shading。它是群作用驱动的数学可视化，不是噪声纹理、普通 SDF 分形或几何洞洞球。

教学手册中建议先讲数据对象：`PQR=vec3(3,3,7)` 设定二面角，初始化三个平面镜 `A/B/D` 和一个与单位球正交的反演球 `C`；球面命中点或平面点经 `planeToSphere` 后进入 `iterateSpherePoint`，反复调用平面反射和球面 inversion。若有限步内进入基本域，就用反射次数 `count` 与 `orb` 做 checker/fundamental coloring；若到 `MAX_REFLECTIONS` 仍未稳定，则近似当作接近 limit set，并提高高亮。

质量边界：源码未见明确许可证。limit set 是有限迭代近似，细节受 `MAX_REFLECTIONS`、阈值和浮点精度影响；复用前应把数学参数、基本域判断和视觉材质拆开，不要把它当通用双曲纹理库。
