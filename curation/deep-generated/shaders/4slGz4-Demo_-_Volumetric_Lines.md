# Demo - Volumetric Lines

```yaml
id: 4slGz4
name: Demo - Volumetric Lines
author: iq
source_url: https://www.shadertoy.com/view/4slGz4
local_folder: assets/love-top-1000/000406-4slGz4-Demo_-_Volumetric_Lines
render_sample: artifacts/render-samples/4slGz4-Demo_-_Volumetric_Lines.png
deep_status: reviewed_code_render_limited
```

## 视觉判断

本地截图是黑屏，只有 pass 标签。源码依赖 music 输入和 `iChannelTime[0]` 的段落同步，批量渲染环境可能没有正确推进音乐时间，因此当前截图不能代表原效果。

## 代码理解

单 Image pass。`usqdLineSegment` 计算视线到三维线段的最小平方距离和线段插值位置。`castRay` 沿随机噪声生成的空间折线遍历 128 段，每一段都根据视线距离用指数衰减累积体积线亮度。

音乐频段写入 `freqs[16]`，线宽、半径、亮度和相机速度都随音乐变化。`mainImage` 中还有大量基于 `iChannelTime[0]` 的时间段开关，用来做 demoscene 式节奏同步。

## 重写简介

一个音乐同步的体积线 demo。它用噪声在三维空间生成连续折线，逐段计算视线到线段的距离并以指数方式发光累积，再用音乐频段和时间段切换控制线宽、速度和相机运动，形成节奏化的发光线束场。

## 可复用技巧

- 视线到线段的解析距离是体积线渲染的核心。
- 多段折线可以当作发光体积，不必建 mesh。
- 音乐同步可以不只驱动颜色，还能驱动相机速度和线宽。

## 局限

- 源码包含非常严格的作者使用限制；本地理解可以，后续公开/训练/复用需过滤。
- 当前本地截图失败，需要带真实 music timeline 复核。
- 这类 demo 强依赖音乐段落，静态截图很难完整表达。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 200 审计、render limited、真实 music 输入、体积线/节奏同步技术和严格版权限制；需要明确这是“可分析但不可复用/训练”的样本。
- Pass / 状态结构：单 Image pass。`freqs[16]` 从 music texture 的 FFT 行读取，`usqdLineSegment` 求 ray 到 3D 线段的最小平方距离和段内参数；`castRay` 迭代 128 段噪声折线，根据频段、线段位置和指数衰减累积发光体积线。主函数用 `iChannelTime[0]` 的 22.7、35.8、61.8、78、103、140、204、218 秒等阈值切换线速度、相机速度、beat、roll、curve 和 fade。
- 资源判断：没有模型资源；唯一核心资源是本地 mp3 music 输入，不是外部缺失流。效果严重依赖 FFT 频谱和音频时间轴，synthetic fallback 只能验证结构，不能还原节奏段落。
- 当前预览问题：黑屏多半来自 music timeline 未推进、音频纹理未初始化或截取时间落在 fade/低能量段，而不是源码本身没有画面。
- 后续排查动作：用真实 mp3 在 36s、62s、78s、140s、204s 固定时间截图；知识库拆“ray-line distance volumetric accumulation”“FFT 控线宽/亮度”“demo timeline switchboard”三个条目，并标记为 restricted-reference。
