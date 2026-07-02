# E1M1 - Hangar

```yaml
id: lsSXzD
name: E1M1 - Hangar
author: P_Malin
source_url: https://www.shadertoy.com/view/lsSXzD
local_folder: assets/love-top-1000/000195-lsSXzD-E1M1_-_Hangar
render_sample: artifacts/render-samples/lsSXzD-E1M1_-_Hangar.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图明确还原了 Doom E1M1 起始区域：低分辨率感的灰色石板地、金属墙、棕色柱体、蓝色水池和暗色天花板。画面不是现代 PBR 风格，而是刻意保留 90 年代 FPS 的像素化材质、硬边空间和迷宫式室内透视。

## 代码理解

这是一个大型单图像 pass 加 sound pass 的复刻作品。`Sector*`、`BeginSector`、`EndSector`、`DrawScene` 等函数把 Doom 地图拆成 sector/墙面/地板/物件逻辑；`BarrelSprite`、`CorpseSprite`、`Mask*` 说明部分物件以 sprite 或 mask 方式进入场景。它不是读取 Doom 资源，而是在 shader 内部用程序化几何和采样函数重建关卡。

Sound pass 包含 `GetTrack*Note`、`PlayMidi`、`Instrument`、`NoteToHz` 等函数，用 shader 合成音乐。Web 查看器可生成 sound pass 音频，但这份深读仍主要验证视觉关卡，完整音频体验需要单独试听。代码行数超过 2000，属于复杂的“shader 作为微型游戏引擎”案例。

## 重写简介

一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。

## 可复用技巧

- 老 FPS 场景可以用 sector/墙面列表建模，比通用 raymarch 更贴近原游戏空间。
- sprite mask 适合在纯 shader 场景中放置桶、尸体、标记等细节物件。
- 程序音频可以和视觉复刻放在同一 Shadertoy 作品内，但验证要分开记录。
- 保留低分辨率材质感是风格的一部分，不一定需要抗锯齿到现代效果。

## 局限

- 代码规模很大，复用前需要先拆成地图、材质、sprite、音频四层。
- 本地截图只验证了视觉房间；sound pass 可在 Web 查看器生成播放，但静态文档没有完整试听记录。
- 这种复刻依赖原游戏视觉记忆，作为通用 shader 技巧时需要处理版权和素材相似性。
