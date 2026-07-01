# Volumetric explosion

```yaml
id: lsySzd
name: Volumetric explosion
author: Duke
source_url: https://www.shadertoy.com/view/lsySzd
local_folder: assets/love-top-1000/000569-lsySzd-Volumetric_explosion
render_sample: artifacts/render-samples/lsySzd-Volumetric_explosion.png
deep_status: reviewed_visual_and_code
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
