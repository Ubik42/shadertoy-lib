# Raymarching Basic

```yaml
id: Ml2XRD
name: Raymarching Basic
author: gyabo
source_url: https://www.shadertoy.com/view/Ml2XRD
local_folder: assets/love-top-1000/000177-Ml2XRD-Raymarching_Basic
render_sample: artifacts/render-samples/Ml2XRD-Raymarching_Basic.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极简 raymarching 基础示例。它用一个 `map` 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。

## 视觉理解

截图是彩色抽象管线/空间结构，视角像在一个由重复圆管和波动墙面组成的隧道中穿行。颜色来自 ray 方向和距离，画面更像 raymarching 入门练习，而不是完整材质场景。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，只有 45 行。`map` 混合了两类距离：`w1/w2` 是带正弦扰动的平面/墙体项，`s1/s2` 是 `mod` 重复后的圆形截面项，形成周期性柱/管和波状墙面。`rot` 是二维旋转。

`mainImage` 把屏幕坐标变成 ray direction，并随时间两次旋转/换轴，让相机在 `pos = vec3(0,0,time)` 中向前移动。主循环 100 步，`t += map(...) * 0.45`，命中阈值 `0.001`。颜色用 `sqrt(t*0.1)` 和 `abs(dir)` 做简单映射，并加了 `map(ip - 0.1) - tt` 形成近似边缘/法线感；alpha 写成 `1/(t^4)`。

### 教学拆解建议

- 标签建议：raymarch 入门、重复圆管、非严格距离场、保守步进、方向着色。
- 手册中应作为基础例子，接在“ray setup”和“sphere tracing loop”之后。
- 可与高质量 SDF 场景区分：本条用于理解骨架，不用于讲完整光照。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、空间重复、镜像、折叠与分形距离估计。难度 2，定位：教程样本。

学习说明：

一个极简 raymarching 基础示例。它用一个 `map` 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。

学习要点：
- 入门 shader 可以只保留 map、rot、march loop 三块，便于讲清 raymarching。
- mod(p.xy, period) 是快速生成无限重复管线的常用手段。
- 没有显式法线时，也可以用相邻 SDF 值差做一点边缘强调。
- 多次旋转和轴置换能让简单重复结构变得更有空间变化。

练习方向：
- 第一阶段只保留最小骨架。实现 `map`、`rot`、march loop 三块：从屏幕坐标生成 ray direction，让 ray origin 随时间沿 z 轴前进，确认最小 sphere tracing 可以形成可穿行空间。
- 第二阶段拆距离场来源。把 `map` 中的正弦扰动墙面 `w1/w2` 和 `mod` 重复圆管 `s1/s2` 分开显示，每次只开一项，观察二维截面如何变成沿相机方向延展的空间结构。
- 第三阶段理解 `mod` 重复。改变周期、圆管半径和旋转顺序，记录重复结构从走廊、隧道到抽象格栅的变化，并输出局部 cell 坐标辅助理解空间折返。
- 第四阶段实验保守推进。故意把推进系数从 `1.0`、`0.75`、`0.45` 到 `0.2` 逐档降低，比较严格 SDF、非严格 distance estimator 和 understep 之间的关系，记录穿透、变慢和稳定性的差别。
- 第五阶段保留无灯光着色。只用 `abs(dir)`、`sqrt(t)`、march 步数和相邻 SDF 差值做方向着色/边缘强调，理解极简 demo 如何在没有法线和阴影时制造空间感。
- 第六阶段补规范光照分支。用差分法线、单点光、ambient、fog 和步数 AO 重写同一距离场，对比最小 demo 与完整 SDF 场景在代码结构、成本和视觉信息上的差异。
- 第七阶段做入门章节定位。把它作为 raymarching skeleton：读者先学 ray setup、distance estimator、march loop 和基础着色，再进入复杂材质、阴影或反射案例。

### 学习拆解与前端展示补充

- 这篇应作为 raymarching skeleton 入门页。前端要把屏幕 uv、ray origin、ray direction、时间前进和 march loop 每一步可视化。
- `map` 要分项显示：正弦墙面 `w1/w2`、重复圆管 `s1/s2`、混合后的 distance estimator、局部 cell 坐标。
- 保守推进要做滑块：推进系数 1.0、0.75、0.45、0.2 对应穿透、稳定、变慢的变化，让用户理解非严格距离场为什么 understep。
- 着色页要保持“无真实光照”边界：ray direction 颜色、距离颜色、步数颜色、相邻 SDF 差边缘和完整法线光照改写版本分开。
- 前端展示建议：做成“Raymarching Basic 骨架页”，包含 ray setup 图、march 步进动画、map 分量、understep 对照、最小着色和规范光照分支。

## 其他信息

### 可复用技巧

- 入门 shader 可以只保留 `map`、`rot`、march loop 三块，便于讲清 raymarching。
- `mod(p.xy, period)` 是快速生成无限重复管线的常用手段。
- 没有显式法线时，也可以用相邻 SDF 值差做一点边缘强调。
- 多次旋转和轴置换能让简单重复结构变得更有空间变化。

### 局限

- 没有真实法线、光照、阴影和材质。
- 距离函数混合不严格，`t += d*0.45` 只是保守推进。
- alpha 的 `1/t^4` 更像视觉实验，实际合成中未必有意义。

### 二次复查记录

这条应放进“raymarching 最小结构与创意距离场”章节。它的学习价值在于非常短：一个 `map` 函数、一个 2D `rot`、一个随时间向前走的 ray origin、一个 100 次循环的 marcher。它适合在手册里作为从“屏幕像素变成 ray，再用距离场推进”的最小可读样本。

`map` 并不是严格 SDF。`w1/w2` 是带正弦扰动的墙面项，`s1/s2` 是对 `p.xy` 和 `p.yz` 做 `mod(..., 2.0)` 后得到的重复圆管截面，最后把这些距离混在一起。因为函数不严格，推进时使用 `t += tt * 0.45`，用小于 1 的倍率降低穿透风险。这一点适合用来讲真实 SDF 与 demo distance estimator 的区别。

着色同样是入门式的：颜色主要来自 `abs(dir)` 和 `sqrt(t*0.1)`，没有法线和灯光；`max(0.0, map(ip - 0.1) - tt)` 是用相邻点距离差制造一点边缘感。它的独特亮点不在画质，而在展示“少量数学结构加相机旋转，就能得到可穿行空间”的 shader 思维。

### 质量审计记录

审计结论：这篇应归入 raymarching minimum skeleton / creative distance estimator。它是理解 ray setup、march loop 和距离场推进的短例子，不是完整 SDF 光照场景。

教学手册中建议把它放在基础章节，用来解释“一个可穿行空间最少需要哪些块”：屏幕坐标转 ray direction，时间驱动 ray origin，`map` 混合波动墙面和 `mod` 重复圆管，循环里用 `t += tt*0.45` 保守推进。着色只用 `abs(dir)`、距离和一个相邻 SDF 差值，不应把它当成法线/灯光范例。

质量边界：无外部资源，源码未见明确许可证。`map` 不是严格 signed distance，0.45 的 understep 是避免穿透的经验值；alpha 的 `1/t^4` 在普通不透明显示里实际意义很弱。它适合教学“骨架思维”，不适合拿来评估高质量材质或阴影。
