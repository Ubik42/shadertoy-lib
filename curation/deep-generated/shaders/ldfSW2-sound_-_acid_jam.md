# sound - acid jam

```yaml
id: ldfSW2
name: sound - acid jam
author: srtuss
source_url: https://www.shadertoy.com/view/ldfSW2
local_folder: assets/love-top-1000/000336-ldfSW2-sound_-_acid_jam
render_sample: artifacts/render-samples/ldfSW2-sound_-_acid_jam.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一块暗色电子乐合成器面板：几个发光方形按键、旋钮、线路刻线，以及右上角像示波器的小屏幕。视觉不是主菜，它在给 Sound pass 的 acid jam 做一个仪器界面和节奏状态显示。

## 代码理解

这个 shader 有 Image pass 和 Sound pass。Image pass 用 `button`、`knob`、`circuit`、`pixel` 等函数绘制合成器控制面板，按节拍点亮按钮，并把当前声音波形/状态画成小屏幕上的点阵曲线。

Sound pass 是主体。它实现了 TB-303/acid bassline 风格的合成：`ntof` 做音高到频率，`synth` 产生带滑音/量化/滤波/包络的酸性低音；`kick` 做 909 风格底鼓，`hat` 做高频帽声；`dist`、`quan`、`_filter` 等函数负责硬削波、量化和滤波质感。`mainSound` 按时间步进把 bass、kick、hat 和 delay/echo 式重复混合成完整 loop。

## 重写简介

一个 Shadertoy Sound pass 的 acid techno 小合成器。Sound 端生成 303 风格低音线、909 倾向底鼓和帽声，并经过滤波、削波和重复混音；Image 端把它包装成带旋钮、发光 pad 和示波器的合成器面板。

## 可复用技巧

- Sound pass 可以把音乐结构、节拍器、合成器和鼓机全部写在 GLSL 里。
- 量化音高、硬削波和简化滤波足以做出酸性 bassline 的辨识度。
- Image pass 可视化声音状态，不需要真正读取音频纹理也能和节拍同步。
- 用 UI 面板承载音频 shader，能让纯声音 demo 更容易被浏览者理解。

## 局限

- 本地截图只能验证视觉面板，无法在静态报告里证明声音混音质量。
- 音序、音色和 UI 都写死在代码里，不是通用 DAW 或可编辑合成器。
- 如果后续用于技能库，应单独把 Sound pass 分到“GLSL 音频合成/节拍器/鼓机”类别。

