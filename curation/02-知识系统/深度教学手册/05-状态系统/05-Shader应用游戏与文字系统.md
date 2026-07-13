# 5.5 Shader 内应用、小游戏、GUI 与文字系统

[返回教学手册目录](../说明.md)

所属阶段：状态系统：多 Pass、反馈、模拟、音频与交互

学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

## 学习定位

### 要掌握的概念

- SDF UI
- font rendering
- sprite decoding
- state machine
- mini game
- presentation shader

### 练习目标

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、Image pass 如何显示。状态系统不要只看最终画面，要看初始化、更新、衰减和交互输入。

### 字体与工具系统分层读法

文字系统要先按目标分开，不要只看“有没有字体纹理”：

| 目标 | 代表案例 | 核心取舍 |
|---|---|---|
| 调试数字 | #986 Numbers | 零纹理依赖，适合打印时间、鼠标、步数、参数和曲线值；限制是只能显示数字、负号、小数点和少量图表标注。 |
| 短文本 DSL | #998 Easy Text in Shaders | 用宏把 ASCII 字符包装成可读 token，适合 shader 内少量 UI 标签、状态文字和调试输出；长文本编辑成本高。 |
| 长文本编码 | #994 "Sprite Sheet" Text Rendering | 离线把大段文本编码成 `uint` 表，每个整数存 4 个字符；运行高效，但文本内容应由编码器维护。 |
| 字体几何化 | #985 SDF Texture Font、#291 glyphspinner | 把字体 atlas 的 distance field 作为 3D 距离或 morph 输入，适合字墙、挤出文字和字形变形。 |
| 伪文字/符号墙 | #809 runes、#903 Digital Rain、#955 Decodering | 目标不是语义文本，而是生成“像文字”的信息密度、节奏和界面风格。 |
| 小工具 UI | #968 Basic Color Picker、#359 Super Shader GUI 98 | shader 可以实现可复用控件、状态存储和交互面板；读法要按输入、状态、绘制三层拆开。 |

### 59 个条目的人工子路线

这章要按系统职责读，而不是按画面题材读。先确认它是在解决输入、文字、控件、状态、游戏规则、运行时还是数据应用：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| 输入契约与调试回归 | #819 Input - Mouse、#838 Input - Keyboard | #817 Input - Time、#116 iResolution, iMouse, iDate, etc | 目标是理解 Shadertoy 输入数据本身，适合作为本地 viewer 回归测试。 |
| 数字 HUD、短文本与无纹理字体 | #986 Numbers、#998 Easy Text in Shaders | #765 96-bit 8x12 Font、#886 Pangram、#520 A quine | 重点是把变量、状态和小段文字显示出来，不是做完整排版系统。 |
| 字体图集、SDF 字体与文字几何 | #994 Sprite Sheet Text Rendering、#985 SDF Texture Font | #890 Shadertext proportional spacing、#291 glyphspinner、#948 font morph、#597 Ascii Art | 字符数据来自 atlas、bitfield、uint 打包或 SDF 距离场，重点是采样、解码、spacing 和几何化。 |
| 伪文字、信息墙与终端媒介 | #840 Matrix Rain Shader、#903 Digital Rain | #955 Decodering、#809 runes、#187 vt220 coding at night edition、#666 The Typist | 目标是信息密度和媒介风格，不一定能表达语义文本。 |
| SDF HUD、绘图库与视觉面板 | #229 UI Test 5、#772 UI Test 4 | #466 Futuristic 3D circle、#630 2D Vector Graphics Library、#118 Oblivion radar、#166 UI noise halo | 如果没有持久状态，主要按绘制工具/视觉 HUD 学，而不是 GUI runtime。 |
| 交互控件、状态 texel 与 GUI runtime | #968 Basic Color Picker、#359 Super Shader GUI 98 | #154 Interactive thinks、#705 GRIS Pause Menu、#125 Wythoff explorer、#931 Aurora Explorer | 核心是 hit test、active/hover/drag、状态存储、初始化和业务读取。 |
| 小型规则游戏与棋盘状态 | #954 BattleShips、#137 Pacman Game | #71 Bricks Game、#510 Candy Crush、#643 GLSL Auto Tetris、#255 Pixel Shader Dungeon | 重点是规则状态机、棋盘/实体槽、输入历史和 render-from-state。 |
| 完整游戏引擎与空间 runtime | #556 Doom、#168 Voxel Game | #378 Marble Marcher、#142 Voxel game Evolution、#213 Shader Rally、#398 Contra、#447 Crossy Penguin、#326 Sunset Drive Unlimited | 这是 capstone：要拆世界数据、玩家状态、物理、地图、渲染、GUI 和调试层。 |
| 角色动作、程序资源与可视资产生成 | #891 Humanimation、#723 Procedural Swords | #761 Rubik's Ball、#650 Relentless、#295 synthetic aperture | 不是完整游戏时，重点看数据表、程序素材、动作/谜题序列和可视化工具。 |
| 数据应用、CNN 与教学型工具 | #952 Hangman+Alphabet Recognizer CNN、#183 Handwritten Digit Recognizer CNN | #335 quadtree 3、#456 Fractal Explorer DOF、#201 Clickable Starfield | buffer 被用作张量、feature map、空间结构或相机状态，最终画面只是应用界面。 |

边界判断：如果只有装饰性面板，没有 hit test 或持久状态，应归入 2D/HUD 绘制；如果只是文字/字符材质，应归入文字系统；如果重点是 voxel/Doom/sector/world data，应和引擎运行时、体素或复刻章节交叉读；如果依赖外部字体/视频，前端应标注资源依赖和可预览边界。

学习路线可以先写 #986 的数字 HUD，再用 #998 打印一行短文本；需要展示段落时转向 #994；想把文字参与 3D 几何或材质时再看 #985。这样能避免一开始就把字体、排版、状态和 3D 几何混成一个大问题。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | 已深读，已有二次复查记录（reviewed_visual_and_code_interactive_game_buffer） | 一个在 Shadertoy 里实现完整 Battleship 玩法的交互 shader。Buffer A 把船只、棋盘、按钮、回合状态和最近射击编码为纹理状态，Image pass 读取这些状态并渲染 3D 舰船、海面、战争迷雾、火箭、爆… | [doc](../../../01-深读源文档/逐篇分析/7dscD2-BattleShips.md) |
| #348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid... | 已深读，已有二次复查记录（reviewed_visual_and_code_doom_sector_engine） | 这是一个把 Doom 式 2.5D 关卡、sector/sidedef 地图、实体系统、武器、敌人、门、HUD、地图和输入控制塞进 Shadertoy 的旗舰级游戏 shader。它的核心不是 SDF 场景，而是 Doom 风格的非 SD… | [doc](../../../01-深读源文档/逐篇分析/lldGDr-_SH16C_Doom.md) |
| #433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader | 已深读，建议二次审计（reviewed_visual_and_code_humanimation_mocap_feedback） | [SH18] Humanimation 是一个用硬编码动作采样点驱动的 SDF 人形舞蹈 shader。它通过 Buffer A 解码 mocap pin 位置，Buffer B 用胶囊和球体拼出可读角色，再由 Image pass 添加… | [doc](../../../01-深读源文档/逐篇分析/ltdcW7-_SH18_Humanimation_.md) |
| #344 SDF Texture Font / 高价值的 SDF 字体参考 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_texture_font_cc0） | 一个高价值的 SDF 字体参考。它不是只把字体贴到平面上，而是把字体 atlas 的 alpha distance field 用作三维距离函数，再把 G/B 梯度当成边缘法线修正。适合作为“字体贴图如何进入 raymarch 几何”的学… | [doc](../../../01-深读源文档/逐篇分析/llcXRl-SDF_Texture_Font.md) |
| #626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器 | 已深读，已有二次复查记录（reviewed_visual_and_code_shader_cnn_app） | Shadertoy 内的吊人游戏与手写字母识别器。它用 Buffer A 维护游戏状态和鼠标绘制输入，用 Buffer B/C/D 将 28x28 画布送入硬编码卷积网络、池化、全连接和 softmax，再由 Image pass 同时绘… | [doc](../../../01-深读源文档/逐篇分析/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| #907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pas… | [doc](../../../01-深读源文档/逐篇分析/Xs2cR1-Super_Shader_GUI_98.md) |
| #913 Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo... | 已深读，已有二次复查记录（reviewed_visual_and_code_c64_basic_keyboard） | 一个在 Shadertoy buffer 中实现的简化 Commodore 64 BASIC。Buffer A 同时保存字符屏幕、光标、程序行、解析状态和键盘输入；Image pass 用内置 8x8 字模和 C64 调色板渲染蓝底终端。 | [doc](../../../01-深读源文档/逐篇分析/Xs3XW4-Commodore_64.md) |
| #16 Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。 | [doc](../../../01-深读源文档/逐篇分析/3lKyDR-Marble_Marcher_SE.md) |

### 横向比较顺序

- 多 Pass 管线、反馈 Buffer 与时间累积：18 个。先读 #208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 2D 形状函数、mask 与抗锯齿：16 个。先读 #396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#654 Procedural Swords / 完整的像素剑生成管线、#216 UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader，比较局部坐标、距离函数、填充/描边、`fwidth` 或解析过滤，以及图案如何扩展成动画或材质。
- 纹理、Cubemap、视频与外部媒体：8 个。先读 #344 SDF Texture Font / 高价值的 SDF 字体参考、#252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架、#418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果，比较采样坐标、导数/mipmap、去重复、数据打包、纹理进入几何和缺资源时的可学习部分。
- 空间重复、镜像、折叠与分形距离估计：3 个。先读 #16 Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy...、#519 Fractal Explorer DOF / 交互式分形浏览器、#467 Wythoff explorer / Wythoff 构造交互探索器，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- 读 ShaderToy 工程、拆函数与调试：3 个。先读 #416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例、#589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程、#346 A quine / 在黑底左上角显示一大块细小灰白文字，比较代码命名、函数拆分、可视化调试输出和最小可运行骨架，优先抽取可复用学习模板。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader | 已深读，建议二次审计（reviewed_visual_and_code_humanimation_mocap_feedback） | [SH18] Humanimation 是一个用硬编码动作采样点驱动的 SDF 人形舞蹈 shader。它通过 Buffer A 解码 mocap pin 位置，Buffer B 用胶囊和球体拼出可读角色，再由 Image pass 添加… | [doc](../../../01-深读源文档/逐篇分析/ltdcW7-_SH18_Humanimation_.md) |
| #344 SDF Texture Font / 高价值的 SDF 字体参考 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_texture_font_cc0） | 一个高价值的 SDF 字体参考。它不是只把字体贴到平面上，而是把字体 atlas 的 alpha distance field 用作三维距离函数，再把 G/B 梯度当成边缘法线修正。适合作为“字体贴图如何进入 raymarch 几何”的学… | [doc](../../../01-深读源文档/逐篇分析/llcXRl-SDF_Texture_Font.md) |
| #702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本 | 已深读，建议二次审计（reviewed_visual_and_code_sound_animation） | Rubik's Ball 是一个“魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本。它把 Rubik's cube 的层旋转逻辑压缩成位置判断和四元数变换，再把每个块做成球面圆角壳体，视觉上比普通 cube 更柔和。 | [doc](../../../01-深读源文档/逐篇分析/tslfWs-Rubik_s_Ball.md) |
| #416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | 已深读，建议二次审计（reviewed_visual_and_code_keyboard_input_demo） | 一个 Shadertoy 键盘输入纹理的最小可视化示例。它展示了如何用 texelFetch(iChannel0, ivec2(key, row), 0) 读取当前按下、单次按下和 toggle 三类状态，并把它们映射成稳定的 UI 反馈。 | [doc](../../../01-深读源文档/逐篇分析/lsXGzf-Input_-_Keyboard.md) |
| #418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果 | 已深读，建议二次审计（reviewed_visual_and_code_matrix_video_overlay） | Matrix Rain Shader 是一个视频驱动的绿色数字雨叠加效果。它用哈希生成伪字符块，按列滚动两层雨幕，再用输入视频亮度调制数字雨强度，让人物剪影隐藏在代码雨后。适合作为“Matrix 数字雨”“视频亮度遮罩”“程序字符方块”的… | [doc](../../../01-深读源文档/逐篇分析/lsXSDn-Matrix_Rain_Shader.md) |
| #252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架 | 已深读，建议二次审计（reviewed_visual_and_code_macro_text_framework_deep） | 一个面向 shader 调试和 UI 的宏式文本框架。它把 ASCII 字符图集采样封装成 _A _b _0 _EXC 等宏，再用 makeStr 生成可调用的字符串函数；动态数字、动态字符和小数打印通过参数化宏进入字符串定义。Image… | [doc](../../../01-深读源文档/逐篇分析/dsGXDt-Easy_Text_in_Shaders.md) |

本章学习目标：学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

## 本章技术分布

- Shader 数量：59
- 难度范围：1-5
- 角色结构：参考 18，封顶 14，教程 13，核心 7，案例 6，进阶 1
- 预览能力：完整可预览 37，视觉可预览 22
- 整理质量：初次深读 59，二次复查 48，二次审计候选 59

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/几何生成/SDF_Raymarching | 39 |
| 技术实现/运行能力/可完整预览 | 37 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 36 |
| 技术实现/运行能力/依赖外部媒体 | 33 |
| 技术实现/音视频与输入/纹理采样 | 32 |
| 技术实现/状态与模拟/多 Pass 管线 | 32 |
| 技术实现/状态与模拟/反馈 Buffer | 32 |
| 技术实现/音视频与输入/鼠标 | 26 |
| 技术实现/音视频与输入/键盘 | 25 |
| 技术实现/运行能力/仅视觉预览 | 22 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 21 |
| 技术实现/程序信号/Hash_随机 | 18 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 多 Pass 管线、反馈 Buffer 与时间累积（18）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/状态与模拟/多 Pass 管线、技术实现/状态与模拟/反馈 Buffer、技术实现/运行能力/依赖键盘_鼠标交互。 本章目标仍然是：学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | 5 | 封顶 | Shadertoy 没有常规内存时，可以把状态存在 feedback buffer 的固定行列里，并用 texelFetch() 当作结构化存储读写。；交互游戏可以把鼠标 ray… |
| #348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid... | 5 | 封顶 | 用 Common 定义跨 pass 数据访问 API，避免每个 buffer 重写地址和 unpack 逻辑。；用 sector/sidedef 表达室内 2.5D 关卡，是 S… |
| #433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader | 5 | 参考 | 把骨骼或 mocap 关键点压缩成整数表，再在 buffer 中解码成实时姿态。；用少量 SDF 胶囊连接关节点，快速得到有动态可信度的人形。；把角色姿态、场景建模和后处理拆成不… |
| #626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器 | 5 | 参考 | 用固定像素位置保存小型应用状态，例如游戏状态、点击锁、当前预测、分辨率哨兵和当前单词长度。；手写画布可以直接存在 buffer 中，鼠标按下时对邻近像素加笔刷强度，Clear 或… |
| #907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | 5 | 参考 | Shadertoy buffer 可以当作小型状态数据库，用固定像素地址保存 UI 状态。；交互控件要拆成数据层、事件处理、绘制层和最终合成层，否则复杂 UI 很快失控。；窗口像… |
| #913 Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo... | 5 | 参考 | shader buffer 可以当字符显存和状态内存使用，不只是图像历史。；小型解释器可拆成显存、输入、解析、状态机和渲染 pass。；将 8x8 字模硬编码为 bitfield… |

### 2D 形状函数、mask 与抗锯齿（16）

合并读法：这一组从局部坐标和距离函数开始读，再看填充、描边、导数抗锯齿和图案重复如何让二维形状成为稳定工具。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库 | 5 | 参考 | 用 SDF/path distance 统一表示 fill、stroke、blur 和 hover 查询。；把绘制状态集中到 Context，GLSL 里也能模拟 retaine… |
| #654 Procedural Swords / 完整的像素剑生成管线 | 5 | 参考 | 程序化 sprite 可以先生成 mask 和分区通道，再最后统一调色。；对称武器/角色部件可以用 abs(x-center) 生成镜像随机数。；Cellular automat… |
| #216 UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader | 4 | 核心 | 用 SDF 宏统一矩形、三角形、圆环和扇形，方便保持线宽一致。；七段数码管可以拆成可复用字符函数，适合 HUD、仪表盘和假数据界面。；UI 组件先各自返回距离，再在主函数中用 m… |
| #250 UI Test 5 / 科幻 HUD 组件实验 shader | 4 | 参考 | HUD 可以拆成许多小型 SDF UI 函数，再由 overlay 函数统一合成。；3D UI 元件与 2D 线框叠加时，先渲染 raymarch 主体，再用屏幕空间 mask … |
| #124 Shadertext proportional spacing / 无纹理比例间距 SDF 字体 shader | 3 | 参考 | 每个字符可以是一个距离函数，避免字体贴图和位图数据。；字符 advance width 独立控制，就能做 proportional spacing。；文本宏可以承载简单 mark… |
| #132 Numbers / 无贴图数字打印和调试图表 shader | 2 | 教程 | 无贴图数字可以用矩形组合实现，适合调试和小型 HUD。；XOR 矩形能用很少形状得到中空数字，比逐笔画开关更紧凑。；打印 float 时应显式控制最大整数位和小数位，避免文本占位… |

### 纹理、Cubemap、视频与外部媒体（8）

合并读法：这一组要把纹理当作数据接口读：采样坐标、导数、mipmap、atlas/cubemap 打包和缺资源时的降级路径都要记录。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/运行能力/依赖外部媒体、技术实现/音视频与输入/纹理采样。 本章目标仍然是：学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #344 SDF Texture Font / 高价值的 SDF 字体参考 | 3 | 教程 | 字体 atlas 可以同时存储 coverage、distance 和梯度，分别服务 2D 显示、3D raymarch 和 normal 修正。；用 SDF 与 box 求交可… |
| #252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架 | 2 | 教程 | 用宏把字符 id 包装成可读 token，可以显著提升 shader 文本的可维护性。；字符函数返回 mask，颜色、位置、缩放都留给调用方处理，复用性更好。；通过调用前变换 u… |
| #418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果 | 3 | 核心 | 不使用字体纹理时，也可以用小格随机点阵模拟字符。；每列单独随机速度和相位，数字雨会更自然。；用视频亮度调制雨幕强度，可以把人物/物体轮廓嵌进效果里。；叠两层略微错位的雨幕，比单层… |
| #400 Ascii Art / 经典 bitmap-to-ASCII shader | 2 | 教程 | 小字号字符可以用整数 bitmask 表示，比纹理字体更轻。；对源图先按字符块采样，可以让每个字符区域稳定对应一个灰度级。；鼠标切换彩色/黑白模式，是调试 ASCII 转换效果的… |
| #949 glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh... | 4 | 参考 | 字体 atlas 可转成近似距离场，直接参与 raymarch。；在相邻字母距离场之间插值，可以做连续字形变形。；背景符号可复用同一 glyph atlas，保持视觉语言一致。；… |
| #973 Sprite Sheet" Text Rendering / 面向大块文本的编码式 SDF 字体渲染 shader | 1 | 教程 | 固定大段文本适合离线编码，避免在 shader 里维护冗长字符宏。；每个 uint 打包 4 个 ASCII 字符，是 shader 端文本存储的实用折中。；SDF 字体图集只需… |

### 空间重复、镜像、折叠与分形距离估计（3）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/键盘。 本章目标仍然是：学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #16 Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | 5 | 封顶 | 复杂交互 shader 可以把状态、物理、渲染和 UI 分到不同 buffer。；距离估计函数不仅能渲染分形，也能给游戏碰撞和关卡逻辑服务。；菜单文字可以直接用 shader 字… |
| #519 Fractal Explorer DOF / 交互式分形浏览器 | 5 | 参考 | 相机状态 texel 化后，Shadertoy 也能做连续 WASD 飞行和碰撞。；主渲染 pass 把线性/伪线性深度写 alpha，后续 DOF 就不需要重新 march。；… |
| #467 Wythoff explorer / Wythoff 构造交互探索器 | 5 | 参考 | 球面反射折叠可以把对称几何的复杂重复压缩到一个基本三角里计算。；Shadertoy 里可以用 buffer 像素保存 GUI 状态，形成小型交互应用。；几何工具类 shader … |

### 读 ShaderToy 工程、拆函数与调试（3）

合并读法：这一组的价值在可读性。优先抽取函数拆分、命名、调试显示和最小骨架，而不是追求最终画面复杂度。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/键盘、技术实现/运行能力/可完整预览。 本章目标仍然是：学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | 1 | 教程 | 用 key code 作为 x 坐标、状态类型作为 y 坐标，可以直接读取键盘纹理。；当前状态、keypress 和 toggle 要分开读，适合不同交互语义。；对输入状态做可视… |
| #589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程 | 1 | 教程 | abs(iMouse.zw) 才是点击位置，符号位承载状态。；交互调试时，把输入点直接画出来比盲调参数可靠。；点到线段距离函数可复用到拖拽轨迹、选择框和手势可视化。；自动预览如果… |
| #346 A quine / 在黑底左上角显示一大块细小灰白文字 | 3 | 案例 | 小字体可把每个字符压缩成 bitfield，片元着色时按局部像素坐标取 bit。；Quine 类 shader 的难点不在视觉，而在源码文本、编码表和绘制逻辑互相一致。；固定字符… |

### Bloom、景深、运动模糊、色调映射与风格化后期（3）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/程序信号/Hash_随机、技术实现/后处理/Bloom_Glow。 本章目标仍然是：学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果 | 4 | 核心 | 伪 3D UI 可用 ray-plane intersection 做透视，不必建真实 3D mesh。；HUD 元素要拆成 circle、dotted circle、secto… |
| #859 vt220 coding at night edition / 复古 VT220 夜间编码 shader | 4 | 参考 | 文字内容和显示器外观应拆成不同 pass，便于分别控制排版与材质。；CRT 质感可由曲面坐标、屏幕边缘衰减、反射和轻微 glow 组合。；自定义 bitmap font 函数能在… |
| #650 The Typist / 紧凑的字符散景 shader | 3 | 案例 | 字体纹理可以当作符号 atlas，通过随机偏移选择字符格。；多次旋转偏移采样能在单 pass 中模拟 bokeh/景深模糊。；RGB 通道微偏移和 LCD 正弦条纹能快速营造屏幕… |

### 体素、网格遍历与离散空间（2）

合并读法：这一组重点看射线如何跨 cell 前进：cell id、下一边界距离、步进方向和局部命中信息，比最终方块外观更重要。 共享技术主要是 技术实现/几何生成/体素_网格遍历、技术实现/渲染与材质/法线_阴影_AO、技术实现/音视频与输入/键盘。 本章目标仍然是：学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec... | 5 | 封顶 | 三维体素世界可以映射到二维反馈 texture，关键是稳定的 chunk swizzle 和 voxel-to-texcoord 编码。；交互 shader 中，玩家状态、世界状… |
| #776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例 | 5 | 封顶 | 用 Common 集中定义状态 texel、编码/解码和坐标映射，可以让多 pass 共享同一套数据协议。；把玩家输入、世界缓存、表面缓存、渲染和 UI 分层，是复杂 shade… |

## 案例详解

### #208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...

- 原站：https://www.shadertoy.com/view/7dscD2
- 深读：[doc](../../../01-深读源文档/逐篇分析/7dscD2-BattleShips.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_interactive_game_buffer）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、水体与海面、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、2D SDF 图形、键盘、纹理采样
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

一个在 Shadertoy 里实现完整 Battleship 玩法的交互 shader。Buffer A 把船只、棋盘、按钮、回合状态和最近射击编码为纹理状态，Image pass 读取这些状态并渲染 3D 舰船、海面、战争迷雾、火箭、爆炸、坐标和按钮 UI，是学习“shader 里做小游戏状态机”的代表条目。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image 的多 pass 交互 shader。核心是把游戏状态编码到 Buffer A 纹理中，再由 Image pass 读取状态渲染。 关键路径： - Common pass 定义游戏常量：SHIPS_CNT = 10，船只位置/旋转/交互占用行，GAME_STATE_LINE、LAST_SHOT_LINE、ENEMY_HIT_COUNT_LINE，以及 GAME_STATE_POSITIONING / READY_TO_PLAY / AIMING / FIRE / ENEMY_TURN / ENEMY_FIRE / END 等状态机枚举。 - Common 还包含 camera 切换、ray 创建、SDF primitive、船体模型 boat1/boat2/boat3/boat4、飞机、按钮、ASCII/2D 船图标、爆炸和文字绘制函数。 - Buffer A 保存状态：calcPosition() 更新船位置，calcRotation() 更新旋转，interaction() 处理拖拽摆船，validShot() 判断点击是否为合法射击，gameState() 推进回合状态。 - Buffer A 的 gameField() 维护棋盘格：摆船阶段写入船占用，射击阶段写入命中/未命中和时间；lastMove() 保存最近射击；buttons() 保存按钮状态。 - Buffer A 的 mainImage() 根据 fragCoord 的整数坐标决定当前像素代表哪条状态记录：船位置行、旋转行、交互行、棋盘格、游戏状态、最近射击、敌方命中计…

**独特亮点**

Shadertoy 没有常规内存时，可以把状态存在 feedback buffer 的固定行列里，并用 texelFetch() 当作结构化存储读写。；交互游戏可以把鼠标 ray 投到世界平面，再把命中点转成棋盘 cell。；复杂 SDF 模型可以先用 bounding box 筛候选，再只细算最近船体，避免每条 ray 都完整求所有船。；字体、按钮、爆炸和准星都能用 2D SDF/线段函数绘制，不需要额外 UI 框架。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader、#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...

**边界与注意**

- 强依赖鼠标交互和 buffer self-feedback，静态截图或单帧渲染无法验证完整玩法。
- 状态编码分散在多个固定行和宏里，可维护性比普通游戏代码差很多。
- 代码量很大，适合作为“shader 游戏工程案例”学习，不适合直接复用为生产游戏架构。

### #348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...

- 原站：https://www.shadertoy.com/view/lldGDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/lldGDr-_SH16C_Doom.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_doom_sector_engine）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、相机射线与解析几何求交、音频、鼠标、键盘与交互控制、SDF_Raymarching、键盘、鼠标、音乐 FFT、Hash_随机
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 13，keyboard 1，musicstream 1；预览 视觉可预览

**为什么读它**

这是一个把 Doom 式 2.5D 关卡、sector/sidedef 地图、实体系统、武器、敌人、门、HUD、地图和输入控制塞进 Shadertoy 的旗舰级游戏 shader。它的核心不是 SDF 场景，而是 Doom 风格的非 SDF sector trace：用墙段和 sector 拓扑决定玩家看到什么，再把实体、程序纹理、viewmodel 和 UI 合成成低分辨率游戏画面。

**做法拆解**

### 当前代码阅读 这是一个超大规模多 pass 互动游戏 shader，源码量远超普通视觉 demo。它支持方向键转向、WASD 移动、Space 射击、Enter/F 开门、Shift 奔跑、Alt 横移、L 鼠标视角、I 反转 Y、Tab 地图等输入。也就是说，它不仅画 Doom 风格墙面，而是在 shader 内实现了玩家、地图、门、敌人、武器、拾取、HUD、消息和胜负状态。 Common 层是全工程的 API。它定义键盘读取、byte packing、LoadVec4 / StoreVec4、地址映射、GameState_Read/Store，以及 Doom 式地图结构：Sector 负责地板高度、天花高度、光照和纹理编号；SideDef 负责墙段端点、长度、连接到哪个 next sector、上下中墙纹理和 flags。Map_Trace 不是 SDF raymarch，而是沿 sector/sidedef 拓扑穿行，判断 ray 何时撞到实墙、何时穿过 portal 到相邻 sector、何时命中上下墙或门。 Buffer A 承担静态数据页和部分动态地图状态。地图信息、sector、sidedef、实体出生点、字体、消息、纹理数据和加速网格都由函数写到指定像素。运行时还会更新门、动态 sector 高度和灯光。Buffer C 是主逻辑核心，读取键盘/鼠标，处理 game state、玩家移动、武器、开火、伤害、拾取、怪物 AI、火球、桶爆炸、碰撞、消息、死亡、重启和胜利。 实体系统同样被纹理化。一个 entity 会占用多行/多个 vec4，字段包括 id、类型、子类型、sector、位置、朝向…

**独特亮点**

用 Common 定义跨 pass 数据访问 API，避免每个 buffer 重写地址和 unpack 逻辑。；用 sector/sidedef 表达室内 2.5D 关卡，是 SDF 之外很重要的 shader 渲染路线。；Byte packing、固定地址和实体槽位结合，可以在 Shadertoy buffer 间维护复杂游戏状态。；关卡主体和 viewmodel 可以使用不同渲染范式：sector trace 负责空间，SDF 负责近景程序模型。；HUD、字体、消息、地图 overlay 也要当作系统设计，不要只在最终阶段临时画几行字。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#904 [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy...、#806 Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles...、#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...

**边界与注意**

- 本地自动截图没有验证到可玩画面，当前记录以源码阅读为准。
- 依赖键盘/鼠标交互和多 buffer 状态初始化，普通静态预览容易停在黑色或前端状态。
- 工程复杂度极高，不适合作为新手照抄模板，更适合作为“shader 内游戏引擎”拆解对象。

### #433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader

- 原站：https://www.shadertoy.com/view/ltdcW7
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltdcW7-_SH18_Humanimation_.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_humanimation_mocap_feedback）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、纹理采样、Bloom_Glow、法线_阴影_AO、可完整预览
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

[SH18] Humanimation 是一个用硬编码动作采样点驱动的 SDF 人形舞蹈 shader。它通过 Buffer A 解码 mocap pin 位置，Buffer B 用胶囊和球体拼出可读角色，再由 Image pass 添加 bloom、glow 和径向模糊。适合作为“无模型资源角色动画”“姿态 buffer”“SDF 胶囊骨架”的学习样本。

**做法拆解**

### 当前代码阅读 代码结构是 Common + Buffer A + Buffer B + Image。Common 定义 ROOT、hips、knees、ankles、spine、neck、head、shoulders、elbows、hands 等 pin 索引，并在注释里说明动画来自 Samba Dance FBX 采样后导出为代码。运行时没有加载模型文件，动作数据已经变成 buffer_a.glsl 里的整数数组。 Buffer A 是动画数据层。PINS_DATA_NUM 6020 保存采样帧，dec() 把 bit-packed 整数解码为坐标，mainImage() 只在低分辨率区域写入 pin 数据。它按 totsecs=716./30. 循环播放，用 fract(time/totsecs) 找到帧号，再在相邻采样点之间插值，最终把每个 pin 的当前位置写进 Buffer A。 Buffer B 是建模和光照层。pins(x) 从 Buffer A 读取关节点，sdHuman() 用头、脊柱、手臂、腿和脚掌的胶囊 SDF 组合人形，sdFat() 和 sdTrail() 提供体型变体和尾迹装饰。sdScene() 把房间、地面、墙面和人形合并，Raymarcher() 负责 sphere tracing，后续用 GetNormal()、AO()、softshadow() 和 EvaluateMaterials() 生成材质。macho、fatty、pompom、faceted、springs 等全局参数由时间分段驱动，形成多种舞台状态。 Image pass 是合成层。它采样 Buffer B，…

**独特亮点**

把骨骼或 mocap 关键点压缩成整数表，再在 buffer 中解码成实时姿态。；用少量 SDF 胶囊连接关节点，快速得到有动态可信度的人形。；把角色姿态、场景建模和后处理拆成不同 pass，方便调试和替换。；用时间分段驱动材质参数，让同一套几何产生多种风格变化。；用低分辨率 buffer 存结构化状态，避免每个像素重复解码整套动画。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#519 Fractal Explorer DOF / 交互式分形浏览器、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...

**边界与注意**

- 动作数据已经硬编码，适合学习“采样姿态驱动 SDF 角色”，不适合作为通用动画系统直接复用。
- 人体由胶囊和体块近似，轮廓可读但没有真实骨骼蒙皮、衣料或面部细节。
- Buffer A 的数组很长，代码阅读成本高；二次改动作需要回到采样/导出环节。

### #344 SDF Texture Font / 高价值的 SDF 字体参考

- 原站：https://www.shadertoy.com/view/llcXRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/llcXRl-SDF_Texture_Font.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sdf_texture_font_cc0）
- 技术标签：纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、Cubemap、纹理采样、抗锯齿
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个高价值的 SDF 字体参考。它不是只把字体贴到平面上，而是把字体 atlas 的 alpha distance field 用作三维距离函数，再把 G/B 梯度当成边缘法线修正。适合作为“字体贴图如何进入 raymarch 几何”的学习样例。

**做法拆解**

### 当前代码阅读 这是单 Image pass。iChannel0 是字体纹理，iChannel1 是 cubemap 反射环境。源码注释明确说明字体纹理通道含义：R 是普通抗锯齿字体，G/B 是距离场梯度，A 是 distance field。 核心路径是 SampleFontTex()、DistanceToObject() 和 RayTrace()。SampleFontTex() 把局部字符格坐标映射到 16x16 字体 atlas，并特殊替换中间一行字符来拼出 TexFont。DistanceToObject() 读取 alpha 距离场，并与一个厚度 box 做 matmax 交集，形成可 raymarch 的挤出文字。RayTrace() 建立绕场景缓慢摆动的相机，最多 march 160 步；命中后用 SDF 差分法估 normal，但在字体边缘会改用纹理 G/B 梯度来获得更平滑的侧面法线。 材质很直接：普通字体是偏蓝灰色，中间 TexFont 字样是黄色；反射来自 cubemap，最后 sqrt() 做近似 gamma。作者还在注释里说明，因为每个字符格之间的距离场不连续，斜视角下边缘可能有瑕疵，要彻底修复需要在字符边界暂停 raymarch。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b90…

**独特亮点**

字体 atlas 可以同时存储 coverage、distance 和梯度，分别服务 2D 显示、3D raymarch 和 normal 修正。；用 SDF 与 box 求交可以快速得到有厚度的挤出文字。；对字体边缘用纹理梯度替代空间差分 normal，可以减少低精度距离场带来的毛边。；第一秒展示 atlas，随后展示三维效果，是很适合教学/调试的呈现节奏。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#400 Ascii Art / 经典 bitmap-to-ASCII shader、#949 glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh...、#252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架

**边界与注意**

- 字符格之间的距离场不连续，斜角观察时会出现边缘伪影。
- 示例固定为 16x16 atlas 和 Latin-1/常用符号集合，换字体资源时要同步调整索引。
- 授权为 CC0，适合复用代码思想和本地实验，但仍应保留来源记录。

### #626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器

- 原站：https://www.shadertoy.com/view/mtKGDw
- 深读：[doc](../../../01-深读源文档/逐篇分析/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_shader_cnn_app）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、读 ShaderToy 工程、拆函数与调试、SDF_Raymarching、鼠标、纹理采样、体积渲染、可完整预览
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 12，texture 1；预览 完整可预览

**为什么读它**

Shadertoy 内的吊人游戏与手写字母识别器。它用 Buffer A 维护游戏状态和鼠标绘制输入，用 Buffer B/C/D 将 28x28 画布送入硬编码卷积网络、池化、全连接和 softmax，再由 Image pass 同时绘制游戏 UI、输入画布、预测结果和特征图可视化。适合学习 shader 内状态机、纹理化张量布局、GPU 上的最小神经网络推理和 GUI 绘制。

**做法拆解**

### 当前代码阅读 这是一个四 Buffer 加 Image 的 shader 内 CNN 应用。作者在 Image 注释里写明模型识别大写手写字母，输出 26 类；网络结构使用 4 个卷积层、两次 max pooling、一个 fully connected 层和 softmax/prediction。为了让每帧得到预测结果，作者把不同网络层拆在不同 buffer 的不同像素区域中计算。 Pass 结构可以这样读： - Common：定义难度 MAX_ATTEMPTS、40 个待猜单词字典、输入分辨率 28x28、各层 feature map 数量和输出尺寸。还用 font atlas 纹理和宏生成 UI 文本。 - Buffer A：保存吊人游戏状态和输入画布。顶部若干像素记录游戏状态、当前预测、当前单词长度、分辨率；倒数第二/三行保存隐藏单词和 26 个字母是否已尝试；其余区域累积鼠标笔迹。Try、Clear、手动点字母和 game over 都在这里更新。 - Buffer B：执行 CNN 的第 1 个卷积层、第 1 次 max pooling，以及第 4 个卷积层的一部分。权重直接硬编码成大量常数乘加，并在每层后用 ReLU。 - Buffer C：执行第 2/3 个卷积层和第 2 次 max pooling。它从前一 buffer 的 feature map 区域读取，再把结果写回自己的像素网格。 - Buffer D：执行 fully connected 层和 softmax。它先把 4x4x若干 feature map 展平成向量做全连接，再对 26 个类别做 exp 和归一化，并把最高置信预测…

**独特亮点**

用固定像素位置保存小型应用状态，例如游戏状态、点击锁、当前预测、分辨率哨兵和当前单词长度。；手写画布可以直接存在 buffer 中，鼠标按下时对邻近像素加笔刷强度，Clear 或 Try 时清空。；小型神经网络可以把权重硬编码为常数乘加，把 feature map 当作纹理中的矩形区域，用 texelFetch 精确读取。；Feature map 可视化不需要额外数据，只要把中间张量区域按比例裁出来，再用 palette 映射数值。；Shader 内 UI 可以用字体贴图 + 字符宏绘制按钮、标签和预测文本，比手写大量线段更可维护。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例、#907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...

**边界与注意**

- 模型权重硬编码在 GLSL 中，文件体积极大，维护和修改都不方便；它展示的是可行性，不是推荐的生产部署方式。
- 识别范围限制在大写字母，作者也说明模型对 I、D、V 等字母比较吃力。
- 推理和游戏都依赖多 buffer 读写顺序、鼠标输入和字体贴图；离线预览如果不模拟交互，只能看到默认状态。

### #907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架

- 原站：https://www.shadertoy.com/view/Xs2cR1
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xs2cR1-Super_Shader_GUI_98.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、键盘、鼠标、纹理采样、法线_阴影_AO、依赖外部媒体、依赖键盘_鼠标交互
- Pass/Input：pass buffer 1，common 1，image 1；input texture 4，buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pass 合成背景、图片窗口和控件界面。

**做法拆解**

### 当前代码阅读 Common 定义 UI 数据地址和控件 ID。Buffer A 是整个 UI 系统的核心，既负责状态存储，也负责绘制控件。它把 bool、float、color、window rect、active control、mouse state 等写进 iChannelUI 的特定像素地址，使用 StoreVec4/LoadVec4 做持久化。每一帧从 mouse 和上一帧 UI buffer 读状态，再根据控件交互更新数据。 Buffer A 内部实现了大量 UI 基础设施：矩形和边框绘制、位图字体排版、窗口拖动/关闭/最小化/缩放、按钮、复选框、横纵滑块、滚动条、scroll panel、HSV 颜色选择器、窗口层合成和 shadow。Image pass 读 UI buffer，把背景色或背景图片作为底，再用 UI_Compose 合成窗口像素。如果像素属于图像窗口，则按窗口内坐标采样外部图片或纹理，并受亮度/颜色控件影响。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。 学习说明： 一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pass 合成背景、图片窗口和控件界面。 学习要点： - 这是 s…

**独特亮点**

Shadertoy buffer 可以当作小型状态数据库，用固定像素地址保存 UI 状态。；交互控件要拆成数据层、事件处理、绘制层和最终合成层，否则复杂 UI 很快失控。；窗口像素可用负 alpha 编码额外语义，如窗口 ID、窗口内坐标和 shadow 值。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例、#604 Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh...、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...

**边界与注意**

- 这是工程演示型 shader，代码量大且高度专用，复用前需要先抽出 UI 子系统。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #913 Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo...

- 原站：https://www.shadertoy.com/view/Xs3XW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xs3XW4-Commodore_64.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_c64_basic_keyboard）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、读 ShaderToy 工程、拆函数与调试、键盘、CRT_Glitch_扫描线、依赖键盘_鼠标交互、仅视觉预览、反馈 Buffer、多 Pass 管线
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个在 Shadertoy buffer 中实现的简化 Commodore 64 BASIC。Buffer A 同时保存字符屏幕、光标、程序行、解析状态和键盘输入；Image pass 用内置 8x8 字模和 C64 调色板渲染蓝底终端。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的键盘交互模拟器。Buffer A 是核心状态机和字符显存。每个屏幕字符 texel 存 vec4(char, fg, bg, extra)；第 0 行 40 以后的位置存 CURSOR 和 STATE 等元数据。init_screen() 初始化 C64 标题和 RAM 文本；putc()、NL()、copy()、memcpy() 管理字符写入、换行、滚动和复制。 解析器支持极简 BASIC：parse() 识别 LIST、RUN、GOTO、PRINT、行号存储、空行删除和语法错误。STATE_LISTING 逐行输出存储程序；STATE_RUNNING 逐行执行并支持 ESC break；普通 ready 状态读取 keyboard texture，把按键转为 C64 字符，Enter 后解析当前行，Backspace 做行内删除。Buffer A 还处理光标闪烁和滚动。 Image pass 是显示层。font2() 把 0..126 字符的 8x8 bitmap 写成十六进制字模，font() 支持反色字符，colors() 给出 C64 palette。mainImage() 把屏幕映射成 40x20 字符网格，再按当前像素所在的 8x8 字模位选择前景/背景色。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buf…

**独特亮点**

shader buffer 可以当字符显存和状态内存使用，不只是图像历史。；小型解释器可拆成显存、输入、解析、状态机和渲染 pass。；将 8x8 字模硬编码为 bitfield，可不依赖字体纹理。；用同一 buffer 存屏幕区和 metadata 区，是 Shadertoy 小系统常见模式。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader、#859 vt220 coding at night edition / 复古 VT220 夜间编码 shader、#124 Shadertext proportional spacing / 无纹理比例间距 SDF 字体 shader

**边界与注意**

- BASIC 解析非常有限，只覆盖 LIST/RUN/GOTO/PRINT/行号等少量命令。
- 强依赖 keyboard texture，本地预览需要键盘输入支持。
- 没有真实 C64 CPU/内存/硬件模拟，重点是交互终端和怀旧视觉。

### #16 Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy...

- 原站：https://www.shadertoy.com/view/3lKyDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/3lKyDR-Marble_Marcher_SE.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、Cubemap、键盘、鼠标、纹理采样
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 7，texture 2，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。

**做法拆解**

### 当前代码阅读 common.glsl 集中定义几何、颜色编码、PBR 和关卡基础函数。de_fractal、de_marble、mengerFold、boxFold 等距离估计函数负责 Marble Marcher 的分形平台和球体碰撞；pathtrace、ggxSample、fresnel、HenyeyGreenstein 表明渲染层包含路径追踪/PBR 采样。 Buffer A 更像输入和物理状态层，包含 PhysicsIteration、KeyPressEvent、LoadLevel。Buffer B/C 负责渲染缓存、相机或时间积累，Image pass 做菜单、文字和最终输出。它是“游戏状态 + 分形 SDF + path tracing + UI”的多 buffer 工程。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：空间重复、镜像、折叠与分形距离估计、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。 学习说明： 一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。 学习要点： - 复杂交互 shader 可以把状态、物理、渲染和 UI 分到不同 buffer。 - 距离估计函数不仅能渲染分形，也能给游戏碰撞和关卡逻辑服务。 - 菜单文字可以直接…

**独特亮点**

复杂交互 shader 可以把状态、物理、渲染和 UI 分到不同 buffer。；距离估计函数不仅能渲染分形，也能给游戏碰撞和关卡逻辑服务。；菜单文字可以直接用 shader 字体绘制，不必依赖 DOM。；路径追踪和 cubemap 资源能让抽象分形平台获得更强材质感。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#519 Fractal Explorer DOF / 交互式分形浏览器、#83 Aurora Explorer [re] / 交互式体积分形探索 shader、#467 Wythoff explorer / Wythoff 构造交互探索器、#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...

**边界与注意**

- 当前截图只覆盖菜单态，真正关卡玩法还需要交互录制或多帧验证。
- 多 buffer 状态依赖键盘和历史帧，静态文档无法完整证明稳定性。
- 代码体量大，适合做深度案例，不适合作为普通生成模板直接复制。

### #620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...

- 原站：https://www.shadertoy.com/view/MtcGDH
- 深读：[doc](../../../01-深读源文档/逐篇分析/MtcGDH-_SH16C_Voxel_Game.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voxel_game_engine）
- 技术标签：体素、网格遍历与离散空间、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、曲线_线段距离、SDF_Raymarching、体素_网格遍历、键盘、鼠标
- Pass/Input：pass buffer 4，image 1；input buffer 14，keyboard 2，musicstream 1，texture 1；预览 视觉可预览

**为什么读它**

一个在 Shadertoy 多 pass 中运行的微型 Minecraft-like 体素引擎。Buffer A 保存玩家输入、物理和选择状态，Buffer B 在二维反馈纹理里生成和维护三维 voxel 世界与光照，Buffer C 生成方块纹理图集，Buffer D 用 DDA raycasting 渲染方块世界，Image pass 叠加物品栏 GUI。适合学习 GPU 体素存储、反馈 buffer 游戏状态、DDA 光线步进和 shader 交互原型。

**做法拆解**

### 当前代码阅读 这是 Image + Buffer A + Buffer B + Buffer C + Buffer D 的完整微型 voxel game engine。它没有传统模型资源；世界、方块、纹理、光照、玩家状态和 GUI 都在 GLSL 中维护。外部输入主要是键盘通道、一个 texture、反馈 buffer 和 musicstream。 Buffer A 是玩家与游戏状态层。源码用 var(name, x, y) 风格的固定像素变量保存 _pos、_angle、_mouse、_vel、_pick、_pickTimer、_renderScale、_selectedInventory、_flightMode、_sprintMode、_time 等状态。键盘输入覆盖 WASD、跳跃、飞行、疾跑、物品栏选择、破坏/放置和渲染缩放。这个 pass 还处理玩家速度、重力、碰撞、视角、方块拾取、放置/破坏计时和世界加载范围。 Buffer B 是体素世界存储和更新层。它把三维 chunk / voxel 坐标 swizzle 到二维 texture storage 中：世界坐标先转为 chunk 坐标和 chunk 内坐标，再通过 voxToTexCoord 映射到 RGBA buffer 的像素。每个 voxel 被编码为 id、sunlight、torchlight、hue 等信息。overworld 使用 simplex noise 生成地形高度和方块类型；如果 chunk 超出加载范围或第一帧初始化，就生成新的地形块。玩家在 Buffer A 中产生的 _pick 修改也会在这里应用：破坏方块、放置当…

**独特亮点**

三维体素世界可以映射到二维反馈 texture，关键是稳定的 chunk swizzle 和 voxel-to-texcoord 编码。；交互 shader 中，玩家状态、世界状态、材质生成、主渲染和 GUI 应分 pass 处理。；体素 DDA 比 SDF raymarch 更适合方块世界，因为它天然沿网格推进并返回命中面。；光照传播可以在反馈 buffer 中逐帧迭代，先做局部近似，再逐步改善稳定性。；程序纹理图集能让方块世界有材质差异，同时避免依赖外部贴图集。；本地 viewer 调试复杂多 pass 游戏时，应保存中间 buffer，而不只看最终 Image。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#882 Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader

**边界与注意**

- 本地预览目前只看到 GUI，缺少完整世界画面；后续需要足够多帧 warm-up、键盘/鼠标输入仿真和 buffer 尺寸校验。
- 体素世界受 Shadertoy buffer 大小限制，是局部加载和半持久化世界，不是无限开放世界引擎。
- 光照传播是 shader 环境下的近似迭代，适合展示概念，但与完整游戏引擎的 chunk 光照、存盘和多线程更新差距很大。

### #806 Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles...

- 原站：https://www.shadertoy.com/view/wtS3W3
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtS3W3-Sunset_Drive_Unlimited.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、键盘、音乐 FFT、Sound Pass 合成声音、纹理采样
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 6，texture 3，keyboard 1，musicstream 1；预览 视觉可预览

**为什么读它**

一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数、色差、桶形畸变和音乐氛围。

**做法拆解**

### 当前代码阅读 这是 Image + Common + 四个 buffer 的多 pass 作品。Buffer A 维护游戏状态，读取 keyboard 和自身反馈，记录 splash/game 状态、玩家横向位置、速度、距离、分数、高分、碰撞和 coin 信息。Buffer B 是主 3D 场景，负责 raymarch 道路、线框地形、玩家车、对向车、coin、雾和 bloom 贡献。Buffer C 负责字体纹理 UI、标题、分数、高分和 blur。Buffer D 做最终后期，包括 barrel distortion、chromatic aberration、ACES/tone mapping 和边缘处理；Image pass 读取 Buffer D，并可受 musicstream 影响。 源码注释把它定位为 retro futuristic game and animation，是 Brick Driver/80s raymarching 一类作品的延伸。它的价值不只在画面，而在 Shadertoy 限制下把“状态机 + 输入 + 关卡滚动 + UI + 后期”拆成可运行管线。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、风格化插画、海报、笔触与非真实感渲染。难度 5，定位：综合案例。 学习说明： 一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘…

**独特亮点**

Buffer A 可作为小型游戏状态内存，配合 keyboard 输入实现开始、移动、碰撞和高分。；游戏 shader 应把状态、场景、UI、后期分 pass，避免一个 Image pass 承担所有逻辑。；80s/synthwave 风格主要靠低地平线透视、网格地形、强 bloom、紫橙配色和色差后期一起完成。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#904 [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy...、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...

**边界与注意**

- 依赖键盘、反馈 buffer、三张纹理和 SoundCloud musicstream；静态截图只能验证标题态。
- 源码/metadata 显示 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并包含音乐来源信息，不能简单当成无约束训练素材。

### #838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo

- 原站：https://www.shadertoy.com/view/XdcGWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdcGWS-Shader_Rally.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、键盘、鼠标、纹理采样
- Pass/Input：pass buffer 3，image 1；input buffer 7，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个完整的 shader 车辆物理/拉力驾驶 demo。它用缓冲纹理保存刚体和轮胎状态，实时积分悬挂、碰撞、驱动和打滑，再用 raymarch 渲染地形、车辆、轮胎痕迹和后期，支持键盘驾驶与相机控制。

**做法拆解**

### 当前代码阅读 这是多 pass 车辆物理 demo。Buffer A 保存车辆、刚体、轮胎、相机等状态，包含四元数、动量、力、碰撞、悬挂和轮胎力。BodyIntegrate 将力和力矩积分为线动量/角动量，BodyCollideShapeSphere 用球形采样点处理车体与地形碰撞，WheelUpdate 计算悬挂压缩、轮胎接触、驱动力、侧向力和打滑。 Buffer B 更新轮胎轨迹。Buffer C 是 HDR 主场景渲染，包含地形 SDF、车体 SDF、raymarch、阴影、AO、点光、轮胎轨迹和天空；Image pass 再做景深、tonemap、vignette、color grade 和 gamma。它本质上是一个写在 shader 里的小型越野车游戏。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。 学习说明： 一个完整的 shader 车辆物理/拉力驾驶 demo。它用缓冲纹理保存刚体和轮胎状态，实时积分悬挂、碰撞、驱动和打滑，再用 raymarch 渲染地形、车辆、轮胎痕迹和后期，支持键盘驾驶与相机控制。 学习要点： - 多 pass 可把 shader 从“画面程序”扩展成带持久状态的小游戏；Buffer texel 就是状态内存。 - 刚体状态适合拆成位置、四元数、线动量、角动量、轮胎状态和派生矩阵，固定地址读…

**独特亮点**

多 pass 可把 shader 从“画面程序”扩展成带持久状态的小游戏。；刚体状态适合拆成位置、四元数、动量、角动量和派生矩阵。；轮胎模型至少要包含悬挂压缩、接地点速度、驱动力和侧向限制。；物理缓冲和渲染缓冲分离，便于调试车辆行为。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#519 Fractal Explorer DOF / 交互式分形浏览器

**边界与注意**

- 代码体量很大，复用前应先拆成物理、地形、渲染和后期模块。
- 本地截图只能说明默认状态，不能验证驾驶手感。
- 车辆物理是 shader hackery，适合演示，不等同于专业车辆模拟。

### #860 Candy Crush / 把完整 Candy Crush 式消除游戏塞进 Shadert...

- 原站：https://www.shadertoy.com/view/XdtSDH
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdtSDH-Candy_Crush.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_match3_buffer_game_musicstream_metadata）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿、Cubemap、纹理采样、反射_折射_Fresnel、可完整预览、依赖外部媒体
- Pass/Input：pass buffer 3，image 1；input buffer 9，cubemap 1，musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个把完整 Candy Crush 式消除游戏塞进 Shadertoy 多 pass 的案例。它用 Buffer A 当游戏内存和状态机，Buffer B 并行检测横纵匹配，Buffer C 聚合全局匹配结果，Image pass 绘制糖果、棋盘、背景和 UI。适合学习 Shadertoy 中如何用反馈 buffer 做交互游戏、棋盘逻辑和小型状态机。

**做法拆解**

### 当前代码阅读 这是 Image + Buffer A + Buffer B + Buffer C 的多 pass 交互 shader。它没有模型资源，糖果、棋盘、背景和 UI 都由 GLSL 程序绘制；外部输入主要是背景纹理、cubemap 反射和 musicstream。 Buffer A 是整套游戏的内存和状态机。常量把棋盘设为 xCells = 10、yCells = 8，然后用 buffer 的固定像素区域保存结构化数据：mCellId 存每个格子的糖果类型、id 和透明度，mCellPos 存动画位置、起始时间和持续时间，mState 存状态、分数、步数、目标、胜负时间，mSelected0 / mSelected1 存玩家选中的两个格子，mMouse 存鼠标历史，mLerp 存动画插值参数。换句话说，它把 Shadertoy 的 RGBA buffer 当成一张小型游戏内存表。 Buffer A 的状态机很完整： 1. 初始化阶段生成棋盘、分数、步数和目标，并让糖果从上方落下。 2. Idle 阶段读取鼠标，把点击位置映射到棋盘格。 3. Switch 阶段交换相邻两个糖果，并等待匹配检测结果。 4. 如果没有匹配，进入 Switch Back，把糖果交换回去并返还步数。 5. 如果有匹配，进入 Killing，用 alpha 和爆炸效果淡出命中的糖果。 6. Refill 阶段把上方糖果下落，顶部生成新糖果。 7. 连锁匹配会继续 Kill / Refill，直到棋盘稳定，再回到 Idle 或进入胜负结束。 Buffer B 负责局部匹配检测。它对每个棋盘 cell 向左右/上下查找同类糖果，…

**独特亮点**

反馈 buffer 可以作为结构化内存，适合保存棋盘、粒子、简单实体、分数和输入历史。；复杂交互 shader 应把逻辑 pass 和绘制 pass 分开，Image pass 只负责表现会更容易维护。；局部匹配检测适合并行写入中间 buffer，全局决策再用聚合 pass 完成。；动画状态最好保存起点、终点、开始时间、持续时间，而不是每帧只保存当前位置。；对小游戏来说，UI 也是 shader 表现的一部分；文字、面板和背景需要和游戏状态同源，而不是外部 DOM。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#806 Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles...、#909 [SH17B] Pixel Shader Dungeon / 这是一个完整的 shader 回合制地牢游戏、#8 GRIS Pause Menu / 键盘驱动的极简暂停菜单

**边界与注意**

- 本地 renderer 目前没有跑出完整棋盘，后续需要多帧 warm-up、固定鼠标输入回放和 buffer 尺寸检查。
- 这种设计对 Shadertoy 的反馈 buffer 语义很敏感，移植到 WebGL/Three.js 时要显式管理 ping-pong 纹理和初始化顺序。
- Buffer C 的全局扫描在小棋盘上合理，但扩展到大规模棋盘或更复杂规则时需要更系统的 GPU reduce 设计。

### #904 [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy...

- 原站：https://www.shadertoy.com/view/XltGDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/XltGDr-_SH16C_Contra.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_contra_sprite_game）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、键盘、音乐 FFT、色散_RGB Shift、CRT_Glitch_扫描线
- Pass/Input：pass buffer 4，image 1；input buffer 7，keyboard 1，musicstream 1；预览 视觉可预览

**为什么读它**

这是一个把 Contra 横版动作游戏压进 Shadertoy 的多 pass 作品。它用 Buffer A 的固定像素保存玩家、敌人、子弹、Boss、桥和关卡状态，用 keyboard 驱动移动、跳跃、趴下、潜水和射击，用三个渲染 buffer 分层绘制背景、角色、特效和 UI，最后在 Image pass 加 CRT 后期。学习价值主要在“如何在没有脚本运行时、没有外部 sprite 图集的 GLSL 环境里搭一个 2D 游戏循环”。

**做法拆解**

### 当前代码阅读 这是一个完整横版动作游戏，而不是单 pass 视觉 demo。Buffer A 是核心状态机，固定 texel 被当作小型 ECS 表使用：txPlayer 存位置和跳跃信息，txPlayerState 存站立/趴下/跳跃/落水等动作状态，txPlayerDir 存朝向和无敌时间，txPlayerWeapon 存武器、冷却、射速和子弹数量，后面还有相邻 texel 用于士兵、狙击手、玩家子弹、敌方子弹、爆炸、命中、炮台、道具、Boss 核心/炮管/子弹、桥和 txGameState。 每一帧 Buffer A 先从上一帧读取这些 texel，再读取键盘方向、A/Q 射击、S/W 跳跃。角色逻辑会根据当前是否在水中、是否趴下、是否跳跃、是否落下、是否碰撞桥面或地形来更新动作；相机在玩家过屏幕中线后滚动；射击逻辑会检查现有玩家子弹槽位，找到空槽后写入新子弹；敌兵、狙击手、炮台和 Boss 也按固定槽更新。碰撞不是黑盒物理，而是显式的矩形/点测试：玩家子弹打敌人、敌人子弹打玩家、玩家拾取道具、Boss 部件受击、桥爆炸等都写在状态更新器里。 Buffer B/C/D 把游戏画面拆成传统 2D 游戏管线。Buffer B 更偏背景和大场景，例如丛林、桥、岸线、Boss 场景底层；Buffer C 绘制人物、敌兵、炮台和动作 sprite，源码里有大量 SpriteBill*、SpriteSoldier、SpriteSniper、SpriteTurret、SpriteWaterCircle 这类手写像素函数；Buffer D 继续叠加子弹、爆炸、道具、生命、Stage / Game Over / Vic…

**独特亮点**

用固定 texel schema 做状态表，适合少量实体、固定槽位、强演示性质的 Shadertoy 游戏。；子弹和敌人可以用 slot pool 管理：每帧扫描空槽、写入新实体、死亡后清空槽。；手写 sprite 函数能完全摆脱贴图依赖，但要把局部坐标、透明度和动画帧设计清楚。；背景、实体、特效、UI、后期按 pass 分层，能避免大型 shader 变成一个不可读的 Image pass。；CRT、像素化、色差等显示效果放在最后一层，便于在教学中单独开关对比。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...、#806 Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles...、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo

**边界与注意**

- 当前本地样张不可信，离线工具需要注入 Space/方向/射击等输入并连续跑多帧。
- 固定 texel 布局很适合比赛作品，但不适合频繁扩容的通用游戏框架。
- 程序化 sprite 的维护成本高，换皮或新增动画不如贴图工作流直观。

### #909 [SH17B] Pixel Shader Dungeon / 这是一个完整的 shader 回合制地牢游戏

- 原站：https://www.shadertoy.com/view/Xs2fWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_shader_dungeon_game_preview_gap）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、音频、鼠标、键盘与交互控制、键盘、音乐 FFT、纹理采样、体积渲染、依赖音频
- Pass/Input：pass buffer 4，image 1；input buffer 12，keyboard 1，musicstream 1，texture 1；预览 视觉可预览

**为什么读它**

这是一个完整的 shader 回合制地牢游戏。它把游戏状态编码进反馈 buffer 的少量 texel，用 Buffer A 更新规则和敌人回合，用 Buffer B 保存可变化地图，用 Buffer C/D 绘制背景和前景 sprite，最后在 Image pass 合成 fog-of-war、血条、经验、钥匙和日志。它的亮点不是某一个渲染公式，而是把“状态机、地图、AI、sprite、UI”压进 Shadertoy 多 pass 体系。

**做法拆解**

### 当前代码阅读 这个 shader 的设计非常像一台用 fragment shader 搭出来的小型游戏机。四个 buffer 分别承担游戏状态、地图、背景 sprite、前景 sprite，Image pass 做最终合成和 UI。 Buffer A 是主游戏循环和存档层。GameState 结构包含 tick、HP、level、XP、钥匙数量、玩家位置、动画帧、朝向、当前状态、敌人数组、日志数组等。LoadState 和 SaveState 把这些字段读写到固定 texel，例如玩家核心状态放在 (0,0) 附近，敌人和日志占用后续小块区域。由于 Shadertoy buffer 能反馈上一帧，像素就变成了存档槽。 回合制逻辑也在 Buffer A。方向键触发移动，走向敌人时不是移动而是攻击；撞墙会跳过一回合；踩陷阱会扣血；拾取食物、药水、钥匙会更新状态；进入楼梯会切换下一层。敌人更新由 UpdateEnemies 处理：死敌给经验，活敌会朝玩家靠近，接近时攻击。SpawnEnemies 根据玩家附近的 spawner 位置刷出敌人，UpdateLog 管理飘字和事件日志寿命。 Buffer B 是地图层。它用 packed integer 和位运算生成 tile / item 信息，再根据玩家行为更新地图：拿走道具、打开锁门、触发陷阱、敌人死亡留下尸体等。地图不是每帧纯静态重算，而会根据游戏状态逐步改变。 Buffer C 绘制背景世界，包括地板、土、水、木头、墙、门、楼梯、钥匙、食物、药水、陷阱、苔藓、尸体等 tile sprite。Buffer D 绘制前景角色，包括玩家头部/身体/走路/攻击帧，老…

**独特亮点**

用 feedback buffer 的固定 texel 保存 GameState，可以在纯 shader 中实现存档式状态机。；回合制规则比连续物理更适合 Shadertoy，因为每次输入只修改有限字段。；地图数据和 sprite 渲染分离，可以让 tile 既是玩法数据又能被不同绘制层复用。；背景 sprite、前景 sprite、UI 合成分 pass 后，复杂小游戏仍然能保持结构清晰。；文字、血条、经验条和日志是 shader 游戏可玩性的关键，不应只关注画面主体。；交互预览需要注入键盘输入并录制多帧，静态首帧通常无法展示游戏内容。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...、#604 Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh...

**边界与注意**

- 本地自动预览还没复现完整可玩画面，需要键盘输入、feedback warm-up 和正确音乐/纹理输入。
- 它借鉴 Pixel Dungeon 的玩法和视觉语言，教学中应强调机制学习，不应把它当作完全原创商业素材。
- 大量状态被手工编码到 texel，扩展实体数量或规则会快速增加维护成本。

### #10 GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader

- 原站：https://www.shadertoy.com/view/3dlSzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/3dlSzs-GLSL_Auto_Tetris.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_keyboard_slow_preview）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、键盘、鼠标、依赖键盘_鼠标交互、本地预览异常待排查、仅视觉预览、反馈 Buffer
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，keyboard 1；预览 视觉可预览

**为什么读它**

GPU framebuffer Tetris 状态机 shader。它把每个 Tetris 棋盘压成 bit-packed buffer 数据，用 Buffer A 更新游戏逻辑、Buffer B 处理键盘/鼠标输入，Image pass 同时显示主棋盘和大量小棋盘，是学习多 pass feedback、键盘输入和 shader 状态编码的工程样本。

**做法拆解**

### 当前代码阅读 这是一个把 Tetris 逻辑和 UI 都写进 GLSL 的多 buffer 工程，结构为 Common + Buffer A + Buffer B + Image。 关键路径： - common.glsl 定义棋盘大小 msize=10x22、动作编码、AI 数量、速度、方块形状数组、bit packing 和数字字体。 - 2022 版默认启用 use_uint_map，用 7 个 uint 保存 220 bit 棋盘，而不是老版本 int array。 - Buffer A 是核心游戏状态更新：load_mapbits() 解包棋盘，block_byid() 装载当前方块，check_block_at() 判断碰撞，delete_line_at() 清行，player_AI_logic() / data_action() 执行玩家或 AI 动作。 - Buffer B 是 UI 和输入控制层：从 keyboard texture 读取方向键，生成 left_l/right_l/down_l/rotate_l，同时处理鼠标滚动、选中棋盘和 reset。 - Image pass 读取两个 buffer，把中央大棋盘和左右小棋盘画出来；board_box()、lines()、PrintInt() 负责棋盘格、方块和编号。 这个 shader 的价值不在视觉特效，而在“把大量小状态机并行塞进 framebuffer”的工程方法。它适合归入 interaction-game-ui、multi-pass-feedback 和 shader-as-compute 参考。 Pass 结构如下： | P…

**独特亮点**

小型离散状态可用 bit packing 写进 uint 或 RGBA 像素，减少 framebuffer 占用。；把逻辑动作和执行动作分层编码，能避免不同 pass 同时读写同一部分状态时互相污染。；复杂交互 shader 要给初始化留足帧数；本地截图需要约 20 秒才稳定显示。；游戏 UI 可以完全由 SDF box、bitmap font 和 buffer 状态绘制，不依赖 DOM。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#556 Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma...、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader

**边界与注意**

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到项目时要按限制处理。
- 默认 #define no_AI，完整 AI/BOTS 运行需要改 Common 宏并承受更长编译时间。
- 依赖 keyboard 和 mouse，自动截图只能验证默认运行状态，不能代表真实可玩性。

### #64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...

- 原站：https://www.shadertoy.com/view/4dKXDG
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dKXDG-Crossy_Penguin_MIGJRV_.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_crossy_sdf_game）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、SDF_Raymarching、键盘、音乐 FFT、纹理采样、Hash_随机
- Pass/Input：pass buffer 2，image 1；input buffer 4，texture 2，keyboard 1，musicstream 1；预览 视觉可预览

**为什么读它**

这是一个把 Crossy Road 类型玩法改写成 Shadertoy 多 pass 游戏的作品。它用少量 buffer texel 保存玩家、分数、随机种子和状态机，用程序化 lane 生成雪地、冰路、水道、树、浮冰和移动危险物，用 tile-aware SDF raymarch 渲染等距低多边形世界，再由 Image pass 叠加标题和游戏 UI。学习价值在于“如何让一个 endless tile game 的逻辑结构和 SDF 场景结构保持一致”。

**做法拆解**

### 当前代码阅读 这是一个完整交互游戏而不是单纯 raymarch 画面。Buffer A 负责状态更新，用 kTexState1 到 kTexState5 的几个 texel 保存游戏状态：当前是标题/游戏中/死亡/重启、状态计时、随机种子、当前格与下一格坐标、移动计时、当前旋转与目标旋转、视觉坐标、死亡原因、分数和 framebuffer scale。LoadState / StoreState 把这些结构化字段映射到 buffer 像素，GameSetState、GameRestart、GameUpdate 再根据键盘和 tile 行为推进状态机。 程序化关卡以 lane/chunk 方式生成。GetSceneTileIndex(z) 把前进方向分成每 5 格一组的 chunk，再用噪声纹理和随机种子决定这一段是雪地、冰路还是水道。GetSceneTileBehaviour(loc) 把视觉 tile 转换成玩法语义：雪地里随机树木是 obstacle，水面上只有移动浮冰可站，否则是 water death，冰路上横向移动的 sled 是 hazard，超出道路宽度则是 out-of-screen。这样渲染和玩法共用一套 tile 坐标，但“看起来是什么”和“能不能站”被清晰分开。 Buffer B 是低分辨率等距场景渲染。它用 SDF/box 拼出企鹅、树、雪块、冰面、水面、雪橇和环境，Raymarch 采用正交等距相机，并且是 tile-aware：ray 接近 z 方向 tile 边界时会限制步长，避免一次跨过不同 tile 的 SDF 变化。后面接材质、AO、阴影、直接光和间接光。Image pa…

**独特亮点**

先定义固定 texel schema，再写 LoadState / StoreState，大型交互 shader 才能读得懂。；程序化 endless lane 要同时输出视觉类别和玩法行为，避免渲染和碰撞各写一套随机逻辑。；移动平台需要把玩家坐标纳入 tile 速度场，而不是只在死亡检测里判断是否安全。；SDF 低模物体适合格子化、等距、玩具感世界，box / capsule / sphere 组合就能覆盖大部分对象。；Tile-aware raymarch 可用于任何“分块条件 SDF”场景，减少跨 tile 步进造成的漏检。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#904 [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy...、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader

**边界与注意**

- 本地预览编译失败，当前视觉判断以缩略图和源码结构为准。
- 游戏依赖 keyboard、buffer feedback 和 musicstream，批量截图工具难以覆盖真实交互体验。
- SDF raymarch 对这类小场景很有表现力，但性能和兼容性不如常规 mesh/instancing 管线稳定。

### #396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库

- 原站：https://www.shadertoy.com/view/lslXW8
- 深读：[doc](../../../01-深读源文档/逐篇分析/lslXW8-2D_Vector_Graphics_Library.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_public_domain）
- 技术标签：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、鼠标、纹理采样、抗锯齿
- Pass/Input：pass common 1，image 1；input texture 2；预览 完整可预览

**为什么读它**

Cairo 风格 GLSL 2D 矢量绘图库。它在 fragment shader 中维护绘图上下文、路径距离场、渐变/纹理 source、抗锯齿 stroke/fill、变换栈和查询接口，用一个 demo 展示图表、文字、圆角矩形、曲线和发光形状。

**做法拆解**

### 当前代码阅读 Common tab 是库主体，开头列出公开 API：set_source_* 设置颜色、渐变或纹理源；set_line_width、set_blur、premultiply_alpha、depth_test 控制绘制状态；circle、ellipse、rectangle、rounded_rectangle、grid、rings、move_to、line_to、curve_to、close_path 负责 path 构造；fill、stroke、stroke_isolines 输出结果；save/restore、translate/rotate/scale/transform 提供上下文变换。 内部 Context 保存当前像素位置、query 位置、shape 距离、clip、scale、line width、blur、source、path 起点/终点、blend mode 和 depth。库通过 SDF/距离场方式累积当前路径，再根据 fill/stroke 的距离和像素宽度做抗锯齿。in_fill 和 in_stroke 让 demo 能根据鼠标/查询点改变颜色，形成 hover 式反馈。 Image tab 的 paint 是用法示例：清屏渐变、画 grid、画 1D/2D graph、填充椭圆和圆、描边、画模糊阴影、保存/恢复变换后绘制发光五边形、使用纹理和渐变填充圆角矩形、绘制盾牌形贝塞尔路径，最后用字体纹理画字母表。 ### 教学拆解建议 - 在手册里新增“工具库型 shader 如何阅读”的说明：先看 Common API，再看 Image demo。 - 把 Context…

**独特亮点**

用 SDF/path distance 统一表示 fill、stroke、blur 和 hover 查询。；把绘制状态集中到 Context，GLSL 里也能模拟 retained drawing API。；save(ctx) / restore(ctx) 宏能让局部变换不污染后续图形。；图表可以通过函数值和数值梯度转成距离场后直接 stroke/fill。；字体可作为纹理 atlas 输入，和矢量形状共用同一套 source/blend 管线。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#400 Ascii Art / 经典 bitmap-to-ASCII shader、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果、#611 runes / 程序符文生成 shader

**边界与注意**

- 库作者声明主体发布到 public domain，但源码也说明部分 estimator 来自其他 shader，具体片段仍需按注释核对。
- 这是 immediate-style fragment 绘制库，不适合大量独立对象的复杂 UI 状态管理。
- 字体和纹理填充依赖外部 texture 输入。

### #556 Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma...

- 原站：https://www.shadertoy.com/view/Ms3XWN
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms3XWN-Pacman_Game.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pacman_game_cc_by_nc_sa）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、2D SDF 图形、键盘、CRT_Glitch_扫描线、体积渲染
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，keyboard 1；预览 视觉可预览

**为什么读它**

一个在 Shadertoy 多 pass 中实现的完整 Pacman 小游戏。Buffer A 把地图、角色、幽灵、得分和生命都编码在纹理像素状态里并逐帧更新；Buffer B 用 SDF 绘制迷宫和角色；Image pass 对游戏画面做 CRT 扫描线和荧幕滤镜。

**做法拆解**

### 当前代码阅读 Common 定义所有状态纹理地址：Pacman 位置、下一移动方向、剩余点数、游戏状态、四个幽灵位置、模式、生命数和地图 cell 区域。Buffer A 是游戏逻辑和持久状态。它用宏把 31x31 左右对称地图编码进整数表，loadValue/storeValue 在纹理像素里读写状态，mainImage 只计算数据区域，处理 reset、按键输入、Pacman 移动、吃点、幽灵移动、碰撞、生命和 game over。 Buffer B 是较干净的 2D 渲染 pass：drawMap 根据 cell 类型画墙、点和能量球，drawPacman 用圆形 SDF 加随时间开合的嘴，drawGhost 用圆/盒组合和波浪底边画幽灵，drawScore 通过整数 LUT 画数字。Image pass 再把 Buffer B 结果经过 Timothy Lottes 风格 CRT 后处理：扫描线、mask、Gaussian horizontal taps、线性/sRGB 转换，做出街机屏幕质感。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。 学习说明： 一个在 Shadertoy 多 pass 中实现的完整 Pacman 小游戏。Buffer A 把地图、角色、幽灵、得分和生命都编码在纹理像素状态里并逐帧更新；Buffer B 用 SD…

**独特亮点**

小游戏可以把状态机编码进低分辨率 buffer，每个像素相当于一个变量或地图单元。；宏编码静态地图非常节省外部资源，左右对称地图还可只写半边。；SDF 角色绘制适合 Pacman 这类几何简单、需要平滑缩放的 2D 游戏。；把逻辑 pass、渲染 pass、CRT pass 分离，是 ShaderToy 游戏结构的好范例。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader、#654 Procedural Swords / 完整的像素剑生成管线

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不适合直接纳入可训练/商用语料；可作为本地学习和理解文档。
- 键盘交互和历史 buffer 对预览器支持要求高，静态截图无法展示完整可玩性。
- 游戏规则是高度专用实现，不是通用 ECS 或游戏框架。

### #654 Procedural Swords / 完整的像素剑生成管线

- 原站：https://www.shadertoy.com/view/slBXWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/slBXWc-Procedural_Swords.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pixelart_generator）
- 技术标签：2D 形状函数、mask 与抗锯齿、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5；预览 完整可预览

**为什么读它**

Procedural Swords 是一个完整的像素剑生成管线。它把“形状生成”和“上色”拆开：Buffer A 负责剑刃/宝石几何，Buffer B 用 cellular automata 生成手柄，Buffer C 生成对称噪声纹理，Image pass 再按调色板组合成最终像素武器。适合学习程序化 2D sprite、像素艺术 mask、CA 形状清理和多 buffer 生成器架构。

**做法拆解**

### 当前代码阅读 代码结构为 Common + Buffer A + Buffer B + Buffer C + Image，复杂度 high。它不是渲染已有剑贴图，而是在多个 buffer 中分别生成宝石/剑刃 mask、手柄形状、手柄纹理噪声，最后在 Image pass 中组合、配色和绘制背景。 主要技术归类为：procedural pixel art generation、multi-buffer sprite pipeline、cellular automata shape generation、symmetric handle mask、gem/blade mask generation、palette mapping、mirrored noise material、DawnBringer-like pixel palette。 - GLSL 行数：520 - GLSL 字节数：16762 - 主要函数名：setDimGem, setDimHandle, randIndex, hexagon, hexTop, stepHole, chooseN, CA, Cell, sumNeighbours, prodNeighbours, hasWhiteNeighbour, darkMap, lightMap, handleMap, noise, mainImage - bufferReads: 4 - textureSamples: 0 - loops: 1 - noiseMentions: 19 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentio…

**独特亮点**

程序化 sprite 可以先生成 mask 和分区通道，再最后统一调色。；对称武器/角色部件可以用 abs(x-center) 生成镜像随机数。；Cellular automata 适合把随机噪声收敛成可读的像素风手柄/护手轮廓。；用 0/0.5/1 这类离散 mask 值区分背景、轮廓和实体，后续配色很方便。；Image pass 用 ceil 映射屏幕坐标，可保持低分辨率像素艺术边缘。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#556 Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma...、#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...

**边界与注意**

- 形状生成跨 120 帧完成，依赖 feedback buffer 和帧序；直接跳帧可能看不到稳定最终剑。
- Common 注释说明重置尺寸有 bug 倾向，当前通过大初始尺寸规避。
- 作者明确说明这是 fork 作品，并提供外部解释/交互版本链接；公开复用要追踪上游来源。

### #702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本

- 原站：https://www.shadertoy.com/view/tslfWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/tslfWs-Rubik_s_Ball.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sound_animation）
- 技术标签：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、读 ShaderToy 工程、拆函数与调试、SDF_Raymarching、鼠标、Sound Pass 合成声音、抗锯齿、Blur_Gaussian_Bokeh
- Pass/Input：pass common 1，image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

Rubik's Ball 是一个“魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本。它把 Rubik's cube 的层旋转逻辑压缩成位置判断和四元数变换，再把每个块做成球面圆角壳体，视觉上比普通 cube 更柔和。

**做法拆解**

### 当前代码阅读 代码结构为 Common + Image + Sound，复杂度为 high。Common 定义移动序列和四元数工具；Image 用 SDF raymarch 渲染球化魔方，并按 move 序列逐层旋转；Sound 根据当前 move 的 turns 强度生成点击/摩擦音。 主要技术归类为：SDF raymarching、quaternion rotation、piecewise puzzle animation、momentum/follow-through motion、rounded shell modeling、soft shadow、procedural sound synthesis。 - GLSL 行数：528 - GLSL 字节数：13119 - 主要函数名：applyMomentum, applyMove, mapBox, map, momentumLoop, qmul, q_slerp, rotate_vector, render, softshadow, mainSound - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 0 - raymarchMentions: 1 - sdfMentions: 3 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.gl…

**独特亮点**

Common pass 可同时服务 Image 和 Sound，让音画共享 move 序列和节拍。；对 SDF 空间坐标逐步应用 puzzle move，比显式管理每个 cubie 的状态更适合 shader。；q_slerp 做循环补偿，可以让复杂旋转动画无缝 loop。；用包围球先裁剪 raymarch 区间，可以避免在空背景浪费大量步数。；动作声不需要音频素材，短噪声加指数包络就能表达机械点击。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader、#124 Shadertext proportional spacing / 无纹理比例间距 SDF 字体 shader

**边界与注意**

- 这是视觉化 Rubik's 运动，不是完整可交互魔方求解器；move 序列固定。
- 颜色和块排列被打乱用于视觉效果，不适合作为标准魔方状态教学。
- Sound pass 只与转动节拍同步，没有真实碰撞/摩擦物理。

### #776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例

- 原站：https://www.shadertoy.com/view/wsByWV
- 深读：[doc](../../../01-深读源文档/逐篇分析/wsByWV-Voxel_game_Evolution.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voxel_evolution_engine）
- 技术标签：体素、网格遍历与离散空间、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、解析几何求交、体素_网格遍历、键盘、鼠标、法线_阴影_AO
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 17，keyboard 1；预览 视觉可预览

**为什么读它**

这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例。它把“输入与玩家状态”“近处体素缓存”“远处表面缓存”“体素 raycast 渲染”“游戏 UI”拆成多个 pass，用 RGBA 纹理保存世界和运行状态。它的教学价值不只是某个漂亮效果，而是展示复杂实时系统如何在 fragment shader 的限制下组织数据、拆分阶段、持久化状态并保持可交互。

**做法拆解**

### 当前代码阅读 这是一个工程型 shader，源码明确说明它基于 [SH16C] Voxel Game 继续扩展。它的结构接近一个小型体素引擎： - Common：定义全局开关、体素编码、chunk 坐标映射、世界生成、材质、结构生成、工具函数和共享状态 texel。 - Buffer A：玩家和交互状态层，处理键盘、鼠标、视角、飞行、奔跑、地图、背包、方块选择、破坏、放置、形状切换和旋转。 - Buffer B：近区 voxel cache，维护玩家附近方块、光照扩散、树叶/树干状态、水流、火把、地面连接和玩家修改后的方块。 - Buffer C：surface / height cache，用更大范围缓存表面块和高度，让远景、地图和查找表不必每次全量生成。 - Buffer D：主渲染器，用体素遍历和 subvoxel intersection 处理方块、草、水、树、阴影、AO、雾、天空和选中高亮。 - Image：最终合成与 UI，包括背包、地图、调试信息、选择框和屏幕覆盖元素。 Common 里最重要的是 voxel 编码。struct voxel 包含 id、修改状态、光照、生命值、形状、旋转、ground / surface 标记等字段，再通过 RGBA 通道打包到纹理。这样每个体素既可以表示材质，也可以携带“是否被玩家修改”“是否有水量”“是否是树叶传播结果”“是否被选中”等运行状态。 Buffer A 相当于游戏主控。它读取 WASD、空格、Shift、Q/E、R、F/G、M、I、F7/F8 等键位，把玩家位置、视角、背包选项、地图模式、火把、水流开关和鼠标选中结果写回状态纹理。它还会从 Bu…

**独特亮点**

用 Common 集中定义状态 texel、编码/解码和坐标映射，可以让多 pass 共享同一套数据协议。；把玩家输入、世界缓存、表面缓存、渲染和 UI 分层，是复杂 shader 游戏的基本架构。；RGBA 编码不只存颜色，也可以存 id、光照、形状、水量、生命周期和修改标记。；近区完整缓存 + 远区表面缓存，是体素世界在有限 buffer 下兼顾交互和视野的实用方式。；水、草、树、火把和阴影都可以建立在同一套 voxel 状态上，而不是各自独立生成。；通过固定键鼠回放和 warm-up 帧数来测试这类 shader，比单帧截图更可靠。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...

**边界与注意**

- 本地预览黑屏，说明自动 renderer 对多 buffer 游戏工程支持还不够，需要专门的初始化、键鼠注入和缓存观测工具。
- 源码规模很大，适合作为系统案例；如果学习者只想学单个水面或草地效果，应先拆子模块。
- 它有明确的继承来源，应与原 [SH16C] Voxel Game 对比阅读，区分基础结构和后续扩展。

### #519 Fractal Explorer DOF / 交互式分形浏览器

- 原站：https://www.shadertoy.com/view/MdyGRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdyGRW-Fractal_Explorer_DOF.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、键盘、鼠标、纹理采样、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 3，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个交互式分形浏览器。它把相机控制和碰撞放在反馈 Buffer A，把 box-folding fractal raymarch、材质、阴影和深度写到 Buffer B，最后用深度 alpha 做 40 sample DOF 后处理，得到可飞行探索的有机分形场景。

**做法拆解**

### 当前代码阅读 四部分：Common 定义分形距离函数 Map；Buffer A 保存相机状态；Buffer B 渲染带深度的主画面；Image 根据深度做 DOF。 Map 对点做 8 次 box-fold/clamp 迭代，累计 scale 后返回一个管状/有机结构距离。Buffer A 用第 0 行几个 texel 存相机位置、旋转、鼠标基准、速度和上一帧时间；WASD/方向键移动，鼠标拖拽旋转，Shift/Space 加速，并用 Map(camPos) 防止穿进分形。Buffer B 读取相机状态，做 barrel distortion 后 sphere trace；Scene 最多 180 步，命中后用 GetNormal、Shadow、Colour/TexCube、DoLighting、fog 和 PostEffects 渲染，并把命中距离写进 alpha。Image pass 读取 alpha 作为 zed，用 golden-angle 旋转采样 40 次，根据深度差决定取邻域颜色还是 central color，形成景深。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。 学习说明： 一个交互式分形浏览器。它把相机控制和碰撞放在反馈 Buffer A，把 box-folding fractal raymarch、材质、阴影和深度写到 …

**独特亮点**

相机状态 texel 化后，Shadertoy 也能做连续 WASD 飞行和碰撞。；主渲染 pass 把线性/伪线性深度写 alpha，后续 DOF 就不需要重新 march。；DOF 采样用 golden-angle spiral，可在固定样本数下减少方向性条纹。；复杂分形 explorer 文档应拆成 Map、camera buffer、main render、post pass 四层。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#83 Aurora Explorer [re] / 交互式体积分形探索 shader、#467 Wythoff explorer / Wythoff 构造交互探索器

**边界与注意**

- Buffer A 依赖 keyboard 输入，本地静态截图只能覆盖默认相机状态。
- 分形距离估计不是严格几何，碰撞和法线都只是视觉近似。
- 40 次 DOF 采样加 180 步 raymarch 成本较高，低端环境容易掉帧。

### #8 GRIS Pause Menu / 键盘驱动的极简暂停菜单

- 原站：https://www.shadertoy.com/view/3dl3RH
- 深读：[doc](../../../01-深读源文档/逐篇分析/3dl3RH-GRIS_Pause_Menu.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_keyboard_pause_menu_restricted）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、2D SDF 图形、键盘、纹理采样、依赖键盘_鼠标交互、仅视觉预览
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个键盘驱动的极简暂停菜单。Buffer A 读取方向键并保存一个平滑状态值；Image pass 用纯 2D SDF 绘制同心圆、虚线圆、轨道点和旋转装饰，其中一个点由键盘状态控制。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的键盘交互 UI shader。Buffer A 只使用一个像素保存状态：fragColor.x 是平滑后的当前位置，fragColor.y 是按键输入累计的目标速度/位置。它读取 keyboard texture 中的 LEFT/RIGHT/UP：左右键改变 y，上键把 y 清零，x += (y-x)*iTimeDelta*10 做平滑追随，最终 clamp 到 [-1,1]。 Image pass 完全用 2D SDF 画 UI。point()、circle()、dotted_circle()、dotted_line()、rings()、rings2() 生成点、圆、虚线圆、虚线线段和多重圆环。大量 rot(iTime * speed) 让不同轨道缓慢旋转。核心交互点 p3 的角度来自 Buffer A 的 texelFetch(iChannel0, ivec2(0),0).x * pi * 0.5，所以左右键会移动某个菜单光点。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 1:keyboard /presets/tex00.jpg<br>0:buffer self-feedback | 0:4dXGR8 | ### 教学拆解建议 - 在前端预览能力…

**独特亮点**

复杂 UI 装饰可以完全用 SDF point/circle/ring/dotted primitives 构造。；交互状态不需要整张 buffer，单个像素即可保存菜单游标。；iTimeDelta 平滑追随能让键盘输入更像 UI 动画，而不是硬跳。；keyboard texture 的 key code 读取适合做 Shadertoy 内小型交互。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器、#654 Procedural Swords / 完整的像素剑生成管线、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader

**边界与注意**

- 许可为 CC BY-NC-SA 4.0，且视觉受 GRIS 菜单启发，复用需要谨慎。
- 当前交互只影响一个状态量，不是完整菜单系统。
- 本地预览如果不支持 keyboard texture，只能看到自动旋转的静态 UI。

### #38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器

- 原站：https://www.shadertoy.com/view/4cjBDc
- 深读：[doc](../../../01-深读源文档/逐篇分析/4cjBDc-Basic_Color_Picker.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_one_pixel_hsv_picker_deep）
- 技术标签：坐标系统、时间驱动与调色、多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、解析几何求交、SDF_Raymarching、2D SDF 图形、纹理采样、抗锯齿
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 Shadertoy 内可复用 HSV 取色器。Common 提供 picker_do、piker_draw、picker_getRGB 三个接口；Buffer A 通过自反馈只用第一个像素保存 HSV 和拖动状态；Image pass 从 buffer 取当前颜色渲染球体场景，再用 2D SDF 绘制 SV 方块、hue 竖条和 marker。 在学习地图里，它是“shader UI 如何保存状态”的案例。它把交互、状态、绘制、使用颜色清晰分离，比把鼠标逻辑直接塞进主渲染更容易复用。

**做法拆解**

### 当前代码阅读 Common 里定义了一个 Picker 常量： cen 是取色器中心，wid 是 SV 方块半宽，mar 是 marker 尺寸。c2d_to_h 把 hue 竖条上的 y 坐标映射到 0..1，c2d_to_sv 把 SV 方块中的 xy 坐标映射到 saturation/value。hsv2rgb 是常见 HSV 转 RGB 函数，sdBox 用来做矩形命中和 UI 绘制。 picker_do 是状态更新函数。它先把鼠标坐标转换到 picker 局部空间，再读取上一帧 buffer 的第一个像素： data.xyz 存 HSV，data.w 存当前拖动的控件类型：0 表示没有拖动，1 表示 hue 竖条，2 表示 SV 方块。鼠标点击时根据 sdBox 判断落在哪个控件内；鼠标按下期间根据 data.w 更新 hue 或 SV；松开后把 data.w 清零。 最关键的是返回值： 整个 Buffer A 只有 (0,0) 这个像素保存状态，其他像素都为 0。因此这个 picker 的状态成本极低，注释里也写明 only needs one pixel of storage。 piker_draw 负责把 UI 画到 Image pass 上。它读取 HSV 状态，用两个 box 画 hue 竖条和 SV 方块；smoothstep 根据 SDF 距离混合颜色；marker 用两个圆环距离叠出黑白边，保证在亮暗背景上都能看清。函数名里 piker 是源码拼写，实际就是 picker draw。 picker_getRGB 是公开接口，把 buffer 中的 HSV 状态转成 RGB。Imag…

**独特亮点**

Shadertoy 交互状态可以只存在 buffer 的一个像素里。；用 data.w 保存拖动模式，可以让鼠标离开控件后仍持续拖动对应参数。；取色器 UI 适合用 2D SDF box 和 marker ring 绘制，分辨率适配简单。；Common/Buffer/Image 分层让工具代码和业务渲染分离。；颜色进入渲染前转线性空间，输出前再 gamma，能避免取色结果变脏。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#8 GRIS Pause Menu / 键盘驱动的极简暂停菜单、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#654 Procedural Swords / 完整的像素剑生成管线、#611 runes / 程序符文生成 shader

**边界与注意**

- 它是 HSV 基础取色器，没有 alpha、数值输入、调色板保存或多参数管理。
- 依赖 self-feedback buffer，离线截图或无状态渲染环境需要单独初始化。
- 只存一个颜色状态；多个 picker 需要扩展像素布局或结构编码。

### #216 UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader

- 原站：https://www.shadertoy.com/view/7t3fzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/7t3fzs-UI_Test_4.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sci_fi_ui_sound）
- 技术标签：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、SDF_Raymarching、Sound Pass 合成声音、抗锯齿、Hash_随机、体积渲染、依赖音频
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯 GLSL 的科幻 HUD 组件库式 shader。它通过解析几何和 SDF 组合出多块 UI 面板，同时附带一个很轻的 sound pass 测试音频输出。

**做法拆解**

### 当前代码阅读 Image pass 是一个 836 行的程序化 2D UI 绘制器。开头用 B()、Tri()、DF()、S() 等宏定义基础 SDF/抗锯齿工具；随后实现七段数码管字符 seg0..seg9() 和 drawFont()。中后段再组合出 barCode()、circleUI()、mainWave()、graph()、scifiUI()、triAnimatin()、randomDotLine()、slider()、bg() 等 UI 模块。 mainImage() 的逻辑是标准的 SDF 合成：先画背景网格，再分别计算 wave、中心圆环、小圆、图表、条码、滑杆和右侧面板的距离场，用 min() 合并形状，用 mix() 和 smoothstep() 把距离转换成白色线条。 Sound pass 只有 9 行：mainSound() 根据 time 和 samp 生成极低音量正弦信号，volume = 0.01。它更像 sound pass 管线测试，不参与 HUD 画面驱动。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | | Sound | sound | sound.glsl | - | - | ### 教学拆解建议 - 在前端详情页给该类 UI shader 增加源码函数快速跳转。 - 对 sound pass 做一次听感抽检，确认本地 WebAudio 输出不是静音。 - 可把 drawFo…

**独特亮点**

用 SDF 宏统一矩形、三角形、圆环和扇形，方便保持线宽一致。；七段数码管可以拆成可复用字符函数，适合 HUD、仪表盘和假数据界面。；UI 组件先各自返回距离，再在主函数中用 min() 合并，是维护大 HUD 的常见写法。；独立 sound pass 可以作为本地 sound 支持的轻量 smoke 样本。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#135 TextCandy / 文字特效 shader、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本

**边界与注意**

- 画面没有真实数据模型，所有图表和读数都是时间/hash 驱动的装饰。
- Sound pass 音量极低且不驱动画面，不能当作音乐可视化样本。
- 代码行数大，组件没有模块文件拆分；学习时应按函数块拆开看。

### #250 UI Test 5 / 科幻 HUD 组件实验 shader

- 原站：https://www.shadertoy.com/view/Dsf3WH
- 深读：[doc](../../../01-深读源文档/逐篇分析/Dsf3WH-UI_Test_5.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、SDF 基元、布尔组合与 Raymarching、曲线_线段距离、SDF_Raymarching、2D SDF 图形、鼠标、Bloom_Glow、次表面散射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个科幻 HUD 组件实验 shader。它用 SDF 字体、线框、箭头、图表和圆形仪表构成 2D 覆盖层，同时用 raymarch 渲染中心的 3D ring 组件，展示如何把屏幕空间 UI 与可旋转的 3D 界面零件合成到同一画面。

**做法拆解**

### 当前代码阅读 代码分成两条线：一条是 ring0 到 ring6 这些 3D ring/segment 距离函数，通过 RayMarch 从相机看向中心，将若干灰白环状模块混合到画面中；另一条是 drawFont、numberWithCIrcleUI、blockUI、smallCircleUI、rectUI、graphUI 等 2D UI 函数，最后由 overlayUI 叠到屏幕坐标上。 mainImage 根据鼠标或 30 秒循环动画调整相机角度：未点击时自动在俯仰/绕行之间切换，点击时用鼠标控制视角。最终先画点阵背景和 raymarched 3D 组件，再用白色 SDF UI 线框覆盖，整体形成“3D 元件嵌在 HUD 里”的效果。 ### 教学拆解建议 - 教学书中和 Smiley Tutorial、Bezier neon、debug overlay 分在 2D/interface 技法下。 - 可补一页“2D SDF HUD component -> z-thickened raymarch element”的对照。 - 前端标签建议补 shader-hud、sdf-ui-components、raymarched-interface。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、SDF 基元、布尔组合与 Raymarching。难度 4，定位：参考样本。 学习说明： 一个科幻 HUD 组件实验 shader。它用 SDF 字体、线框、箭头、图表和圆形仪表构成…

**独特亮点**

HUD 可以拆成许多小型 SDF UI 函数，再由 overlay 函数统一合成。；3D UI 元件与 2D 线框叠加时，先渲染 raymarch 主体，再用屏幕空间 mask 覆盖最稳。；自动镜头和鼠标镜头共用一套相机逻辑，便于演示和交互调试。；点阵背景、仪表圆环和自定义数字字体是构建科幻界面的基础素材。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#124 Shadertext proportional spacing / 无纹理比例间距 SDF 字体 shader、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader、#654 Procedural Swords / 完整的像素剑生成管线、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...

**边界与注意**

- 代码更像 UI 组件库草图，缺少数据绑定或真实交互状态。
- 大量函数手写，复用时应拆成更清晰的模块。
- 未在源码中看到明确许可声明，公开复用前需要回到原页面确认。

### #370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板

- 原站：https://www.shadertoy.com/view/llySRh
- 深读：[doc](../../../01-深读源文档/逐篇分析/llySRh-iResolution_iMouse_iDate_etc.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：3 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_input_debug_hud）
- 技术标签：音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿、读 ShaderToy 工程、拆函数与调试、曲线_线段距离、Cubemap、键盘、鼠标、音乐 FFT
- Pass/Input：pass buffer 1，cubemap 1，image 1；input keyboard 1，music 1，texture 1，video 1；预览 视觉可预览

**为什么读它**

一个 Shadertoy 调试与工具面板。它用字体纹理打印分辨率、鼠标、时间、日期、音频、键盘和通道尺寸，并附带抗锯齿线段、圆形、颜色和纹理访问示例，适合作为 shader 输入变量和小型 UI 绘制的参考。

**做法拆解**

### 当前代码阅读 这是教学/工具 shader。Image pass 用字体纹理打印数值，Buffer A 是拷贝示例，Cube A 是 cubemap 访问示例。char/draw_char 实现延迟字符绘制：先记录当前像素所在字符，再在末尾统一采样字体 atlas，避免每次打印都采样纹理。 pInt 和 pFloat 把整数/浮点拆成字符，宏 C(...) 用类似打字机的方式输出标签。键盘部分通过 keyboard texture 的三行读取 down/click/toggle 状态。line/line0、圆和 disc 示例展示抗锯齿线段/圆形绘制。mainImage 把 iResolution、iChannelResolution、iTime、iFrame、FPS、iDate、iMouse 和键值逐项打印出来。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿、读 ShaderToy 工程、拆函数与调试。难度 3，定位：参考样本。 学习说明： 一个 Shadertoy 调试与工具面板。它用字体纹理打印分辨率、鼠标、时间、日期、音频、键盘和通道尺寸，并附带抗锯齿线段、圆形、颜色和纹理访问示例，适合作为 shader 输入变量和小型 UI 绘制的参考。 学习要点： - 这是 Shadertoy API 和调试 HUD 样本，核心价值在输入 uniform、channel metadata、字体打印和小型 UI 绘制。 - 延迟字符绘制先记录当前像素…

**独特亮点**

延迟字符绘制能减少字体纹理采样次数，适合 shader 内调试文字。；键盘 texture 的 down/click/toggle 三种行语义可以直接做交互工具。；抗锯齿线段/圆的距离函数适合构建 HUD、雷达、仪表盘等 2D UI。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本、#124 Shadertext proportional spacing / 无纹理比例间距 SDF 字体 shader、#216 UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader、#863 Pangram / 无纹理的程序线段字体 shader

**边界与注意**

- 这是工具型 shader，不应按视觉风格或风景画面分类。
- 布局是手写坐标，换分辨率或字体时需要重新调。
- 教学价值高，但对“根据描述生成艺术 shader”的训练样本价值主要在 API/调试技能。

### #416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例

- 原站：https://www.shadertoy.com/view/lsXGzf
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsXGzf-Input_-_Keyboard.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：1 / 教程，优先级 92
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_keyboard_input_demo）
- 技术标签：读 ShaderToy 工程、拆函数与调试、SDF_Raymarching、键盘、鼠标、纹理采样、依赖键盘_鼠标交互、仅视觉预览、反馈 Buffer
- Pass/Input：pass image 1；input keyboard 1；预览 视觉可预览

**为什么读它**

一个 Shadertoy 键盘输入纹理的最小可视化示例。它展示了如何用 texelFetch(iChannel0, ivec2(key, row), 0) 读取当前按下、单次按下和 toggle 三类状态，并把它们映射成稳定的 UI 反馈。

**做法拆解**

### 当前代码阅读 单 Image pass 读取 iChannel0 的 keyboard texture。源码中明确使用方向键 ASCII/KeyCode：LEFT=37、UP=38、RIGHT=39、DOWN=40。 键盘纹理的行语义按源码注释为： - 第 0 行：当前按键状态。 - 第 1 行：本帧 keypress。 - 第 2 行：toggle 状态。 mainImage() 只做坐标归一化和 12 次 texelFetch()：每个方向键分别读取三行状态，再用 smoothstep() 画填充圆盘、keypress 外环和 toggle 内环。视觉内容完全由解析圆形 SDF 组合出来，没有外部媒体资产。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:keyboard /presets/tex00.jpg | - | ### 教学拆解建议 - 在 Web 查看器里按方向键验证第 0/1/2 行状态是否与 Shadertoy 一致。 - 把本条与 C64 BASIC、pause menu 等 keyboard shader 建立交叉引用。 - 可补一张键盘纹理三行布局示意图，方便人类学习。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。 学习说明： 一个 Shader…

**独特亮点**

用 key code 作为 x 坐标、状态类型作为 y 坐标，可以直接读取键盘纹理。；当前状态、keypress 和 toggle 要分开读，适合不同交互语义。；对输入状态做可视化时，圆盘/环形 SDF 比贴图更轻量。；这个 shader 可作为调试本地 renderer keyboard support 的基准样本。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架、#863 Pangram / 无纹理的程序线段字体 shader、#132 Numbers / 无贴图数字打印和调试图表 shader、#415 Input - Time / 用 ShaderToy iDate.w 绘制真实模拟钟表的输入教程

**边界与注意**

- 静态缩略图只能看到默认状态；没有真实键盘事件时无法验证高亮变化。
- 它只演示方向键，不包含组合键、文本输入或长状态机。
- 本地预览标记为 visual-only，主要是因为交互输入需要人工按键抽检。

### #604 Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh...

- 原站：https://www.shadertoy.com/view/msVXWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/msVXWD-Handwritten_Digit_Recognizer_CNN.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mnist_cnn_shader_deep）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、鼠标、纹理采样、可完整预览、依赖外部媒体、依赖键盘_鼠标交互、反馈 Buffer
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 9，texture 1；预览 完整可预览

**为什么读它**

一个把手写数字识别 CNN 搬进 Shadertoy 的交互 shader。Buffer A 累积鼠标绘制的 28x28 输入，Buffer B 用硬编码 5x5 权重执行第一层卷积和最大池化，Buffer C 执行第二层卷积和最大池化，Buffer D 把 80 个特征接入 10 类全连接输出，Image pass 计算 softmax、argmax，并把输入层、卷积层、池化层、全连接层、输出概率和预测结果画成一个可交互的网络可视化界面。 在学习地图里，它不是用来学习漂亮材质，而是用来理解“纹理作为张量存储”“fragment shader 作为并行计算 kernel”“多 pass 作为计算图阶段”的案例。它和流体反馈 shader 属于同一类底层能力：都在用 buffer 保存状态，只是一个保存物理场，一个保存神经网络特征图。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A/B/C/D + Image 的交互 CNN。Common 定义了网络常量：输入是 28x28，第一层 8 个 feature map，第二层 5 个 feature map，类别数 10，并保存 MNIST 归一化用的 mean/std。源码注释写明这是一个预训练 MNIST CNN，共 2023 个可训练参数，训练准确率约 98%。这些信息决定了它是一个小而完整的分类器。 Buffer A 是输入绘图缓冲。鼠标按下时，它在画布区域附近用平滑圆形笔刷累积白色笔迹；新一次点击会清掉旧输入。这个 pass 把“交互绘制”转成后续网络可以读取的 28x28 灰度图。 Buffer B 负责第一层卷积和第一层最大池化。源码把 5x5 卷积核权重硬编码在 shader 里，并按屏幕坐标把不同 feature map 放在不同区域。卷积输出经过 ReLU。由于同一个 pass 还要基于上一帧结果做 max pooling，作者采用两帧处理：先写卷积图，下一帧再从 iChannel1 读取卷积图，取 2x2 最大值得到 8x12x12 的池化特征。Buffer B 还会在右侧把 28x28 input layer 像素化显示出来。 Buffer C 做第二层卷积和第二层最大池化。它从 Buffer B 读取 8 个 12x12 的 pooled feature map，再用硬编码权重生成 5 个 8x8 卷积特征，随后用同样的反馈方式池化为 5x4x4。这里能看到 shader 与深度学习框架的最大差异：没有动态张量、没有矩阵库、没有循环抽象，网络拓扑直接被写成坐标…

**独特亮点**

多 pass 可以把屏幕纹理当成小型张量存储，用像素区域划分网络层。；简单 CNN 的权重可以直接硬编码在 shader 中，适合教学和可视化。；用 Buffer A 累积鼠标输入，可以做手写板、涂鸦、粒子编辑器等交互状态。；显示中间特征图比只显示最终预测更适合讲解模型如何工作。；反馈 buffer 可以把同一 pass 分成“先写卷积、后读池化”的两帧计算流程。；Shadertoy 的 UI 绘制能力可以把计算结果包装成教学仪表盘，而不只是输出最终颜色。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...、#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...

**边界与注意**

- 网络规模很小，权重固定，不适合扩展成通用深度学习运行时。
- 输入区域和特征图布局强依赖屏幕坐标。
- 它适合教学演示，不适合作为可靠的生产级数字识别器。

### #613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader

- 原站：https://www.shadertoy.com/view/Mt2GWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mt2GWD-96-bit_8x12_Font.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_bitpacked_font_8x12_deep）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、读 ShaderToy 工程、拆函数与调试、CRT_Glitch_扫描线、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无纹理 8x12 位图字体 shader。它把每个 8x12 字符的 96 个像素位拆成四个 24-bit 整数，存入 vec4 常量；渲染时通过 extract_bit 从对应 chunk 取出字符像素，再用 char、print_integer、print_number 和 text 组成字符串、日期、时间和分辨率。整个系统不依赖外部字体贴图，非常适合 Shadertoy 里的调试文本、HUD 和复古像素 UI。 在学习地图里，它应该作为“shader 内文字系统”基础案例。很多复杂项目会先缺一个可靠的文本层；这个 shader 说明即便没有纹理和 CPU 字体 API，也可以在 GLSL 里维护一套可复用字形表。

**做法拆解**

### 当前代码阅读 源码是单 Image pass，但包含一整套位图字体系统。开头定义 CHAR_SIZE vec2(8, 12) 和 CHAR_SPACING vec2(8, 12)，表示每个字符是 8x12 像素，共 96 bit。由于一个浮点分量可靠保存 24 bit 整数，作者把一个字符拆成四个 24-bit chunk，存进一个 vec4。 源码注释用 & 字符举例：先写出 8x12 的 0/1 图案，再每 3 行合成 24 bit，最后得到： 后面大量 ch_A、ch_B、ch_0、ch_exc 等常量就是这样的字形表。它们来自一个 8x12 font sheet，被自动转换成 GLSL 常量。 核心取位函数是： 它通过 floor(n / pow(2.0, b)) 右移，再用 mod(..., 2.0) 取最低位。sprite(vec4 spr, vec2 size, vec2 uv) 会先把当前局部像素坐标转成 bit index：bit = (size.x-uv.x-1.0) + uv.y * size.x，然后分别从 spr.x/y/z/w 中提取对应位。因为四个分量分别保存 24 bit，所以取位时使用 bit - 72、bit - 48、bit - 24、bit - 0 的偏移。 char(vec4 ch, vec2 uv) 是字符打印函数。它读取当前 TEXT_MODE，支持三种模式： - NORMAL：直接显示字形。 - INVERT：用 pow(2.0,24.0)-1.0-ch 反转每个 24-bit chunk。 - UNDERLINE：把底部一行的 8 bit 强制设为 1。 打…

**独特亮点**

每个 8x12 字符可压缩成四个 24-bit 数字，避免外部字体纹理。；extract_bit + sprite 是很多无纹理像素图标系统的基础模式。；把 char 设计成会推进 print_pos，可以用很少代码写顺序文本。；TEXT_MODE 这种全局模式适合快速实现反色、下划线、强调状态。；日期、时间和分辨率输出展示了 shader 调试 HUD 的基本组件。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#346 A quine / 在黑底左上角显示一大块细小灰白文字、#650 The Typist / 紧凑的字符散景 shader、#252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架、#863 Pangram / 无纹理的程序线段字体 shader

**边界与注意**

- 源码未看到明确许可声明，且字形表来源链接需要单独审查授权。
- 字符集是固定的 8x12 ASCII 风格，不适合中文或复杂排版。
- 字形查表使用大量 if 和常量，扩展字符集会让源码变长。

### #882 Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader

- 原站：https://www.shadertoy.com/view/XlcSDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlcSDr-Clickable_Starfield.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_clickable_starfield_navigation）
- 技术标签：星空、星云、行星与宇宙尺度、体素、网格遍历与离散空间、多 Pass 管线、反馈 Buffer 与时间累积、体素_网格遍历、键盘、鼠标、纹理采样、Hash_随机
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个可点击的程序化星场/宇宙浏览 shader。它用 Buffer A 的低 texel 状态表保存相机、目标、坐标系和飞行插值，支持从宇宙星系场点击进入星系，再点击恒星、云团或行星靠近；渲染端用分层坐标系和 voxel traversal 生成 galaxy field、star field、intergalactic cloud、supernova remnant 与可选行星。学习价值在于“如何把交互导航、尺度切换和程序宇宙渲染放进 Shadertoy”。

**做法拆解**

### 当前代码阅读 这是一个大型交互宇宙浏览器。Buffer A 保存相机和目标状态：saveConfig 把移动模式、目标类型、坐标系、当前时间、相机位置/方向、目标位置、galaxy position、起止位置和起止方向写进缓冲前几个 texel。初始化时相机处在 universe 坐标；之后如果点击命中 galaxy/star/planet，就更新 ro_from、ro_to、rd_from、rd_to，让相机在 TRAVEL_DELAY=4 秒内飞向目标。 Image pass 负责真正绘制。它先读取配置，判断当前是在 universe、galaxy 还是 solar system 坐标系；renderGalaxyField 用 3D voxel traversal 在宇宙网格里找星系，renderStarField 在星系内部找恒星，renderPlanetField 可选地渲染行星。还包含 galaxy、supernova remnant、intergalactic cloud、black body star color、star ray、planet 等多个程序函数。 坐标系切换是核心。Universe 网格用大步长组织星系，Galaxy 网格用小得多的步长组织恒星，kU2G / kG2U 在两个尺度之间转换。当相机飞入某个星系范围，Buffer A 会把 Config 从 universe 转到 galaxy 坐标，以保留精度；飞出星系时再转回 universe。这个处理比单纯把世界坐标越做越大更可靠。 ### 教学拆解 ### 1. Buffer A 是导航状态机 这不是无状态星空。Buffer…

**独特亮点**

交互式 shader 可以把 UI/相机状态存到低分辨率缓冲前几格。；大尺度宇宙场景适合用 universe/galaxy 两套坐标系切换，避免数值范围过大。；点击检测可以复用渲染 traversal，只是返回目标位置和 ID。；稀疏程序场景适合用 voxel traversal 跳过空空间。；单帧黑屏或暗屏的交互 shader，要结合代码判断是否缺少输入状态。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#620 [SH16C] Voxel Game / 在 Shadertoy 多 pass 中运行的微型 Minec...、#960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader、#776 Voxel game Evolution / 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...

**边界与注意**

- 当前本地预览未显示主要星系内容，需要真实点击流程或特定初始 Config 重新截图。
- 源码标注 CC BY-NC-SA 3.0，后续公开使用需要保留许可和非商业限制。
- 代码量大且状态机复杂，作为学习样本应拆成“状态缓冲”“星系渲染”“点击导航”几类单独笔记。

### #83 Aurora Explorer [re] / 交互式体积分形探索 shader

- 原站：https://www.shadertoy.com/view/4dtSzX
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dtSzX-Aurora_Explorer_re_.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_interactive_volumetric_fractal_camera）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、键盘、鼠标、纹理采样
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

Aurora Explorer [re] 是一个交互式体积分形探索 shader。Buffer A 保存相机位置、速度、旋转和鼠标状态；Image pass 读取这些状态后，对 map / ROSA 定义的彩色体积场做 raymarch，并在地面、反射球体和远景中混合高饱和辉光。

**做法拆解**

### 当前代码阅读 代码结构初判为 self-feedback buffer + image，复杂度为 medium。 主要技术归类为：raymarching: volumetric raymarching；sdf-distance-field: scene collision / ground hit；fractal-iteration: map / ROSA field；volumetric-rendering: additive aurora/plasma accumulation；temporal-feedback: camera state buffer；interaction: keyboard/mouse flight controls；texture-sampling: ground/detail textures。 - GLSL 行数：336 - GLSL 字节数：11053 - 主要函数名：ROSA, csqr, getAcceleration, getValue, linearAngle, mainImage, map, raymarch, rotateXY, traceScene, vRotateY - bufferReads: 0 - textureSamples: 12 - loops: 2 - noiseMentions: 1 - raymarchMentions: 2 - sdfMentions: 5 - lightingMentions: 10 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | O…

**独特亮点**

用上一帧 buffer 保存相机位置、速度、旋转和鼠标状态，搭出 shader 内飞行控制器。；用固定 texel 作为状态槽位，比把相机状态散落在全屏像素里更容易调试。；用体积 raymarch 叠加彩色密度场，再用地面与反射球体提供尺度参照。；将键盘加速度、最大速度和摩擦分开，可以让 shader 内自由飞行更稳定。；高饱和抽象体积需要实体参照物，否则画面容易失去空间尺度。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#519 Fractal Explorer DOF / 交互式分形浏览器、#467 Wythoff explorer / Wythoff 构造交互探索器、#960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader、#16 Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy...

**边界与注意**

- 默认静帧不能代表完整效果，作者也提示至少观察约 1 分钟；教学预览应录制键鼠移动后的体积场变化。
- Buffer A 是相机状态机，不是流体、粒子或物理反馈；不要把 self-feedback 结构误读成模拟系统。
- raytrace 原始标签更接近碰撞/反射求交描述，不代表随机路径追踪或多 bounce path tracer。

### #252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架

- 原站：https://www.shadertoy.com/view/dsGXDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/dsGXDt-Easy_Text_in_Shaders.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：2 / 教程，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_macro_text_framework_deep）
- 技术标签：纹理、Cubemap、视频与外部媒体、读 ShaderToy 工程、拆函数与调试、SDF_Raymarching、纹理采样、Hash_随机、可完整预览、依赖外部媒体
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

一个面向 shader 调试和 UI 的宏式文本框架。它把 ASCII 字符图集采样封装成 _A _b _0 _EXC 等宏，再用 makeStr 生成可调用的字符串函数；动态数字、动态字符和小数打印通过参数化宏进入字符串定义。Image pass 展示了静态文本、动态数字、特殊字符和彩色/缩放文本的用法。 在学习地图里，它是“如何在 GLSL 没有字符串的环境里构造可维护文字系统”的案例。它的价值不在画面炫丽，而在工程表达：把难读的字符编号转换成可读的 shader 端 DSL。

**做法拆解**

### 当前代码阅读 Common pass 里最核心的是一套预处理宏。makeStr(func_name) 会展开成一个函数声明： 写在源码里的： 会被宏系统展开成一个返回灰度 mask 的函数 printStr1(uv)。每个 _A、_b、_0 之类的宏最终都会调用 _char，并把当前 u.x 向左推进一个 CHAR_SPACING。__ 代表空格，只移动光标不采样字符。 字符采样函数很短： 它把 ASCII id 映射到 16x16 字体图集中的格子。id%16 是列，15 - floor(id/16) 是行；(u+p)/16 把局部字符坐标变成整张字体图集的 UV；step(abs(u-.5), vec2(.5)) 用来裁掉字符格子外的像素。最终返回字体纹理红色通道的值。 框架还提供了参数化字符串版本。makeStr1i 能生成带一个 int 参数的文字函数，makeStr1f 能生成带 float 参数的函数，makeStr2f 能带两个 float 参数。动态数字通过 _dig(i) 把参数转成 48+int(i)，动态大写字母通过 _ch(i) 把参数转成 65+int(i)。 浮点打印 _decimal 是最重的部分。它先处理负号，再通过循环估算小数点前的位数，然后逐位计算 pow(10., ...)、floor 和余数，最后再打印小数点后的若干位。作者也在注释里说明它偏调试用途，性能和舍入都不是最优。 Image pass 的主函数只负责展示：先把 fragCoord / iResolution.y 转成以屏幕高度归一化的坐标，再乘 font_size 控制字高；每打印一行就调整 uv.y，并用…

**独特亮点**

用宏把字符 id 包装成可读 token，可以显著提升 shader 文本的可维护性。；字符函数返回 mask，颜色、位置、缩放都留给调用方处理，复用性更好。；通过调用前变换 uv 做排版，比在字体函数内部塞位置参数更简单。；动态字符可以通过 ASCII 编号偏移实现，不需要真正的字符串类型。；小数打印适合调试，但应控制位数和调用次数，避免性能开销失控。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#344 SDF Texture Font / 高价值的 SDF 字体参考、#613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader、#400 Ascii Art / 经典 bitmap-to-ASCII shader

**边界与注意**

- 依赖 ASCII 字体纹理，前端预览和本地渲染必须正确绑定 iChannel0。
- 宏 DSL 可读性比数字数组强，但仍然不是普通字符串，编辑长文会比较笨重。
- _decimal 使用循环、pow 和逐位计算，适合少量调试文本，不适合大量实时表格。

### #418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果

- 原站：https://www.shadertoy.com/view/lsXSDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsXSDn-Matrix_Rain_Shader.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_matrix_video_overlay）
- 技术标签：纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、纹理采样、视频输入、Hash_随机、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

Matrix Rain Shader 是一个视频驱动的绿色数字雨叠加效果。它用哈希生成伪字符块，按列滚动两层雨幕，再用输入视频亮度调制数字雨强度，让人物剪影隐藏在代码雨后。适合作为“Matrix 数字雨”“视频亮度遮罩”“程序字符方块”的基础参考。

**做法拆解**

### 当前代码阅读 代码只有 Image pass，输入是视频 iChannel0。RAIN_SPEED 控制下落速度，DROP_SIZE 控制字符块尺度。rand(co) 是基于 dot-sin 的哈希，rchar(outer, inner, globalTime) 根据列、字符内部坐标和时间决定某个小格是否发亮。 主函数把屏幕分成纵向列。第一层雨通过 rx、mx 和 ry 计算列号、字符内部 x/y 与滚动位置，mod(ry,15.0) 决定是否落在字符单元内。col = max(mod(-y,24.0)-4.0,0.0)/20.0 让每列头部更亮，颜色从绿色过渡到白色。随后把 position.x += 0.05 再做第二层雨，形成错位叠加。 最后，数字雨强度乘以 length(texture(iChannel0,uv).rgb)，并额外叠加视频的绿色通道 0.22 * vec4(0., texture(...).g, 0., 1.)。因此背景视频越亮，数字雨越明显，人物剪影能影响雨幕密度。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: video e81e...303.webm | - | ### 教学拆解建议 - 可作为 video runtime 和 Matrix rain 查询的代表样本。 - 如果要做人类学习页，建议补一张列/字符单元划分示意。 - 本地预览重点确认视频输入播放后人物轮廓能调制雨幕。 ### 学习拆解与改写 主学习章…

**独特亮点**

不使用字体纹理时，也可以用小格随机点阵模拟字符。；每列单独随机速度和相位，数字雨会更自然。；用视频亮度调制雨幕强度，可以把人物/物体轮廓嵌进效果里。；叠两层略微错位的雨幕，比单层更有密度。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#650 The Typist / 紧凑的字符散景 shader、#400 Ascii Art / 经典 bitmap-to-ASCII shader、#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#223 Decodering / 透视字体图集数据墙 shader

**边界与注意**

- 伪字符不是实际字形，近看会暴露为随机小块。
- 没有 feedback 或 trailing buffer，拖尾依靠列亮度渐变近似。
- metadata 里没有显式 output id，但作为 Image pass 最终画面可正常显示。

### #467 Wythoff explorer / Wythoff 构造交互探索器

- 原站：https://www.shadertoy.com/view/Md3yRB
- 深读：[doc](../../../01-深读源文档/逐篇分析/Md3yRB-Wythoff_explorer.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_wythoff_explorer_tool_cc_by_nc_sa）
- 技术标签：空间重复、镜像、折叠与分形距离估计、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、键盘、鼠标、纹理采样、抗锯齿
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个 Wythoff 构造交互探索器。它用 p/q/r 球面三角和反射折叠生成对称多面体，把顶点、边、面和球杆/面片距离函数组合成可 raymarch 的模型，并用多 pass 状态纹理实现可点击 GUI、参数调节和球面图示。

**做法拆解**

### 当前代码阅读 多 pass 交互工具。Common 定义球面三角、投影、GUI 布局和 Wythoff 构造基础。setup_triangle 根据 p/q/r 三个角参数构造球面三角的边平面、顶点和投影矩阵。mirror 和 tile_sphere 把任意球面点通过反射折叠进基本球面三角，这是对称群平铺的核心。 Buffer A 保存 GUI 状态和鼠标交互：p/q/r spinner、顶点位置、距离函数、装饰开关等都会写进状态纹理。Buffer B 做真正的距离场渲染：construct 先把采样点折叠到基本三角，再计算到 polyhedron 顶点、边、面和装饰元素的距离；castRay march；shade 根据材质和面 id 上色。Image pass 从 Buffer B 取渲染结果并叠加 GUI、球面 inset、文字和抗锯齿。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：空间重复、镜像、折叠与分形距离估计、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。 学习说明： 一个 Wythoff 构造交互探索器。它用 p/q/r 球面三角和反射折叠生成对称多面体，把顶点、边、面和球杆/面片距离函数组合成可 raymarch 的模型，并用多 pass 状态纹理实现可点击 GUI、参数调节和球面图示。 学习要点： - 这条是交互式几何探索器，不是某一个静态多面体作品；截图只代表当前 p/q/r 状态。 - setup_t…

**独特亮点**

球面反射折叠可以把对称几何的复杂重复压缩到一个基本三角里计算。；Shadertoy 里可以用 buffer 像素保存 GUI 状态，形成小型交互应用。；几何工具类 shader 应单独分类为“interactive explorer/tool”，不要只按截图里的模型分类。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#519 Fractal Explorer DOF / 交互式分形浏览器、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...

**边界与注意**

- 源码标注 CC BY-NC-SA，公开复用或训练分发需要遵守授权。
- 代码是完整工具，文档后续应拆成球面折叠、距离函数、GUI 状态三份。
- 截图只展示一个默认构造，无法覆盖左侧所有可交互参数空间。

### #779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果

- 原站：https://www.shadertoy.com/view/WsG3D3
- 深读：[doc](../../../01-深读源文档/逐篇分析/WsG3D3-Futuristic_3D_circle.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、解析几何求交、SDF_Raymarching、Bloom_Glow、Hash_随机、体积渲染
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个多 pass 未来 HUD 圆环效果。它在 Buffer A 中把多层平面投影当作 3D UI 面板，绘制圆环、虚线、点阵、扇区和伪文字，再经过三层 blur 和最终阈值增强，形成发光的蓝色科技圆盘。

**做法拆解**

### 当前代码阅读 六 pass。Buffer A 负责绘制原始 HUD，Common 提供 hash 和 3x3 blur。Buffer B/C/D 连续对上一层做 blur，Image 读取最后一层并 smoothstep 增强，所以最终是多级 glow pipeline。 Buffer A 并不是 raymarch 3D 物体，而是把相机 ray 投到多个不同高度的水平 plane。raycastPlane 得到各层 plane UV 后，分别画 dottedGrid、lineGrid、dottedCircle、circle、dashedCircle、cutSector、writingsGrid 等元素。相机围绕中心旋转并带俯仰/roll，多个 plane 高度略有差异，于是 2D HUD 元素有了透视层次。最后所有元素合成 UI_COLOR * UIMerge。 ### 教学拆解建议 - 标签建议：HUD、ray-plane projection、多 pass blur、dotted circle、pseudo writing、blue glow。 - 手册中应画出 Buffer A line art -> B/C/D blur cascade -> Image threshold 的 pass 管线。 - 可与真实 3D UI 区分：本条是平面投影叠层，不是 mesh 或 SDF 立体结构。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管…

**独特亮点**

伪 3D UI 可用 ray-plane intersection 做透视，不必建真实 3D mesh。；HUD 元素要拆成 circle、dotted circle、sector、grid、writing 等小 primitive。；多级 ping-pong blur 能把普通线框变成有体积感的 glow。；随机伪文字块用 hash 控制行长度和闪动，成本低但很像数据流。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#556 Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma...、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader、#654 Procedural Swords / 完整的像素剑生成管线、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo

**边界与注意**

- 多 buffer 只是做 blur 链，效果依赖 pass 顺序和分辨率。
- HUD 形态高度硬编码，通用编辑性不强。
- glow 没有 HDR 管线，只是多次模糊和 smoothstep 的视觉近似。

### #859 vt220 coding at night edition / 复古 VT220 夜间编码 shader

- 原站：https://www.shadertoy.com/view/XdtfzX
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdtfzX-vt220_coding_at_night_edition.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：4 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_vt220_crt_terminal_dark_preview）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、曲线_线段距离、2D SDF 图形、鼠标、Bloom_Glow、CRT_Glitch_扫描线、反射_折射_Fresnel
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个复古 VT220 夜间编码 shader。它先在缓冲里生成字符屏幕和动态内容，再在 Image pass 中把屏幕贴到弯曲 CRT 表面，并叠加外壳、反射、边缘和暗光，形成老式终端的实体感。

**做法拆解**

### 当前代码阅读 这是一个终端怀旧场景。Buffer B 负责生成屏幕内容：vt220Font、textLines 和 somePlasma 一类函数把字符、文本行和背景动态写到纹理里。Image pass 再把这张屏幕内容贴到一个曲面 CRT 表面上。 Image 里 CurvedSurface 和 crtCurve 负责屏幕弯曲，后续分层处理屏幕玻璃、边框、机身外壳、反光和 glow。它不是简单的 2D 文本 shader，而是先做终端内容，再通过几何/光学层把内容“装进”一台老显示器。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：参考样本。 学习说明： 一个复古 VT220 夜间编码 shader。它先在缓冲里生成字符屏幕和动态内容，再在 Image pass 中把屏幕贴到弯曲 CRT 表面，并叠加外壳、反射、边缘和暗光，形成老式终端的实体感。 学习要点： - 文字内容和显示器外观应拆成不同 pass，Buffer B 生成屏幕内容，Image 再把内容贴进 CRT 外壳。 - CRT 质感可由曲面坐标、屏幕边缘衰减、玻璃反射、mip blur 和轻微 phosphor glow 组合。 - 自定义 bitmap font 函数能在无字体资源的 shader 中生成终端文本，适合复古屏幕和内置代码文本。 - 低亮度场景要在本地预览时多采样不同时间点或裁切屏幕区域，避免把暗场误判为空画面。…

**独特亮点**

文字内容和显示器外观应拆成不同 pass，便于分别控制排版与材质。；CRT 质感可由曲面坐标、屏幕边缘衰减、反射和轻微 glow 组合。；自定义 bitmap font 函数能在无字体资源的 shader 中生成终端文本。；低亮度场景要在本地预览时多采样不同时间点，避免误判为空画面。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader、#904 [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy...、#519 Fractal Explorer DOF / 交互式分形浏览器、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo

**边界与注意**

- 当前本地截图内容偏暗，文档对屏幕文字的判断主要来自源码结构。
- 作品围绕固定终端构图，不是通用终端模拟器。
- 字体和文本布局硬编码，扩展内容需要改 GLSL。

### #124 Shadertext proportional spacing / 无纹理比例间距 SDF 字体 shader

- 原站：https://www.shadertoy.com/view/4s3XDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s3XDn-Shadertext_proportional_spacing.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：3 / 参考，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_proportional_shadertext_deep）
- 技术标签：2D 形状函数、mask 与抗锯齿、SDF 基元、布尔组合与 Raymarching、读 ShaderToy 工程、拆函数与调试、曲线_线段距离、SDF_Raymarching、鼠标、抗锯齿、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无纹理比例间距 SDF 字体 shader。它把每个字符写成返回笔画距离的函数，用宏把字符函数串成多行文本，并通过每个字符独立的 advance width 实现 proportional spacing；内联宏可切换粗体、斜体和 RGB 强调。渲染时当前像素只测试附近字符，把最近距离送入 smoothstep 得到抗锯齿笔画，鼠标按住时可查看距离场调试效果。 在学习地图里，它是“shader 内文本系统”的进阶案例：相比 bit-packed bitmap font，它更适合学习矢量字形、距离场笔画、排版光标和样式状态。

**做法拆解**

### 当前代码阅读 源码开头用宏定义六行文本： 每个 a_、B_、_dot 都是宏，展开后调用对应字符距离函数并推进当前光标。BOLD、ITAL、RED、GREEN、BLUE 是内联 markup，会修改当前样式状态。 底层字形由大量函数组成，如 aa、bb、AA、_11、question 等。每个函数接收局部坐标 uv，返回到该字形笔画的距离。笔画主要由几类 primitive 组合： - line(uv,a,b)：直线段。 - _o、_u、_i、_j：复用的曲线/竖线/弯钩组件。 - length(vec2(...)) 与 min：组合多个笔画。 - atan 条件：裁剪部分圆弧，形成 S、C、问号等开放曲线。 比例间距由 ch(l,w) 和 hit 实现： cp 是当前光标位置，w 是字符 advance width。比如 i_、l_ 宽度 0.33，m_ 宽度 0.9，普通字母多为 0.7。hit 还能跳过离当前像素太远的字符函数，减少无意义计算。clc 把当前像素坐标转换到字符局部空间，并加入 uv.y*ital 形成斜体倾斜。 mainImage 根据鼠标状态实现缩放/平移预览：按住鼠标时 ms=1，会改变 scale 和 mouseOffs。然后把屏幕坐标转成文本坐标，按行号 lnr 选择展开 line1 到 line6。最终 x 是当前像素到最近字形笔画的距离，us 保存命中的样式颜色和粗细。 文字渲染使用： 其中 weight 受 us.w 控制，BOLD 会改变粗细；us.rgb 控制颜色。按住鼠标时还会显示距离场条纹，用于调试字形距离。 ### 教学拆解 建议按六步读： 1. 先读 line…

**独特亮点**

每个字符可以是一个距离函数，避免字体贴图和位图数据。；字符 advance width 独立控制，就能做 proportional spacing。；文本宏可以承载简单 markup，如颜色、粗体、斜体。；hit 先判断像素是否靠近当前字符，可减少长文本的计算成本。；鼠标触发距离场调试视图，是检查字形 SDF 的实用方法。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本、#863 Pangram / 无纹理的程序线段字体 shader、#250 UI Test 5 / 科幻 HUD 组件实验 shader

**边界与注意**

- 源码展示文字中写了 feel free to use it，但没有看到正式许可证声明，复用仍需谨慎。
- 字符函数很多，扩展到完整字体或中文不可行，适合作为小型 ASCII/debug 字体。
- 宏式排版可读性强但工程化有限，动态字符串需要完全不同的数据路径。

### #132 Numbers / 无贴图数字打印和调试图表 shader

- 原站：https://www.shadertoy.com/view/4sf3RN
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sf3RN-Numbers.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_procedural_number_debug_deep）
- 技术标签：2D 形状函数、mask 与抗锯齿、读 ShaderToy 工程、拆函数与调试、曲线_线段距离、SDF_Raymarching、鼠标、抗锯齿、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无贴图数字打印和调试图表 shader。它用矩形 XOR 或 4x5 位图程序生成数字字符，通过 PrintValue 把 float 拆成符号、整数位、小数点和小数位，再把数值直接绘制到片元画面上。示例场景用正弦曲线、鼠标点、时间、日期和曲线值展示了 shader 内调试文本的实际用途。 在学习地图里，它是“shader 没有 console 时怎么办”的基础案例。它不追求字体美观，而追求零资源依赖、可直接复制、能显示关键数值。

**做法拆解**

### 当前代码阅读 数字字符有两套实现。默认实现使用矩形组合，备用的 BITMAP_VERSION 使用 4x5 位图编码。默认 SampleDigit 先把字符格子分成 4 列 5 行，再为每个数字设置最多三个矩形： 0 的写法很典型：先画一个大实心矩形，再画内部小矩形，最后用 mod(fResult, 2.0) 做 XOR，得到中空数字。8、6、9 等也通过几个矩形相加再取奇偶来挖洞。小数点和负号则是非常小的矩形块。 备用 BITMAP_VERSION 则把每个 4x5 字符打包进一个 float。代码根据 vPixel = floor(vUV * vec2(4.0, 5.0)) 得到像素索引，再用 floor(fDigitBinary / pow(2.0, fIndex)) 取出某一位。这种版本更像传统像素字体，形状更硬，但逻辑更直接。 PrintValue 是数值到字符的转换器。它先计算绝对值和当前像素所在字符格： 然后根据当前字符位置决定要显示空白、负号、小数点还是某一位数字。整数位和小数位都通过 pow(10.0, fDigitIndex)、floor、mod 算出来。注释里提到逐位独立处理会有精度误差，后来用 floor(0.0001+fDigitValue) 做了一个偏移修正。 主函数先画背景图表：水平中线、红色正弦曲线、鼠标点和曲线上的对应点。曲线距离使用了带导数的距离公式： 这样比只比较 y 差更接近曲线真实屏幕距离，线宽在斜率较大的地方不会变得太粗。 后半段才是文字用途展示。它在固定像素位置打印 iTime、iDate 的年月日和时分秒；当鼠标有输入时，在鼠标附近打印归一化 x/y 坐标；还…

**独特亮点**

无贴图数字可以用矩形组合实现，适合调试和小型 HUD。；XOR 矩形能用很少形状得到中空数字，比逐笔画开关更紧凑。；打印 float 时应显式控制最大整数位和小数位，避免文本占位不可控。；屏幕空间调试文本最好用像素坐标定位，避免分辨率变化影响读数。；曲线可视化搭配数值打印，是调试函数、噪声、缓动曲线的好方法。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#863 Pangram / 无纹理的程序线段字体 shader、#415 Input - Time / 用 ShaderToy iDate.w 绘制真实模拟钟表的输入教程、#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#124 Shadertext proportional spacing / 无纹理比例间距 SDF 字体 shader

**边界与注意**

- 只支持数字、小数点、负号和空白，不适合一般文字排版。
- 默认矩形字体没有抗锯齿，缩放到非整数像素尺寸时会显得粗糙。
- 浮点逐位打印存在精度和舍入问题，源码也明确提醒“values are not always accurate”。

### #135 TextCandy / 文字特效 shader

- 原站：https://www.shadertoy.com/view/4sfGRH
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sfGRH-TextCandy.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照、SDF_Raymarching、Domain Warping、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个文字特效 shader。它用圆角矩形布尔组合画出 CPU 字样，再通过关键帧参数、噪声纹理、法线差分和体积循环做出糖果、火焰与扭曲过渡。

**做法拆解**

### 当前代码阅读 单 Image pass。cpu(p) 用三个字符格绘制 C/P/U：r 是矩形距离，rr 是圆角矩形距离，通过 min/max 布尔组合得到三个字母。dp 和 pw 控制边缘硬度与厚度。 main_ 是 55 秒循环的关键帧控制器，把 vr1..vr10 和颜色 co 在多个 5 秒阶段之间插值。它控制缩放、透视、颜色、火焰显隐、体积背景和字形边缘参数。flx 用 3D value noise fBm 和调色向量生成流动纹理；sk 给文字做水平折线扭曲。 主函数先加入微小镜头抖动和镜头透视缩放，再调用 cpu 得到字形 mask；通过邻域差分估计字形法线，做简单光照和边缘高光。随后用字形法线扰动后的坐标采样 flx，形成糖果/火焰质感。末尾还有 64 步体积循环，沿视线穿过噪声球壳，按时间参数叠加橙蓝火焰或烟雾背景。 ### 教学拆解建议 - 标签建议：text SDF、logo shader、rounded rectangle、pseudo normal、timeline control、volumetric flame。 - 手册中建议把 cpu mask -> normal -> flx material -> volume background 画成层级图。 - 前端可提示“只支持 CPU 字样”，避免被误解成任意中文/英文字体系统。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照。难度…

**独特亮点**

字母可用少量 SDF primitive 手写，适合 logo 和短词特效。；对 2D 字形 mask 做邻域差分可以得到伪法线，从而加立体光照。；把时间轴拆成阶段参数控制器，比在主绘制逻辑里到处写时间分支更清晰。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#398 Relentless / 科幻高速 UI/场景 shader、#25 UI noise halo / UI 风格的噪声发光环、#654 Procedural Swords / 完整的像素剑生成管线、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果

**边界与注意**

- 字体只手写了 CPU 三个字母，复用到任意文本需要重建字形系统。
- 时间阶段很多，单张截图只能代表某一瞬间效果。

### #400 Ascii Art / 经典 bitmap-to-ASCII shader

- 原站：https://www.shadertoy.com/view/lssGDj
- 深读：[doc](../../../01-深读源文档/逐篇分析/lssGDj-Ascii_Art.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue_video_ascii_quality）
- 技术标签：纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、鼠标、视频输入、体积渲染、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

一个经典 bitmap-to-ASCII shader。它把输入视频按 8 像素块降采样，根据灰度选择整数编码的 5x5 字符，再用字符 mask 决定输出彩色或黑白像素。

**做法拆解**

### 当前代码阅读 单 Image pass。character(n, p) 把一个整数 n 当作 5x5 字符位图，先把局部坐标量化到 0..4，再通过 bit shift 测某一位是否为 1。这样一个字符只需一个整数常量。 主函数按 8 像素块采样输入视频：floor(pix/8.0)*8.0/iResolution.xy 让同一字符块使用同一个源颜色。灰度用标准近似权重 0.3R + 0.59G + 0.11B，再通过阈值选择 :、*、o、&、8、@、# 等有限字符。源码里还保留了更完整的 A-Z/0-9 字符表阈值，但被注释掉。 局部字符坐标 mod(pix/4.0, 2.0)-1.0 决定当前像素在字形内部的位置。鼠标按下时输出黑白字符，不按时输出源颜色乘以字符 mask，形成彩色 ASCII。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。 学习说明： 一个经典 bitmap-to-ASCII shader。它把输入视频按 8 像素块降采样，根据灰度选择整数编码的 5x5 字符，再用字符 mask 决定输出彩色或黑白像素。 学习要点： - ASCII 后处理的核心是“块采样源图 -> 灰度选字符 -> 字符 bitmask 输出像素”，不是普通像素化滤镜。 - 5x5 小字号字符可以用整数 bitmask 表示，按位测试比采样字体纹理更轻、更适合 shader 内部演示。 - 源图要先按字…

**独特亮点**

小字号字符可以用整数 bitmask 表示，比纹理字体更轻。；对源图先按字符块采样，可以让每个字符区域稳定对应一个灰度级。；鼠标切换彩色/黑白模式，是调试 ASCII 转换效果的简单交互。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#650 The Typist / 紧凑的字符散景 shader、#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果、#344 SDF Texture Font / 高价值的 SDF 字体参考

**边界与注意**

- 历史本地预览依赖视频输入，缺失时会接近黑屏；前端展示应提供输入帧与 ASCII 输出对照。
- 字符块大小和灰度阈值都是固定值，不同分辨率或字体需要重调。
- 有限字符集会保留强风格，但亮度层级比完整字符集少。

### #949 glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh...

- 原站：https://www.shadertoy.com/view/XsVcDy
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsVcDy-glyphspinner.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：4 / 参考，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、2D SDF 图形、鼠标、纹理采样、抗锯齿、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个基于 glyph atlas 距离采样的 3D 字体旋转 shader。它把 2D 字形近似成可 raymarch 的距离场，在字母之间随时间插值，并用高饱和轮廓色和符号背景做成复古 glyph spinner。

**做法拆解**

### 当前代码阅读 这个 shader 把字体纹理当作距离场来做 3D 化。font_from_screen 把局部屏幕坐标映射到 16x16 glyph atlas，sample_dist_gaussian 从纹理中采样近似字体距离。approx_font_dist 用 glyph atlas 和一个矩形外框估计字符距离，map 会在当前字母和相邻字母之间根据时间插值，形成从 A 到 Z 的旋转/切换。 castRay 是 IQ 风格的距离 marcher，用 map(ro+rd*t) 追踪字形表面。shade 对命中处上色，scribble 则生成背景手绘符号/涂鸦纹理。鼠标可沿字母表 zig-zag，左下点击回到自动动画。 ### 教学拆解建议 - 教学书中和 text/glyph atlas、SDF font、distance-field typography 放在同一小节。 - 可补“两个正交 2D 字形距离场求交得到 3D 字母”的示意。 - 前端标签建议补 glyph-distance-field、typography-raymarch、atlas-texture-input、cc-by-nc-sa。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching。难度 4，定位：参考样本。 学习说明： 一个基于 glyph atlas 距离采样的 3D 字体旋转 shader。它把 2D 字形近似成可 raymarch 的距离场…

**独特亮点**

字体 atlas 可转成近似距离场，直接参与 raymarch。；在相邻字母距离场之间插值，可以做连续字形变形。；背景符号可复用同一 glyph atlas，保持视觉语言一致。；鼠标路径映射字母索引，适合做可玩 typography toy。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#344 SDF Texture Font / 高价值的 SDF 字体参考、#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader、#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器

**边界与注意**

- 源码中未看到明确许可声明。
- 依赖外部字体/符号纹理，字体来源也需要追踪。
- 近似字体距离不等于高质量 SDF 字体，边缘在极端视角下可能不稳定。

### #973 Sprite Sheet" Text Rendering / 面向大块文本的编码式 SDF 字体渲染 shader

- 原站：https://www.shadertoy.com/view/XtfyRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtfyRS-_Sprite_Sheet_Text_Rendering.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：1 / 教程，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_encoded_sprite_text_sdf_deep）
- 技术标签：纹理、Cubemap、视频与外部媒体、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、2D SDF 图形、纹理采样、抗锯齿、Hash_随机、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个面向大块文本的编码式 SDF 字体渲染 shader。它把段落文本离线编码成 uint 表，每个整数存 4 个 ASCII 字符；运行时根据当前片元所属字符 cell 取出字符编号，再从 16x16 SDF 字体图集中采样一次距离值，用 smoothstep 绘制平滑字形。 在学习地图里，它是“shader 端长文本怎么存、怎么取、怎么画”的案例。它牺牲源码可读性，但比逐字符宏调用更适合大段固定文本。

**做法拆解**

### 当前代码阅读 GlyphSDF 负责从 16x16 字体图集中取某个 ASCII 字符的距离值： p 是当前字符格内的 0..1 坐标；char 是 ASCII 编号；fract(vec2(char, 15-floor(char/16))/16) 算出字符在图集中的格子偏移。采样 .w 通道并减去 127/255，说明字体纹理的 alpha 通道存的是 signed distance field 中心值。乘 2 后把距离范围放大，便于后面做边缘 smoothstep。 Text 函数先定义字符比例和格子大小： t 是当前像素落在哪个字符 cell。接下来大量 v = t.y == ... ? ... : v; 代码就是编码后的文本数据。每一行根据 t.y 选择段落行，再根据 t.x 的范围选择某个 uint。注释说明每个 uint 存 4 个字符，因此这是一个把二维文本表压缩到 shader 代码里的方案。 取字符时使用： 概念上这是从选中的 uint 里按 byte offset 取出一个 ASCII 编号。更可移植的写法通常会显式使用当前 4 字符块内的局部索引；这个示例来自编码器输出，依赖目标环境对整数移位的行为，移植到不同 GLSL/HLSL 管线时要重新检查。 拿到 char 后，代码把当前像素转换到字符 cell 内： 因为 glyphRatio 为 2，x 坐标要向中心压缩，避免字符横向过宽。GlyphSDF(posInCell, char) 得到距离值后，smoothstep(-.04, +.04, sdf) 用来抗锯齿混合背景和文字颜色。空字符 char == 0 时不绘制。 主函数只是构…

**独特亮点**

固定大段文本适合离线编码，避免在 shader 里维护冗长字符宏。；每个 uint 打包 4 个 ASCII 字符，是 shader 端文本存储的实用折中。；SDF 字体图集只需一次纹理采样，就能在不同缩放下保持较好边缘。；用字符 cell 坐标组织排版，可以让长文本定位和换行更稳定。；背景、文字颜色和 SDF mask 分离后，文字渲染可以很容易套不同主题。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#432 font morph / SDF 字体 morph 小品、#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架、#611 runes / 程序符文生成 shader

**边界与注意**

- 文本内容在源码里变成编码整数，人工编辑不方便，最好配套离线编码器。
- 每个 glyph 必须同尺寸，适合等宽大块文本，不适合复杂排版和比例字体。
- 依赖 SDF 字体纹理，本地渲染必须正确绑定 iChannel0。

### #398 Relentless / 科幻高速 UI/场景 shader

- 原站：https://www.shadertoy.com/view/lss3WS
- 深读：[doc](../../../01-深读源文档/逐篇分析/lss3WS-Relentless.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线、解析几何求交、SDF_Raymarching、2D SDF 图形、Value_Perlin_Simplex 噪声、Voronoi_Cellular、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

科幻高速 UI/场景 shader。它用 ray-plane intersection 把 Voronoi 地面、圆环门、飞行条带和 2D SDF 图形放入透视空间，再用红橙色过曝、相机抖动和远近层叠营造高速游戏概念画。

**做法拆解**

### 当前代码阅读 这是 single image pass 的程序化 sci-fi visual。它不是 raymarching SDF 场景，而是大量 ray-plane intersection + 2D 图形距离函数叠出的透视地面、门形环、条带和飞行光效。 关键路径： - intersect(o,d,c,u,v) 是来自 iq 思路的 ray-plane intersection，后续所有地面层、门、飞行条带都先与不同平面求交，再在平面坐标里画图形。 - voronoi() 生成地面细胞结构；main loop 对多层水平平面采样 Voronoi，远处层数叠加出红色线框网格和地面城市纹理。 - circles() 使用一组 A2V() 方向向量和 box() 距离函数画出门形/圆环片段，是右侧白色巨大符号的来源。 - box() 是 2D 圆角矩形距离，用来画掠过画面的光条、飞行物和界面形状。 - noise31()、fbm11()、shake 给相机 forward vector 和 camera position 增加抖动，强化高速感。 - shade1() 把 2D signed distance 转成亮度，再通过多处 pow、smoothstep、clamp 形成过曝边缘。 这个样本适合学习“2D SDF 图形 + 透视平面求交”如何做出 3D 感游戏概念画。它的重点不是物理光照，而是把平面图形组织成高速空间。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | i…

**独特亮点**

不需要完整 3D mesh 或 raymarching，也可以用多个透视平面承载 2D SDF 图形，快速做出空间感。；Voronoi 地面适合表现 sci-fi 城市、赛博网格、能量裂缝或高速飞行参考线。；巨型图形元素可以在近景平面上过曝裁切，作为构图重心，而不是把完整物体放进画面。；相机方向和位置加入很小的噪声扰动，能让静态几何获得镜头冲击感。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#135 TextCandy / 文字特效 shader、#25 UI noise halo / UI 风格的噪声发光环、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#117 Oblivion radar / 纯 2D 科幻雷达界面

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 画面高度依赖配色和构图，抽出单个函数并不能得到完整效果。
- 大量 magic numbers 直接控制图形位置、速度和层数，参数化程度低。

### #589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程

- 原站：https://www.shadertoy.com/view/Mss3zH
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mss3zH-Input_-_Mouse.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：1 / 教程，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_input_mouse_events_restricted_deep）
- 技术标签：读 ShaderToy 工程、拆函数与调试、2D 形状函数、mask 与抗锯齿、曲线_线段距离、键盘、可完整预览、依赖键盘_鼠标交互、本地预览异常待排查、反馈 Buffer
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个最小 Shadertoy 鼠标输入语义教程。它把 iMouse 归一化到屏幕坐标，用红点显示 iMouse.xy 的按住位置，用蓝点显示 abs(iMouse.zw) 的点击位置；鼠标按住时，在这两个点之间绘制黄色线段；发生点击时，在中心显示白色圆。它清楚展示了 iMouse 的坐标和状态位如何组合使用。 在学习地图里，它应该作为交互 shader 的基础入口。任何拖拽相机、绘图、参数调节、按钮点击或鼠标引力效果，都要先理解这四个分量。

**做法拆解**

### 当前代码阅读 源码注释直接说明了 Shadertoy 鼠标输入： - mouse.xy：最后一次按住按钮期间的鼠标位置。 - abs(mouse.zw)：最后一次点击时的鼠标位置。 - sign(mouse.z)：按钮是否处于按下状态。 - sign(mouse.w)：按钮是否发生点击。 主函数把像素坐标和 iMouse 都除以 iResolution.x，保持同一坐标空间： distanceToSegment(a,b,p) 是点到线段距离，用来画拖拽线段。当 m.z > 0.0 时，表示左键按住，代码会在 m.xy 和 abs(m.zw) 之间画黄色线： 当 m.w > 0.0 时，表示发生点击，代码会在屏幕中心画白色大圆。最后无论状态如何，它都会画两个小点： - 红点：m.xy，当前/最后按住位置。 - 蓝点：abs(m.zw)，最后点击位置。 使用 abs(m.zw) 是因为 Shadertoy 会用 z/w 的符号传递状态，位置本身取绝对值后才是坐标。 ### 教学拆解 建议按四步读： 1. 先读源码注释里的 iMouse 语义，这是最重要的信息。 2. 再读归一化坐标。fragCoord 和 iMouse 必须在同一坐标系比较。 3. 再读 m.z > 0 和 m.w > 0。一个表示按住，一个表示点击。 4. 最后读红点、蓝点和黄线。它们把抽象输入状态可视化。 练习时可以把蓝点改成拖拽起点，把红点改成当前点，再用黄线控制一个参数范围；也可以把 m.z 的判断用于相机暂停/恢复。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、…

**独特亮点**

abs(iMouse.zw) 才是点击位置，符号位承载状态。；交互调试时，把输入点直接画出来比盲调参数可靠。；点到线段距离函数可复用到拖拽轨迹、选择框和手势可视化。；自动预览如果没有鼠标事件，应标注为交互依赖，避免误判黑屏。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#863 Pangram / 无纹理的程序线段字体 shader、#132 Numbers / 无贴图数字打印和调试图表 shader、#415 Input - Time / 用 ShaderToy iDate.w 绘制真实模拟钟表的输入教程、#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板

**边界与注意**

- 作者源码声明为教育用途限制，不适合作为自由复用代码直接搬运。
- 只演示左键鼠标语义，不覆盖多点触控、键盘或滚轮。
- 默认静态缩略图信息很少，必须结合源码或交互预览学习。

### #863 Pangram / 无纹理的程序线段字体 shader

- 原站：https://www.shadertoy.com/view/XdXGRB
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdXGRB-Pangram.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：2 / 教程，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_procedural_segment_font_pangram_deep）
- 技术标签：2D 形状函数、mask 与抗锯齿、读 ShaderToy 工程、拆函数与调试、曲线_线段距离、SDF_Raymarching、Bloom_Glow、CRT_Glitch_扫描线、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无纹理的程序线段字体 shader。它用 3x7 网格点定义字母骨架，用点到线段距离生成笔画和 glow，通过宏为 A-Z 编码字母，通过 caret 位置手工排版 pangram，并用笔画计数加时间门控实现打字式出现。最后叠加绿色背景、扫描线和暗角，形成 CRT 文本显示效果。 在学习地图里，它是“想在 shader 里直接写可读文字时”的基础案例。它展示了程序字体最核心的三件事：字母骨架、局部坐标排版、距离场笔画。

**做法拆解**

### 当前代码阅读 字母基于 3 列 x 7 行的点阵网格。源码先把一批网格点命名为 A_、B_、C_、G_、H_ 等： grid(vec2 letterspace) 把这些网格点映射到字母局部空间。字母笔画由 t(from,to,p) 画线段，实际距离计算在 minimum_distance 和 textColor 中。 minimum_distance(vec2 v, vec2 w, vec2 p) 是标准点到线段距离。它先把点投影到线段所在直线，再 clamp 到线段范围内，最后返回距离。textColor 用距离生成两层墨迹： 第一层是较实的笔画，第二层是更宽的 glow。这样线段字体天然带发光边。 每个字母是宏。例如 A(p) 由五条线段组成，画完后 caret.x += 1.0，让后续字母向右移动： 这种写法很手工，但好处是每个字母的结构清晰。_( ) 用于空格，newline() 把 caret 重置到行首并向下移动。 r() 根据当前 coord、分辨率和 caret 位置计算当前字母的局部坐标： 主函数每一帧都从 caret_origin 开始，按顺序调用字母宏： 因此这不是字符串解析器，而是手工排版的函数调用序列。 打字动画来自全局 count 和 gtime。每调用一次 t，count++；如果当前笔画编号大于 gtime*20.0，就返回 0： 这意味着时间越往后，越多笔画被允许显示。time=mod(iTime,11.0) 让整段文字循环出现。 最终 d 被横向 sin 调制，再加到背景绿色上。暗角由 xy.x*xy.y*(1-xy.x)*(1-xy.y) 形成，背景里还有随 y 和时间…

**独特亮点**

程序文字可以用网格点加线段距离实现，不依赖字体贴图。；字母宏虽然手工，但非常直观，适合小文本和 demo 标题。；caret 变量可以构成最小排版系统：字母、空格、换行。；用笔画计数做时间门控，可以实现逐笔出现动画。；线段字体配合 glow、扫描线和暗角，很容易形成 CRT 风格。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#132 Numbers / 无贴图数字打印和调试图表 shader、#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#124 Shadertext proportional spacing / 无纹理比例间距 SDF 字体 shader

**边界与注意**

- 没有通用字符串解析，文本需要在源码里手工调用字母宏。
- 字体只覆盖当前定义的拉丁字母和少量符号，扩展成本高。
- 宏里修改 caret，可读性和调试性都不如数据驱动字库。

### #960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader

- 原站：https://www.shadertoy.com/view/Xt3SR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xt3SR4-Interactive_thinks.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：4 / 参考，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_slider_state_spiral_volume_quality）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、鼠标、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个带内置滑杆的交互式体积噪声 shader。Buffer A 存储并绘制四个 slider；Image pass 用 slider 参数驱动 spiral noise 距离/密度函数，并通过体积 raymarch 累积彩色发光云膜，形成可调的星云、有机结构和能量场效果。

**做法拆解**

### 当前代码阅读 Buffer A 负责 slider 管理。SLIDER_init 从上一帧第一个像素读取四个滑杆值，如果鼠标在滑杆区域就更新对应通道；SLIDER_drawAll 绘制右上角四个控制条，并把当前 slider 值继续写入 buffer。Image pass 读取 Buffer A 的第一个像素作为 sliderVal。 Image pass 主体基于 Duke 的 Type 2 Supernova 思路和 otaviogood 的 spiral noise。SpiralNoiseC 通过不断添加 sin/cos 并旋转坐标生成 ridged spiral noise；map 把 slider 值注入噪声强度、频率和尺度；renderSuperstructure 沿 ray 做最多 200 步体积累积，根据距离、局部光、噪声颜色和 alpha 累积出发光膜状结构。鼠标控制相机旋转，slider 控制不同视觉形态。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：参考样本。 学习说明： 一个带内置滑杆的交互式体积噪声 shader。Buffer A 存储并绘制四个 slider；Image pass 用 slider 参数驱动 spiral noise 距离/密度函数，并通过体积 raymarch 累积彩色发光云膜，形成可调的星云、有机结构和能量场效果。 学习要点： - 简单 …

**独特亮点**

简单 UI 状态可以存在 buffer 第一个像素里，Image pass 直接读取。；Spiral noise 适合做连续、卷曲、带丝状边缘的 nebula/organic 体积结构。；体积 raymarch 的颜色可由局部 noise 和光距混合，不必依赖表面法线。；交互 slider 对构建 shader 数据库很有价值，因为它揭示参数到视觉类别的映射。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#654 Procedural Swords / 完整的像素剑生成管线、#882 Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader、#83 Aurora Explorer [re] / 交互式体积分形探索 shader、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不能直接进入可训练/商用语料。
- 本地截图只是一组默认 slider 参数，不能覆盖描述里“lots of possible effects”。
- 视觉很依赖调参，后续应为几个 slider preset 单独截图/分类。

### #25 UI noise halo / UI 风格的噪声发光环

- 原站：https://www.shadertoy.com/view/3tBGRm
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tBGRm-UI_noise_halo.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_ui_noise_glow_ring_alpha_quality）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、火焰、极光、闪电、等离子与能量线、曲线_线段距离、Bloom_Glow、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 UI 风格的噪声发光环。它用三维噪声扰动圆环半径，用两个光照衰减函数分别生成环体和移动高光，再把颜色亮度转成 alpha 与背景混合，适合作为能量环、加载环或技能冷却环的 shader 参考。

**做法拆解**

### 当前代码阅读 单 Image pass。draw 先计算极坐标角度和半径，再用 snoise3(vec3(uv * noiseScale, time * .5)) 给圆环半径增加细微噪声，得到不完全规则的边缘。light1 和 light2 是两个不同衰减曲线：一个用于整体环光，一个用于绕环运动的亮点。 颜色由 color1/color2/color3 混合：角度加时间控制蓝紫过渡，噪声环光决定从背景色向主色过渡，移动高光再叠加亮度。extractAlpha 把颜色最大通道转为 alpha，最后在 mainImage 里按 alpha 与背景混合。 ### 教学拆解建议 - 教学书中应和 Total Noob、Discoteq 2、Oblivion radar 组成“2D UI 光效基础组”。 - 可补一段“从 RGB 提取 alpha 的利弊”：方便叠加，但亮度和透明度耦合。 - 前端标签建议增加 ui-glow-ring、noise-radius、alpha-extraction。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、火焰、极光、闪电、等离子与能量线。难度 2，定位：核心样本。 学习说明： 一个 UI 风格的噪声发光环。它用三维噪声扰动圆环半径，用两个光照衰减函数分别生成环体和移动高光，再把颜色亮度转成 alpha 与背景混合，适合作为能量环、加载环或技能冷却环的 shader 参考。 学习要点： - 给圆环半径加低幅噪声，可…

**独特亮点**

给圆环半径加低幅噪声，可以让 UI glow 不那么机械。；亮点可以看作沿圆周运动的小光源，再乘以环体距离衰减。；从 RGB 提取 alpha 适合把程序 glow 当作可叠加 UI 元素。；innerRadius、noiseScale、颜色组可以直接变成 UI 控件参数。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#135 TextCandy / 文字特效 shader、#398 Relentless / 科幻高速 UI/场景 shader、#654 Procedural Swords / 完整的像素剑生成管线、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果

**边界与注意**

- 只处理单个中心圆环，没有响应式布局或多实例管理。
- 噪声和颜色参数写死在 shader 内，作为组件复用时需要外部 uniform 化。
- 没有文字、图标或真实 UI 状态语义，只是视觉 halo 核心。

### #117 Oblivion radar / 纯 2D 科幻雷达界面

- 原站：https://www.shadertoy.com/view/4s2SRt
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s2SRt-Oblivion_radar.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_sdf_hud_radar_quality）
- 技术标签：2D 形状函数、mask 与抗锯齿、SDF_Raymarching、2D SDF 图形、CRT_Glitch_扫描线、Hash_随机、可完整预览、反馈 Buffer、多 Pass 管线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯 2D 科幻雷达界面。它用圆环、分段弧、扫描线、箭头、十字刻度、目标点和闪烁报警圈叠加出 HUD 雷达，并通过时间角度控制扫描扇区与目标移动。

**做法拆解**

### 当前代码阅读 单 Image pass，完全由 2D 距离函数叠加。circle/circle2/circle3 画同心圆、带开口的圆弧和分段外圈；triangles 画外侧四个箭头；_cross 和 dots 画中心十字/刻度点。 movingLine 根据时间角度计算扫描线，并用角度差做渐隐扇形尾迹。bip1 是小目标点，bip2 是红色目标的闪烁圆环和扩散波。主函数把这些组件按固定半径叠加，目标位置用 MOV 宏的正弦轨道生成。 ### 教学拆解建议 - 教学书中作为 2D shape/HUD 入门样本，和 iResolution/iMouse 调试面板、Meta CRT、雷达/扫描类 UI 对照。 - 可补“像素坐标版 -> 归一化坐标版”的改写建议，便于前端网页复用。 - 前端标签建议增加 HUD、2D SDF UI、radar sweep、mask composition。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿。难度 2，定位：核心样本。 学习说明： 一个纯 2D 科幻雷达界面。它用圆环、分段弧、扫描线、箭头、十字刻度、目标点和闪烁报警圈叠加出 HUD 雷达，并通过时间角度控制扫描扇区与目标移动。 学习要点： - 2D HUD 的复杂度通常来自许多简单 mask 的叠加：圆环、弧线、刻度、箭头、扫描扇区和目标点各自独立成函数。 - 圆和分段弧可以由半径距离、角度区间、mod 分段共同控制，不需要图片素材。 - 扫描扇形只需要当前扫描角和像素角度差，再用…

**独特亮点**

HUD 类 shader 可以用距离到圆、线段、角度区间来模块化构建。；扫描扇形只需要当前角度和像素角度差，不必做纹理动画。；目标报警效果可由点亮、环形扩张和周期闪烁三层组成。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#398 Relentless / 科幻高速 UI/场景 shader、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#8 GRIS Pause Menu / 键盘驱动的极简暂停菜单、#38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器

**边界与注意**

- UI 坐标使用像素半径，分辨率/画幅变化时需要适配。
- 没有真实数据输入，目标点是正弦轨道动画。
- 视觉简单但模块清晰，适合作为 2D shader UI/HUD 样本。

### #321 synthetic aperture / 合成孔径/相控阵干涉可视化 shader

- 原站：https://www.shadertoy.com/view/ldlSzX
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldlSzX-synthetic_aperture.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：3 / 参考，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、键盘、Hash_随机、Value_Perlin_Simplex 噪声、依赖键盘_鼠标交互、仅视觉预览、布料_软体模拟
- Pass/Input：pass image 1；input keyboard 1；预览 视觉可预览

**为什么读它**

一个合成孔径/相控阵干涉可视化 shader。它让多个波源的相位按鼠标目标点校准，使波在目标位置相干叠加，并可切换源分布、距离衰减和波/能量显示模式。

**做法拆解**

### 当前代码阅读 这是合成孔径/相控阵波干涉演示。N=23 个 sources 可以按键切换为线性、圆形、随机或网格分布。鼠标位置是 target；如果不按鼠标，则 target 自动运动。核心注释写得很清楚：每个源的波相位会根据“目标点到源的波相位”校准。 代码对每个源计算源点 P、目标距离 dm、当前像素距离 d，并把 Phi[i]=k*(phi-phim) 存起来。这样所有源在目标点处相位对齐，能量会在 target 附近集中。按键还能切换显示波本身或能量、是否距离衰减、线性/圆形源分布等。 ### 教学拆解建议 - 教学书中放入“波动/干涉/反馈模拟”章节，和水波传播、声音可视化区分。 - 可补公式解释：目标相位校准 phi - phi_target 如何制造相干聚焦。 - 前端标签建议补 synthetic-aperture、phased-array-interference、keyboard-controlled-demo、wave-energy-view。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制。难度 3，定位：参考样本。 学习说明： 一个合成孔径/相控阵干涉可视化 shader。它让多个波源的相位按鼠标目标点校准，使波在目标位置相干叠加，并可切换源分布、距离衰减和波/能量显示模式。 学习要点： - 这篇是相控阵/合成孔径波场聚焦的物理可视化，不是水面波或普通 procedural pattern。 - N=23 个源根据按键切…

**独特亮点**

相位聚焦的关键是从像素相位中减去目标点相位。；同一套源列表可展示线阵、圆阵、随机阵列和网格阵列的聚焦差异。；显示 waves 和 energy 两种模式有助于同时理解瞬时波形与平均强度。；这类算法 demo 很适合做物理/信号处理教学数据。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#904 [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy...、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#654 Procedural Swords / 完整的像素剑生成管线、#702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本

**边界与注意**

- 源码中未看到明确许可声明。
- 画面不是自然图像，而是干涉/波场算法可视化。
- 交互按键会显著改变结果，本地截图只是默认模式。

### #346 A quine / 在黑底左上角显示一大块细小灰白文字

- 原站：https://www.shadertoy.com/view/llcyD2
- 深读：[doc](../../../01-深读源文档/逐篇分析/llcyD2-A_quine.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 shader quine。它把字符字形和源码文本压缩进 uint 数组，再用位提取和固定字符网格把自己的源码画到屏幕上。

**做法拆解**

### 当前代码阅读 单 Image pass，代码被压缩到很短。核心数据是 uint[] c，前半存 5x8 字符字形或字形索引，后半存被编码后的源码文本。全局 d 是当前像素在字形内部的局部坐标，y 是由屏幕坐标映射出的字符/源码位置。 e(b) 从 c[b] 中按 d.x*6+d.y 取一个 bit，判断当前像素是否属于字形。v(a,b,f) 用于从编码表中取某段文字或字符，n() 则负责中间长源码区域的布局：按 12 列模式输出标点、空白和编码数据。mainImage 翻转 y 后，把屏幕切成 5x8 字符格，只在左侧 480 像素范围内绘制 v(0,35,56)+n()+v(1847,431,64) 的组合。 ### 教学拆解建议 - 标签建议：quine、bitfield font、uint packing、code golf、fixed grid text、self-referential program。 - 手册中建议作为技巧附录，而不是放进材质或几何主线章节。 - 前端可标注“视觉弱、概念强”，帮助学习者理解它为什么值得收录。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：读 ShaderToy 工程、拆函数与调试、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。 学习说明： 一个 shader quine。它把字符字形和源码文本压缩进 uint 数组，再用位提取和固定字符网格把自己的源码画到屏幕上。 学习要点： - 小像素字体可把 5x8 字形压缩成…

**独特亮点**

小字体可把每个字符压缩成 bitfield，片元着色时按局部像素坐标取 bit。；Quine 类 shader 的难点不在视觉，而在源码文本、编码表和绘制逻辑互相一致。；固定字符网格比 SDF 字体更适合极短代码和自打印实验。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader、#650 The Typist / 紧凑的字符散景 shader、#252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架、#702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本

**边界与注意**

- 可读性极低，源码主要是压缩编码，适合作为技巧收藏而不是通用文本渲染模板。
- 本地截图受分辨率影响，文字较小，人工阅读不方便。

### #356 quadtree 3 / 极短的 quadtree 可视化 shader

- 原站：https://www.shadertoy.com/view/lljSDy
- 深读：[doc](../../../01-深读源文档/逐篇分析/lljSDy-quadtree_3.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、可完整预览、布料_软体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短的 quadtree 可视化 shader。它把屏幕坐标和运动圆心一起递归映射到子象限，只在与圆相关的 cell 继续细分，从而显示一个圆形对象如何驱动四叉树局部细化。

**做法拆解**

### 当前代码阅读 源码很短，主函数直接在屏幕空间模拟“跟随一个圆形对象的 quadtree 细分”。P 是随时间运动的圆心，r 是圆半径。循环最多 7 层：先检查当前局部坐标 U 是否靠近 cell 边界，靠近就把颜色压暗画出边线；再用 length(P-.5)-r 判断圆是否与当前 cell 相关，如果离得太远就停止继续细分。 如果需要进入子格，step(.5,U) 选择四个子象限，随后把 U 和 P 都映射到该子格的局部坐标，半径同步放大。每深入一层颜色 o += .13，因此越接近目标区域越偏热/亮。最后用圆心和像素相对距离画出对象本身。 ### 教学拆解建议 - 标签建议：quadtree、空间细分、局部坐标递归、数据结构可视化、极短代码。 - 教学中应说明它是概念图，不是工程级 quadtree 数据结构。 - 可与 BVH、octree、mipmap/LOD、clipmap 放在“空间层级”章节。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。 学习说明： 一个极短的 quadtree 可视化 shader。它把屏幕坐标和运动圆心一起递归映射到子象限，只在与圆相关的 cell 继续细分，从而显示一个圆形对象如何驱动四叉树局部细化。 学习要点： - 这篇不是工程级 quadtree 存储，而是在 fragment shader 中用循环可视化局部坐标递归。 - 每层同时把像素坐标 U 和圆心 P 映射到子象限，半径 r 同步放大，保持对象与…

**独特亮点**

教学型空间数据结构可以直接在 fragment shader 里画“局部坐标递归”，不需要真实树节点数组。；同时变换像素坐标和对象坐标，是在 shader 中表达层级空间的关键。；用颜色深度表达递归层数，比只画边框更容易读出细分逻辑。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#8 GRIS Pause Menu / 键盘驱动的极简暂停菜单、#132 Numbers / 无贴图数字打印和调试图表 shader、#398 Relentless / 科幻高速 UI/场景 shader、#117 Oblivion radar / 纯 2D 科幻雷达界面

**边界与注意**

- 这是 quadtree 概念可视化，不是可直接用于碰撞/渲染加速的数据结构实现。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #415 Input - Time / 用 ShaderToy iDate.w 绘制真实模拟钟表的输入教程

- 原站：https://www.shadertoy.com/view/lsXGz8
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsXGz8-Input_-_Time.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：1 / 教程，优先级 88
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_input_time_watch_restricted_deep）
- 技术标签：2D 形状函数、mask 与抗锯齿、读 ShaderToy 工程、拆函数与调试、曲线_线段距离、键盘、鼠标、抗锯齿、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 ShaderToy iDate.w 绘制真实模拟钟表的输入教程。它把一天中的秒数拆成毫秒、秒、分、时，再把这些时间值映射到圆周角度；分钟刻度和整点刻度由角度重复函数生成，时针/分针/秒针由点到线段距离函数绘制，并用 fwidth 抗锯齿。它展示了真实时间输入、2D 极坐标和基础 UI 阴影如何结合。 在学习地图里，它是理解 iDate 的核心例子：当 shader 需要真实日期、时钟或日夜状态时，应使用 iDate，而不是只用 iTime。

**做法拆解**

### 当前代码阅读 源码开头有 iq 的教育用途限制说明，并列出其它输入教程。核心几何工具是 sdLine 和 line：sdLine 计算点到线段距离，line 用 smoothstep 和 fwidth 把距离变成抗锯齿线条，并支持颜色 alpha 混合。 时间读取在主函数开头： iDate.w 的小数部分是当前秒内进度，整数部分拆成秒、分、时。secs += smoothstep(...) 让秒针在每秒末尾有一点平滑推进，而不是完全离散跳变。 坐标用 min(iResolution.y,iResolution.x) 做 aspect-corrected 归一化，r=length(uv) 是表盘半径，a=atan(uv.y,uv.x)+pi 是角度。表盘边缘用 r-0.94 和 smoothstep 画出浅灰圆面与外圈阴影。 刻度通过角度重复生成： 60 等分生成分钟刻度，12 等分的 g 会加粗整点刻度。再用半径范围限制它只出现在表盘外圈。 三根指针都用同一个模式： 秒针是红色且较细，分针和时针是黑色更粗。每根指针先画带偏移的半透明黑色阴影，再画本体，因此缩略图有轻微浮起感。中心圆同样用半径差和 smoothstep 画出按钮和描边。 最后 hash3 给颜色加 1/255 级别的噪声，减少纯色背景的 banding。 ### 教学拆解 建议按五步读： 1. 先读 iDate.w 拆秒、分、时的代码。 2. 再读角度刻度生成。60 份和 12 份来自同一个 fract 周期函数。 3. 再读 sdLine / line。指针本质上是有抗锯齿宽度的线段。 4. 再读指针方向 sin/cos(kTau*valu…

**独特亮点**

iDate.w 适合真实时间，iTime 适合相对运行时间。；周期刻度可以用角度 fract 重复生成，不需要循环画 60 条线。；fwidth 能让线段和刻度在不同分辨率下保持清晰。；先画偏移阴影再画本体，是 2D UI 增加层次的低成本方法。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#132 Numbers / 无贴图数字打印和调试图表 shader、#863 Pangram / 无纹理的程序线段字体 shader、#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程

**边界与注意**

- 作者源码声明为教育用途限制，不适合作为自由复用代码直接搬运。
- 时针只使用整小时 hors/12，没有把分钟折算进小时角度，严格钟表可继续改进。
- 它是输入 uniform 教程，不是完整 UI 组件库。

### #476 Bricks Game / 完整的 Shadertoy 打砖块游戏

- 原站：https://www.shadertoy.com/view/MddGzf
- 深读：[doc](../../../01-深读源文档/逐篇分析/MddGzf-Bricks_Game.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：5 / 封顶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_bricks_game_state_sdf_deep）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、曲线_线段距离、SDF_Raymarching、2D SDF 图形、键盘、鼠标、Bloom_Glow
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，musicstream 1；预览 视觉可预览

**为什么读它**

一个完整的 Shadertoy 打砖块游戏。它把游戏逻辑压缩进 14x14 buffer 纹理，用 texel 当寄存器保存球、挡板、分数、胜负状态、碰撞时间和砖块状态；Buffer A 读取键盘/鼠标并做 sweep collision，Image pass 再用 2D SDF、bit 字体、阴影和 glow 渲染成可交互的霓虹打砖块界面。

**做法拆解**

### 当前代码阅读 这是典型 Shadertoy multipass 游戏。Buffer A 是 14x14 的“游戏内存”：前几个 texel 保存球位置/速度、挡板位置、分数、状态、最后碰撞信息，后面的 txBricks 区域保存每块砖是否存在和被击中时间。注释里说得很直接：整个游戏逻辑会在 14x14 的每个像素上运行，最后通过地址过滤只把当前 texel 需要存的信息写回。 Buffer A 的输入来自上一帧 Buffer A、keyboard 和鼠标。初始化时，球放在挡板上方，砖块区域填成可见，边缘无效砖块被清掉。游戏进行时，如果鼠标按下就按鼠标 x 控制挡板；否则读取左右方向键。Space 在 game over / win 状态下负责重开。metadata 里挂了 musicstream，但当前源码没有读取音频通道。 球的碰撞不是简单“每帧移动后检查重叠”，而是 sweep collision。iPlane 检测移动圆盘与墙面线段的相交时间，iBox 检测移动圆盘与挡板/砖块 box 的相交时间。每帧最多做 3 次 sweep，找到最早碰撞、移动到碰撞点、反射速度，再用剩余距离继续走。这比离散碰撞稳定，球速度高时不容易穿过砖块。 碰到挡板时，速度会根据挡板移动方向和一点随机扰动调整，让玩家能“切球”；碰到砖块时，分数加 1，目标砖块 texel 写成不可见并记录 iTime，Image pass 用这个时间做消失 glow。球掉出底部则 state=1 game over；分数超过 131.5 则 state=2 win。 Image pass 只负责渲染。它从 Buffer A 取状态，用 2D …

**独特亮点**

Shadertoy 没有普通内存，但可以用小尺寸 buffer 纹理当游戏状态寄存器。；游戏逻辑和渲染分 pass，可以让 Image pass 保持纯绘制。；2D SDF 适合画带圆角、阴影、发光的游戏 UI 元件。；sweep collision 比移动后重叠检测更适合高速小球，能减少穿砖和穿墙。；碰撞时间本身也可以作为表现数据，用来驱动 glow、形变和消失动画。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#654 Procedural Swords / 完整的像素剑生成管线、#556 Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma...、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...

**边界与注意**

- 强依赖键盘/鼠标输入；批量截图只能捕捉初始状态。
- 游戏规则写在 shader 中，调试难度比普通 JS/引擎游戏高。
- 许可证为 CC BY-NC-SA，后续公开复用要注意。

### #611 runes / 程序符文生成 shader

- 原站：https://www.shadertoy.com/view/MsXSRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsXSRn-runes.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_procedural_rune_line_font_deep）
- 技术标签：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体、曲线_线段距离、高度场追踪、2D SDF 图形、纹理采样、色调映射、Hash_随机
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个程序符文生成 shader。它把屏幕划成字符格，每格根据纹理随机种子生成 4 条吸附到 2x3 网格的线段，并强制线段触碰字符盒四边之一，使随机符号仍然像文字。线段函数同时返回灰度和局部导数，最终用灰度压暗背景、用导数制造刻痕高光，形成刻在旧金属/石板上的符文行。 在学习地图里，它是“伪文字系统”的好案例。它不需要完整字库，却能生成大量风格一致、看起来有语言感的符号。

**做法拆解**

### 当前代码阅读 ThickLine 是基础笔画函数。它计算点 uv 到线段 posA-posB 的最近距离，并用 radiusInv 转成线宽遮罩： 函数返回 vec3(finalGray, derivative * finalGray)。x 是线条灰度，yz 是到线段投影点的方向导数，后面用于制造刻痕光照。也就是说它不仅告诉你“哪里有线”，还保留了线边缘的局部方向。 Rune(vec2 uv, vec2 seed) 每个字符画 4 条笔画。每条笔画从纹理中取两个随机端点： 为了让符文像字而不是杂线，代码做了三件约束： 1. 把随机端点 fract(pos*128) 扩散到 0..1。 2. 第 0/1/2/3 条线分别强制端点触碰下、右、左、上边界。 3. 把端点吸附到 2x3 网格中心。 这套规则保证每个字符格大概率有上下左右的结构支撑，视觉上更像古文字。每条线调用 ThickLine，并保留灰度最高的那条线： 主函数里先采样背景纹理并平方做 gamma/对比调整。随后采样 iChannel0 噪声，让 uv 轻微扰动，使符文不那么机械。字符网格为 uv*=16.0; uv.y*=0.8，seed 是 floor(uv)。mod(newSeed.y,2.0) 会杀掉隔行符文，形成更有节奏的行距。 最终刻痕感来自： finalLine.x 把笔画区域压暗，finalLine.z 的负方向被放大成高光，形成凹刻线条一侧亮、一侧暗的假法线效果。最后 sqrt(finalColor) 做输出 gamma。 ### 教学拆解 建议按六步读： 1. 先读 ThickLine。点到线段距离是所有笔画的基础。 2. 再读…

**独特亮点**

伪文字可以用随机线段加端点约束生成。；端点吸附到小网格，可以让随机符号更像人造字形。；线段函数返回导数，能直接用于凹刻/浮雕光照。；隔行显示可以让密集符号墙更有排版呼吸。；使用纹理随机数能减少不同 GPU 对 hash 的差异。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#650 The Typist / 紧凑的字符散景 shader、#432 font morph / SDF 字体 morph 小品、#38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器

**边界与注意**

- 符文没有真实语义，只是视觉伪文字。
- 随机数依赖纹理采样，作者也提示跨 GPU 稳定性不是绝对保证。
- 字形只由直线段构成，不适合曲线书法或复杂字体。

### #650 The Typist / 紧凑的字符散景 shader

- 原站：https://www.shadertoy.com/view/sd3czM
- 深读：[doc](../../../01-深读源文档/逐篇分析/sd3czM-The_Typist.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_typist_bokeh_font_texture）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体、性能、压缩表达、Code Golf 与 Demoscene 技巧、纹理采样、Blur_Gaussian_Bokeh、色散_RGB Shift、色调映射、Hash_随机
- Pass/Input：pass common 1，image 1；input texture 2；预览 完整可预览

**为什么读它**

一个紧凑的字符散景 shader。它用字体纹理和噪声纹理随机化字符，在单个 Image pass 中做大量旋转采样、色散和 LCD 条纹调制，生成失焦发光屏幕上的打字字符效果。

**做法拆解**

### 当前代码阅读 实际效果在单 Image pass 中完成。Common 里保留了旧版两 pass 写法，但当前主要代码是一个紧凑的一页版本。输入 0 是字体纹理，输入 1 是蓝噪声/随机纹理。 Image pass 用宏 T 采样字体纹理。主循环从 i=1. 开始，以 i += 1./i 递增，形成约两百多次采样；每次用旋转矩阵更新 bokeh 偏移 b，相当于围绕像素做一圈近似随机的散景采样。坐标经过透视、旋转、滚动和随机字符偏移后，从 font texture 中取字符形状。 色彩部分同时做 chromatic aberration 和 LCD 子像素调制：RGB 通道采样位置略有偏移，并叠加 sin 条纹，最后用幂次和 gamma 压出高亮彩色字符。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Common | common | common.glsl | archived older implementation notes | - | | Image | image | image.glsl | 0:texture font atlas; 1:texture blue/noise texture | 0:4dfGRr | ### 教学拆解建议 - 在前端查看器里确认字体 atlas 和噪声纹理路径都能正确加载。 - 拆出“随机字符选择”“散景采样”“LCD 色散”三个可学习片段。 - 记录 Common 中旧版两 pass 写法是否还有文档价值。 ### 学习拆解与改写 主学习章节：状态系…

**独特亮点**

字体纹理可以当作符号 atlas，通过随机偏移选择字符格。；多次旋转偏移采样能在单 pass 中模拟 bokeh/景深模糊。；RGB 通道微偏移和 LCD 正弦条纹能快速营造屏幕近摄质感。；极简代码可作为 shader golf 参考，但知识库应额外补结构化解释。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果、#400 Ascii Art / 经典 bitmap-to-ASCII shader、#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#611 runes / 程序符文生成 shader

**边界与注意**

- 依赖字体纹理和噪声纹理，本地资源缺失时视觉会直接失效。
- 代码高度压缩，变量语义不直观，不适合作为初学者直接改造的版本。
- 源码中未看到明确授权；字体/噪声资源也要单独确认复用范围。

### #432 font morph / SDF 字体 morph 小品

- 原站：https://www.shadertoy.com/view/ltcXzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltcXzs-font_morph.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：1 / 案例，优先级 85
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sdf_font_morph_deep）
- 技术标签：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、2D SDF 图形、纹理采样、抗锯齿、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 SDF 字体 morph 小品。它从 16x16 ASCII 字体图集中采样当前字符和下一个字符，对字体纹理返回值做线性插值，再用距离场阈值生成字形 mask，从而让字符随时间在 ASCII 表中连续变形。附加的 pInt 和手写字符采样用于显示当前编号和标题。 在学习地图里，它是“距离场不只用于清晰文字，也能用于形状过渡”的案例。它用很少代码说明 SDF 的一个重要特性：插值距离，再做阈值，往往比插值颜色更像几何 morph。

**做法拆解**

### 当前代码阅读 char(vec2 p, int C) 是核心函数。它先判断 p 是否在 0..1 的字符局部坐标内，越界就返回一个带大距离值的空结果。有效区域内使用： 和常见字体图集一样，C 是 ASCII 编号，图集被看作 16x16 网格。这里特意使用 textureGrad 并传入 dFdx/dFdy，目的是在手动拼接图集 UV 时仍然保留合理的导数信息，减少缩放和 morph 时的采样模糊或错误 mip 选择。 主函数先把屏幕坐标按高度归一化： 随后采样当前字符和下一个字符： 这里的 ++t 会让第二次采样使用下一个 ASCII 编号，同时 fract(t) 作为两个字符之间的插值权重。注意插值发生在字体纹理返回的多通道值上，其中 .w 被当作距离场使用。后面： 通过反向 smoothstep 把距离场转成字形 mask。因为边界阈值是 .5 附近，.w 小于阈值的区域会显示出来；乘上 O.yzww 则把字体纹理的其他通道也带进颜色，形成缩略图里带一点彩边的 morph 字形。 pInt 是一个小型整数显示函数。它循环 4 位数字，把当前 ASCII 编号显示在左下角。逻辑很直接：如果负数先画负号，然后从高位到低位用 char 采样数字字符。主函数后半段把 U *= 8.，显示编号；再不断 U.x -= .5，手动采样字符 M o r p h i n g，把标题显示在右下角。 这个 shader 的美感来自距离场插值本身。两个字母的 SDF 混合后再阈值化，中间形态会产生断裂、收缩、彩色残影和有机碎片感，看起来不像普通文本，而像形状正在被重拓扑。 ### 教学拆解 建议按五步读： 1. 先读 cha…

**独特亮点**

SDF 字体可以在字形之间插值，得到比 bitmap crossfade 更有形变感的过渡。；textureGrad 适合图集采样和自定义坐标变换，能保留更可靠的纹理导数。；先混合距离场、再阈值化，是许多 SDF morph 和 boolean 动画的通用思路。；同一个字符采样函数可以同时服务主视觉、数字显示和标题文字。；反向 smoothstep 可以直接把距离场中心值转成清晰 mask。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#973 Sprite Sheet" Text Rendering / 面向大块文本的编码式 SDF 字体渲染 shader、#611 runes / 程序符文生成 shader、#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架

**边界与注意**

- 字形 morph 只是距离场插值，不保证拓扑合理；中间形态会出现断裂和残影。
- 依赖特定字体图集及其通道约定，换字体纹理后阈值和颜色可能都要重调。
- 当前示例只演示单字符区域和少量手写标题，不是完整文本排版系统。

### #223 Decodering / 透视字体图集数据墙 shader

- 原站：https://www.shadertoy.com/view/cdKBWG
- 深读：[doc](../../../01-深读源文档/逐篇分析/cdKBWG-Decodering.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_perspective_font_atlas_code_wall_deep）
- 技术标签：纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个透视字体图集数据墙 shader。它把屏幕投影到倾斜平面，按 16x16 网格划分字符格；每个格子用 hash 选择字体图集中的字符，每列有独立的跳动式滚动速度；少量格子根据随机值变成高饱和色块，其余格子保持白色字符。textureLod 使用透视深度控制 mip，帮助远处字符保持稳定。 在学习地图里，它是“字体图集驱动 UI 视觉”的案例。重点不是如何画字母，而是如何把字符格组织成有空间感、节奏感和信息密度的界面。

**做法拆解**

### 当前代码阅读 坐标先从像素变成以屏幕中心为原点的归一化平面： 然后把它升成 vec3 q=vec3(p,1)，用 erot 绕 (1,1,1) 轴旋转，再做透视除法： 这一步把普通二维字符平面变成倾斜空间面。q.z 后面还用于 textureLod，让远处/近处选择不同 mip 层，避免透视下字符过度闪烁。 网格大小固定为 16： cell 是当前字符格坐标。画面整体向上滚动： 每一列还有独立动画。hash11(cell.x) 决定这一列是否启用滚动遮罩，speed=40.*hash11(cell.x+75.) 决定列速度： 这样不同列会以不同节奏跳动，避免整面墙同步滚动。 字符选择使用 hash22(cell)。rng.x 和时间相乘后转成整数，再映射到图集中 145..194 这一段字符： 当前格子内部 uv 用 mod(p,1./grid) 得到，再加上图集偏移： 最后有两种着色。普通格子直接输出 map.r 的灰度。彩色格子由 rng.y 和时间决定，颜色来自余弦调色板，再乘 1.0-map.r，因此在彩色块里字形和背景形成反相关系。 ### 教学拆解 建议按五步读： 1. 先读 erot 和 p=q.xy/q.z。理解二维网格如何被倾斜成透视平面。 2. 再读 floor(p*grid)。字符墙的基本单位是 cell。 3. 再读列滚动。每列用 hash 得到独立速度和开关。 4. 再读字体图集采样。字符 id 被换算成图集偏移。 5. 最后读配色。彩色块不是随机噪点，而是和字符格绑定的强调层。 练习时可以把 grid 改成 8 或 32，观察信息密度；把 erot 关闭，比较平面墙和透视墙；也可…

**独特亮点**

字体图集适合做高密度信息墙，shader 只负责选择和排布字符。；用 cell 坐标 hash 可以让每列或每格有稳定随机行为。；透视变换后的 q.z 可用于控制 textureLod，降低远处闪烁。；高饱和色块和白色字符混排，能快速建立数据界面节奏。；字符动画可用离散跳动而不是连续滑动，更像屏幕刷新。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#302 Digital Rain / 最小 Matrix 数字雨 shader、#418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果、#650 The Typist / 紧凑的字符散景 shader、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...

**边界与注意**

- 字形依赖外部图集，换资源会改变可用字符范围。
- 字符选择不是语义文本，只是随机符号墙。
- 透视是单平面投影，没有真实 3D 几何或遮挡。

### #302 Digital Rain / 最小 Matrix 数字雨 shader

- 原站：https://www.shadertoy.com/view/ldccW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldccW4-Digital_Rain.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_matrix_font_atlas_rain_deep）
- 技术标签：纹理、Cubemap、视频与外部媒体、风格化插画、海报、笔触与非真实感渲染、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh、CRT_Glitch_扫描线、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个最小 Matrix 数字雨 shader。它用 16 像素网格采样字体图集，每个字符格从噪声纹理中选择随机字形；同时按列计算独立速度、相位和纵向亮度衰减。字体遮罩与绿色雨列亮度相乘，形成黑底上不断下落的字符雨。 在学习地图里，它是“文本图集 + 列动画”的入门案例。读懂这份代码后，学习者可以把同样结构扩展到更复杂的字符雨：亮头、尾迹、列深度、随机闪烁、颜色分层和后处理 glow。

**做法拆解**

### 当前代码阅读 text(vec2 fragCoord) 先把屏幕像素划成 16x16 的字符格： uv 是当前像素在字符格内部的 0..1 坐标，block 是格子位置。uv = uv*.8+.1 会把字符放大一点并留出边距，让每个字符不完全贴满格子。 字符随机选择来自 iChannel1： 随机纹理输出的 xy 被乘 16 再 floor，得到字体图集中某个 16x16 tile 的坐标。加到格内 uv 后再乘 .0625，就变成图集采样坐标。uv.x=-uv.x 用来水平翻转字形，匹配图集朝向或营造镜像字符感。 rain(vec2 fragCoord) 只关心列。先把 x 锁到 16 像素列宽： 每列的相位和速度都来自 x 的 sin/cos： y 是这一列当前像素在下落周期中的位置。颜色为： 当 y 很小，亮度很高，形成雨滴头部；随着 y 增大，亮度按反比衰减，形成尾迹。最终： 字符笔画遮罩乘绿色列亮度，就得到数字雨。 ### 教学拆解 建议按四步读： 1. 先读 text 里的 16 像素格。字符显示就是格内 uv 加图集 tile 偏移。 2. 再读随机纹理。它为每个 block 提供稳定但随时间慢变的字符 id。 3. 再读 rain。列相位、列速度和 1/y 亮度衰减制造下落。 4. 最后读乘法合成。字符形状和雨列亮度是两个独立控制层。 练习时可以把字符格从 16 改成 12 或 24，观察密度；把 1/(y*20) 改成 exp(-y*8)，比较尾迹；也可以给不同列加入深度权重，让背景列更暗。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shade…

**独特亮点**

数字雨可以拆成“字体遮罩”和“列亮度函数”。；用噪声纹理选择字体 tile，比手写字符生成更短。；每列独立速度和相位能快速避免同步感。；反比亮度衰减能做出亮头和尾巴。；先锁定 x 到列宽，再计算动画，是列式 UI 效果的常见模式。

**学习动作**

- 画一个 SDF 按钮
- 写一个小型文字渲染
- 用 buffer 存一个菜单状态

**对照阅读**

#223 Decodering / 透视字体图集数据墙 shader、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#400 Ascii Art / 经典 bitmap-to-ASCII shader、#611 runes / 程序符文生成 shader

**边界与注意**

- 字符完全依赖字体图集和随机纹理。
- 没有多层景深、模糊、bloom 或屏幕后处理。
- 亮度函数在 y 接近 0 时可能非常亮，依赖显示范围裁剪。
