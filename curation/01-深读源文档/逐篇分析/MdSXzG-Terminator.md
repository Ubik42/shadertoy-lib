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

## 简介

一个图像压缩和 FM 音乐合成组合 shader。它把 Terminator 肖像压缩成浮点块常量，再通过去块、调色、红眼、噪声失真和同步音轨做成完整 audiovisual demo。

## 视觉理解

截图是经典 Terminator 半脸图像，右眼有红色发光点，画面有磁带/CRT 失真和冷暖分区。视觉截图完整；Sound pass 已读源码，Web 查看器可生成音频，但这份深读没有做完整听感评估。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 的重点是样本块图像压缩/合成。`decodeBlock(bits)` 从一个浮点数中解析 27 bit 数据：指数和尾数组合出 block 的 x/y 坐标以及亮度系数。`decodeImage(uv)` 把目标图像划成 20x20 block，宏 `IMAGE_BEGIN/X/N` 展开一大段压缩浮点常量，`marchBlock` 和 `marchBlock4` 在当前像素附近维护最多 4 个相邻 block 的 queue。

开启 `DO_DEBLOCKING` 时，代码会检测当前像素是否靠近 block 边缘，并用相邻 block 的采样坐标做平滑混合，减少块状断裂。每个 block 从 `iChannel0` 原图/纹理中取一小块 10x10 样本，再乘以解码出的 luma 系数，最终合成灰度肖像。

主函数再用 noise texture 做磁带横向扭曲、非对称偏移、左右冷暖色调、阴影细节、红眼发光、眼部高光、蓝色 tape distortion 和 CRT flicker。`rhythm_pat` 与 BPM/STEP 同步，让亮度随节奏变化。

Sound pass 则是完整 FM 合成。它定义 rhythm/lead/pad pattern，`note2Freq`、`env_ad`、unison 宏和多种 waveform；乐器包括 pad、bass、lead、drum、snare、bell。`synthWave` 按 pattern 混音，`mainSound` 叠加 delay、fade in/out、master volume，复现 Terminator 主题动机。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个图像压缩和 FM 音乐合成组合 shader。它把 Terminator 肖像压缩成浮点块常量，再通过去块、调色、红眼、噪声失真和同步音轨做成完整 audiovisual demo。

学习要点：
- 这条是 audiovisual remake：Image pass 做样本块图像压缩/重构，Sound pass 做 FM 合成与节奏同步。
- `decodeBlock` 从浮点常量解析 block 坐标和亮度系数，`IMAGE_BEGIN` 宏展开压缩肖像数据。
- `marchBlock4` 在当前像素附近维护相邻 block 队列，配合 `DO_DEBLOCKING` 减少 20x20 块状断裂。
- 肖像重构后再叠加磁带横向扰动、CRT flicker、冷暖分区、阴影细节和红眼 glow。
- Sound pass 使用 rhythm/lead/pad pattern、FM 波形、包络、unison 与 delay，视觉亮度通过共享节奏 pattern 同步。

练习方向：
- 第一阶段做小图压缩实验。用 4x4 或 8x8 block 表压缩一张自制灰度图，写最小 `decodeBlock` 重构，并输出 block id、局部坐标、亮度系数和重构误差。
- 第二阶段实现邻块队列。模拟 `marchBlock4` 在当前像素附近维护相邻 block，只在边缘区域混合采样，比较开启/关闭 deblocking 时的马赛克断裂和细节损失。
- 第三阶段拆视觉后期。把重构图像、磁带横向扰动、红眼 glow、CRT flicker、冷暖分区、阴影细节分成独立开关，理解复刻画面由压缩数据和后期层叠而成。
- 第四阶段做音频结构卡。把 Sound pass 中 rhythm、lead、pad、FM 波形、包络、unison 和 delay 分层整理，先用极简 pattern 播出一小段可听节奏。
- 第五阶段建立音画同步。用同一个 BPM/STEP 或 beat 值调制画面亮度、红眼强度和 flicker，验证 Image pass 与 Sound pass 共享节奏参数，而不是视觉随机抖动。
- 第六阶段导出听看对照。导出主题进入、delay 叠加、高潮和 fade out 的短音频/视频片段，把视觉截图、听感备注和同步点分开保存。
- 第七阶段写复刻边界。编码、同步、deblocking 和 FM pattern 可学；肖像、音乐语境和压缩数据要按复刻作品谨慎处理，不当作通用素材资产。
- 增加压缩图像解码器视图。选中一个 block 后显示压缩浮点、解出的 x/y、亮度系数、源纹理采样坐标、重构灰度和误差，帮助读者理解样本块常量如何形成肖像。
- 做 deblocking 对照。关闭/开启 `DO_DEBLOCKING`，并在 block 边缘显示相邻 block queue、混合权重和最终边缘过渡，说明去块只在必要区域工作。
- 建视觉后期层栈。重构肖像、tape warp、CRT flicker、冷暖分区、红眼 glow、rhythm brightness 六层逐项开关，区分压缩数据和复刻氛围。
- 做 Sound pass 分轨面板。pad、bass、lead、drum、snare、bell、delay、fade 每层单独显示波形/频谱和节奏 pattern，与画面 beat 同步点对齐。
- 前端展示建议：提供 image block decoder、deblocking compare、visual layer toggles、sound stem mixer、beat sync markers 和听感样本占位。

## 其他信息

### 可复用技巧

- 小图像可通过“样本块坐标 + 亮度系数”压缩进 shader 常量，再从纹理中重构。
- 去块可以只在 block 边缘混合相邻 block，不必全图做昂贵滤波。
- Sound pass 与 image pass 共享节奏 pattern，能把画面亮度和音乐节拍绑定。

### 局限

- Web 查看器可生成并播放 Sound pass；当前深读仍主要记录源码结构，没有做完整听感校验。
- 压缩数据与原图纹理强绑定，更适合作为 sizecoding 技巧而不是通用图像管线。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Sound pass 媒体运行时审计和旧 `sound_limited` 状态；静态能力为 `complete`，但仍缺实际听感样本。
- Pass / 输入：Image + Sound。Image 使用两张 2D texture；Sound pass 纯代码合成，没有外部 music/musicstream/mic、video、volume 或 mesh/model 资源。
- 源码确认：Image 用 `decodeBlock` / `decodeImage` 把 20x20 压缩块表重构为肖像，再叠加 `DO_DEBLOCKING`、磁带横向扰动、红眼、CRT flicker 和 `rhythm_pat` 音乐同步亮度。Sound 用 `rhythm_pat`、`lead_pat`、`pad_pat`、`synthWave` 和 `mainSound` 组织 FM pad/bass/lead/drum/snare/bell，并用 3 step delay 与 60 秒 fade。
- 预览判断：视觉截图可信；音频需要导出或播放检查，尤其是 0-10 秒主题进入、delay 是否过载、60 秒 fade out 是否截断。
- 教学补充：音频验证队列应记录一个 WAV/WebAudio 样本和听感备注；知识库可拆“sample-block image compression”“music-synced image shader”“FM Sound pass pattern”。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的 audiovisual remake，Image pass 做样本块图像压缩/重构，Sound pass 做 FM 合成。它适合放在“图像压缩常量 + Sound pass 同步”的综合案例，而不是单纯肖像后处理。

教学拆解应分成视觉和声音两条线：视觉线从 `decodeBlock`、`IMAGE_BEGIN` 压缩块表、`marchBlock4` 邻块选择和 `DO_DEBLOCKING` 去块讲起，再进入磁带失真、红眼、CRT flicker；声音线从 `rhythm_pat/lead_pat/pad_pat`、`note2Freq`、包络、unison 和 delay 讲起。二者通过 BPM/STEP 与 `rhythm_pat` 共享节奏。

质量边界：原图作者未知，原主题旋律也有明确来源；本地当前视觉样张可信，但 Sound pass 仍需要听感样本补充。手册中应把它作为 sizecoding/audiovisual 研究案例，不要把压缩肖像表当成通用资产管线。
