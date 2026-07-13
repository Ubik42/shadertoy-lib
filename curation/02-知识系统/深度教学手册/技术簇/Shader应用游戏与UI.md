# 技术簇：Shader 内应用、小游戏、GUI 与文字系统

[返回技术簇目录](README.md)

对应章节：[Shader 内应用、小游戏、GUI 与文字系统](../05-状态系统/05-Shader应用游戏与文字系统.md)

这一簇的核心不是“画了按钮”或“画了文字”，而是 shader 在没有传统 CPU 状态、DOM UI、字符串和内存结构的环境里，怎样把输入、状态、文字、控件、规则和最终渲染组织成一个小型实时系统。读这类案例时，要先问四个问题：

1. 输入来自哪里：`iMouse`、keyboard texture、时间、音频，还是 buffer 中保存的上一帧交互。
2. 状态存在哪里：一个固定 texel、一张字符显存、整张状态 texture、packed entity 表，还是多 pass feature map。
3. UI 和业务是否分层：控件命中、状态更新、文字绘制、最终场景是否各司其职。
4. 最终画面是否足以证明系统正确：很多 shader 应用静态截图很弱，真正价值在状态表、输入回放和 buffer inspector。

## 59 个条目的人工子路线

这章要按系统职责读，而不是按画面题材读。先确认它是在解决输入、文字、控件、状态、游戏规则、运行时还是数据应用：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| 输入契约与调试回归 | `Input - Mouse`、`Input - Keyboard` | `Input - Time`、`iResolution, iMouse, iDate, etc` | 目标是理解 Shadertoy 输入数据本身，适合作为本地 viewer 回归测试。 |
| 数字 HUD、短文本与无纹理字体 | `Numbers`、`Easy Text in Shaders` | `96-bit 8x12 Font`、`Pangram`、`A quine` | 重点是把变量、状态和小段文字显示出来，不是做完整排版系统。 |
| 字体图集、SDF 字体与文字几何 | `Sprite Sheet Text Rendering`、`SDF Texture Font` | `Shadertext proportional spacing`、`glyphspinner`、`font morph`、`Ascii Art` | 字符数据来自 atlas、bitfield、uint 打包或 SDF 距离场，重点是采样、解码、spacing 和几何化。 |
| 伪文字、信息墙与终端媒介 | `Matrix Rain Shader`、`Digital Rain` | `Decodering`、`runes`、`vt220 coding at night edition`、`The Typist` | 目标是信息密度和媒介风格，不一定能表达语义文本。 |
| SDF HUD、绘图库与视觉面板 | `UI Test 5`、`UI Test 4` | `Futuristic 3D circle`、`2D Vector Graphics Library`、`Oblivion radar`、`UI noise halo` | 如果没有持久状态，主要按绘制工具/视觉 HUD 学，而不是 GUI runtime。 |
| 交互控件、状态 texel 与 GUI runtime | `Basic Color Picker`、`Super Shader GUI 98` | `Interactive thinks`、`GRIS Pause Menu`、`Wythoff explorer`、`Aurora Explorer` | 核心是 hit test、active/hover/drag、状态存储、初始化和业务读取。 |
| 小型规则游戏与棋盘状态 | `BattleShips`、`Pacman Game` | `Bricks Game`、`Candy Crush`、`GLSL Auto Tetris`、`Pixel Shader Dungeon` | 重点是规则状态机、棋盘/实体槽、输入历史和 render-from-state。 |
| 完整游戏引擎与空间 runtime | `[SH16C] Doom`、`[SH16C] Voxel Game` | `Marble Marcher: SE`、`Voxel game Evolution`、`Shader Rally`、`[SH16C] Contra`、`Crossy Penguin`、`Sunset Drive Unlimited` | 这是 capstone：要拆世界数据、玩家状态、物理、地图、渲染、GUI 和调试层。 |
| 角色动作、程序资源与可视资产生成 | `[SH18] Humanimation`、`Procedural Swords` | `Rubik's Ball`、`Relentless`、`synthetic aperture` | 不是完整游戏时，重点看数据表、程序素材、动作/谜题序列和可视化工具。 |
| 数据应用、CNN 与教学型工具 | `Hangman+Alphabet Recognizer CNN`、`Handwritten Digit Recognizer CNN` | `quadtree 3`、`Fractal Explorer DOF`、`Clickable Starfield` | buffer 被用作张量、feature map、空间结构或相机状态，最终画面只是应用界面。 |

边界判断：如果只有装饰性面板，没有 hit test 或持久状态，应归入 2D/HUD 绘制；如果只是文字/字符材质，应归入文字系统；如果重点是 voxel/Doom/sector/world data，应和引擎运行时、体素或复刻章节交叉读；如果依赖外部字体/视频，前端应标注资源依赖和可预览边界。

## Shader 内应用、小游戏、GUI 与文字系统学习判别地图

这个技术簇要先按“系统职责”分，而不是按画面题材分。一个画了科幻面板的 shader 可能只是视觉 HUD；一个看起来像黑屏或启动菜单的 shader，可能已经有完整状态机、输入、地图和渲染运行时。学习时建议从下面的分支进入：

### 1. 输入契约与 viewer 回归测试

代表案例：[`Input - Mouse`](../../../01-深读源文档/逐篇分析/Mss3zH-Input_-_Mouse.md)、[`Input - Keyboard`](../../../01-深读源文档/逐篇分析/lsXGzf-Input_-_Keyboard.md)。

学习目标不是做漂亮画面，而是确认 Shadertoy 的交互数据到底怎么进 shader：`iMouse.xy`、`abs(iMouse.zw)`、`sign(z/w)`，keyboard texture 的 held / pressed / toggle 三行，`texelFetch` 的精确读取，以及静态预览为什么常常不能代表真实运行能力。它们应该作为本地 viewer 的输入回归测试：鼠标拖拽、点击边沿、按键保持、按键脉冲和 toggle 都要能被前端明确显示。

### 2. 数字 HUD、短文本和调试读数

代表案例：[`Numbers`](../../../01-深读源文档/逐篇分析/4sf3RN-Numbers.md)、[`Easy Text in Shaders`](../../../01-深读源文档/逐篇分析/dsGXDt-Easy_Text_in_Shaders.md)。

这一路解决“shader 里怎样看见内部变量”。`Numbers` 适合零资源数值调试，把时间、鼠标、步数、参数值拆成数字绘制出来；`Easy Text` 用宏 DSL 和 16x16 字体图集写短标签、模式名和动态数字。它们都不是通用排版系统，价值在于让学习者能在复杂 raymarch、反馈或游戏逻辑里先看到关键状态。

### 3. 固定 texel 控件和 GUI runtime

代表案例：[`Basic Color Picker`](../../../01-深读源文档/逐篇分析/4cjBDc-Basic_Color_Picker.md)、[`Super Shader GUI 98`](../../../01-深读源文档/逐篇分析/Xs2cR1-Super_Shader_GUI_98.md)。

这一分支的核心是持久 UI 状态。`Basic Color Picker` 用一个 texel 保存 HSV 和 active control，清楚展示 hit test、状态更新、绘制和业务读取如何分开；`Super Shader GUI 98` 把固定地址状态表扩展成窗口、按钮、滑块、颜色和鼠标 capture。学习重点是状态表设计、active/hover/drag 语义、首帧初始化、释放条件和 UI 合成协议，而不是按钮外观。

### 4. 视觉 HUD、绘图库和可复用 Common API

代表案例：[`UI Test 5`](../../../01-深读源文档/逐篇分析/Dsf3WH-UI_Test_5.md)、[`2D Vector Graphics Library`](../../../01-深读源文档/逐篇分析/lslXW8-2D_Vector_Graphics_Library.md)。

这一路要把“视觉 HUD 原型”和“可复用绘图库”分开。`UI Test 5` 用数字笔画、箭头、圆形仪表、点阵、侧栏和 raymarched 3D ring 组合出科幻界面，适合学习 SDF HUD primitive 与 2D-to-3D UI 元件；但它没有真实布局、数据绑定和事件状态。`2D Vector Graphics Library` 的主角是 Common API：Context、source、path、fill/stroke、transform、query 和字体纹理，它更接近 shader 内的绘图工具层。

### 5. 文字系统的四条路线

代表案例：[`Sprite Sheet" Text Rendering`](../../../01-深读源文档/逐篇分析/XtfyRS-_Sprite_Sheet_Text_Rendering.md)、[`Shadertext proportional spacing`](../../../01-深读源文档/逐篇分析/4s3XDn-Shadertext_proportional_spacing.md)、[`SDF Texture Font`](../../../01-深读源文档/逐篇分析/llcXRl-SDF_Texture_Font.md)。

文字系统不能混成一个标签。固定长文本适合 `uint` 打包和 SDF 字体图集，重点是离线编码、byte 解码、字符 cell 和维护成本；无纹理英文标题适合每个 glyph 一个距离函数、proportional spacing、粗斜体和颜色 markup；3D 字体展示则把 atlas 的 distance / gradient 通道变成 raymarch 几何和法线。Matrix rain、runes、乱码墙等伪文字效果主要提供信息密度和风格，不等于语义文本渲染。

### 6. 字符显存、终端和小型 VM

代表案例：[`Commodore 64`](../../../01-深读源文档/逐篇分析/Xs3XW4-Commodore_64.md)。

这一类的学习重点是把 buffer 当成内存。`Commodore 64` 用 40x20 字符显存保存 char/fg/bg/extra，屏幕外区域保存光标、状态、程序行和 parser 信息；Image pass 只负责按 8x8 字模和 C64 palette 显示显存。它不是复古滤镜，也不是完整 C64 模拟器，而是 shader buffer 中的简化终端、脚本状态机和字符 VM。

### 7. 规则小游戏和完整 shader 游戏

代表案例：[`BattleShips`](../../../01-深读源文档/逐篇分析/7dscD2-BattleShips.md)、[`[SH16C] Doom`](../../../01-深读源文档/逐篇分析/lldGDr-_SH16C_Doom.md)、[`[SH16C] Voxel Game`](../../../01-深读源文档/逐篇分析/MtcGDH-_SH16C_Voxel_Game.md)、[`Marble Marcher: SE`](../../../01-深读源文档/逐篇分析/3lKyDR-Marble_Marcher_SE.md)。

游戏类案例的判断标准是“是否有规则状态机和持久游戏内存”，不是画面是否像游戏。`BattleShips` 是固定 texel 棋盘状态、回合状态和 render-from-state 的清晰样本；`Doom` 展示 sector / sidedef / entity slot / GameState 这类运行时结构，不应误读成普通 SDF raymarch；`Voxel Game` 把三维 voxel/chunk 映射进二维 feedback texture，并拆出玩家状态、世界更新、光照传播、材质图集、DDA 渲染和热栏 GUI；`Marble Marcher: SE` 则把分形距离场同时用于碰撞和渲染，再接物理、菜单、path tracing 和 temporal 合成。它们都是 capstone，适合拆读，不适合初学者直接照抄。

### 8. Shader 内数据应用和 GPGPU 布局

代表案例：[`Hangman+Alphabet Recognizer CNN`](../../../01-深读源文档/逐篇分析/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md)。

这一类不是“AI 题材图像”，而是把非视觉算法的张量、feature map、softmax 和应用状态映射到二维 buffer。`Hangman` 的 Buffer A 保存游戏状态和 28x28 手写画布，Buffer B/C/D 做 CNN 层和 feature map，Image 同时显示 UI、预测、画布和中间激活。学习重点是 textureized tensor layout、跨 pass 数据流和可视化调试，而不是逐行阅读大量硬编码权重。

### 学习路径与前端检查

零基础路线建议是：输入契约 -> 数字/短文本调试 -> 一个 texel 的控件状态 -> GUI 框架或绘图库 -> 文字系统分支 -> 字符显存/终端 -> 小规则游戏 -> 完整游戏/数据应用 capstone。每进入一个更复杂层级，都要保留能解释系统的中间视图。

前端学习页应优先提供这些检查入口：输入实时表、状态 texel/状态纹理解码器、文字系统对照、font atlas inspector、字符显存视图、游戏 state-machine timeline、scripted input replay、DDA/sector/physics 调试、feature-map viewer。对大型应用来说，最终 Image 截图只能证明合成层在运行，不能证明输入、状态、规则、地图、字体、CNN 或游戏逻辑已经正确。

## 学习顺序

建议按这个顺序进入，不要直接从 Doom 或 BattleShips 开始：

1. 先读 `Input - Mouse` 和 `Input - Keyboard`，理解 Shadertoy 输入契约。
2. 再读 `Numbers`、`Easy Text in Shaders`、`Basic Color Picker`，建立数字 HUD、短文本和持久控件的最小工具链。
3. 再读 `Super Shader GUI 98` 和 `2D Vector Graphics Library`，看工具如何升级成可复用 UI/绘图库。
4. 再读 `Commodore 64`，理解 buffer 作为字符显存、metadata 区和小型解释器内存。
5. 最后读 `BattleShips`、`Hangman+Alphabet Recognizer CNN`、`[SH16C] Doom`、`[SH16C] Voxel Game`，把它们当作 shader 内应用/游戏引擎 capstone。

## 簇 1：输入语义、调试面板与最小交互

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把 Shadertoy 的鼠标、键盘和时间输入先可视化，再接入真实效果。 |
| 最小案例 | [`Input - Mouse`](../../../01-深读源文档/逐篇分析/Mss3zH-Input_-_Mouse.md)、[`Input - Keyboard`](../../../01-深读源文档/逐篇分析/lsXGzf-Input_-_Keyboard.md) |
| 标准案例 | `Input - Time`、[`Numbers`](../../../01-深读源文档/逐篇分析/4sf3RN-Numbers.md) |
| 变体案例 | `iResolution, iMouse, iDate, etc`、`Basic Color Picker` |
| 边界案例 | 只有鼠标驱动相机的视觉 shader 不一定属于应用系统；如果没有状态、UI 或工具层，仍应归到对应视觉主题。 |

核心读法：

1. 对 `iMouse`，先分清 `xy`、`abs(zw)`、`sign(z)`、`sign(w)`。红点、蓝点、拖拽线和点击状态应先能独立显示。
2. 对 keyboard texture，先按 key code 和 3 行语义读：row 0 是 held，row 1 是 pressed pulse，row 2 是 toggle。
3. 对时间和调试数字，不要只看最终 UI，重点看像素坐标、数字拆位、线宽和分辨率适配。
4. 把输入接进复杂渲染之前，保留 debug 开关，随时显示原始输入状态。

常见误解：

- 静态黑屏或暗态不代表输入 shader 失败，很多条目必须点击、拖动或按键才完整。
- `iMouse.zw` 不能直接当点击坐标使用，需要取绝对值后再读符号状态。
- keyboard channel 不是普通贴图，应该用 `texelFetch` 读取精确 key code 和状态行。
- 数字 HUD 是调试工具，不是通用文本排版系统。

练习路线：

1. 画出 `iMouse.xy`、`abs(iMouse.zw)`、按住状态和点击状态。
2. 做一个方向键状态面板，用填充、外环和内环分别表示 held、pressed、toggle。
3. 用 `Numbers` 打印时间、鼠标坐标、当前 mode、raymarch 步数或帧率估计。
4. 把输入接到一个 SDF 圆的位置、颜色或半径，但保留输入调试层。

前端展示建议：

- 输入状态表：鼠标四分量、常用 key code、row 0/1/2 数值。
- 事件时间线：点击、按住、拖动、释放、长按、toggle。
- 静态预览旁明确标注“需要交互才完整”。
- 把 `Input - Mouse` 和 `Input - Keyboard` 作为本地 viewer 输入回归测试。

## 簇 2：固定 texel 状态、轻量控件与 GUI 框架

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何在 shader 中保存 UI 状态，并把命中测试、状态更新、绘制和业务渲染分开。 |
| 最小案例 | [`Basic Color Picker`](../../../01-深读源文档/逐篇分析/4cjBDc-Basic_Color_Picker.md) |
| 标准案例 | [`Super Shader GUI 98`](../../../01-深读源文档/逐篇分析/Xs2cR1-Super_Shader_GUI_98.md) |
| 变体案例 | `UI Test 4`、`UI Test 5`、`Wythoff explorer`、`Interactive thinks` |
| 边界案例 | 纯 HUD 装饰和贴图面板不等于 GUI 框架；如果没有 hit test 和持久状态，只能算 2D 绘制或风格化 UI。 |

核心读法：

1. 先找状态地址。`Basic Color Picker` 只用 Buffer A 的 `(0,0)` 保存 HSV 和 active control；`Super Shader GUI 98` 用大量固定像素保存 bool、float、颜色、窗口 rect、active control 和鼠标状态。
2. 再找输入消费。鼠标落在 hue 条、SV 方块、按钮、滑块或标题栏时，哪个控件获得 active capture，松开后如何释放。
3. 再看绘制层。SDF box、圆环、位图字体、premultiplied alpha、窗口阴影和颜色选择器都只是状态解释后的表现。
4. 最后看业务层如何读取控件状态，例如取色器控制球体颜色，GUI 窗口控制背景、图片或参数。

常见误解：

- 控件外观不是难点，难点是跨帧保存 active control、hover、drag、z-order 和窗口 rect。
- 一个固定 texel 可以是完整状态表，不必一开始就申请整张 buffer。
- `Super Shader GUI 98` 的负 alpha 协议不是透明度技巧，而是在颜色通道里额外编码窗口 ID、canvas 坐标和 shadow 等语义。
- 复杂 GUI 不能只看 Image pass，核心状态大多在 Buffer A 和 Common。

练习路线：

1. 用一个 texel 保存 checkbox 的 bool，做跨帧保持。
2. 扩展成 HSV 取色器，保存 `h/s/v/activeControl`。
3. 增加一个 slider 和一个 button，把命中测试、状态更新、绘制拆成三个函数。
4. 做一个可拖拽小窗口，保存 rect、drag offset 和 z-order。
5. 给 UI buffer 做 inspector，显示每个状态 texel 的当前值。

前端展示建议：

- One-pixel state viewer：显示 `(0,0)` 像素的 HSV、active control 和首帧初始化。
- UI state atlas：显示 GUI 框架中 bool、float、color、window rect、mouse state 的固定地址。
- 控件三分法：hit test、state update、draw output 分栏显示。
- Alpha protocol inspector：正 alpha UI 合成、负 alpha 语义编码、Image pass 合成结果。

## 簇 3：字体、数字、HUD 与文字系统

| 字段 | 内容 |
|---|---|
| 学习问题 | GLSL 没有字符串和文字 API 时，如何显示数字、短文本、长文本、字体 atlas、SDF 字体和伪文字墙。 |
| 最小案例 | [`Numbers`](../../../01-深读源文档/逐篇分析/4sf3RN-Numbers.md) |
| 标准案例 | [`Easy Text in Shaders`](../../../01-深读源文档/逐篇分析/dsGXDt-Easy_Text_in_Shaders.md)、[`SDF Texture Font`](../../../01-深读源文档/逐篇分析/llcXRl-SDF_Texture_Font.md) |
| 变体案例 | `Sprite Sheet" Text Rendering`、`Shadertext proportional spacing`、`font morph`、`glyphspinner`、`runes`、`Digital Rain` |
| 边界案例 | Matrix 数字雨、符文墙和乱码墙常常只是“像文字”的视觉密度，不等于语义文本渲染。 |

核心读法：

1. `Numbers` 解决调试数值，不依赖纹理。重点是矩形 XOR、4x5 bitmap 备选、`PrintValue` 拆位和浮点误差。
2. `Easy Text in Shaders` 解决短文本源码可读性。重点是宏 DSL、ASCII id、16x16 字体图集、动态 int/float 打印。
3. `Sprite Sheet" Text Rendering` 解决固定长文本。重点是离线编码、`uint` 打包字符、字体图集和维护成本。
4. `SDF Texture Font` 把字体 atlas 的 alpha distance field 变成 3D raymarch 距离，并用 G/B 梯度修正法线，重点不再是排版，而是字体几何化。
5. `runes`、`Digital Rain`、`Decodering` 重点是伪文字的信息密度、节奏和风格，不要误读成通用文本系统。

常见误解：

- 文字系统不是单一技术。数字 HUD、短文本 DSL、长文本编码、SDF 字体几何化、伪文字效果解决的是不同问题。
- 字体 atlas 不一定只用于 2D 贴图，也可以提供 distance、gradient 和 3D 挤出几何。
- 宏式文本提升源码可读性，但不适合长篇内容和复杂排版。
- 无贴图数字适合调试值，不适合 UI 多语言或长文本。

练习路线：

1. 先用 `Numbers` 打印 `iTime`、鼠标坐标和一个自定义参数。
2. 用 `Easy Text` 写一行模式标签和一个动态数字。
3. 做一个文本系统对照表：无贴图数字、宏短文本、sprite sheet 长文本、SDF texture font。
4. 把一个字符从 atlas 中采样出来，分别显示 coverage、distance、gradient。
5. 用 SDF 字体做一个单字符挤出体，对比空间差分 normal 和纹理梯度 normal。

前端展示建议：

- Font-atlas inspector：ASCII grid、字符 id、局部 UV、coverage/distance/gradient 通道。
- Float-to-digits debugger：符号、整数位、小数点、小数位、舍入风险。
- Text-system comparison table：短标签、长文本、动态数字、资源依赖、3D 化能力和授权状态。
- 字体几何化分阶段：atlas、2D 字符、distance field、厚度 box、3D 挤出、法线修正。

## 簇 4：字符显存、终端、脚本与小型 VM

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把 buffer 当成字符屏幕、metadata 区、键盘输入状态和解释器内存。 |
| 最小案例 | `A quine`、`Terminator` 等短文本/终端类实验 |
| 标准案例 | [`Commodore 64`](../../../01-深读源文档/逐篇分析/Xs3XW4-Commodore_64.md) |
| 变体案例 | `SHTOY128`、文本冒险、console shader、代码显示/自复制类 shader |
| 边界案例 | 只有 CRT 滤镜或复古调色不属于 VM 系统，除非它真的维护字符显存或解释器状态。 |

核心读法：

1. 先画内存布局。`Commodore 64` 的 40x20 字符区保存 `char/fg/bg/extra`，屏幕外区域保存光标、状态和程序行。
2. 再看状态机：ready、print ready、listing、running、break、error。
3. 再看键盘输入如何进入字符显存：普通字符、Enter、Backspace、Esc、滚屏和光标。
4. 最后看 Image pass。它只用 8x8 bitmap 字模和 C64 palette 渲染显存，不参与解析和编辑。

常见误解：

- `Commodore 64` 不是 C64 硬件模拟器，它是 shader buffer 中的简化 BASIC 终端和字符 VM。
- 终端类 shader 的难点不在画字，而在输入编辑、滚动、程序行存储、状态迁移和显示层解耦。
- 如果把 parser、显存、光标和渲染全混在 Image pass，系统会很快失控。

练习路线：

1. 做 40x20 字符显存，每个 texel 存字符码和颜色。
2. 实现 `putc`、换行、滚屏、清屏和闪烁光标。
3. 接 keyboard texture，只支持字符、Enter、Backspace、Esc。
4. 增加 `PRINT`、`LIST`、`RUN` 三个极简命令。
5. 做 memory inspector，显示屏幕区、metadata 行和程序行存储区。

前端展示建议：

- 字符显存视图：每个 cell 的 char、fg、bg、extra。
- Metadata 区视图：cursor、state、program line、parser state。
- Keyboard event recorder：输入字符、退格、回车、运行脚本。
- Image-only 渲染层开关：验证显示层只读显存。

## 簇 5：完整小游戏、规则状态机与游戏引擎

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把 shader 写成有规则、有输入、有状态、有 UI、有渲染层的完整游戏或游戏引擎。 |
| 最小案例 | `Crossy Penguin`、小型棋盘/点击类游戏 |
| 标准案例 | [`BattleShips`](../../../01-深读源文档/逐篇分析/7dscD2-BattleShips.md) |
| 变体案例 | [`[SH16C] Doom`](../../../01-深读源文档/逐篇分析/lldGDr-_SH16C_Doom.md)、`[SH16C] Voxel Game`、`Shader Rally`、`Marble Marcher: SE` |
| 边界案例 | 只是“画面像游戏”的 shader 不等于游戏。必须有输入、规则或状态机，才归入这一簇。 |

核心读法：

1. 对 `BattleShips`，先画 Buffer A 状态表：船位置、旋转、交互、棋盘、按钮、回合状态、最近射击、命中计数。
2. 区分状态层和表现层。海面、舰船 SDF、战争迷雾、火箭、爆炸、坐标和按钮 UI 都是 Image pass 对状态的解释。
3. 对 Doom 类项目，先读 Common runtime API、byte packing、sector/sidedef、entity slot 和 GameState，不要被最终黑屏或启动帧误导。
4. 对体素游戏，重点看三维 voxel 世界如何映射到二维 feedback texture，以及玩家状态、世界缓存、表面缓存和 UI 的 pass 分工。

常见误解：

- 游戏 shader 不是“多 pass 加 UI”这么简单，真正核心是规则状态机和持久状态表。
- 最终画面静态不好看不代表价值低，很多大型游戏 shader 必须经过 boot、init、输入和状态推进才进入可玩画面。
- Doom-style sector trace 不是 SDF raymarch，它沿墙段和 sector 拓扑求交。
- 大型游戏 shader 不适合初学者照抄，适合拆成输入、状态、规则、渲染、HUD 五层学习。

练习路线：

1. 做一个 5x5 棋盘、1 条船、3 个状态的最小 Battleship：POSITIONING、READY、FIRE。
2. 用固定 texel 保存棋盘、当前状态、最近点击和胜负。
3. 鼠标点击先只更新 cell 和命中状态，再补 UI、动画和 3D 表现。
4. 增加 state-machine viewer，显示当前状态、允许输入和迁移条件。
5. 再读 Doom 或 Voxel Game，比较棋盘状态、实体 slot、地图拓扑、体素世界缓存这几种“游戏内存”。

前端展示建议：

- Buffer memory inspector：状态行列、棋盘区、实体表、玩家状态。
- State-machine timeline：状态名、进入时间、允许输入、迁移原因。
- Mouse/key replay：固定输入脚本驱动游戏进入关键状态。
- Render-from-state 分层：状态、候选几何、细节渲染、HUD、最终合成。

## 簇 6：Shader 内数据应用、CNN 与 GPGPU 式布局

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把非视觉算法的数据结构映射到二维 buffer，再用 Image pass 解释和展示。 |
| 最小案例 | 手写画布、feature map 可视化、简单分类器演示 |
| 标准案例 | [`Hangman+Alphabet Recognizer CNN`](../../../01-深读源文档/逐篇分析/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| 变体案例 | `Face Generator`、小型 GPGPU 可视化、feature-map/神经网络展示类 shader |
| 边界案例 | 使用 AI 题材图像或神经网络风格后处理，不等于 shader 内推理。必须能看到张量布局或计算 pass。 |

核心读法：

1. 先读应用状态。`Hangman` 的 Buffer A 保存游戏状态、手写输入画布、当前预测、单词、按钮和点击锁。
2. 再读张量布局。Buffer B/C/D 把卷积、池化、全连接和 softmax 的中间 feature map 放到固定矩形区域。
3. 最后读 Image pass。它同时显示游戏 UI、画布、预测结果和 feature map，可视化不是附属品，而是理解计算图的入口。
4. 权重硬编码只是可行性展示，不是推荐的生产部署方案。

常见误解：

- “shader 会 AI”不是重点，重点是纹理化张量布局和跨 pass 数据流。
- 不能逐个阅读大量权重常数，应该读 feature map 尺寸、坐标映射、`texelFetch` 和层间数据依赖。
- CNN 应用既是游戏又是推理系统，Buffer A 的应用状态和 B/C/D 的计算图要分开看。

练习路线：

1. 做 28x28 手写画布，鼠标写入 buffer，Clear 清空。
2. 用一个 3x3 卷积核输出单层 feature map，并在 Image pass 中放大显示。
3. 增加 max pooling、简单 fully connected 和 2 到 3 类 softmax。
4. 把预测结果写回应用状态，驱动一个最小猜字游戏。
5. 显示 top-3、logits、概率和输入画布，定位误判来自输入还是模型。

前端展示建议：

- Tensor layout view：每层 feature map 的矩形范围、通道号和坐标。
- Feature-map magnifier：鼠标悬停查看激活值。
- Prediction debugger：top-3、logits、softmax、当前字母状态。
- App state + compute graph 双视图：左边是游戏状态，右边是 CNN 数据流。

## 簇 7：2D 矢量库、HUD 组件与工具型 Common

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把 shader 组织成可复用绘图库或 HUD 组件库，而不是一次性画面。 |
| 最小案例 | `UI Test 4`、`UI Test 5` |
| 标准案例 | [`2D Vector Graphics Library`](../../../01-深读源文档/逐篇分析/lslXW8-2D_Vector_Graphics_Library.md) |
| 变体案例 | `Futuristic 3D circle`、图表/HUD/仪表盘类 shader |
| 边界案例 | 一张好看的 HUD 海报不等于工具库；必须能从 Common API 看到 shape、source、fill/stroke、transform 或 query。 |

核心读法：

1. 先读 Common API，不要先看 demo 画面。`2D Vector Graphics Library` 的价值在 Context、source、path、fill/stroke、transform、query。
2. 看 shape/path 如何把当前像素到路径的距离写入上下文，再由 fill、stroke、blur 和 hover 查询共享。
3. 看 source 系统如何把纯色、渐变、纹理和字体 atlas 统一进同一套 blend 管线。
4. 看 save/restore 和局部 transform，确认复杂 UI/HUD 不会因状态泄漏变形。

常见误解：

- 工具库型 shader 的主角不是最终 demo 拼贴，而是 Common 中可复用的 API 和状态机。
- SDF/path distance 既能绘制形状，也能回答 hit/query 问题。
- 图表、曲线、圆角矩形、字体纹理和渐变不是孤立效果，应该由同一套绘图上下文管理。

练习路线：

1. 写一个最小 Context，只支持 circle、fill、stroke。
2. 增加 line、rounded rectangle、linear gradient、texture source。
3. 实现 save/restore 和 translate/rotate/scale。
4. 做 hover/query，让鼠标进入 fill 或 stroke 时变色。
5. 做 demo-to-callgraph，把每个 HUD 元件对应的 API 调用列出来。

前端展示建议：

- API browser：state、source、shape/path、fill/stroke、transform、query、font。
- Context inspector：当前 source、path distance、line width、blur、clip、transform。
- Path distance visualizer：distance、coverage、stroke mask、fill mask。
- Demo-to-callgraph：从画面元件反查 Common API。

## 总体前端入口建议

这个技术簇在 Web 查看器中不应只显示“相关标签”。更好的入口是：

- 输入契约：鼠标、键盘、时间、音频的实时状态。
- 状态内存：固定 texel、状态行、字符显存、实体槽、feature map 区域。
- 系统图：pass 图、状态机、UI 事件流、渲染分层。
- 文字工具：数字 HUD、短文本 DSL、字体 atlas、SDF 字体几何化的对照表。
- 应用回放：固定输入脚本推动游戏/GUI/CNN 应用进入关键状态。

AI 检索时可以把用户需求拆成四类：

- “我要一个可拖控件/调参面板”：优先返回 `Basic Color Picker`、`Super Shader GUI 98`、`Input - Mouse`。
- “我要 shader 内文字/数字”：优先返回 `Numbers`、`Easy Text in Shaders`、`SDF Texture Font`。
- “我要小游戏/可交互规则”：优先返回 `BattleShips`、`Doom`、`Voxel Game`。
- “我要 shader 内数据应用/识别/可视化”：优先返回 `Hangman+Alphabet Recognizer CNN` 和 feature map 类案例。
