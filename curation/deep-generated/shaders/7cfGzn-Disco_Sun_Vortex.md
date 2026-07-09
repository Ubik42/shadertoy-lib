# Disco Sun Vortex

```yaml
id: 7cfGzn
name: Disco Sun Vortex
author: workingclasshacker
source_url: https://www.shadertoy.com/view/7cfGzn
local_folder: assets/love-top-1000/000132-7cfGzn-Disco_Sun_Vortex
thumbnail: assets/love-top-1000/000132-7cfGzn-Disco_Sun_Vortex/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_abstract_vortex_restricted
draft_source: curation/generated/shaders/7cfGzn-Disco_Sun_Vortex.md
```

## 视觉判断

画面是橙黄色太阳涡旋/隧道，中心强光向外旋转，叠加高频点阵和屏幕纹理，整体像 disco、太阳耀斑和抽象 tunnel raymarch 的混合。

原始标签包括：raymarching, abstract。源码标注 CC BY-NC-SA-4.0，并说明基于 Abstract Shine。

## 代码理解

这是单 Image pass 的抽象 raymarch。源码用 `R(a)` 宏构造近似旋转矩阵，`palette()` 使用 IQ 连续 cosine palette 生成暖色循环调色。

`mainImage()` 先构造屏幕 ray direction，`p.z = t` 提供随时间推进的深度。循环 20 步中，`p.xy` 根据深度和时间持续旋转，形成 corkscrew tunnel；步长 `s` 先设为 0.6，再用 `max(s, 4*(-length(p.xy)+10))` 形成圆柱约束，又叠加 `sin(t - p.x*.5)` 的有机变形。每步按 `1/(s*.2)` 累积 glow，步长小的区域更亮。循环后根据 `length(p)` 选择 palette。

后处理部分用 `smoothstep()` 和 `sin(uv*200)` 叠加 time-gated 点阵/干涉层，再做亮度归一、暗角、中心 glow palette mix 和 `tanh()` 高光压缩。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

一个暖色抽象太阳涡旋。它用短步数 raymarch 在旋转圆柱场中累积 glow，再用 cosine palette、点阵干涉、中心光晕、暗角和 tanh 压缩做出 demo 风格的 disco sun tunnel。

## 可复用技巧

- 抽象 tunnel 不一定需要精确 SDF；步长场和 glow 累积即可形成强烈空间感。
- 深度相关旋转是 corkscrew/vortex 效果的核心。
- 连续 cosine palette 很适合随距离或时间做周期色彩。
- `tanh()` 是简单有效的高光压缩，适合霓虹/太阳类抽象效果。

## 局限

- 许可为 CC BY-NC-SA-4.0，复用时要注意非商业与相同方式共享。
- 几何含义较弱，主要是视觉公式，不适合当精确 raymarch 教学基础。
- 高频点阵层在低分辨率或截图压缩下可能产生摩尔纹。

## 后续复查重点

- 做一版去掉点阵层的预览，单独观察 vortex raymarch。
- 记录 palette 参数对视觉的影响，适合作为调色学习样本。
- 与 abstract tunnel、volumetric glow 和 audio-reactive 可视化条目建立联系。

## 二次复查记录

这条适合放在“抽象 tunnel 的 glow 累积与后处理”章节。它的 march 场不是严格 SDF，而是一个随深度旋转的圆柱/波形步长场：`p.xy *= R(-p.z*.01-t*.05)` 让射线位置不断拧成 corkscrew，`s` 由圆柱约束和 `sin(t-p.x*.5)` 扰动共同决定。步长越小，`1/(s*.2)` 累积越亮，于是形成太阳涡旋。

调色和屏幕层是画面风格的另一半。命中后没有材质法线，而是用 `palette(length(p)/...)` 根据最终距离做暖色循环；随后叠加 `sin(uv*200)` 的高频点阵/干涉层、暗角、中心 glow，并用 `tanh()` 压缩高光。教学时可以先关掉后处理，只看 vortex 场，再逐步恢复 palette、点阵和 center glow。

它适合和严格 raymarch tunnel 区分：这里学习的是如何用很短的步长场和体积发光制造 demo 视觉，不是几何精确性。源码为 CC-BY-NC-SA-4.0，并基于 Abstract Shine，复用时要保留非商用和相同方式共享约束。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/7cfGzn-Disco_Sun_Vortex.md`
- Local folder: `assets/love-top-1000/000132-7cfGzn-Disco_Sun_Vortex`
- Thumbnail: `assets/love-top-1000/000132-7cfGzn-Disco_Sun_Vortex/thumbnail.jpg`

## 质量审计记录

审计结论：这是 CC BY-NC-SA-4.0 的抽象 vortex glow / demo scene 风格案例，应放在 natural.fire-energy / abstract volumetric glow 节点。它不是精确火焰、太阳或隧道几何，而是用短步数步长场、深度旋转和屏幕后处理构造强烈发光空间感。

教学拆解应分成两层：march 层里 `p.xy` 随 `p.z` 与时间持续旋转，圆柱约束和正弦扰动共同形成 corkscrew 场，步长越小 `1/(s*.2)` 累积越亮；风格层再用 cosine palette、中心 glow、暗角、高频点阵和 `tanh()` 高光压缩完成 disco sun 的视觉。这样读者能看清抽象 raymarch 的很多魅力来自“场的运动”和“屏幕合成”，不是来自复杂几何。

质量边界：几何语义弱，且高频点阵容易在缩放或压缩中产生摩尔纹。手册中应把它作为抽象能量效果和调色/后处理练习，而不是 raymarch 基础几何模板。
