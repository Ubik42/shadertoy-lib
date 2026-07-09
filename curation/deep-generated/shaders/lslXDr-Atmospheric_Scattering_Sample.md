# Atmospheric Scattering Sample

```yaml
id: lslXDr
name: Atmospheric Scattering Sample
author: gltracy
source_url: https://www.shadertoy.com/view/lslXDr
local_folder: assets/love-top-1000/000349-lslXDr-Atmospheric_Scattering_Sample
render_sample: artifacts/render-samples/lslXDr-Atmospheric_Scattering_Sample.png
deep_status: reviewed_visual_and_code_atmospheric_rayleigh_mie_scattering_quality
```

## 视觉判断

截图是黑色行星盘面外的一圈大气辉光。内侧靠近地平线是橙红色，外层逐渐过渡到蓝灰色，像日食或从太空看行星大气边缘。

## 代码理解

单 Image pass，是 GPU Gems 2 大气散射公式的教学实现。`ray_vs_sphere` 求视线和内外两个球壳的交点；`density` 用高度指数衰减表示大气密度；`optic` 沿一段路径积分光学厚度。

`in_scatter` 是主积分：沿相机视线采样 80 次，分别累积 Rayleigh 和 Mie 密度，并对每个采样点再沿太阳方向做 8 次 `optic` 估计外散射遮挡。`phase_ray` 和 `phase_mie` 决定不同散射相函数，`k_ray`、`k_mie`、`k_mie_ex` 控制波长依赖和消光。最后相机绕行星旋转，射线只在外层大气球和内层行星球之间积分。

## 重写简介

一个大气散射教学样本。它把行星和大气建成同心球壳，沿视线积分 Rayleigh/Mie 密度，并沿太阳方向估算光学厚度，从而得到行星边缘的蓝色外晕和红橙色地平线辉光。

## 可复用技巧

- 行星大气可以拆成内球遮挡和外球采样范围。
- 视线积分加太阳方向二次积分，是体积散射的标准简化框架。
- Rayleigh/Mie 相函数分开累积，便于调蓝天、霞光和前向散射。

## 局限

- 这是公式样本，没有地表、云层、阴影地形或真实单位标定。
- 步数固定，近地平线区域可能有采样带或精度限制。
- 只表现外太空视角的大气环，不是完整天空渲染器。

## 二次复查记录

这篇适合放在“大气散射公式入门”的章节。它和体积云、雾气不同，核心是行星外层薄壳中的 Rayleigh/Mie 散射积分。画面简单但概念完整：内球是行星遮挡，外球是大气边界，视线只在两者之间的壳层中积分。

`ray_vs_sphere` 负责求相机 ray 与内外球的交点；`density(pos)` 根据高度做指数衰减，表示越靠近地表空气越密。`optic(a,b)` 沿一段路径积分光学厚度，用来估计光从太阳到采样点、或从采样点到相机途中被吸收/散射掉多少。

`in_scatter()` 是主函数：沿视线采样约 80 步，每个点分别累积 Rayleigh 和 Mie 密度；同时从该点沿太阳方向做 8 步 `optic`，估计外散射遮挡。`phase_ray` 和 `phase_mie` 控制散射角度分布，`k_ray`、`k_mie`、`k_mie_ex` 控制不同波长的散射/消光。最终蓝色外晕和红橙地平线来自密度、光路长度和波长依赖共同作用。

手册中可把它和 `VolumetricIntegration` 对照：后者讲通用参与介质数值积分，本篇讲特定大气模型的 Rayleigh/Mie 物理意义。复用到完整天空或行星渲染时，还需要真实尺度、太阳角、地表反照率、云层和多重散射；但作为公式骨架，它比风格化天空 shader 更适合教学。

## 质量审计记录

这篇应归到“行星大气散射 / Rayleigh-Mie 单次散射 / 球壳体积积分”。本地样张是黑色行星盘外的蓝灰大气外晕和橙红地平线辉光，画面简洁但物理概念明确。

源码基于 GPU Gems 2 大气散射章节：`ray_vs_sphere()` 求相机 ray 与内外球壳交点，`density()` 用高度指数衰减表示大气密度，`optic()` 沿线段积分光学厚度，`in_scatter()` 沿视线采样 80 步并对每个点沿太阳方向做 8 步外散射估计。`phase_ray()`、`phase_mie()`、`k_ray`、`k_mie` 和 `k_mie_ex` 分别控制 Rayleigh/Mie 相函数、波长依赖和消光。

教学价值在于把体积云/雾和大气物理区分开：这里的关键是球壳、光学厚度、相函数和波长依赖。源码未见明确标准许可证；可作为公式学习样本，工程复用还需补真实尺度、地表、云层、多重散射和曝光控制。
