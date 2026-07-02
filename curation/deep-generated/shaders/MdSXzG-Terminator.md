# Terminator

```yaml
id: MdSXzG
name: Terminator
author: and
source_url: https://www.shadertoy.com/view/MdSXzG
local_folder: assets/love-top-1000/000164-MdSXzG-Terminator
render_sample: artifacts/render-samples/MdSXzG-Terminator.png
deep_status: reviewed_visual_and_code_sound_limited
```

## 视觉判断

截图是经典 Terminator 半脸图像，右眼有红色发光点，画面有磁带/CRT 失真和冷暖分区。视觉截图完整；sound pass 已读源码，Web 查看器可生成音频，但这份深读没有做完整听感评估。

## 代码理解

Image pass 的重点是样本块图像压缩/合成。`decodeBlock(bits)` 从一个浮点数中解析 27 bit 数据：指数和尾数组合出 block 的 x/y 坐标以及亮度系数。`decodeImage(uv)` 把目标图像划成 20x20 block，宏 `IMAGE_BEGIN/X/N` 展开一大段压缩浮点常量，`marchBlock` 和 `marchBlock4` 在当前像素附近维护最多 4 个相邻 block 的 queue。

开启 `DO_DEBLOCKING` 时，代码会检测当前像素是否靠近 block 边缘，并用相邻 block 的采样坐标做平滑混合，减少块状断裂。每个 block 从 `iChannel0` 原图/纹理中取一小块 10x10 样本，再乘以解码出的 luma 系数，最终合成灰度肖像。

主函数再用 noise texture 做磁带横向扭曲、非对称偏移、左右冷暖色调、阴影细节、红眼发光、眼部高光、蓝色 tape distortion 和 CRT flicker。`rhythm_pat` 与 BPM/STEP 同步，让亮度随节奏变化。

Sound pass 则是完整 FM 合成。它定义 rhythm/lead/pad pattern，`note2Freq`、`env_ad`、unison 宏和多种 waveform；乐器包括 pad、bass、lead、drum、snare、bell。`synthWave` 按 pattern 混音，`mainSound` 叠加 delay、fade in/out、master volume，复现 Terminator 主题动机。

## 重写简介

一个图像压缩和 FM 音乐合成组合 shader。它把 Terminator 肖像压缩成浮点块常量，再通过去块、调色、红眼、噪声失真和同步音轨做成完整 audiovisual demo。

## 可复用技巧

- 小图像可通过“样本块坐标 + 亮度系数”压缩进 shader 常量，再从纹理中重构。
- 去块可以只在 block 边缘混合相邻 block，不必全图做昂贵滤波。
- sound pass 与 image pass 共享节奏 pattern，能把画面亮度和音乐节拍绑定。

## 局限

- Web 查看器可生成并播放 sound pass；当前深读仍主要记录源码结构，没有做完整听感校验。
- 压缩数据与原图纹理强绑定，更适合作为 sizecoding 技巧而不是通用图像管线。
