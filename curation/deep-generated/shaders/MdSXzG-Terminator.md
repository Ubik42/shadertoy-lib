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

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 sound pass 媒体运行时审计和旧 `sound_limited` 状态；静态 capability 为 `complete`，但仍缺实际听感样本。
- Pass / 输入：Image + Sound。Image 使用两张 2D texture；Sound pass 纯代码合成，没有外部 music/musicstream/mic、video、volume 或 mesh/model 资源。
- 源码确认：Image 用 `decodeBlock` / `decodeImage` 把 20x20 压缩块表重构为肖像，再叠加 `DO_DEBLOCKING`、磁带横向扰动、红眼、CRT flicker 和 `rhythm_pat` 音乐同步亮度。Sound 用 `rhythm_pat`、`lead_pat`、`pad_pat`、`synthWave` 和 `mainSound` 组织 FM pad/bass/lead/drum/snare/bell，并用 3 step delay 与 60 秒 fade。
- 当前预览判断：视觉截图可信；音频需要导出或播放检查，尤其是 0-10 秒主题进入、delay 是否过载、60 秒 fade out 是否截断。
- 后续动作：音频验证队列应记录一个 WAV/WebAudio 样本和听感备注；知识库可拆“sample-block image compression”“music-synced image shader”“FM sound pass pattern”。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的 audiovisual remake，Image pass 做样本块图像压缩/重构，Sound pass 做 FM 合成。它适合放在“图像压缩常量 + sound pass 同步”的综合案例，而不是单纯肖像后处理。

教学拆解应分成视觉和声音两条线：视觉线从 `decodeBlock`、`IMAGE_BEGIN` 压缩块表、`marchBlock4` 邻块选择和 `DO_DEBLOCKING` 去块讲起，再进入磁带失真、红眼、CRT flicker；声音线从 `rhythm_pat/lead_pat/pad_pat`、`note2Freq`、包络、unison 和 delay 讲起。二者通过 BPM/STEP 与 `rhythm_pat` 共享节奏。

质量边界：原图作者未知，原主题旋律也有明确来源；本地当前视觉样张可信，但 sound pass 仍需要听感样本补充。手册中应把它作为 sizecoding/audiovisual 研究案例，不要把压缩肖像表当成通用资产管线。
