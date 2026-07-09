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

## 二次复查记录

这条应作为“颜色量化与 dithering 诊断面板”重点收录。它先构造非常窄的渐变 `its`，最后统一执行 `floor(outcol*255)/255` 模拟 8-bit 输出，并用 `c0=32` 放大差异。没有这一步，很多 dither 方法在普通显示下很难肉眼比较。

每一横条对应一种策略：无处理、0.5 LSB rounding、scanline、RGB 通道错位、2x2 ordered、8x8 纹理 Bayer、Interleaved Gradient Noise、Portal/Valve 风格 screen-space dither、显示器 bit-depth grid shift、blue noise triangular PDF、双 hash triangular noise、uniform hash noise。`CHROMATIC` 和 `ANIMATED` 宏还可切换彩色扰动与时间变化。

教学时应强调 dithering 的目标不是消灭误差，而是把大块 banding 转换成更难察觉的高频或蓝噪声误差。三角分布通常比均匀噪声更适合隐藏量化，因为它更接近两个独立均匀噪声之差的误差模型。该条目适合作为后处理章节的诊断工具，而不是最终推荐单一方案。

## 后续复查重点

- 标签建议：dithering、color banding、8-bit quantization、blue noise、triangular PDF、ordered dither、diagnostic panel。
- 手册中应说明为什么要先量化再放大，否则截图无法体现问题。
- 可补充实际项目注意：TAA、display bit depth、gamma space 会改变 dither 观感。

## 质量审计记录

审计结论：这篇应归入 dithering diagnostic panel / quantization error visualization / blue-noise and triangular-PDF comparison。它是教学对比板，不是直接套用的单一后处理方案。

教学手册中建议按实验设计讲：先构造低幅度灰阶渐变，再统一 `floor(outcol*255)/255` 模拟 8-bit 量化，并用 `c0=32` 放大 banding；每一行只替换 dithering 策略，包括 rounding、scanline、RGB channel offset、2x2 ordered、8x8 Bayer、Interleaved Gradient Noise、Portal/Valve 风格 screen-space dither、显示器 bit-depth grid shift、blue noise triangular PDF、hash triangular noise 和 uniform noise。

质量边界：源码未见明确许可证，并使用多个纹理输入用于 Bayer/blue-noise 等对比。dithering 结果与 gamma space、TAA、显示器 bit-depth、静态/动画状态强相关；知识库应把它作为选择方法的诊断工具，而不是声明某一行永远最佳。
