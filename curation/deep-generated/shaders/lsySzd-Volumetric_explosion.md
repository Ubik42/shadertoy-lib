# Volumetric explosion

```yaml
id: lsySzd
name: Volumetric explosion
author: Duke
source_url: https://www.shadertoy.com/view/lsySzd
local_folder: assets/love-top-1000/000569-lsySzd-Volumetric_explosion
render_sample: artifacts/render-samples/lsySzd-Volumetric_explosion.png
deep_status: reviewed_visual_and_code_bounded_volumetric_explosion
```

## 视觉判断

本地截图可信。画面是黑底上的球形爆炸云，内部橙黄色高温发光，外部有深红/黑色烟团遮挡，边缘有体积 glow。它明显是体积 raymarch，而不是贴一张爆炸图。

## 代码理解

单 Image pass，输入噪声纹理和 keyboard。`VolumetricExplosion` 从 `Sphere(p,4.)` 开始，把球体距离与多层 `noise`、`fbm` 和 `SpiralNoiseC` 叠加，形成凹凸、旋涡和破碎的云团密度。`RaySphereIntersect` 先求射线与包围球的进入/退出距离，避免对整个空间积分。

主循环沿球内射线步进，采样 `map` 得到密度，再用 `computeColor(density, radius)` 将高密度/半径映射成黑烟、红色和黄色高温。代码有 `DITHERING`、可切换质量和键盘 1/2/3 缩放。最后用 Filmic tone mapping 控制高亮。

## 重写简介

一个球形体积爆炸 shader。它在包围球内 raymarch，用球体距离、fbm 和 spiral noise 生成翻滚的烟火密度，再按密度和半径映射到黑烟、红焰和黄白高温区。适合学习体积爆炸、包围体求交、spiral noise 和高动态范围 tone mapping。

## 可复用技巧

- 先与包围球求交，可以显著减少体积步进范围。
- Spiral noise 很适合模拟翻滚、卷曲的爆炸边缘。
- 颜色按 density 和 radius 双变量映射，比单纯按密度更有层次。
- dithering 能减少体积步进条带。

## 局限

- 爆炸不是物理流体模拟，没有压力波或真实燃烧化学。
- 形状主要受噪声函数控制，难以精确导演烟团位置。
- 键盘缩放在自动截图中没有覆盖。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 审计、keyboard visual-only、volumetric/cloud/explosion 和 simulation/fluid 主题；需要说明它是体积噪声积分，不是严格流体求解。
- Pass / 状态结构：单 Image pass。`VolumetricExplosion` 从 `Sphere(p,4.)` 出发，把 IQ noise、fbm 和 `SpiralNoiseC` 加到球体距离场；`RaySphereIntersect` 先求包围球进入/退出距离，主循环只在球内步进。每步用 `map` 得到局部密度，`computeColor(density,radius)` 把密度和半径映射成黑烟、红焰和黄白核心，最后用 dithering 纹理和 Filmic tone mapping 控制条带与高亮。
- 资源判断：没有模型资源；需要两张噪声/抖动纹理和 keyboard ch1。键 1/2/3 只改变观察距离/缩放，不改变核心体积结构。
- 当前预览问题：静帧可信，但默认截图没有覆盖键盘缩放和质量宏差异。
- 后续排查动作：导出不同 key 缩放和 LOW_QUALITY 开关对照；知识库拆“bounded sphere volumetric integration”“spiral noise explosion density”“density-radius fire color ramp”三个条目。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“包围球体积积分 / 爆炸火焰烟团 / spiral noise 密度 / density-radius 颜色映射”。它不是流体求解器，也不依赖 BIN volume 资源；`volumetric` 在这里指沿射线积分程序密度场。
- 源码证据：`VolumetricExplosion` 从 `Sphere(p,4.)` 开始，把 `fbm` 和 `SpiralNoiseC` 加到距离/密度场，形成翻滚破碎的烟团。`RaySphereIntersect` 先求包围球近远交点，主循环只在球内步进，避免全空间积分。
- 着色证据：`computeColor(density, radius)` 同时用局部密度和到中心半径混合黑烟、红焰和黄白核心；`DITHERING` 用纹理扰动步进条带，最后 `ToneMapFilmicALU` 压高亮。本地样张的橙黄色核心、黑烟遮挡和外缘 glow 与源码链路一致。
- 交互与资源：输入只有两张 2D 噪声/抖动纹理和 keyboard；键 1/2/3 改变观察缩放，不改变核心体积算法。没有模型、没有 3D volume texture。
- 教学拆法：先讲包围球求交限定积分范围，再拆 `fbm + SpiralNoiseC` 如何塑造烟团，最后解释 density/radius 双变量 color ramp。它适合放进“体积火焰/爆炸”，不是星云章节。
