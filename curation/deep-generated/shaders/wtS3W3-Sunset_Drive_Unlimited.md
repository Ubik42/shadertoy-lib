# Sunset Drive Unlimited

```yaml
id: wtS3W3
name: Sunset Drive Unlimited
author: spolsh
source_url: https://www.shadertoy.com/view/wtS3W3
local_folder: assets/love-top-1000/000212-wtS3W3-Sunset_Drive_Unlimited
render_sample: artifacts/render-samples/wtS3W3-Sunset_Drive_Unlimited.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是 synthwave 赛车游戏的标题/开局画面：紫红天空、网格山脉、道路透视线、车辆剪影、UI 标题和 `Press [space] to start`。这不是单纯动画，而是完整可交互小型游戏的第一屏。

## 代码理解

这是 Image + Common + 四个 buffer 的多 pass 作品。Buffer A 维护游戏状态，读取 keyboard 和自身反馈，记录 splash/game 状态、玩家横向位置、速度、距离、分数、高分、碰撞和 coin 信息。Buffer B 是主 3D 场景，负责 raymarch 道路、线框地形、玩家车、对向车、coin、雾和 bloom 贡献。Buffer C 负责字体纹理 UI、标题、分数、高分和 blur。Buffer D 做最终后期，包括 barrel distortion、chromatic aberration、ACES/tone mapping 和边缘处理；Image pass 读取 Buffer D，并可受 musicstream 影响。

源码注释把它定位为 retro futuristic game and animation，是 Brick Driver/80s raymarching 一类作品的延伸。它的价值不只在画面，而在 Shadertoy 限制下把“状态机 + 输入 + 关卡滚动 + UI + 后期”拆成可运行管线。

## 重写简介

一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数、色差、桶形畸变和音乐氛围。

## 可复用技巧

- Buffer A 可作为小型游戏状态内存，配合 keyboard 输入实现开始、移动、碰撞和高分。
- 游戏 shader 应把状态、场景、UI、后期分 pass，避免一个 Image pass 承担所有逻辑。
- 80s/synthwave 风格主要靠低地平线透视、网格地形、强 bloom、紫橙配色和色差后期一起完成。

## 局限

- 依赖键盘、反馈 buffer、三张纹理和 SoundCloud musicstream；静态截图只能验证标题态。
- 源码/metadata 显示 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并包含音乐来源信息，不能简单当成无约束训练素材。
