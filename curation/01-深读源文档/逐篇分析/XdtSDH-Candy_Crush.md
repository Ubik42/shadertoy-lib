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

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期

函数 f更新棋盘与状态机(像素坐标, 上一帧A, 上一帧B, 上一帧C, 鼠标):
    [1] 从A读取10x8糖果表、10x8动画表和第16行的状态/选择/鼠标/插值槽
    如果 iFrame==0 或 phase<0.5:
        生成80个0..4类型糖果，起点放在棋盘上方；初始化moves、goal与落下动画
    否则按 phase 执行:
        SettingUp/Idle: 插值落下或接受两个相邻格点击
        Switch: 交换两格；动画结束后读取上一帧C判断匹配
        SwitchBack: 无匹配则交换回来并返还步数
        Killing: [2] 读取上一帧B，把匹配格alpha降到0；结束时扫描80格计分并安排列下落
        Refill: 从上方补新糖果；稳定后若上一帧C仍有匹配则继续消除，否则回Idle或进入结算
        WinLose: 3秒后重置
    将当前位置、动画起点/时间/时长、状态和鼠标历史写回A

函数 f检测每格匹配(当前A, 棋盘格):
    [3] 读取当前糖果类型，分别沿左/右/下/上最多8格搜索；越界或类型变化即停止
    横向或纵向总长度至少3时，输出参与数量及覆盖的最小/最大y

函数 f聚合整盘匹配(当前B, 像素坐标):
    [4] 对10x8共80格执行全扫描，聚合最大匹配数量、全局minY/maxY和最大竖向跨度
    每个C像素都输出同一份四元组，供下一帧A读取

函数 f绘制游戏(当前A, 背景纹理, cubemap, 像素坐标):
    [5] 在以屏幕高度归一化的二维坐标中画天空、彩虹、山和云
    对当前列及相邻列读取A；画底格、5类糖果、交换/落下位置和alpha驱动的12碎片爆炸
    [6] 读取状态槽，程序绘制score/moves/goal数字与结算文字；淡入后输出最终颜色
```

### 逻辑梳理

1. Buffer A 将 `y=0..7` 作为 80 格糖果表，`y=8..15` 作为 80 格动画表，`y=16,x=0..4` 保存状态、两次选择、鼠标历史和全局动画参数。
2. A 在执行顺序上早于 B/C，因此本帧状态迁移读取的是上一帧匹配结果；随后 B 读取当前 A 做逐格检测，C 再读取当前 B 做整盘聚合，形成一帧延迟的闭环。
3. 点击只在鼠标由未按到按下时触发。第二格必须与第一格曼哈顿距离 1；不相邻时，第二格会成为新的第一选择。
4. 交换先立刻交换糖果记录，再用 `mCellPos` 保存原位置、开始时间和 0.5 秒时长；Image 读取当前插值位置，所以逻辑格与视觉位置可以分离。
5. B 每格独立检测横纵三连，C 每个输出像素都重复扫描 80 格得到同一全局结果。A 的消除、补列和计分则消费逐格 B 与全局 C。
6. Image 不参与规则判断，只解释 A：糖果 `xy` 是动画位置、`z` 是 0..4 类型、`w` 是消除 alpha；背景纹理和 cubemap 只影响美术表现。

### 关键算法

**1. 棋盘结构化反馈内存。** 对应 [1]，它是[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)的大表版本。`mCellId` 每格编码 `(displayX,displayY,type,alpha)`，`mCellPos` 编码 `(startX,startY,startTime,duration)`；`mState=(phase,moves,matchedCount,goal)`。A 只读上一帧自身并按当前片元地址选择性写回，首帧完整播种棋盘与控制槽。

**2. 状态机驱动的消除与补列。** 对应 [2]，[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)在这里不是每帧做同一种更新，而由 phase 选择交换、回滚、淡出或下落。所有动画都以 `iTime-startTime >= duration` 为推进条件；Killing 结束时固定扫描 80 个 B 纹素计分，Refill 对所在列向下/向上查空缺并生成新糖果。没有数值收敛；“稳定”由动画截止时间和 C 的匹配标记共同判定。

**3. 四方向局部匹配。** 对应 [3]，每个 B 像素最多调用 `FindCells` 4 次，每次上限 8，因此最坏 32 次 A 纹理读取。每个方向从 `i=0` 包含自身，随后公式减去重复计数；横或纵覆盖至少 3 格时输出非零跨度。边界条件在读取后判断，越界纹理虽然被采样但结果不会计入。

**4. 80格全局归约。** 对应 [4]，Buffer C 的双循环固定读取 `10*8=80` 个当前 B 纹素，输出 `(maxDist,minY,maxY,maxDistY)`。它没有只限制 `(0,0)`，所以全屏每个 C 像素都重复同一归约，算法正确但成本随输出分辨率放大；A 只读取 `(0,0)`。

**5. 数据驱动的糖果动画。** 对应 [5]，`DoMove` 把动画表中的起点插值到逻辑格目标，普通交换使用平滑曲线，`gLerp.z>=0.5` 的落下使用 bounce easing。Image 不重算状态，只按 A 中的当前位置画 5 个 SDF/解析轮廓；消除时 `1-alpha` 同时驱动 12 个散列碎片和扩张光环。

**6. 程序 UI 与结算条件。** 对应 [6]，数字采用 4x5 bit pattern，字母由线段距离宏组合。显示分数是 `mState.z*25`，目标是 `mState.w*25`；移动次数归零后进入 phase 7，`DrawWinLose` 以累计匹配数是否达到目标选择文字。`Switch` 的 `duration` 形参未使用，内部固定写 0.5 秒，是实现与接口不一致的死参数。

### 难点效果怎样形成

- 可玩的 match-3 闭环由 A 的状态机、B 的逐格并行检测、C 的全局聚合共同形成。把 C 固定为零后，交换动画仍会播放，但所有交换都会走 SwitchBack，消除和连锁不再发生。
- “糖果真的在交换/下落”来自逻辑格记录和显示位置分离。删除 `mCellPos`、直接用 `GetCellPos(cellId)` 绘制后，规则仍能运行，但交换瞬移、补列瞬移，bounce 和时间排序全部消失。
- 爆炸不是独立粒子 Buffer，而由每格 alpha 和确定性 hash 每像素重建。把 `DrawCandyExplosion` 替换为原糖果颜色后，消除状态与补列仍正确，只失去碎片、光环和淡出层。
- 当前 C 的全屏重复归约是可验证的性能边界：把 C 改为仅 `(0,0)` 计算、其他像素清零且 A 继续只读 `(0,0)`，游戏逻辑结果不变，但归约成本从“每个输出像素80读”降为“每帧80读”。

## 其他信息

### 可复用技巧

- 逻辑格、显示位置和动画时序分表保存，可让规则更新与表现插值互不干扰。
- 局部匹配与全局决策拆成连续 pass，适合小棋盘上的 GPU 状态机。
- 用确定性 hash 从时间和格坐标生成新棋子与碎片，不需要额外随机状态。

### 局限

- A 对 B/C 的判断固定延迟一帧，移植时必须保持 pass 顺序与 ping-pong 语义。
- C 在每个像素重复 80 格归约，输出分辨率越高浪费越大。
- 棋盘和 UI 均硬编码，规则扩展、特殊糖果和关卡系统会迅速增加状态协议复杂度。

### 原代码阅读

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

### 原有其他信息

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
