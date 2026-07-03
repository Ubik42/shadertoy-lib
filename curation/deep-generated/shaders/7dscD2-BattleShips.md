# BattleShips

```yaml
id: 7dscD2
name: BattleShips
author: skaplun
source_url: https://www.shadertoy.com/view/7dscD2
local_folder: assets/love-top-1000/000116-7dscD2-BattleShips
thumbnail: assets/love-top-1000/000116-7dscD2-BattleShips/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_interactive_game_buffer
draft_source: curation/generated/shaders/7dscD2-BattleShips.md
```

## 视觉判断

这是一个完整的 Battleship 互动游戏 shader。缩略图里能看到海面上的棋盘网格、A-J / 0-9 坐标标记、底部摆放的舰船模型、按钮和准星 UI。它不是单纯水面 shader，而是“交互游戏状态 + 3D SDF 舰船 + 海面/雾/导弹/文字 UI”的综合项目。

原始描述强调 classic battleship game、interactive、raw，并请求用户反馈 bug。原始标签包括：game, raymarch, interactive, sdf。

## 代码理解

这是 Common + Buffer A + Image 的多 pass 交互 shader。核心是把游戏状态编码到 Buffer A 纹理中，再由 Image pass 读取状态渲染。

关键路径：

- Common pass 定义游戏常量：`SHIPS_CNT = 10`，船只位置/旋转/交互占用行，`GAME_STATE_LINE`、`LAST_SHOT_LINE`、`ENEMY_HIT_COUNT_LINE`，以及 `GAME_STATE_POSITIONING / READY_TO_PLAY / AIMING / FIRE / ENEMY_TURN / ENEMY_FIRE / END` 等状态机枚举。
- Common 还包含 camera 切换、ray 创建、SDF primitive、船体模型 `boat1/boat2/boat3/boat4`、飞机、按钮、ASCII/2D 船图标、爆炸和文字绘制函数。
- Buffer A 保存状态：`calcPosition()` 更新船位置，`calcRotation()` 更新旋转，`interaction()` 处理拖拽摆船，`validShot()` 判断点击是否为合法射击，`gameState()` 推进回合状态。
- Buffer A 的 `gameField()` 维护棋盘格：摆船阶段写入船占用，射击阶段写入命中/未命中和时间；`lastMove()` 保存最近射击；`buttons()` 保存按钮状态。
- Buffer A 的 `mainImage()` 根据 `fragCoord` 的整数坐标决定当前像素代表哪条状态记录：船位置行、旋转行、交互行、棋盘格、游戏状态、最近射击、敌方命中计数或按钮。
- Image pass 读取 Buffer A：`constructWorld()` 先用船的 bounding box 做最近命中候选，后续渲染 SDF 船体、海面、战争迷雾、导弹轨迹、爆炸、坐标文字、按钮和结果画面。
- `ShadeOcean()` / `Sky()` 负责海面与天空；`INCLUDE_VOLMETRIC_MARCH` 宏用于战争迷雾和火箭烟迹；UI 通过 shader 内字体/线段函数直接画在屏幕上。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dfGRr |
| Image | image | `image.glsl` | 0:buffer Buffer A<br>1:texture `/media/a/256f...jpg`<br>3:texture `/media/a/cb49...png` | - |
| Common | common | `common.glsl` | - | - |

## 重写简介

一个在 Shadertoy 里实现完整 Battleship 玩法的交互 shader。Buffer A 把船只、棋盘、按钮、回合状态和最近射击编码为纹理状态，Image pass 读取这些状态并渲染 3D 舰船、海面、战争迷雾、火箭、爆炸、坐标和按钮 UI，是学习“shader 里做小游戏状态机”的代表条目。

## 可复用技巧

- Shadertoy 没有常规内存时，可以把状态存在 feedback buffer 的固定行列里，并用 `texelFetch()` 当作结构化存储读写。
- 交互游戏可以把鼠标 ray 投到世界平面，再把命中点转成棋盘 cell。
- 复杂 SDF 模型可以先用 bounding box 筛候选，再只细算最近船体，避免每条 ray 都完整求所有船。
- 字体、按钮、爆炸和准星都能用 2D SDF/线段函数绘制，不需要额外 UI 框架。

## 局限

- 强依赖鼠标交互和 buffer self-feedback，静态截图或单帧渲染无法验证完整玩法。
- 状态编码分散在多个固定行和宏里，可维护性比普通游戏代码差很多。
- 代码量很大，适合作为“shader 游戏工程案例”学习，不适合直接复用为生产游戏架构。

## 后续复查重点

- 本地预览需要验证摆船、点击开战、射击、敌方回合和重新开始。
- 给 Buffer A 状态布局画一张表，便于 AI 和人类理解每行每列代表什么。
- 在前端查看器中给它加上 `interactive-game`、`buffer-state-machine`、`keyboard/mouse` 等筛选标签。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/7dscD2-BattleShips.md`
- Local folder: `assets/love-top-1000/000116-7dscD2-BattleShips`
- Thumbnail: `assets/love-top-1000/000116-7dscD2-BattleShips/thumbnail.jpg`
