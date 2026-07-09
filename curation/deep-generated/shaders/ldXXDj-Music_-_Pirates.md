# Music - Pirates

```yaml
id: ldXXDj
name: Music - Pirates
author: iq
source_url: https://www.shadertoy.com/view/ldXXDj
local_folder: assets/love-top-1000/000558-ldXXDj-Music_-_Pirates
render_sample: artifacts/render-samples/ldXXDj-Music_-_Pirates.png
deep_status: reviewed_visual_and_code_sound_pass_program_music_pirates_quality
```

## 视觉判断

本地截图可信。画面是月光下的海面：大月亮、低角度海浪、高光反射和细小雪/水花粒子。视觉很完整，但这个 shader 的真正亮点在 Sound pass。

## 代码理解

Image pass 只有 73 行，用 fbm 生成海面反射/天空/月亮，作为音乐可视背景。Sound pass 278 行，作者说明这是比 Mario shader 更紧凑的音乐编排策略，支持同一 channel 内 polyphony。

`instrument(freq,time)` 合成主音色；`doChannel1`、`doChannel2` 用宏 `D(a)` 累加时间片，把大量 note duration 压缩成紧凑序列。每个音符触发时把对应频率传给 instrument，再由 `mainSound` 以左右声道不同权重混合两个 channel。

## 重写简介

一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。

## 可复用技巧

- Sound pass 可以用 duration 累加宏压缩长乐谱。
- 图像不必复杂，简单月夜海面足够承载音乐主题。
- 多 channel 通过左右声道不同权重混合，可以营造空间感。
- 用 fbm 月面/海面反射能快速做出“海盗/航海”氛围。

## 局限

- 音符序列硬编码，可编辑性弱。
- 图像和音乐耦合较浅，视觉不随音符结构明显变化。
- 主要价值在音乐编码，不应只按“海面 shader”分类。

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 complex-technique、media-runtime-audit 和 top-200 audit；需要明确这是本地 Sound pass 程序音乐，不是外部 musicstream 缺口。
- Pass / 状态结构：Image pass 读取两张 texture，绘制月夜海面、天空和月亮；Sound pass 无输入，`mainSound()` 直接合成左右声道。没有 buffer、模型、视频、musicstream 或 volume。
- 核心算法：`instrument(freq,time)` 生成主音色；`mainSound()` 以不同左右权重混合 `doChannel1()` 与 `doChannel2()`。宏 `D(a)` 通过累加 duration 压缩乐谱时间片，同一个 channel 内允许多个音符在同一时间段叠加，形成更紧凑的 polyphony。
- 资源判断：音频完全由 `sound.glsl` 生成，当前工程支持 sound pass 时可以本地发声；这不是爬虫没拉到音乐资源。Image 只是音乐主题背景。
- 当前预览问题：静态截图只能证明海面背景，无法体现核心程序音乐；前端若要学习本条，应该展示 Sound pass 源码、播放/导出音频和 waveform/谱面摘要。
- 知识库用途：适合作为“Shadertoy Sound pass 编曲”“duration 宏压缩乐谱”“polyphonic procedural music”“视觉背景与程序音乐分离”的案例。

## 质量审计记录

本轮复核把它稳定归入“Sound pass 程序音乐”，而不是海面自然渲染。样张的月夜海面质量很高，但 Image pass 只是短小的主题背景；源码核心是 `sound.glsl` 里的 `instrument()`、`doChannel1()`、`doChannel2()` 和 `mainSound()`。

学习价值在于紧凑乐谱编码。`D(a)` 宏通过累加 duration 定位音符触发点，同一个 channel 内可以为不同频率分别扫描时间片，从而在很少状态变量下得到 polyphony。`mainSound()` 用左右声道不同权重混合两个 channel，形成简单立体声安排。

资源与授权边界上，它没有外部 musicstream，音频由 Sound pass 本地生成；图像使用两张噪声/纹理通道做海面和天空。本地源码未见明确开源许可文本，且音乐主题是明确的流行文化复刻案例；知识库中按程序音乐技术分析处理，不标为可自由复用素材。
