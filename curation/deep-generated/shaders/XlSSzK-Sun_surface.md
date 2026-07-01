# Sun surface

```yaml
id: XlSSzK
name: Sun surface
author: Duke
source_url: https://www.shadertoy.com/view/XlSSzK
local_folder: assets/love-top-1000/000282-XlSSzK-Sun_surface
render_sample: artifacts/render-samples/XlSSzK-Sun_surface.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像贴近太阳表面看到的火焰海，前景是橙红色高低起伏的等离子体地貌，远处地平线过曝成白黄色，天空是暗红。亮部非常强，整体强调炽热和体积密度。

## 代码理解

单 Image pass。`SunSurface` 先用多层 `cosNoise` 生成高度 `h`，把 `pos.y - h` 当作基础表面距离。随后构造周期性 torus/ring 结构，让表面出现喷发或磁环形状，再用 smooth min 把平面高度和环结构融合。

`map` 对坐标做旋转，并把高频 fBM 加到距离场上，形成抖动的炽热表面。主循环不是传统硬表面 shading，而是体积式累积：当距离 `d` 小于阈值 `h` 时，把局部密度 `ld=(h-d)` 累积到总密度 `td` 和颜色 `tc`，同时用随机扰动减少 banding。最后 `firePalette` 用黑体辐射近似把累积强度映射到红黄白火焰色。

## 重写简介

一个太阳表面体积 raymarch shader。它用噪声高度场和周期 torus 结构构造喷发起伏，再在射线接近表面时按密度累积颜色，最后用火焰/黑体色板把密度映射为高亮等离子体。

## 可复用技巧

- 炽热表面适合用“距离阈值内密度累积”而不是普通 diffuse shading。
- 低频高度 + 高频 fBM 能产生太阳表面的翻滚颗粒感。
- torus 与高度场 smooth min，可以做日珥或磁环形喷发。
- 黑体/火焰 palette 比手调 RGB 更容易得到红黄白高温层次。

## 局限

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 不是物理太阳模拟，主要是视觉上的等离子体表面。
- 曝光强，细节容易在亮部丢失，作为训练资料需要配合源码理解。

