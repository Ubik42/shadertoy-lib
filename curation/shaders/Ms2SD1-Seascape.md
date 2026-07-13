# Seascape（历史整理卡）

```yaml
id: Ms2SD1
name: Seascape
author: TDM
source_url: https://www.shadertoy.com/view/Ms2SD1
local_folder: assets/love-top-1000/002218-Ms2SD1-Seascape
render_sample: artifacts/render-samples/Ms2SD1-Seascape.png
current_deep_note: curation/deep-generated/shaders/Ms2SD1-Seascape.md
rights_notes: 源码注释包含 Creative Commons BY-NC-SA 3.0；本地学习参考时保留署名，公开复用需要遵守许可。
needs_deep_dive: true
```

这是一张早期手写知识卡，保留用于追溯最初的整理方式。当前权威版本请看 `curation/deep-generated/shaders/Ms2SD1-Seascape.md`，学习路线请看 `docs/用户阅读/1000个Shader分类学习路线.md`。

## 重写简介

这是一个完全程序化的海面渲染器：低机位镜头贴近深蓝色海浪，远处是浅色地平线。它不依赖纹理输入，而是用多层程序波形构造海面高度场，追踪视线与高度场的交点，再用详细高度图估算法线，并通过天空反射、Fresnel、水体颜色、距离衰减和太阳高光形成摄影感海面。

## 视觉分类

- 程序化海洋
- 开阔水面地平线
- 动态波浪高度场
- 近似写实光照
- 无外部纹理依赖

## 技术分类

- 单 Image pass
- 高度场追踪
- 程序噪声与多层 wave octave
- Fresnel 反射/水色混合
- 差分法线估计

## 代码在做什么

核心不是通用 SDF raymarching，而是把海面当作随时间变化的单值高度场。`sea_octave` 生成带 choppy 形变的波形单元；`map` 和 `map_detailed` 用不同频率、振幅叠加出大浪和细节。便宜的 `map` 用来求交，细节更高的 `map_detailed` 用来估算法线。

求交方式是先在近远距离之间找到高度场穿越区间，再用插值逐步逼近水面。这比通用距离场步进更适合无限海面，也解释了为什么它能在单 pass 中完成较稳定的海浪画面。

着色阶段用 Fresnel 控制反射强度：掠射角更多看到天空反射，正视角更多看到水体颜色；太阳方向叠加窄高光，最后用 gamma/调色让海面更厚重。

## 可复用做法

- 用便宜高度图求交，用详细高度图求法线。
- 逐层提高频率、降低振幅，叠出从大浪到碎波的层次。
- 用 Fresnel 让远处水面更反光，近处水面更显水色。
- 用距离衰减补充近景海水厚度，不必真的做体积水。

## 适合学习什么

适合作为程序海面、水体光照和无贴图波浪的入门核心案例。不适合直接学习岸线、泡沫、船体交互、水下焦散或真实流体模拟。

## 本地渲染复查

本地预览可以得到稳定的海面截图，能看到地平线、细节法线、蓝色水体和太阳高光，是单 pass 程序 shader 的良好验证样本。
