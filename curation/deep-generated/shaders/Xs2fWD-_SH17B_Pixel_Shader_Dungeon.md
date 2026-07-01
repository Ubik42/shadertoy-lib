# [SH17B] Pixel Shader Dungeon

```yaml
id: Xs2fWD
name: [SH17B] Pixel Shader Dungeon
author: knarkowicz
source_url: https://www.shadertoy.com/view/Xs2fWD
local_folder: assets/love-top-1000/000236-Xs2fWD-_SH17B_Pixel_Shader_Dungeon
render_sample: artifacts/render-samples/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图只显示了黑色主画面、顶部红色状态条和左上角很小的数字 UI，没有正常进入可玩的地牢画面。这次不能把截图当作完整效果，只能说明本地预览在反馈 buffer、键盘状态或初始化时机上没有完全复现 Shadertoy 运行环境。

## 代码理解

源码显示它确实是一个完整像素地牢小游戏，而不是静态图。Buffer A 是游戏循环和状态存储：`LoadState`/`SaveState` 把玩家、敌人、日志、回合等数据写进 buffer 像素，键盘输入会触发移动、攻击、跳过回合、刷怪和敌人行动。Buffer B 负责地图生成，Buffer C 画背景 tile 和物件 sprite，包括地板、墙、水、门、物品、陷阱和死亡敌人。Buffer D 画敌人、玩家和道具等前景 sprite，并接入 music stream。

Image pass 是合成/UI 层。它读取游戏状态和多个 sprite buffer，绘制血条、文字、日志、快捷提示以及最终画面。整体结构类似“用 Shadertoy 的四个 buffer 当作一台小型游戏机”：一层存状态，一层建地图，两层画 sprite，最后合成 UI。

## 重写简介

一个在 shader buffer 里实现的回合制像素地牢。它把游戏状态编码进纹理像素，用多个 pass 分别处理地图生成、角色/物件 sprite、敌人回合和 UI 合成，支持方向键移动、撞敌攻击、踩陷阱和日志反馈。

## 可复用技巧

- 用 buffer 像素做结构化存档，可以在纯 fragment shader 里维护游戏状态。
- 游戏逻辑、地图、背景 sprite、前景 sprite、UI 分 pass 后，复杂度仍能被管理。
- 回合制规则适合 shader 实现，因为每帧只需要处理有限状态转移。
- UI 文字用 SDF 字形/小图块绘制，比依赖外部 DOM 更可移植。

## 局限

- 本地批量预览未正确显示主体地牢，需在浏览器交互环境下复测。
- 基于 Pixel Dungeon 玩法与视觉习惯，带有原作启发来源，不宜当作完全原创游戏素材。
- 作为训练语料时更适合分析 shader 内状态机/小游戏架构，而不是只拿截图做视觉标签。
