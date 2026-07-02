# dithering: Color Banding Removal

```yaml
id: MslGR8
name: dithering: Color Banding Removal
author: hornet
source_url: https://www.shadertoy.com/view/MslGR8
local_folder: assets/love-top-1000/000180-MslGR8-dithering_Color_Banding_Removal
render_sample: artifacts/render-samples/MslGR8-dithering_Color_Banding_Removal.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个横向分层的 banding/dithering 对比板。每一行都是从暗到亮的低位深渐变，分别叠加不同 dithering 方法；上方能看到硬 banding，越往下噪声、ordered pattern、blue noise 和 triangular noise 的差异越明显。

## 代码理解

单 Image pass，主体是按 `pos.y` 分成 12 条横带。`its` 是横向从 0 到 `1/c0` 的细微灰阶，再在每条带里加入不同的 1 LSB 级偏移，最后统一 `floor(outcol * 255.0) / 255.0` 模拟 8-bit 量化，并放大 `c0 = 32.0` 让 banding 可见。

对比方法包括：无处理、半 LSB rounding、隔行 scanline dithering、RGB 通道错位、2x2 ordered dithering、8x8 纹理 Bayer、Interleaved Gradient Noise、Valve/Portal 风格 screen-space RGB dither、显示器 bit-depth grid shift、blue noise 加 triangular PDF、双 hash triangular noise、uniform hash noise。`CHROMATIC` 和 `ANIMATED` 宏可切换彩色/动画噪声。

## 重写简介

一个专门展示色带消除方法的诊断 shader。它把同一条低幅度灰阶渐变分成多行，逐行应用 ordered、screen-space、blue-noise、hash-noise、triangular PDF 和 RGB offset 等策略，再量化到 8-bit，直观看每种方法如何把 banding 转化为不同频谱的噪声。

## 可复用技巧

- 评估 dithering 时要先强制量化并放大结果，否则差异不明显。
- 三角分布噪声比均匀噪声更适合隐藏量化误差。
- screen-space dither 应使用像素坐标，不要用归一化 UV，否则分辨率变化会改变频谱。
- RGB channel offset 能改善灰阶 banding，但会引入细微 chromatic 变化。

## 局限

- 这是实验板，不是直接可用的后处理管线。
- 不同显示器 bit-depth、gamma 和 TAA 会改变实际观感。
- 某些 pattern 在静态截图里可接受，动画或 VR 中可能产生闪烁/结构纹。
