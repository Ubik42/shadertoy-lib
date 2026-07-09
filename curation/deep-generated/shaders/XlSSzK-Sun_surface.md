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

## 二次复查记录

这篇适合放在“发光表面/密度阈值累积”的章节。它不是普通地形加光照，而是把太阳表面看成一层会在阈值附近发光的半体积介质。对火焰、熔岩、等离子体这类效果，材质 diffuse/specular 往往不如“靠近表面就累积密度和黑体色”直接。

`SunSurface(pos)` 先用多层 `cosNoise` 得到高度 `h`，把 `pos.y-h` 当作基础距离；随后加入周期性 torus/ring 结构，并用 `smin` 与高度场融合，形成类似磁环、喷发和翻滚表面的局部结构。`map(p)` 再对坐标做旋转和高频 fBM 扰动，给表面增加抖动和颗粒。

主循环沿 ray 前进时不等待精确命中。每步拿到距离 `d` 后，如果 ray 进入阈值附近，就计算 local density `ld`，再用 `(1-td)*ld` 得到当前权重 `w`，累积总密度 `td` 和颜色强度 `tc`。当总密度接近不透明、距离太小或射线太远时提前结束。最后 `firePalette(tc.x)` 用近似黑体/火焰色板把强度映射为红、橙、黄、白。

手册中可把它和 `VolumetricIntegration` 区分：`Sun surface` 是风格化发光密度累积，不追求物理散射方程；`VolumetricIntegration` 是参与介质公式样本。复用时要控制曝光和 tone mapping，否则亮部很容易全白。

## 质量审计记录

审计结论：这篇应放在发光表面/密度阈值累积章节。截图中的太阳表面不是靠普通漫反射和高光完成，而是由噪声高度场、周期环状结构、高频 fBM 扰动和沿射线的密度累积共同形成。

教学手册应把它和真正的体积散射分开讲：`SunSurface` 负责提供翻滚表面与日珥式结构，主循环在距离阈值内累积 local density，最后用火焰/黑体 palette 把强度映射到红橙黄白。它更像“发光介质层贴近表面”的图像模型，而不是物理太阳模拟。

复用价值在火焰、熔岩、等离子体、能量屏障等高温效果。关键参数是阈值厚度、密度累积权重、曝光/tone mapping 和 palette；如果这些不受控，画面会迅速过曝成白块，截图里的强烈地平线就是这一特性的典型表现。
