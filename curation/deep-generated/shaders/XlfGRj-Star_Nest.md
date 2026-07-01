# Star Nest

```yaml
id: XlfGRj
name: Star Nest
author: Kali
source_url: https://www.shadertoy.com/view/XlfGRj
local_folder: assets/love-top-1000/001172-XlfGRj-Star_Nest
render_sample: artifacts/render-samples/XlfGRj-Star_Nest.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一张深空照片：黑褐色尘埃背景中布满密集星点，右上偏中有一个蓝白色高亮星团，周围有冷色星云雾状结构。画面没有几何物体，完全依靠密度累积和亮点分布产生空间深度。

## 代码理解

单 Image pass，无外部输入。代码顶部参数非常关键：

- `iterations 17`
- `volsteps 20`
- `formuparam`
- `darkmatter`
- `distfading`
- `saturation`

主循环分两层：外层沿视线做 `volsteps` 体积采样，内层对点做折叠/迭代公式，累积 `a` 作为亮度和密度。`darkmatter` 抑制靠近相机的过亮部分，`distfading` 让远处渐弱，最后按饱和度混合颜色。

## 重写简介

一个体积化的 kaliset 分形星云 shader。它沿视线多步采样，每个采样点再做多次折叠迭代，把迭代变化量累积为星尘密度和亮点强度。视觉上接近深空星团照片：大量微小星点、暗尘埃和蓝白高亮云核。适合学习“分形公式如何变成体积星云”。

## 可复用技巧

- 外层 raymarch + 内层分形迭代，是星云/尘埃场的高性价比结构。
- `darkmatter` 这种参数可以人为压暗近处密度，避免画面糊成一团。
- 把亮度累积和颜色饱和度分开调，容易得到天文照片感。

## 局限

- 没有真实天体物理，只是视觉上像星云。
- 结构高度参数化，换参数会从星云变成抽象噪声。

