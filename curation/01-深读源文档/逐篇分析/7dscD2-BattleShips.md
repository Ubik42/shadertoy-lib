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
```

## 简介

一个在 Shadertoy 里实现完整 Battleship 玩法的交互 shader。Buffer A 把船只、棋盘、按钮、回合状态和最近射击编码为纹理状态，Image pass 读取这些状态并渲染 3D 舰船、海面、战争迷雾、火箭、爆炸、坐标和按钮 UI，是学习“shader 里做小游戏状态机”的代表条目。

## 视觉理解

这是一个完整的 Battleship 互动游戏 shader。缩略图里能看到海面上的棋盘网格、A-J / 0-9 坐标标记、底部摆放的舰船模型、按钮和准星 UI。它不是单纯水面 shader，而是“交互游戏状态 + 3D SDF 舰船 + 海面/雾/导弹/文字 UI”的综合项目。

原始描述强调 classic battleship game、interactive、raw，并请求用户反馈 bug。原始标签包括：game, raymarch, interactive, sdf。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 本地预览需要验证摆船、点击开战、射击、敌方回合和重新开始。
- 给 Buffer A 状态布局画一张表，便于 AI 和人类理解每行每列代表什么。
- 在前端查看器中给它加上 `interactive-game`、`buffer-state-machine`、`keyboard/mouse` 等筛选标签。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、水体与海面、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 5，定位：综合案例。

学习说明：

一个在 Shadertoy 里实现完整 Battleship 玩法的交互 shader。Buffer A 把船只、棋盘、按钮、回合状态和最近射击编码为纹理状态，Image pass 读取这些状态并渲染 3D 舰船、海面、战争迷雾、火箭、爆炸、坐标和按钮 UI，是学习“shader 里做小游戏状态机”的代表条目。

学习要点：
- Shadertoy 没有常规内存时，可以把状态存在 feedback buffer 的固定行列里，并用 texelFetch() 当作结构化存储读写。
- 交互游戏可以把鼠标 ray 投到世界平面，再把命中点转成棋盘 cell。
- 复杂 SDF 模型可以先用 bounding box 筛候选，再只细算最近船体，避免每条 ray 都完整求所有船。
- 字体、按钮、爆炸和准星都能用 2D SDF/线段函数绘制，不需要额外 UI 框架。

练习方向：
- 画出 Buffer A 状态表：船位置、旋转、交互、棋盘、按钮、回合状态、最近射击和命中计数各占哪些 texel。这个案例的核心是 shader 内游戏内存，固定 texel 结构必须先被文档化，否则后续 UI、渲染和交互都无从维护。
- 用鼠标 ray picking 把海面命中点转成棋盘 cell，分别处理摆船拖拽、合法射击、命中/未命中和重复点击过滤。鼠标输入不是简单屏幕坐标，它要进入世界平面，再映射到棋盘格，最后才写回状态 buffer。
- 复现 `gameState()` 的回合状态机：POSITIONING、READY、AIMING、FIRE、ENEMY_TURN、ENEMY_FIRE、END，并显示当前状态和进入时间。完整游戏不是一组按钮，而是状态机；每个状态允许的输入、动画和状态迁移都应该明确。
- 先用 bounding box 筛选船体候选，再按船型细算 SDF，避免每条 ray 完整求所有船。复杂 SDF 船体只应对少量候选执行，交互游戏里性能预算比静态 demo 更敏感。
- 把战争迷雾、火箭尾迹、按钮、准星、爆炸和文字都视为 Image pass 读取状态后的表现层，区分“游戏内存”和“渲染外观”。表现层可以很复杂，但它不应该改变状态逻辑；这是把 Shadertoy 写成应用的关键分层。
- 做 Buffer inspector：前端或文档中把关键 texel 以表格显示当前值，点击摆船、开火、敌方回合时同步截图。没有状态查看器，读者很难理解反馈 buffer 如何充当内存。
- 先做最小 Battleship 复刻：5x5 棋盘、1 条船、POSITIONING/READY/FIRE 三个状态、无 3D 船体。跑通后再加 10 条船、敌方回合、SDF 模型、海面和体积雾。
- 写交互测试清单：拖拽越界、旋转重叠、重复射击、击沉判定、重开按钮、鼠标按住不放、窗口尺寸变化。shader 游戏也需要行为测试，否则视觉工程很容易掩盖状态 bug。

### 学习拆解与前端展示补充

- 增加 Buffer A memory inspector。以表格显示船位置行、旋转行、交互行、棋盘区、按钮行、游戏状态行、最近射击行和命中计数行的 texel 值。
- 做 game-state machine viewer。显示 POSITIONING、READY、AIMING、FIRE、ENEMY_TURN、ENEMY_FIRE、END 的当前状态、进入时间、允许输入和迁移条件。
- 建 mouse-picking debugger。展示屏幕鼠标、相机 ray、海面命中点、棋盘 cell、摆船目标、射击合法性、重复点击过滤和状态 buffer 写入。
- 做 render-from-state split。把 Buffer 状态、船体 bounding box 候选、细 SDF 船体、海面、战争迷雾、火箭、爆炸、按钮和字体 UI 分层显示。
- 前端展示建议：提供 live texel-state table、state-machine timeline、mouse ray/cell overlay、ship placement validator、shot history grid、render layer switches、interactive test checklist 和“完整 Shadertoy 游戏状态机非单纯海面/船体 shader”提示。

## 其他信息

### 可复用技巧

- Shadertoy 没有常规内存时，可以把状态存在 feedback buffer 的固定行列里，并用 `texelFetch()` 当作结构化存储读写。
- 交互游戏可以把鼠标 ray 投到世界平面，再把命中点转成棋盘 cell。
- 复杂 SDF 模型可以先用 bounding box 筛候选，再只细算最近船体，避免每条 ray 都完整求所有船。
- 字体、按钮、爆炸和准星都能用 2D SDF/线段函数绘制，不需要额外 UI 框架。

### 局限

- 强依赖鼠标交互和 buffer self-feedback，静态截图或单帧渲染无法验证完整玩法。
- 状态编码分散在多个固定行和宏里，可维护性比普通游戏代码差很多。
- 代码量很大，适合作为“shader 游戏工程案例”学习，不适合直接复用为生产游戏架构。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“把 Shadertoy buffer 当作游戏内存”的代表案例。它的亮点不在某一个海面或船体 SDF，而在 Buffer A 如何把 10 条船、棋盘格、按钮、鼠标交互、回合状态和最近落点都编码进固定像素行列，再让 Image pass 像读数据库一样渲染世界。

教学拆解建议先画 Buffer A 状态表：

- `SHIP_POSITION_LINE = 0`、`SHIP_ROTATION_LINE = 1`、`SHIP_INTERACTION_LINE = 2`：前 10 列分别存 10 条船的位置、旋转和拖拽/释放状态。
- `GAME_STATE_LINE = 4`：第 0 列存主状态、状态进入时间、上一个状态、鼠标按下标记；状态枚举从 `POSITIONING`、`READY_TO_PLAY`、`AIMING` 到 `FIRE`、`ENEMY_TURN`、`ENEMY_FIRE`、`END`。
- `BUTTONS_LINE = 5`：按钮的可见性、当前位置和目标位置，用于 Battle 按钮滑入/滑出。
- `LAST_SHOT_LINE = 6`：保存最近一次射击命中的船 id、时间和落点 cell。
- `ENEMY_HIT_COUNT_LINE = 7`：记录双方不同船型的受击计数。
- 棋盘格本身直接使用 Buffer A 的屏幕像素坐标：靠近 `GAME_FIELD_CENTER` 的区域保存船占用、己方/敌方命中时间和未命中标记。

源码复核补充：

- `interaction()` 用鼠标 ray 和每条船的 bounding box 判断拖拽对象；释放时先计算目标 cell，如果 `canDropHere()` 不通过就回到原始船位。
- `gameState()` 是完整回合状态机：摆船完成后进入 READY，点击 Battle 进入 AIMING，合法射击进入 FIRE，未连续命中则切到 ENEMY_TURN / ENEMY_FIRE，双方船全中后进入 END。
- `validShot()` 把鼠标 ray 投到海平面，再转换到敌方棋盘 cell，并通过 Buffer A 查询该 cell 是否已射击。
- `gameField()` 在不同状态下复用同一格数据：摆船时写船 id 和重叠检测，玩家/敌方射击时写命中时间，击沉时补写整条船周围的显示状态。
- Image pass 的 `constructWorld()` 先按船体 bounding box 找候选，再按船型调用 `boat1/boat2/boat3/boat4` 细算 SDF，避免每条 ray 都完整评估所有模型。
- `marchWarFog` 和 `marchRocket` 由同一个 `INCLUDE_VOLMETRIC_MARCH` 宏生成，说明战争迷雾和火箭尾迹共享体积积分模板，只替换 density/light/color 函数。

学习定位：

- 适合放在“shader 内应用/小游戏状态机”章节，是解释 feedback buffer 作为结构化内存的核心样本。
- 对 AI 检索很有价值的关键词是：buffer state machine、texel storage、interactive shader game、mouse ray picking、grid cell encoding、SDF ship models、volumetric war fog、shader UI buttons。
- 后续教学页应把 Buffer A 状态布局图放在源码讲解前面，否则读者会被船体 SDF 和 UI 代码淹没，看不到真正架构。

### 质量审计记录

- 分类确认：应归入 shader 应用/交互游戏/buffer 状态机 capstone。它不是海面或船体 SDF 条目，而是完整游戏工程样本。
- 技术可信度：现有分析准确覆盖 Common 常量、Buffer A 状态行列、交互拖船、棋盘格编码、回合状态机、Image 读取状态渲染和体积战争雾。需要后续交互抽检。
- 学习价值：适合作为“Shadertoy buffer 当游戏内存”的核心案例。读者能学习固定 texel 存结构化状态、鼠标 picking、UI 和 3D 世界如何协作。
- 对照关系：可与 Hangman CNN、Towers of Life、Input Mouse/Keyboard 和普通 SDF 船体场景对照；本例代表大型交互 shader app。
