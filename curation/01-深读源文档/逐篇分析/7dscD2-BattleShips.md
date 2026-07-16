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
输入
    当前像素与屏幕尺寸：二维像素位置/尺寸，单位=像素
    时间、帧时间步长、帧号：时间单位=秒；阶段计时和动画使用时间，拖放插值使用时间步长
    鼠标：像素位置及按下/释放状态；先投射到世界空间海平面，再量化为棋盘半格中心
    Buffer A 上一帧：反馈状态采样器；Buffer A 自引用，线性/clamp/vflip=true
    Image iChannel0：Buffer A 当前帧
    Image iChannel1：重复 mipmap 噪声纹理，供 Perlin 战争雾、火箭与爆炸扰动；local_folder 未包含源 PNG
    Image iChannel3：重复 mipmap 字体 SDF 图集；local_folder 未包含源 PNG，iChannel2 未绑定也未读取
    编译配置：反射、船状态图标和爆炸已开启；交换回合按钮宏未开启
输出
    Buffer A 当前帧：RGBA 结构化游戏状态纹理
    Image 最终颜色：RGBA，显示空间，alpha=1
核心数据
    船记录：状态<Buffer A 第0..2行，上一帧读/当前帧写>；每船位置/颜色相位、旋转、按压/释放时间/目标格
    棋盘记录：状态<Buffer A 底部11x11地址区>；分量保存重叠编码、船ID、敌方命中时间、玩家命中时间
    回合状态：状态<地址(0,4)>；当前阶段、进入时间、前一阶段、上帧鼠标按下标记
    最近射击：状态<地址(0,6)>；命中船ID、时间、世界棋盘格
    观察射线：单位方向与起点<世界空间>
    船候选：最多2条记录；包围盒正向入口距离与船ID
    实体深度：非负距离<世界单位>；海面和船体用于遮挡体积积分

Pass/模块依赖
    Common：定义状态 Schema、相机、船型、SDF、按钮和文字函数
    Buffer A 当前帧：只读 Buffer A 上一帧及当前键鼠；同帧不同状态槽不可互见
    Image 当前帧：只读 Buffer A 当前帧、噪声纹理和字体图集，不回写玩法

顶层流程
    鼠标射线, 鼠标海面点, 鼠标棋盘格 = f把鼠标投射到世界海平面(鼠标, 回合状态_上一帧)
    [1] 槽类型 = f按整数纹素坐标解释战舰Schema(当前像素)
    Buffer A 当前值 = f读取同地址旧槽(Buffer A 上一帧, 当前像素)
    如果 槽类型是船位置旋转或交互 且阶段允许摆船:
        Buffer A 当前值 = f按最近船包围盒命中拖放并校验落点(槽类型, Buffer A 上一帧, 鼠标海面点, 鼠标棋盘格)
    如果 槽类型是棋盘格:
        Buffer A 当前值 = f按阶段更新占用编码与双方命中时间(Buffer A 上一帧, 当前棋盘格, 鼠标射线)
    如果 槽类型是回合状态:
        [2] Buffer A 当前值 = f推进定位瞄准开火与胜负状态(Buffer A 上一帧, 鼠标射线, 时间)
    如果 槽类型是最近射击:
        Buffer A 当前值 = f记录玩家落点或生成敌方落点(Buffer A 上一帧, 鼠标射线, 时间)
    如果 槽类型是命中计数或按钮:
        Buffer A 当前值 = f更新损伤计数或按钮动画(Buffer A 上一帧, 时间, 帧时间步长)
    当前回合状态 = f读取当前BufferA回合状态()
    相机射线, 鼠标射线 = f按回合状态建立世界空间射线(当前像素, 鼠标, 当前回合状态)
    [3] 主射线船候选 = f筛选十条船中最近两个包围盒入口(相机射线, Buffer A 当前帧)
    海面结果 = f最多三十二步追踪九层波高并重建十五层法线(相机射线)
    [4] 主射线船结果 = f从包围盒入口最多三十三次查询两个候选船SDF(相机射线, 海面结果.深度)
    如果 反射已开启 且海面命中:
        反射船候选 = f筛选十条船中最近两个包围盒入口(海面反射射线, Buffer A 当前帧)
        反射船结果 = f从包围盒入口最多三十三次查询两个候选船SDF(海面反射射线, 海面结果.深度)
    [5] 战争雾 = f在敌方棋盘盒区间前向积分三十二样本(相机射线, 最近实体深度)
    火箭尾迹 = f在当前轨迹圆柱区间前向积分三十二样本(相机射线, 最近实体深度)
    [6] 场景色 = f按深度合成天空海面主船反射船战争雾火箭与爆炸(全部结果)
    UI颜色 = f由当前状态绘制文字按钮准星船图标和胜负层(Buffer A 当前帧, 字体图集)
    输出 mix(pow(场景色, 1/2.2), UI颜色.rgb, UI颜色.a), alpha=1

函数 f推进定位瞄准开火与胜负状态(
    上一帧状态表: 状态采样器,
    鼠标射线: 射线<世界空间>,
    时间: 标量<秒>
) -> 回合状态<当前帧>
    首帧返回 POSITIONING
    POSITIONING/READY：按全部船是否在场内切换；Battle 按钮从 READY 进入 AIMING
    AIMING：合法且未射过的格进入 FIRE
    FIRE：进入时间超过1秒后，命中则回 AIMING，未命中则进 ENEMY_TURN；敌船全毁则 END
    ENEMY_TURN：等待超过1秒后进入 ENEMY_FIRE
    ENEMY_FIRE：每次超过1秒，命中则保持 ENEMY_FIRE，未命中则回 AIMING；玩家船全毁则 END
    END：Play Again 按钮写 START，下一帧各槽据 START 重置
    记录前一阶段与当前鼠标按下状态；返回当前回合状态

函数 f记录玩家落点或生成敌方落点(
    上一帧状态表: 状态采样器,
    鼠标射线: 射线<世界空间>,
    时间: 标量<秒>
) -> 最近射击状态<当前帧>
    如果 AIMING 且射击合法: 返回命中船ID、时间与玩家落点
    如果 ENEMY_FIRE:
        候选格 = floor(hash((2.17, 阶段进入时间))*5)
        当候选已命中过 且计数器后增值小于25:
            候选格 = floor(hash((0.17, 阶段进入时间))*5)
        注意：循环内哈希输入不随计数变化，最多25次重复同一候选，耗尽后仍可能返回已命中过的格
        返回候选格中的船ID、阶段进入时间与候选格
    否则返回上一帧最近射击

函数 f在体积区间前向积分三十二样本(
    射线: 射线<世界空间>,
    最近实体深度: 距离<世界单位>,
    区间函数、密度函数、光照函数
) -> 线性RGBA
    求射线与盒或圆柱的近远距离；无交集则返回透明黑
    步长 = (min(区间远端, 最近实体深度)-区间近端)/32
    对样本序号0..31:
        采样局部密度和光照；按(1-累计密度)*局部密度前向合成
        如果 累计密度>0.95 或样本低于海面: 停止积分
    返回累计颜色与密度
```

### 逻辑梳理

一句话心智模型：反馈纹理先按固定地址推进摆船与回合状态，Image 再用两级船体查询、波浪海面和有限体积积分把同一状态渲染成可玩的三维战舰棋盘。

1. **把反馈纹理解释成游戏内存。** 船位/旋转/拖拽、回合、按钮、最近射击、命中计数和棋盘格分别占固定地址；Buffer A 当前帧每个片元只写自己的槽。所有更新消费上一帧快照，所以射击、棋盘命中和状态迁移之间存在一帧可见性边界。
2. **把鼠标转换成摆船与射击坐标。** 当前鼠标先建立世界射线，与 y=0 海平面相交并量化为半格中心；摆船阶段用最近包围盒选择船、检查边界和相交，非法释放回到原位。输出的船记录与棋盘格供状态机和当前帧 Image 使用。
3. **按时间推进回合状态机。** 船全部合法后从 POSITIONING 进入 READY，按钮开始 AIMING，合法未射格进入 FIRE；开火与敌方阶段等待超过 1 秒，命中保留回合，未命中换方，全部受击进入 END。Play Again 先写 START，下一帧各槽再初始化。
4. **保留敌方选格的真实缺陷。** 敌方开火先哈希一个候选，若已命中则最多循环 25 次，但循环内使用固定哈希输入，实际反复得到同一第二候选；预算耗尽后仍会返回它。最近射击可能因此重复已命中格，这不是可靠的“随机重试25个不同格”。
5. **先用包围盒缩小精细船体查询。** Image 消费当前 Buffer A，对 10 条船求解析包围盒入口，只输出最近两个候选；sphere tracing 从最近入口开始，最多 33 次查询两个候选的复杂 SDF，并以 `abs(d)<0.001`、跌到海下或超过海面深度停止。海面另以最多 32 步和 `abs(d)<0.01` 求交。
6. **把实体深度交给体积层。** 天空、海面、主射线船和可选海面反射先产生最近实体深度；战争雾盒与火箭圆柱只积分到该深度，每层固定最多 32 个样本，并在累计密度超过 0.95 或样本低于海面时停止。噪声纹理只影响这些表现层，不参与命中判定。
7. **合成三维场景与状态 UI。** 深度结果先决定海面、船和反射的可见关系，再前向叠加战争雾、火箭和爆炸；当前状态表与字体 SDF 生成坐标、按钮、准星、舰队图标和胜负层。UI 与体积层都只消费玩法状态，删除它们不会改变回合结果。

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
