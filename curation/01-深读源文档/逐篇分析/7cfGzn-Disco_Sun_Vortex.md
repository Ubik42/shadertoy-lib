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
```

## 简介

一个暖色抽象太阳涡旋。它用短步数 raymarch 在旋转圆柱场中累积 glow，再用 cosine palette、点阵干涉、中心光晕、暗角和 tanh 压缩做出 demo 风格的 disco sun tunnel。

## 视觉理解

画面是橙黄色太阳涡旋/隧道，中心强光向外旋转，叠加高频点阵和屏幕纹理，整体像 disco、太阳耀斑和抽象 tunnel raymarch 的混合。

原始标签包括：raymarching, abstract。源码标注 CC BY-NC-SA-4.0，并说明基于 Abstract Shine。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass 的抽象 raymarch。源码用 `R(a)` 宏构造近似旋转矩阵，`palette()` 使用 IQ 连续 cosine palette 生成暖色循环调色。

`mainImage()` 先构造屏幕 ray direction，`p.z = t` 提供随时间推进的深度。循环 20 步中，`p.xy` 根据深度和时间持续旋转，形成 corkscrew tunnel；步长 `s` 先设为 0.6，再用 `max(s, 4*(-length(p.xy)+10))` 形成圆柱约束，又叠加 `sin(t - p.x*.5)` 的有机变形。每步按 `1/(s*.2)` 累积 glow，步长小的区域更亮。循环后根据 `length(p)` 选择 palette。

后处理部分用 `smoothstep()` 和 `sin(uv*200)` 叠加 time-gated 点阵/干涉层，再做亮度归一、暗角、中心 glow palette mix 和 `tanh()` 高光压缩。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

### 教学拆解建议

- 做一版去掉点阵层的预览，单独观察 vortex raymarch。
- 记录 palette 参数对视觉的影响，适合作为调色学习样本。
- 与 abstract tunnel、volumetric glow 和 audio-reactive 可视化条目建立联系。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：案例样本。

学习说明：

一个暖色抽象太阳涡旋。它用短步数 raymarch 在旋转圆柱场中累积 glow，再用 cosine palette、点阵干涉、中心光晕、暗角和 tanh 压缩做出 demo 风格的 disco sun tunnel。

学习要点：
- 这条是抽象 vortex glow/demoscene 风格案例，不是精确太阳、火焰或几何隧道。
- march 场不是严格 SDF，而是圆柱约束、正弦扰动和深度旋转共同形成的步长场。
- `p.xy` 随 `p.z` 与时间持续旋转，是 corkscrew/tunnel 空间感的核心。
- 步长越小 `1/(s*.2)` 累积越亮，体积发光来自步长场而不是表面材质。
- cosine palette、高频点阵、中心 glow、暗角和 `tanh` 高光压缩共同完成 disco sun 风格。

练习方向：
- 先禁用点阵、暗角、中心光晕和所有后处理，只保留 vortex march 场与 glow 累积；把它当“非严格 SDF 的抽象步长场”来读，观察圆柱约束、正弦扰动和步长变小时的亮度累积如何形成太阳隧道。
- 调整 `p.xy` 随 `p.z` 与时间旋转的强度，分别保存无旋转、轻微旋转、强 corkscrew vortex 三版；记录空间感什么时候从普通 tunnel 变成拧转涡旋，以及过强旋转什么时候会让结构碎成噪声。
- 分别输出步长 `s`、`1/(s*.2)` 类 glow 增量、累积 glow、cosine palette 后颜色和最终后处理结果；这样能看清画面的亮部不是表面材质命中，而是步长场中“靠近结构”的体积发光积分。
- 给同一 glow 场换三套 cosine palette：暖色太阳、冷色等离子、霓虹 disco，并记录 palette 参数如何改变能量感、中心亮度和层次。学习重点是调色如何服务抽象效果，而不是追求物理太阳颜色。
- 逐项加入/移除 `tanh` 高光压缩、vignette、中心 glow 和高频点阵层，比较亮部是否可控、边缘是否聚焦、点阵是否产生摩尔纹。最后标注 CC BY-NC-SA-4.0 与衍生来源，说明它适合学抽象能量后期，不适合当精确 raymarch 几何基础。
- 做高频层安全范围测试：把点阵频率、强度和 time gate 分别扫描，在 720p、1080p 和缩略图尺寸下记录摩尔纹。抽象 shader 常见问题不是公式不酷，而是缩放后变脏。
- 加一个“音乐响应占位”练习：不用真实音频也先把中心亮度、旋转速度、点阵强度抽成三个外部参数。这样未来接 audio texture 时能控制视觉层，不会把所有变量都直接跟着音量乱跳。
- 把它和严格 SDF tunnel 放在对照页：同样有“进入中心”的空间感，本例靠 glow 积分和后处理，严格 tunnel 靠表面命中、法线和材质。这个对照能帮助学习者分清抽象体积感和几何隧道。

### 学习拆解与前端展示补充

- 增加 vortex-step-field inspector。显示圆柱约束、正弦扰动、深度旋转后的 `p.xy`、步长 `s`、`1/(s*.2)` glow 增量和 20 步累计结果。
- 做 postprocess-layer teardown。逐层开关 cosine palette、中心 glow、高频点阵、time gate、vignette、亮度归一和 `tanh` 高光压缩。
- 建 palette-experiment panel。用暖色太阳、冷色等离子、霓虹 disco 三组 palette 对照，观察同一 glow 场如何变成不同抽象能量语义。
- 做 frequency-safety lab。扫描点阵频率和强度，在缩略图/720p/1080p 下记录摩尔纹、压缩脏污和可读性。
- 前端展示建议：提供 step-field heatmap、glow accumulation graph、palette presets、postprocess toggles、dot-pattern frequency tester、audio-reactive parameter placeholders、CC BY-NC-SA badge 和“抽象 vortex glow 非精确太阳/火焰/隧道几何”提示。

## 其他信息

### 可复用技巧

- 抽象 tunnel 不一定需要精确 SDF；步长场和 glow 累积即可形成强烈空间感。
- 深度相关旋转是 corkscrew/vortex 效果的核心。
- 连续 cosine palette 很适合随距离或时间做周期色彩。
- `tanh()` 是简单有效的高光压缩，适合霓虹/太阳类抽象效果。

### 局限

- 许可为 CC BY-NC-SA-4.0，复用时要注意非商业与相同方式共享。
- 几何含义较弱，主要是视觉公式，不适合当精确 raymarch 教学基础。
- 高频点阵层在低分辨率或截图压缩下可能产生摩尔纹。

### 二次复查记录

这条适合放在“抽象 tunnel 的 glow 累积与后处理”章节。它的 march 场不是严格 SDF，而是一个随深度旋转的圆柱/波形步长场：`p.xy *= R(-p.z*.01-t*.05)` 让射线位置不断拧成 corkscrew，`s` 由圆柱约束和 `sin(t-p.x*.5)` 扰动共同决定。步长越小，`1/(s*.2)` 累积越亮，于是形成太阳涡旋。

调色和屏幕层是画面风格的另一半。命中后没有材质法线，而是用 `palette(length(p)/...)` 根据最终距离做暖色循环；随后叠加 `sin(uv*200)` 的高频点阵/干涉层、暗角、中心 glow，并用 `tanh()` 压缩高光。教学时可以先关掉后处理，只看 vortex 场，再逐步恢复 palette、点阵和 center glow。

它适合和严格 raymarch tunnel 区分：这里学习的是如何用很短的步长场和体积发光制造 demo 视觉，不是几何精确性。源码为 CC-BY-NC-SA-4.0，并基于 Abstract Shine，复用时要保留非商用和相同方式共享约束。

### 质量审计记录

审计结论：这是 CC BY-NC-SA-4.0 的抽象 vortex glow / demo scene 风格案例，应放在 natural.fire-energy / abstract volumetric glow 节点。它不是精确火焰、太阳或隧道几何，而是用短步数步长场、深度旋转和屏幕后处理构造强烈发光空间感。

教学拆解应分成两层：march 层里 `p.xy` 随 `p.z` 与时间持续旋转，圆柱约束和正弦扰动共同形成 corkscrew 场，步长越小 `1/(s*.2)` 累积越亮；风格层再用 cosine palette、中心 glow、暗角、高频点阵和 `tanh()` 高光压缩完成 disco sun 的视觉。这样读者能看清抽象 raymarch 的很多魅力来自“场的运动”和“屏幕合成”，不是来自复杂几何。

质量边界：几何语义弱，且高频点阵容易在缩放或压缩中产生摩尔纹。手册中应把它作为抽象能量效果和调色/后处理练习，而不是 raymarch 基础几何模板。
