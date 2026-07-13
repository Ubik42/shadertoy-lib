# Candy Crush

```yaml
id: XdtSDH
name: Candy Crush
author: ciberxtrem
source_url: https://www.shadertoy.com/view/XdtSDH
local_folder: assets/love-top-1000/000166-XdtSDH-Candy_Crush
thumbnail: assets/love-top-1000/000166-XdtSDH-Candy_Crush/thumbnail.jpg
render_sample: artifacts/render-samples/XdtSDH-Candy_Crush.png
deep_status: reviewed_visual_and_code_match3_buffer_game_musicstream_metadata
```

## 简介

一个把完整 Candy Crush 式消除游戏塞进 Shadertoy 多 pass 的案例。它用 Buffer A 当游戏内存和状态机，Buffer B 并行检测横纵匹配，Buffer C 聚合全局匹配结果，Image pass 绘制糖果、棋盘、背景和 UI。适合学习 Shadertoy 中如何用反馈 buffer 做交互游戏、棋盘逻辑和小型状态机。

## 视觉理解

缩略图是一个完整 match-3 消除游戏界面：中心是 10 x 8 糖果棋盘，糖果有圆形、豆形、条纹、胶囊和多边形等不同轮廓；左侧/上方有 goal、moves、score 等 UI 面板；背景是彩虹、云、草坡和蓝天。它的视觉目标不是生成一个抽象图案，而是在 Shadertoy 里复刻一个可点击、可交换、可消除、可计分的小游戏。

本地渲染样本只出现蓝灰背景，没有出现棋盘和糖果，说明离线 renderer 没有正确推进多帧反馈、鼠标状态或初始化 buffer。源码显示游戏逻辑完整，因此这篇分析以 shader 源码和缩略图为准，不把本地单帧当作最终画面。

## 代码理解与教学拆解

### 当前代码阅读

这是 Image + Buffer A + Buffer B + Buffer C 的多 pass 交互 shader。它没有模型资源，糖果、棋盘、背景和 UI 都由 GLSL 程序绘制；外部输入主要是背景纹理、cubemap 反射和 `musicstream`。

Buffer A 是整套游戏的内存和状态机。常量把棋盘设为 `xCells = 10`、`yCells = 8`，然后用 buffer 的固定像素区域保存结构化数据：`mCellId` 存每个格子的糖果类型、id 和透明度，`mCellPos` 存动画位置、起始时间和持续时间，`mState` 存状态、分数、步数、目标、胜负时间，`mSelected0` / `mSelected1` 存玩家选中的两个格子，`mMouse` 存鼠标历史，`mLerp` 存动画插值参数。换句话说，它把 Shadertoy 的 RGBA buffer 当成一张小型游戏内存表。

Buffer A 的状态机很完整：

1. 初始化阶段生成棋盘、分数、步数和目标，并让糖果从上方落下。
2. Idle 阶段读取鼠标，把点击位置映射到棋盘格。
3. Switch 阶段交换相邻两个糖果，并等待匹配检测结果。
4. 如果没有匹配，进入 Switch Back，把糖果交换回去并返还步数。
5. 如果有匹配，进入 Killing，用 alpha 和爆炸效果淡出命中的糖果。
6. Refill 阶段把上方糖果下落，顶部生成新糖果。
7. 连锁匹配会继续 Kill / Refill，直到棋盘稳定，再回到 Idle 或进入胜负结束。

Buffer B 负责局部匹配检测。它对每个棋盘 cell 向左右/上下查找同类糖果，输出该格参与的横向、纵向连续数量以及相关 y 范围。这个 pass 的价值是把“每个格子是否属于三连以上”变成并行计算，而不是在单个像素里串行扫描整张棋盘。

Buffer C 是全局聚合层。它读取 Buffer B 的结果，扫描所有格子，得到当前棋盘的最大匹配长度、最低/最高消除 y、需要补充的区间等信息。Buffer A 再读取 Buffer C，决定下一步是回滚、消除、补充还是结束。

Image pass 是纯渲染层。它有 `DrawCandy0` 到 `DrawCandy4` 等函数绘制不同糖果，用 `DrawCandyExplosion` 表现消除时的碎裂/发光，用 `DrawCellBg` 和 `DrawCell` 绘制棋盘底格，用 `DrawBg` / `DrawClouds` 画彩虹云朵背景，再用 `DrawScore`、`DrawMovements`、`DrawGoal` 和 `DrawWinLose` 绘制 UI。cubemap 被用来给糖果/面板提供更亮的反射质感。

这个作品的关键不在糖果形状多复杂，而在“shader 怎么保存游戏状态”。普通 fragment shader 每个像素都是无状态计算；这里通过 buffer feedback，把上一帧写入的 RGBA 数据当下一帧输入，于是棋盘、动画、鼠标选择和分数都能跨帧存在。

### 教学拆解

建议按五层学习：

1. 先读内存布局。找到 `mCellId`、`mCellPos`、`mState`、`mSelected0`、`mSelected1` 这些固定像素区域，理解每个 RGBA 分量对应哪类游戏数据。读懂这一步，就读懂了它为什么能跨帧记忆。
2. 再读状态机。不要先看糖果绘制，先跟着 Buffer A 的 state 数值走一遍：初始化、等待输入、交换、回滚、消除、补充、胜负。这个 shader 的“游戏性”就在状态迁移里。
3. 再读匹配检测。Buffer B 做局部连续数量，Buffer C 做全局最大值和范围聚合。这里是典型的 GPU 思维：把局部并行和全局归约拆开，而不是写一个传统 CPU 循环。
4. 再读动画。`Switch`、`DoMove`、`DoKill`、`DoRefill` 并不是只改最终格子，而是保存起点、目标、时间和持续时间，让 Image pass 能画出交换、下落和淡出。
5. 最后读 Image pass。糖果形状、爆炸、背景、云和 UI 是表现层；它们读取 Buffer A 的稳定状态，不直接决定游戏逻辑。

练习时可以先把 Image pass 改成只显示棋盘 id 颜色，确认 Buffer A 初始化；再用固定鼠标输入模拟一次相邻交换；之后单独可视化 Buffer B 的匹配数量；最后恢复完整糖果绘制。这样能把“数据对不对”和“画得好不好”分开排查。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿。难度 5，定位：综合案例。

学习说明：

一个把完整 Candy Crush 式消除游戏塞进 Shadertoy 多 pass 的案例。它用 Buffer A 当游戏内存和状态机，Buffer B 并行检测横纵匹配，Buffer C 聚合全局匹配结果，Image pass 绘制糖果、棋盘、背景和 UI。适合学习 Shadertoy 中如何用反馈 buffer 做交互游戏、棋盘逻辑和小型状态机。

学习要点：
- 反馈 buffer 可以作为结构化内存，适合保存棋盘、粒子、简单实体、分数和输入历史。
- 复杂交互 shader 应把逻辑 pass 和绘制 pass 分开，Image pass 只负责表现会更容易维护。
- 局部匹配检测适合并行写入中间 buffer，全局决策再用聚合 pass 完成。
- 动画状态最好保存起点、终点、开始时间、持续时间，而不是每帧只保存当前位置。
- Buffer A 的固定像素区就是 match-3 游戏内存：棋盘、选择、分数、步数、目标、胜负和动画都从这里读写。
- shader.json 的 musicstream 只是页面配乐元数据，游戏逻辑和画面不依赖音频采样。

练习方向：
- 第一阶段把 10x8 棋盘初始化为糖果 id 色块，只显示 Buffer A 的 `mCellId`、`mCellPos` 和固定像素内存区，确认棋盘、选择、分数、步数和状态机的存储布局。
- 第二阶段模拟一次固定相邻交换：脚本化写入 `mSelected0/1`，逐帧观察 Idle、Switch、Switch Back、Kill、Refill 等状态迁移，记录每个状态读写了哪些 buffer 字段。
- 第三阶段单独显示 Buffer B 的横向/纵向连续数量，用颜色标出三连以上格子，再测试边界、四连、五连和 L/T 形组合，确认并行局部匹配的覆盖范围。
- 第四阶段用 Buffer C 聚合全局匹配结果，再让 Buffer A 决定消除、补充或回到 Idle；同时输出“是否还有匹配”“最高匹配长度”“消除范围”三个调试值。
- 第五阶段恢复 Image pass 的糖果形状、爆炸、背景和 UI，把表现层函数与游戏状态字段逐一对应，避免把 shader UI 绘制和 match-3 逻辑混在一起讲。
- 第六阶段为本地 renderer 做 warm-up、固定随机种子和鼠标输入回放测试，记录从蓝灰背景到可玩棋盘需要多少帧和哪些输入事件。
- 第七阶段检查 musicstream 元数据与源码采样路径，明确音乐只是页面配乐元数据，不纳入游戏逻辑依赖，也不代表当前画面有音频响应。
- 第八阶段把它归为 shader 内完整 match-3 小游戏：反馈 buffer 结构化内存、逻辑 pass、匹配聚合 pass、绘制 pass 四层分开学习。

## 其他信息

### 可复用技巧

- 反馈 buffer 可以作为结构化内存，适合保存棋盘、粒子、简单实体、分数和输入历史。
- 复杂交互 shader 应把逻辑 pass 和绘制 pass 分开，Image pass 只负责表现会更容易维护。
- 局部匹配检测适合并行写入中间 buffer，全局决策再用聚合 pass 完成。
- 动画状态最好保存起点、终点、开始时间、持续时间，而不是每帧只保存当前位置。
- 对小游戏来说，UI 也是 shader 表现的一部分；文字、面板和背景需要和游戏状态同源，而不是外部 DOM。

### 局限

- 本地 renderer 目前没有跑出完整棋盘，后续需要多帧 warm-up、固定鼠标输入回放和 buffer 尺寸检查。
- 这种设计对 Shadertoy 的反馈 buffer 语义很敏感，移植到 WebGL/Three.js 时要显式管理 ping-pong 纹理和初始化顺序。
- Buffer C 的全局扫描在小棋盘上合理，但扩展到大规模棋盘或更复杂规则时需要更系统的 GPU reduce 设计。
- 视觉上复刻了消除游戏界面，但它不是通用 UI 框架；新增按钮、关卡系统或复杂文本会迅速增加 shader 负担。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级；它是 top 1000 中少见的完整交互棋盘游戏，适合补入“反馈 buffer 状态机 / shader 小游戏”章节。
- 视觉复查：10 x 8 糖果棋盘、彩虹云背景、goal/moves/score 面板和多种糖果形状，目标是可玩的 match-3 游戏界面。
- Pass / 状态结构：Buffer A 保存棋盘、鼠标、动画、分数和状态机；Buffer B 并行计算横纵匹配；Buffer C 聚合全局匹配结果；Image 绘制糖果、背景、爆炸和 UI。
- 源码关键点：`mCellId` / `mCellPos` / `mState` 固定像素内存，`CalculateSelectedCells` 做鼠标到棋盘映射，`Switch` 交换相邻糖果，`DoKill` 消除淡出，`DoRefill` 下落补充，Image pass 的 `DrawCandy*` 系列绘制表现层。
- 资源判断：没有模型资源；视觉主体和 UI 均为程序绘制。外部输入包括背景 texture 和 cubemap 反射；shader.json 虽声明 `musicstream`，但源码未采样 `iChannel3` / `iChannelTime[3]`，音乐只是页面配乐元数据。
- 后续可扩展笔记：拆成“Shadertoy 反馈 buffer 当内存”“match-3 状态机”“GPU 棋盘匹配检测”“shader UI 与糖果绘制”四个教学条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为 shader 内完整 match-3 小游戏和反馈 buffer 状态机案例，不是流体/粒子/体积云案例。缩略图可信地展示了 10 x 8 棋盘、糖果、goal/moves/score 面板和彩虹云背景；本地样本只显示蓝灰背景，说明初始化/多帧反馈/输入回放没有跑到可玩状态。
- 技术定位：Buffer A 是游戏内存和状态机，固定像素区保存 `mCellId`、`mCellPos`、`mState`、`mSelected0/1`、`mMouse`、`mLerp`；Buffer B 对每个 cell 并行找横纵三连；Buffer C 聚合最大匹配和消除范围；Image pass 用 `DrawCandy0..4`、`DrawCandyExplosion`、`DrawBg`、`DrawScore`、`DrawGoal` 绘制表现层。
- 运行依赖判断：没有模型资源；背景 texture 和 cubemap 参与美术表现。shader.json 有 musicstream ch3，但源码没有采样 `iChannel3` 或 `iChannelTime[3]`，音乐只是页面配乐元数据，不是游戏逻辑或画面依赖。
- 学习拆解建议：先把 Image 改成棋盘 id 色块，确认 Buffer A 初始化；再脚本化一次相邻点击，观察 Switch / Switch Back / Kill / Refill 状态迁移；最后单独可视化 Buffer B/C 的匹配数量和全局聚合结果。
