# Ascii Art

```yaml
id: lssGDj
name: Ascii Art
author: movAX13h
source_url: https://www.shadertoy.com/view/lssGDj
local_folder: assets/love-top-1000/000153-lssGDj-Ascii_Art
render_sample: artifacts/render-samples/lssGDj-Ascii_Art.png
deep_status: reviewed_code_local_preview_issue
```

## 视觉判断

本地截图几乎全黑。shader.json 显示 Image pass 的 `iChannel0` 是一个 webm 视频输入；当前本地 sample 没有可用视频帧，所以视觉预览缺失。源码逻辑本身是视频/图片转 ASCII。

## 代码理解

单 Image pass。`character(n, p)` 把一个整数 `n` 当作 5x5 字符位图，先把局部坐标量化到 0..4，再通过 bit shift 测某一位是否为 1。这样一个字符只需一个整数常量。

主函数按 8 像素块采样输入视频：`floor(pix/8.0)*8.0/iResolution.xy` 让同一字符块使用同一个源颜色。灰度用标准近似权重 `0.3R + 0.59G + 0.11B`，再通过阈值选择 `:`、`*`、`o`、`&`、`8`、`@`、`#` 等有限字符。源码里还保留了更完整的 A-Z/0-9 字符表阈值，但被注释掉。

局部字符坐标 `mod(pix/4.0, 2.0)-1.0` 决定当前像素在字形内部的位置。鼠标按下时输出黑白字符，不按时输出源颜色乘以字符 mask，形成彩色 ASCII。

## 重写简介

一个经典 bitmap-to-ASCII shader。它把输入视频按 8 像素块降采样，根据灰度选择整数编码的 5x5 字符，再用字符 mask 决定输出彩色或黑白像素。

## 可复用技巧

- 小字号字符可以用整数 bitmask 表示，比纹理字体更轻。
- 对源图先按字符块采样，可以让每个字符区域稳定对应一个灰度级。
- 鼠标切换彩色/黑白模式，是调试 ASCII 转换效果的简单交互。

## 局限

- 本地预览依赖视频输入，缺失时会接近黑屏。
- 字符块大小和灰度阈值都是固定值，不同分辨率或字体需要重调。
- 有限字符集会保留强风格，但亮度层级比完整字符集少。
