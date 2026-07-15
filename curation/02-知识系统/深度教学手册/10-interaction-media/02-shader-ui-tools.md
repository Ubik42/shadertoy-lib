# 10.2 Shader GUI、编辑器与可视化工具

[返回教学手册目录](../说明.md)

所属阶段：10 交互、音频与 Shader 应用

组织控件命中、布局、文字、参数编辑和工具状态。

## 学习定位

### 要掌握的概念

- Shader GUI、编辑器与可视化工具
- 组织控件命中、布局、文字、参数编辑和工具状态。

### 练习目标

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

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
| #907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pas… | [doc](../../../01-深读源文档/逐篇分析/Xs2cR1-Super_Shader_GUI_98.md) |
| #971 Space Race / 大型单 pass 太空赛车 raymarch shader | 已深读，建议二次审计（reviewed_visual_and_code_raymarch_vehicle） | 一个大型单 pass 太空赛车 raymarch shader。它用 path() 驱动赛道和相机，用 SDF/DE 写出车体、分形赛道、隧道和发光管，并在 raymarch() 中叠加一次反射、glow trap、星空、行星和 HUD，… | [doc](../../../01-深读源文档/逐篇分析/XtfGzj-Space_Race.md) |
| #8 GRIS Pause Menu / 键盘驱动的极简暂停菜单 | 已深读，已有二次复查记录（reviewed_visual_and_code_keyboard_pause_menu_restricted） | 一个键盘驱动的极简暂停菜单。Buffer A 读取方向键并保存一个平滑状态值；Image pass 用纯 2D SDF 绘制同心圆、虚线圆、轨道点和旋转装饰，其中一个点由键盘状态控制。 | [doc](../../../01-深读源文档/逐篇分析/3dl3RH-GRIS_Pause_Menu.md) |
| #38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器 | 已深读，已有二次复查记录（reviewed_visual_and_code_one_pixel_hsv_picker_deep） | 一个 Shadertoy 内可复用 HSV 取色器。Common 提供 picker_do、piker_draw、picker_getRGB 三个接口；Buffer A 通过自反馈只用第一个像素保存 HSV 和拖动状态；Image pas… | [doc](../../../01-深读源文档/逐篇分析/4cjBDc-Basic_Color_Picker.md) |
| #250 UI Test 5 / 科幻 HUD 组件实验 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个科幻 HUD 组件实验 shader。它用 SDF 字体、线框、箭头、图表和圆形仪表构成 2D 覆盖层，同时用 raymarch 渲染中心的 3D ring 组件，展示如何把屏幕空间 UI 与可旋转的 3D 界面零件合成到同一画面。 | [doc](../../../01-深读源文档/逐篇分析/Dsf3WH-UI_Test_5.md) |
| #114 2D Vector Field Flow / 矢量场/速度场可视化工具 | 已深读，已有二次复查记录（reviewed_visual_and_code_vector_field_visualization） | 一个矢量场/速度场可视化工具。它按固定 tile 采样向量，用隐式距离绘制抗锯齿箭头，同时把逐像素向量映射成背景颜色，适合调试流体、光流、速度 buffer 或 flow map。 | [doc](../../../01-深读源文档/逐篇分析/4s23DG-2D_Vector_Field_Flow.md) |
| #779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个多 pass 未来 HUD 圆环效果。它在 Buffer A 中把多层平面投影当作 3D UI 面板，绘制圆环、虚线、点阵、扇区和伪文字，再经过三层 blur 和最终阈值增强，形成发光的蓝色科技圆盘。 | [doc](../../../01-深读源文档/逐篇分析/WsG3D3-Futuristic_3D_circle.md) |
| #577 Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader | 已深读，建议二次审计（reviewed_visual_and_code_interactive_curve_reflection_feedback_deep） | Curved Surface Reflection 是一个交互式 2D 曲面反射模拟 shader。它用反馈 buffer 存储曲线采样、控制点和历史光照；每帧随机发射少量彩色光线，计算与曲线折线段的最近交点，用切线法线做反射，并通过时间… | [doc](../../../01-深读源文档/逐篇分析/msjXDR-Curved_Surface_Reflection.md) |

### 横向比较顺序

- 交互状态、GUI 与 Shader 应用：4 个。先读 #8 GRIS Pause Menu / 键盘驱动的极简暂停菜单、#38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器、#960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader，比较输入纹理语义、FFT/waveform 采样、交互状态保存，以及输入是改颜色、改几何还是改时间结构。
- 2D SDF、曲线与覆盖率：2 个。先读 #117 Oblivion radar / 纯 2D 科幻雷达界面、#250 UI Test 5 / 科幻 HUD 组件实验 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 完整场景与异构模块组织：1 个。先读 #971 Space Race / 大型单 pass 太空赛车 raymarch shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 屏幕空间过滤与后处理：1 个。先读 #779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。
- 网格、Voronoi 与重复图案：1 个。先读 #114 2D Vector Field Flow / 矢量场/速度场可视化工具，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #971 Space Race / 大型单 pass 太空赛车 raymarch shader | 已深读，建议二次审计（reviewed_visual_and_code_raymarch_vehicle） | 一个大型单 pass 太空赛车 raymarch shader。它用 path() 驱动赛道和相机，用 SDF/DE 写出车体、分形赛道、隧道和发光管，并在 raymarch() 中叠加一次反射、glow trap、星空、行星和 HUD，… | [doc](../../../01-深读源文档/逐篇分析/XtfGzj-Space_Race.md) |
| #577 Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader | 已深读，建议二次审计（reviewed_visual_and_code_interactive_curve_reflection_feedback_deep） | Curved Surface Reflection 是一个交互式 2D 曲面反射模拟 shader。它用反馈 buffer 存储曲线采样、控制点和历史光照；每帧随机发射少量彩色光线，计算与曲线折线段的最近交点，用切线法线做反射，并通过时间… | [doc](../../../01-深读源文档/逐篇分析/msjXDR-Curved_Surface_Reflection.md) |

本章学习目标：组织控件命中、布局、文字、参数编辑和工具状态。

## 本章技术分布

- Shader 数量：10
- 难度范围：2-5
- 角色结构：参考 4，核心 3，教程 3
- 预览能力：完整可预览 8，视觉可预览 2
- 整理质量：初次深读 10，二次复查 8，二次审计候选 10

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 状态纹理布局、寻址与紧凑数据结构 | 4 |
| Buffer 管线、反馈初始化与状态生命周期 | 4 |
| Shaping、阈值、Mask 与图层混合 | 3 |
| 平铺、极坐标、对称与重复图案 | 2 |
| 星空、星云、行星与弯曲射线路径 | 2 |
| 字形寻址、位图数据与 Shader 排版 | 2 |
| 二维 SDF 基元、布尔组合与轮廓 | 1 |
| 卷积、模糊、Bloom 与邻域核 | 1 |
| 模块化 SDF 场景、材质 ID 与镜头组织 | 1 |
| 屏幕导数、像素覆盖率与抗锯齿 | 1 |
| 鼠标、键盘与交互状态 | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 交互状态、GUI 与 Shader 应用（4）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期、二维 SDF 基元、布尔组合与轮廓。 本章目标仍然是：组织控件命中、布局、文字、参数编辑和工具状态。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #8 GRIS Pause Menu / 键盘驱动的极简暂停菜单 | 3 | 教程 | 复杂 UI 装饰可以完全用 SDF point/circle/ring/dotted primitives 构造。；交互状态不需要整张 buffer，单个像素即可保存菜单游标。；… |
| #38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器 | 3 | 教程 | Shadertoy 交互状态可以只存在 buffer 的一个像素里。；用 data.w 保存拖动模式，可以让鼠标离开控件后仍持续拖动对应参数。；取色器 UI 适合用 2D SDF… |
| #960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader | 4 | 参考 | 简单 UI 状态可以存在 buffer 第一个像素里，Image pass 直接读取。；Spiral noise 适合做连续、卷曲、带丝状边缘的 nebula/organic 体… |
| #907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | 5 | 参考 | Shadertoy buffer 可以当作小型状态数据库，用固定像素地址保存 UI 状态。；交互控件要拆成数据层、事件处理、绘制层和最终合成层，否则复杂 UI 很快失控。；窗口像… |

### 2D SDF、曲线与覆盖率（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 平铺、极坐标、对称与重复图案、线段、Bezier、曲线距离与描边、字形寻址、位图数据与 Shader 排版。 本章目标仍然是：组织控件命中、布局、文字、参数编辑和工具状态。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #117 Oblivion radar / 纯 2D 科幻雷达界面 | 2 | 核心 | HUD 类 shader 可以用距离到圆、线段、角度区间来模块化构建。；扫描扇形只需要当前角度和像素角度差，不必做纹理动画。；目标报警效果可由点亮、环形扩张和周期闪烁三层组成。 |
| #250 UI Test 5 / 科幻 HUD 组件实验 shader | 4 | 参考 | HUD 可以拆成许多小型 SDF UI 函数，再由 overlay 函数统一合成。；3D UI 元件与 2D 线框叠加时，先渲染 raymarch 主体，再用屏幕空间 mask … |

## 案例详解

### #907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架

- 原站：https://www.shadertoy.com/view/Xs2cR1
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xs2cR1-Super_Shader_GUI_98.md)
- 学习位置：10 交互、音频与 Shader 应用 / Shader GUI、编辑器与可视化工具
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期、字形寻址、位图数据与 Shader 排版
- Pass/Input：pass buffer 1，common 1，image 1；input texture 4，buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pass 合成背景、图片窗口和控件界面。

**做法拆解**

### 当前代码阅读 Common 定义 UI 数据地址和控件 ID。Buffer A 是整个 UI 系统的核心，既负责状态存储，也负责绘制控件。它把 bool、float、color、window rect、active control、mouse state 等写进 iChannelUI 的特定像素地址，使用 StoreVec4/LoadVec4 做持久化。每一帧从 mouse 和上一帧 UI buffer 读状态，再根据控件交互更新数据。 Buffer A 内部实现了大量 UI 基础设施：矩形和边框绘制、位图字体排版、窗口拖动/关闭/最小化/缩放、按钮、复选框、横纵滑块、滚动条、scroll panel、HSV 颜色选择器、窗口层合成和 shadow。Image pass 读 UI buffer，把背景色或背景图片作为底，再用 UI_Compose 合成窗口像素。如果像素属于图像窗口，则按窗口内坐标采样外部图片或纹理，并受亮度/颜色控件影响。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。 学习说明： 一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pass 合成背景、图片窗口和控件界面。 学习要点： - 这是 s…

**独特亮点**

Shadertoy buffer 可以当作小型状态数据库，用固定像素地址保存 UI 状态。；交互控件要拆成数据层、事件处理、绘制层和最终合成层，否则复杂 UI 很快失控。；窗口像素可用负 alpha 编码额外语义，如窗口 ID、窗口内坐标和 shadow 值。

**学习动作**

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#8 GRIS Pause Menu / 键盘驱动的极简暂停菜单、#38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器、#960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader、#250 UI Test 5 / 科幻 HUD 组件实验 shader

**边界与注意**

- 这是工程演示型 shader，代码量大且高度专用，复用前需要先抽出 UI 子系统。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #971 Space Race / 大型单 pass 太空赛车 raymarch shader

- 原站：https://www.shadertoy.com/view/XtfGzj
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtfGzj-Space_Race.md)
- 学习位置：10 交互、音频与 Shader 应用 / Shader GUI、编辑器与可视化工具
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_raymarch_vehicle）
- 技术标签：星空、星云、行星与弯曲射线路径、模块化 SDF 场景、材质 ID 与镜头组织、性能预算、压缩表达与 Demoscene
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个大型单 pass 太空赛车 raymarch shader。它用 path() 驱动赛道和相机，用 SDF/DE 写出车体、分形赛道、隧道和发光管，并在 raymarch() 中叠加一次反射、glow trap、星空、行星和 HUD，是学习复杂实时程序场景组织方式的参考。

**做法拆解**

### 当前代码阅读 这是 single image pass。代码把车、赛道、隧道、星空、行星、HUD 都写在一个 fragment shader 中。 关键路径： - path(ti) 生成赛道中心线，mainImage() 用它同时驱动车位置、车朝向和相机路径。 - carcarDE() 是车体距离估计器，组合车壳、涡轮、叶片等形体；carcarCE() 用同一坐标系给车身和涡轮分配颜色。 - tunnel(z) 负责周期性隧道段；tubes(pos) 是赛道两侧发光管。 - de(pos) 是场景距离函数。它先把坐标移到赛道局部空间，再用 fold/fractal 构造赛道和坑道，把发光管、隧道和车体距离合并，同时用 minT、minL 记录 glow trap。 - raymarch(from, dir) 最多走 RAY_STEPS，命中车体时会做一次反射；未命中时渲染星空、太阳方向 glow、行星和 atmosphere。 - shade() 汇合直接光、管道光、车灯/涡轮 glow、AO、阴影和材质色；showtrack() 绘制 HUD 里的赛道曲线。 - mainImage() 默认无鼠标时自动在前后镜头之间切换；鼠标按下后可调视角。iChannel1 被当作噪声纹理使用，用于固定机位偏移和行星表面噪声。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:texture /media/a/256f...jpg | 0:4dfGRr |…

**独特亮点**

同一条 path() 可以同时驱动镜头、主体运动、赛道坐标变换和 HUD 曲线，能让复杂场景保持同步。；glow trap 不需要真实体积光：在 raymarch 中记录到发光部件的最小距离，末尾按距离反推辉光即可。；车体也可以是距离函数，不一定需要模型资源；但这种写法更难编辑和复用。；用宏保留 LOW_QUALITY、NO_HUD 等分支，适合性能调试和本地兼容。

**学习动作**

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架、#250 UI Test 5 / 科幻 HUD 组件实验 shader

**边界与注意**

- 代码高度手调，许多全局变量在 de()、shade() 和 raymarch() 之间共享，结构上不适合直接工程化拆分。
- 赛车不是模型资产，想替换车形需要改 SDF，而不是换 mesh。
- 阴影、反射、HUD 和背景都在一个 pass 中，局部改动容易影响整体性能和画面稳定性。

### #8 GRIS Pause Menu / 键盘驱动的极简暂停菜单

- 原站：https://www.shadertoy.com/view/3dl3RH
- 深读：[doc](../../../01-深读源文档/逐篇分析/3dl3RH-GRIS_Pause_Menu.md)
- 学习位置：10 交互、音频与 Shader 应用 / Shader GUI、编辑器与可视化工具
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_keyboard_pause_menu_restricted）
- 技术标签：鼠标、键盘与交互状态、状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个键盘驱动的极简暂停菜单。Buffer A 读取方向键并保存一个平滑状态值；Image pass 用纯 2D SDF 绘制同心圆、虚线圆、轨道点和旋转装饰，其中一个点由键盘状态控制。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的键盘交互 UI shader。Buffer A 只使用一个像素保存状态：fragColor.x 是平滑后的当前位置，fragColor.y 是按键输入累计的目标速度/位置。它读取 keyboard texture 中的 LEFT/RIGHT/UP：左右键改变 y，上键把 y 清零，x += (y-x)*iTimeDelta*10 做平滑追随，最终 clamp 到 [-1,1]。 Image pass 完全用 2D SDF 画 UI。point()、circle()、dotted_circle()、dotted_line()、rings()、rings2() 生成点、圆、虚线圆、虚线线段和多重圆环。大量 rot(iTime * speed) 让不同轨道缓慢旋转。核心交互点 p3 的角度来自 Buffer A 的 texelFetch(iChannel0, ivec2(0),0).x * pi * 0.5，所以左右键会移动某个菜单光点。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 1:keyboard /presets/tex00.jpg<br>0:buffer self-feedback | 0:4dXGR8 | ### 教学拆解建议 - 在前端预览能力…

**独特亮点**

复杂 UI 装饰可以完全用 SDF point/circle/ring/dotted primitives 构造。；交互状态不需要整张 buffer，单个像素即可保存菜单游标。；iTimeDelta 平滑追随能让键盘输入更像 UI 动画，而不是硬跳。；keyboard texture 的 key code 读取适合做 Shadertoy 内小型交互。

**学习动作**

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器、#907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架、#960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader、#577 Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader

**边界与注意**

- 许可为 CC BY-NC-SA 4.0，且视觉受 GRIS 菜单启发，复用需要谨慎。
- 当前交互只影响一个状态量，不是完整菜单系统。
- 本地预览如果不支持 keyboard texture，只能看到自动旋转的静态 UI。

### #38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器

- 原站：https://www.shadertoy.com/view/4cjBDc
- 深读：[doc](../../../01-深读源文档/逐篇分析/4cjBDc-Basic_Color_Picker.md)
- 学习位置：10 交互、音频与 Shader 应用 / Shader GUI、编辑器与可视化工具
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_one_pixel_hsv_picker_deep）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、预计算缓存、昂贵查询复用与加速层、二维 SDF 基元、布尔组合与轮廓、Shaping、阈值、Mask 与图层混合、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 Shadertoy 内可复用 HSV 取色器。Common 提供 picker_do、piker_draw、picker_getRGB 三个接口；Buffer A 通过自反馈只用第一个像素保存 HSV 和拖动状态；Image pass 从 buffer 取当前颜色渲染球体场景，再用 2D SDF 绘制 SV 方块、hue 竖条和 marker。 在学习地图里，它是“shader UI 如何保存状态”的案例。它把交互、状态、绘制、使用颜色清晰分离，比把鼠标逻辑直接塞进主渲染更容易复用。

**做法拆解**

### 当前代码阅读 Common 里定义了一个 Picker 常量： cen 是取色器中心，wid 是 SV 方块半宽，mar 是 marker 尺寸。c2d_to_h 把 hue 竖条上的 y 坐标映射到 0..1，c2d_to_sv 把 SV 方块中的 xy 坐标映射到 saturation/value。hsv2rgb 是常见 HSV 转 RGB 函数，sdBox 用来做矩形命中和 UI 绘制。 picker_do 是状态更新函数。它先把鼠标坐标转换到 picker 局部空间，再读取上一帧 buffer 的第一个像素： data.xyz 存 HSV，data.w 存当前拖动的控件类型：0 表示没有拖动，1 表示 hue 竖条，2 表示 SV 方块。鼠标点击时根据 sdBox 判断落在哪个控件内；鼠标按下期间根据 data.w 更新 hue 或 SV；松开后把 data.w 清零。 最关键的是返回值： 整个 Buffer A 只有 (0,0) 这个像素保存状态，其他像素都为 0。因此这个 picker 的状态成本极低，注释里也写明 only needs one pixel of storage。 piker_draw 负责把 UI 画到 Image pass 上。它读取 HSV 状态，用两个 box 画 hue 竖条和 SV 方块；smoothstep 根据 SDF 距离混合颜色；marker 用两个圆环距离叠出黑白边，保证在亮暗背景上都能看清。函数名里 piker 是源码拼写，实际就是 picker draw。 picker_getRGB 是公开接口，把 buffer 中的 HSV 状态转成 RGB。Imag…

**独特亮点**

Shadertoy 交互状态可以只存在 buffer 的一个像素里。；用 data.w 保存拖动模式，可以让鼠标离开控件后仍持续拖动对应参数。；取色器 UI 适合用 2D SDF box 和 marker ring 绘制，分辨率适配简单。；Common/Buffer/Image 分层让工具代码和业务渲染分离。；颜色进入渲染前转线性空间，输出前再 gamma，能避免取色结果变脏。

**学习动作**

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#8 GRIS Pause Menu / 键盘驱动的极简暂停菜单、#907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架、#114 2D Vector Field Flow / 矢量场/速度场可视化工具、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果

**边界与注意**

- 它是 HSV 基础取色器，没有 alpha、数值输入、调色板保存或多参数管理。
- 依赖 self-feedback buffer，离线截图或无状态渲染环境需要单独初始化。
- 只存一个颜色状态；多个 picker 需要扩展像素布局或结构编码。

### #250 UI Test 5 / 科幻 HUD 组件实验 shader

- 原站：https://www.shadertoy.com/view/Dsf3WH
- 深读：[doc](../../../01-深读源文档/逐篇分析/Dsf3WH-UI_Test_5.md)
- 学习位置：10 交互、音频与 Shader 应用 / Shader GUI、编辑器与可视化工具
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：线段、Bezier、曲线距离与描边、字形寻址、位图数据与 Shader 排版
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个科幻 HUD 组件实验 shader。它用 SDF 字体、线框、箭头、图表和圆形仪表构成 2D 覆盖层，同时用 raymarch 渲染中心的 3D ring 组件，展示如何把屏幕空间 UI 与可旋转的 3D 界面零件合成到同一画面。

**做法拆解**

### 当前代码阅读 代码分成两条线：一条是 ring0 到 ring6 这些 3D ring/segment 距离函数，通过 RayMarch 从相机看向中心，将若干灰白环状模块混合到画面中；另一条是 drawFont、numberWithCIrcleUI、blockUI、smallCircleUI、rectUI、graphUI 等 2D UI 函数，最后由 overlayUI 叠到屏幕坐标上。 mainImage 根据鼠标或 30 秒循环动画调整相机角度：未点击时自动在俯仰/绕行之间切换，点击时用鼠标控制视角。最终先画点阵背景和 raymarched 3D 组件，再用白色 SDF UI 线框覆盖，整体形成“3D 元件嵌在 HUD 里”的效果。 ### 教学拆解建议 - 教学书中和 Smiley Tutorial、Bezier neon、debug overlay 分在 2D/interface 技法下。 - 可补一页“2D SDF HUD component -> z-thickened raymarch element”的对照。 - 前端标签建议补 shader-hud、sdf-ui-components、raymarched-interface。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、SDF 基元、布尔组合与 Raymarching。难度 4，定位：参考样本。 学习说明： 一个科幻 HUD 组件实验 shader。它用 SDF 字体、线框、箭头、图表和圆形仪表构成…

**独特亮点**

HUD 可以拆成许多小型 SDF UI 函数，再由 overlay 函数统一合成。；3D UI 元件与 2D 线框叠加时，先渲染 raymarch 主体，再用屏幕空间 mask 覆盖最稳。；自动镜头和鼠标镜头共用一套相机逻辑，便于演示和交互调试。；点阵背景、仪表圆环和自定义数字字体是构建科幻界面的基础素材。

**学习动作**

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架、#960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#8 GRIS Pause Menu / 键盘驱动的极简暂停菜单

**边界与注意**

- 代码更像 UI 组件库草图，缺少数据绑定或真实交互状态。
- 大量函数手写，复用时应拆成更清晰的模块。
- 未在源码中看到明确许可声明，公开复用前需要回到原页面确认。

### #114 2D Vector Field Flow / 矢量场/速度场可视化工具

- 原站：https://www.shadertoy.com/view/4s23DG
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s23DG-2D_Vector_Field_Flow.md)
- 学习位置：10 交互、音频与 Shader 应用 / Shader GUI、编辑器与可视化工具
- 难度与角色：2 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_vector_field_visualization）
- 技术标签：Shaping、阈值、Mask 与图层混合、屏幕导数、像素覆盖率与抗锯齿
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个矢量场/速度场可视化工具。它按固定 tile 采样向量，用隐式距离绘制抗锯齿箭头，同时把逐像素向量映射成背景颜色，适合调试流体、光流、速度 buffer 或 flow map。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的 2D 调试/可视化 shader。field(pos) 当前用 cos 函数生成一个随时间变化的示例向量场，源码里还保留了从纹理读取 flow map / velocity buffer 的替代写法。 箭头绘制由 arrowTileCenterCoord() 和 arrow() 完成。每个 ARROW_TILE_SIZE 大小的格子只采样一次中心向量，把向量长度 clamp 到可见范围，再通过 signed-distance 风格的线段和箭头头部隐式形状生成抗锯齿 mask。ARROW_LINE_STYLE 画出带杆箭头，另一个分支可画 V 形箭头。mainImage() 用 1.0 - arrow(...) 把箭头压成黑色，再乘以 field(fragCoord)*0.5+0.5 形成彩色背景。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg | 0:4dfGRr | ### 教学拆解建议 - 做一个前端调试模式：把任意 buffer 的 RG 通道用本 shader 画成箭头。 - 增加不同 tile size 和颜色编码方式的对比截图。 - 与流体模拟条目交叉引用，作为“如何看懂速度场”的基础工具。 ### 学习拆解与改…

**独特亮点**

向量场可视化应分离“每 tile 的箭头采样”和“逐像素背景编码”。；箭头可以用 SDF/implicit shape 画，不必准备贴图。；对向量长度做最小值和最大值 clamp，可以避免静止区域看不见或高速区域穿格。；把 field() 替换为纹理采样，就能接入真实 flow map。

**学习动作**

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#8 GRIS Pause Menu / 键盘驱动的极简暂停菜单、#960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader

**边界与注意**

- 当前示例函数是程序生成，不是实际水流或模拟结果。
- 输入纹理在当前源码中只是备用示例，没有参与默认输出。
- 箭头密度固定为 64px tile，缩放到移动端或高 DPI 时需要参数化。

### #779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果

- 原站：https://www.shadertoy.com/view/WsG3D3
- 深读：[doc](../../../01-深读源文档/逐篇分析/WsG3D3-Futuristic_3D_circle.md)
- 学习位置：10 交互、音频与 Shader 应用 / Shader GUI、编辑器与可视化工具
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、Shaping、阈值、Mask 与图层混合、卷积、模糊、Bloom 与邻域核
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个多 pass 未来 HUD 圆环效果。它在 Buffer A 中把多层平面投影当作 3D UI 面板，绘制圆环、虚线、点阵、扇区和伪文字，再经过三层 blur 和最终阈值增强，形成发光的蓝色科技圆盘。

**做法拆解**

### 当前代码阅读 六 pass。Buffer A 负责绘制原始 HUD，Common 提供 hash 和 3x3 blur。Buffer B/C/D 连续对上一层做 blur，Image 读取最后一层并 smoothstep 增强，所以最终是多级 glow pipeline。 Buffer A 并不是 raymarch 3D 物体，而是把相机 ray 投到多个不同高度的水平 plane。raycastPlane 得到各层 plane UV 后，分别画 dottedGrid、lineGrid、dottedCircle、circle、dashedCircle、cutSector、writingsGrid 等元素。相机围绕中心旋转并带俯仰/roll，多个 plane 高度略有差异，于是 2D HUD 元素有了透视层次。最后所有元素合成 UI_COLOR * UIMerge。 ### 教学拆解建议 - 标签建议：HUD、ray-plane projection、多 pass blur、dotted circle、pseudo writing、blue glow。 - 手册中应画出 Buffer A line art -> B/C/D blur cascade -> Image threshold 的 pass 管线。 - 可与真实 3D UI 区分：本条是平面投影叠层，不是 mesh 或 SDF 立体结构。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管…

**独特亮点**

伪 3D UI 可用 ray-plane intersection 做透视，不必建真实 3D mesh。；HUD 元素要拆成 circle、dotted circle、sector、grid、writing 等小 primitive。；多级 ping-pong blur 能把普通线框变成有体积感的 glow。；随机伪文字块用 hash 控制行长度和闪动，成本低但很像数据流。

**学习动作**

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#117 Oblivion radar / 纯 2D 科幻雷达界面、#38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器、#114 2D Vector Field Flow / 矢量场/速度场可视化工具、#960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader

**边界与注意**

- 多 buffer 只是做 blur 链，效果依赖 pass 顺序和分辨率。
- HUD 形态高度硬编码，通用编辑性不强。
- glow 没有 HDR 管线，只是多次模糊和 smoothstep 的视觉近似。

### #577 Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader

- 原站：https://www.shadertoy.com/view/msjXDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/msjXDR-Curved_Surface_Reflection.md)
- 学习位置：10 交互、音频与 Shader 应用 / Shader GUI、编辑器与可视化工具
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_interactive_curve_reflection_feedback_deep）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Curved Surface Reflection 是一个交互式 2D 曲面反射模拟 shader。它用反馈 buffer 存储曲线采样、控制点和历史光照；每帧随机发射少量彩色光线，计算与曲线折线段的最近交点，用切线法线做反射，并通过时间积累形成连续光带。它的学习价值在于展示 Shadertoy 里如何把“UI 状态 + 几何数据 + 渲染历史”塞进同一个 buffer。

**做法拆解**

### 当前代码阅读 这是 common + self-feedback Buffer A + Image。Buffer A 的 iChannel0 读取自己上一帧，用若干行像素存储曲线、控制点、UI 状态和历史光照；Image pass 负责 tone mapping 和 UI 绘制。 - GLSL 行数：529 - GLSL 字节数：16705 - 主要函数名：lineIntersection, curveIntersection, GetCtrlPos, GetCurvePos, GetValue, NearestPercentSegment, distanceToSegment, FindCurveBounds, mainImage - 关键技术：self-feedback state buffer、Bezier-like curve sampling、line segment intersection、2D reflection、temporal accumulation、interactive control points ### Buffer 行作为数据结构 Buffer A 不是只存颜色。它按 y 坐标划分数据： - y < 1：存平滑后的曲线采样点，约 30 个点。 - 1 <= y < 2：存控制点、光源端点和 spread 控制点。 - 特定行/列：存当前鼠标选中的控制点 index。 - 其他区域：存光线渲染结果和上一帧历史。 这是一种很 Shadertoy 的工程技巧：没有对象/数组持久状态时，就把 buffer 像小型纹理数据库一样使用。 ### 曲线和交点 曲线本身由 6 个控制点生成…

**独特亮点**

Shadertoy buffer 可以当状态纹理使用，保存 UI 和模拟数据。；交互式教学工具可以先用 2D 线段近似曲线，稳定性高。；随机采样 + 时间积累适合光线、粒子、散射等高采样问题。；UI 控制点和渲染内容放同一个 buffer 时，要明确分区。；对学习反射，2D 工具比直接上复杂 3D 材质更直观。

**学习动作**

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#8 GRIS Pause Menu / 键盘驱动的极简暂停菜单、#38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器、#117 Oblivion radar / 纯 2D 科幻雷达界面、#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果

**边界与注意**

- 曲线是折线近似，局部法线会受采样密度影响。
- 反射只在 2D 中进行，没有折射、吸收、真实能量守恒。
- self-feedback 状态布局不易维护，扩展更多 UI 会变复杂。

### #960 Interactive thinks / 带内置滑杆的交互式体积噪声 shader

- 原站：https://www.shadertoy.com/view/Xt3SR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xt3SR4-Interactive_thinks.md)
- 学习位置：10 交互、音频与 Shader 应用 / Shader GUI、编辑器与可视化工具
- 难度与角色：4 / 参考，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_slider_state_spiral_volume_quality）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、星空、星云、行星与弯曲射线路径
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个带内置滑杆的交互式体积噪声 shader。Buffer A 存储并绘制四个 slider；Image pass 用 slider 参数驱动 spiral noise 距离/密度函数，并通过体积 raymarch 累积彩色发光云膜，形成可调的星云、有机结构和能量场效果。

**做法拆解**

### 当前代码阅读 Buffer A 负责 slider 管理。SLIDER_init 从上一帧第一个像素读取四个滑杆值，如果鼠标在滑杆区域就更新对应通道；SLIDER_drawAll 绘制右上角四个控制条，并把当前 slider 值继续写入 buffer。Image pass 读取 Buffer A 的第一个像素作为 sliderVal。 Image pass 主体基于 Duke 的 Type 2 Supernova 思路和 otaviogood 的 spiral noise。SpiralNoiseC 通过不断添加 sin/cos 并旋转坐标生成 ridged spiral noise；map 把 slider 值注入噪声强度、频率和尺度；renderSuperstructure 沿 ray 做最多 200 步体积累积，根据距离、局部光、噪声颜色和 alpha 累积出发光膜状结构。鼠标控制相机旋转，slider 控制不同视觉形态。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：参考样本。 学习说明： 一个带内置滑杆的交互式体积噪声 shader。Buffer A 存储并绘制四个 slider；Image pass 用 slider 参数驱动 spiral noise 距离/密度函数，并通过体积 raymarch 累积彩色发光云膜，形成可调的星云、有机结构和能量场效果。 学习要点： - 简单 …

**独特亮点**

简单 UI 状态可以存在 buffer 第一个像素里，Image pass 直接读取。；Spiral noise 适合做连续、卷曲、带丝状边缘的 nebula/organic 体积结构。；体积 raymarch 的颜色可由局部 noise 和光距混合，不必依赖表面法线。；交互 slider 对构建 shader 数据库很有价值，因为它揭示参数到视觉类别的映射。

**学习动作**

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#971 Space Race / 大型单 pass 太空赛车 raymarch shader、#8 GRIS Pause Menu / 键盘驱动的极简暂停菜单、#38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器、#907 Super Shader GUI 98 / 在 Shadertoy 内实现的 Win98 风格 GUI 框架

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不能直接进入可训练/商用语料。
- 本地截图只是一组默认 slider 参数，不能覆盖描述里“lots of possible effects”。
- 视觉很依赖调参，后续应为几个 slider preset 单独截图/分类。

### #117 Oblivion radar / 纯 2D 科幻雷达界面

- 原站：https://www.shadertoy.com/view/4s2SRt
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s2SRt-Oblivion_radar.md)
- 学习位置：10 交互、音频与 Shader 应用 / Shader GUI、编辑器与可视化工具
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_sdf_hud_radar_quality）
- 技术标签：CRT、Glitch、像素化与显示设备模拟、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯 2D 科幻雷达界面。它用圆环、分段弧、扫描线、箭头、十字刻度、目标点和闪烁报警圈叠加出 HUD 雷达，并通过时间角度控制扫描扇区与目标移动。

**做法拆解**

### 当前代码阅读 单 Image pass，完全由 2D 距离函数叠加。circle/circle2/circle3 画同心圆、带开口的圆弧和分段外圈；triangles 画外侧四个箭头；_cross 和 dots 画中心十字/刻度点。 movingLine 根据时间角度计算扫描线，并用角度差做渐隐扇形尾迹。bip1 是小目标点，bip2 是红色目标的闪烁圆环和扩散波。主函数把这些组件按固定半径叠加，目标位置用 MOV 宏的正弦轨道生成。 ### 教学拆解建议 - 教学书中作为 2D shape/HUD 入门样本，和 iResolution/iMouse 调试面板、Meta CRT、雷达/扫描类 UI 对照。 - 可补“像素坐标版 -> 归一化坐标版”的改写建议，便于前端网页复用。 - 前端标签建议增加 HUD、2D SDF UI、radar sweep、mask composition。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿。难度 2，定位：核心样本。 学习说明： 一个纯 2D 科幻雷达界面。它用圆环、分段弧、扫描线、箭头、十字刻度、目标点和闪烁报警圈叠加出 HUD 雷达，并通过时间角度控制扫描扇区与目标移动。 学习要点： - 2D HUD 的复杂度通常来自许多简单 mask 的叠加：圆环、弧线、刻度、箭头、扫描扇区和目标点各自独立成函数。 - 圆和分段弧可以由半径距离、角度区间、mod 分段共同控制，不需要图片素材。 - 扫描扇形只需要当前扫描角和像素角度差，再用…

**独特亮点**

HUD 类 shader 可以用距离到圆、线段、角度区间来模块化构建。；扫描扇形只需要当前角度和像素角度差，不必做纹理动画。；目标报警效果可由点亮、环形扩张和周期闪烁三层组成。

**学习动作**

- 在源码中定位“Shader GUI、编辑器与可视化工具”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#779 Futuristic 3D circle / 多 pass 未来 HUD 圆环效果、#577 Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader、#8 GRIS Pause Menu / 键盘驱动的极简暂停菜单、#38 Basic Color Picker / Shadertoy 内可复用 HSV 取色器

**边界与注意**

- UI 坐标使用像素半径，分辨率/画幅变化时需要适配。
- 没有真实数据输入，目标点是正弦轨道动画。
- 视觉简单但模块清晰，适合作为 2D shader UI/HUD 样本。
