# 技术簇：Shader 内应用、小游戏、GUI 与文字系统

[返回技术簇目录](说明.md)

对应章节：[Shader 内应用、小游戏、GUI 与文字系统](../05-状态系统/05-Shader应用游戏与文字系统.md)

这一簇研究的是 Shader 如何从“每像素求颜色”扩展成一个有输入、内存、规则、工具和显示层的实时应用。判断案例位置时不能只看画面像不像游戏或 UI，而要沿数据流回答：输入以什么协议到达，状态保存在哪些纹素，哪一个 Pass 更新规则，最终 Image 是只读显示还是也参与业务。

## 59 个案例的家族关系

| 家族 | 锚点案例 | 变体、高阶与边界案例 | 共同学习问题 |
|---|---|---|---|
| 输入契约与调试读数 | [Input - Keyboard](../../../01-深读源文档/逐篇分析/lsXGzf-Input_-_Keyboard.md)、[Input - Mouse](../../../01-深读源文档/逐篇分析/Mss3zH-Input_-_Mouse.md) | `Input - Time`、`iResolution, iMouse, iDate, etc`、`Numbers` | uniform 与特殊输入纹理的分量分别表示什么，怎样先验证再接入业务？ |
| 字形寻址与语义文本 | [Easy Text in Shaders](../../../01-深读源文档/逐篇分析/dsGXDt-Easy_Text_in_Shaders.md)、[Sprite Sheet Text Rendering](../../../01-深读源文档/逐篇分析/XtfyRS-_Sprite_Sheet_Text_Rendering.md) | `96-bit 8x12 Font`、`Shadertext proportional spacing`、`Pangram`、`A quine`、`SDF Texture Font`、`font morph`、`glyphspinner`、`Ascii Art` | 字符数据在哪里，像素怎样找到字符格、字形局部坐标和覆盖率？ |
| 伪文字与媒介风格 | [Matrix Rain Shader](../../../01-深读源文档/逐篇分析/lsXSDn-Matrix_Rain_Shader.md) | `Digital Rain`、`Decodering`、`runes`、`vt220 coding at night edition`、`The Typist`、`TextCandy` | 字符是否承载语义，还是只承担信息密度、节奏和空间材质？ |
| 2D 绘图库与视觉 HUD | [2D Vector Graphics Library](../../../01-深读源文档/逐篇分析/lslXW8-2D_Vector_Graphics_Library.md) | `UI Test 4`、`UI Test 5`、`Futuristic 3D circle`、`UI noise halo`、`Oblivion radar`、`Relentless`、`synthetic aperture`、`quadtree 3` | 图元怎样共享坐标、路径、覆盖率和颜色源；无状态 HUD 与 GUI 有何区别？ |
| 持久控件与交互工具 | [Basic Color Picker](../../../01-深读源文档/逐篇分析/4cjBDc-Basic_Color_Picker.md) | `Super Shader GUI 98`、`GRIS Pause Menu`、`Wythoff explorer`、`Aurora Explorer [re] (4dtSzX)`、`Clickable Starfield`、`Interactive thinks`、`Fractal Explorer DOF` | hit test、active/drag、状态更新和绘制怎样分层？ |
| 字符显存与数据应用 | [Commodore 64](../../../01-深读源文档/逐篇分析/Xs3XW4-Commodore_64.md)、[Hangman+Alphabet Recognizer CNN](../../../01-深读源文档/逐篇分析/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) | `Handwritten Digit Recognizer CNN` | Buffer 怎样同时充当显存、程序状态、画布、张量和跨帧调度器？ |
| 规则小游戏 | [BattleShips](../../../01-深读源文档/逐篇分析/7dscD2-BattleShips.md)、[Pacman Game](../../../01-深读源文档/逐篇分析/Ms3XWN-Pacman_Game.md) | `Candy Crush`、`[SH17B] Pixel Shader Dungeon (Xs2fWD)`、`GLSL Auto Tetris`、`Bricks Game`、`Crossy Penguin [MIGJRV] (4dKXDG)` | 棋盘、实体槽、动作表、回合和碰撞怎样编码到反馈纹理？ |
| 完整游戏运行时 | [[SH16C] Doom](../../../01-深读源文档/逐篇分析/lldGDr-_SH16C_Doom.md)、[[SH16C] Voxel Game](../../../01-深读源文档/逐篇分析/MtcGDH-_SH16C_Voxel_Game.md) | `Sunset Drive Unlimited`、`Shader Rally`、`[SH16C] Contra (XltGDr)`、`Voxel game Evolution`、`Marble Marcher: SE (3lKyDR)` | 玩家、世界、物理、空间查询、材质、后期与 UI 怎样形成多 Pass 闭环？ |
| 程序资产与动作应用 | [[SH18] Humanimation](../../../01-深读源文档/逐篇分析/ltdcW7-_SH18_Humanimation_.md) | `Procedural Swords`、`Rubik's Ball` | 动作表、生成阶段和共享时间轴怎样驱动资产或演出，而不必成为完整游戏？ |

这张表中的“边界案例”仍属于本章，但学习重点不同。例如 `UI Test 4` 有独立 Sound pass，却没有反馈状态，因此它是视听 HUD，不是 GUI runtime；`Ascii Art` 有字符输出，却由视频亮度选择位图字符，不是字符串排版；`Rubik's Ball` 有动作和声音，却没有玩家状态或碰撞事件反馈。

## 1. 从输入纹理到业务事件

### 键盘三行不是三个等价开关

`Input - Keyboard` 是最小锚点。它按键码 37 到 40 读取 256×3 keyboard texture：第 0 行持续表示 held，第 1 行是宿主生成的 keypress 脉冲，第 2 行是 toggle。四个方向键各读三次，共 12 次 `texelFetch`，分别驱动圆盘、外环和内环。

`GRIS Pause Menu` 只读第 1 行，使一次按键改变菜单目标位置，再由单纹素反馈做平滑追随。`Pacman Game` 把方向输入保存为“下一方向缓存”，直到角色走到格点且目标格可走才提交。完整游戏常只信任第 0 行，再把上一帧 held 保存到状态纹素中自行计算边沿。

这些案例共享[键盘纹理三行状态与边沿事件](../../../01-深读源文档/公共逻辑/键盘纹理三行状态与边沿事件.md)。先确定输入是连续量还是事件，再进入业务状态机；否则长按可能每帧重复开始游戏，脉冲又可能无法持续驱动车辆。

### 鼠标四分量要区分当前位置与按下起点

`Input - Mouse` 直接显示 `iMouse.xy`、按下起点和拖拽线。`Basic Color Picker` 使用按下状态锁定 hue 条或 SV 方块，指针移出控件后仍按 active id 更新，松开才释放。`BattleShips` 则把屏幕鼠标变成世界射线，与海平面求交后量化到棋盘半格中心。

鼠标数据本身没有控件语义。hover、press、capture、drag 和 release 必须由 Shader 的状态表定义；同一套 `iMouse` 在取色器、窗口拖拽和三维落点中进入完全不同的坐标空间。

### 时间输入与调试显示

`Input - Time` 用 `iDate.w` 生成时、分、秒指针，三根指针各画阴影和前景，共 6 次线段距离。`Numbers` 无纹理地打印时间、坐标和曲线值，固定调用 8 次数值打印，鼠标有效时为 10 次。`iResolution, iMouse, iDate, etc` 同时展示视频、音乐、键盘和字体输入，但它的 Buffer A/Cube A 不进入最终 Image，是“通道声明存在”不等于“数据流参与”的边界样本。

## 2. 状态纹理是应用内存，不只是历史图像

### 单纹素控件

`Basic Color Picker` 的 Buffer A 只使用 `(0,0)`：RGB 保存 HSV，A 保存活动控件 0/1/2。首帧初始化后，每帧从上一帧读回、更新一次，Image 在当前帧读取结果。`Interactive thinks` 用原点纹素保存四个滑杆；`GRIS Pause Menu` 只保存当前位置和目标位置。

单纹素结构最适合参数控件，但仍需定义 schema、首帧 reset 和跨槽时序。它不是“免费全局变量”：同一 Buffer 中各片元并行执行，一个状态槽在本帧看不到另一个槽刚写入的新值。

### 固定地址表、密集棋盘与动作表

`BattleShips` 前十列的多行分别存船位、旋转和拖拽，其他固定槽存回合、按钮、最近射击和命中计数，底部区域再存两块棋盘。`Pacman Game` 用 32×32 区域同时保存迷宫、角色位置、格内进度、方向缓存、四个幽灵、生命和能量模式。

`Candy Crush` 使用 80 格糖果表与 80 格动画表；每个糖果更新最坏读取 32 个候选，合成 Pass 又逐像素归约 80 格。`GLSL Auto Tetris` 每个棋盘只用三个像素保存 220 位地图，并用 35/5 帧 TTL 传递跨帧动作。`Bricks Game` 使用 14×14 状态表保存 132 块有效砖，每帧最多做三次 sweep，每次只检查最多九块邻近砖。

这些布局都建立在[固定纹素结构化反馈状态表](../../../01-深读源文档/公共逻辑/固定纹素结构化反馈状态表.md)和[反馈状态生命周期](../../../01-深读源文档/公共逻辑/反馈状态生命周期.md)上，但数据结构不同：稀疏槽适合少量实体，密集网格适合棋盘，位打包适合固定小地图，短生命周期表适合动画过渡。

### 字符显存与解释器状态

`Commodore 64` 的 Buffer A 把 40×20 区域当字符显存，每格保存字符码、前景色、背景色和 extra；屏幕外区域存光标、解释器状态和程序行。每帧最多扫描 64 个键，`LIST/RUN` 最多找 50 行，`PRINT` 最多扫描 33 个字符。Image 只把字符显存映射到 8×8 字模与 C64 调色板。

它不是 C64 硬件模拟器，也不只是 CRT 风格。关键是“输入与解析修改显存，显示 Pass 只读显存”的分层。删除反馈后，字符、程序、光标和解释器状态全部无法持续。

## 3. 文字系统的四种表示

### 压缩位图与无纹理调试字

`96-bit 8x12 Font` 把一个字形分为四段 24-bit 浮点常量，每次字符查询固定做四次取位；全局 `print_pos` 的副作用负责推进光标。`Numbers` 用程序位图和数位拆分直接显示数值。`A quine` 的 151 个 `uint` 同时保存字形和自身源码数据，删除正文查询函数就会破坏自复制闭环。

这种路线没有字体资源，适合调试 HUD 和像素风；代价是字符集与分辨率固定，字形数据占用源码空间，立即模式调用顺序成为排版协议。

### Atlas 与打包文本

`Easy Text in Shaders` 用宏 token 生成编译期短文本，每个非空格 token 调用一次 16×16 atlas。`Sprite Sheet Text Rendering` 把四个 ASCII 字节压入一个 `uint`，当前像素先定位 13×48 段落中的字符格，再只采一次 SDF 图集；源码对大于等于 32 位的移位存在移植风险。

`font morph` 每次读取当前与下一字符的 SDF，再混合距离场；它产生的是等值线重组，不是轮廓点对应。`Digital Rain`、`Decodering` 和 `The Typist` 也使用 atlas，但字符编号来自噪声、列地址或散景循环，不承载普通字符串。

### 解析比例字形与线段字

`Shadertext proportional spacing` 用线段、圆弧和盒距离组合字母，并按每字宽度推进笔位置；宏展开六行文本，没有运行时字符串。`Pangram` 展开 120 次线段调用并按时间截断显示。解析字形可连续缩放和变化字重，但每个像素可能执行大量笔画距离，因此局部候选裁剪比 atlas 路线更重要。

上述三条路线共享[着色器端字形寻址、覆盖与排版](../../../01-深读源文档/公共逻辑/着色器端字形寻址覆盖与排版.md)：先得到字符编号与局部坐标，再插入 atlas、位段或解析字形查询，最后按像素宽度生成覆盖率。它不把几种字形内部实现强行统一。

### 字体进入三维几何

`SDF Texture Font` 把 atlas 的 alpha distance 与厚度盒相交，最多 march 160 次；命中后通常再做六次距离查询求法线，并用 G/B 梯度修正字体边缘。`glyphspinner` 每次场查询采样 27 个字形平面，主追踪最多 80 步，理论最坏约 2187 次字体读取。

这两例的字体不再只是 UI 覆盖层，而是进入三维距离查询。成本应按“每次 map 的 atlas 读取 × march 次数 + 法线/阴影附加查询”计算，不能只说一张字体纹理很便宜。

## 4. HUD、绘图库与 GUI 的分类边界

### 无状态视觉 HUD

`UI Test 4` 每帧由时间重建中心刻度、图表、波形和数字；Sound pass 独立生成声音，不驱动画面。`Oblivion radar` 用圆环、有限线段和极角尾迹解析构成扫描盘；目标轨迹来自三组正弦演示数据。`UI noise halo` 只有一次 simplex 噪声扰动环半径，没有输入或反馈。

这些案例没有持久控件状态。它们适合学习[二维 SDF 组合与覆盖率](../../../01-深读源文档/公共逻辑/二维SDF组合与覆盖率.md)、坐标变换和图层装配，但不应被称为 GUI runtime。

### 绘图库上下文

`2D Vector Graphics Library` 用 Common 提供 Context、路径、fill/stroke、仿射变换、颜色源和查询。绘制位置与鼠标查询位置作为两个距离槽并行维护；五边形固定由五条二次 Bezier 构成，字母演示固定 26 次图集读取。`preserve` 允许同一路径连续做填充、实线和模糊描边。

绘图库解决的是“多个图元共享接口”，不是“控件保存状态”。几何路径、颜色源和合成协议先统一，hit query 只是可选输出。

### 持久 GUI

`Super Shader GUI 98` 的 Buffer A 在前两行保存窗口、控件和鼠标状态，负 alpha 还编码窗口坐标、ID 与阴影。Image 读取三张业务纹理并解释 GUI 输出。`Basic Color Picker` 是它的最小前置：一个纹素、两个可捕获控件、三个公开接口。

`Wythoff explorer`、`Aurora Explorer`、`Clickable Starfield` 和 `Fractal Explorer DOF` 都属于交互工具，但业务不同：前者保存几何/相机参数，Aurora 固定做 128 层体积积分，Clickable Starfield 用九个槽维护导航状态，Fractal Explorer 最后对场景 Buffer 固定做 42 次景深采样。判断它们时要分开“控件状态”和“被控算法”。

## 5. 从规则小游戏到完整运行时

### 小游戏：规则优先于画面

`BattleShips` 是回合制状态表锚点。船体渲染先对十个包围盒求交并保留最近两个候选，再对候选做最多 33 次精细 SDF 查询；战争雾和火箭各用最多 32 个体积样本。删除 UI 或体积表现不会改变落船、命中和换回合。

`Pacman Game` 的规则层与 CRT 显示层分离：Buffer A 更新迷宫和四个幽灵，Buffer B 绘制清晰游戏，Image 固定做 11 次 Buffer B 重建并额外加辉光。`Pixel Shader Dungeon` 用 8×8 状态区、32×32 地图、三个敌人和四条日志固定槽；`Crossy Penguin` 用五个状态纹素和 lane 行为重建道路。

这类报告先读 reset、输入门控、一次 tick 更新哪些槽，再读渲染。最终截图无法证明碰撞、回合或重开逻辑正确。

### Doom 与体素世界：世界表示决定渲染算法

`Doom` 的 A/B 保存世界与拓扑，C 自反馈推进实体，D 读取当前 A/B/C 做 sector portal trace，并固定扫描 128 个实体；portal 循环没有显式次数上限。它的核心是 sector/sidedef/实体槽，不是普通 SDF 场景。

`[SH16C] Voxel Game` 的 Buffer A 存玩家状态，B 将分块体素与光照写入反馈世界，C 生成方块 atlas，D 用最多 384 步 DDA 渲染，Image 叠热栏。`Voxel game Evolution` 进一步加入近场 B、地表高度 C、单元内 15 步窄相、48 步草追踪和最坏两次外层 DDA；默认射线限制为 500，硬上限 1000。

体素案例应复用[规则网格 DDA 与体素边界遍历](../../../01-深读源文档/公共逻辑/规则网格DDA与体素边界遍历.md)，而不是套 SDF sphere tracing。世界存储、局部更新、空间遍历和命中面材质是四个独立层。

### 车辆与动作游戏：物理状态、场景查询与后期

`Sunset Drive Unlimited` 用六个状态纹素保存局面，以格号和种子重建无限道路；主场最多 128 步、简化反射 32 步，后续还有 11 tap 方向模糊、24 次色差读取和 FXAA。源码计算了桶形坐标却没有传给色差函数，是可验证死路径。

`Shader Rally` 把车辆固定步长模拟写入 A，40×40 赛道写入 B，C 做 64 步主追踪、两段反射与 32 次时域采样。`Contra` 使用 19 类固定地址状态、有限弹丸池和三层 sprite。`Marble Marcher: SE` 每帧做 4 到 32 个物理子步，主 trace 256 步，阴影 40 步、AO 7 步，C 的历史再做 4×4 邻域 TAA。

这些作品的 musicstream 通道常只负责背景播放，甚至完全未被 GLSL 采样。声明了音乐输入不能推断玩法或视觉由音频驱动。

## 6. Shader 作为数据应用和程序资产工具

### CNN 是跨 Pass 计算图

`Hangman+Alphabet Recognizer CNN` 的 A 保存游戏与 28×28 画布，B/C/D 交错计算卷积、池化和全连接，Image 显示预测与 feature map。每类全连接累加 160 项，softmax 扫描 26 类；输入需要稳定数帧才能走完整个反馈计算图。

`Handwritten Digit Recognizer CNN` 的第一层每输出固定读取 25 项，第二层 200 项，全连接 80 项，softmax 扫描十类。删除 feature map 可视化不会改变 logits。两例共享[纹理化多 Pass 小型神经网络推理](../../../01-深读源文档/公共逻辑/纹理化多Pass小型神经网络推理.md)，学习重点是张量地址、层间 Pass 和跨帧调度，而不是“AI 风格画面”。

### 动作与资产生成

`Humanimation` 的 Buffer A 重建 200 帧、20 个 pin 姿态，B 做最多 60 步人体 SDF 渲染，Image 只读 B；舞台与人体可独立删层。`Procedural Swords` 的剑刃每帧无状态生成，手柄 Buffer B 在一代中执行八次 CA 和十帧轮廓清理，阶段 20 到 118 保持，119 清零。`Rubik's Ball` 共享六段动作时间表给 Image 与 Sound，但二者没有通道回传。

它们有完整数据管线，却不一定有“玩家、规则、胜负”。应归为动作播放器、程序资产生成器或演出系统，而不是为了题材相似塞进小游戏。

## 7. 性能与故障边界

1. **按完整调用链计成本。** `glyphspinner` 的 27 次字形读取发生在每次 `map` 内；视频/字体/CNN 采样必须乘追踪步数、卷积通道或后期 tap。
2. **状态延迟是协议的一部分。** 同一反馈 Pass 的不同纹素只能读上一帧，当前槽写入不会即时被另一槽看见；跨 Pass 当前帧读取则可能立即消费前序结果。
3. **声明输入不证明使用。** Voxel Game、Sunset Drive、Contra、Pixel Dungeon、Crossy Penguin 和 Bricks Game 都存在未参与核心路径的 musicstream；`iResolution...` 的额外 Buffer/Cube 也没有接到 Image。
4. **固定预算不等于成功命中。** SDF、DDA、portal、体积与 CNN 都要分别记录终止条件。`Doom` 的 portal 循环缺显式上限，`SDF Texture Font` 预算耗尽后缺最终命中复核。
5. **无状态视觉与应用状态要分开。** HUD、数字雨和伪终端可以每帧解析重建；GUI、字符 VM 和游戏必须有反馈内存。画面相似不代表运行条件相同。
6. **输入宿主决定可复现性。** 键盘第 1/2 行、鼠标符号、musicstream、视频和足够 warm-up 帧都属于运行契约，静态截图不能替代状态检查。

## 推荐学习顺序

1. `Input - Mouse`、`Input - Keyboard`、`Input - Time`：先掌握输入分量和事件语义。
2. `Numbers`、`96-bit 8x12 Font`、`Easy Text in Shaders`：建立调试读数和字形寻址能力。
3. `Basic Color Picker`、`GRIS Pause Menu`：用一个纹素完成 capture、状态更新和显示。
4. `2D Vector Graphics Library`、`Super Shader GUI 98`：比较绘图库上下文与持久 GUI runtime。
5. `Commodore 64`：理解字符显存、metadata 与解释器状态。
6. `Pacman Game`、`BattleShips`、`Candy Crush`：学习网格规则、实体槽和回合状态。
7. `Hangman CNN`、`Procedural Swords`：进入多 Pass 计算图与阶段式生成。
8. `Doom`、`Voxel Game`、`Marble Marcher: SE`：最后拆世界表示、物理、空间查询、渲染和后期组成的完整运行时。

## 与相邻技术簇的关系

- [多 Pass、反馈 Buffer 与时间累积](多Pass反馈.md)：所有持久状态、跨帧计算和历史后期的基础。
- [体素、DDA、网格遍历与离散空间](体素与网格遍历.md)：体素游戏、棋盘、地图和离散碰撞的数据结构前置。
- [纹理、Cubemap、视频与外部媒体](纹理与媒体采样.md)：字体 atlas、视频输入、Cubemap 环境和 media manifest 的资源协议。
- [Shader 引擎与运行时](Shader引擎运行时.md)：Doom、Voxel Game、Marble Marcher 等完整作品的系统级拆分。
- [复古显示、CRT 与媒体管线](复古媒体管线.md)：C64、VT220、Pacman CRT、数字雨的显示风格层。
