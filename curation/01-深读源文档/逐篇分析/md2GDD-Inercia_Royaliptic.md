# Inercia Royaliptic

```yaml
id: md2GDD
name: Inercia Royaliptic
author: leon
source_url: https://www.shadertoy.com/view/md2GDD
local_folder: assets/love-top-1000/000114-md2GDD-Inercia_Royaliptic
thumbnail: assets/love-top-1000/000114-md2GDD-Inercia_Royaliptic/thumbnail.jpg
render_sample:
deep_status: reviewed_code_musicstream_missing_media
```

## 简介

Inercia Royaliptic 是一个依赖外部 musicstream 的抽象音频反应 raymarch。它采样 FFT 控制折叠几何和圆环，`map()` 通过 12 次 kaleido/abs 折叠与 gyroid fbm 生成弹跳结构，并用 jitter、glitch blur 和随机时间段制造现场感。本地缺少可直接解码音源时，只能按缺媒体或合成 FFT 近似预览。

## 视觉理解

这是 Inercia Shader Royale 2022 的音乐反应抽象 raymarch。缩略图中是灰色背景上的黑黄白粒状/球状结构，像一团被节奏挤压和打散的弹跳几何。画面不是写实物体，而是靠 kaleidoscope 折叠、gyroid 噪声、随机旋转和音频 FFT 形成“舞台演出中的抽象形体”。

本地输入是 SoundCloud `musicstream` URL，metadata 没有镜像成可直接解码的本地文件，并被队列标为 资源缺口。因此当前应把它记录为“源码已读、外部音乐流受限”的样本；视觉缩略图可学习，实时音频还原需要另补可用音源或接受 synthetic FFT fallback。

原始标签：inercia。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，输入 `iChannel0` 是 `musicstream`。源码直接把 `texture(iChannel0, vec2(0.)).r` 当作低频 FFT，经过 `pow(fft,.8)` 后影响形体参数和圆环显示。它还按 `abs(atan(uv.y, uv.x))` 采样不同频段得到 `fft2`，用于画面中央的音频圆线。

`map(p)` 是几何核心。它用 `gyroid()` 和三层 `fbm()` 产生表面微细节，再在 12 次循环里对 `p.xz`、`p.yz` 做旋转和 abs 折叠。每轮把 `p.x = abs(p.x)-r*a`，再取 `length(p)-.1*a` 作为形体距离，并用 `material` 记录命中的折叠层级。`rnd` 由时间分段随机插值，给每段动画不同旋转偏移。

主函数包含 jitter、边缘 blur 和 glitch blur。raymarch 最多 100 步，行进时还会根据随机数和距离轻微扰动 ray，形成颗粒化/拖影。命中后用法线、反射和 `material` 的奇偶调色，背景则有中心 glow 和音频圆环。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: musicstream `https://soundcloud.com/diffty/...` | 0: `4dfGRr` |

### 教学拆解建议

- 作为 musicstream 缺媒体样本加入媒体缺口追踪。
- 后续如果补到可解码音源，应重新抽检 FFT 圆环和几何弹跳。
- 前端源码重点跳转 `map()`、`fft/fft2` 采样、glitch blur 和 raymarch 循环。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：空间重复、镜像、折叠与分形距离估计、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。

学习说明：

Inercia Royaliptic 是一个依赖外部 musicstream 的抽象音频反应 raymarch。它采样 FFT 控制折叠几何和圆环，`map()` 通过 12 次 kaleido/abs 折叠与 gyroid fbm 生成弹跳结构，并用 jitter、glitch blur 和随机时间段制造现场感。本地缺少可直接解码音源时，只能按缺媒体或合成 FFT 近似预览。

学习要点：
- 音频 FFT 可同时驱动几何尺度、屏幕圆环和 glitch 强度；这里音频是结构输入，不只是背景音乐。
- `map()` 的 12 次 kaleido/abs folding 决定抽象几何主体，`material` 记录折叠层级用于后续调色。
- 时间分段随机插值能让每个节拍段有不同旋转性格，适合现场演出型抽象体。
- gyroid fbm 适合给抽象 SDF 表面增加碎粒和噪声边缘，比自然 fBM 更有晶格/舞台感。
- 本地缺少可解码 musicstream 时，只能学习源码链路或用 synthetic FFT 近似，不能判断原曲节奏设计。

练习方向：
- 第一步先做音频输入夹具。准备真实 musicstream、离线解码 FFT 和 synthetic FFT 三种入口，把低频、中频和按角度采样的频谱值分别输出成屏幕条带，确认本地缺音源时学习的是“音频驱动结构”而不是原曲编排。
- 第二步重建 `map(p)` 的核心折叠骨架。单独写 12 次旋转、abs folding、`p.x=abs(p.x)-r*a` 与 `length(p)-.1*a`，每轮输出距离切片和迭代编号，确认抽象主体来自重复折叠后的空间关系。
- 第三步把音频真正接入几何。低频控制整体尺度和圆环半径，中频控制折叠旋转偏移，高频或能量峰值控制表面碎裂；每次只接一个通道，记录哪类频段更适合控制大形、局部扰动和后期 glitch。
- 第四步加入 gyroid fbm。先只把 gyroid 当作表面扰动，再把它叠到距离场内部，比较“表皮颗粒”和“几何裂解”的区别；同时让 `material` 保存最近命中的折叠层级，先用层级伪色检查结构可读性。
- 第五步做时间分段随机插值。按节拍段或固定时间窗口随机选择旋转轴、相位和镜像偏置，观察同一套折叠体如何获得现场演出式的段落变化，并记录过强随机性导致构图丢失的位置。
- 第六步整理演出版后期。加入屏幕边缘 jitter、时间分块 glitch blur、raymarch 中的轻微 ray 扰动和黑黄白调色，对比干净几何版、音频驱动版和最终舞台版，明确每个后期项牺牲了哪些几何可读性。
- 第七步写本地复现边界。文档中保留“缺可解码 musicstream 时只能使用 synthetic FFT 近似”的说明，并把它放在音频章节的进阶位置，和可完整播放的音频 shader 分开学习。

### 学习拆解与前端展示补充

- 这篇应作为 musicstream 依赖的音乐反应抽象 raymarch。前端要先显示音频输入状态：真实 musicstream、离线 FFT、synthetic FFT 三种入口，并明确当前本地缺可解码音源时不能还原原曲节奏。
- 几何学习应围绕 `map(p)`：12 次旋转、abs folding、`p.x=abs(p.x)-r*a`、`length(p)-.1*a`、`material` 折叠层级、gyroid fbm 表面碎粒。前端应提供层级伪色和距离切片。
- 音频映射要分通道展示：低频控制整体尺度/弹跳，中频控制旋转或折叠偏移，高频/能量峰控制碎裂或 glitch。每个映射都应能单独开关，避免把“音频反应”做成黑箱。
- 后期演出层需要与几何分开：边缘 jitter、时间分块 glitch blur、raymarch 内 ray 扰动、黑黄白调色、中心圆环。前端可提供干净几何版、音频驱动版、舞台后期版三视图。
- 前端展示建议：做成“Inercia 音频折叠 raymarch 实验台”，包含音频输入状态、FFT 可视化、folding 层级、gyroid 扰动、音频参数映射、glitch/jitter 后期和缺 musicstream 时的 synthetic fallback 说明。

## 其他信息

### 可复用技巧

- 音频 FFT 可同时驱动几何尺度、屏幕圆环和 glitch 强度。
- 时间分段随机插值能让每个节拍段有不同旋转性格。
- gyroid fbm 适合给抽象 SDF 表面增加碎粒和噪声边缘。
- raymarch 中轻微 jitter 可以制造运动模糊/颗粒现场感。

### 局限

- 依赖 SoundCloud `musicstream`，当前本地没有镜像音频文件，预览能力标为 资源缺口。
- 如果使用 synthetic FFT fallback，只能验证大致音频反应结构，不能还原原曲节奏。
- 单 pass 抽象效果强，难以拆成可独立复用的物体或材质。
- 音频采样是运行时核心，静态缩略图不能完整代表作品。

### 二次复查记录

这篇适合放在“音乐反应抽象 raymarch / kaleidoscope folding”的章节。它和 Hexagone 不同，音频不是背景语境，而是明确参与几何与 HUD 圆环：`fft=texture(iChannel0, vec2(0.)).r` 取低频，`fft2` 按屏幕角度采样不同频段，用来画中心圆线。

`map(p)` 的结构很适合教学抽象 SDF。它先用时间和 z 坐标生成旋转相位 `t`，再在 12 次循环里对 `p.xz`、`p.yz` 旋转，对 `p.x=abs(p.x)-r*a` 做 kaleidoscope/abs folding，每层用 `length(p)-.1*a` 形成一组缩小的球状/杆状结构，并用 `material` 记录最近的是第几层。

表面颗粒来自 `fbm(p*60.)`，而 `fbm()` 本身用 `abs(gyroid(p/a)*a)` 三层叠加。这不是自然噪声，而是更适合舞台抽象形体的晶格/gyroid 纹理；它让几何边缘看起来像被音频打碎。

主循环中有两类 blur。屏幕边缘根据 `length(uv)` 给 ray 加 jitter；glitch blur 根据时间分块随机触发；march 过程中又用 `ray.xy += jitter*total*.0005` 做距离相关拖影。这些处理会牺牲几何精度，但能把单 pass 抽象体做成演出感。

手册中应明确它的本地限制：没有原 musicstream 时，静态或 synthetic FFT 只能验证结构，不能还原表演节奏。教学重点应放在 `fft -> 参数 -> map folding -> 圆环/颜色` 的链路，而不是评价截图是否完整。

### 质量审计记录

- 分类确认：保持在 `systems.audio-interaction` 下合理，教学书里应标为“musicstream 依赖的音乐反应抽象 raymarch”。当前不是完整本地可还原样本。
- 技术可信度：现有分析准确说明了低频 FFT、按角度采样频谱、12 次 kaleidoscope/abs folding、gyroid fbm、jitter/glitch blur 和 资源缺口 状态。需要把缺音源限制保留在正文中。
- 学习价值：适合作为音频章节的进阶案例，但应放在可播放样本之后。它的价值是展示音频如何同时驱动几何、HUD 圆环和 glitch 质感。
- 对照关系：可和 Audio Eclipse、Fractal Audio、Pistons with Motion Blur 对照。它代表外部 musicstream 演出型 shader；如果没有音源，只能学习源码结构，不能完整判断节奏设计。
