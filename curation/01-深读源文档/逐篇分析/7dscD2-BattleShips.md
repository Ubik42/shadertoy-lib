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

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::粗代理筛选后的局部高精度距离查询
函数 f更新战舰状态纹理(当前纹素, 上一帧BufferA, 鼠标, 时间):
    [1] 槽类型 = f按整数坐标解释Schema(当前纹素)
    如果 首帧或处于重开状态:
        返回 f初始化船位旋转交互棋盘回合最近射击按钮(槽类型)
    旧槽 = f整数读取(上一帧BufferA, 当前纹素)
    如果 槽类型属于船记录:
        返回 f用鼠标海面命中与包围盒拖放更新(旧槽)
    如果 槽类型属于棋盘:
        返回 f按当前回合写占用与双方命中时间(旧槽)
    如果 槽类型是回合状态:
        [2] 返回 f推进回合状态机(上一帧状态, 合法射击, 计时, 胜负, 按钮)
    如果 槽类型是最近射击:
        返回 f记录玩家落点或最多重试25次生成敌方未射击格()
    返回 f更新命中计数或按钮动画(旧槽)

函数 f渲染战舰场景(像素, 当前帧BufferA, 外部噪声纹理, 字体SDF纹理):
    相机射线, 鼠标射线 = f由回合状态切换相机并建射线()
    [3] 两个船候选 = f遍历10船包围盒并保留最近两个正向命中()
    海面命中 = f最多32步追踪九层波高并以十五层波高差分法线着色()
    [4] 船命中 = f从最近包围盒距离起最多查询33次候选船精细SDF()
    如果 开启反射: 对海面反射射线重复候选筛选与船体追踪
    [5] 战争雾 = f在敌方棋盘盒区间固定采样32次并前向合成()
    火箭尾迹 = f在轨迹圆柱区间固定采样32次并前向合成()
    [6] 场景色 = f按深度合成天空海面船战争雾火箭爆炸()
    UI = f由状态纹理绘制文字按钮准星船图标与胜负层()
    返回 f伽马校正后叠加UI(场景色, UI)
```

### 逻辑梳理

1. Common 定义 10 条船、四种船型、相机、SDF 基元、按钮与文字绘制，并把 Buffer A 约定成结构化内存：第 0/1/2 行分别是船位、旋转和拖拽状态，第 4/5/6/7 行分别是回合、按钮、最近射击和命中计数，底部以 `(5, iResolution.y-5)` 为中心的区域保存棋盘格。
2. Buffer A 的 `iChannel0` 是自身上一帧。每个片元按自己的整数坐标只写一个槽；它能看到的船位、棋盘、回合和鼠标按键历史都来自上一帧，所以同一帧不同槽之间不会顺序生效。
3. 鼠标先变成世界射线并与海平面求交，再量化为半格中心。摆船阶段用每船包围盒选中对象、检查边界和相交，释放无效时回原位；战斗阶段把敌方棋盘格写成射击时间。
4. `gameState()` 在 POSITIONING、READY_TO_PLAY、AIMING、FIRE、ENEMY_TURN、ENEMY_FIRE、END 间迁移；FIRE/敌方阶段以进入时间超过 1 秒推进，连续命中保留出手权，全部受击转入 END。
5. Image 读取当前帧已经完成的 Buffer A。它先对 10 条船做解析包围盒求交，只保留最近两个候选，再在这些候选上调用 `boat1..boat4` 的完整 SDF；海面另用波高场，战争雾与火箭另用体积区间采样。
6. 最终画面按深度组合天空、波浪海面、船与反射，再叠战争雾、火箭和爆炸；字体 atlas、程序线段与状态表共同生成格号、按钮、准星、船队状态和胜负界面。

### 关键算法

**1. 固定纹素 schema 把反馈纹理变成游戏内存。** 复用[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)。本例前 10 列的第 0/1/2 行分别存每船位置与颜色相位、欧拉角、`PRESSED/RELEASE_TIME/DEST_POINT`；`(0,4)` 存当前状态、进入时间、前态和鼠标按下标记，`(0,6)` 存命中船 id、时间和世界格，棋盘纹素的分量复用为重叠/船 id/敌方命中时间/玩家命中时间。所有读写都用 `texelFetch`，但当前片元不能看到本帧另一槽的新值。

**2. 回合更新是有明确帧推进条件的反馈生命周期。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。首帧初始化为 POSITIONING；船全部合法落入棋盘后可 READY，Battle 按钮进入 AIMING，合法且未射过的格进入 FIRE。FIRE 与 ENEMY_FIRE 都等待 `iTime-stateTime>1`；命中时继续同方回合，未命中时换方。敌方格随机选择在目标已命中时最多重试 25 次。状态槽和棋盘槽并行写回，故射击、最近落点、命中计数和状态迁移存在设计上的一帧可见性边界。

**3. 两级船体查询把十个复杂模型缩到两个候选。** 复用[粗代理筛选后的局部高精度距离查询](../公共逻辑/粗代理筛选后的局部高精度距离查询.md)。每条视线先对 10 个经位置和旋转变换的船体 box 求交并保留最近两个正向入口；`boats()` 才按船型执行精细 SDF。代理只用于筛选和起始距离，命中法线仍对指定船调用六次 `certainBoat()` 中心差分。该策略假设最多两个包围盒会影响最近表面，第三个重叠候选不会进入精查。

**4. 船体 sphere tracing 有三种停止路径。** `march()` 从最近包围盒入口开始，循环条件是 `i<=32`，因此最多 33 次 `boats()` 查询；`abs(distance)<0.001` 返回命中，采样点跌到海面下或累计距离超过当前海面深度则退出，预算耗尽返回未命中。每次 `boats()` 最多细查两个候选；命中后法线再做 6 次指定船距离查询。海面则最多 32 步，以 `abs(d)<0.01` 命中，并用 `ITERS_NORM=15` 的波函数重建法线。

**5. 两个体积效果共享固定 32 采样的前向合成。** 宏 `INCLUDE_VOLMETRIC_MARCH` 先求战争雾盒或火箭圆柱的近远区间，步长是截断到最近实体深度后的区间长度除以 32。每步由 `densityFunc` 给局部密度，以 `weight=(1-totalDensity)*localDensity` 累积；总密度超过 0.95 或样本低于海面便提前结束。战争雾使用外部噪声纹理的三层 Perlin，火箭沿当前/敌方落点构造移动圆柱，因此二者共享积分骨架但空间约束和光源不同。

**6. 表现层只消费状态，不回写玩法。** `gameScene()` 先比较海面与船深度，再以 alpha 混合战争雾和火箭；`ui()` 独立读取回合、按钮和命中计数绘制文本与覆盖层。字体资源 `iChannel3` 的 alpha 是 SDF，`iChannel1` 为噪声。删除 UI 不改变任何落船或回合状态；删除体积层也不改变命中判定，只改变敌方棋盘遮蔽和射击动势。

### 难点效果怎样形成

完整游戏感来自三层协作：Buffer A 的固定纹素 schema 保存可持续玩法，鼠标射线把二维操作落到海面格，Image 再把同一状态解释成船体、波浪、战争雾、火箭、爆炸与 UI。空间上，船先用旋转 box 粗筛再做细 SDF；海面用独立波高 marcher；战争雾和尾迹只在解析区间内做固定采样，因此复杂画面没有被塞进同一种距离函数。

可验证地删除 `ui()` 叠加，摆船、射击、敌方回合和 3D 舰船仍会运行，但按钮、文字、船队计数和胜负提示消失；保留 UI 而让 `marchWarFog` 返回零，敌方棋盘与回合逻辑仍在，只失去遮蔽、准星体积光和被击开洞的雾层；若绕过包围盒筛选让 `boats()` 每步评估全部 10 船，视觉结果应基本不变，但每条主射线的精细船体查询由最多 2 个增至 10 个。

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

### 原教学材料（迁移保留）

#### 教学拆解建议

- 本地预览需要验证摆船、点击开战、射击、敌方回合和重新开始。
- 给 Buffer A 状态布局画一张表，便于 AI 和人类理解每行每列代表什么。
- 在前端查看器中给它加上 `interactive-game`、`buffer-state-machine`、`keyboard/mouse` 等筛选标签。

#### 学习拆解与改写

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

#### 学习拆解与前端展示补充

- 增加 Buffer A memory inspector。以表格显示船位置行、旋转行、交互行、棋盘区、按钮行、游戏状态行、最近射击行和命中计数行的 texel 值。
- 做 game-state machine viewer。显示 POSITIONING、READY、AIMING、FIRE、ENEMY_TURN、ENEMY_FIRE、END 的当前状态、进入时间、允许输入和迁移条件。
- 建 mouse-picking debugger。展示屏幕鼠标、相机 ray、海面命中点、棋盘 cell、摆船目标、射击合法性、重复点击过滤和状态 buffer 写入。
- 做 render-from-state split。把 Buffer 状态、船体 bounding box 候选、细 SDF 船体、海面、战争迷雾、火箭、爆炸、按钮和字体 UI 分层显示。
- 前端展示建议：提供 live texel-state table、state-machine timeline、mouse ray/cell overlay、ship placement validator、shot history grid、render layer switches、interactive test checklist 和“完整 Shadertoy 游戏状态机非单纯海面/船体 shader”提示。
