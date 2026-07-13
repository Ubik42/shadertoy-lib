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

## 简介

一个体积化的 kaliset 分形星云 shader。它沿视线多步采样，每个采样点再做多次折叠迭代，把迭代变化量累积为星尘密度和亮点强度。视觉上接近深空星团照片：大量微小星点、暗尘埃和蓝白高亮云核。适合学习“分形公式如何变成体积星云”。

## 视觉理解

截图像一张深空照片：黑褐色尘埃背景中布满密集星点，右上偏中有一个蓝白色高亮星团，周围有冷色星云雾状结构。画面没有几何物体，完全依靠密度累积和亮点分布产生空间深度。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。代码顶部参数非常关键：

- `iterations 17`
- `volsteps 20`
- `formuparam`
- `darkmatter`
- `distfading`
- `saturation`

主循环分两层：外层沿视线做 `volsteps` 体积采样，内层对点做折叠/迭代公式，累积 `a` 作为亮度和密度。`darkmatter` 抑制靠近相机的过亮部分，`distfading` 让远处渐弱，最后按饱和度混合颜色。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：空间重复、镜像、折叠与分形距离估计、云、雾、烟与体积积分。难度 3，定位：核心样本。

学习说明：

一个体积化的 kaliset 分形星云 shader。它沿视线多步采样，每个采样点再做多次折叠迭代，把迭代变化量累积为星尘密度和亮点强度。视觉上接近深空星团照片：大量微小星点、暗尘埃和蓝白高亮云核。适合学习“分形公式如何变成体积星云”。

学习要点：
- 外层 `volsteps` 沿视线提供空间深度，内层 `iterations` 对每个采样点做 kaliset 折叠；这是把分形公式转成体积星云的核心结构。
- 亮度来自轨道长度变化量 `abs(length(p)-pa)` 的累计，而不是某个最终距离值；变化越剧烈的位置越像星尘和亮点。
- `darkmatter` 是构图参数，用来压暗近处过亮密度并挖出暗尘埃层次，学习时不要按字面理解成天体物理。
- `distfading`、`saturation` 和 `vec3(s,s*s,s*s*s*s)` 的通道权重共同决定星云的深度、冷暖和照片感。
- 这篇适合作为体积星云入门：它没有模型、材质和复杂后期，所有画面几乎都能回到两层循环与少数顶部参数。

练习方向：
- 第一阶段写最小 kaliset 体积星云。固定相机，外层 12 到 20 步沿 ray 采样，内层 8 到 17 次执行 `abs(p)/dot(p,p)-formuparam` 折叠，先只输出灰度亮度。
- 第二阶段拆亮度来源。分别显示 `length(p)`、`abs(length(p)-pa)` 和累计 `a`，确认星点/尘埃来自轨道长度变化，而不是最终点坐标本身。
- 第三阶段建立参数表。把 `iterations`、`volsteps`、`formuparam` 做成可调参数，记录它们对星点密度、空间厚度、分形尺度和画面噪声的影响。
- 第四阶段调暗尘结构。单独调试 `darkmatter` 与 `distfading`，从 0 逐步增加，观察星云从过曝雾团变成有暗尘、远近层次和中心留白的过程。
- 第五阶段调色与饱和度。调整 `saturation` 与 `vec3(s,s*s,s*s*s*s)` 通道权重，把同一个密度场做成蓝白深空、红色尘埃、低饱和黑白三版。
- 第六阶段和其它体积对照。与 `Clouds`、`Simplicity Galaxy` 做对比，说明本例是沿 ray 的分形轨道亮度，不是 fBM 云密度或屏幕空间星云。
- 第七阶段写物理边界。注明它是艺术化分形星云而非真实天体物理；MIT 许可复用时保留作者和许可说明。
- 做双循环示意：外层 volstep 的采样位置和内层 iterations 的折叠轨道分别可视化，帮助学习者区分“空间深度”和“分形亮点”两种循环。
- 建立参数敏感性表：`iterations`、`volsteps`、`formuparam`、`darkmatter`、`distfading`、`saturation` 分别低/中/高对比星点密度、暗尘、过曝和性能。
- 输出暗尘调试图：显示 `a`、`darkmatter-a*a*.001`、fade 变化和最终颜色，解释 darkmatter 是构图压暗项，不是物理暗物质。
- 做相机路径与 tile 参数测试：轻微移动相机、改变 tiling/zoom 后观察星团是否漂移、重复或糊成雾团。星云类 shader 很依赖尺度和重复边界。
- 前端学习页建议把它设为“分形体积星云入门”，提供 MIT 许可说明、参数 preset 和与 Simplicity Galaxy/Clouds 的对照入口。

## 其他信息

### 可复用技巧

- 外层 raymarch + 内层分形迭代，是星云/尘埃场的高性价比结构。
- `darkmatter` 这种参数可以人为压暗近处密度，避免画面糊成一团。
- 把亮度累积和颜色饱和度分开调，容易得到天文照片感。

### 局限

- 没有真实天体物理，只是视觉上像星云。
- 结构高度参数化，换参数会从星云变成抽象噪声。

### 二次复查记录

这篇是“分形公式如何变成体积星云”的经典小样本，应该放在体积/分形章节的早期。它几乎没有场景组织，也没有复杂材质；全部画面来自两层循环：外层沿视线走 `volsteps=20` 个采样点，内层对每个点做 `iterations=17` 次 folding 公式 `p=abs(p)/dot(p,p)-formuparam`。这个公式每次把空间点拉回、反演、偏移，迭代变化量累积成星尘亮度。

最重要的是亮度并不直接来自最终 p，而来自每次迭代长度变化的累计。代码用 `pa` 保存上一次长度，`a += abs(length(p)-pa)`，让轨道变化剧烈的位置变亮。外层每推进一步，会把 `a` 按 `vec3(s, s*s, s*s*s*s)` 分配到颜色通道，因此不同距离的星尘自然带有深浅和冷暖变化。`v += fade` 还会给背景加基础雾感，让画面不是只有孤立点。

`darkmatter` 和 `distfading` 是避免画面糊掉的两个手动控制。`darkmatter-a*a*.001` 会在亮度过高处压低近处贡献，尤其在前几步之后降低 fade，让黑暗尘埃区域从星云里“挖出来”；`distfading` 则让远处逐渐衰减。最后 `mix(vec3(length(v)), v, saturation)` 把结构亮度和颜色饱和度分开控制，得到类似深空照片的蓝白核心和暗尘。

教学时不要把它讲成真实天文模拟。它没有星体、散射介质或物理辐射，只是把 kaliset 式折叠迭代沿 ray 累积成体积图像。它适合训练读者理解“内层分形迭代提供密度/亮点，外层 raymarch 提供空间深度”的模式；后续可以再和 mandelbulb、体积云、星际尘埃 shader 对照。

### 质量审计记录

本条是“分形体积星云”的核心入口。它比大多数宇宙背景更适合教学，因为参数集中在顶部，结构也非常清楚：外层 `volsteps` 沿视线推进，内层 `iterations` 对每个采样点做 kaliset 折叠，轨道长度变化量累积成星尘亮度。

教学书中应把它放在 `Simplicity Galaxy` 旁边，但要区分二者：`Simplicity Galaxy` 是屏幕空间双层分形星云背景，`Star Nest` 是沿 ray 的体积采样；前者更轻，后者更能解释“空间深度”。它也应和 `Clouds` 对照：两者都是体积累积，但一个密度来自 fBM 云场，一个亮度来自分形轨道变化。

最重要的学习点是 `darkmatter`。这不是物理暗物质，而是人为压暗过亮近处密度的构图参数，用来从高亮星尘里挖出暗尘埃层次。读者改参数时应先调 `iterations/volsteps/formuparam/darkmatter/distfading/saturation`，再考虑颜色。

授权为 MIT，可作为学习和可复用参考，但仍应保留作者和许可说明。
