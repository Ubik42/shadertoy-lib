# Soap bubbles 2D

```yaml
id: llsSDf
name: Soap bubbles 2D
author: foxes
source_url: https://www.shadertoy.com/view/llsSDf
local_folder: assets/love-top-1000/000139-llsSDf-Soap_bubbles_2D
thumbnail: assets/love-top-1000/000139-llsSDf-Soap_bubbles_2D/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_soap_bubbles_sound
draft_source: curation/generated/shaders/llsSDf-Soap_bubbles_2D.md
```

## 视觉判断

画面是绿色背景上的多层透明肥皂泡：大泡泡有高光、彩色膜纹和边缘折射，小泡泡按不同速度漂浮叠加。它是 2D 程序纹理效果，不做真实流体或 3D 几何。

原始标签包括：procedural, 2d, noise, sound, bubble, cells。原始描述很简短，说明主题就是泡泡。该 shader 同时包含 Image pass 和 Sound pass。

## 代码理解

Image pass 的核心是 `Cells(p, move, numCells, count, blur)`。它在当前网格和邻近 3x3 单元中寻找最近的随机泡泡中心，`hash2a(rr, iTime * 0.1)` 让每个单元中心随时间平滑漂移；`count` 控制保留概率，`blur` 控制多次偏移采样形成柔化边缘。

`booble(te, pos, numCells)` 根据点到泡泡中心的距离生成泡泡膜、边缘和内部噪声颜色。它混合 `noise2` 和 `noise3`，用高次 `pow()` 压出亮点和细线，并在边缘处叠加白色高光。`mainImage()` 叠加 6 组不同密度、偏移和模糊半径的 `Cells()`，由粗到细构成多尺度泡泡层；局部命中泡泡时还会轻微扰动全局 `uv`，制造折射感。

Sound pass 是纯 GLSL 合成。`Instr1` 和 `Instr3` 是衰减钢琴类音色，`Instr2` 是低频 bass。`PathPiano1()`、`PathPiano2()` 用宏 `PI1`、`PI2`、`PI3` 编排 64 步循环乐句，`mainSound()` 叠加延迟声道和低音行，输出 stereo。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |
| Sound | sound | `sound.glsl` | - | - |

## 重写简介

一个“2D cellular bubbles + shader music”的组合样本。视觉侧适合学习用 Voronoi/Cell 查找生成泡泡群，音频侧适合学习 Shadertoy `mainSound()` 里用宏编排旋律和低音。

## 可复用技巧

- 多组 cell 层以不同速度、密度和 blur 叠加，可以快速获得丰富泡泡层次。
- 最近 cell 中心查找不只可做距离场，也可返回局部坐标给泡泡材质函数。
- 泡泡膜的高光可以用噪声高次幂和边缘距离共同控制。
- Sound pass 可用小型乐器函数和宏，把固定小节序列写成可维护的循环乐句。

## 局限

- 泡泡是 2D 屏幕空间纹理，没有真实厚度、碰撞或上升流体。
- 颜色和高光主要依赖经验噪声，真实肥皂膜干涉效果有限。
- Sound pass 能生成音乐，但本地听感还需要在浏览器播放链路中单独抽检。

## 二次复查记录

Soap bubbles 2D 应放在“2D cellular pattern + 程序音乐”的学习分支。它不是物理泡泡模拟，而是用 Voronoi/cell 查找快速生成漂浮泡泡群；Sound pass 则是独立的 GLSL 音乐合成。对学习者来说，它适合先学视觉层，再学音频层如何组织乐句。

视觉核心 `Cells` 会把屏幕坐标乘以 `numCells`，检查当前 cell 及 3x3 邻居。每个 cell 的泡泡中心由 `hash2a(rr, iTime * 0.1)` 和相位偏移平滑移动，`count` 决定该 cell 是否出现泡泡，`blur` 决定是否用多次偏移采样柔化边缘。这个结构比随机撒点更稳定，因为每个泡泡天然绑定在一个 cell 里，不会突然跳变。

`booble` 负责把局部泡泡坐标变成膜色、高光和折射感。它用点到中心的距离控制边缘，用多层 `noise2/noise3` 生成彩色膜纹，用高次 `pow` 压出尖锐亮点和细线。`mainImage` 叠加 6 组不同密度、速度、偏移和 blur 的 `Cells`，因此画面有大泡泡、中泡泡和细小泡泡的层次。

Sound pass 是另一个可教学点。`Instr1/2/3` 分别承担钢琴式音色、低频和另一种衰减音色；`PI1/PI2/PI3` 宏把固定时间段映射到乐器触发；`PathPiano1/2` 组织循环乐句，`mainSound` 再叠加延迟和左右声道偏移。它说明 Shadertoy 音频可以从“蜂鸣声”进阶到完整小段音乐。

## 后续复查重点

- 前端主题补充 `sound-pass`, `cellular-bubbles`, `procedural-music`, `2d-refraction`。
- 抽样验证 WebAudio 播放状态，确认音频 buffer 与画面可同时运行。
- 与其它 cell / Voronoi 粒子类 shader 建立相似参考。
- 教学书中应明确这类泡泡是屏幕空间视觉特效，不是 Navier-Stokes 或 SPH 模拟。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/llsSDf-Soap_bubbles_2D.md`
- Local folder: `assets/love-top-1000/000139-llsSDf-Soap_bubbles_2D`
- Thumbnail: `assets/love-top-1000/000139-llsSDf-Soap_bubbles_2D/thumbnail.jpg`

## 质量审计记录

审计结论：这是 2D cellular 泡泡视觉和 GLSL Sound pass 程序音乐组合案例，源码没有明确统一许可证。它应放在 foundation.hash-random-noise / cellular bubbles，同时与 sound-pass 教程交叉引用；不能归为真实流体或 3D 泡泡模拟。

教学拆解应分视觉和音频两条线：视觉上，`Cells` 在当前 cell 与 3x3 邻域中寻找漂移泡泡中心，`count/blur/numCells` 控制出现概率、柔化和尺度；`booble` 用距离、noise、高次幂和边缘高光生成泡泡膜色与折射感；`mainImage` 叠加 6 组 cell 层形成多尺度漂浮。音频上，`Instr1/2/3` 定义音色，`PI1/PI2/PI3` 宏和 `PathPiano` 组织循环乐句，`mainSound` 输出 stereo。

质量边界：泡泡是屏幕空间视觉特效，没有厚度、碰撞、真实干涉或流体；Sound pass 的听感需要前端 WebAudio 链路支持。手册中应把它作为“视觉 pass 与声音 pass 并列组织”的案例。
