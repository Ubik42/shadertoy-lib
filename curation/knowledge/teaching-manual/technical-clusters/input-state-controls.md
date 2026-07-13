# 技术簇：输入通道、事件边沿与状态调试

[返回技术簇目录](README.md)

对应章节：[音频、鼠标、键盘与交互控制](../05-systems/03-audio-interaction.md)、[Shader 内应用、小游戏、GUI 与文字系统](../05-systems/05-shader-app-game-ui.md)

这一簇解决的不是“怎么画一个带交互的效果”，而是先把 Shadertoy 的输入协议读清楚：`iMouse` 四个分量、keyboard texture 三行状态、音频/媒体 channel、buffer feedback 和固定 texel 状态。零基础读者如果直接跳到 Battleship、Doom、GUI 或 Tetris，会被游戏规则和大段 SDF 淹没；正确路线是先把输入值可视化，再让输入进入状态机，最后才读完整应用。

## 学习顺序

1. 先读 `Input - Mouse`，理解 `iMouse.xy`、`abs(iMouse.zw)`、`sign(z)`、`sign(w)`。
2. 再读 `Input - Keyboard`，理解 key code、row 0 held、row 1 pressed pulse、row 2 toggle。
3. 再读 `Input - Sound` 或 `Input - Time`，把 channel 输入和 uniform 输入都当作“数据契约”。
4. 再读 `GLSL Auto Tetris`，看 keyboard/mouse 如何进入 Buffer B，再被 Buffer A 的状态更新消费。
5. 最后读 `Super Shader GUI 98`、`BattleShips`、`Commodore 64`、`Voxel Game`，比较 GUI、棋盘、终端和游戏引擎里的状态存储方式。

## 簇 1：鼠标四分量语义

| 字段 | 内容 |
|---|---|
| 学习问题 | `iMouse` 四个分量分别代表什么，为什么默认静态截图经常像黑屏。 |
| 最小案例 | [`Input - Mouse`](../../../deep-generated/shaders/Mss3zH-Input_-_Mouse.md) |
| 标准案例 | `Basic Color Picker` |
| 变体案例 | `Super Shader GUI 98`、`BattleShips` 的鼠标 picking |
| 边界案例 | 只用鼠标旋转相机的视觉 shader：它有交互，但不一定有输入调试或状态系统。 |

核心读法：

1. `iMouse.xy` 是按住期间的位置。
2. `abs(iMouse.zw)` 是最后点击位置。
3. `sign(iMouse.z)` 表示按钮是否按下。
4. `sign(iMouse.w)` 表示点击状态。
5. `fragCoord` 和 `iMouse` 必须归一到同一坐标系后再比较。

常见误解：

- `iMouse.zw` 不能直接当点击坐标，位置要取绝对值，符号位另有状态语义。
- 默认画面弱不代表失败；没有点击或拖动时，交互教程本来就只显示很少信息。
- 鼠标值直接接到相机、流体或参数前，应先画红点、蓝点、拖拽线和状态灯。

练习路线：

1. 画出当前位置红点、最后点击蓝点、拖拽黄线和点击白圆。
2. 显示四分量数值和按下/点击状态。
3. 做拖拽矩形、线段距离和选择框。
4. 把拖拽值接到一个圆的半径或颜色，同时保留输入调试层。
5. 再把鼠标 ray 投到世界平面，映射到棋盘 cell 或 UI 控件 rect。

前端展示建议：

- `iMouse` 四分量实时表。
- 点击、按住、拖动、释放事件时间线。
- 坐标归一化、宽高比、Y 轴方向和未点击初始值对照。
- 静态预览旁标注“需要交互才完整”。

## 簇 2：键盘纹理与事件边沿

| 字段 | 内容 |
|---|---|
| 学习问题 | Shadertoy keyboard channel 如何把键盘事件变成 256x3 状态纹理。 |
| 最小案例 | [`Input - Keyboard`](../../../deep-generated/shaders/lsXGzf-Input_-_Keyboard.md) |
| 标准案例 | [`GLSL Auto Tetris`](../../../deep-generated/shaders/3dlSzs-GLSL_Auto_Tetris.md) |
| 变体案例 | `Commodore 64`、`Fractal Explorer DOF`、`Voxel Game` |
| 边界案例 | 只检查一个 held bool 的 shader：适合入门，但不能代表完整 keyboard texture 语义。 |

核心读法：

1. key code 是 x 坐标，例如方向键 37/38/39/40。
2. row 0 是当前按住状态，适合持续移动。
3. row 1 是本帧按下脉冲，适合触发一次动作。
4. row 2 是 toggle 状态，适合开关 debug view。
5. 读取用 `texelFetch(iChannel0, ivec2(KEY, row), 0)`，不要用插值采样。

常见误解：

- 长按、按下边沿和 toggle 不是同一个 bool。
- keyboard channel 不是普通图片贴图，线性过滤会污染相邻 key code 或状态行。
- 静态截图无法验证 keyboard，必须人工按键或输入回放。

练习路线：

1. 做方向键状态面板：填充圆表示 held，外环表示 pressed，内环表示 toggle。
2. 增加 WASD、Space、Enter、Shift 常用 key code。
3. 长按、点按、快速连击、toggle 两次各录一条时间曲线。
4. 在 Tetris 里把 left/right/down/rotate 分别标成 held、pressed 或 repeat。
5. 用按键切换 debug view，而不是用鼠标菜单隐藏所有调试状态。

前端展示建议：

- 256x3 keyboard texture inspector。
- 常用 key code dashboard。
- row 0/1/2 时间曲线和上一帧值。
- 正确 `texelFetch` 与错误 `texture` 采样并排对照。

## 簇 3：输入进入 feedback buffer 状态

| 字段 | 内容 |
|---|---|
| 学习问题 | 输入怎样从当前帧事件变成跨帧状态，而不是只改变一帧颜色。 |
| 最小案例 | `Basic Color Picker` |
| 标准案例 | [`GLSL Auto Tetris`](../../../deep-generated/shaders/3dlSzs-GLSL_Auto_Tetris.md) |
| 变体案例 | [`Super Shader GUI 98`](../../../deep-generated/shaders/Xs2cR1-Super_Shader_GUI_98.md)、[`BattleShips`](../../../deep-generated/shaders/7dscD2-BattleShips.md) |
| 边界案例 | 只把 `iMouse.xy` 接到 shader 参数的案例：有交互，但没有持久状态。 |

核心读法：

1. 先找输入 pass：keyboard、mouse、music、webcam 或上一帧 buffer。
2. 再找状态 pass：哪个 buffer 写入持久数据，哪些 texel 是状态。
3. 再找更新规则：初始化、reset、边沿触发、持续按住、拖拽捕获。
4. 最后看 Image pass 如何只读状态并渲染结果。

常见误解：

- feedback buffer 不只是拖尾图像，也可以是状态数据库。
- 状态 texel 必须有清晰布局，否则复杂 shader 很快不可维护。
- 显示 pass 不应该同时悄悄修改游戏规则或 UI 状态。

练习路线：

1. 用一个 texel 保存 checkbox bool。
2. 用一个 texel 保存 HSV 和 active control。
3. 用两行 texel 保存棋盘位置、当前方块和输入动作。
4. 把输入边沿、持续按住、非法动作原因都写进调试区。
5. 给状态 buffer 做可视化表格，而不是只看最终画面。

前端展示建议：

- Pass 数据流图中高亮 input -> state buffer -> image。
- State texel inspector：地址、当前值、上一帧值、解释标签。
- reset/初始化帧提示。
- 输入事件到状态写入的逐帧回放。

## 簇 4：UI 控件与 active capture

| 字段 | 内容 |
|---|---|
| 学习问题 | shader 内 UI 如何处理 hover、pressed、drag、active control 和窗口层级。 |
| 最小案例 | `Basic Color Picker` |
| 标准案例 | [`Super Shader GUI 98`](../../../deep-generated/shaders/Xs2cR1-Super_Shader_GUI_98.md) |
| 变体案例 | `Wythoff explorer`、`UI Test 4`、`UI Test 5` |
| 边界案例 | 只有 HUD 装饰、没有 hit test 和持久状态的 shader，应归入 2D 绘制或后处理 UI 风格。 |

核心读法：

1. UI 控件要拆成 hit test、state update、draw output 三块。
2. active capture 解决拖拽期间鼠标移出控件后的归属问题。
3. 窗口系统还要处理 z-order、标题栏拖动、关闭、最小化和 resize。
4. `Super Shader GUI 98` 的负 alpha 是语义通道，用于窗口 ID、canvas 坐标和 shadow，不只是透明度。

常见误解：

- 控件外观不是难点，难点是跨帧保存 hover、active、drag 和 z-order。
- Immediate Mode GUI 在 shader 中仍需要一套事件消费协议。
- UI buffer 既可能保存状态，也可能保存绘制结果和额外语义。

练习路线：

1. 写一个 checkbox，状态保存在固定 texel。
2. 写一个 slider，拖拽时占用 active control。
3. 写一个颜色选择器，保存 HSV 和当前拖拽区域。
4. 写一个可拖拽窗口，保存 rect、drag offset 和 z-order。
5. 把 UI state atlas 输出为调试视图。

前端展示建议：

- 控件生命周期三栏：hit test、state update、draw output。
- active control、hover control、drag offset 和 z-order 实时显示。
- alpha protocol inspector。
- UI state atlas 和窗口合成层开关。

## 簇 5：完整应用的输入测试与学习边界

| 字段 | 内容 |
|---|---|
| 学习问题 | 完整 shader app 如何验证输入、状态和渲染真的协同工作。 |
| 最小案例 | `GLSL Auto Tetris` |
| 标准案例 | [`BattleShips`](../../../deep-generated/shaders/7dscD2-BattleShips.md) |
| 变体案例 | `Commodore 64`、`Hangman+Alphabet Recognizer CNN`、`Voxel Game`、`Doom` |
| 边界案例 | 启动慢或默认黑屏的应用 shader：可能需要 boot、settle、输入脚本或资源初始化，不应按单帧截图判断失败。 |

核心读法：

1. 先列输入：鼠标、键盘、时间、音频、上一帧状态、外部资源。
2. 再列状态表：棋盘、实体、窗口、字符显存、玩家、游戏状态、最近事件。
3. 再列规则：允许输入、状态迁移、非法动作过滤、reset。
4. 再看渲染：SDF 模型、字体、HUD、粒子、海面、后处理只是状态解释后的表现。
5. 最后做行为测试：拖拽、长按、重复点击、窗口 resize、重置、初始化等待。

常见误解：

- 画面像游戏不等于有游戏状态；有规则状态机才是 shader app。
- 静态缩略图很弱不代表学习价值低。
- 大型应用不适合整段照抄，应该拆成输入、状态、规则、渲染、HUD 五层练习。

练习路线：

1. 为 Tetris 做 input/action monitor：方向键、旋转、下落、非法动作。
2. 为 Battleship 做 mouse ray/cell overlay 和 state-machine timeline。
3. 为 Commodore 64 做 keyboard event recorder 和字符显存视图。
4. 为 GUI 做控件事件回放。
5. 为每个完整应用写一份交互测试清单。

前端展示建议：

- 输入回放脚本和人工测试清单。
- state-machine timeline。
- boot/settle 时间轴。
- render-from-state 分层开关。
- 权限和授权提示，尤其是大型应用和 fan-art/外部资源案例。

## 与相邻技术簇的区别

| 相邻簇 | 区别 |
|---|---|
| [音频与交互](audio-interaction.md) | 侧重声音来源、FFT、Sound pass、musicstream；本簇侧重鼠标/键盘/输入状态和事件边沿。 |
| [多 Pass 与反馈](multipass-feedback.md) | 侧重 pass 分工、历史累积、重投影、算法缓存；本簇只关注输入如何写入和驱动状态。 |
| [Shader 内应用/小游戏/GUI](shader-app-game-ui.md) | 侧重完整应用、文字、GUI、游戏和 VM；本簇是进入这些系统前的输入协议和状态调试基础。 |
| [Shader 引擎/状态运行时](shader-engine-runtime.md) | 侧重大型 runtime、实体槽、世界缓存和工程架构；本簇更偏基础输入和事件调试。 |

