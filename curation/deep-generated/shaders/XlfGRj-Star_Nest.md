# Star Nest

```yaml
id: XlfGRj
name: Star Nest
author: Kali
source_url: https://www.shadertoy.com/view/XlfGRj
local_folder: assets/love-top-1000/001172-XlfGRj-Star_Nest
render_sample: artifacts/render-samples/XlfGRj-Star_Nest.png
deep_status: reviewed_visual_and_code_mit_kaliset_star_nest_quality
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

## 二次复查记录

这篇是“分形公式如何变成体积星云”的经典小样本，应该放在体积/分形章节的早期。它几乎没有场景组织，也没有复杂材质；全部画面来自两层循环：外层沿视线走 `volsteps=20` 个采样点，内层对每个点做 `iterations=17` 次 folding 公式 `p=abs(p)/dot(p,p)-formuparam`。这个公式每次把空间点拉回、反演、偏移，迭代变化量累积成星尘亮度。

最重要的是亮度并不直接来自最终 p，而来自每次迭代长度变化的累计。代码用 `pa` 保存上一次长度，`a += abs(length(p)-pa)`，让轨道变化剧烈的位置变亮。外层每推进一步，会把 `a` 按 `vec3(s, s*s, s*s*s*s)` 分配到颜色通道，因此不同距离的星尘自然带有深浅和冷暖变化。`v += fade` 还会给背景加基础雾感，让画面不是只有孤立点。

`darkmatter` 和 `distfading` 是避免画面糊掉的两个手动控制。`darkmatter-a*a*.001` 会在亮度过高处压低近处贡献，尤其在前几步之后降低 fade，让黑暗尘埃区域从星云里“挖出来”；`distfading` 则让远处逐渐衰减。最后 `mix(vec3(length(v)), v, saturation)` 把结构亮度和颜色饱和度分开控制，得到类似深空照片的蓝白核心和暗尘。

教学时不要把它讲成真实天文模拟。它没有星体、散射介质或物理辐射，只是把 kaliset 式折叠迭代沿 ray 累积成体积图像。它适合训练读者理解“内层分形迭代提供密度/亮点，外层 raymarch 提供空间深度”的模式；后续可以再和 mandelbulb、体积云、星际尘埃 shader 对照。

## 质量审计记录

本条是“分形体积星云”的核心入口。它比大多数宇宙背景更适合教学，因为参数集中在顶部，结构也非常清楚：外层 `volsteps` 沿视线推进，内层 `iterations` 对每个采样点做 kaliset 折叠，轨道长度变化量累积成星尘亮度。

教学书中应把它放在 `Simplicity Galaxy` 旁边，但要区分二者：`Simplicity Galaxy` 是屏幕空间双层分形星云背景，`Star Nest` 是沿 ray 的体积采样；前者更轻，后者更能解释“空间深度”。它也应和 `Clouds` 对照：两者都是体积累积，但一个密度来自 fBM 云场，一个亮度来自分形轨道变化。

最重要的学习点是 `darkmatter`。这不是物理暗物质，而是人为压暗过亮近处密度的构图参数，用来从高亮星尘里挖出暗尘埃层次。读者改参数时应先调 `iterations/volsteps/formuparam/darkmatter/distfading/saturation`，再考虑颜色。

授权为 MIT，可作为学习和可复用参考，但仍应保留作者和许可说明。
