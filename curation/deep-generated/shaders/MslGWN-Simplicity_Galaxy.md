# Simplicity Galaxy

```yaml
id: MslGWN
name: Simplicity Galaxy
author: CBS
source_url: https://www.shadertoy.com/view/MslGWN
local_folder: assets/love-top-1000/000603-MslGWN-Simplicity_Galaxy
render_sample: artifacts/render-samples/MslGWN-Simplicity_Galaxy.png
deep_status: reviewed_visual_and_code_fractal_audio_galaxy_quality
```

## 视觉判断

本地截图可信。画面是黑色宇宙中大面积绿色星云和密集星点，中间有暗区，左右有缓慢视差层。它不是三维星系模型，而是屏幕空间的分形场叠层。

## 代码理解

单 Image pass，输入是 music。`field` 和 `field2` 是核心：它们在 3D 点上反复执行 `p = abs(p)/dot(p,p) + offset`，用 fractal inversion 迭代产生云状密度。第一层 26 次迭代，第二层 18 次迭代，形成前后两层 parallax galaxy。

音频采样 `freqs[0..3]` 调制颜色通道和密度强度。星点不是粒子 buffer，而是对屏幕 seed 做 `nrand3`，再用 `pow(rnd.y,40.0)` 选出稀疏亮点。`v` 是边缘衰减，让画面中心更暗、更像向星云内部看。

## 重写简介

一个音乐响应的分形星云 shader。它用反复 `abs(p)/r^2` 的分形迭代生成两层可视差滚动的星云密度，再用随机哈希撒星点，音频频段参与颜色和亮度。适合学习简单分形星云、视差层叠和音频驱动宇宙背景。

## 可复用技巧

- 两个不同迭代数/尺度的 fractal field 可以快速形成深度层。
- 稀疏星点可由屏幕格点 hash 加高次幂筛选生成。
- 音频不必控制结构，调颜色和强度也能有响应感。
- `abs(p)/dot(p,p)` 是生成宇宙/星云纹理的高性价比公式。

## 局限

- 没有真实天体数据、星系旋臂动力学或体积遮挡。
- 颜色主题偏单一，当前截图主要是绿色星云。
- 结构可控性弱，适合作背景而非具体星系设计。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 complex-technique、media-runtime-audit 和 top-200 audit；需要把本地 music 输入与分形星云主体分开说明。
- Pass / 状态结构：单 Image pass，输入本地 music mp3 `/media/a/3c33c415862bb7964d256f4749408247da6596f2167dca2c86cc38f83c244aa6.mp3`。没有 buffer、模型、视频、musicstream、sound pass 或 volume。
- 核心算法：`field()` 和 `field2()` 分别迭代 26/18 次 `p = abs(p)/dot(p,p) + offset`，生成两层不同尺度的 fractal inversion 星云；`freqs[0..3]` 从 `iChannel0` 采样音乐频段，调制密度、颜色和亮度；`nrand3()` 在屏幕格点上生成稀疏星点，配合边缘衰减 `v` 形成中心暗区和视差层。
- 资源判断：这是本地 music 资源，不是 SoundCloud musicstream；如果 mp3 已落地，前端可做频谱 fallback/播放策略。视觉主体仍是程序分形，不依赖外部星云图。
- 当前预览状态：静态截图可信，但只代表某个音频频谱状态；无音频或静态频谱时颜色/亮度会弱化。
- 知识库用途：适合作为“fractal inversion galaxy”“音乐频谱调色”“双层视差星云”“hash 星点背景”的轻量宇宙背景案例。

## 质量审计记录

本条适合作为“简单分形星云背景”的核心样本。它没有复杂相机、没有 3D 求交，也不追求真实星系结构；画面成立靠两层 fractal inversion 密度场、星点 hash 和音频调色。对学习者来说，这是从二维屏幕坐标进入宇宙背景最轻的路线之一。

`field()` 与 `field2()` 的差别很适合教学：同一套 `abs(p)/dot(p,p)+offset` 公式用不同迭代次数、位置和尺度生成前后两层，再通过时间偏移形成视差滚动。星点用 `nrand3` 加高次幂筛出稀疏亮点，说明星空不一定要粒子 buffer。

分类应保持“宇宙与科幻 / 星云”，学习路线归入“星空、星云、行星与宇宙尺度”，辅助章节是“空间折叠/分形”和“音频交互”。音频在这里参与颜色和亮度，不是只挂在 metadata 上；无音频 fallback 时仍可看结构，但音乐响应会变弱。
