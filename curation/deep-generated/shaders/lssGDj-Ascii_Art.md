# Ascii Art

```yaml
id: lssGDj
name: Ascii Art
author: movAX13h
source_url: https://www.shadertoy.com/view/lssGDj
local_folder: assets/love-top-1000/000153-lssGDj-Ascii_Art
render_sample: artifacts/render-samples/lssGDj-Ascii_Art.png
deep_status: reviewed_code_local_preview_issue_video_ascii_quality
```

## 视觉判断

历史本地截图几乎全黑。shader.json 显示 Image pass 的 `iChannel0` 是一个 webm 视频输入；旧 sample 没有可用视频帧，所以视觉预览缺失。当前索引层已识别 video 输入，仍需重新跑实际渲染确认。源码逻辑本身是视频/图片转 ASCII。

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

- 历史本地预览依赖视频输入，缺失时会接近黑屏；当前需要重跑 video frame 上传路径。
- 字符块大小和灰度阈值都是固定值，不同分辨率或字体需要重调。
- 有限字符集会保留强风格，但亮度层级比完整字符集少。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自旧 local preview issue 和 video 输入；静态 capability 为 `complete`。
- Pass / 输入：单 Image pass；`iChannel0` 是 `.webm` video。没有 sound、volume、buffer 或 mesh/model 资源；鼠标按下会切到黑白字符模式。
- 源码确认：`character(int n, vec2 p)` 用 5x5 bitmask 渲染字形；主函数按 `floor(pix/8.0)*8.0` 对源视频降采样，按 `0.3R+0.59G+0.11B` 选 `: * o & 8 @ #` 等有限字符，再用 `mod(pix/4.0, 2.0)-1.0` 定位字符内部像素。
- 当前预览判断：黑屏优先归因于 video frame 为空；该 shader 的核心算法很短，若视频帧正常，输出应立即可见。
- 后续动作：视频支持验证时可把它作为轻量 smoke case；知识库可拆“integer bitmask font”“block-sampled ASCII video”“mouse toggled monochrome mode”。

## 质量审计记录

本条是后处理/文字系统教程，不是普通像素风滤镜。它的算法闭环很短：视频帧按 8 像素块降采样，灰度阈值选择一个 5x5 字符 bitmask，再用当前像素在字符格里的局部坐标决定是否输出。字符不是字体纹理，而是整数常量，适合讲“低资源文字渲染”。

当前旧截图黑屏不是算法失败，而是 video 输入没有拿到有效帧。前端运行能力应展示 video/external-media/preview-issue，并把它作为视频纹理 smoke test：一旦 iChannel0 有画面，ASCII 输出应立即出现，不需要多 pass warm-up。

教学书中建议放在“Shader 内应用、小游戏、GUI 与文字系统”的文字系统章节，旁路链接到“后处理风格化”。它可以和字体纹理、SDF 字体、宏式文本 shader 对比：本例最便宜、最容易移植，但字符集和字号固定，适合风格化视频而不适合可读长文本。
