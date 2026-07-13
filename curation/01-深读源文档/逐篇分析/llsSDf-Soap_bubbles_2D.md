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
```

## 简介

一个“2D cellular bubbles + shader music”的组合样本。视觉侧适合学习用 Voronoi/Cell 查找生成泡泡群，音频侧适合学习 Shadertoy `mainSound()` 里用宏编排旋律和低音。

## 视觉理解

画面是绿色背景上的多层透明肥皂泡：大泡泡有高光、彩色膜纹和边缘折射，小泡泡按不同速度漂浮叠加。它是 2D 程序纹理效果，不做真实流体或 3D 几何。

原始标签包括：procedural, 2d, noise, sound, bubble, cells。原始描述很简短，说明主题就是泡泡。该 shader 同时包含 Image pass 和 Sound pass。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 的核心是 `Cells(p, move, numCells, count, blur)`。它在当前网格和邻近 3x3 单元中寻找最近的随机泡泡中心，`hash2a(rr, iTime * 0.1)` 让每个单元中心随时间平滑漂移；`count` 控制保留概率，`blur` 控制多次偏移采样形成柔化边缘。

`booble(te, pos, numCells)` 根据点到泡泡中心的距离生成泡泡膜、边缘和内部噪声颜色。它混合 `noise2` 和 `noise3`，用高次 `pow()` 压出亮点和细线，并在边缘处叠加白色高光。`mainImage()` 叠加 6 组不同密度、偏移和模糊半径的 `Cells()`，由粗到细构成多尺度泡泡层；局部命中泡泡时还会轻微扰动全局 `uv`，制造折射感。

Sound pass 是纯 GLSL 合成。`Instr1` 和 `Instr3` 是衰减钢琴类音色，`Instr2` 是低频 bass。`PathPiano1()`、`PathPiano2()` 用宏 `PI1`、`PI2`、`PI3` 编排 64 步循环乐句，`mainSound()` 叠加延迟声道和低音行，输出 stereo。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |
| Sound | sound | `sound.glsl` | - | - |

### 教学拆解建议

- 前端主题补充 `sound-pass`, `cellular-bubbles`, `procedural-music`, `2d-refraction`。
- 抽样验证 WebAudio 播放状态，确认音频 buffer 与画面可同时运行。
- 与其它 cell / Voronoi 粒子类 shader 建立相似参考。
- 教学书中应明确这类泡泡是屏幕空间视觉特效，不是 Navier-Stokes 或 SPH 模拟。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿。难度 3，定位：核心样本。

学习说明：

一个“2D cellular bubbles + shader music”的组合样本。视觉侧适合学习用 Voronoi/Cell 查找生成泡泡群，音频侧适合学习 Shadertoy `mainSound()` 里用宏编排旋律和低音。

学习要点：
- 多组 cell 层以不同速度、密度和 blur 叠加，可以快速获得丰富泡泡层次。
- 最近 cell 中心查找不只可做距离场，也可返回局部坐标给泡泡材质函数。
- 泡泡膜的高光可以用噪声高次幂和边缘距离共同控制。
- Sound pass 可用小型乐器函数和宏，把固定小节序列写成可维护的循环乐句。
- 视觉和声音是并列 pass：泡泡动画不依赖音频，但同一个 shader 工程同时展示了 2D cellular 特效和 GLSL 音乐。
- `count`、`blur`、`numCells` 是泡泡层次的主要控制参数，适合做前端 preset。

练习方向：
- 先写 `Cells`：在当前 cell 和 3x3 邻居里找最近漂移中心，并返回局部泡泡坐标、cell id 和距离。把中心点和最近 cell 边界画出来，确认泡泡随时间平滑移动而不是随机跳变。
- 用 `count` 控制泡泡出现概率，用 `blur` 做多次偏移采样，分别观察稀疏、密集、硬边、柔边泡泡。练习时把 `numCells` 固定，只调一个参数，避免层级和材质混在一起。
- 写 `booble` 材质：用半径控制边缘膜厚，用噪声高次幂制造彩色膜纹和尖锐高光，并把边缘、膜纹、高光三部分分开输出。目标是理解泡泡感来自边缘和薄膜色，而不是普通透明圆。
- 叠加 6 组不同 `numCells`、速度和偏移的泡泡层，形成大中小泡泡深度。每层先用单色调试，再恢复折射/颜色，避免多层叠加后难以定位问题。
- 单独实现一个 Sound pass 小练习：用两个衰减音色和一个 bass 宏编排 16 或 64 步循环，并给 Image pass 一个“当前节拍”调试灯。这样能理解视觉和声音并列存在，而不是泡泡依赖声音输入。
- 做一次前端播放链路验证：确认 Sound pass 可以启动、静音、循环，并与 Image pass 同时运行。该条目的完整学习价值包含程序音乐，静态截图只能覆盖视觉部分。
- 增加薄膜色对照。用普通透明圆、边缘高光圆、带噪声薄膜圆、带多层色散的泡泡四版并排，找出肥皂泡读感来自边缘、膜纹和色散而不是圆形本身。
- 做多层深度排序。让大泡泡慢、小泡泡快、远层更暗或更模糊，比较无深度感和有层次漂浮的差异；2D 泡泡需要伪深度组织。
- 做音画联动扩展。原作视觉不依赖声音，练习中可把节拍接到泡泡 scale、出现率或高光闪烁上，作为“并列 pass -> 联动 pass”的进阶。

### 学习拆解与前端展示补充

- 学习入口应是“2D cellular 泡泡 + 独立 Sound pass”。视觉和声音是并列系统：泡泡不依赖音乐，但这个条目同时适合学 cell pattern 和 GLSL 小音乐。
- 前端应提供视觉层检查器：cell id、随机中心、最近泡泡距离、`count` 保留概率、`blur` 柔化、多层 Cells 贡献、边缘高光、膜纹噪声和折射扰动。这样能把泡泡群从随机散点中拆出来。
- 音频展示应包括播放按钮、waveform、当前 64 步乐句位置、Instr1/2/3 solo、左右声道和是否循环。静态截图只能覆盖视觉，Sound pass 需要单独入口。
- 可交互参数建议包括 `numCells`、count、blur、层速度、泡泡半径、高光强度、膜纹噪声、折射强度、背景色、sound mute/solo 和节拍联动扩展。视觉 preset 可分大泡层、中泡层、小泡层。
- 前端展示建议：详情页做“视觉 pass / Sound pass”双标签，视觉页显示 6 层 cell 叠加矩阵，声音页显示乐句和乐器；如果开启联动实验，则标明原作视觉本身不依赖音频。

## 其他信息

### 可复用技巧

- 多组 cell 层以不同速度、密度和 blur 叠加，可以快速获得丰富泡泡层次。
- 最近 cell 中心查找不只可做距离场，也可返回局部坐标给泡泡材质函数。
- 泡泡膜的高光可以用噪声高次幂和边缘距离共同控制。
- Sound pass 可用小型乐器函数和宏，把固定小节序列写成可维护的循环乐句。

### 局限

- 泡泡是 2D 屏幕空间纹理，没有真实厚度、碰撞或上升流体。
- 颜色和高光主要依赖经验噪声，真实肥皂膜干涉效果有限。
- Sound pass 能生成音乐，但本地听感还需要在浏览器播放链路中单独抽检。

### 二次复查记录

Soap bubbles 2D 应放在“2D cellular pattern + 程序音乐”的学习分支。它不是物理泡泡模拟，而是用 Voronoi/cell 查找快速生成漂浮泡泡群；Sound pass 则是独立的 GLSL 音乐合成。对学习者来说，它适合先学视觉层，再学音频层如何组织乐句。

视觉核心 `Cells` 会把屏幕坐标乘以 `numCells`，检查当前 cell 及 3x3 邻居。每个 cell 的泡泡中心由 `hash2a(rr, iTime * 0.1)` 和相位偏移平滑移动，`count` 决定该 cell 是否出现泡泡，`blur` 决定是否用多次偏移采样柔化边缘。这个结构比随机撒点更稳定，因为每个泡泡天然绑定在一个 cell 里，不会突然跳变。

`booble` 负责把局部泡泡坐标变成膜色、高光和折射感。它用点到中心的距离控制边缘，用多层 `noise2/noise3` 生成彩色膜纹，用高次 `pow` 压出尖锐亮点和细线。`mainImage` 叠加 6 组不同密度、速度、偏移和 blur 的 `Cells`，因此画面有大泡泡、中泡泡和细小泡泡的层次。

Sound pass 是另一个可教学点。`Instr1/2/3` 分别承担钢琴式音色、低频和另一种衰减音色；`PI1/PI2/PI3` 宏把固定时间段映射到乐器触发；`PathPiano1/2` 组织循环乐句，`mainSound` 再叠加延迟和左右声道偏移。它说明 Shadertoy 音频可以从“蜂鸣声”进阶到完整小段音乐。

### 质量审计记录

审计结论：这是 2D cellular 泡泡视觉和 GLSL Sound pass 程序音乐组合案例，源码没有明确统一许可证。它应放在 foundation.hash-random-noise / cellular bubbles，同时与 sound-pass 教程交叉引用；不能归为真实流体或 3D 泡泡模拟。

教学拆解应分视觉和音频两条线：视觉上，`Cells` 在当前 cell 与 3x3 邻域中寻找漂移泡泡中心，`count/blur/numCells` 控制出现概率、柔化和尺度；`booble` 用距离、noise、高次幂和边缘高光生成泡泡膜色与折射感；`mainImage` 叠加 6 组 cell 层形成多尺度漂浮。音频上，`Instr1/2/3` 定义音色，`PI1/PI2/PI3` 宏和 `PathPiano` 组织循环乐句，`mainSound` 输出 stereo。

质量边界：泡泡是屏幕空间视觉特效，没有厚度、碰撞、真实干涉或流体；Sound pass 的听感需要前端 WebAudio 链路支持。手册中应把它作为“视觉 pass 与声音 pass 并列组织”的案例。
