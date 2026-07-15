# 4.1 SDF 基元与距离函数语义

[返回教学手册目录](../说明.md)

所属阶段：04 距离场建模与 Raymarching

理解有符号距离、基元公式、尺度和 Lipschitz 直觉。

## 学习定位

### 要掌握的概念

- SDF 基元与距离函数语义
- 理解有符号距离、基元公式、尺度和 Lipschitz 直觉。

### 练习目标

- 在源码中定位“SDF 基元与距离函数语义”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #855 Raymarching - Primitives / SDF/raymarching 基元图鉴 | 已深读，已有二次复查记录（reviewed_visual_and_code_quality_sdf_reference） | 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 ra… | [doc](../../../01-深读源文档/逐篇分析/Xds3zN-Raymarching_-_Primitives.md) |
| #874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc0_tutorial） | 这是一个非常适合人类学习的 SDF 教程条目。它没有炫技压缩，反而把 raymarching 的每一步用长变量名和注释展开：如何生成相机射线，如何用 SDF 表示球和盒子，如何用距离作为步长前进，如何求法线和上色。 | [doc](../../../01-深读源文档/逐篇分析/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：2 个。先读 #874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#855 Raymarching - Primitives / SDF/raymarching 基元图鉴，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

本章学习目标：理解有符号距离、基元公式、尺度和 Lipschitz 直觉。

## 本章技术分布

- Shader 数量：2
- 难度范围：2-2
- 角色结构：参考 1，教程 1
- 预览能力：完整可预览 2
- 整理质量：初次深读 2，二次复查 2，二次审计候选 1

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 本章目标仍然是：理解有符号距离、基元公式、尺度和 Lipschitz 直觉。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | 2 | 教程 | SDF 返回 vec2(distance, id)，可以在同一个 map 中同时做几何合并和材质分派。；初学教程里保留长变量名和分段注释，比追求短代码更利于 AI 和人类理解。；… |
| #855 Raymarching - Primitives / SDF/raymarching 基元图鉴 | 2 | 参考 | 写新 SDF 场景时，可以直接借鉴“距离 + 材质 id”的 map 结构。；基元单独写函数，组合时用 union/min 逻辑。；软阴影、AO、法线估计和棋盘过滤是 SDF 场… |

## 案例详解

### #855 Raymarching - Primitives / SDF/raymarching 基元图鉴

- 原站：https://www.shadertoy.com/view/Xds3zN
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xds3zN-Raymarching_-_Primitives.md)
- 学习位置：04 距离场建模与 Raymarching / SDF 基元与距离函数语义
- 难度与角色：2 / 参考，优先级 100
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_quality_sdf_reference）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。源码前半部分几乎就是一套 3D SDF 基元函数： - sdSphere - sdBox - sdBoxFrame - sdEllipsoid - sdTorus - sdCappedTorus - sdCapsule - sdCone - sdPyramid - sdHorseshoe - sdU map 把这些对象摆到不同位置，用 opU 取最近距离，同时返回材质 id。raycast 做 sphere tracing，calcNormal 从距离场估算法线，calcSoftshadow 和 calcAO 增加阴影与环境遮蔽。棋盘地面用了过滤函数，避免远处格子严重闪烁。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照。难度 2，定位：参考样本。 学习说明： 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。 学习要点： - 写新 SDF 场景时，可以直接借鉴“距离 + 材质 id”的 map 结构。 - 基元单独写函数，组合时用 union/min 逻辑。 - 软阴影、AO、法线估计和棋盘过滤是 SDF 场景的基础配套。 - 这是很适合作为 AI 学习“几何词汇表”的…

**独特亮点**

写新 SDF 场景时，可以直接借鉴“距离 + 材质 id”的 map 结构。；基元单独写函数，组合时用 union/min 逻辑。；软阴影、AO、法线估计和棋盘过滤是 SDF 场景的基础配套。；这是很适合作为 AI 学习“几何词汇表”的样本：每个函数都对应一个明确形体。

**学习动作**

- 在源码中定位“SDF 基元与距离函数语义”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目

**边界与注意**

- 画面是静态教学陈列，不提供复杂构图或叙事场景。
- SDF 组合主要是并集展示，没有深入演示平滑布尔、形变或材质系统。

### #874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目

- 原站：https://www.shadertoy.com/view/Xl2XWt
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xl2XWt-SDF_Tutorial_1_box_balloon.md)
- 学习位置：04 距离场建模与 Raymarching / SDF 基元与距离函数语义
- 难度与角色：2 / 教程，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_tutorial）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

这是一个非常适合人类学习的 SDF 教程条目。它没有炫技压缩，反而把 raymarching 的每一步用长变量名和注释展开：如何生成相机射线，如何用 SDF 表示球和盒子，如何用距离作为步长前进，如何求法线和上色。

**做法拆解**

### 当前代码阅读 代码结构为单 Image pass，复杂度来自大量教学注释而不是算法难度。核心内容是：构造相机射线，定义球和盒子的 SDF，在 checkRayHit 中 sphere tracing，命中后用有限差分求 normal，再按对象 ID 分别着色。 主要技术归类为：SDF basics、sphere tracing、camera ray construction、object ID in distance field、finite-difference normal、simple diffuse shading、normal visualization。 - GLSL 行数：937 - GLSL 字节数：33489 - 主要函数名：calculateEyeRayTransformationMatrix, sdfBalloon, sdfBox, whichThingAmICloserTo, mapTheWorld, checkRayHit, getNormalOfSurface, doBalloonColor, doBoxColor, colorTheWorld, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 16 - lightingMentions: 11 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |--…

**独特亮点**

SDF 返回 vec2(distance, id)，可以在同一个 map 中同时做几何合并和材质分派。；初学教程里保留长变量名和分段注释，比追求短代码更利于 AI 和人类理解。；sphere tracing 的核心就是“距离是多少就前进多少”，这篇是最清晰的最小实现之一。；box SDF、sphere SDF、有限差分 normal 是后续所有 SDF 场景的基础积木。；用 normal 直接当颜色，是调试 SDF 法线最直观的方式。

**学习动作**

- 在源码中定位“SDF 基元与距离函数语义”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#855 Raymarching - Primitives / SDF/raymarching 基元图鉴

**边界与注意**

- 教学代码很长，运行逻辑简单；不应按高复杂生产 shader 处理。
- 没有 soft shadow、AO、反射、材质系统或多物体加速结构。
- 大量注释面向初学者，作为 AI context 时要提炼核心函数，避免被叙事注释淹没。
