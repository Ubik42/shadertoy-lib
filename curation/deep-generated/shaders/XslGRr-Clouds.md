# Clouds

```yaml
id: XslGRr
name: Clouds
author: iq
source_url: https://www.shadertoy.com/view/XslGRr
local_folder: assets/love-top-1000/001613-XslGRr-Clouds
render_sample: artifacts/render-samples/XslGRr-Clouds.png
deep_status: reviewed_visual_and_code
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

