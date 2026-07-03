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
draft_source: curation/generated/shaders/md2GDD-Inercia_Royaliptic.md
```

## 视觉判断

这是 Inercia Shader Royale 2022 的音乐反应抽象 raymarch。缩略图中是灰色背景上的黑黄白粒状/球状结构，像一团被节奏挤压和打散的弹跳几何。画面不是写实物体，而是靠 kaleidoscope 折叠、gyroid 噪声、随机旋转和音频 FFT 形成“舞台演出中的抽象形体”。

本地输入是 SoundCloud `musicstream` URL，metadata 没有镜像成可直接解码的本地文件，并被队列标为 missing-media。因此当前应把它记录为“源码已读、外部音乐流受限”的样本；视觉缩略图可学习，实时音频还原需要另补可用音源或接受 synthetic FFT fallback。

原始标签：inercia。

## 代码理解

这是单 Image pass，输入 `iChannel0` 是 `musicstream`。源码直接把 `texture(iChannel0, vec2(0.)).r` 当作低频 FFT，经过 `pow(fft,.8)` 后影响形体参数和圆环显示。它还按 `abs(atan(uv.y, uv.x))` 采样不同频段得到 `fft2`，用于画面中央的音频圆线。

`map(p)` 是几何核心。它用 `gyroid()` 和三层 `fbm()` 产生表面微细节，再在 12 次循环里对 `p.xz`、`p.yz` 做旋转和 abs 折叠。每轮把 `p.x = abs(p.x)-r*a`，再取 `length(p)-.1*a` 作为形体距离，并用 `material` 记录命中的折叠层级。`rnd` 由时间分段随机插值，给每段动画不同旋转偏移。

主函数包含 jitter、边缘 blur 和 glitch blur。raymarch 最多 100 步，行进时还会根据随机数和距离轻微扰动 ray，形成颗粒化/拖影。命中后用法线、反射和 `material` 的奇偶调色，背景则有中心 glow 和音频圆环。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: musicstream `https://soundcloud.com/diffty/...` | 0: `4dfGRr` |

## 重写简介

Inercia Royaliptic 是一个依赖外部 musicstream 的抽象音频反应 raymarch。它采样 FFT 控制折叠几何和圆环，`map()` 通过 12 次 kaleido/abs 折叠与 gyroid fbm 生成弹跳结构，并用 jitter、glitch blur 和随机时间段制造现场感。本地缺少可直接解码音源时，只能按缺媒体或合成 FFT 近似预览。

## 可复用技巧

- 音频 FFT 可同时驱动几何尺度、屏幕圆环和 glitch 强度。
- 时间分段随机插值能让每个节拍段有不同旋转性格。
- gyroid fbm 适合给抽象 SDF 表面增加碎粒和噪声边缘。
- raymarch 中轻微 jitter 可以制造运动模糊/颗粒现场感。

## 局限

- 依赖 SoundCloud `musicstream`，当前本地没有镜像音频文件，预览能力标为 missing-media。
- 如果使用 synthetic FFT fallback，只能验证大致音频反应结构，不能还原原曲节奏。
- 单 pass 抽象效果强，难以拆成可独立复用的物体或材质。
- 音频采样是运行时核心，静态缩略图不能完整代表作品。

## 后续复查重点

- 作为 musicstream 缺媒体样本加入媒体缺口追踪。
- 后续如果补到可解码音源，应重新抽检 FFT 圆环和几何弹跳。
- 二次深读可重点讲 `map()` 的折叠循环和 `fft/fft2` 的使用位置。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/md2GDD-Inercia_Royaliptic.md`
- Local folder: `assets/love-top-1000/000114-md2GDD-Inercia_Royaliptic`
- Thumbnail: `assets/love-top-1000/000114-md2GDD-Inercia_Royaliptic/thumbnail.jpg`
