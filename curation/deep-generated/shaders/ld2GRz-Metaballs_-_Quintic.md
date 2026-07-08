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

## 视觉判断

截图是一个带景深感的 metaballs 场景，绿色、白色和黄色软球相互融合，背景是模糊的森林/环境贴图。球体表面光滑，融合处没有明显硬边。

## 代码理解

单 Image pass，输入 cubemap 环境。代码重点是 bounded metaballs 的距离估计。`sdMetaBalls` 对 8 个 blob 遍历：如果采样点在某个 blob 影响半径内，用 quintic polynomial `6x^5 - 15x^4 + 10x^3` 的补函数累积 field；如果在影响半径外，则更新到 bounding sphere 的距离。由于 quintic 的一阶/二阶导在端点为零，法线比 cubic smoothstep 更平滑。

当至少一个 blob 有贡献时，距离近似为 `h*(threshold - field)`，其中 `h` 跟踪 Lipschitz 下界；否则用最近 bounding sphere 距离快速推进。`norMetaBalls` 解析计算 field 梯度，避免差分噪声。主函数每帧用 hash 和 sin 移动 8 个 blob，raymarch 75 步，命中后按各 blob 对当前点的贡献混合材质颜色，并用 cubemap 反射和 Fresnel 加光。

## 重写简介

一个演示 quintic falloff 的 metaballs shader。它用有界影响半径加速 raymarch，用五次多项式保证 field 和法线平滑，并用解析梯度给融合软球提供稳定表面法线。

## 可复用技巧

- metaballs 的 field 函数要关注导数连续性，quintic 比 cubic 更适合平滑法线。
- 对每个 blob 设置 bounding sphere，可在影响范围外直接返回保守距离。
- 材质颜色可以按各 blob 的 field 贡献加权，融合处自然过渡。
- 解析 normals 对 implicit field 很有价值，能减少高光抖动。

## 局限

- 距离估计依赖 Lipschitz 近似和 threshold，参数改动过大可能破坏安全 marching。
- 场景只展示 metaballs，不含碰撞、流体或拓扑控制。
- 环境贴图对最终观感影响很大，缺失时会显得平。

## 二次复查记录

这条应放进“implicit field 与可 march 的 metaballs”章节。普通 metaballs 常直接累加 potential field，但这里把每个 blob 限定在自身半径内，半径外使用 bounding sphere 距离推进，半径内才累加五次多项式 falloff。因此 ray 在空空间不会被全局势场拖慢。

五次多项式是教学重点。源码注释说明 `6x^5 - 15x^4 + 10x^3` 在端点一阶、二阶导为 0，`sdMetaBalls` 使用它的补函数累积 field，并跟踪 Lipschitz 相关的 `h` 来把 `threshold-field` 近似转成距离。命中表面后 `norMetaBalls` 解析求 field 梯度，比差分法线更稳定。

材质也利用 field 贡献：命中后再次遍历 8 个 blob，用当前点到每个 blob 的 normalized distance 得到贡献权重，再混合绿色、白色、黄色等颜色。融合区颜色自然过渡，和几何融合逻辑一致。手册中应把它与普通 smooth min SDF balls 区分开：这是 scalar field threshold，不是 SDF union。

## 后续复查重点

- 标签建议：metaballs、quintic falloff、bounded field、Lipschitz distance、解析法线、field-based material。
- 手册中应画出半径内 field 与半径外 bounding distance 的双路径。
- 可与 smooth union 球体区分：本条是 thresholded implicit field。
