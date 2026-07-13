# 1D, 2D & 3D Value Noise

```yaml
id: 4dS3Wd
name: "1D, 2D & 3D Value Noise"
author: morgan3d
source_url: https://www.shadertoy.com/view/4dS3Wd
local_folder: assets/love-top-1000/000218-4dS3Wd-_1D_2D_3D_Value_Noise
render_sample: artifacts/render-samples/4dS3Wd-_1D_2D_3D_Value_Noise.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 value noise 教学 shader。它实现 1D、2D、3D 三个版本的整数格 value noise 和 fbm，并在同一画面里分别展示曲线、平面纹理和三维球体/地面材质效果。

## 视觉理解

截图被分成三个教学区：左上是 1D 噪声曲线，右上是 2D 噪声纹理，下面是把 3D 噪声映射到球体和地面上的小场景。它的价值不在单一美术效果，而在同一套 value noise 如何跨维度复用。

## 代码理解与教学拆解

### 当前代码阅读

文件开头说明 Morgan McGuire，BSD license。`hash(float)` 和 `hash(vec2)` 作为基础随机源，`noise(float)` 在两个整数点之间插值，`noise(vec2)` 在四个角之间插值，`noise(vec3)` 用 3D 到 1D 的包装方式减少重复并提升性能。三个 `fbm` 重载把不同维度的 noise 按 `NUM_NOISE_OCTAVES` 多层叠加。

`mainImage` 明确可视化 1D/2D/3D：上左画高度曲线，上右直接显示二维噪声，下半部分做 ray-sphere intersect，把 3D noise 采样在球和地面上，并用位置颜色做简单着色。这个 shader 更像一页可运行教材。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：相机射线与解析几何求交。难度 2，定位：教程样本。

学习说明：

一个 value noise 教学 shader。它实现 1D、2D、3D 三个版本的整数格 value noise 和 fbm，并在同一画面里分别展示曲线、平面纹理和三维球体/地面材质效果。

学习要点：
- Value noise 的核心是整数格点 hash 出随机值，再对格点之间的位置做平滑插值。
- `noise(float)`、`noise(vec2)`、`noise(vec3)` 展示同一思想从 1D 曲线、2D 纹理到 3D 空间场的维度递进。
- `u = f*f*(3-2*f)` 负责平滑格点连接，避免线性插值在格点处出现明显折角。
- `fbm` 用多 octave 累加低频到高频，2D 版本还通过旋转降低轴向偏置。
- 画面同时给出曲线、噪声面和球体/地面材质，说明噪声是连续场，不只是随机贴图。

练习方向：
- 第一阶段从 `hash(float)` 开始，实现 1D value noise 曲线。画出整数格点、每个格点的随机值、线性插值和平滑插值结果，先理解“随机值变成连续曲线”的过程。
- 第二阶段扩展到 2D 四角插值。分别输出四角 hash 原值、局部小数坐标 `f`、平滑插值权重 `u=f*f*(3-2*f)` 和最终噪声纹理，观察格点边界如何被平滑过渡。
- 第三阶段实现 3D 八角插值。用三维整数格到一维 hash 的映射生成 8 个角值，再把噪声采样到球体表面、地面或体积切片上，观察连续空间场如何变成材质和形体变化。
- 第四阶段把单层 noise 叠成 5 octave fBM。对比 amplitude、frequency、旋转矩阵、octave 数量和 lacunarity 对细节层次、轴向偏置、格子感和性能的影响。
- 第五阶段做噪声家族对照。写一段 value noise 与 gradient/Perlin/simplex/curl noise 的差异：实现成本、连续性、方向感、格子感、适用材质和法线扰动质量分别如何。
- 最后在教学索引中按基础函数库归档，保留 BSD license 说明。它的价值是从 hash 到 1D/2D/3D/fBM 的维度递进，不是完整视觉作品。
- 第六阶段做插值曲线对照。把 linear、smoothstep、smootherstep 三种插值用于同一格点随机值，比较导数连续性、视觉折痕和法线扰动质量。
- 第七阶段做采样域练习。把 2D value noise 用在屏幕纹理、UV 材质、世界坐标地面和随时间漂移的场里，观察同一函数在不同坐标域下的稳定性。
- 第八阶段写可复用函数页。整理 `hash/noise/fbm` 的输入、输出范围、周期性、导数限制、授权和常见用途，方便后续所有 shader 分析引用。
- 增加维度递进面板。并排显示 1D 曲线、2D 平面、3D 球体/地面采样和对应的 hash 格点，让学习者看到同一 value noise 思路如何跨维度复用。
- 做插值权重调试。显示整数格点、局部小数坐标 `f`、`u=f*f*(3-2*f)`、linear/smooth/smoother 曲线和最终混合值，解释噪声连续性的来源。
- 建 fBM octave stack。逐层展示每个 octave 的频率、振幅、旋转、单层贡献和累积结果，帮助区分“单层 noise”和“分形纹理”。
- 做噪声家族对照入口。用同一采样域比较 value、gradient/Perlin、simplex、curl noise 的格子感、连续性、方向感和适用场景。
- 前端展示建议：提供 1D/2D/3D dimension tabs、hash-grid inspector、interpolation curve viewer、fBM octave toggles、sampling-domain presets、BSD license badge 和“基础函数教材非完整视觉作品”提示。

## 其他信息

### 可复用技巧

- 同名重载让 `NOISE(coord)` 可以在 float、vec2、vec3 间自然切换。
- 教学 shader 应该同时展示原函数和使用场景，方便理解“噪声从数据到材质”的路径。
- 3D noise 可先通过简单几何映射验证，再迁移到云、岩石、皮肤等复杂材质。

### 局限

- 源码声明 BSD license。
- 这是基础函数库/教材型条目，不应按完整视觉作品来分类。

### 二次复查记录

这个 shader 是从 hash 进入连续程序纹理的标准教材。核心概念是 value noise：先在整数格点上用 hash 生成随机值，再对格点之间的位置做平滑插值。`noise(float)` 只在左右两个整数点之间 `mix`；`noise(vec2)` 采样四个角并做双线性样式的平滑混合；`noise(vec3)` 采样 8 个角，但用 `dot(i, vec3(110,241,171))` 把三维整数格映射到一维 hash 输入，减少 3D hash 的成本和重复模式。

代码最值得讲的是“维度递进”。同名 `noise()` 和 `fbm()` 重载让学习者看到同一个思想如何从 1D 曲线扩展到 2D 纹理，再扩展到 3D 空间材质。`u = f*f*(3-2*f)` 是平滑插值包络，避免格点连接处出现硬折线；`fbm` 通过多 octave 累加低频到高频，振幅每层减半，频率每层翻倍，2D 版本还加入旋转矩阵来降低轴向偏置。这里可以直接作为后续云、地形、岩石、水面扰动的基础模板。

画面本身也很会教学：左上把 1D noise 画成随时间移动的曲线，右上直接展示 2D 噪声面，下半部分用 ray-sphere intersection 把 3D noise 采到球体和地面位置 `X*10.0` 上。也就是说，它没有停在“函数返回一个 float”，而是展示了从随机数、连续场、分形叠加到材质采样的完整路径。

它和 gradient noise、Perlin noise 的区别也应该在学习手册里讲清：value noise 插值的是格点上的随机值，因此实现简单、便宜、适合教学和很多软纹理；gradient noise 插值的是方向梯度贡献，通常方向感和连续性更好。迁移时如果只需要云雾、色彩变化、粗糙遮罩，value fbm 足够；如果要减少格子感、做更自然的流场或法线扰动，可以再升级到 gradient/simplex/curl noise。

### 质量审计记录

审计结论：这篇应归入 value noise fundamentals / dimensional progression / BSD reusable teaching shader。它不是效果作品，而是从 hash 到 1D、2D、3D value noise 与 fBm 的可运行教材。

教学手册中建议把它作为 noise 章节入口：`hash(float)` 和 `hash(vec2)` 负责整数格随机值，`noise(float)` 在两个格点间插值，`noise(vec2)` 在四角之间平滑混合，`noise(vec3)` 用 `dot(i, vec3(110,241,171))` 把三维整数格包装到 1D hash；三个 `fbm` 重载再用 5 个 octave 累加。画面同时展示 1D 曲线、2D 纹理和 3D 球/地面材质，适合讲“噪声是连续场，不是贴图”。

质量边界：源码明确 BSD license，可作为可复用基础函数参考。教学书中应把它和 gradient/Perlin/simplex noise 分开，强调 value noise 便宜、直观，但在高要求法线/流场上可能有格子感。
