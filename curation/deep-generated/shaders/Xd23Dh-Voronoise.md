# Voronoise

```yaml
id: Xd23Dh
name: Voronoise
author: iq
source_url: https://www.shadertoy.com/view/Xd23Dh
local_folder: assets/love-top-1000/000344-Xd23Dh-Voronoise
render_sample: artifacts/render-samples/Xd23Dh-Voronoise.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是灰度软细胞噪声。它不像硬边 Voronoi，也不像普通 Perlin，画面是模糊的块状细胞、暗洞和柔软过渡的混合。

## 代码理解

单 Image pass，是 IQ 对 cell noise、Perlin noise、Voronoi 的泛化演示。`hash3` 给每个网格点生成二维偏移和一个随机值。`voronoise(p,u,v)` 会遍历当前格子周围 5x5 邻域，计算 jittered feature point 到采样点的距离，并用一个随 `v` 变化的幂权重 `k` 做加权平均。

参数 `u` 控制 feature point 在格子内的偏移量，从规则格到强随机；参数 `v` 控制权重尖锐程度，从接近 cell/Voronoi 到更平滑的噪声。`mainImage` 默认让两个参数随时间变化，鼠标按下时可手动控制。

## 重写简介

一个 Voronoi 与噪声之间的连续泛化函数。它对邻近网格 feature point 的随机值按距离加权平均，并用两个参数控制点的抖动程度和距离权重尖锐度，从而在细胞噪声、平滑噪声和 Voronoi 感之间过渡。

## 可复用技巧

- 遍历邻域 feature point 后不只取最近点，也可以按距离权重平均随机值。
- `u` 控制点位 jitter，`v` 控制权重 sharpness，是很干净的噪声参数化方式。
- 鼠标映射参数空间适合做程序纹理教学/调参界面。

## 局限

- 这是基础噪声函数演示，没有场景或材质语义。
- 5x5 邻域比简单 value noise 或 classic Voronoi 更贵。
- 输出是单通道灰度，实际美术使用还需要调色、域扭曲或分层。

