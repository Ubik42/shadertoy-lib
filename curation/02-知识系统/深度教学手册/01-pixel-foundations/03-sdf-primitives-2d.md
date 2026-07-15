# 1.3 二维 SDF 基元、布尔组合与轮廓

[返回教学手册目录](../说明.md)

所属阶段：01 片元语言与二维构造

用圆、盒、多边形和距离布尔构造可组合二维形状。

## 学习定位

### 要掌握的概念

- 二维 SDF 基元、布尔组合与轮廓
- 用圆、盒、多边形和距离布尔构造可组合二维形状。

### 练习目标

- 在源码中定位“二维 SDF 基元、布尔组合与轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

### 2D 形状到工具的分层读法

本章的重点是“稳定地画出可控图形”，从基础 mask 逐步走到动画、图案和调试工具：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 基础 SDF/mask | #78 2d signed distance functions、#227 Smiley Tutorial | 圆、盒、线段、smoothstep、填充/描边和局部坐标。 |
| 曲线与线段 | #511 Bezier - Signed Distance、#730 Glorious Line Algorithm | 最近点、线宽、端点、虚线、导数抗锯齿和像素单位线条。 |
| 过滤与带限 | #560 Filtered grid、#415 Bandlimited Synthesis 1 | 不同分辨率下线宽和网格如何不闪烁，何时需要解析积分或导数。 |
| 时间/缓动函数 | #790 Smoothsteps、#967 Smoothstep Integral | smoothstep 不只是 mask，也可以理解为速度曲线和位移积分；适合动画节奏、UI 过渡和 motion blur。 |
| 程序图案/VFX | #979 Glowing Offset Triangles、#344 Isoline triangle | 用三角网格、局部 cell、距离边界和 glow 把基础形状变成可动裂缝或能量图案。 |

### 63 个条目的人工子路线

这章是零基础进入 shader 的工具箱。不要把所有 2D 图案都当“花纹”，要按它们训练的绘制能力拆开：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| shape mask 与 smoothstep 语法 | #78 2d signed distance functions、#227 Smiley Tutorial | #930 2D SDF Toy、#424 Heart - 2D、#385 Shiny Circle | 重点是局部坐标、距离值、填充/描边/软边，而不是图案复杂度。 |
| 曲线、线段、描边与路径距离 | #511 Bezier - Signed Distance、#730 Glorious Line Algorithm | #216 NEON LOVE、#486 cube wave 3、#552 Waves | 主要问题是最近点、线宽、端点、虚线、路径参数和像素单位线条。 |
| 解析过滤、带限和导数抗锯齿 | #560 Filtered grid、#934 filtered checker | #415 Bandlimited Synthesis 1、#344 Isoline triangle、#429 Smooth Noise Contours、#122 isovalues 3 | 画面看似简单，但主题是 footprint、`fwidth`、解析积分和高频稳定性。 |
| tile、cell id 与规则图案系统 | #173 Hexagons - distance、#657 Straight Flagstone Tiles | #694 Favela、#522 Isometric City 2.5D、#558 Cyberspace data warehouse、#204 Hexagonal Maze Flow | 如果 cell id、局部坐标和边界距离是核心，就按图案系统读，而不是按最终题材读。 |
| 极坐标、log-polar、齿轮与螺旋 | #625 Planetary gears、#442 Ring Twister | #325 Weird Truchet、#487 Jeweled Vortex、#854 Hexagon X5、#400 Segmented spiral whirlpool、#841 Deform - square tunnel | 复杂度来自坐标空间变换，把直线重复变成环、螺旋、隧道或齿形。 |
| 时间函数、Fourier 与运动参数化 | #790 Smoothsteps、#967 Smoothstep Integral | #844 Fourier - interpolation、#153 square wave、#323 Cellular | 学的是函数如何控制速度、路径、周期和相位，不只是画一条曲线。 |
| glow、halo、粒子和轻量 VFX 图形 | #979 Glowing Offset Triangles、#141 Discoteq 2 | #943 smoke rings、#111 Bubbles、#736 Snow、#959 Light Circles | 形状函数负责可读轮廓，亮度衰减、叠层和噪声负责能量感。 |
| 2.5D、UI 和假深度平面组织 | #522 Isometric City 2.5D、#694 Favela | #738 Time Coordinates、#329 Supah frosted glass、#410 Bokeh Paralax、#133 Raymarched Hexagonal Truchet | 仍是 2D 形状，但用排序、层级、透明或浅挤出制造空间错觉。 |

边界判断：如果重点是 hit test、持久状态或控件交互，应转到 Shader 应用/GUI；如果 2D 图案被挤出成真实 raymarch 几何，应转到 SDF 或空间重复；如果重点是插画构图、色板和叙事，应转到风格化插画；如果图案靠反馈状态演化，应转到模拟/多 Pass。

#967 适合和 #790 连读：#790 看函数本身，#967 看平滑速度积分后如何变成位移。#979 则是 2D 形状函数进入 VFX 的好例子，它的“机械裂缝”来自三角 cell、内心 wedge 和局部开合，而不是真正 3D 装甲。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #54 2d signed distance functions / 2D SDF 教程型 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_2d_sdf_soft_shadow_playground_quality） | 一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。 | [doc](../../../01-深读源文档/逐篇分析/4dfXDn-2d_signed_distance_functions.md) |
| #957 2D SDF Toy / 2D SDF 调试与教学 shader | 已深读，可直接学习（reviewed_visual_and_code_2d_sdf_debug_distance_trace_deep） | 一个 2D SDF 调试与教学 shader。它提供 circle、box、line、segment、hard union、smooth union 等基础距离函数，并用多种显示模式展示距离渐变、零等值线、等距线、solid mask 和… | [doc](../../../01-深读源文档/逐篇分析/XsyGRW-2D_SDF_Toy.md) |
| #994 Lindenmayer Systems / 2D L-system 分形树 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | Lindenmayer Systems 是一个 2D L-system 分形树 shader。它用路径编码遍历分支规则，用旋转/平移矩阵把采样点映射到每一级枝条局部空间，再以 capped cylinder 距离场画出树干和枝条。适合学习… | [doc](../../../01-深读源文档/逐篇分析/XtyGzh-Lindenmayer_Systems.md) |
| #229 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。 | [doc](../../../01-深读源文档/逐篇分析/cljGR3-Power_Chainsaw_Man_.md) |
| #440 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | 已深读，已有二次复查记录（reviewed_visual_and_code_path_local_ink_brush_paper_quality） | 一个把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验。直线和圆弧都被映射到统一的笔画坐标，沿笔画方向用噪声纤维、鼠标可调的衰减曲线、纸面渗墨和随机污点混合颜色，生成带纸张质感的红黑水墨痕迹。 | [doc](../../../01-深读源文档/逐篇分析/ltj3Wc-Brush_Experiment_3.md) |
| #788 Cyber Fuji 2020 / 2D SDF 复古富士山海报 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_2d_sdf_synthwave_poster_quality） | 一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。 | [doc](../../../01-深读源文档/逐篇分析/Wt33Wf-Cyber_Fuji_2020.md) |
| #170 Umbrellar / 2D SDF 雨伞插画 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 2D SDF 雨伞插画。它用椭圆相交做伞盖、椭圆差集做动态波纹条、线段和圆环做伞柄，最后用 fwidth 保持干净抗锯齿。 | [doc](../../../01-深读源文档/逐篇分析/4t2SRh-Umbrellar.md) |
| #206 Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一幅程序化科幻沙漠插画。shader 用 2D SDF 圆和三角形画行星、飞船与车辆，用 fbm 和纹理层叠生成风蚀岩柱、沙丘、尾迹和大气光，并用时间变量把它做成带音乐语境的横向科幻场景。 | [doc](../../../01-深读源文档/逐篇分析/7dGfWW-Giant_Ventifacts_Of_Calientis_V.md) |

### 横向比较顺序

- 2D SDF、曲线与覆盖率：9 个。先读 #170 Umbrellar / 2D SDF 雨伞插画、#788 Cyber Fuji 2020 / 2D SDF 复古富士山海报、#521 Starry planes / CC0 的星形平面隧道，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 显式图层、文字与 NPR 合成：1 个。先读 #440 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验，比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。

本章学习目标：用圆、盒、多边形和距离布尔构造可组合二维形状。

## 本章技术分布

- Shader 数量：10
- 难度范围：2-4
- 角色结构：核心 5，教程 5
- 预览能力：完整可预览 10
- 整理质量：初次深读 10，二次复查 9，二次审计候选 6

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 显式图层、插画构图与 NPR 合成 | 5 |
| Shaping、阈值、Mask 与图层混合 | 4 |
| 线段、Bezier、曲线距离与描边 | 3 |
| 扭曲、弯曲、位移与非严格距离场 | 2 |
| 平铺、极坐标、对称与重复图案 | 2 |
| CSG、Smooth Blend 与距离布尔 | 2 |
| 程序地形、LOD 与大尺度景观 | 1 |
| 曝光、Tone Mapping、Gamma 与调色 | 1 |
| 球、平面、盒与解析最近命中 | 1 |
| 闪电、极光、霓虹与发光能量线 | 1 |
| 星空、星云、行星与弯曲射线路径 | 1 |
| fBM、Ridged 与多频分形信号 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D SDF、曲线与覆盖率（9）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 显式图层、插画构图与 NPR 合成、Shaping、阈值、Mask 与图层混合、线段、Bezier、曲线距离与描边。 本章目标仍然是：用圆、盒、多边形和距离布尔构造可组合二维形状。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #170 Umbrellar / 2D SDF 雨伞插画 | 2 | 教程 | 复杂扁平插画可以拆成 SDF 图层，再按 alpha 从后往前混合。；对坐标做轻微正弦扰动，可以让规则条纹变得柔和、手绘。；fwidth 描边函数能让 2D SDF 在不同分辨率… |
| #788 Cyber Fuji 2020 / 2D SDF 复古富士山海报 | 2 | 核心 | 复古网格可以用屏幕坐标反比变换模拟透视，不必建 3D 地面。；海报式场景适合用多个简单 SDF 图形分层组合。；大色块 + glow 线条比复杂噪声更适合 synthwave 主… |
| #521 Starry planes / CC0 的星形平面隧道 | 2 | 教程 | 对规则切片隧道，plane marching 比通用 SDF raymarch 更直接。；路径的一阶/二阶导数可用于相机朝向和局部图案旋转，减少隧道僵硬感。；2D SDF 图案加… |
| #54 2d signed distance functions / 2D SDF 教程型 shader | 2 | 教程 | 2D soft shadow 可以用距离场沿光线 cone marching，不需要贴图阴影。；同一个 sceneDist 可同时服务填充、边框、AO 和阴影。；形状库和组合函数… |
| #957 2D SDF Toy / 2D SDF 调试与教学 shader | 2 | 教程 | 距离场教学应该先画出数值，而不是只画最终形体。；mod(d, interval) 可以快速绘制等距线。；鼠标 trace 是解释 sphere tracing 最直观的方式。；用… |
| #994 Lindenmayer Systems / 2D L-system 分形树 shader | 3 | 教程 | 用整数路径编号替代递归，可以在 GLSL 固定循环里遍历 L-system 分支。；把分支变换写成矩阵组合，规则更接近形式文法。；capped cylinder 是画树枝、藤蔓、… |

## 案例详解

### #54 2d signed distance functions / 2D SDF 教程型 shader

- 原站：https://www.shadertoy.com/view/4dfXDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dfXDn-2d_signed_distance_functions.md)
- 学习位置：01 片元语言与二维构造 / 二维 SDF 基元、布尔组合与轮廓
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_sdf_soft_shadow_playground_quality）
- 技术标签：Shaping、阈值、Mask 与图层混合、CSG、Smooth Blend 与距离布尔
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. 所有形状都在像素坐标中返回“内部为负、边界为零、外部为正”的距离，圆、盒、线段和三角形共享同一接口。 2. sceneDist 把上排基础形状和下排并集、交集、差集、平滑融合等演示组合成一张总距离场。 3. 主函数只查询一次当前像素距离，用它生成最终橙色填充和 1.5 像素内描边。 4. AO 另外在上下左右各偏移 10 像素查询场距离，用五点平均估计形状附近的缓慢暗化。 5. 每盏光先按到光源的距离做平方衰减，再从当前像素向光源步进总距离场，估计遮挡和半影。 6. 鼠标控制绿光，另外两盏光沿 x 方向随时间移动；三盏光贡献先加到背景，形状填充随后覆盖到最上层。 7. 光源自身的圆形遮罩会直接发亮，即使它靠近遮挡物；最终所有颜色统一钳制到 0 到 1。 ### 关键算法 **1. 距离场基元和布尔组合。** [1] 复用二维 SDF 组合与覆盖率。圆为 length(p)-r，圆角盒把 abs(p)-size 的外部分量取长度，线段把投影参数钳制在线段长度内。源码 substract(d1,d2)=max(-d1,d2) 的参数语义是“从第二个形状减去第一个”，与常见 A-B=max(dA,-dB) 顺序相反，阅读调用时必须以公式确认。 **2. 二维 cone marching 软阴影。** [2] 最多推进 64 次。sceneDist 作为安全尺度，但代码至少前进 1 像素，避免边界附近停滞；sd/dt 近似遮挡物从当前射线张开的角度，循环取最小值就是最窄的可见光锥。sd < -radius 表示采样点深入遮挡物超过光源半径，直接返回全黑；dt > dl 表示已…

**独特亮点**

2D soft shadow 可以用距离场沿光线 cone marching，不需要贴图阴影。；同一个 sceneDist 可同时服务填充、边框、AO 和阴影。；形状库和组合函数非常适合作为知识库基础条目。

**学习动作**

- 在源码中定位“二维 SDF 基元、布尔组合与轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#957 2D SDF Toy / 2D SDF 调试与教学 shader、#521 Starry planes / CC0 的星形平面隧道、#229 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader、#994 Lindenmayer Systems / 2D L-system 分形树 shader

**边界与注意**

- 这是 playground，视觉目标不是单一完整作品。
- 像素坐标写死较多，响应式构图需要改造。
- 软阴影步数固定，复杂场景会有性能和精度取舍。

### #957 2D SDF Toy / 2D SDF 调试与教学 shader

- 原站：https://www.shadertoy.com/view/XsyGRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsyGRW-2D_SDF_Toy.md)
- 学习位置：01 片元语言与二维构造 / 二维 SDF 基元、布尔组合与轮廓
- 难度与角色：2 / 教程，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_2d_sdf_debug_distance_trace_deep）
- 技术标签：CSG、Smooth Blend 与距离布尔、Shader GUI、编辑器与可视化工具、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D SDF 调试与教学 shader。它提供 circle、box、line、segment、hard union、smooth union 等基础距离函数，并用多种显示模式展示距离渐变、零等值线、等距线、solid mask 和正负极性；鼠标交互可显示 2D raymarch 的安全步进圆和射线路径，是理解 SDF 与 sphere tracing 的简洁可视化工具。 在学习地图里，它是“距离场概念可视化”的基础案例。它不追求美术复杂度，而是把调试图本身做成学习材料。

**做法拆解**

### 当前代码阅读 开头两个宏控制实验内容： SCENE 选择采样函数，DISPLAY 选择显示方式。当前 SCENE==3： 也就是两个运动圆的 hard union。SCENE==4 则使用 shape_circles_smin 做 smooth union。 基础 SDF 很标准： smin 是平滑并集： 显示层分四类。draw_distance 用距离值做蓝黄渐变，再叠加等距线： d2 是零等值线，d0/d1 是粗细不同的 distance contour。draw_solid 只显示形体内外；draw_polarity 用不同小图案表示正负区域；draw_line 负责抗锯齿边线。 draw_trace 是教学重点。它从鼠标位置 ro 出发，方向指向原点： 每一步读取当前位置到最近表面的距离 t，画出这个安全半径圆，然后沿 ray 前进 t。这就是 sphere tracing 在 2D 中的直观版本。鼠标按下时，主函数把这条 trace 叠加到当前显示模式上。 ### 教学拆解 建议按六步读： 1. 先读 shape_circle，理解 length(p)-r 的正负意义。 2. 再读 min(circleA,circleB)，理解 hard union。 3. 再读 smin，理解 smooth union 如何改变连接处。 4. 再读 draw_distance，理解等距线和零等值线如何画。 5. 再读 draw_solid/draw_polarity，区分实体 mask 和 signed distance。 6. 最后按住鼠标读 draw_trace，理解 raymarch 每步为什么可以走当前…

**独特亮点**

距离场教学应该先画出数值，而不是只画最终形体。；mod(d, interval) 可以快速绘制等距线。；鼠标 trace 是解释 sphere tracing 最直观的方式。；用宏切换 scene/display 很适合小型 shader 实验台。；2D SDF 的工具函数可以直接迁移到 UI、图标、mask 和调试 overlay。

**学习动作**

- 在源码中定位“二维 SDF 基元、布尔组合与轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#54 2d signed distance functions / 2D SDF 教程型 shader、#521 Starry planes / CC0 的星形平面隧道、#229 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader、#994 Lindenmayer Systems / 2D L-system 分形树 shader

**边界与注意**

- 它是调试工具，不是完整美术场景。
- 宏切换需要改源码，前端没有运行时菜单。
- draw_trace 是 2D 演示，不包含 3D 法线、阴影或相机问题。

### #994 Lindenmayer Systems / 2D L-system 分形树 shader

- 原站：https://www.shadertoy.com/view/XtyGzh
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtyGzh-Lindenmayer_Systems.md)
- 学习位置：01 片元语言与二维构造 / 二维 SDF 基元、布尔组合与轮廓
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：IFS、KIFS 与固定轮数仿射折叠
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Lindenmayer Systems 是一个 2D L-system 分形树 shader。它用路径编码遍历分支规则，用旋转/平移矩阵把采样点映射到每一级枝条局部空间，再以 capped cylinder 距离场画出树干和枝条。适合学习 L-system、IFS 路径展开、2D SDF 图形和风吹枝条动画。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。源码用 2D 齐次矩阵 Rot 和 Disp 表示旋转与平移，用 sdCappedCylinder 绘制枝条段。left、center、right 分别实现三套 bracketed OL-system 风格的树形规则。 每棵树不是递归函数，而是把路径编号 c 解释成 n 叉树路径。内层循环逐级计算当前分支要走哪个 rule，并把采样点反向变换到对应局部坐标，再对一段 capped cylinder 求距离。iTime 进入部分旋转矩阵，给分支添加 breeze 摆动。为了节省计算，每一级用线段附近的粗 bounding noodle 做 early bail out。 mainImage 把 UV 放大后分别采样三棵树的距离场，取最小距离，再用 clamp(d, 0, .04) 把距离转成白色枝条覆盖率。没有真实厚度光照，视觉边缘主要来自距离场抗锯齿。 ### 教学拆解建议 - 补“递归 L-system -> 固定循环路径编号”的转换示意。 - 和自然树/体积植被案例分开分类，避免误认为完整植物渲染。 - 后续可做交互版，让前端调整角度、层级和 wind 参数。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：教程样本。 学习说明： Lindenmayer Systems 是一个 2D L-system 分形树 shader。它用路径编码遍历分支规则，用旋转/平移矩阵把采样点映射到…

**独特亮点**

用整数路径编号替代递归，可以在 GLSL 固定循环里遍历 L-system 分支。；把分支变换写成矩阵组合，规则更接近形式文法。；capped cylinder 是画树枝、藤蔓、线稿结构的基础 2D SDF。；对分支段做 early bail out，能让高层级树形在片元里保持可运行。；iTime 只改局部分支旋转，就能产生轻微风动而不破坏整体结构。

**学习动作**

- 在源码中定位“二维 SDF 基元、布尔组合与轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#440 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验、#521 Starry planes / CC0 的星形平面隧道、#788 Cyber Fuji 2020 / 2D SDF 复古富士山海报、#170 Umbrellar / 2D SDF 雨伞插画

**边界与注意**

- 这是黑底白线的算法展示，不包含树叶材质、树干纹理、光照或场景融合。
- Bounding volume 注释也说明优化并不精确，复杂规则扩展后可能有性能问题。
- 只展示三套固定规则，没有交互式改写公理或产生式。

### #229 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader

- 原站：https://www.shadertoy.com/view/cljGR3
- 深读：[doc](../../../01-深读源文档/逐篇分析/cljGR3-Power_Chainsaw_Man_.md)
- 学习位置：01 片元语言与二维构造 / 二维 SDF 基元、布尔组合与轮廓
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：线段、Bezier、曲线距离与描边、Shaping、阈值、Mask 与图层混合、显式图层、插画构图与 NPR 合成、fBM、Ridged 与多频分形信号
- Pass/Input：pass common 1，image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。

**做法拆解**

### 当前代码阅读 Common pass 提供了一套 2D SDF 插画工具箱，包括圆、盒、线段、二次 Bezier、描边、遮罩和 alpha 合成。Image pass 再按“身体、后发、头部、嘴、牙齿、前发、血液/液滴、背景”的顺序分层绘制，每层先生成局部距离场，再用填充色、描边色和 mask 合成。 角色五官和头发不是模型数据。嘴部由 Bezier 曲线和三角形牙齿距离场组合，头发由大量圆形、胶囊和遮罩切出卷曲形状，血滴则由细线段与圆端点生成。背景使用 fbm 噪声扰动，让绿色底色和角色轮廓有一点手绘式不稳定。 ### 教学拆解建议 - 可补一页“Common 工具箱 -> 角色图层”的流程图。 - 前端源码重点跳转 sd_bezier_rep()、make_mouth()、make_hair_front()、LayerStrokedMask。 - 标注 fan art 与 CC BY-NC-SA，知识学习和公开复用要分开处理。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制。难度 4，定位：核心样本。 学习说明： 一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。 学习要点： - 用 Common pass 封装 2D SDF 图形 primitives，可以把 shader 当作矢量插画系统使用。 - 复杂角…

**独特亮点**

用 Common pass 封装 2D SDF 图形 primitives，可以把 shader 当作矢量插画系统使用。；复杂角色不一定需要纹理或模型，可由局部坐标、圆/胶囊/Bezier/mask 分层拼出。；黑色描边可通过同一距离场的 fill 区和 stroke 区分别着色实现。；fbm 用在背景和坐标微扰上，能让硬边插画少一点机械感。

**学习动作**

- 在源码中定位“二维 SDF 基元、布尔组合与轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#170 Umbrellar / 2D SDF 雨伞插画、#440 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验、#521 Starry planes / CC0 的星形平面隧道、#206 Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画

**边界与注意**

- 这是对既有动漫角色的 fan art，本地理解可以，公开复用需注意角色 IP。
- 源码标注 CC BY-NC-SA 3.0，不能当作可商用训练素材处理。
- 技法偏 2D 插画构图，不是通用角色动画或骨骼系统。

### #440 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验

- 原站：https://www.shadertoy.com/view/ltj3Wc
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltj3Wc-Brush_Experiment_3.md)
- 学习位置：01 片元语言与二维构造 / 二维 SDF 基元、布尔组合与轮廓
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_path_local_ink_brush_paper_quality）
- 技术标签：显式图层、插画构图与 NPR 合成、Hash、伪随机与采样序列、扭曲、弯曲、位移与非严格距离场、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验。直线和圆弧都被映射到统一的笔画坐标，沿笔画方向用噪声纤维、鼠标可调的衰减曲线、纸面渗墨和随机污点混合颜色，生成带纸张质感的红黑水墨痕迹。

**做法拆解**

### 当前代码阅读 单 Image pass。代码先定义大量 2D SDF、噪声和随机工具，然后把“几何路径”和“笔刷上色”拆开：colorBrushStroke 接收已经变换到笔刷局部坐标的 uvLine、纸面坐标、线宽/线长、几何距离场和颜色，在局部坐标里按笔画方向计算衰减。 直线笔画由 colorBrushStrokeLine 完成：它把任意两点线段旋到轴对齐矩形，给横向位置加入低频波动和噪声，再把距离场交给同一个笔刷函数。圆形笔画由 colorBrushStrokeDonut 完成：它把圆周角度和半径差映射成一条展开的直线坐标，再用 humanizeBrushStrokeDonut 扰动半径和局部坐标，做出像手腕转动时产生的粗细变化。最后叠加 fractal blotch、签名方框、纸纹随机噪声和暗角。 ### 教学拆解建议 - 可拆成“路径展开 -> 笔刷材质 -> 纸面噪声 -> 印章/暗角”四层教学图。 - 适合和 watercolor、ballpoint sketch、notebook drawings 对照，整理非真实渲染/手绘化专题。 - 前端标签建议增加 brush-stroke、ink-paper、path-local coordinates。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验。直线和圆弧都被映射到统一的笔画坐标，沿笔画方向用噪…

**独特亮点**

把线段/圆弧统一展开成 uvLine，笔刷质感就可以复用在不同几何路径上。；用多尺度噪声调制笔画 alpha，比单纯 SDF 边缘更像刷毛和墨水。；笔画衰减曲线由鼠标 X 控制，是一个很适合做交互式笔刷调参的结构。；纸面污点、签章和暗角都在同一 pass 中完成，适合轻量级生成式水墨背景。

**学习动作**

- 在源码中定位“二维 SDF 基元、布尔组合与轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#521 Starry planes / CC0 的星形平面隧道、#788 Cyber Fuji 2020 / 2D SDF 复古富士山海报、#206 Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画、#170 Umbrellar / 2D SDF 雨伞插画

**边界与注意**

- 代码目标是解释思路，作者也说明没有优化，作为实时绘画笔刷还需要整理状态管理和性能。
- 圆弧笔画的 sweepAmt 注释里还没有真正实现，当前更像固定半圆/圆弧示例。
- 没有实际笔迹累积 buffer，不能像画布那样保存用户连续绘制的路径。

### #788 Cyber Fuji 2020 / 2D SDF 复古富士山海报

- 原站：https://www.shadertoy.com/view/Wt33Wf
- 深读：[doc](../../../01-深读源文档/逐篇分析/Wt33Wf-Cyber_Fuji_2020.md)
- 学习位置：01 片元语言与二维构造 / 二维 SDF 基元、布尔组合与轮廓
- 难度与角色：2 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_2d_sdf_synthwave_poster_quality）
- 技术标签：闪电、极光、霓虹与发光能量线、显式图层、插画构图与 NPR 合成
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。

**做法拆解**

### 当前代码阅读 单 Image pass。下半屏先把 uv.y 反比变换成透视网格坐标，grid 函数画出向地平线收敛的粉色网格和雾。上半屏分别用 sun 画横向切条太阳，用 sdTrapezoid/sdLine/sdBox/opSmoothUnion 组合富士山轮廓、雪顶和云线。 变量 battery 在代码里固定为 1.0，但注释显示原本可用鼠标控制构图强度。整体调色靠大面积黑蓝底、粉紫网格和白色雪顶形成复古电子感。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿。难度 2，定位：核心样本。 学习说明： 一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。 学习要点： - 这是 2D SDF 图形海报，不是 3D 富士山场景；强风格来自清晰符号层和固定配色。 - 复古透视网格可以用屏幕 y 的反比变换模拟地平线，不需要真正建模地面或相机。 - 条纹太阳、富士山、雪顶、云线和地面网格都是独立图形层；先列语义层，再选最简单的 SDF 实现。 - Synthwave 风格更依赖大色块、霓虹线、glow 和黑蓝/粉紫/白色对比，而不是复杂噪声细节。 - battery 这类全局强度参数可以同时影响网格、太阳和整体饱和度，适合做风格化海报的统一控制。 练习方向： - 第一阶段画下半屏透视网格。只用屏幕 y 反比变换和 fract 生成地平线收敛线条，单独调线宽、流动速度、消…

**独特亮点**

复古网格可以用屏幕坐标反比变换模拟透视，不必建 3D 地面。；海报式场景适合用多个简单 SDF 图形分层组合。；大色块 + glow 线条比复杂噪声更适合 synthwave 主题。

**学习动作**

- 在源码中定位“二维 SDF 基元、布尔组合与轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#206 Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画、#440 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验、#170 Umbrellar / 2D SDF 雨伞插画、#229 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader

**边界与注意**

- 主要是图形设计，不包含真实山体或体积光照。
- 构图固定，作为素材更适合“风格/海报/图标化场景”分类。
- 若用于生成任务，需要把“富士山、落日、霓虹网格、复古色彩”拆成可控语义。

### #170 Umbrellar / 2D SDF 雨伞插画

- 原站：https://www.shadertoy.com/view/4t2SRh
- 深读：[doc](../../../01-深读源文档/逐篇分析/4t2SRh-Umbrellar.md)
- 学习位置：01 片元语言与二维构造 / 二维 SDF 基元、布尔组合与轮廓
- 难度与角色：2 / 教程，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：显式图层、插画构图与 NPR 合成、线段、Bezier、曲线距离与描边、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D SDF 雨伞插画。它用椭圆相交做伞盖、椭圆差集做动态波纹条、线段和圆环做伞柄，最后用 fwidth 保持干净抗锯齿。

**做法拆解**

### 当前代码阅读 单 Image pass，完全是 2D SDF 插画。基础函数包括圆、椭圆、线段距离，以及 union/difference/intersection 三种布尔操作。render(d,color,stroke) 用 fwidth(d) 做抗锯齿，并可绘制深色描边。 伞面由两个椭圆相交得到：一个控制上部弧形，一个控制下边界，结果形成半圆伞盖。layer1 使用青绿色，并带描边。 条纹层在循环中绘制 10 条黄色带。代码先构造 sinuv，让 y 坐标随 x 的高频正弦轻微波动。每条带用两个椭圆做 difference 得到环形条，再与伞面 b 相交。t=mod(iTime+0.3*i,3.0)*0.2 让条纹随时间移动，形成伞面波纹动画。 伞柄由圆环差集、竖直线段和小圆端点 union 组成。最后背景用位置和 vignette 生成暖色渐变，按 layer alpha 依次混合手柄、伞面和条纹，并做 gamma 校正。 ### 教学拆解建议 - 标签建议：2D SDF illustration、umbrella、ellipse boolean、fwidth stroke、animated stripes、layer compositing。 - 手册中建议列出伞面、条纹、伞柄三套 SDF 构造。 - 可和文字/logo SDF 对比：本条强调插画图层，TextCandy 强调时间轴和材质。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。 学习说明： 一个 …

**独特亮点**

复杂扁平插画可以拆成 SDF 图层，再按 alpha 从后往前混合。；对坐标做轻微正弦扰动，可以让规则条纹变得柔和、手绘。；fwidth 描边函数能让 2D SDF 在不同分辨率下保持边缘稳定。

**学习动作**

- 在源码中定位“二维 SDF 基元、布尔组合与轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#229 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader、#440 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验、#788 Cyber Fuji 2020 / 2D SDF 复古富士山海报、#206 Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画

**边界与注意**

- 只是正交 2D 插画，没有真实伞面厚度、阴影或材质。
- 条纹动画是装饰性位移，不模拟布料或雨水。

### #206 Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画

- 原站：https://www.shadertoy.com/view/7dGfWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/7dGfWW-Giant_Ventifacts_Of_Calientis_V.md)
- 学习位置：01 片元语言与二维构造 / 二维 SDF 基元、布尔组合与轮廓
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：程序地形、LOD 与大尺度景观、显式图层、插画构图与 NPR 合成、星空、星云、行星与弯曲射线路径
- Pass/Input：pass image 1；input texture 3，musicstream 1；预览 完整可预览

**为什么读它**

一幅程序化科幻沙漠插画。shader 用 2D SDF 圆和三角形画行星、飞船与车辆，用 fbm 和纹理层叠生成风蚀岩柱、沙丘、尾迹和大气光，并用时间变量把它做成带音乐语境的横向科幻场景。

**做法拆解**

### 当前代码阅读 作者在注释里写了完整的“Episode 457”科幻段落，还注明音乐 A Defender Rises by Skaven252，Creative Commons 3.0。代码主要是单 image pass 2D composition：sdCircle 画行星和月亮，sdTriangle 画飞船、车辆和轨迹，metaDiamond 画星点/闪光，drawAtmoGradient 做大气背景。 地形部分由 fbm 和 GetMesaMaxHeight 控制。MesaLine 生成风蚀岩柱高度，SandLine 生成沙丘轮廓，再采样多张纹理叠出岩层、沙面和垂直风化。TimeVar 推动屏幕波动、太阳遮罩、飞船位置、车辆尾迹和周期性滤镜。音乐流输入存在，但截图里主要验证的是视觉端。 ### 教学拆解建议 - 可补“天空 -> 地貌 -> 载具 -> 后处理”的图层顺序示意。 - 媒体缺失主要影响音乐语境，默认视觉可从源码结构学习。 - 前端源码重点跳转 GetMesaMaxHeight()、mesa/sand 段、ship triangle 段、lens flare 段。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：地形、山谷、沙漠与自然场景、音频、鼠标、键盘与交互控制。难度 4，定位：核心样本。 学习说明： 一幅程序化科幻沙漠插画。shader 用 2D SDF 圆和三角形画行星、飞船与车辆，用 fbm 和纹理层叠生成风蚀岩柱、沙丘、尾迹和大气光，并用时间变量把它做成带音乐语境的横向科幻场景。 学习要点： - 复杂…

**独特亮点**

复杂科幻画面不一定要 3D，2D SDF 图层加纹理也能形成完整叙事场景。；给 shader 写故事背景有助于理解为什么要有行星、飞船、岩柱和周期滤镜。；地貌可拆成高度线、材质线、阴影线三层，而不是一次性写成大函数。

**学习动作**

- 在源码中定位“二维 SDF 基元、布尔组合与轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#788 Cyber Fuji 2020 / 2D SDF 复古富士山海报、#440 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验、#229 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader、#170 Umbrellar / 2D SDF 雨伞插画

**边界与注意**

- 依赖多张纹理和 musicstream；本地截图只验证视觉，未验证音乐同步。
- 代码注释提到音乐来源和 Creative Commons 3.0，使用时应单独核对音频授权。

### #398 Relentless / 科幻高速 UI/场景 shader

- 原站：https://www.shadertoy.com/view/lss3WS
- 深读：[doc](../../../01-深读源文档/逐篇分析/lss3WS-Relentless.md)
- 学习位置：01 片元语言与二维构造 / 二维 SDF 基元、布尔组合与轮廓
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Voronoi、Worley 与最近特征点搜索
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

科幻高速 UI/场景 shader。它用 ray-plane intersection 把 Voronoi 地面、圆环门、飞行条带和 2D SDF 图形放入透视空间，再用红橙色过曝、相机抖动和远近层叠营造高速游戏概念画。

**做法拆解**

### 当前代码阅读 这是 single image pass 的程序化 sci-fi visual。它不是 raymarching SDF 场景，而是大量 ray-plane intersection + 2D 图形距离函数叠出的透视地面、门形环、条带和飞行光效。 关键路径： - intersect(o,d,c,u,v) 是来自 iq 思路的 ray-plane intersection，后续所有地面层、门、飞行条带都先与不同平面求交，再在平面坐标里画图形。 - voronoi() 生成地面细胞结构；main loop 对多层水平平面采样 Voronoi，远处层数叠加出红色线框网格和地面城市纹理。 - circles() 使用一组 A2V() 方向向量和 box() 距离函数画出门形/圆环片段，是右侧白色巨大符号的来源。 - box() 是 2D 圆角矩形距离，用来画掠过画面的光条、飞行物和界面形状。 - noise31()、fbm11()、shake 给相机 forward vector 和 camera position 增加抖动，强化高速感。 - shade1() 把 2D signed distance 转成亮度，再通过多处 pow、smoothstep、clamp 形成过曝边缘。 这个样本适合学习“2D SDF 图形 + 透视平面求交”如何做出 3D 感游戏概念画。它的重点不是物理光照，而是把平面图形组织成高速空间。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | i…

**独特亮点**

不需要完整 3D mesh 或 raymarching，也可以用多个透视平面承载 2D SDF 图形，快速做出空间感。；Voronoi 地面适合表现 sci-fi 城市、赛博网格、能量裂缝或高速飞行参考线。；巨型图形元素可以在近景平面上过曝裁切，作为构图重心，而不是把完整物体放进画面。；相机方向和位置加入很小的噪声扰动，能让静态几何获得镜头冲击感。

**学习动作**

- 在源码中定位“二维 SDF 基元、布尔组合与轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#788 Cyber Fuji 2020 / 2D SDF 复古富士山海报、#521 Starry planes / CC0 的星形平面隧道、#440 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验、#206 Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 画面高度依赖配色和构图，抽出单个函数并不能得到完整效果。
- 大量 magic numbers 直接控制图形位置、速度和层数，参数化程度低。

### #521 Starry planes / CC0 的星形平面隧道

- 原站：https://www.shadertoy.com/view/MfjyWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/MfjyWK-Starry_planes.md)
- 学习位置：01 片元语言与二维构造 / 二维 SDF 基元、布尔组合与轮廓
- 难度与角色：2 / 教程，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_plane_marching_alpha_slice_tunnel_quality）
- 技术标签：球、平面、盒与解析最近命中、Shaping、阈值、Mask 与图层混合、扭曲、弯曲、位移与非严格距离场、平铺、极坐标、对称与重复图案、线段、Bezier、曲线距离与描边
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的星形平面隧道。它不是 raymarch 体积，而是沿相机路径逐个求与等距 z 平面的交点，在每个平面上用五角星 SDF 和同心色带生成半透明星形片，再按 alpha 从远到近叠成发光的星形通道。

**做法拆解**

### 当前代码阅读 单 Image pass，作者标注 CC0。它是一个 plane marcher：相机沿 offset(z) 定义的路径前进，每隔 planeDist 放置一个横截平面。star5 是五角星 2D SDF；plane 把当前平面交点减去路径 offset，再用路径导数带来的旋转量扭转局部坐标，画出星形边界、内部同心色带和 alpha。 color 沿 ray 的 z 方向逐层求与未来平面的交点，调用 plane 得到带 alpha 的星形片，再用 alphaBlend 从远到近合成，直到不透明度接近 1。最后 mainImage 用路径导数构建相机 basis，并用 ACES + sqrt 输出。 ### 教学拆解建议 - 可与 Interstellar 的网格星点、Volumetric Lines 的体积线做对照，整理“点采样、平面切片、体积采样”三种空间感来源。 - 适合增加 CC0 可复用提示，作为教学模板候选。 - 前端标签建议增加 plane-marching、alpha-slices、star-sdf-tunnel。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：2D 形状函数、mask 与抗锯齿、星空、星云、行星与宇宙尺度、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：教程样本。 学习说明： 一个 CC0 的星形平面隧道。它不是 raymarch 体积，而是沿相机路径逐个求与等距 z 平面的交点，在每个平面上用五角星 SDF 和同心色带生成半透明星形片，再按 alpha…

**独特亮点**

对规则切片隧道，plane marching 比通用 SDF raymarch 更直接。；路径的一阶/二阶导数可用于相机朝向和局部图案旋转，减少隧道僵硬感。；2D SDF 图案加 alpha blend 可以快速构造“穿过层层图形”的 3D 体验。；CC0 适合作为可复用的 plane-march 教学样本。

**学习动作**

- 在源码中定位“二维 SDF 基元、布尔组合与轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#440 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验、#229 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader、#994 Lindenmayer Systems / 2D L-system 分形树 shader、#54 2d signed distance functions / 2D SDF 教程型 shader

**边界与注意**

- 场景由离散平面组成，不是真实体积或实体几何。
- 只适合沿路径前进的隧道/切片类效果，侧向观察会露出结构限制。
- 图案强绑定五角星，复用时应把 star5 替换成可参数化 SDF。
