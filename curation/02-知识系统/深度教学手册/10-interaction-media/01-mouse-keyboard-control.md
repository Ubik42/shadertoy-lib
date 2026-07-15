# 10.1 鼠标、键盘与交互状态

[返回教学手册目录](../说明.md)

所属阶段：10 交互、音频与 Shader 应用

正确解释 iMouse、键盘纹理、按下/边沿/切换状态和输入注入。

## 学习定位

### 要掌握的概念

- 鼠标、键盘与交互状态
- 正确解释 iMouse、键盘纹理、按下/边沿/切换状态和输入注入。

### 练习目标

- 在源码中定位“鼠标、键盘与交互状态”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #974 Interactive Fluid Simulation / Interactive Fluid Simulation 可作... | 已深读，已有二次复查记录（reviewed_visual_and_code） | Interactive Fluid Simulation 可作为“Shadertoy 多 buffer 实时流体”的基础案例。它不依赖外部纹理，只依赖反馈顺序和鼠标输入；复刻时优先保留状态打包、三次 solver 推进和鼠标 trail … | [doc](../../../01-深读源文档/逐篇分析/XtGcDK-Interactive_Fluid_Simulation.md) |
| #806 Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数… | [doc](../../../01-深读源文档/逐篇分析/wtS3W3-Sunset_Drive_Unlimited.md) |
| #416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | 已深读，建议二次审计（reviewed_visual_and_code_keyboard_input_demo） | 一个 Shadertoy 键盘输入纹理的最小可视化示例。它展示了如何用 texelFetch(iChannel0, ivec2(key, row), 0) 读取当前按下、单次按下和 toggle 三类状态，并把它们映射成稳定的 UI 反馈。 | [doc](../../../01-深读源文档/逐篇分析/lsXGzf-Input_-_Keyboard.md) |
| #589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程 | 已深读，已有二次复查记录（reviewed_visual_and_code_input_mouse_events_restricted_deep） | 一个最小 Shadertoy 鼠标输入语义教程。它把 iMouse 归一化到屏幕坐标，用红点显示 iMouse.xy 的按住位置，用蓝点显示 abs(iMouse.zw) 的点击位置；鼠标按住时，在这两个点之间绘制黄色线段；发生点击时，在… | [doc](../../../01-深读源文档/逐篇分析/Mss3zH-Input_-_Mouse.md) |
| #321 synthetic aperture / 合成孔径/相控阵干涉可视化 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个合成孔径/相控阵干涉可视化 shader。它让多个波源的相位按鼠标目标点校准，使波在目标位置相干叠加，并可切换源分布、距离衰减和波/能量显示模式。 | [doc](../../../01-深读源文档/逐篇分析/ldlSzX-synthetic_aperture.md) |

### 横向比较顺序

- 交互状态、GUI 与 Shader 应用：4 个。先读 #416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例、#589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程、#321 synthetic aperture / 合成孔径/相控阵干涉可视化 shader，比较输入纹理语义、FFT/waveform 采样、交互状态保存，以及输入是改颜色、改几何还是改时间结构。
- 网格模拟与固定子步求解：1 个。先读 #974 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | 已深读，建议二次审计（reviewed_visual_and_code_keyboard_input_demo） | 一个 Shadertoy 键盘输入纹理的最小可视化示例。它展示了如何用 texelFetch(iChannel0, ivec2(key, row), 0) 读取当前按下、单次按下和 toggle 三类状态，并把它们映射成稳定的 UI 反馈。 | [doc](../../../01-深读源文档/逐篇分析/lsXGzf-Input_-_Keyboard.md) |

本章学习目标：正确解释 iMouse、键盘纹理、按下/边沿/切换状态和输入注入。

## 本章技术分布

- Shader 数量：5
- 难度范围：1-5
- 角色结构：参考 2，教程 2，封顶 1
- 预览能力：视觉可预览 3，完整可预览 2
- 整理质量：初次深读 5，二次复查 4，二次审计候选 5

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Shader GUI、编辑器与可视化工具 | 3 |
| Buffer 管线、反馈初始化与状态生命周期 | 2 |
| 流体压力、散度、旋度与固定子步 | 1 |
| 曝光、Tone Mapping、Gamma 与调色 | 1 |
| 小游戏、规则系统与状态机 | 1 |
| 状态纹理布局、寻址与紧凑数据结构 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 交互状态、GUI 与 Shader 应用（4）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 Shader GUI、编辑器与可视化工具、曝光、Tone Mapping、Gamma 与调色、小游戏、规则系统与状态机。 本章目标仍然是：正确解释 iMouse、键盘纹理、按下/边沿/切换状态和输入注入。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例 | 1 | 教程 | 用 key code 作为 x 坐标、状态类型作为 y 坐标，可以直接读取键盘纹理。；当前状态、keypress 和 toggle 要分开读，适合不同交互语义。；对输入状态做可视… |
| #589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程 | 1 | 教程 | abs(iMouse.zw) 才是点击位置，符号位承载状态。；交互调试时，把输入点直接画出来比盲调参数可靠。；点到线段距离函数可复用到拖拽轨迹、选择框和手势可视化。；自动预览如果… |
| #321 synthetic aperture / 合成孔径/相控阵干涉可视化 shader | 3 | 参考 | 相位聚焦的关键是从像素相位中减去目标点相位。；同一套源列表可展示线阵、圆阵、随机阵列和网格阵列的聚焦差异。；显示 waves 和 energy 两种模式有助于同时理解瞬时波形与平… |
| #806 Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles... | 5 | 封顶 | Buffer A 可作为小型游戏状态内存，配合 keyboard 输入实现开始、移动、碰撞和高分。；游戏 shader 应把状态、场景、UI、后期分 pass，避免一个 Imag… |

## 案例详解

### #974 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...

- 原站：https://www.shadertoy.com/view/XtGcDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtGcDK-Interactive_Fluid_Simulation.md)
- 学习位置：10 交互、音频与 Shader 应用 / 鼠标、键盘与交互状态
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：流体压力、散度、旋度与固定子步、Shader GUI、编辑器与可视化工具、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，image 1；input buffer 6；预览 完整可预览

**为什么读它**

Interactive Fluid Simulation 可作为“Shadertoy 多 buffer 实时流体”的基础案例。它不依赖外部纹理，只依赖反馈顺序和鼠标输入；复刻时优先保留状态打包、三次 solver 推进和鼠标 trail 注入，调色可以后置替换。

**做法拆解**

### 当前代码阅读 代码结构是多 buffer 迭代反馈流体求解器，复杂度为 high。 主要技术归类为：fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；texture-sampling: texture / media sampling。 - GLSL 行数：309 - GLSL 字节数：13662 - 主要函数名：T, ln, mainImage, t - bufferReads: 0 - textureSamples: 8 - loops: 3 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 15 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer /media/previz/buffe…

**独特亮点**

用 vec4 同时存速度、压力和密度，减少 pass 间数据搬运。；一帧内串联多个同构 solver buffer，可以在不写 compute shader 的情况下增加迭代次数。；鼠标输入不要只作为圆形 splat，可以用当前点到上一帧点的线段距离注入连续笔触。；先求解物理状态，再单独用 image pass 做可视化，便于替换成墨水、烟雾、火焰等不同风格。

**学习动作**

- 在源码中定位“鼠标、键盘与交互状态”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#806 Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles...、#321 synthetic aperture / 合成孔径/相控阵干涉可视化 shader、#416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例、#589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程

**边界与注意**

- 这是作者自定义的流体算法，不是严格 Navier-Stokes 求解器；物理真实性应客观看作“视觉可用的压力/粒子反馈”。
- 稳定性和手感依赖分辨率、反馈顺序、注入强度和边界处理；移植到 WebGL/Three.js 时要保留 ping-pong 顺序。
- 没有鼠标输入时主要靠初始几帧中心 seed 演化，静态预览无法代表交互体验。

### #806 Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles...

- 原站：https://www.shadertoy.com/view/wtS3W3
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtS3W3-Sunset_Drive_Unlimited.md)
- 学习位置：10 交互、音频与 Shader 应用 / 鼠标、键盘与交互状态
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期、Shader GUI、编辑器与可视化工具
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 6，texture 3，keyboard 1，musicstream 1；预览 视觉可预览

**为什么读它**

一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数、色差、桶形畸变和音乐氛围。

**做法拆解**

### 当前代码阅读 这是 Image + Common + 四个 buffer 的多 pass 作品。Buffer A 维护游戏状态，读取 keyboard 和自身反馈，记录 splash/game 状态、玩家横向位置、速度、距离、分数、高分、碰撞和 coin 信息。Buffer B 是主 3D 场景，负责 raymarch 道路、线框地形、玩家车、对向车、coin、雾和 bloom 贡献。Buffer C 负责字体纹理 UI、标题、分数、高分和 blur。Buffer D 做最终后期，包括 barrel distortion、chromatic aberration、ACES/tone mapping 和边缘处理；Image pass 读取 Buffer D，并可受 musicstream 影响。 源码注释把它定位为 retro futuristic game and animation，是 Brick Driver/80s raymarching 一类作品的延伸。它的价值不只在画面，而在 Shadertoy 限制下把“状态机 + 输入 + 关卡滚动 + UI + 后期”拆成可运行管线。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、风格化插画、海报、笔触与非真实感渲染。难度 5，定位：综合案例。 学习说明： 一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘…

**独特亮点**

Buffer A 可作为小型游戏状态内存，配合 keyboard 输入实现开始、移动、碰撞和高分。；游戏 shader 应把状态、场景、UI、后期分 pass，避免一个 Image pass 承担所有逻辑。；80s/synthwave 风格主要靠低地平线透视、网格地形、强 bloom、紫橙配色和色差后期一起完成。

**学习动作**

- 在源码中定位“鼠标、键盘与交互状态”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#974 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...、#321 synthetic aperture / 合成孔径/相控阵干涉可视化 shader、#416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例、#589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程

**边界与注意**

- 依赖键盘、反馈 buffer、三张纹理和 SoundCloud musicstream；静态截图只能验证标题态。
- 源码/metadata 显示 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并包含音乐来源信息，不能简单当成无约束训练素材。

### #416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例

- 原站：https://www.shadertoy.com/view/lsXGzf
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsXGzf-Input_-_Keyboard.md)
- 学习位置：10 交互、音频与 Shader 应用 / 鼠标、键盘与交互状态
- 难度与角色：1 / 教程，优先级 92
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_keyboard_input_demo）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input keyboard 1；预览 视觉可预览

**为什么读它**

一个 Shadertoy 键盘输入纹理的最小可视化示例。它展示了如何用 texelFetch(iChannel0, ivec2(key, row), 0) 读取当前按下、单次按下和 toggle 三类状态，并把它们映射成稳定的 UI 反馈。

**做法拆解**

### 当前代码阅读 单 Image pass 读取 iChannel0 的 keyboard texture。源码中明确使用方向键 ASCII/KeyCode：LEFT=37、UP=38、RIGHT=39、DOWN=40。 键盘纹理的行语义按源码注释为： - 第 0 行：当前按键状态。 - 第 1 行：本帧 keypress。 - 第 2 行：toggle 状态。 mainImage() 只做坐标归一化和 12 次 texelFetch()：每个方向键分别读取三行状态，再用 smoothstep() 画填充圆盘、keypress 外环和 toggle 内环。视觉内容完全由解析圆形 SDF 组合出来，没有外部媒体资产。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:keyboard /presets/tex00.jpg | - | ### 教学拆解建议 - 在 Web 查看器里按方向键验证第 0/1/2 行状态是否与 Shadertoy 一致。 - 把本条与 C64 BASIC、pause menu 等 keyboard shader 建立交叉引用。 - 可补一张键盘纹理三行布局示意图，方便人类学习。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。 学习说明： 一个 Shader…

**独特亮点**

用 key code 作为 x 坐标、状态类型作为 y 坐标，可以直接读取键盘纹理。；当前状态、keypress 和 toggle 要分开读，适合不同交互语义。；对输入状态做可视化时，圆盘/环形 SDF 比贴图更轻量。；这个 shader 可作为调试本地 renderer keyboard support 的基准样本。

**学习动作**

- 在源码中定位“鼠标、键盘与交互状态”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#806 Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles...、#589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程、#974 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...、#321 synthetic aperture / 合成孔径/相控阵干涉可视化 shader

**边界与注意**

- 静态缩略图只能看到默认状态；没有真实键盘事件时无法验证高亮变化。
- 它只演示方向键，不包含组合键、文本输入或长状态机。
- 本地预览标记为 visual-only，主要是因为交互输入需要人工按键抽检。

### #589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程

- 原站：https://www.shadertoy.com/view/Mss3zH
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mss3zH-Input_-_Mouse.md)
- 学习位置：10 交互、音频与 Shader 应用 / 鼠标、键盘与交互状态
- 难度与角色：1 / 教程，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_input_mouse_events_restricted_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个最小 Shadertoy 鼠标输入语义教程。它把 iMouse 归一化到屏幕坐标，用红点显示 iMouse.xy 的按住位置，用蓝点显示 abs(iMouse.zw) 的点击位置；鼠标按住时，在这两个点之间绘制黄色线段；发生点击时，在中心显示白色圆。它清楚展示了 iMouse 的坐标和状态位如何组合使用。 在学习地图里，它应该作为交互 shader 的基础入口。任何拖拽相机、绘图、参数调节、按钮点击或鼠标引力效果，都要先理解这四个分量。

**做法拆解**

### 当前代码阅读 源码注释直接说明了 Shadertoy 鼠标输入： - mouse.xy：最后一次按住按钮期间的鼠标位置。 - abs(mouse.zw)：最后一次点击时的鼠标位置。 - sign(mouse.z)：按钮是否处于按下状态。 - sign(mouse.w)：按钮是否发生点击。 主函数把像素坐标和 iMouse 都除以 iResolution.x，保持同一坐标空间： distanceToSegment(a,b,p) 是点到线段距离，用来画拖拽线段。当 m.z > 0.0 时，表示左键按住，代码会在 m.xy 和 abs(m.zw) 之间画黄色线： 当 m.w > 0.0 时，表示发生点击，代码会在屏幕中心画白色大圆。最后无论状态如何，它都会画两个小点： - 红点：m.xy，当前/最后按住位置。 - 蓝点：abs(m.zw)，最后点击位置。 使用 abs(m.zw) 是因为 Shadertoy 会用 z/w 的符号传递状态，位置本身取绝对值后才是坐标。 ### 教学拆解 建议按四步读： 1. 先读源码注释里的 iMouse 语义，这是最重要的信息。 2. 再读归一化坐标。fragCoord 和 iMouse 必须在同一坐标系比较。 3. 再读 m.z > 0 和 m.w > 0。一个表示按住，一个表示点击。 4. 最后读红点、蓝点和黄线。它们把抽象输入状态可视化。 练习时可以把蓝点改成拖拽起点，把红点改成当前点，再用黄线控制一个参数范围；也可以把 m.z 的判断用于相机暂停/恢复。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、…

**独特亮点**

abs(iMouse.zw) 才是点击位置，符号位承载状态。；交互调试时，把输入点直接画出来比盲调参数可靠。；点到线段距离函数可复用到拖拽轨迹、选择框和手势可视化。；自动预览如果没有鼠标事件，应标注为交互依赖，避免误判黑屏。

**学习动作**

- 在源码中定位“鼠标、键盘与交互状态”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例、#974 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...、#806 Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles...、#321 synthetic aperture / 合成孔径/相控阵干涉可视化 shader

**边界与注意**

- 作者源码声明为教育用途限制，不适合作为自由复用代码直接搬运。
- 只演示左键鼠标语义，不覆盖多点触控、键盘或滚轮。
- 默认静态缩略图信息很少，必须结合源码或交互预览学习。

### #321 synthetic aperture / 合成孔径/相控阵干涉可视化 shader

- 原站：https://www.shadertoy.com/view/ldlSzX
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldlSzX-synthetic_aperture.md)
- 学习位置：10 交互、音频与 Shader 应用 / 鼠标、键盘与交互状态
- 难度与角色：3 / 参考，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：曝光、Tone Mapping、Gamma 与调色、Shader GUI、编辑器与可视化工具、小游戏、规则系统与状态机
- Pass/Input：pass image 1；input keyboard 1；预览 视觉可预览

**为什么读它**

一个合成孔径/相控阵干涉可视化 shader。它让多个波源的相位按鼠标目标点校准，使波在目标位置相干叠加，并可切换源分布、距离衰减和波/能量显示模式。

**做法拆解**

### 当前代码阅读 这是合成孔径/相控阵波干涉演示。N=23 个 sources 可以按键切换为线性、圆形、随机或网格分布。鼠标位置是 target；如果不按鼠标，则 target 自动运动。核心注释写得很清楚：每个源的波相位会根据“目标点到源的波相位”校准。 代码对每个源计算源点 P、目标距离 dm、当前像素距离 d，并把 Phi[i]=k*(phi-phim) 存起来。这样所有源在目标点处相位对齐，能量会在 target 附近集中。按键还能切换显示波本身或能量、是否距离衰减、线性/圆形源分布等。 ### 教学拆解建议 - 教学书中放入“波动/干涉/反馈模拟”章节，和水波传播、声音可视化区分。 - 可补公式解释：目标相位校准 phi - phi_target 如何制造相干聚焦。 - 前端标签建议补 synthetic-aperture、phased-array-interference、keyboard-controlled-demo、wave-energy-view。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制。难度 3，定位：参考样本。 学习说明： 一个合成孔径/相控阵干涉可视化 shader。它让多个波源的相位按鼠标目标点校准，使波在目标位置相干叠加，并可切换源分布、距离衰减和波/能量显示模式。 学习要点： - 这篇是相控阵/合成孔径波场聚焦的物理可视化，不是水面波或普通 procedural pattern。 - N=23 个源根据按键切…

**独特亮点**

相位聚焦的关键是从像素相位中减去目标点相位。；同一套源列表可展示线阵、圆阵、随机阵列和网格阵列的聚焦差异。；显示 waves 和 energy 两种模式有助于同时理解瞬时波形与平均强度。；这类算法 demo 很适合做物理/信号处理教学数据。

**学习动作**

- 在源码中定位“鼠标、键盘与交互状态”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#974 Interactive Fluid Simulation / Interactive Fluid Simulation 可作...、#806 Sunset Drive Unlimited / Shadertoy 内的可玩 synthwave endles...、#416 Input - Keyboard / Shadertoy 键盘输入纹理的最小可视化示例、#589 Input - Mouse / 最小 Shadertoy 鼠标输入语义教程

**边界与注意**

- 源码中未看到明确许可声明。
- 画面不是自然图像，而是干涉/波场算法可视化。
- 交互按键会显著改变结果，本地截图只是默认模式。
