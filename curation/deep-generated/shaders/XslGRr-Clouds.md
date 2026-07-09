# Clouds

```yaml
id: XslGRr
name: Clouds
author: iq
source_url: https://www.shadertoy.com/view/XslGRr
local_folder: assets/love-top-1000/001613-XslGRr-Clouds
render_sample: artifacts/render-samples/XslGRr-Clouds.png
deep_status: reviewed_visual_and_code_restricted_volumetric_clouds_quality
```

## 视觉判断

本地截图显示一个近距离云层：下半部分是厚重、柔软、偏灰蓝的云体，上方露出淡蓝天空，左侧有暖色日照。画面没有明显地面或物体，重点是体积云边缘、内部阴影和天空渐变。

这个 shader 看起来写实，但源码注释明确说它不是物理正确云。它是“看起来好”的体积 raymarch，而不是严格大气散射模拟。

## 代码理解

单 Image pass，但依赖纹理和 volume 输入。`noise` 可以走 3D texture 或 2D texture 方式，`map` / `map2` / `map3` / `map4` / `map5` 提供不同 octave 数量的 fbm 密度版本。`raymarch` 在云层 slab 内累积颜色和 alpha。

关键点是光照：它没有完整散射，也没有真正阴影体积，而是在每个 march step 只额外采样一次太阳方向的密度差，用方向导数近似“哪里受光、哪里变暗”。这个技巧让云层有体积感，但成本比梯度法低。

## 重写简介

一个基于 fbm 密度场的体积云 raymarcher。它通过纹理噪声构造云密度，在有限高度云层中做 alpha 累积，并用沿太阳方向的一次额外采样近似云体受光。视觉上是柔软、写实但非物理的云海，适合学习低成本体积云、LOD 噪声和方向导数光照。

## 可复用技巧

- 云体可先限制在 slab 高度范围内，减少无效 march。
- 使用不同 octave 数量的 map 函数，近处细节多、远处细节少。
- 用 blue/noise texture 抖动起点，减少 banding。
- 方向导数可替代完整法线梯度，给云层提供廉价光照。

## 局限

- 依赖纹理/volume 输入，本地渲染要确认媒体映射完整。
- 不是物理散射模型，不适合作为真实大气模拟依据。
- 版权注释有严格限制；本地理解可以，后续训练/发布要过滤。

## 二次复查记录

这个 shader 是体积云学习里“视觉优先、成本可控”的代表。它没有模拟湿度、相函数和多次散射，而是把云体压成一个有限高度 slab，在 slab 内对 fbm 密度做前向 alpha 累积。`map(p, oct)` 的返回值把多层噪声、低频覆盖 `g*g` 和高度项 `-p.y` 合成密度，所以云的轮廓来自噪声场与高度衰减共同作用。

性能结构很清楚：raymarch 先用上下两个 bounding plane 找到最短积分区间，再用抖动起点减少 banding；步长 `dt=max(0.05,0.02*t)` 随距离增加，远处少采样；`oct = 5-int(log2(1+t*0.5))` 让远处云少算 octave。源码后半还提供了 `map5/map4/map3/map2` 和 `MARCH` 宏的分段版本，本质也是“近处细节多、远处细节少”。

光照是它最适合教学的取舍。每个采样点只额外沿太阳方向采一次 `map(pos+0.3*sundir)`，用密度差近似方向导数：如果沿太阳方向密度更低，当前点更像迎光边缘；如果更密，就更暗。这个单采样技巧比完整三维梯度便宜很多，却能给云边和内部层次足够的体积感。

迁移时应保留三层思路：先限制体积边界，再按距离降低密度细节，最后用方向导数做廉价光照。它适合实时天空云、雾团、烟层背景和非物理云海；如果要日落厚云、多层云影或真实大气，需要补相函数、Beer-Lambert 透射和更完整的光路积分。

## 质量审计记录

本条是写实体积云的核心入门样本。它不应被“大气散射”主类覆盖，因为作者明确说它不是物理正确云：没有真实 extinction、没有阴影体、没有 scattering 模型，也没有线性空间能量守恒。它的正确定位是“云层_云海 / 体积 raymarch / fBM 密度 / 廉价方向导数光照”。

教学上应把它放在 `Protean clouds` 之前。`Clouds` 先教有限高度 slab、密度累积、步长、LOD octave 和前向 alpha；`Protean clouds` 再展示抽象体积场如何用动态步长和非均匀 fog 做得更激进。这样学习顺序从自然云到风格化体积更清楚。

最值得讲清楚的是单次额外采样光照：`den - map(pos + 0.3*sundir)` 近似太阳方向上的密度变化，不需要完整三维梯度，却能制造迎光云边。这个技巧比“多采几次做法线”更便宜，非常适合实时云、烟雾和雾团。

权利边界需要保留：源码声明不能分发、不能用于项目或训练 AI。本知识库只保留个人学习摘要和链接引用，不把源码片段纳入可复用库。
