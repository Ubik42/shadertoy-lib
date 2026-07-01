# [SIG15] Mario World 1-1

```yaml
id: XtlSD7
name: "[SIG15] Mario World 1-1"
author: knarkowicz
source_url: https://www.shadertoy.com/view/XtlSD7
local_folder: assets/love-top-1000/000536-XtlSD7-_SIG15_Mario_World_1-1
render_sample: artifacts/render-samples/XtlSD7-_SIG15_Mario_World_1-1.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是 NES 风格 Super Mario Bros. World 1-1，带 CRT 曲面、暗角和扫描线。它不是贴图视频，而是在 shader 里用代码重画关卡、角色和声音。

## 代码理解

Image pass 超过 1400 行，Sound pass 431 行。视觉部分用 `SPRITE_DEC` 宏从压缩数字中解码 sprite 像素，分别实现砖块、山、管道、云、蘑菇、敌人、Mario、城堡等。`DrawGame` 根据 time 计算世界滚动、Mario 跳跃/落地/旗杆等剧情位置，再按世界坐标绘制关卡元素。最后 `CRTCurveUV`、`DrawVignette`、`DrawScanline` 添加老电视显示效果。

声音部分用方波、正弦、锯齿和噪声合成 NES APU 风格音色；`OverworldMelody/Harmony/Bass/Drums` 编排主旋律、和声、低音、鼓点，`GameSounds` 加金币、跳跃等音效。

## 重写简介

一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。

## 可复用技巧

- 小 sprite 可压缩进数字常量，用宏按像素解码。
- 关卡复刻可以用 world coordinate 加时间脚本，不必保存游戏状态。
- CRT 曲面、扫描线和暗角能快速统一复古显示风格。
- Sound pass 可以独立复刻 chiptune 多声部结构。

## 局限

- 这是具体商业游戏场景复刻，分类时应标为“复刻/致敬/教学”。
- 逻辑是时间轴动画，不是完整可玩游戏引擎。
- 代码体量大，单独复用需要拆出 sprite、timeline、sound 三部分。
