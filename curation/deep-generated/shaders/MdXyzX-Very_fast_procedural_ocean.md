# Very fast procedural ocean

```yaml
id: MdXyzX
name: Very fast procedural ocean
author: afl_ext
source_url: https://www.shadertoy.com/view/MdXyzX
local_folder: assets/love-top-1000/000685-MdXyzX-Very_fast_procedural_ocean
render_sample: artifacts/render-samples/MdXyzX-Very_fast_procedural_ocean.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是明亮日光下的低机位海面，近处波峰细节明显，远处波纹向地平线密集压缩，太阳高光沿视线方向形成一条闪烁亮带。它比 `Seascape` 更偏“快、亮、真实水面材质”，天空和太阳则相对简化。

## 代码理解

单 Image pass，无外部输入。作者说明它快是因为不用噪声，而是用很多方向不同的正弦波。主要链路如下：

- `wavedx` 给定方向、频率和时间，返回波高贡献和水平方向导数。
- `getwaves` 迭代叠加多组波，逐步改变方向、频率、权重和相位，形成非均匀海浪。
- `raymarchwater` 在高低两个平面之间沿视线找水面交点，本质是高度场求交。
- `normal` 用更多迭代数采样高度差，计算水面法线。
- `extra_cheap_atmosphere`、`getSun` 和 `aces_tonemap` 负责廉价天空、太阳盘与色调映射。

水体颜色来自反射方向的天空色、太阳高光、法线扰动和视距衰减，而不是流体模拟。代码还会随距离平滑法线，避免远处高频波纹闪烁。

## 重写简介

一个追求速度的程序海面 shader。它不用噪声纹理，而是叠加多组方向变化的正弦波构造高度场，通过短步数 raymarch 找到水面，再用高迭代法线、天空反射、太阳高光和 ACES 色调映射形成明亮真实的海洋视图。适合学习低成本无限海面和无噪声波浪合成。

## 可复用技巧

- 正弦波也能产生复杂海面，关键在方向、频率、权重的逐层变化。
- 求交迭代数和法线迭代数可以分开，视觉质量集中花在法线上。
- 距离越远越平滑法线，可以抑制 aliasing。
- 简化大气加窄太阳高光，足以支撑水面反射。

## 局限

- 没有泡沫、岸线、船只交互或破碎浪。
- 波形是解析叠加，不具备物理流体状态。
- 构图强依赖固定低机位和太阳方向。
