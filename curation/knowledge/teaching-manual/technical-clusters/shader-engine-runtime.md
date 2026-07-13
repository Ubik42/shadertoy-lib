# 技术簇：Shader 内引擎工程、状态纹理与运行时架构

[返回技术簇规范](README.md) | [返回教学手册目录](../README.md) | [应用与文字章节](../05-systems/05-shader-app-game-ui.md) | [复刻/Demo 章节](../06-composition/04-remake-demoscene.md)

这一簇关注 Shadertoy 什么时候从“画一个效果”变成“小型运行时”。它的核心不是题材像游戏、UI 或复刻，而是代码已经开始承担传统引擎职责：输入读取、状态内存、资源初始化、规则更新、实体/地图数据、渲染后端、UI present、调试视图和可回放验证。

学习这类 shader 时，单张最终画面价值很低。很多案例默认停在黑屏、菜单、启动帧或未 warm-up 状态；真正的学习对象是 pass 数据流和状态协议。

## 学习问题

这个簇解决六个问题：

- Fragment shader 没有对象、堆内存和 CPU update loop 时，如何把状态放进反馈 buffer。
- 游戏规则、输入边沿、实体/棋盘/地图更新如何和最终渲染分开。
- 不同渲染后端如何服务不同世界：sector trace、voxel DDA、brush ray tracing、SDF/path tracing、sprite/tile。
- 程序资源如何在 shader 内生成和缓存：atlas、mipmap、lightmap、font、voxel chunk、screen memory。
- 前端如何展示“运行时”，而不是只显示一张可能误导的截图。
- AI 如何根据需求返回可改写架构：棋盘游戏、体素编辑器、Doom-like、终端 VM、PBR 物理小游戏。

先用这张表阅读任何引擎型 shader：

| 层级 | 要找的内容 | 读法 |
|---|---|---|
| Runtime API | Common、pack/unpack、`Load/Store`、地址常量、key helper | 先找跨 pass 共享的数据访问约定。 |
| State Memory | fixed texel、state row、entity slot、board bits、chunk texture、screen memory | 画内存布局，比读最终图更重要。 |
| Update Loop | input edge、physics、AI、turn state、collision、spawn、door/item update | 判断哪个 pass 真正改变状态。 |
| Resource Init | atlas、font、mipmap、lightmap、procedural texture、map data | 区分初始化/烘焙帧和正常渲染帧。 |
| Render Backend | sector trace、voxel DDA、brush trace、SDF、sprite/tile、pathtrace | 看世界数据如何被渲染，不要默认都是 raymarch。 |
| Present/UI | HUD、menu、console、inventory、log、debug overlay | 最终 Image 通常只是状态解释和用户反馈。 |
| Verification | scripted input、warm-up、state inspector、pass debugger | 引擎型 shader 必须能回放和拆层验证。 |

## Shader 内引擎工程学习判别地图

判断一个 shader 是否进入“引擎工程”层级，关键不是它像不像游戏，也不是 pass 数量多不多，而是它是否拥有一套可持续推进的运行时协议：输入进入哪里、状态写在哪里、资源如何初始化、世界数据如何被更新、渲染后端如何解释这些数据、最终 UI 如何 present。下面按学习入口分支阅读。

### 1. 固定 texel 状态表：从对象到地址

代表案例：[`BattleShips`](../../../deep-generated/shaders/7dscD2-BattleShips.md)、[`[SH16C] Contra`](../../../deep-generated/shaders/XltGDr-_SH16C_Contra.md)。

这一路最适合学习“fragment shader 里没有对象系统时怎么做游戏内存”。`BattleShips` 用固定行列保存船、棋盘、按钮、回合状态和射击历史；`Contra` 把玩家、武器、子弹槽、敌人、Boss、桥和 game state 写进固定 texel。学习重点是地址表、字段语义、slot pool、上一帧读取、本帧写回和 Image 只读状态渲染。能画出状态表，才算读懂这类 shader。

### 2. Bit-packed 离散状态：棋盘、自动机和同帧读写

代表案例：[`GLSL Auto Tetris`](../../../deep-generated/shaders/3dlSzs-GLSL_Auto_Tetris.md)。

这一路解决“状态格子太多怎么办”。Tetris 把 10x22 共 220 个格子压成 7 个 `uint`，并把 data pixel 与 logic pixel 分开：一个保存持久棋盘，一个判断本帧动作是否合法。它比普通 fixed texel 表更强调 bit index、解包/写回、动作候选、碰撞判断和同帧读写污染。学习者应先做 board-bit inspector，再看 UI 和 AI。

### 3. Tile / sprite 回合制 runtime：地图既是画面也是玩法数据

代表案例：[`Pixel Shader Dungeon`](../../../deep-generated/shaders/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md)。

地牢案例把 Buffer A 的 `GameState`、Buffer B 的 tile/item 地图、Buffer C/D 的背景/前景 sprite、Image 的 fog-of-war 和日志分开。它说明地图不是贴图，而是会被钥匙、陷阱、敌人死亡、楼梯和道具拾取修改的玩法数据。和 `Contra` 的连续动作不同，它更适合讲回合制规则、敌人数组、事件日志和 UI 反馈。

### 4. 字符显存、终端和 VM：buffer 作为逻辑屏幕

代表案例：[`Commodore 64`](../../../deep-generated/shaders/Xs3XW4-Commodore_64.md)。

这一路不追求 3D 世界，而是把 buffer 当 screen memory 和解释器状态。40x20 字符区、metadata、光标、程序行、parser state、keyboard 输入和 Image 字模渲染共同形成一个小型终端 VM。学习重点是显存布局和状态迁移，而不是复古调色或 CRT 滤镜。

### 5. 可编辑体素世界：近区完整缓存 + 远区表面缓存

代表案例：[`[SH16C] Voxel Game`](../../../deep-generated/shaders/MtcGDH-_SH16C_Voxel_Game.md)、[`Voxel game Evolution`](../../../deep-generated/shaders/wsByWV-Voxel_game_Evolution.md)。

体素游戏要同时解决输入、世界修改、光照、材质、DDA 渲染和 UI。基础版把玩家状态、voxel/chunk、光照传播、方块纹理图集和 DDA renderer 拆成 pass；Evolution 进一步把近区 voxel cache、surface/height cache、水/草/树/地图 UI 和 subvoxel intersection 接起来。这里的核心不是“Minecraft-like 外观”，而是 RGBA 如何编码 id、shape、rotation、light、water life、modified flag，以及为何近处和远处需要不同缓存。

### 6. Sector / brush / CSG：老 FPS 世界不是普通 SDF

代表案例：[`[SH16C] Doom`](../../../deep-generated/shaders/lldGDr-_SH16C_Doom.md)、[`E1M1 - Hangar`](../../../deep-generated/shaders/lsSXzD-E1M1_-_Hangar.md)、[`Quake / Introduction`](../../../deep-generated/shaders/lsKfWd-Quake_Introduction.md)、[`Unreal Intro`](../../../deep-generated/shaders/ls2SDD-Unreal_Intro.md)。

这一路最容易被误分成 raymarch。`Doom` 和 `E1M1` 的核心是 sector/sidedef、墙段、地板天花、portal/door 和 billboard sprite；`Quake` 的核心是 brush/plane tracing、GBuffer、lightmap、程序 atlas 和 present；`Unreal Intro` 则是外部 brush 转 GLSL CSG 加固定镜头，不是交互运行时。学习时先判断世界数据结构，再看渲染后端：sector trace、brush trace、CSG/SDF 转换代表三种完全不同的工程路线。

### 7. SDF 同时服务渲染和物理

代表案例：[`Marble Marcher: SE`](../../../deep-generated/shaders/3lKyDR-Marble_Marcher_SE.md)。

这一路的重点是同一个距离场既定义视觉关卡，也提供碰撞法线和物理约束。Buffer A 维护菜单、关卡、球位置/速度和 `PhysicsIteration`，Buffer B/C 做 pathtrace 与 temporal 合成，Image 覆盖菜单文字。读它时不要只看分形渲染，也要看距离估计如何被游戏物理消费。

### 8. 程序资源生成与缓存：atlas、mipmap、lightmap、font

代表案例：[`Quake / Introduction`](../../../deep-generated/shaders/lsKfWd-Quake_Introduction.md)。

大型 shader runtime 往往不只是“每帧画世界”，还要在 buffer 中生成资源。Quake 的 Buffer A 生成程序纹理和 mipmap，Buffer C 累积 lightmap 并生成 UI/font 资源，Buffer D 才消费这些缓存。学习者要区分资源初始化帧、正常游戏状态帧和最终 present；前端也必须显示 warm-up、cache validity 和资源 atlas，而不是只截 Image。

### 9. 时间轴复刻与数据转换工程：借鉴引擎方法，但不是运行时

代表案例：[`[SIG15] Mario World 1-1`](../../../deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md)、[`Unreal Intro`](../../../deep-generated/shaders/ls2SDD-Unreal_Intro.md)。

`Mario World 1-1` 有 sprite 解码、关卡坐标、Sound pass 和 CRT，但动作由时间轴脚本驱动，不保存玩家输入和游戏规则状态；`Unreal Intro` 的规模来自 brush 数据转换和 `cameraPoint` 固定飞行动线，也不是可编辑运行时。这些案例适合学习资源压缩、关卡坐标、sound/timeline 和生成管线边界，但不要误写成“shader 游戏引擎”。

### 前端和 AI 的判别检查

前端学习页对引擎型 shader 应默认提供：pass dataflow、state texel table、memory decoder、resource cache view、scripted input replay、warm-up timeline、render-backend debugger 和 final/debug split。AI 检索时也应先返回“运行时类型 + 状态位置 + 渲染后端 + 验证方式”，再给用户具体 shader。没有这些中间量，用户看到黑屏、菜单或 UI 框时无法判断是预览失败、状态未启动、资源未初始化，还是本来就是固定时间轴作品。

## 快速判别

| 类型 | 代表案例 | 核心判断 |
|---|---|---|
| 棋盘/回合状态机 | [BattleShips](../../../deep-generated/shaders/7dscD2-BattleShips.md) | Buffer A 的固定行列保存船、棋盘、按钮、回合和射击历史，Image 只是读状态渲染。 |
| 并行离散状态机 | [GLSL Auto Tetris](../../../deep-generated/shaders/3dlSzs-GLSL_Auto_Tetris.md) | 10x22 棋盘压成 7 个 `uint`，data pixel 和 logic pixel 分层避免同帧读写污染。 |
| tile/sprite 地牢 runtime | [Pixel Shader Dungeon](../../../deep-generated/shaders/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) | GameState、地图、背景 sprite、前景 sprite、UI 日志分 pass 组织。 |
| 横版动作 fixed-slot runtime | [[SH16C] Contra](../../../deep-generated/shaders/XltGDr-_SH16C_Contra.md) | 固定 texel 保存玩家、武器、子弹、敌人、Boss、桥和游戏状态，B/C/D 形成 2D layer stack。 |
| 体素世界引擎 | [[SH16C] Voxel Game](../../../deep-generated/shaders/MtcGDH-_SH16C_Voxel_Game.md) | 三维 voxel/chunk 映射到二维反馈 texture，Buffer B 更新世界和光照，Buffer D 用 DDA 渲染。 |
| 体素世界扩展 runtime | [Voxel game Evolution](../../../deep-generated/shaders/wsByWV-Voxel_game_Evolution.md) | 近区 voxel cache 与远区 surface cache 分层，RGBA 编码 id、shape、rotation、light、水量和修改标记。 |
| Doom-like sector runtime | [[SH16C] Doom](../../../deep-generated/shaders/lldGDr-_SH16C_Doom.md) | Common/Buffer C 维护 GameState 和实体，渲染后端是 sector/sidedef 拓扑 trace。 |
| Sector 复刻 + 程序音乐 | [E1M1 - Hangar](../../../deep-generated/shaders/lsSXzD-E1M1_-_Hangar.md) | 单 Image + Sound pass，用 sector、wall、floor/ceiling、billboard sprite 和 MIDI-like 合成复刻老 FPS 房间。 |
| Quake-like brush engine | [Quake / Introduction](../../../deep-generated/shaders/lsKfWd-Quake_Introduction.md) | 多 pass 做资源生成、玩家物理、brush GBuffer、lightmap、材质和 present。 |
| SDF 物理/PBR 游戏 | [Marble Marcher: SE](../../../deep-generated/shaders/3lKyDR-Marble_Marcher_SE.md) | 距离场同时用于渲染和 marble 碰撞，Buffer A 状态/物理，B/C pathtrace 和 temporal 合成。 |
| 字符 VM/终端 | [Commodore 64](../../../deep-generated/shaders/Xs3XW4-Commodore_64.md) | 字符显存、metadata、BASIC 状态机、键盘输入和 Image 字模渲染分层。 |
| 外部数据转场景 | [Unreal Intro](../../../deep-generated/shaders/ls2SDD-Unreal_Intro.md) | Unreal brush 转 GLSL CSG，重点是数据转换、材质分派和固定镜头，不是长期可编辑引擎。 |
| 时间轴复古媒体 | [Mario World 1-1](../../../deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) | sprite 解码、关卡坐标、Sound pass 和 CRT 后期完整，但由时间轴脚本驱动，不是可玩运行时。 |

## 最小案例

### #116 BattleShips

它适合作为“buffer 当游戏内存”的入口。Common 定义状态行和枚举，Buffer A 把船位置、旋转、交互、棋盘、按钮、游戏状态、最近射击和命中计数写进固定行列，Image pass 再根据状态渲染海面、船体、战争雾、火箭、爆炸和 UI。

学习动作：先画 Buffer A memory map。没有这张图，船体 SDF、海面和按钮都会掩盖真正的架构。

### #149 GLSL Auto Tetris

它适合作为“离散状态压缩”的入口。10x22 棋盘共 220 格，被压进 7 个 `uint`；Buffer A 分出 data pixel 和 logic pixel，一个保存持久棋盘，一个判断本帧动作是否合法。Buffer B 处理键盘/鼠标，Image 只显示主棋盘和小棋盘群。

学习动作：做 board-bit inspector。显示 bit index、7 个 `uint`、解包棋盘、当前 piece、动作候选和写回结果。

### #134 Commodore 64

它不是游戏引擎，但非常适合学习“buffer as VM”。Buffer A 的 40x20 字符区保存 `char/fg/bg/extra`，屏幕外区域保存 `CURSOR/STATE` 和程序行；状态机处理 ready、listing、running、break；Image pass 只读显存并用 8x8 字模渲染。

学习动作：先实现字符显存、metadata 行和 `putc/NL/scroll`，再实现 `PRINT/LIST/RUN`。

## 标准案例

### #160 [SH16C] Doom

这是 shader 内游戏引擎 capstone。Common 定义 keyboard、byte packing、`GameState_Read/Store`、entity packing、sector/sidedef 读取和 `Map_Trace`；Buffer A 写静态地图、字体、消息和实体出生表；Buffer C 是 update loop，处理玩家、武器、门、敌人 AI、火球、桶爆炸、拾取和胜负；Buffer D/Image 做 sector trace、sprite/entity 合成、viewmodel、HUD 和地图。

读它时先纠正一个误解：Doom 关卡不是 SDF raymarch，而是沿 sector/sidedef 拓扑追踪墙段、portal、门、地板和天花。

### #289 [SH16C] Voxel Game

这是体素世界 runtime。Buffer A 保存玩家位置、角度、速度、pick、物品栏、飞行/疾跑等状态；Buffer B 把三维 voxel/chunk 坐标映射到二维纹理，生成地形、应用破坏/放置、传播 sunlight/torchlight；Buffer C 生成方块纹理图集；Buffer D 用 DDA raycasting 命中方块面；Image 画热栏 GUI。

它的最终截图可能只显示 GUI，但这不说明世界失败。必须看 Buffer B voxel id、Buffer D DDA 输出和 warm-up 状态。

### #314 Quake / Introduction

这是多 pass shader 工程上限案例。Common 是资源表和状态编码，Buffer A 管理程序纹理、mipmap、输入、碰撞和玩家状态，Buffer B ray trace brush 世界并输出 GBuffer/lightmap，Buffer C 累积 lightmap 和 UI/font 资源，Buffer D 做材质采样、动态效果和体积光，Image 合成 console、HUD、菜单、motion blur、CRT 和最终画面。

读它时不要从某个纹理函数开始。先画 pass 数据流，再单独追一个问题：玩家位置如何更新、墙面如何从 brush hit 到 atlas sample、lightmap 如何进入最终颜色。

### #195 Marble Marcher: SE

这是 SDF 游戏物理和 path-traced renderer 的结合。Common 的距离场既服务渲染，也服务球体碰撞；Buffer A 维护菜单、关卡、marble 位置/速度和 `PhysicsIteration`；Buffer B pathtrace/PBR；Buffer C temporal/adaptive 合成；Image 覆盖菜单和文字。

它说明 SDF 不只是一种视觉建模方式，也可以是碰撞和关卡定义。读法要先分出状态/物理、渲染采样和 UI 三层。

## 变体案例

### #236 [SH17B] Pixel Shader Dungeon

它强调 tile/sprite 和回合制规则。Buffer A 保存 GameState 和敌人/日志，Buffer B 保存会变化的地图，Buffer C/D 分别绘制背景和前景 sprite，Image 负责 fog-of-war、HP/XP、钥匙和日志。它适合和 `BattleShips`、`Tetris` 对照：同样是状态纹理，一个是棋盘交互，一个是地图/实体/日志。

### #163 Unreal Intro

它不是交互 runtime，而是“数据转换工程”。大量 `scene` 代码来自 Unreal level brush 转换，`sceneMaterial` 绑定程序纹理，`cameraPoint` 复刻固定飞行动线。它提醒学习者：作品规模可以来自生成管线，但没有源数据/生成脚本时，手改大段 CSG 很难维护。

### #116 BattleShips 和 #149 Auto Tetris 的差异

两者都是游戏状态机，但 `BattleShips` 是少量高语义对象、棋盘格和鼠标 picking；`Auto Tetris` 是大量并行小状态、bit packing 和 data/logic 像素分层。前者适合学结构化 texel 行列，后者适合学压缩离散状态。

## 边界案例

### 画面像游戏不等于引擎

只有像素风、HUD、枪口、迷宫或地牢外观不够。必须能看到输入、状态保存、规则更新、地图/实体数据或资源缓存，才归入这个簇。

### 复刻/Demo 不一定是 runtime

`Unreal Intro` 是大规模场景转换和固定镜头；`Mario World 1-1` 是时间轴复刻；`Oblivion` 是 cue sheet 短片。它们可以借鉴引擎方法，但不是都拥有交互运行时。

### SDF 复杂场景不等于引擎

大型 SDF 场景如果没有持久状态、输入、资源初始化或规则 update，仍然应放在大型场景组织或 SDF 技术簇。

### 黑屏/菜单帧不等于失败

Doom、Voxel Game、Marble Marcher、Auto Tetris 都可能需要 keyboard、mouse、feedback warm-up、启动状态机或较长 settle。前端要显示状态和中间 buffer，而不是只判最终图。

## 核心读法

### 1. 先画 pass 数据流

引擎型 shader 至少要回答：

- 哪个 pass 写持久状态。
- 哪个 pass 消费输入。
- 哪个 pass 初始化资源。
- 哪个 pass 改变地图/实体/棋盘。
- 哪个 pass 渲染世界。
- 哪个 pass 画 UI 和 present。

学习动作：先画 Common/A/B/C/D/Image 读写关系，再读任意函数。

### 2. 先画内存布局

常见内存形态：

| 内存形态 | 案例 | 用途 |
|---|---|---|
| 固定行列 texel | BattleShips | 船、棋盘、按钮、回合状态。 |
| bit-packed board | Auto Tetris | 220 格棋盘压缩到 7 个 `uint`。 |
| entity slot | Doom | 敌人、玩家、武器、火球、道具状态。 |
| voxel chunk texture | Voxel Game | 三维方块世界、light、hue。 |
| screen memory | Commodore 64 | 字符、颜色、光标、程序行。 |
| state row | Marble Marcher | 菜单、关卡、球体、相机、计时器。 |
| atlas/lightmap cache | Quake | 程序纹理、mipmap、lightmap 和 UI/font 资源。 |

学习动作：把每个字段写成表，显示地址、通道、含义、读写 pass 和初始化条件。

### 3. 把 update loop 和 render pass 分开

`BattleShips` 的状态变化在 Buffer A，Image 只是读状态渲染；`Doom` 的游戏逻辑在 Buffer C，Buffer D/Image 才 present；`Voxel Game` 的世界修改在 Buffer B，DDA 渲染在 Buffer D；`Marble Marcher` 的物理在 Buffer A，路径追踪在 Buffer B/C。

学习动作：禁止在最终 Image 里寻找玩法逻辑；先找真正写状态的 pass。

### 4. 区分渲染后端

| 后端 | 案例 | 适用世界 |
|---|---|---|
| Sector/sidedef trace | Doom | 2.5D 室内关卡、门、portal、billboard sprite。 |
| Brush/plane ray tracing | Quake、Unreal | 90 年代硬表面关卡和 CSG 数据。 |
| Voxel DDA | Voxel Game | 方块世界、可破坏/放置、chunk 内存。 |
| SDF + physics | Marble Marcher | 分形地形同时用于碰撞和渲染。 |
| Sprite/tile compose | Pixel Shader Dungeon、Mario | 2D 地图、角色、UI 和复古媒体。 |
| Board/2D UI | BattleShips、Tetris | 离散棋盘规则和调试 UI。 |

学习动作：每个案例先判断“世界数据结构”，再看渲染算法。

### 5. 设计可回放验证

引擎 shader 必须能回答“当前状态为什么是这样”。前端应提供：

- scripted input replay。
- warm-up progress。
- state texel inspector。
- map/entity/board decoder。
- render backend debugger。
- final image + debug overlay。

学习动作：每个引擎案例至少写一个“如何从初始化进入有效状态”的流程。

## 常见误解

- 误解 1：多 pass 就是引擎。只有 pass 间有明确状态、资源或运行时职责时才是引擎工程。
- 误解 2：最终 Image 是主逻辑。多数引擎 shader 的玩法和状态更新在 Buffer A/B/C。
- 误解 3：所有 3D 关卡都用 SDF。Doom 是 sector trace，Quake 是 brush/plane，Voxel Game 是 DDA。
- 误解 4：状态纹理只是缓存颜色。很多案例把纹理当数据库、实体表、字符显存或 voxel 内存。
- 误解 5：静态截图能说明是否成功。引擎 shader 要看 warm-up、输入、状态和中间 buffer。

## 练习路线

### 练习 1：最小状态纹理

用 Buffer A 的一行保存玩家位置、速度、模式、计时器和一个按钮状态。Image pass 只读取并显示，不写状态。

### 练习 2：棋盘状态机

做 5x5 Battleship 或 10x20 Tetris mini。要求状态、输入和绘制分 pass，输出内存表和当前状态机。

### 练习 3：最小 voxel DDA

把 16x16x16 voxel 映射到二维 texture，固定相机 DDA 命中方块，输出 voxel id、法线、局部 UV 和步数。

### 练习 4：最小 sector renderer

写两个房间、一段 portal 墙和一个门。用 sector/sidedef 表示空间，输出当前 sector 和穿越次数。

### 练习 5：SDF 物理双用途

用一个距离场同时做 raymarch 和球体碰撞，记录碰撞法线、穿透深度、速度和摩擦。

### 练习 6：运行时调试面板

为任意练习加 state inspector、scripted input replay、warm-up 状态和 layer switch。没有调试入口的引擎 shader 不适合学习和改写。

## 前端展示建议

### 学习卡片

在 shader 详情页的“本 shader 学什么”里加入：

- Runtime 类型：棋盘状态机、体素世界、sector FPS、brush engine、SDF physics、terminal VM、sprite/tile game。
- 状态位置：fixed texel、bit-packed board、entity slot、voxel chunk、screen memory、lightmap cache。
- 渲染后端：sector trace、brush trace、voxel DDA、SDF/pathtrace、sprite/tile。

### 技术簇入口

关键词应覆盖：

- shader engine、runtime、state texture、feedback state、texel storage、entity slot、GameState、update loop。
- Doom、Quake、Voxel Game、BattleShips、Auto Tetris、Pixel Shader Dungeon、Marble Marcher、Commodore 64、Unreal Intro。
- sector、sidedef、brush、CSG、DDA、voxel chunk、bit-packed board、BASIC、terminal、lightmap、atlas、mipmap、HUD、console。

### 可视化控件

前端后续可以逐步支持：

- pass dataflow graph。
- state texel table。
- memory decoder：board、entity、voxel、screen、lightmap。
- scripted input replay。
- warm-up timeline。
- render backend debugger：sector walls、DDA steps、brush hit、SDF collision。
- final/debug split view。

## 推荐阅读顺序

1. #134 Commodore 64，理解 buffer as memory/VM。
2. #116 BattleShips，理解固定 texel 游戏状态。
3. #149 GLSL Auto Tetris，理解 bit-packed board 和 data/logic pixel。
4. #236 Pixel Shader Dungeon，理解 tile/sprite/game state 分 pass。
5. #289 Voxel Game，理解三维体素内存和 DDA 渲染。
6. #160 Doom，理解 sector runtime 和实体系统。
7. #195 Marble Marcher: SE，理解 SDF 同时服务物理和渲染。
8. #314 Quake / Introduction，理解大型资源生成、brush GBuffer、lightmap 和 present。
9. #163 Unreal Intro，理解外部 brush 数据转换和维护边界。

## AI 检索与改写用途

当用户提出“做一个 shader 小游戏”“做 Doom 风格关卡”“做 Minecraft-like 体素编辑”“做 shader 控制台”“把规则状态塞进 Shadertoy”“给复杂 shader 做调试面板”时，AI 应先命中这个技术簇，再返回：

- 架构路线：状态内存、update pass、资源初始化、渲染后端、present/UI、调试/回放。
- 代表案例：Commodore 64、BattleShips、Auto Tetris、Voxel Game、Doom、Marble Marcher、Quake。
- 改写建议：先实现最小内存表和调试视图，再加世界渲染和 UI；不要先写最终画面。
- 验证建议：scripted input、warm-up、state inspector、buffer decoder、debug overlay。
