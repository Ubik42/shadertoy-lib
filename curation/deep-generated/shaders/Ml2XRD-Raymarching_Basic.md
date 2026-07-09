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

## 视觉判断

截图是彩色抽象管线/空间结构，视角像在一个由重复圆管和波动墙面组成的隧道中穿行。颜色来自 ray 方向和距离，画面更像 raymarching 入门练习，而不是完整材质场景。

## 代码理解

单 Image pass，只有 45 行。`map` 混合了两类距离：`w1/w2` 是带正弦扰动的平面/墙体项，`s1/s2` 是 `mod` 重复后的圆形截面项，形成周期性柱/管和波状墙面。`rot` 是二维旋转。

`mainImage` 把屏幕坐标变成 ray direction，并随时间两次旋转/换轴，让相机在 `pos = vec3(0,0,time)` 中向前移动。主循环 100 步，`t += map(...) * 0.45`，命中阈值 `0.001`。颜色用 `sqrt(t*0.1)` 和 `abs(dir)` 做简单映射，并加了 `map(ip - 0.1) - tt` 形成近似边缘/法线感；alpha 写成 `1/(t^4)`。

## 重写简介

一个极简 raymarching 基础示例。它用一个 `map` 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。

## 可复用技巧

- 入门 shader 可以只保留 `map`、`rot`、march loop 三块，便于讲清 raymarching。
- `mod(p.xy, period)` 是快速生成无限重复管线的常用手段。
- 没有显式法线时，也可以用相邻 SDF 值差做一点边缘强调。
- 多次旋转和轴置换能让简单重复结构变得更有空间变化。

## 局限

- 没有真实法线、光照、阴影和材质。
- 距离函数混合不严格，`t += d*0.45` 只是保守推进。
- alpha 的 `1/t^4` 更像视觉实验，实际合成中未必有意义。

## 二次复查记录

这条应放进“raymarching 最小结构与创意距离场”章节。它的学习价值在于非常短：一个 `map` 函数、一个 2D `rot`、一个随时间向前走的 ray origin、一个 100 次循环的 marcher。它适合在手册里作为从“屏幕像素变成 ray，再用距离场推进”的最小可读样本。

`map` 并不是严格 SDF。`w1/w2` 是带正弦扰动的墙面项，`s1/s2` 是对 `p.xy` 和 `p.yz` 做 `mod(..., 2.0)` 后得到的重复圆管截面，最后把这些距离混在一起。因为函数不严格，推进时使用 `t += tt * 0.45`，用小于 1 的倍率降低穿透风险。这一点适合用来讲真实 SDF 与 demo distance estimator 的区别。

着色同样是入门式的：颜色主要来自 `abs(dir)` 和 `sqrt(t*0.1)`，没有法线和灯光；`max(0.0, map(ip - 0.1) - tt)` 是用相邻点距离差制造一点边缘感。它的独特亮点不在画质，而在展示“少量数学结构加相机旋转，就能得到可穿行空间”的 shader 思维。

## 后续复查重点

- 标签建议：raymarch 入门、重复圆管、非严格距离场、保守步进、方向着色。
- 手册中应作为基础例子，接在“ray setup”和“sphere tracing loop”之后。
- 可与高质量 SDF 场景区分：本条用于理解骨架，不用于讲完整光照。

## 质量审计记录

审计结论：这篇应归入 raymarching minimum skeleton / creative distance estimator。它是理解 ray setup、march loop 和距离场推进的短例子，不是完整 SDF 光照场景。

教学手册中建议把它放在基础章节，用来解释“一个可穿行空间最少需要哪些块”：屏幕坐标转 ray direction，时间驱动 ray origin，`map` 混合波动墙面和 `mod` 重复圆管，循环里用 `t += tt*0.45` 保守推进。着色只用 `abs(dir)`、距离和一个相邻 SDF 差值，不应把它当成法线/灯光范例。

质量边界：无外部资源，源码未见明确许可证。`map` 不是严格 signed distance，0.45 的 understep 是避免穿透的经验值；alpha 的 `1/t^4` 在普通不透明显示里实际意义很弱。它适合教学“骨架思维”，不适合拿来评估高质量材质或阴影。
