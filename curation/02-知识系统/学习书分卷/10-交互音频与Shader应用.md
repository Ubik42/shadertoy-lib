# 10. 10 交互、音频与 Shader 应用

[返回总目录](../Shader学习书.md)

学习输入、媒体和状态如何把纯画面变成可操作工具、游戏或音画系统。

## 10.1 鼠标、键盘与交互状态

正确解释 iMouse、键盘纹理、按下/边沿/切换状态和输入注入。

### 要掌握的概念

- 鼠标、键盘与交互状态
- 正确解释 iMouse、键盘纹理、按下/边沿/切换状态和输入注入。

### 练习目标

- 在源码中定位“鼠标、键盘与交互状态”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 974 | Interactive Fluid Simulation / Interactive Fluid Simulation 可作... | 5 | reference | Interactive Fluid Simulation 可作为“Shadertoy 多 buffer 实时流体”的基础案例。它不依赖外部纹理，只依赖反馈顺序和鼠标输入；复刻时优先保留状态打包、三次 solver 推进和鼠标 trail 注入，调色可以后置替换。 | [doc](../../01-深读源文档/逐篇分析/XtGcDK-Interactive_Fluid_Simulation.md) |
| 806 | Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles... | 5 | capstone | 一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数、色差、桶形畸变和音乐氛围。 | [doc](../../01-深读源文档/逐篇分析/wtS3W3-Sunset_Drive_Unlimited.md) |
| 416 | Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | 1 | tutorial | 一个 Shadertoy 键盘输入纹理的最小可视化示例。它展示了如何用 texelFetch(iChannel0, ivec2(key, row), 0) 读取当前按下、单次按下和 toggle 三类状态，并把它们映射成稳定的 UI 反馈。 | [doc](../../01-深读源文档/逐篇分析/lsXGzf-Input_-_Keyboard.md) |
| 589 | Input - Mouse / 最小 Shadertoy 鼠标输入语义教程 | 1 | tutorial | 一个最小 Shadertoy 鼠标输入语义教程。它把 iMouse 归一化到屏幕坐标，用红点显示 iMouse.xy 的按住位置，用蓝点显示 abs(iMouse.zw) 的点击位置；鼠标按住时，在这两个点之间绘制黄色线段；发生点击时，在中心显示白色圆。它清楚展示了 iMouse 的坐标和状态位如何组合使用。 在学习地图里，它应该作为交互 shader 的… | [doc](../../01-深读源文档/逐篇分析/Mss3zH-Input_-_Mouse.md) |
| 321 | synthetic aperture / 合成孔径/相控阵干涉可视化 shader | 3 | reference | 一个合成孔径/相控阵干涉可视化 shader。它让多个波源的相位按鼠标目标点校准，使波在目标位置相干叠加，并可切换源分布、距离衰减和波/能量显示模式。 | [doc](../../01-深读源文档/逐篇分析/ldlSzX-synthetic_aperture.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 974 | Interactive Fluid Simulation / Interactive Fluid Simulation 可作... | 鼠标、键盘与交互状态 | 5 | reference | 96 | [doc](../../01-深读源文档/逐篇分析/XtGcDK-Interactive_Fluid_Simulation.md) |
| 806 | Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles... | 鼠标、键盘与交互状态 | 5 | capstone | 95 | [doc](../../01-深读源文档/逐篇分析/wtS3W3-Sunset_Drive_Unlimited.md) |
| 416 | Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | 鼠标、键盘与交互状态 | 1 | tutorial | 92 | [doc](../../01-深读源文档/逐篇分析/lsXGzf-Input_-_Keyboard.md) |
| 589 | Input - Mouse / 最小 Shadertoy 鼠标输入语义教程 | 鼠标、键盘与交互状态 | 1 | tutorial | 89 | [doc](../../01-深读源文档/逐篇分析/Mss3zH-Input_-_Mouse.md) |
| 321 | synthetic aperture / 合成孔径/相控阵干涉可视化 shader | 鼠标、键盘与交互状态 | 3 | reference | 88 | [doc](../../01-深读源文档/逐篇分析/ldlSzX-synthetic_aperture.md) |

## 10.2 Shader GUI、编辑器与可视化工具

组织控件命中、布局、文字、参数编辑和工具状态。

### 要掌握的概念

- Shader GUI、编辑器与可视化工具
- 组织控件命中、布局、文字、参数编辑和工具状态。

### 练习目标

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 907 | Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | 5 | reference | 一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pass 合成背景、图片窗口和控件界面。 | [doc](../../01-深读源文档/逐篇分析/Xs2cR1-Super_Shader_GUI_98.md) |
| 971 | Space Race / 大型单 pass 太空赛车 raymarch shader | 5 | reference | 一个大型单 pass 太空赛车 raymarch shader。它用 path() 驱动赛道和相机，用 SDF/DE 写出车体、分形赛道、隧道和发光管，并在 raymarch() 中叠加一次反射、glow trap、星空、行星和 HUD，是学习复杂实时程序场景组织方式的参考。 | [doc](../../01-深读源文档/逐篇分析/XtfGzj-Space_Race.md) |
| 8 | GRIS Pause Menu / 键盘驱动的极简暂停菜单 | 3 | tutorial | 一个键盘驱动的极简暂停菜单。Buffer A 读取方向键并保存一个平滑状态值；Image pass 用纯 2D SDF 绘制同心圆、虚线圆、轨道点和旋转装饰，其中一个点由键盘状态控制。 | [doc](../../01-深读源文档/逐篇分析/3dl3RH-GRIS_Pause_Menu.md) |
| 38 | Basic Color Picker / Shadertoy 内可复用 HSV 取色器 | 3 | tutorial | 一个 Shadertoy 内可复用 HSV 取色器。Common 提供 picker_do、piker_draw、picker_getRGB 三个接口；Buffer A 通过自反馈只用第一个像素保存 HSV 和拖动状态；Image pass 从 buffer 取当前颜色渲染球体场景，再用 2D SDF 绘制 SV 方块、hue 竖条和 marker。 在学… | [doc](../../01-深读源文档/逐篇分析/4cjBDc-Basic_Color_Picker.md) |
| 250 | UI Test 5 / 科幻 HUD 组件实验 shader | 4 | reference | 一个科幻 HUD 组件实验 shader。它用 SDF 字体、线框、箭头、图表和圆形仪表构成 2D 覆盖层，同时用 raymarch 渲染中心的 3D ring 组件，展示如何把屏幕空间 UI 与可旋转的 3D 界面零件合成到同一画面。 | [doc](../../01-深读源文档/逐篇分析/Dsf3WH-UI_Test_5.md) |
| 114 | 2D Vector Field Flow / 矢量场/速度场可视化工具 | 2 | tutorial | 一个矢量场/速度场可视化工具。它按固定 tile 采样向量，用隐式距离绘制抗锯齿箭头，同时把逐像素向量映射成背景颜色，适合调试流体、光流、速度 buffer 或 flow map。 | [doc](../../01-深读源文档/逐篇分析/4s23DG-2D_Vector_Field_Flow.md) |
| 779 | Futuristic 3D circle / 多 pass 未来 HUD 圆环效果 | 4 | core | 一个多 pass 未来 HUD 圆环效果。它在 Buffer A 中把多层平面投影当作 3D UI 面板，绘制圆环、虚线、点阵、扇区和伪文字，再经过三层 blur 和最终阈值增强，形成发光的蓝色科技圆盘。 | [doc](../../01-深读源文档/逐篇分析/WsG3D3-Futuristic_3D_circle.md) |
| 577 | Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader | 4 | core | Curved Surface Reflection 是一个交互式 2D 曲面反射模拟 shader。它用反馈 buffer 存储曲线采样、控制点和历史光照；每帧随机发射少量彩色光线，计算与曲线折线段的最近交点，用切线法线做反射，并通过时间积累形成连续光带。它的学习价值在于展示 Shadertoy 里如何把“UI 状态 + 几何数据 + 渲染历史”塞进同一个… | [doc](../../01-深读源文档/逐篇分析/msjXDR-Curved_Surface_Reflection.md) |
| 960 | Interactive thinks / 带内置滑杆的交互式体积噪声 shader | 4 | reference | 一个带内置滑杆的交互式体积噪声 shader。Buffer A 存储并绘制四个 slider；Image pass 用 slider 参数驱动 spiral noise 距离/密度函数，并通过体积 raymarch 累积彩色发光云膜，形成可调的星云、有机结构和能量场效果。 | [doc](../../01-深读源文档/逐篇分析/Xt3SR4-Interactive_thinks.md) |
| 117 | Oblivion radar / 纯 2D 科幻雷达界面 | 2 | core | 一个纯 2D 科幻雷达界面。它用圆环、分段弧、扫描线、箭头、十字刻度、目标点和闪烁报警圈叠加出 HUD 雷达，并通过时间角度控制扫描扇区与目标移动。 | [doc](../../01-深读源文档/逐篇分析/4s2SRt-Oblivion_radar.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 907 | Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | Shader GUI、编辑器与可视化工具 | 5 | reference | 96 | [doc](../../01-深读源文档/逐篇分析/Xs2cR1-Super_Shader_GUI_98.md) |
| 971 | Space Race / 大型单 pass 太空赛车 raymarch shader | Shader GUI、编辑器与可视化工具 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/XtfGzj-Space_Race.md) |
| 8 | GRIS Pause Menu / 键盘驱动的极简暂停菜单 | Shader GUI、编辑器与可视化工具 | 3 | tutorial | 92 | [doc](../../01-深读源文档/逐篇分析/3dl3RH-GRIS_Pause_Menu.md) |
| 38 | Basic Color Picker / Shadertoy 内可复用 HSV 取色器 | Shader GUI、编辑器与可视化工具 | 3 | tutorial | 92 | [doc](../../01-深读源文档/逐篇分析/4cjBDc-Basic_Color_Picker.md) |
| 250 | UI Test 5 / 科幻 HUD 组件实验 shader | Shader GUI、编辑器与可视化工具 | 4 | reference | 92 | [doc](../../01-深读源文档/逐篇分析/Dsf3WH-UI_Test_5.md) |
| 114 | 2D Vector Field Flow / 矢量场/速度场可视化工具 | Shader GUI、编辑器与可视化工具 | 2 | tutorial | 91 | [doc](../../01-深读源文档/逐篇分析/4s23DG-2D_Vector_Field_Flow.md) |
| 779 | Futuristic 3D circle / 多 pass 未来 HUD 圆环效果 | Shader GUI、编辑器与可视化工具 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/WsG3D3-Futuristic_3D_circle.md) |
| 577 | Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader | Shader GUI、编辑器与可视化工具 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/msjXDR-Curved_Surface_Reflection.md) |
| 960 | Interactive thinks / 带内置滑杆的交互式体积噪声 shader | Shader GUI、编辑器与可视化工具 | 4 | reference | 89 | [doc](../../01-深读源文档/逐篇分析/Xt3SR4-Interactive_thinks.md) |
| 117 | Oblivion radar / 纯 2D 科幻雷达界面 | Shader GUI、编辑器与可视化工具 | 2 | core | 88 | [doc](../../01-深读源文档/逐篇分析/4s2SRt-Oblivion_radar.md) |

## 10.3 小游戏、规则系统与状态机

在有限纹理状态中实现游戏规则、碰撞、实体和关卡更新。

### 要掌握的概念

- 小游戏、规则系统与状态机
- 在有限纹理状态中实现游戏规则、碰撞、实体和关卡更新。

### 练习目标

- 在源码中定位“小游戏、规则系统与状态机”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 208 | BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | 5 | capstone | 一个在 Shadertoy 里实现完整 Battleship 玩法的交互 shader。Buffer A 把船只、棋盘、按钮、回合状态和最近射击编码为纹理状态，Image pass 读取这些状态并渲染 3D 舰船、海面、战争迷雾、火箭、爆炸、坐标和按钮 UI，是学习“shader 里做小游戏状态机”的代表条目。 | [doc](../../01-深读源文档/逐篇分析/7dscD2-BattleShips.md) |
| 348 | [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid... | 5 | capstone | 这是一个把 Doom 式 2.5D 关卡、sector/sidedef 地图、实体系统、武器、敌人、门、HUD、地图和输入控制塞进 Shadertoy 的旗舰级游戏 shader。它的核心不是 SDF 场景，而是 Doom 风格的非 SDF sector trace：用墙段和 sector 拓扑决定玩家看到什么，再把实体、程序纹理、viewmodel 和 … | [doc](../../01-深读源文档/逐篇分析/lldGDr-_SH16C_Doom.md) |
| 626 | Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器 | 5 | reference | Shadertoy 内的吊人游戏与手写字母识别器。它用 Buffer A 维护游戏状态和鼠标绘制输入，用 Buffer B/C/D 将 28x28 画布送入硬编码卷积网络、池化、全连接和 softmax，再由 Image pass 同时绘制游戏 UI、输入画布、预测结果和特征图可视化。适合学习 shader 内状态机、纹理化张量布局、GPU 上的最小神经网… | [doc](../../01-深读源文档/逐篇分析/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| 16 | Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | 5 | capstone | 一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。 | [doc](../../01-深读源文档/逐篇分析/3lKyDR-Marble_Marcher_SE.md) |
| 860 | Candy Crush / 把完整 Candy Crush 式消除游戏塞进 Shadert... | 5 | capstone | 一个把完整 Candy Crush 式消除游戏塞进 Shadertoy 多 pass 的案例。它用 Buffer A 当游戏内存和状态机，Buffer B 并行检测横纵匹配，Buffer C 聚合全局匹配结果，Image pass 绘制糖果、棋盘、背景和 UI。适合学习 Shadertoy 中如何用反馈 buffer 做交互游戏、棋盘逻辑和小型状态机。 | [doc](../../01-深读源文档/逐篇分析/XdtSDH-Candy_Crush.md) |
| 904 | [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy... | 5 | capstone | 这是一个把 Contra 横版动作游戏压进 Shadertoy 的多 pass 作品。它用 Buffer A 的固定像素保存玩家、敌人、子弹、Boss、桥和关卡状态，用 keyboard 驱动移动、跳跃、趴下、潜水和射击，用三个渲染 buffer 分层绘制背景、角色、特效和 UI，最后在 Image pass 加 CRT 后期。学习价值主要在“如何在没有脚… | [doc](../../01-深读源文档/逐篇分析/XltGDr-_SH16C_Contra.md) |
| 909 | [SH17B] Pixel Shader Dungeon / 这是一个完整的 shader 回合制地牢游戏 | 5 | capstone | 这是一个完整的 shader 回合制地牢游戏。它把游戏状态编码进反馈 buffer 的少量 texel，用 Buffer A 更新规则和敌人回合，用 Buffer B 保存可变化地图，用 Buffer C/D 绘制背景和前景 sprite，最后在 Image pass 合成 fog-of-war、血条、经验、钥匙和日志。它的亮点不是某一个渲染公式，而是把“… | [doc](../../01-深读源文档/逐篇分析/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| 10 | GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader | 5 | capstone | GPU framebuffer Tetris 状态机 shader。它把每个 Tetris 棋盘压成 bit-packed buffer 数据，用 Buffer A 更新游戏逻辑、Buffer B 处理键盘/鼠标输入，Image pass 同时显示主棋盘和大量小棋盘，是学习多 pass feedback、键盘输入和 shader 状态编码的工程样本。 | [doc](../../01-深读源文档/逐篇分析/3dlSzs-GLSL_Auto_Tetris.md) |
| 64 | Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade... | 5 | capstone | 这是一个把 Crossy Road 类型玩法改写成 Shadertoy 多 pass 游戏的作品。它用少量 buffer texel 保存玩家、分数、随机种子和状态机，用程序化 lane 生成雪地、冰路、水道、树、浮冰和移动危险物，用 tile-aware SDF raymarch 渲染等距低多边形世界，再由 Image pass 叠加标题和游戏 UI。学… | [doc](../../01-深读源文档/逐篇分析/4dKXDG-Crossy_Penguin_MIGJRV_.md) |
| 556 | Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma... | 5 | capstone | 一个在 Shadertoy 多 pass 中实现的完整 Pacman 小游戏。Buffer A 把地图、角色、幽灵、得分和生命都编码在纹理像素状态里并逐帧更新；Buffer B 用 SDF 绘制迷宫和角色；Image pass 对游戏画面做 CRT 扫描线和荧幕滤镜。 | [doc](../../01-深读源文档/逐篇分析/Ms3XWN-Pacman_Game.md) |
| 476 | Bricks Game / 完整的 Shadertoy 打砖块游戏 | 5 | capstone | 一个完整的 Shadertoy 打砖块游戏。它把游戏逻辑压缩进 14x14 buffer 纹理，用 texel 当寄存器保存球、挡板、分数、胜负状态、碰撞时间和砖块状态；Buffer A 读取键盘/鼠标并做 sweep collision，Image pass 再用 2D SDF、bit 字体、阴影和 glow 渲染成可交互的霓虹打砖块界面。 | [doc](../../01-深读源文档/逐篇分析/MddGzf-Bricks_Game.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 208 | BattleShips / 在 Shadertoy 里实现完整 Battleship 玩法... | 小游戏、规则系统与状态机 | 5 | capstone | 98 | [doc](../../01-深读源文档/逐篇分析/7dscD2-BattleShips.md) |
| 348 | [SH16C] Doom / 这是一个把 Doom 式 2.5D 关卡、sector/sid... | 小游戏、规则系统与状态机 | 5 | capstone | 97 | [doc](../../01-深读源文档/逐篇分析/lldGDr-_SH16C_Doom.md) |
| 626 | Hangman+Alphabet Recognizer CNN / Shadertoy 内的吊人游戏与手写字母识别器 | 小游戏、规则系统与状态机 | 5 | reference | 96 | [doc](../../01-深读源文档/逐篇分析/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| 16 | Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | 小游戏、规则系统与状态机 | 5 | capstone | 95 | [doc](../../01-深读源文档/逐篇分析/3lKyDR-Marble_Marcher_SE.md) |
| 860 | Candy Crush / 把完整 Candy Crush 式消除游戏塞进 Shadert... | 小游戏、规则系统与状态机 | 5 | capstone | 95 | [doc](../../01-深读源文档/逐篇分析/XdtSDH-Candy_Crush.md) |
| 904 | [SH16C] Contra / 这是一个把 Contra 横版动作游戏压进 Shadertoy... | 小游戏、规则系统与状态机 | 5 | capstone | 95 | [doc](../../01-深读源文档/逐篇分析/XltGDr-_SH16C_Contra.md) |
| 909 | [SH17B] Pixel Shader Dungeon / 这是一个完整的 shader 回合制地牢游戏 | 小游戏、规则系统与状态机 | 5 | capstone | 95 | [doc](../../01-深读源文档/逐篇分析/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| 10 | GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader | 小游戏、规则系统与状态机 | 5 | capstone | 94 | [doc](../../01-深读源文档/逐篇分析/3dlSzs-GLSL_Auto_Tetris.md) |
| 64 | Crossy Penguin [MIGJRV] / 这是一个把 Crossy Road 类型玩法改写成 Shade... | 小游戏、规则系统与状态机 | 5 | capstone | 94 | [doc](../../01-深读源文档/逐篇分析/4dKXDG-Crossy_Penguin_MIGJRV_.md) |
| 556 | Pacman Game / 在 Shadertoy 多 pass 中实现的完整 Pacma... | 小游戏、规则系统与状态机 | 5 | capstone | 94 | [doc](../../01-深读源文档/逐篇分析/Ms3XWN-Pacman_Game.md) |
| 476 | Bricks Game / 完整的 Shadertoy 打砖块游戏 | 小游戏、规则系统与状态机 | 5 | capstone | 88 | [doc](../../01-深读源文档/逐篇分析/MddGzf-Bricks_Game.md) |

## 10.4 音频纹理、频谱分析与音画映射

读取频谱/波形，把频段、包络和节拍稳定映射到视觉参数。

### 要掌握的概念

- 音频纹理、频谱分析与音画映射
- 读取频谱/波形，把频段、包络和节拍稳定映射到视觉参数。

### 练习目标

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 853 | Input - Sound / Shadertoy 声音输入教学 shader | 1 | tutorial | 一个 Shadertoy 声音输入教学 shader。它读取 512x2 音频纹理的第一行作为 FFT 频谱、第二行作为 waveform，并把频谱转成彩色竖条，把 waveform 叠成白色曲线。适合学习 Shadertoy 音频输入契约、texelFetch 离散采样和最小音频可视化结构。 | [doc](../../01-深读源文档/逐篇分析/Xds3Rr-Input_-_Sound.md) |
| 849 | Cell / 受音乐频段驱动的有机细胞管线 shader | 4 | core | Cell 是一个受音乐频段驱动的有机细胞管线 shader。它在重复空间中生成 16 段噪声折线，用音频 FFT 控制线段半径，再通过 raymarch、bump map、AO、厚度式 SSS、cubemap 反射和雾化生成暖色半透明细胞结构。适合作为“音乐反应 SDF”“有机管状结构”“fake SSS”的学习参考，但版权限制严格。 | [doc](../../01-深读源文档/逐篇分析/Xdl3R4-Cell.md) |
| 96 | [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader | 5 | capstone | 一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。 | [doc](../../01-深读源文档/逐篇分析/4ldGz4-_SH16B_Speed_Drive_80.md) |
| 862 | Homecomputer / SoundCloud 音乐可视化 shader | 4 | reference | Homecomputer 是一个 SoundCloud 音乐可视化 shader。它把音频频谱先滤波成稳定控制信号，再用多 buffer 保存粒子速度和位置，最后用反馈拖尾与 CRT 后处理形成浅色电子屏幕上的青绿色粒子轨迹。适合学习音频纹理预处理、GPU 粒子状态存储和 feedback trail。 | [doc](../../01-深读源文档/逐篇分析/XdVGWt-Homecomputer.md) |
| 844 | pixelScreen / LED 屏幕音频可视化与 bloom 管线 | 5 | advanced | 一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone mapping。 | [doc](../../01-深读源文档/逐篇分析/XdG3Wc-pixelScreen.md) |
| 258 | 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化... | 4 | core | 3D Audio Visualizer 是一个真正依赖 musicstream FFT 的 3D 音频可视化 shader。getLevel、logisticAmp、getPitch 和 getVol 从频谱中提取音量、频段和音高响应，再把这些特征映射到重复 3D box grid 的亮度、颜色和深度分布。没有音频纹理时核心效果会退化，因此它适合作为本地音… | [doc](../../01-深读源文档/逐篇分析/dtl3Dr-3D_Audio_Visualizer.md) |
| 324 | Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | 4 | core | 一个音乐 FFT 驱动的 SDF ribbon 可视化。核心在 Buffer A：音乐频段决定 ribbon 发光和相机微动；最终 Image pass 只负责 FXAA 后处理。 | [doc](../../01-深读源文档/逐篇分析/lds3zr-Ribbons.md) |
| 460 | Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch | 4 | core | Inercia Royaliptic 是一个依赖外部 musicstream 的抽象音频反应 raymarch。它采样 FFT 控制折叠几何和圆环，map() 通过 12 次 kaleido/abs 折叠与 gyroid fbm 生成弹跳结构，并用 jitter、glitch blur 和随机时间段制造现场感。本地缺少可直接解码音源时，只能按缺媒体或合成 … | [doc](../../01-深读源文档/逐篇分析/md2GDD-Inercia_Royaliptic.md) |
| 409 | 80's raymarching / 经典 synthwave 网格日落 raymarch shader | 4 | core | 一个经典 synthwave 网格日落 raymarch shader。它用单个 displaced plane、skydome 太阳、世界坐标网格线和距离雾生成主场景，再用 RGB shift、扫描线和噪声塑造旧 CRT 屏幕质感；music 输入存在但影响很弱。适合学习复古未来主义配色、网格地面、低成本 raymarch 场景和后处理风格化。 | [doc](../../01-深读源文档/逐篇分析/lsVSRt-80_s_raymarching.md) |
| 168 | ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader | 4 | core | 一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。 | [doc](../../01-深读源文档/逐篇分析/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md) |
| 201 | Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch | 4 | core | 一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。 | [doc](../../01-深读源文档/逐篇分析/4tySDW-Blueprint_of_the_Architekt.md) |
| 677 | 4D Beats / 音频同步的 4D 网格发光 shader | 4 | advanced | 一个音频同步的 4D 网格发光 shader。它用 BPM 驱动时间相位，在反演折叠空间里累积球点、圆环和轴线 glow，生成随节拍展开的对称能量结构。 | [doc](../../01-深读源文档/逐篇分析/tfK3Dy-4D_Beats.md) |
| 809 | @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader | 4 | case-study | 一个 CC0 的演出 VJ raymarch shader。它用 beat time 驱动四维旋转结构、周期折叠球场和激光管，并在命中时按条件继续反射 ray，同时累积 glow 与 fog，形成高饱和音乐会视觉。 | [doc](../../01-深读源文档/逐篇分析/WtscW4-_Party_Concert_Visuals_2020.md) |
| 857 | Rainy London / 单 pass 雨夜伦敦街景 shader | 4 | core | Rainy London 是一个单 pass 雨夜伦敦街景 shader。MapToScene 用手写 SDF/box 组合 pavement、bollard、fence、cab、bus、bus shelter 和 railings，Render 使用视角投影纹理模糊、多光源、湿地二次反射和 12 层 rain sheets 组成雨夜氛围。musicstr… | [doc](../../01-深读源文档/逐篇分析/XdSGDc-Rainy_London.md) |
| 967 | [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader | 4 | core | 一个音乐驱动的太空 warp tunnel shader。它用随 z 摆动的隧道中心和音频 FFT 调制半径，把三臂角向波纹渲染成紫金色液态管壁，并叠加星云背景、行星反射和镜头 flare。 | [doc](../../01-深读源文档/逐篇分析/XtdGR7-_SH16B_WIP_Warp_Tunnel.md) |
| 475 | deadly_halftones / “SDF 主体 -> halftone 后处理 -> audi... | 5 | reference | deadly_halftones 是一个“SDF 主体 -> halftone 后处理 -> audio glitch”的三段式风格化案例。Buffer A 用 SDF/raymarch 渲染骷髅，Buffer B 根据亮度生成印刷网点，Image pass 再读取 musicstream FFT 控制 glitch、RGB split、颗粒、暗角和扫描线… | [doc](../../01-深读源文档/逐篇分析/MddcRr-deadly_halftones.md) |
| 732 | FFT Fluid / 在 Shadertoy 多 buffer 中实现的频域流体模拟 | 5 | reference | FFT Fluid 是一个在 Shadertoy 多 buffer 中实现的频域流体模拟。它用四个 buffer 拆分 FFT，把扩散和不可压投影放到频域处理，再回到空间域做平流与扰动输入，最后显示灰度烟雾/染料式流场或 FFT 频谱视图。它适合作为“spectral fluid / shader 内 FFT / 频域扩散与投影”的稀有学习样本。 | [doc](../../01-深读源文档/逐篇分析/wdBGWG-FFT_Fluid.md) |
| 285 | Starleidoscope / 音乐驱动的星空万花筒 | 3 | core | 一个音乐驱动的星空万花筒。它用网格随机星点和 flare 函数生成 star layer，再对坐标做镜像折叠、旋转和多层缩放，叠加成紫蓝色对称星云图案。 | [doc](../../01-深读源文档/逐篇分析/ftt3R7-Starleidoscope.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 853 | Input - Sound / Shadertoy 声音输入教学 shader | 音频纹理、频谱分析与音画映射 | 1 | tutorial | 98 | [doc](../../01-深读源文档/逐篇分析/Xds3Rr-Input_-_Sound.md) |
| 849 | Cell / 受音乐频段驱动的有机细胞管线 shader | 音频纹理、频谱分析与音画映射 | 4 | core | 94 | [doc](../../01-深读源文档/逐篇分析/Xdl3R4-Cell.md) |
| 96 | [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader | 音频纹理、频谱分析与音画映射 | 5 | capstone | 94 | [doc](../../01-深读源文档/逐篇分析/4ldGz4-_SH16B_Speed_Drive_80.md) |
| 862 | Homecomputer / SoundCloud 音乐可视化 shader | 音频纹理、频谱分析与音画映射 | 4 | reference | 93 | [doc](../../01-深读源文档/逐篇分析/XdVGWt-Homecomputer.md) |
| 844 | pixelScreen / LED 屏幕音频可视化与 bloom 管线 | 音频纹理、频谱分析与音画映射 | 5 | advanced | 93 | [doc](../../01-深读源文档/逐篇分析/XdG3Wc-pixelScreen.md) |
| 258 | 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化... | 音频纹理、频谱分析与音画映射 | 4 | core | 92 | [doc](../../01-深读源文档/逐篇分析/dtl3Dr-3D_Audio_Visualizer.md) |
| 324 | Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | 音频纹理、频谱分析与音画映射 | 4 | core | 92 | [doc](../../01-深读源文档/逐篇分析/lds3zr-Ribbons.md) |
| 460 | Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch | 音频纹理、频谱分析与音画映射 | 4 | core | 92 | [doc](../../01-深读源文档/逐篇分析/md2GDD-Inercia_Royaliptic.md) |
| 409 | 80's raymarching / 经典 synthwave 网格日落 raymarch shader | 音频纹理、频谱分析与音画映射 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/lsVSRt-80_s_raymarching.md) |
| 168 | ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader | 音频纹理、频谱分析与音画映射 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md) |
| 201 | Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch | 音频纹理、频谱分析与音画映射 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/4tySDW-Blueprint_of_the_Architekt.md) |
| 677 | 4D Beats / 音频同步的 4D 网格发光 shader | 音频纹理、频谱分析与音画映射 | 4 | advanced | 90 | [doc](../../01-深读源文档/逐篇分析/tfK3Dy-4D_Beats.md) |
| 809 | @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader | 音频纹理、频谱分析与音画映射 | 4 | case-study | 90 | [doc](../../01-深读源文档/逐篇分析/WtscW4-_Party_Concert_Visuals_2020.md) |
| 857 | Rainy London / 单 pass 雨夜伦敦街景 shader | 音频纹理、频谱分析与音画映射 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/XdSGDc-Rainy_London.md) |
| 967 | [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader | 音频纹理、频谱分析与音画映射 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/XtdGR7-_SH16B_WIP_Warp_Tunnel.md) |
| 475 | deadly_halftones / “SDF 主体 -> halftone 后处理 -> audi... | 音频纹理、频谱分析与音画映射 | 5 | reference | 90 | [doc](../../01-深读源文档/逐篇分析/MddcRr-deadly_halftones.md) |
| 732 | FFT Fluid / 在 Shadertoy 多 buffer 中实现的频域流体模拟 | 音频纹理、频谱分析与音画映射 | 5 | reference | 90 | [doc](../../01-深读源文档/逐篇分析/wdBGWG-FFT_Fluid.md) |
| 285 | Starleidoscope / 音乐驱动的星空万花筒 | 音频纹理、频谱分析与音画映射 | 3 | core | 89 | [doc](../../01-深读源文档/逐篇分析/ftt3R7-Starleidoscope.md) |
| 84 | smoke rings / 2D 程序烟环 | 音频纹理、频谱分析与音画映射 | 2 | case-study | 88 | [doc](../../01-深读源文档/逐篇分析/4dVXDt-smoke_rings.md) |
| 103 | Waves Remix / 音频响应版发光波形 shader | 音频纹理、频谱分析与音画映射 | 2 | core | 88 | [doc](../../01-深读源文档/逐篇分析/4ljGD1-Waves_Remix.md) |
| 199 | square wave / Fourier epicycle 方波/三角波构造示意 shader | 音频纹理、频谱分析与音画映射 | 2 | tutorial | 88 | [doc](../../01-深读源文档/逐篇分析/4tXSzM-square_wave.md) |
| 851 | Gameboy / 复古 Game Boy 屏幕风格的音频可视化 shader | 音频纹理、频谱分析与音画映射 | 2 | case-study | 88 | [doc](../../01-深读源文档/逐篇分析/XdlGzr-Gameboy_.md) |
| 925 | I/O / 音频响应的抽象 I/O 可视化 | 音频纹理、频谱分析与音画映射 | 2 | core | 88 | [doc](../../01-深读源文档/逐篇分析/XsfGDS-I_O.md) |
| 86 | Main Sequence Star / 音乐响应的程序化恒星 | 音频纹理、频谱分析与音画映射 | 3 | core | 87 | [doc](../../01-深读源文档/逐篇分析/4dXGR4-Main_Sequence_Star.md) |
| 78 | Waves / 极简发光波形 shader | 音频纹理、频谱分析与音画映射 | 1 | case-study | 86 | [doc](../../01-深读源文档/逐篇分析/4dsGzH-Waves.md) |
| 342 | Fractal Audio 01 / 麦克风驱动的三次 Julia 分形 | 音频纹理、频谱分析与音画映射 | 2 | case-study | 86 | [doc](../../01-深读源文档/逐篇分析/llB3W1-Fractal_Audio_01.md) |
| 376 | The Universe Within / 音乐响应的抽象网络飞行 shader | 音频纹理、频谱分析与音画映射 | 3 | core | 86 | [doc](../../01-深读源文档/逐篇分析/lscczl-The_Universe_Within.md) |
| 150 | Demo - Volumetric Lines / 音乐同步的体积线 demo | 音频纹理、频谱分析与音画映射 | 4 | advanced | 86 | [doc](../../01-深读源文档/逐篇分析/4slGz4-Demo_-_Volumetric_Lines.md) |
| 505 | Audio Eclipse / 最小化的音频日食可视化 | 音频纹理、频谱分析与音画映射 | 1 | case-study | 84 | [doc](../../01-深读源文档/逐篇分析/MdsXWM-Audio_Eclipse.md) |
| 858 | String theory / 极短的 2D 迭代线网 shader | 音频纹理、频谱分析与音画映射 | 1 | case-study | 84 | [doc](../../01-深读源文档/逐篇分析/XdSSz1-String_theory.md) |
| 586 | Simplicity Galaxy / 音乐响应的分形星云 shader | 音频纹理、频谱分析与音画映射 | 3 | core | 84 | [doc](../../01-深读源文档/逐篇分析/MslGWN-Simplicity_Galaxy.md) |

## 10.5 Sound Pass、振荡器与程序编曲

按采样时间合成振荡器、包络、节拍、小节和多声部。

### 要掌握的概念

- Sound Pass、振荡器与程序编曲
- 按采样时间合成振荡器、包络、节拍、小节和多声部。

### 练习目标

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 624 | My First Shader Sound / 完整的 shader sound 示例 | 4 | advanced | 一个完整的 shader sound 示例。Image pass 用 144 BPM 驱动重复 hex 几何的呼吸动画，Sound pass 用 GLSL 直接合成鼓、贝斯、lead、pad 和噪声效果，并通过宏编排成循环音乐。 | [doc](../../01-深读源文档/逐篇分析/MtGSWc-My_First_Shader_Sound.md) |
| 638 | Synthwave song (sound) / 完整 GPU synthwave 音画 demo | 5 | reference | 一个完整 GPU synthwave 音画 demo。音频部分在 Common 中手写鼓、bass、pad、lead、riser 和编曲结构；画面部分按乐曲阶段切换 synthwave 网格太阳和跑车场景，并让 kick/snare/arp 控制视觉强度。 | [doc](../../01-深读源文档/逐篇分析/NddSzl-Synthwave_song_sound_.md) |
| 254 | Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | 4 | reference | 一个把 procedural ocean、舷窗 SDF、泡沫/水下特效和 GPU sound 合成在一起的完整场景 shader。视觉上是“船舱里看风暴海面”，工程上则是单 Image 重逻辑 + 独立 sound pass。 | [doc](../../01-深读源文档/逐篇分析/DtBGWW-Rough_Seas_Porthole.md) |
| 668 | Music - Always With Me / Music - Always With Me 的价值在两个方向 | 5 | reference | Music - Always With Me 的价值在两个方向：视觉上展示“如何把 SVG/Bezier 图像打包成 GLSL 常量数组并用 SDF 抗锯齿重绘”；音频上展示“如何不用外部音频，仅用乐谱数组和物理近似钢琴模型生成完整音乐”。它是 audiovis shader，但不是可自由复用的素材库条目。 | [doc](../../01-深读源文档/逐篇分析/t3cfWf-Music_-_Always_With_Me.md) |
| 730 | Everything's A Caustic / “流体场驱动焦散”的多 pass shader | 5 | reference | Everything's A Caustic 是一个“流体场驱动焦散”的多 pass shader。它没有真实追踪光线穿过水面，而是把流体梯度当作折射法线，用局部线段距离和多波长加权近似 caustic，然后通过反馈和径向合成增强水下观感。Sound pass 让它成为完整的 audiovis 样本。 | [doc](../../01-深读源文档/逐篇分析/WdBGDm-Everything_s_A_Caustic.md) |
| 634 | Submerge / 水下氛围 shader | 4 | reference | Submerge 是一个水下氛围 shader，包含视觉多 buffer 和 Sound pass。Buffer A 用噪声距离场、折射率、雾化和高光建立水体画面，后续用多级 fibonacci_blur() 做柔和 bloom；Sound pass 生成低频 rumble 式合成音。适合作为“水下后处理”“shader 合成声音”的样本。 | [doc](../../01-深读源文档/逐篇分析/NdBBzm-Submerge.md) |
| 48 | The Sanctuary / “氛围音乐驱动视觉”的代表样本 | 5 | reference | 一个“氛围音乐驱动视觉”的代表样本。视觉侧是中等复杂度 SDF 室内空间和 triplanar 纹理，音频侧则有清晰的乐器、音阶、合唱、鼓和 echo 结构，适合作为 sound pass 支持能力的重点参考。 | [doc](../../01-深读源文档/逐篇分析/4ddfWX-The_Sanctuary.md) |
| 291 | 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader | 5 | capstone | 一个 4k intro 级的程序化路径追踪音画 shader。它用 quadtree cell traversal 生成黑色盒体城市、发光符号面板和金属反弹，并用单 Buffer A 逐帧积累低采样 path tracing；Sound pass 另行合成鼓组、噪声打击、加法旋律和 drone。适合学习 Shadertoy 中的 demoscene 场景压… | [doc](../../01-深读源文档/逐篇分析/lctGRB-20240331_Brainfiller.md) |
| 404 | E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader | 5 | capstone | 一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。 | [doc](../../01-深读源文档/逐篇分析/lsSXzD-E1M1_-_Hangar.md) |
| 447 | [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader | 5 | capstone | Fight Club 结尾音画场景 shader。它把室内 SDF、窗外 2D 城市、程序爆炸、人物剪影、字幕、画面震动和程序音轨组合在一个时间轴里，形成完整电影片段式 shader。 | [doc](../../01-深读源文档/逐篇分析/ltlXzl-_SIG15_Fight_Club_End_Scene.md) |
| 657 | Techno Song (sound) / GPU techno song + 可视化界面 | 5 | reference | 一个 GPU techno song + 可视化界面。Common 中实现鼓、贝斯、琶音、lead、verse/drop/chorus 编排，Sound pass 输出整首歌，Image pass 绘制唱盘、pad 和波形作为音乐 UI；当前已完成视觉和代码审阅，音频部分仍需要实际播放或导出样本做听感验证。 | [doc](../../01-深读源文档/逐篇分析/sls3WM-Techno_Song_sound_.md) |
| 702 | Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本 | 5 | reference | Rubik's Ball 是一个“魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本。它把 Rubik's cube 的层旋转逻辑压缩成位置判断和四元数变换，再把每个块做成球面圆角壳体，视觉上比普通 cube 更柔和。 | [doc](../../01-深读源文档/逐篇分析/tslfWs-Rubik_s_Ball.md) |
| 876 | SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器 | 5 | reference | 一个音画同步的 ZX Spectrum loader 模拟器。Image pass 用压缩字体和字符流重建装载画面、滚动文字、编辑器和 CRT 后处理；Sound pass 用三通道 AY 芯片模型合成复古音乐。 | [doc](../../01-深读源文档/逐篇分析/XlBGz3-SHTOY128.md) |
| 972 | [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader | 5 | capstone | 一个时间轴驱动的程序化科幻短片 shader。它用 SDF 建模无人机，用 cue 系统编排飞入、威胁、扫描和飞离镜头，并用多层 stack raymarch 处理复杂金属外壳与发光部件。 | [doc](../../01-深读源文档/逐篇分析/XtfXDN-_SIG15_Oblivion.md) |
| 214 | Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p... | 4 | reference | 一个程序机械 SDF + 真实时间采样运动模糊 + sound pass 的 shader。它把活塞机构建成可反射的距离场，在 temporalSample() 中按快门时间多次渲染同一像素，从而得到可从不同视角观察的 3D motion blur，同时用 Sound pass 生成同步机械噪声。 | [doc](../../01-深读源文档/逐篇分析/7lsGRf-Pistons_with_Motion_Blur.md) |
| 311 | sound - acid jam / 完整的 Shadertoy Sound pass acid t... | 4 | core | 一个完整的 Shadertoy Sound pass acid techno 小合成器。Sound 端用纯 GLSL 生成 303 风格低音线、909 倾向底鼓、开镲、噪声特效和带 echo 的高音线；Image 端用 SDF 按钮、旋钮、电路线和点阵示波器画出同步的硬件面板。它展示了 Shadertoy 里“声音就是 shader 输出”的另一条路线：不… | [doc](../../01-深读源文档/逐篇分析/ldfSW2-sound_-_acid_jam.md) |
| 506 | Terminator / 图像压缩和 FM 音乐合成组合 shader | 5 | reference | 一个图像压缩和 FM 音乐合成组合 shader。它把 Terminator 肖像压缩成浮点块常量，再通过去块、调色、红眼、噪声失真和同步音轨做成完整 audiovisual demo。 | [doc](../../01-深读源文档/逐篇分析/MdSXzG-Terminator.md) |
| 216 | UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader | 4 | core | 一个纯 GLSL 的科幻 HUD 组件库式 shader。它通过解析几何和 SDF 组合出多块 UI 面板，同时附带一个很轻的 sound pass 测试音频输出。 | [doc](../../01-深读源文档/逐篇分析/7t3fzs-UI_Test_4.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 624 | My First Shader Sound / 完整的 shader sound 示例 | Sound Pass、振荡器与程序编曲 | 4 | advanced | 96 | [doc](../../01-深读源文档/逐篇分析/MtGSWc-My_First_Shader_Sound.md) |
| 638 | Synthwave song (sound) / 完整 GPU synthwave 音画 demo | Sound Pass、振荡器与程序编曲 | 5 | reference | 96 | [doc](../../01-深读源文档/逐篇分析/NddSzl-Synthwave_song_sound_.md) |
| 254 | Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | Sound Pass、振荡器与程序编曲 | 4 | reference | 95 | [doc](../../01-深读源文档/逐篇分析/DtBGWW-Rough_Seas_Porthole.md) |
| 668 | Music - Always With Me / Music - Always With Me 的价值在两个方向 | Sound Pass、振荡器与程序编曲 | 5 | reference | 95 | [doc](../../01-深读源文档/逐篇分析/t3cfWf-Music_-_Always_With_Me.md) |
| 730 | Everything's A Caustic / “流体场驱动焦散”的多 pass shader | Sound Pass、振荡器与程序编曲 | 5 | reference | 95 | [doc](../../01-深读源文档/逐篇分析/WdBGDm-Everything_s_A_Caustic.md) |
| 634 | Submerge / 水下氛围 shader | Sound Pass、振荡器与程序编曲 | 4 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/NdBBzm-Submerge.md) |
| 48 | The Sanctuary / “氛围音乐驱动视觉”的代表样本 | Sound Pass、振荡器与程序编曲 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/4ddfWX-The_Sanctuary.md) |
| 291 | 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader | Sound Pass、振荡器与程序编曲 | 5 | capstone | 94 | [doc](../../01-深读源文档/逐篇分析/lctGRB-20240331_Brainfiller.md) |
| 404 | E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader | Sound Pass、振荡器与程序编曲 | 5 | capstone | 94 | [doc](../../01-深读源文档/逐篇分析/lsSXzD-E1M1_-_Hangar.md) |
| 447 | [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader | Sound Pass、振荡器与程序编曲 | 5 | capstone | 94 | [doc](../../01-深读源文档/逐篇分析/ltlXzl-_SIG15_Fight_Club_End_Scene.md) |
| 657 | Techno Song (sound) / GPU techno song + 可视化界面 | Sound Pass、振荡器与程序编曲 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/sls3WM-Techno_Song_sound_.md) |
| 702 | Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本 | Sound Pass、振荡器与程序编曲 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/tslfWs-Rubik_s_Ball.md) |
| 876 | SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器 | Sound Pass、振荡器与程序编曲 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/XlBGz3-SHTOY128.md) |
| 972 | [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader | Sound Pass、振荡器与程序编曲 | 5 | capstone | 94 | [doc](../../01-深读源文档/逐篇分析/XtfXDN-_SIG15_Oblivion.md) |
| 214 | Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p... | Sound Pass、振荡器与程序编曲 | 4 | reference | 93 | [doc](../../01-深读源文档/逐篇分析/7lsGRf-Pistons_with_Motion_Blur.md) |
| 311 | sound - acid jam / 完整的 Shadertoy Sound pass acid t... | Sound Pass、振荡器与程序编曲 | 4 | core | 93 | [doc](../../01-深读源文档/逐篇分析/ldfSW2-sound_-_acid_jam.md) |
| 506 | Terminator / 图像压缩和 FM 音乐合成组合 shader | Sound Pass、振荡器与程序编曲 | 5 | reference | 93 | [doc](../../01-深读源文档/逐篇分析/MdSXzG-Terminator.md) |
| 216 | UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader | Sound Pass、振荡器与程序编曲 | 4 | core | 92 | [doc](../../01-深读源文档/逐篇分析/7t3fzs-UI_Test_4.md) |
| 827 | Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本 | Sound Pass、振荡器与程序编曲 | 4 | core | 92 | [doc](../../01-深读源文档/逐篇分析/Xd2GW3-Industry_II_sound_.md) |
| 894 | Homeward / 多 pass 峡谷飞行短片 shader | Sound Pass、振荡器与程序编曲 | 5 | capstone | 92 | [doc](../../01-深读源文档/逐篇分析/Xllfzl-Homeward.md) |
| 946 | Abandoned base / 带程序化音频的废弃基地走廊 | Sound Pass、振荡器与程序编曲 | 5 | reference | 92 | [doc](../../01-深读源文档/逐篇分析/XsSSRW-Abandoned_base.md) |
| 979 | [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻 | Sound Pass、振荡器与程序编曲 | 5 | capstone | 92 | [doc](../../01-深读源文档/逐篇分析/XtlSD7-_SIG15_Mario_World_1-1.md) |
| 361 | Soap bubbles 2D / 绿色背景上的多层透明肥皂泡 | Sound Pass、振荡器与程序编曲 | 3 | core | 90 | [doc](../../01-深读源文档/逐篇分析/llsSDf-Soap_bubbles_2D.md) |
| 157 | starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN... | Sound Pass、振荡器与程序编曲 | 4 | capstone | 90 | [doc](../../01-深读源文档/逐篇分析/4sSSWz-starDust.md) |
| 332 | Music - Pirates / 以程序音乐为核心的 shader | Sound Pass、振荡器与程序编曲 | 4 | case-study | 90 | [doc](../../01-深读源文档/逐篇分析/ldXXDj-Music_-_Pirates.md) |
| 896 | Frozen wasteland / 寒冷荒原 raymarch 场景 | Sound Pass、振荡器与程序编曲 | 4 | core | 89 | [doc](../../01-深读源文档/逐篇分析/Xls3D2-Frozen_wasteland.md) |
| 919 | Miracle Snowflakes / 带静音 sound 草稿遗留的雪花场景 shader | Sound Pass、振荡器与程序编曲 | 4 | core | 89 | [doc](../../01-深读源文档/逐篇分析/Xsd3zf-Miracle_Snowflakes.md) |
| 191 | Xyptonjtroz / 外星尘雾地表场景 | Sound Pass、振荡器与程序编曲 | 4 | case-study | 87 | [doc](../../01-深读源文档/逐篇分析/4ts3z2-Xyptonjtroz.md) |
| 750 | Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader | Sound Pass、振荡器与程序编曲 | 3 | case-study | 86 | [doc](../../01-深读源文档/逐篇分析/WfcGWj-Trailing_the_Twinkling_Tunnel_...md) |

## 10.6 姿态数据、程序角色与 Shader 动画

解码关键点或姿态数据，用胶囊/曲线重建角色并组织时间动画。

### 要掌握的概念

- 姿态数据、程序角色与 Shader 动画
- 解码关键点或姿态数据，用胶囊/曲线重建角色并组织时间动画。

### 练习目标

- 在源码中定位“姿态数据、程序角色与 Shader 动画”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 433 | [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader | 5 | reference | [SH18] Humanimation 是一个用硬编码动作采样点驱动的 SDF 人形舞蹈 shader。它通过 Buffer A 解码 mocap pin 位置，Buffer B 用胶囊和球体拼出可读角色，再由 Image pass 添加 bloom、glow 和径向模糊。适合作为“无模型资源角色动画”“姿态 buffer”“SDF 胶囊骨架”的学习样本。 | [doc](../../01-深读源文档/逐篇分析/ltdcW7-_SH18_Humanimation_.md) |
| 966 | [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 5 | advanced | 一个把动作捕捉数据压缩并渲染成纸上人体的多 pass shader。它用 Fourier 系数重建骨骼动画，再用 SDF capsule 和球体生成身体，放入桌面、纸张和铅笔组成的 PBR 场景中，形成“人体文档”的概念画面。 | [doc](../../01-深读源文档/逐篇分析/XtcyW4-_SH18_Human_Document.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 433 | [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader | 姿态数据、程序角色与 Shader 动画 | 5 | reference | 97 | [doc](../../01-深读源文档/逐篇分析/ltdcW7-_SH18_Humanimation_.md) |
| 966 | [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 姿态数据、程序角色与 Shader 动画 | 5 | advanced | 90 | [doc](../../01-深读源文档/逐篇分析/XtcyW4-_SH18_Human_Document.md) |

## 10.7 Cubemap、视频、体纹理与外部数据解码

理解外部资源的坐标、颜色空间、分页、紧凑静态数据和依赖边界。

### 要掌握的概念

- Cubemap、视频、体纹理与外部数据解码
- 理解外部资源的坐标、颜色空间、分页、紧凑静态数据和依赖边界。

### 练习目标

- 在源码中定位“Cubemap、视频、体纹理与外部数据解码”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 699 | Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 5 | reference | Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image pass 再通过 8 邻域插值读回并合成岩石距离场。知识库中它适合作为“GPU texture/cubemap 作为体数据… | [doc](../../01-深读源文档/逐篇分析/tsGXWm-Asteroid_Debris.md) |
| 789 | Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | 5 | reference | 一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。 | [doc](../../01-深读源文档/逐篇分析/Wt33zH-Geometric_Cellular_Surfaces.md) |
| 762 | Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | 5 | advanced | 一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh 模式切换。 | [doc](../../01-深读源文档/逐篇分析/WljSWz-Copper_Flesh.md) |
| 105 | Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | 3 | case-study | 一个用 128 个 Gabor 基函数重建人像的 shader。视觉不是实时识别或采样照片，而是把离线拟合出的参数常量塞进 GLSL，在片元阶段求和生成灰度图。 | [doc](../../01-深读源文档/逐篇分析/4ljSRR-Gabor_2.md) |
| 945 | AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF | 4 | case-study | 一个 code-golf 风格 Utah teapot SDF。它把茶壶轮廓压进整数数组，再用少量宏解码距离函数、raymarch、法线、阴影和红色材质。 | [doc](../../01-深读源文档/逐篇分析/XsSGzG-AsciiArt_Teapot_-_1117ch.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 699 | Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | Cubemap、视频、体纹理与外部数据解码 | 5 | reference | 96 | [doc](../../01-深读源文档/逐篇分析/tsGXWm-Asteroid_Debris.md) |
| 789 | Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | Cubemap、视频、体纹理与外部数据解码 | 5 | reference | 96 | [doc](../../01-深读源文档/逐篇分析/Wt33zH-Geometric_Cellular_Surfaces.md) |
| 762 | Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | Cubemap、视频、体纹理与外部数据解码 | 5 | advanced | 92 | [doc](../../01-深读源文档/逐篇分析/WljSWz-Copper_Flesh.md) |
| 105 | Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | Cubemap、视频、体纹理与外部数据解码 | 3 | case-study | 90 | [doc](../../01-深读源文档/逐篇分析/4ljSRR-Gabor_2.md) |
| 945 | AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF | Cubemap、视频、体纹理与外部数据解码 | 4 | case-study | 88 | [doc](../../01-深读源文档/逐篇分析/XsSGzG-AsciiArt_Teapot_-_1117ch.md) |
