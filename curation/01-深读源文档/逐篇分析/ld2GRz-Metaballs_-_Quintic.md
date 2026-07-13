# Metaballs - Quintic

```yaml
id: ld2GRz
name: Metaballs - Quintic
author: iq
source_url: https://www.shadertoy.com/view/ld2GRz
local_folder: assets/love-top-1000/000171-ld2GRz-Metaballs_-_Quintic
render_sample: artifacts/render-samples/ld2GRz-Metaballs_-_Quintic.png
deep_status: reviewed_visual_and_code
```

## 简介

一个演示 quintic falloff 的 metaballs shader。它用有界影响半径加速 raymarch，用五次多项式保证 field 和法线平滑，并用解析梯度给融合软球提供稳定表面法线。

## 视觉理解

截图是一个带景深感的 metaballs 场景，绿色、白色和黄色软球相互融合，背景是模糊的森林/环境贴图。球体表面光滑，融合处没有明显硬边。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入 cubemap 环境。代码重点是 bounded metaballs 的距离估计。`sdMetaBalls` 对 8 个 blob 遍历：如果采样点在某个 blob 影响半径内，用 quintic polynomial `6x^5 - 15x^4 + 10x^3` 的补函数累积 field；如果在影响半径外，则更新到 bounding sphere 的距离。由于 quintic 的一阶/二阶导在端点为零，法线比 cubic smoothstep 更平滑。

当至少一个 blob 有贡献时，距离近似为 `h*(threshold - field)`，其中 `h` 跟踪 Lipschitz 下界；否则用最近 bounding sphere 距离快速推进。`norMetaBalls` 解析计算 field 梯度，避免差分噪声。主函数每帧用 hash 和 sin 移动 8 个 blob，raymarch 75 步，命中后按各 blob 对当前点的贡献混合材质颜色，并用 cubemap 反射和 Fresnel 加光。

### 教学拆解建议

- 标签建议：metaballs、quintic falloff、bounded field、Lipschitz distance、解析法线、field-based material。
- 手册中应画出半径内 field 与半径外 bounding distance 的双路径。
- 可与 smooth union 球体区分：本条是 thresholded implicit field。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。

学习说明：

一个演示 quintic falloff 的 metaballs shader。它用有界影响半径加速 raymarch，用五次多项式保证 field 和法线平滑，并用解析梯度给融合软球提供稳定表面法线。

学习要点：
- metaballs 的 field 函数要关注导数连续性，quintic 比 cubic 更适合平滑法线。
- 对每个 blob 设置 bounding sphere，可在影响范围外直接返回保守距离。
- 材质颜色可以按各 blob 的 field 贡献加权，融合处自然过渡。
- 解析 normals 对 implicit field 很有价值，能减少高光抖动。

练习方向：
- 第一阶段实现 bounded metaball。每个 blob 在半径内累积 scalar field，半径外返回最近 bounding sphere 距离用于快速推进。显示“在影响半径内/外”的 mask，理解为什么有界 field 比全局 potential 更适合 sphere tracing。
- 第二阶段比较 falloff 函数。用硬阈值、cubic smoothstep 和 quintic falloff 在同一组 blob 上取等值面，观察表面连续性、法线平滑度和高光抖动。重点讲 quintic 在端点一阶、二阶导为 0 的意义。
- 第三阶段把 field 转成可 march 距离。显示 field、threshold-field、Lipschitz 近似距离和实际步长，调 threshold、radius、`h` 相关参数。这个阶段负责理解 metaball 不是天然 SDF，需要近似距离才能安全推进。
- 第四阶段写解析梯度法线。遍历所有 blob，用 falloff 导数累加梯度，并和差分法线对比高光稳定性。重点观察 blob 融合区域，那里最能体现解析 normal 的价值。
- 第五阶段让材质也按 field 贡献混合。命中后重新遍历 blob，按每个 blob 的 normalized distance 或 field 贡献混合绿色、白色、黄色等颜色。这样颜色过渡和几何融合共享同一套隐式场。
- 第六阶段和 smooth union SDF 对照。用同样球体做 smooth-min union 版本，比较形体控制、步进安全、材质混合和法线质量。文档中明确本例是 thresholded implicit field，不是 SDF 布尔组合。
- 增加 bounded field viewer。每个 blob 的影响半径、inside mask、bounding sphere 距离、field 贡献和当前最近空域推进距离逐项显示。
- 做 quintic falloff 曲线卡。硬阈值、cubic、quintic 的值、一阶导、二阶导曲线并排，解释端点导数连续性如何影响法线。
- 建 distance approximation panel。field、threshold-field、Lipschitz `h`、实际 march step、命中阈值和参数过激时的安全性风险同屏显示。
- 做解析 normal 对照。解析梯度、四点差分、融合区域高光、反射 cubemap 稳定性和差分噪声并排比较。
- 前端展示建议：提供 metaball-field debugger、falloff-derivative graph、distance-step safety view、analytic-normal compare、field-material contribution tabs 和 MIT license badge。

## 其他信息

### 可复用技巧

- metaballs 的 field 函数要关注导数连续性，quintic 比 cubic 更适合平滑法线。
- 对每个 blob 设置 bounding sphere，可在影响范围外直接返回保守距离。
- 材质颜色可以按各 blob 的 field 贡献加权，融合处自然过渡。
- 解析 normals 对 implicit field 很有价值，能减少高光抖动。

### 局限

- 距离估计依赖 Lipschitz 近似和 threshold，参数改动过大可能破坏安全 marching。
- 场景只展示 metaballs，不含碰撞、流体或拓扑控制。
- 环境贴图对最终观感影响很大，缺失时会显得平。

### 二次复查记录

这条应放进“implicit field 与可 march 的 metaballs”章节。普通 metaballs 常直接累加 potential field，但这里把每个 blob 限定在自身半径内，半径外使用 bounding sphere 距离推进，半径内才累加五次多项式 falloff。因此 ray 在空空间不会被全局势场拖慢。

五次多项式是教学重点。源码注释说明 `6x^5 - 15x^4 + 10x^3` 在端点一阶、二阶导为 0，`sdMetaBalls` 使用它的补函数累积 field，并跟踪 Lipschitz 相关的 `h` 来把 `threshold-field` 近似转成距离。命中表面后 `norMetaBalls` 解析求 field 梯度，比差分法线更稳定。

材质也利用 field 贡献：命中后再次遍历 8 个 blob，用当前点到每个 blob 的 normalized distance 得到贡献权重，再混合绿色、白色、黄色等颜色。融合区颜色自然过渡，和几何融合逻辑一致。手册中应把它与普通 smooth min SDF balls 区分开：这是 scalar field threshold，不是 SDF union。

### 质量审计记录

审计结论：这条是 metaballs 教学中的高质量核心条目。它讲的不是 smooth union SDF，而是 bounded implicit field：半径内累积 scalar field，半径外用 bounding sphere 距离推进，最后以 threshold 取等值面。

教学拆解应突出五次多项式。`1 - x*x*x*(x*(x*6.0-15.0)+10.0)` 是 quintic falloff 的补函数，一阶和二阶导在端点为 0，所以融合表面的法线和高光比 cubic smoothstep 更稳定。`h = max(h, 0.5333*radius)` 用来把 field 差值近似成可 march 距离，这是理解这条 shader 的数学核心。

解析法线也要单独写。`norMetaBalls` 遍历所有 blob，用 falloff 的导数 `x*x*(30*x*x-60*x+30)` 累加梯度，避免对 implicit field 做差分带来的噪声。材质颜色再按各 blob 当前贡献混合，让几何融合和颜色融合保持一致。

复用边界：源码是 MIT License，环境 cubemap 六面资源已在本地存在。它适合改写成学习实验；工程化时要提醒读者 threshold、blob radius 和 Lipschitz 近似一起调，过激参数会破坏 sphere tracing 的安全性。
