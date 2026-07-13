# Sphere FBM

```yaml
id: Ws3XWl
name: Sphere FBM
author: iq
source_url: https://www.shadertoy.com/view/Ws3XWl
local_folder: assets/love-top-1000/000192-Ws3XWl-Sphere_FBM
render_sample: artifacts/render-samples/Ws3XWl-Sphere_FBM.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 sphere fields 构造 FBM 距离场的 SDF 示例。它不是对实体表面做噪声 displacement，而是把多尺度球场作为有界距离场逐层雕刻，因此孔洞细节仍可被 raymarch 和阴影正确处理。

## 视觉理解

截图是一个被大量球形孔洞侵蚀的立方体/块体，表面像多孔岩石或泡沫材料。孔洞大小跨多个尺度，边缘真实参与光照和阴影，不是贴图假细节。

画面很好地展示了标题里的 Sphere FBM：多频率的小球距离场逐层“挖掉”基础体，形成有界的分形多孔 SDF。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。`sdBox` 定义基础盒体，`sdBase` 在单元格内放置随机半径球，`sdFbm` 迭代 7 个 octave，把更高频、更小尺寸的球场通过 `smax` 平滑组合到距离场中。`map` 返回最终距离和材质信息。

`raycast` 先用 `iBox` 求射线与包围盒交段，只在盒内 march，节约大量空域采样。命中后 `calcNormal` 用四面体差分估计法线，`calcSoftShadow` 再沿灯光方向二次 march，最后输出有阴影和暖色 rim 的多孔体。

### 教学拆解建议

- 标签建议：合法 SDF 细节、sphere field、subtractive fBM、平滑布尔、包围盒裁剪、软阴影、MIT 示例。
- 教学中应重点对比“噪声位移表面”和“多尺度距离场雕刻”的 raymarch 稳定性。
- 可补一张 octave 示意图：基础盒体、第一层大孔、后续小孔、最终 shading。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、空间重复、镜像、折叠与分形距离估计。难度 4，定位：核心样本。

学习说明：

一个用 sphere fields 构造 FBM 距离场的 SDF 示例。它不是对实体表面做噪声 displacement，而是把多尺度球场作为有界距离场逐层雕刻，因此孔洞细节仍可被 raymarch 和阴影正确处理。

学习要点：
- 用包围盒求交限制 march 区间，是封闭 SDF 物体的重要优化。
- 多尺度球场可作为“真正有体积孔洞”的替代方案，比贴图 bump 更真实。
- smax/平滑布尔决定孔洞边缘硬软，是材质风格的核心参数。
- 先保留距离场 bound，再加细节，能降低 raymarch 穿透风险。

练习方向：
- 第一阶段做错误对照：一版把 fBM 噪声直接加到盒体表面距离上，另一版用多尺度随机 sphere field 通过 `smax` 从盒体中挖孔。用同样相机和步数比较穿透、阴影断裂、法线噪声和远处闪烁，建立“噪声位移”和“合法距离场细节”的差别。
- 第二阶段单独实现 `sdBase`。在格点邻域生成随机半径球体距离，把最近球体距离作为可雕刻孔洞场，并输出最近 cell id、球半径、球心偏移和最小距离。这样能确认孔洞来自有体积的球场，而不是普通表面 bump 或颜色纹理。
- 第三阶段逐 octave 显示构造过程：基础盒体、第一层大孔、第二层中孔、第三层小孔、最终多孔材料。每层记录频率、尺度、平滑半径和采样空间旋转矩阵的作用，特别观察旋转如何避免孔洞沿同一网格方向重复。
- 第四阶段专门练习 `smax`/平滑布尔。调节平滑半径，比较硬切孔洞、软边孔洞和过度融合导致的糊状表面；同时输出补偿后的距离值，理解为什么保持 distance bound 对 raymarch 稳定性重要。
- 第五阶段给 raycast 和 soft shadow 都加 `iBox` 包围盒裁剪。统计裁剪前后平均步数、最大步数和空域采样比例，并观察阴影 ray 在盒外不再浪费采样后，画面稳定性和性能如何改善。
- 最后使用返回值第二分量累计多层场信息，驱动颜色、环境项、孔洞深浅或粗糙度，让几何细节和材质变化来自同一套合法距离场。它应作为“从噪声贴皮走向体积雕刻”的核心教材。
- 增加合法 SDF 对照页。噪声表面 displacement、多尺度 sphere carving、过度高频破坏 bound 三版输出距离热力图、步长和漏穿位置。
- 做 octave construction strip。每层 sphere field 的频率、随机球心、半径、平滑半径、旋转矩阵和合成后距离逐项展示。
- 建 `iBox` 裁剪仪表盘。显示 ray 与包围盒的进入/离开 t、盒内 march 步数、盒外跳过比例和 shadow ray 裁剪效果。
- 做材质信息复用视图。返回值第二分量、孔洞深度、环境项、颜色变化和最终 shading 同步显示，说明几何场也能驱动材质。
- 前端展示建议：提供 valid-SDF comparison、octave sphere-field viewer、smax softness slider、bounding-box step profiler、shadow clip compare 和 MIT badge。

## 其他信息

### 可复用技巧

- 用包围盒求交限制 march 区间，是封闭 SDF 物体的重要优化。
- 多尺度球场可作为“真正有体积孔洞”的替代方案，比贴图 bump 更真实。
- `smax`/平滑布尔决定孔洞边缘硬软，是材质风格的核心参数。
- 先保留距离场 bound，再加细节，能降低 raymarch 穿透风险。

### 局限

- 高 octave 的孔洞细节很贵，远景需要 LOD 或减少步数。
- 孔洞分布基于 hash，艺术指导能力弱于手工建模。
- 截图展示单块体，若扩展到大场景需要空间重复和实例裁剪。

### 二次复查记录

这条应作为“合法 SDF 的 fractal detail”重点案例。它和普通 displacement fbm 的差别非常重要：不是把噪声加到表面距离上，而是用多尺度球体距离场对基础盒体做减法雕刻，并通过 `smax` 维持相对稳定的距离场性质。这样 raymarch 步长仍然可信，不需要为了避免穿透而粗暴缩小每一步。

`sdBase` 在格点邻域里取多个随机半径球体的最小距离，`sdFbm` 每个 octave 都计算一次球场，并把 `-n` 与当前盒体距离平滑 max 合成，形成“从实体中挖出球形空洞”的效果。矩阵 `m` 用来旋转缩放采样空间，避免每层孔洞沿同一网格方向重复。返回值第二分量 `t` 累积了多层场信息，后续被当作材质变化和环境项使用，让孔洞深浅也影响颜色。

优化部分同样值得讲。`iBox` 先求射线进入和离开外部包围盒的区间，只在盒体范围内 march；软阴影也复用盒体裁剪，避免在空域里浪费步数。源码为 MIT 许可，适合作为可复现的教学案例，但仍应保留原作者和文章链接，因为这条 shader 本身就是配套解释“fBM SDF”的技术示例。

### 质量审计记录

审计结论：这篇应归入 MIT valid-fBM-SDF reference / subtractive sphere-field carving / bounded raymarch optimization。它是非常适合教学的“合法 SDF 细节”基准条目。

教学手册中建议重点对比两种做法：普通做法把 fbm 噪声直接加到表面距离上，容易破坏距离场 bound；这篇用 `sdBase` 在格点邻域生成随机球距离，再在 `sdFbm` 中逐 octave 用 `smax(d, -n, 0.15*s)` 从盒体里平滑减去球场。多频率球场是真正的体积孔洞，因此法线、阴影和 raymarch 步长仍然可信。`iBox` 先求射线与外部盒体的进入/离开区间，`raycast` 和 `calcSoftShadow` 都只在盒内 march，避免空域浪费。

质量边界：源码明确 MIT License，复用要保留版权和许可声明。高 octave 孔洞成本较高，远景需要 LOD；学习书中应把它作为“从噪声位移走向合法距离场细节”的核心教材。
