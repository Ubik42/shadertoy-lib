# Music - Pirates

```yaml
id: ldXXDj
name: Music - Pirates
author: iq
source_url: https://www.shadertoy.com/view/ldXXDj
local_folder: assets/love-top-1000/000558-ldXXDj-Music_-_Pirates
render_sample: artifacts/render-samples/ldXXDj-Music_-_Pirates.png
deep_status: reviewed_visual_and_code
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
