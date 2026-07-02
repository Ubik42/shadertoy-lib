# Synthwave song (sound)

```yaml
id: NddSzl
name: Synthwave song (sound)
author: athibaul
source_url: https://www.shadertoy.com/view/NddSzl
local_folder: assets/love-top-1000/000153-NddSzl-Synthwave_song_sound_
render_sample: artifacts/render-samples/NddSzl-Synthwave_song_sound_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是典型 synthwave 场景：紫粉色透视网格地面、橙色条纹太阳和深色天空。渲染样本表现正常，主题和 sound 标题一致。

## 代码理解

这个 shader 的重点在 Common/Sound。Sound pass 只提示逻辑在 Common，真正的 `mainSound` 也写在 Common 末尾。Common 先定义 MIDI 音高换算、节拍 `bpm=100`、噪声、colored noise、包络、portamento 相位积分和低通 saw。后面按乐器拆分：`kick`、`snare`、`hihat`、`tomDrum`、`clap`、`bassStab`、`analogBrass`、`fmLead`、`shepardRiser`、`crashCymbal` 等。

编曲层通过 `pentatonicArp`、`bassLine`、`brassPad`、`fmLeadPhrase` 等函数生成旋律和和声，再由 `introSequence`、`chorusPattern`、`bootUp`、`fullSong` 组织成完整结构。`mainSound` 先播放 4 秒 boot-up/glitch，再进入 intro，48 拍后叠加 chorus。

Image pass 是音乐可视化式的 synthwave 画面。`sceneOne` 画地面网格、太阳、halo 和随 kick/snare/arp 变化的点光；47 拍附近有白闪转场；48 拍后切到 `sceneTwo`，画落日、天空网格、远处 skyline、像素化跑车和随 bass 节奏移动的光杆。最后用指数 tonemap 和 gamma 输出。

## 重写简介

一个完整 GPU synthwave 音画 demo。音频部分在 Common 中手写鼓、bass、pad、lead、riser 和编曲结构；画面部分按乐曲阶段切换 synthwave 网格太阳和跑车场景，并让 kick/snare/arp 控制视觉强度。

## 可复用技巧

- 复杂 Sound pass 可按“基础波形 -> 乐器 -> pattern -> song structure”分层组织。
- `phasePortamento` 用频率积分而不是直接插值相位，可避免滑音不连续。
- 图像可复用同一 `beatdur` 和 score time，让视觉事件准确卡音乐结构。
- 用 boot-up 段给音频和画面留出进入状态，适合 demo 开场。

## 局限

- 音频函数较多，移植成本主要在维护 pattern 常量和时间结构。
- Image pass 是搭配这首歌写的，单独复用视觉时节拍依赖要拆出来。
- Sound pass 没有额外文件，工具链需要支持 Common 中定义 `mainSound`。
