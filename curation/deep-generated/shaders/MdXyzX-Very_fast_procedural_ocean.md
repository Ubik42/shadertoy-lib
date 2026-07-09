# Very fast procedural ocean

```yaml
id: MdXyzX
name: Very fast procedural ocean
author: afl_ext
source_url: https://www.shadertoy.com/view/MdXyzX
local_folder: assets/love-top-1000/000685-MdXyzX-Very_fast_procedural_ocean
render_sample: artifacts/render-samples/MdXyzX-Very_fast_procedural_ocean.png
deep_status: reviewed_visual_and_code_mit_fast_analytic_ocean_quality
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

## 二次复查记录

这个 shader 是“快速海面不一定要噪声”的很好案例。`wavedx` 用 `exp(sin(x)-1)` 产生偏尖的波峰，并返回波高和沿波方向的导数；`getwaves` 迭代多组方向、频率、时间倍率和权重不同的波。每一层还用导数把采样位置沿波方向轻微拖拽，制造类似 choppy wave 的横向挤压，所以普通正弦叠加也能产生复杂水面。

求交和法线被明确拆开。`raymarchwater` 只用较少的 `ITERATIONS_RAYMARCH` 计算水面高度，在上下两个水层平面之间沿视线前进，找到大致交点即可；`normal()` 则用更多的 `ITERATIONS_NORMAL` 在命中点附近重新采高度差，专门服务反射高光。这样成本花在最影响观感的法线，而不是把每次求交都算得很贵。

远处抗闪烁的处理也值得学。命中后算出的法线会按距离混向竖直法线 `vec3(0,1,0)`，压掉远处高频小波；天空用 `extra_cheap_atmosphere` 和极窄太阳项提供反射源；水色由 Schlick Fresnel 反射与简单 subsurface scattering 混合，再进 ACES tone mapping。画面亮、快、稳定，靠的是这些取舍组合。

迁移到实际项目时，可以把它作为“无限海面背景/中景水面”的低成本模板：多方向解析波负责高度，短步 raymarch 找交点，高迭代法线负责高光，距离平滑控制 aliasing。若要岸线泡沫、船只扰动、风场变化、浪花破碎或水下焦散，需要再接局部交互场、泡沫遮罩和更完整的水体光照。

## 质量审计记录

这篇应作为“自然水体/快速解析海面”的核心样本。它和 `Seascape` 同属海面路线，但学习重点不同：这里追求 MIT 授权、短结构、高速度和明亮真实的水面材质；天空和大气只是服务反射的低成本环境。

源码验证它不用噪声纹理：`wavedx` 返回单个方向波的高度和导数，`getwaves` 迭代多方向、多频率、多时间倍率的解析波，并用导数拖拽采样位置制造 choppy 效果。`raymarchwater` 用较少迭代找水面，`normal` 用更多迭代求法线；远处法线混向竖直方向抑制 aliasing，最后用 Fresnel、太阳高光和 ACES tonemap 建立海面质感。

授权是 MIT，适合收为可重写模板的参考。教学书中可把它放在 `2D Clouds` 之后、复杂海洋场景之前，用来讲“解析波高度场 + 水面求交 + 反射材质”的最小可用结构。
