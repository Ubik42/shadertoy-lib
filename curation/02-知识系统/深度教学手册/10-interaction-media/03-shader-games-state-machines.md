# 10.3 小游戏、规则系统与状态机

[返回教学手册目录](../说明.md)

所属阶段：10 交互、音频与 Shader 应用

在有限纹理状态中实现游戏规则、碰撞、实体和关卡更新。

## 学习定位

### 要掌握的概念

- 小游戏、规则系统与状态机
- 在有限纹理状态中实现游戏规则、碰撞、实体和关卡更新。

### 练习目标

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | 已深读，已有二次复查记录（reviewed_visual_and_code_interactive_game_buffer） | 一个在 Shadertoy 里实现完整 Battleship 玩法的交互 shader。Buffer A 把船只、棋盘、按钮、回合状态和最近射击编码为纹理状态，Image pass 读取这些状态并渲染 3D 舰船、海面、战争迷雾、火箭、爆… | [doc](../../../01-深读源文档/逐篇分析/7dscD2-BattleShips.md) |
| #348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid... | 已深读，已有二次复查记录（reviewed_visual_and_code_doom_sector_engine） | 这是一个把 Doom 式 2.5D 关卡、sector/sidedef 地图、实体系统、武器、敌人、门、HUD、地图和输入控制塞进 Shadertoy 的旗舰级游戏 shader。它的核心不是 SDF 场景，而是 Doom 风格的非 SD… | [doc](../../../01-深读源文档/逐篇分析/lldGDr-_SH16C_Doom.md) |
| #626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器 | 已深读，已有二次复查记录（reviewed_visual_and_code_shader_cnn_app） | Shadertoy 内的吊人游戏与手写字母识别器。它用 Buffer A 维护游戏状态和鼠标绘制输入，用 Buffer B/C/D 将 28x28 画布送入硬编码卷积网络、池化、全连接和 softmax，再由 Image pass 同时绘… | [doc](../../../01-深读源文档/逐篇分析/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| #16 Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。 | [doc](../../../01-深读源文档/逐篇分析/3lKyDR-Marble_Marcher_SE.md) |
| #860 Candy Crush / 把完整 Candy Crush 式消除游戏塞进 Shadert... | 已深读，已有二次复查记录（reviewed_visual_and_code_match3_buffer_game_musicstream_metadata） | 一个把完整 Candy Crush 式消除游戏塞进 Shadertoy 多 pass 的案例。它用 Buffer A 当游戏内存和状态机，Buffer B 并行检测横纵匹配，Buffer C 聚合全局匹配结果，Image pass 绘制糖… | [doc](../../../01-深读源文档/逐篇分析/XdtSDH-Candy_Crush.md) |
| #904 [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy... | 已深读，已有二次复查记录（reviewed_visual_and_code_contra_sprite_game） | 这是一个把 Contra 横版动作游戏压进 Shadertoy 的多 pass 作品。它用 Buffer A 的固定像素保存玩家、敌人、子弹、Boss、桥和关卡状态，用 keyboard 驱动移动、跳跃、趴下、潜水和射击，用三个渲染 bu… | [doc](../../../01-深读源文档/逐篇分析/XltGDr-_SH16C_Contra.md) |
| #909 [SH17B] Pixel Shader Dungeon / 这是一个完整的 shader 回合制地牢游戏 | 已深读，已有二次复查记录（reviewed_visual_and_code_shader_dungeon_game_preview_gap） | 这是一个完整的 shader 回合制地牢游戏。它把游戏状态编码进反馈 buffer 的少量 texel，用 Buffer A 更新规则和敌人回合，用 Buffer B 保存可变化地图，用 Buffer C/D 绘制背景和前景 sprite… | [doc](../../../01-深读源文档/逐篇分析/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| #10 GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_keyboard_slow_preview） | GPU framebuffer Tetris 状态机 shader。它把每个 Tetris 棋盘压成 bit-packed buffer 数据，用 Buffer A 更新游戏逻辑、Buffer B 处理键盘/鼠标输入，Image pass… | [doc](../../../01-深读源文档/逐篇分析/3dlSzs-GLSL_Auto_Tetris.md) |

### 横向比较顺序

- 交互状态、GUI 与 Shader 应用：11 个。先读 #476 Bricks Game / 完整的 Shadertoy 打砖块游戏、#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...，比较输入纹理语义、FFT/waveform 采样、交互状态保存，以及输入是改颜色、改几何还是改时间结构。

本章学习目标：在有限纹理状态中实现游戏规则、碰撞、实体和关卡更新。

## 本章技术分布

- Shader 数量：11
- 难度范围：5-5
- 角色结构：封顶 10，参考 1
- 预览能力：视觉可预览 8，完整可预览 3
- 整理质量：初次深读 11，二次复查 11，二次审计候选 11

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 状态纹理布局、寻址与紧凑数据结构 | 11 |
| Buffer 管线、反馈初始化与状态生命周期 | 6 |
| Shader GUI、编辑器与可视化工具 | 4 |
| 鼠标、键盘与交互状态 | 3 |
| 字形寻址、位图数据与 Shader 排版 | 3 |
| CRT、Glitch、像素化与显示设备模拟 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 波面、海洋、水滴与水面光学 | 1 |
| 固定反弹路径追踪与材质散射 | 1 |
| 火焰、等离子与燃烧密度场 | 1 |
| 卷积、模糊、Bloom 与邻域核 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 交互状态、GUI 与 Shader 应用（11）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期、Shader GUI、编辑器与可视化工具。 本章目标仍然是：在有限纹理状态中实现游戏规则、碰撞、实体和关卡更新。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #476 Bricks Game / 完整的 Shadertoy 打砖块游戏 | 5 | 封顶 | Shadertoy 没有普通内存，但可以用小尺寸 buffer 纹理当游戏状态寄存器。；游戏逻辑和渲染分 pass，可以让 Image pass 保持纯绘制。；2D SDF 适合… |
| #626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器 | 5 | 参考 | 用固定像素位置保存小型应用状态，例如游戏状态、点击锁、当前预测、分辨率哨兵和当前单词长度。；手写画布可以直接存在 buffer 中，鼠标按下时对邻近像素加笔刷强度，Clear 或… |
| #208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | 5 | 封顶 | Shadertoy 没有常规内存时，可以把状态存在 feedback buffer 的固定行列里，并用 texelFetch() 当作结构化存储读写。；交互游戏可以把鼠标 ray… |
| #348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid... | 5 | 封顶 | 用 Common 定义跨 pass 数据访问 API，避免每个 buffer 重写地址和 unpack 逻辑。；用 sector/sidedef 表达室内 2.5D 关卡，是 S… |
| #16 Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | 5 | 封顶 | 复杂交互 shader 可以把状态、物理、渲染和 UI 分到不同 buffer。；距离估计函数不仅能渲染分形，也能给游戏碰撞和关卡逻辑服务。；菜单文字可以直接用 shader 字… |
| #860 Candy Crush / 把完整 Candy Crush 式消除游戏塞进 Shadert... | 5 | 封顶 | 反馈 buffer 可以作为结构化内存，适合保存棋盘、粒子、简单实体、分数和输入历史。；复杂交互 shader 应把逻辑 pass 和绘制 pass 分开，Image pass … |

## 案例详解

### #208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...

- 原站：https://www.shadertoy.com/view/7dscD2
- 深读：[doc](../../../01-深读源文档/逐篇分析/7dscD2-BattleShips.md)
- 学习位置：10 交互、音频与 Shader 应用 / 小游戏、规则系统与状态机
- 难度与角色：5 / 封顶，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_interactive_game_buffer）
- 技术标签：火焰、等离子与燃烧密度场、Shader GUI、编辑器与可视化工具、波面、海洋、水滴与水面光学、状态纹理布局、寻址与紧凑数据结构、包围代理、分层查询与混合加速
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

一个在 Shadertoy 里实现完整 Battleship 玩法的交互 shader。Buffer A 把船只、棋盘、按钮、回合状态和最近射击编码为纹理状态，Image pass 读取这些状态并渲染 3D 舰船、海面、战争迷雾、火箭、爆炸、坐标和按钮 UI，是学习“shader 里做小游戏状态机”的代表条目。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image 的多 pass 交互 shader。核心是把游戏状态编码到 Buffer A 纹理中，再由 Image pass 读取状态渲染。 关键路径： - Common pass 定义游戏常量：SHIPS_CNT = 10，船只位置/旋转/交互占用行，GAME_STATE_LINE、LAST_SHOT_LINE、ENEMY_HIT_COUNT_LINE，以及 GAME_STATE_POSITIONING / READY_TO_PLAY / AIMING / FIRE / ENEMY_TURN / ENEMY_FIRE / END 等状态机枚举。 - Common 还包含 camera 切换、ray 创建、SDF primitive、船体模型 boat1/boat2/boat3/boat4、飞机、按钮、ASCII/2D 船图标、爆炸和文字绘制函数。 - Buffer A 保存状态：calcPosition() 更新船位置，calcRotation() 更新旋转，interaction() 处理拖拽摆船，validShot() 判断点击是否为合法射击，gameState() 推进回合状态。 - Buffer A 的 gameField() 维护棋盘格：摆船阶段写入船占用，射击阶段写入命中/未命中和时间；lastMove() 保存最近射击；buttons() 保存按钮状态。 - Buffer A 的 mainImage() 根据 fragCoord 的整数坐标决定当前像素代表哪条状态记录：船位置行、旋转行、交互行、棋盘格、游戏状态、最近射击、敌方命中计…

**独特亮点**

Shadertoy 没有常规内存时，可以把状态存在 feedback buffer 的固定行列里，并用 texelFetch() 当作结构化存储读写。；交互游戏可以把鼠标 ray 投到世界平面，再把命中点转成棋盘 cell。；复杂 SDF 模型可以先用 bounding box 筛候选，再只细算最近船体，避免每条 ray 都完整求所有船。；字体、按钮、爆炸和准星都能用 2D SDF/线段函数绘制，不需要额外 UI 框架。

**学习动作**

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...、#904 [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy...

**边界与注意**

- 强依赖鼠标交互和 buffer self-feedback，静态截图或单帧渲染无法验证完整玩法。
- 状态编码分散在多个固定行和宏里，可维护性比普通游戏代码差很多。
- 代码量很大，适合作为“shader 游戏工程案例”学习，不适合直接复用为生产游戏架构。

### #348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...

- 原站：https://www.shadertoy.com/view/lldGDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/lldGDr-_SH16C_Doom.md)
- 学习位置：10 交互、音频与 Shader 应用 / 小游戏、规则系统与状态机
- 难度与角色：5 / 封顶，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_doom_sector_engine）
- 技术标签：Shader GUI、编辑器与可视化工具、状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 13，keyboard 1，musicstream 1；预览 视觉可预览

**为什么读它**

这是一个把 Doom 式 2.5D 关卡、sector/sidedef 地图、实体系统、武器、敌人、门、HUD、地图和输入控制塞进 Shadertoy 的旗舰级游戏 shader。它的核心不是 SDF 场景，而是 Doom 风格的非 SDF sector trace：用墙段和 sector 拓扑决定玩家看到什么，再把实体、程序纹理、viewmodel 和 UI 合成成低分辨率游戏画面。

**做法拆解**

### 当前代码阅读 这是一个超大规模多 pass 互动游戏 shader，源码量远超普通视觉 demo。它支持方向键转向、WASD 移动、Space 射击、Enter/F 开门、Shift 奔跑、Alt 横移、L 鼠标视角、I 反转 Y、Tab 地图等输入。也就是说，它不仅画 Doom 风格墙面，而是在 shader 内实现了玩家、地图、门、敌人、武器、拾取、HUD、消息和胜负状态。 Common 层是全工程的 API。它定义键盘读取、byte packing、LoadVec4 / StoreVec4、地址映射、GameState_Read/Store，以及 Doom 式地图结构：Sector 负责地板高度、天花高度、光照和纹理编号；SideDef 负责墙段端点、长度、连接到哪个 next sector、上下中墙纹理和 flags。Map_Trace 不是 SDF raymarch，而是沿 sector/sidedef 拓扑穿行，判断 ray 何时撞到实墙、何时穿过 portal 到相邻 sector、何时命中上下墙或门。 Buffer A 承担静态数据页和部分动态地图状态。地图信息、sector、sidedef、实体出生点、字体、消息、纹理数据和加速网格都由函数写到指定像素。运行时还会更新门、动态 sector 高度和灯光。Buffer C 是主逻辑核心，读取键盘/鼠标，处理 game state、玩家移动、武器、开火、伤害、拾取、怪物 AI、火球、桶爆炸、碰撞、消息、死亡、重启和胜利。 实体系统同样被纹理化。一个 entity 会占用多行/多个 vec4，字段包括 id、类型、子类型、sector、位置、朝向…

**独特亮点**

用 Common 定义跨 pass 数据访问 API，避免每个 buffer 重写地址和 unpack 逻辑。；用 sector/sidedef 表达室内 2.5D 关卡，是 SDF 之外很重要的 shader 渲染路线。；Byte packing、固定地址和实体槽位结合，可以在 Shadertoy buffer 间维护复杂游戏状态。；关卡主体和 viewmodel 可以使用不同渲染范式：sector trace 负责空间，SDF 负责近景程序模型。；HUD、字体、消息、地图 overlay 也要当作系统设计，不要只在最终阶段临时画几行字。

**学习动作**

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#476 Bricks Game / 完整的 Shadertoy 打砖块游戏、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...

**边界与注意**

- 本地自动截图没有验证到可玩画面，当前记录以源码阅读为准。
- 依赖键盘/鼠标交互和多 buffer 状态初始化，普通静态预览容易停在黑色或前端状态。
- 工程复杂度极高，不适合作为新手照抄模板，更适合作为“shader 内游戏引擎”拆解对象。

### #626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器

- 原站：https://www.shadertoy.com/view/mtKGDw
- 深读：[doc](../../../01-深读源文档/逐篇分析/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md)
- 学习位置：10 交互、音频与 Shader 应用 / 小游戏、规则系统与状态机
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_shader_cnn_app）
- 技术标签：Shader GUI、编辑器与可视化工具、状态纹理布局、寻址与紧凑数据结构、卷积、模糊、Bloom 与邻域核、Buffer 管线、反馈初始化与状态生命周期、字形寻址、位图数据与 Shader 排版
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 12，texture 1；预览 完整可预览

**为什么读它**

Shadertoy 内的吊人游戏与手写字母识别器。它用 Buffer A 维护游戏状态和鼠标绘制输入，用 Buffer B/C/D 将 28x28 画布送入硬编码卷积网络、池化、全连接和 softmax，再由 Image pass 同时绘制游戏 UI、输入画布、预测结果和特征图可视化。适合学习 shader 内状态机、纹理化张量布局、GPU 上的最小神经网络推理和 GUI 绘制。

**做法拆解**

### 当前代码阅读 这是一个四 Buffer 加 Image 的 shader 内 CNN 应用。作者在 Image 注释里写明模型识别大写手写字母，输出 26 类；网络结构使用 4 个卷积层、两次 max pooling、一个 fully connected 层和 softmax/prediction。为了让每帧得到预测结果，作者把不同网络层拆在不同 buffer 的不同像素区域中计算。 Pass 结构可以这样读： - Common：定义难度 MAX_ATTEMPTS、40 个待猜单词字典、输入分辨率 28x28、各层 feature map 数量和输出尺寸。还用 font atlas 纹理和宏生成 UI 文本。 - Buffer A：保存吊人游戏状态和输入画布。顶部若干像素记录游戏状态、当前预测、当前单词长度、分辨率；倒数第二/三行保存隐藏单词和 26 个字母是否已尝试；其余区域累积鼠标笔迹。Try、Clear、手动点字母和 game over 都在这里更新。 - Buffer B：执行 CNN 的第 1 个卷积层、第 1 次 max pooling，以及第 4 个卷积层的一部分。权重直接硬编码成大量常数乘加，并在每层后用 ReLU。 - Buffer C：执行第 2/3 个卷积层和第 2 次 max pooling。它从前一 buffer 的 feature map 区域读取，再把结果写回自己的像素网格。 - Buffer D：执行 fully connected 层和 softmax。它先把 4x4x若干 feature map 展平成向量做全连接，再对 26 个类别做 exp 和归一化，并把最高置信预测…

**独特亮点**

用固定像素位置保存小型应用状态，例如游戏状态、点击锁、当前预测、分辨率哨兵和当前单词长度。；手写画布可以直接存在 buffer 中，鼠标按下时对邻近像素加笔刷强度，Clear 或 Try 时清空。；小型神经网络可以把权重硬编码为常数乘加，把 feature map 当作纹理中的矩形区域，用 texelFetch 精确读取。；Feature map 可视化不需要额外数据，只要把中间张量区域按比例裁出来，再用 palette 映射数值。；Shader 内 UI 可以用字体贴图 + 字符宏绘制按钮、标签和预测文本，比手写大量线段更可维护。

**学习动作**

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#909 [SH17B] Pixel Shader Dungeon / 这是一个完整的 shader 回合制地牢游戏

**边界与注意**

- 模型权重硬编码在 GLSL 中，文件体积极大，维护和修改都不方便；它展示的是可行性，不是推荐的生产部署方式。
- 识别范围限制在大写字母，作者也说明模型对 I、D、V 等字母比较吃力。
- 推理和游戏都依赖多 buffer 读写顺序、鼠标输入和字体贴图；离线预览如果不模拟交互，只能看到默认状态。

### #16 Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy...

- 原站：https://www.shadertoy.com/view/3lKyDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/3lKyDR-Marble_Marcher_SE.md)
- 学习位置：10 交互、音频与 Shader 应用 / 小游戏、规则系统与状态机
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：固定反弹路径追踪与材质散射、鼠标、键盘与交互状态、状态纹理布局、寻址与紧凑数据结构
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 7，texture 2，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。

**做法拆解**

### 当前代码阅读 common.glsl 集中定义几何、颜色编码、PBR 和关卡基础函数。de_fractal、de_marble、mengerFold、boxFold 等距离估计函数负责 Marble Marcher 的分形平台和球体碰撞；pathtrace、ggxSample、fresnel、HenyeyGreenstein 表明渲染层包含路径追踪/PBR 采样。 Buffer A 更像输入和物理状态层，包含 PhysicsIteration、KeyPressEvent、LoadLevel。Buffer B/C 负责渲染缓存、相机或时间积累，Image pass 做菜单、文字和最终输出。它是“游戏状态 + 分形 SDF + path tracing + UI”的多 buffer 工程。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：空间重复、镜像、折叠与分形距离估计、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。 学习说明： 一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。 学习要点： - 复杂交互 shader 可以把状态、物理、渲染和 UI 分到不同 buffer。 - 距离估计函数不仅能渲染分形，也能给游戏碰撞和关卡逻辑服务。 - 菜单文字可以直接…

**独特亮点**

复杂交互 shader 可以把状态、物理、渲染和 UI 分到不同 buffer。；距离估计函数不仅能渲染分形，也能给游戏碰撞和关卡逻辑服务。；菜单文字可以直接用 shader 字体绘制，不必依赖 DOM。；路径追踪和 cubemap 资源能让抽象分形平台获得更强材质感。

**学习动作**

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#556 Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma...、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#10 GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader、#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器

**边界与注意**

- 当前截图只覆盖菜单态，真正关卡玩法还需要交互录制或多帧验证。
- 多 buffer 状态依赖键盘和历史帧，静态文档无法完整证明稳定性。
- 代码体量大，适合做深度案例，不适合作为普通生成模板直接复制。

### #860 Candy Crush / 把完整 Candy Crush 式消除游戏塞进 Shadert...

- 原站：https://www.shadertoy.com/view/XdtSDH
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdtSDH-Candy_Crush.md)
- 学习位置：10 交互、音频与 Shader 应用 / 小游戏、规则系统与状态机
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_match3_buffer_game_musicstream_metadata）
- 技术标签：Shader GUI、编辑器与可视化工具、状态纹理布局、寻址与紧凑数据结构
- Pass/Input：pass buffer 3，image 1；input buffer 9，cubemap 1，musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个把完整 Candy Crush 式消除游戏塞进 Shadertoy 多 pass 的案例。它用 Buffer A 当游戏内存和状态机，Buffer B 并行检测横纵匹配，Buffer C 聚合全局匹配结果，Image pass 绘制糖果、棋盘、背景和 UI。适合学习 Shadertoy 中如何用反馈 buffer 做交互游戏、棋盘逻辑和小型状态机。

**做法拆解**

### 当前代码阅读 这是 Image + Buffer A + Buffer B + Buffer C 的多 pass 交互 shader。它没有模型资源，糖果、棋盘、背景和 UI 都由 GLSL 程序绘制；外部输入主要是背景纹理、cubemap 反射和 musicstream。 Buffer A 是整套游戏的内存和状态机。常量把棋盘设为 xCells = 10、yCells = 8，然后用 buffer 的固定像素区域保存结构化数据：mCellId 存每个格子的糖果类型、id 和透明度，mCellPos 存动画位置、起始时间和持续时间，mState 存状态、分数、步数、目标、胜负时间，mSelected0 / mSelected1 存玩家选中的两个格子，mMouse 存鼠标历史，mLerp 存动画插值参数。换句话说，它把 Shadertoy 的 RGBA buffer 当成一张小型游戏内存表。 Buffer A 的状态机很完整： 1. 初始化阶段生成棋盘、分数、步数和目标，并让糖果从上方落下。 2. Idle 阶段读取鼠标，把点击位置映射到棋盘格。 3. Switch 阶段交换相邻两个糖果，并等待匹配检测结果。 4. 如果没有匹配，进入 Switch Back，把糖果交换回去并返还步数。 5. 如果有匹配，进入 Killing，用 alpha 和爆炸效果淡出命中的糖果。 6. Refill 阶段把上方糖果下落，顶部生成新糖果。 7. 连锁匹配会继续 Kill / Refill，直到棋盘稳定，再回到 Idle 或进入胜负结束。 Buffer B 负责局部匹配检测。它对每个棋盘 cell 向左右/上下查找同类糖果，…

**独特亮点**

反馈 buffer 可以作为结构化内存，适合保存棋盘、粒子、简单实体、分数和输入历史。；复杂交互 shader 应把逻辑 pass 和绘制 pass 分开，Image pass 只负责表现会更容易维护。；局部匹配检测适合并行写入中间 buffer，全局决策再用聚合 pass 完成。；动画状态最好保存起点、终点、开始时间、持续时间，而不是每帧只保存当前位置。；对小游戏来说，UI 也是 shader 表现的一部分；文字、面板和背景需要和游戏状态同源，而不是外部 DOM。

**学习动作**

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...

**边界与注意**

- 本地 renderer 目前没有跑出完整棋盘，后续需要多帧 warm-up、固定鼠标输入回放和 buffer 尺寸检查。
- 这种设计对 Shadertoy 的反馈 buffer 语义很敏感，移植到 WebGL/Three.js 时要显式管理 ping-pong 纹理和初始化顺序。
- Buffer C 的全局扫描在小棋盘上合理，但扩展到大规模棋盘或更复杂规则时需要更系统的 GPU reduce 设计。

### #904 [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy...

- 原站：https://www.shadertoy.com/view/XltGDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/XltGDr-_SH16C_Contra.md)
- 学习位置：10 交互、音频与 Shader 应用 / 小游戏、规则系统与状态机
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_contra_sprite_game）
- 技术标签：CRT、Glitch、像素化与显示设备模拟、状态纹理布局、寻址与紧凑数据结构
- Pass/Input：pass buffer 4，image 1；input buffer 7，keyboard 1，musicstream 1；预览 视觉可预览

**为什么读它**

这是一个把 Contra 横版动作游戏压进 Shadertoy 的多 pass 作品。它用 Buffer A 的固定像素保存玩家、敌人、子弹、Boss、桥和关卡状态，用 keyboard 驱动移动、跳跃、趴下、潜水和射击，用三个渲染 buffer 分层绘制背景、角色、特效和 UI，最后在 Image pass 加 CRT 后期。学习价值主要在“如何在没有脚本运行时、没有外部 sprite 图集的 GLSL 环境里搭一个 2D 游戏循环”。

**做法拆解**

### 当前代码阅读 这是一个完整横版动作游戏，而不是单 pass 视觉 demo。Buffer A 是核心状态机，固定 texel 被当作小型 ECS 表使用：txPlayer 存位置和跳跃信息，txPlayerState 存站立/趴下/跳跃/落水等动作状态，txPlayerDir 存朝向和无敌时间，txPlayerWeapon 存武器、冷却、射速和子弹数量，后面还有相邻 texel 用于士兵、狙击手、玩家子弹、敌方子弹、爆炸、命中、炮台、道具、Boss 核心/炮管/子弹、桥和 txGameState。 每一帧 Buffer A 先从上一帧读取这些 texel，再读取键盘方向、A/Q 射击、S/W 跳跃。角色逻辑会根据当前是否在水中、是否趴下、是否跳跃、是否落下、是否碰撞桥面或地形来更新动作；相机在玩家过屏幕中线后滚动；射击逻辑会检查现有玩家子弹槽位，找到空槽后写入新子弹；敌兵、狙击手、炮台和 Boss 也按固定槽更新。碰撞不是黑盒物理，而是显式的矩形/点测试：玩家子弹打敌人、敌人子弹打玩家、玩家拾取道具、Boss 部件受击、桥爆炸等都写在状态更新器里。 Buffer B/C/D 把游戏画面拆成传统 2D 游戏管线。Buffer B 更偏背景和大场景，例如丛林、桥、岸线、Boss 场景底层；Buffer C 绘制人物、敌兵、炮台和动作 sprite，源码里有大量 SpriteBill*、SpriteSoldier、SpriteSniper、SpriteTurret、SpriteWaterCircle 这类手写像素函数；Buffer D 继续叠加子弹、爆炸、道具、生命、Stage / Game Over / Vic…

**独特亮点**

用固定 texel schema 做状态表，适合少量实体、固定槽位、强演示性质的 Shadertoy 游戏。；子弹和敌人可以用 slot pool 管理：每帧扫描空槽、写入新实体、死亡后清空槽。；手写 sprite 函数能完全摆脱贴图依赖，但要把局部坐标、透明度和动画帧设计清楚。；背景、实体、特效、UI、后期按 pass 分层，能避免大型 shader 变成一个不可读的 Image pass。；CRT、像素化、色差等显示效果放在最后一层，便于在教学中单独开关对比。

**学习动作**

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#556 Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma...、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...

**边界与注意**

- 当前本地样张不可信，离线工具需要注入 Space/方向/射击等输入并连续跑多帧。
- 固定 texel 布局很适合比赛作品，但不适合频繁扩容的通用游戏框架。
- 程序化 sprite 的维护成本高，换皮或新增动画不如贴图工作流直观。

### #909 [SH17B] Pixel Shader Dungeon / 这是一个完整的 shader 回合制地牢游戏

- 原站：https://www.shadertoy.com/view/Xs2fWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md)
- 学习位置：10 交互、音频与 Shader 应用 / 小游戏、规则系统与状态机
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_shader_dungeon_game_preview_gap）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期、字形寻址、位图数据与 Shader 排版、平铺、极坐标、对称与重复图案
- Pass/Input：pass buffer 4，image 1；input buffer 12，keyboard 1，musicstream 1，texture 1；预览 视觉可预览

**为什么读它**

这是一个完整的 shader 回合制地牢游戏。它把游戏状态编码进反馈 buffer 的少量 texel，用 Buffer A 更新规则和敌人回合，用 Buffer B 保存可变化地图，用 Buffer C/D 绘制背景和前景 sprite，最后在 Image pass 合成 fog-of-war、血条、经验、钥匙和日志。它的亮点不是某一个渲染公式，而是把“状态机、地图、AI、sprite、UI”压进 Shadertoy 多 pass 体系。

**做法拆解**

### 当前代码阅读 这个 shader 的设计非常像一台用 fragment shader 搭出来的小型游戏机。四个 buffer 分别承担游戏状态、地图、背景 sprite、前景 sprite，Image pass 做最终合成和 UI。 Buffer A 是主游戏循环和存档层。GameState 结构包含 tick、HP、level、XP、钥匙数量、玩家位置、动画帧、朝向、当前状态、敌人数组、日志数组等。LoadState 和 SaveState 把这些字段读写到固定 texel，例如玩家核心状态放在 (0,0) 附近，敌人和日志占用后续小块区域。由于 Shadertoy buffer 能反馈上一帧，像素就变成了存档槽。 回合制逻辑也在 Buffer A。方向键触发移动，走向敌人时不是移动而是攻击；撞墙会跳过一回合；踩陷阱会扣血；拾取食物、药水、钥匙会更新状态；进入楼梯会切换下一层。敌人更新由 UpdateEnemies 处理：死敌给经验，活敌会朝玩家靠近，接近时攻击。SpawnEnemies 根据玩家附近的 spawner 位置刷出敌人，UpdateLog 管理飘字和事件日志寿命。 Buffer B 是地图层。它用 packed integer 和位运算生成 tile / item 信息，再根据玩家行为更新地图：拿走道具、打开锁门、触发陷阱、敌人死亡留下尸体等。地图不是每帧纯静态重算，而会根据游戏状态逐步改变。 Buffer C 绘制背景世界，包括地板、土、水、木头、墙、门、楼梯、钥匙、食物、药水、陷阱、苔藓、尸体等 tile sprite。Buffer D 绘制前景角色，包括玩家头部/身体/走路/攻击帧，老…

**独特亮点**

用 feedback buffer 的固定 texel 保存 GameState，可以在纯 shader 中实现存档式状态机。；回合制规则比连续物理更适合 Shadertoy，因为每次输入只修改有限字段。；地图数据和 sprite 渲染分离，可以让 tile 既是玩法数据又能被不同绘制层复用。；背景 sprite、前景 sprite、UI 合成分 pass 后，复杂小游戏仍然能保持结构清晰。；文字、血条、经验条和日志是 shader 游戏可玩性的关键，不应只关注画面主体。；交互预览需要注入键盘输入并录制多帧，静态首帧通常无法展示游戏内容。

**学习动作**

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#476 Bricks Game / 完整的 Shadertoy 打砖块游戏、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...

**边界与注意**

- 本地自动预览还没复现完整可玩画面，需要键盘输入、feedback warm-up 和正确音乐/纹理输入。
- 它借鉴 Pixel Dungeon 的玩法和视觉语言，教学中应强调机制学习，不应把它当作完全原创商业素材。
- 大量状态被手工编码到 texel，扩展实体数量或规则会快速增加维护成本。

### #10 GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader

- 原站：https://www.shadertoy.com/view/3dlSzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/3dlSzs-GLSL_Auto_Tetris.md)
- 学习位置：10 交互、音频与 Shader 应用 / 小游戏、规则系统与状态机
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_keyboard_slow_preview）
- 技术标签：鼠标、键盘与交互状态、状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，keyboard 1；预览 视觉可预览

**为什么读它**

GPU framebuffer Tetris 状态机 shader。它把每个 Tetris 棋盘压成 bit-packed buffer 数据，用 Buffer A 更新游戏逻辑、Buffer B 处理键盘/鼠标输入，Image pass 同时显示主棋盘和大量小棋盘，是学习多 pass feedback、键盘输入和 shader 状态编码的工程样本。

**做法拆解**

### 当前代码阅读 这是一个把 Tetris 逻辑和 UI 都写进 GLSL 的多 buffer 工程，结构为 Common + Buffer A + Buffer B + Image。 关键路径： - common.glsl 定义棋盘大小 msize=10x22、动作编码、AI 数量、速度、方块形状数组、bit packing 和数字字体。 - 2022 版默认启用 use_uint_map，用 7 个 uint 保存 220 bit 棋盘，而不是老版本 int array。 - Buffer A 是核心游戏状态更新：load_mapbits() 解包棋盘，block_byid() 装载当前方块，check_block_at() 判断碰撞，delete_line_at() 清行，player_AI_logic() / data_action() 执行玩家或 AI 动作。 - Buffer B 是 UI 和输入控制层：从 keyboard texture 读取方向键，生成 left_l/right_l/down_l/rotate_l，同时处理鼠标滚动、选中棋盘和 reset。 - Image pass 读取两个 buffer，把中央大棋盘和左右小棋盘画出来；board_box()、lines()、PrintInt() 负责棋盘格、方块和编号。 这个 shader 的价值不在视觉特效，而在“把大量小状态机并行塞进 framebuffer”的工程方法。它适合归入 interaction-game-ui、multi-pass-feedback 和 shader-as-compute 参考。 Pass 结构如下： | P…

**独特亮点**

小型离散状态可用 bit packing 写进 uint 或 RGBA 像素，减少 framebuffer 占用。；把逻辑动作和执行动作分层编码，能避免不同 pass 同时读写同一部分状态时互相污染。；复杂交互 shader 要给初始化留足帧数；本地截图需要约 20 秒才稳定显示。；游戏 UI 可以完全由 SDF box、bitmap font 和 buffer 状态绘制，不依赖 DOM。

**学习动作**

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#556 Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma...、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...、#16 Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy...

**边界与注意**

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到项目时要按限制处理。
- 默认 #define no_AI，完整 AI/BOTS 运行需要改 Common 宏并承受更长编译时间。
- 依赖 keyboard 和 mouse，自动截图只能验证默认运行状态，不能代表真实可玩性。

### #64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...

- 原站：https://www.shadertoy.com/view/4dKXDG
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dKXDG-Crossy_Penguin_MIGJRV_.md)
- 学习位置：10 交互、音频与 Shader 应用 / 小游戏、规则系统与状态机
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_crossy_sdf_game）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、Sphere Tracing、命中条件与法线估计、Hash、伪随机与采样序列、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 2，image 1；input buffer 4，texture 2，keyboard 1，musicstream 1；预览 视觉可预览

**为什么读它**

这是一个把 Crossy Road 类型玩法改写成 Shadertoy 多 pass 游戏的作品。它用少量 buffer texel 保存玩家、分数、随机种子和状态机，用程序化 lane 生成雪地、冰路、水道、树、浮冰和移动危险物，用 tile-aware SDF raymarch 渲染等距低多边形世界，再由 Image pass 叠加标题和游戏 UI。学习价值在于“如何让一个 endless tile game 的逻辑结构和 SDF 场景结构保持一致”。

**做法拆解**

### 当前代码阅读 这是一个完整交互游戏而不是单纯 raymarch 画面。Buffer A 负责状态更新，用 kTexState1 到 kTexState5 的几个 texel 保存游戏状态：当前是标题/游戏中/死亡/重启、状态计时、随机种子、当前格与下一格坐标、移动计时、当前旋转与目标旋转、视觉坐标、死亡原因、分数和 framebuffer scale。LoadState / StoreState 把这些结构化字段映射到 buffer 像素，GameSetState、GameRestart、GameUpdate 再根据键盘和 tile 行为推进状态机。 程序化关卡以 lane/chunk 方式生成。GetSceneTileIndex(z) 把前进方向分成每 5 格一组的 chunk，再用噪声纹理和随机种子决定这一段是雪地、冰路还是水道。GetSceneTileBehaviour(loc) 把视觉 tile 转换成玩法语义：雪地里随机树木是 obstacle，水面上只有移动浮冰可站，否则是 water death，冰路上横向移动的 sled 是 hazard，超出道路宽度则是 out-of-screen。这样渲染和玩法共用一套 tile 坐标，但“看起来是什么”和“能不能站”被清晰分开。 Buffer B 是低分辨率等距场景渲染。它用 SDF/box 拼出企鹅、树、雪块、冰面、水面、雪橇和环境，Raymarch 采用正交等距相机，并且是 tile-aware：ray 接近 z 方向 tile 边界时会限制步长，避免一次跨过不同 tile 的 SDF 变化。后面接材质、AO、阴影、直接光和间接光。Image pa…

**独特亮点**

先定义固定 texel schema，再写 LoadState / StoreState，大型交互 shader 才能读得懂。；程序化 endless lane 要同时输出视觉类别和玩法行为，避免渲染和碰撞各写一套随机逻辑。；移动平台需要把玩家坐标纳入 tile 速度场，而不是只在死亡检测里判断是否安全。；SDF 低模物体适合格子化、等距、玩具感世界，box / capsule / sphere 组合就能覆盖大部分对象。；Tile-aware raymarch 可用于任何“分块条件 SDF”场景，减少跨 tile 步进造成的漏检。

**学习动作**

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...、#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#904 [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy...

**边界与注意**

- 本地预览编译失败，当前视觉判断以缩略图和源码结构为准。
- 游戏依赖 keyboard、buffer feedback 和 musicstream，批量截图工具难以覆盖真实交互体验。
- SDF raymarch 对这类小场景很有表现力，但性能和兼容性不如常规 mesh/instancing 管线稳定。

### #556 Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma...

- 原站：https://www.shadertoy.com/view/Ms3XWN
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms3XWN-Pacman_Game.md)
- 学习位置：10 交互、音频与 Shader 应用 / 小游戏、规则系统与状态机
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pacman_game_cc_by_nc_sa）
- 技术标签：CRT、Glitch、像素化与显示设备模拟、鼠标、键盘与交互状态、状态纹理布局、寻址与紧凑数据结构
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，keyboard 1；预览 视觉可预览

**为什么读它**

一个在 Shadertoy 多 pass 中实现的完整 Pacman 小游戏。Buffer A 把地图、角色、幽灵、得分和生命都编码在纹理像素状态里并逐帧更新；Buffer B 用 SDF 绘制迷宫和角色；Image pass 对游戏画面做 CRT 扫描线和荧幕滤镜。

**做法拆解**

### 当前代码阅读 Common 定义所有状态纹理地址：Pacman 位置、下一移动方向、剩余点数、游戏状态、四个幽灵位置、模式、生命数和地图 cell 区域。Buffer A 是游戏逻辑和持久状态。它用宏把 31x31 左右对称地图编码进整数表，loadValue/storeValue 在纹理像素里读写状态，mainImage 只计算数据区域，处理 reset、按键输入、Pacman 移动、吃点、幽灵移动、碰撞、生命和 game over。 Buffer B 是较干净的 2D 渲染 pass：drawMap 根据 cell 类型画墙、点和能量球，drawPacman 用圆形 SDF 加随时间开合的嘴，drawGhost 用圆/盒组合和波浪底边画幽灵，drawScore 通过整数 LUT 画数字。Image pass 再把 Buffer B 结果经过 Timothy Lottes 风格 CRT 后处理：扫描线、mask、Gaussian horizontal taps、线性/sRGB 转换，做出街机屏幕质感。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。 学习说明： 一个在 Shadertoy 多 pass 中实现的完整 Pacman 小游戏。Buffer A 把地图、角色、幽灵、得分和生命都编码在纹理像素状态里并逐帧更新；Buffer B 用 SD…

**独特亮点**

小游戏可以把状态机编码进低分辨率 buffer，每个像素相当于一个变量或地图单元。；宏编码静态地图非常节省外部资源，左右对称地图还可只写半边。；SDF 角色绘制适合 Pacman 这类几何简单、需要平滑缩放的 2D 游戏。；把逻辑 pass、渲染 pass、CRT pass 分离，是 ShaderToy 游戏结构的好范例。

**学习动作**

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#904 [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy...、#10 GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader、#208 BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法...、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不适合直接纳入可训练/商用语料；可作为本地学习和理解文档。
- 键盘交互和历史 buffer 对预览器支持要求高，静态截图无法展示完整可玩性。
- 游戏规则是高度专用实现，不是通用 ECS 或游戏框架。

### #476 Bricks Game / 完整的 Shadertoy 打砖块游戏

- 原站：https://www.shadertoy.com/view/MddGzf
- 深读：[doc](../../../01-深读源文档/逐篇分析/MddGzf-Bricks_Game.md)
- 学习位置：10 交互、音频与 Shader 应用 / 小游戏、规则系统与状态机
- 难度与角色：5 / 封顶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_bricks_game_state_sdf_deep）
- 技术标签：闪电、极光、霓虹与发光能量线、状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期、字形寻址、位图数据与 Shader 排版
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，musicstream 1；预览 视觉可预览

**为什么读它**

一个完整的 Shadertoy 打砖块游戏。它把游戏逻辑压缩进 14x14 buffer 纹理，用 texel 当寄存器保存球、挡板、分数、胜负状态、碰撞时间和砖块状态；Buffer A 读取键盘/鼠标并做 sweep collision，Image pass 再用 2D SDF、bit 字体、阴影和 glow 渲染成可交互的霓虹打砖块界面。

**做法拆解**

### 当前代码阅读 这是典型 Shadertoy multipass 游戏。Buffer A 是 14x14 的“游戏内存”：前几个 texel 保存球位置/速度、挡板位置、分数、状态、最后碰撞信息，后面的 txBricks 区域保存每块砖是否存在和被击中时间。注释里说得很直接：整个游戏逻辑会在 14x14 的每个像素上运行，最后通过地址过滤只把当前 texel 需要存的信息写回。 Buffer A 的输入来自上一帧 Buffer A、keyboard 和鼠标。初始化时，球放在挡板上方，砖块区域填成可见，边缘无效砖块被清掉。游戏进行时，如果鼠标按下就按鼠标 x 控制挡板；否则读取左右方向键。Space 在 game over / win 状态下负责重开。metadata 里挂了 musicstream，但当前源码没有读取音频通道。 球的碰撞不是简单“每帧移动后检查重叠”，而是 sweep collision。iPlane 检测移动圆盘与墙面线段的相交时间，iBox 检测移动圆盘与挡板/砖块 box 的相交时间。每帧最多做 3 次 sweep，找到最早碰撞、移动到碰撞点、反射速度，再用剩余距离继续走。这比离散碰撞稳定，球速度高时不容易穿过砖块。 碰到挡板时，速度会根据挡板移动方向和一点随机扰动调整，让玩家能“切球”；碰到砖块时，分数加 1，目标砖块 texel 写成不可见并记录 iTime，Image pass 用这个时间做消失 glow。球掉出底部则 state=1 game over；分数超过 131.5 则 state=2 win。 Image pass 只负责渲染。它从 Buffer A 取状态，用 2D …

**独特亮点**

Shadertoy 没有普通内存，但可以用小尺寸 buffer 纹理当游戏状态寄存器。；游戏逻辑和渲染分 pass，可以让 Image pass 保持纯绘制。；2D SDF 适合画带圆角、阴影、发光的游戏 UI 元件。；sweep collision 比移动后重叠检测更适合高速小球，能减少穿砖和穿墙。；碰撞时间本身也可以作为表现数据，用来驱动 glow、形变和消失动画。

**学习动作**

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#348 [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid...、#64 Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade...、#626 Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器、#909 [SH17B] Pixel Shader Dungeon / 这是一个完整的 shader 回合制地牢游戏

**边界与注意**

- 强依赖键盘/鼠标输入；批量截图只能捕捉初始状态。
- 游戏规则写在 shader 中，调试难度比普通 JS/引擎游戏高。
- 许可证为 CC BY-NC-SA，后续公开复用要注意。
