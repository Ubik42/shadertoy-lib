# 6.6 多层透明、Alpha 顺序与薄表面合成

[返回教学手册目录](../说明.md)

所属阶段：06 光照、材质与透明介质

处理多个透明命中、预乘 Alpha、层序和内部体积。

## 学习定位

### 要掌握的概念

- 多层透明、Alpha 顺序与薄表面合成
- 处理多个透明命中、预乘 Alpha、层序和内部体积。

### 练习目标

- 在源码中定位“多层透明、Alpha 顺序与薄表面合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #992 Multiple Transparency / 手动 ray stack 的多透明物体实验 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。 | [doc](../../../01-深读源文档/逐篇分析/XtyGWD-Multiple_Transparency.md) |

### 横向比较顺序

- 反射、折射与透明介质：1 个。先读 #992 Multiple Transparency / 手动 ray stack 的多透明物体实验，比较 Fresnel 权重、反射源、折射路径、吸收/厚度、高光和环境贴图在不同复杂度下的取舍。

本章学习目标：处理多个透明命中、预乘 Alpha、层序和内部体积。

## 本章技术分布

- Shader 数量：1
- 难度范围：5-5
- 角色结构：参考 1
- 预览能力：完整可预览 1
- 整理质量：初次深读 1，二次复查 1，二次审计候选 1

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 光学界面、折射、Fresnel 与全反射 | 1 |
| 景深、CoC、Bokeh 与镜头采样 | 1 |
| 实体玻璃、内部追踪、Beer 吸收与色散 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 反射、折射与透明介质（1）

合并读法：这一组要把视角相关项放在首位：先看 Fresnel 权重，再看反射源、折射路径、吸收色和高光如何共同决定材质。 共享技术主要是 光学界面、折射、Fresnel 与全反射、景深、CoC、Bokeh 与镜头采样、实体玻璃、内部追踪、Beer 吸收与色散。 本章目标仍然是：处理多个透明命中、预乘 Alpha、层序和内部体积。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #992 Multiple Transparency / 手动 ray stack 的多透明物体实验 | 5 | 参考 | GLSL 中无法递归时，可以用固定数组模拟 ray tree，再反向合成子 ray。；透明材质需要同时记录当前 inside object 和 refractive index，… |

## 案例详解

### #992 Multiple Transparency / 手动 ray stack 的多透明物体实验

- 原站：https://www.shadertoy.com/view/XtyGWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtyGWD-Multiple_Transparency.md)
- 学习位置：06 光照、材质与透明介质 / 多层透明、Alpha 顺序与薄表面合成
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射、景深、CoC、Bokeh 与镜头采样、实体玻璃、内部追踪、Beer 吸收与色散
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。

**做法拆解**

### Pass 与数据流 这篇是“多层透明 ray tree”的标准案例。它解决的是 Liquid in glass 没有解决的问题：一次命中透明物体时，反射和折射两条贡献都应该保留，而 GLSL 没有递归函数可用。作者用固定长度数组 RayInfo rayStack[12] 先前向展开反射/折射子光线，再从栈尾反向合成颜色。 | Pass | 输入 | 输出 | 教学作用 | |---|---|---|---| | Buffer A | channel 1 cubemap、channel 2/3 纹理、可读上一帧 buffer | HDR 颜色 + alpha 中的 CoC | SDF 场景、材质、光照、RayInfo rayStack[12]、透明 ray tree 展开与反向合成。 | | Image | iChannel0 = Buffer A | 最终颜色 | 读取 Buffer A 的 RGB 和 CoC，用黄金角 32 taps 做景深，再做 exposure、ColorGrade 和 Tonemap。 | Buffer A 可以分成三层数据流： 1. 场景层：Scene_GetDistance() 组织地面、gloss paint 球、玻璃球/碗、酒杯和酒液。iInsideObject 控制当前 ray 在某个透明物体内时该物体距离取反，从而找出射面。 2. 材质层：Scene_GetSurfaceInfo() 按 material id 输出 vR0、fSmoothness、fTransparency、fRefractiveIndex。玻璃 IOR 为 1.5，酒液 IOR 为 1.3，透明度和…

**独特亮点**

GLSL 中无法递归时，可以用固定数组模拟 ray tree，再反向合成子 ray。；透明材质需要同时记录当前 inside object 和 refractive index，才能判断出入介质。；子 ray 的能量阈值可用于早停，防止反射/折射栈爆满。；CoC 写入 alpha 后再做单独景深 pass，是 Shadertoy 多 pass 中常见结构。

**学习动作**

- 在源码中定位“多层透明、Alpha 顺序与薄表面合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**边界与注意**

- RAY_STACK_SIZE 固定为 12，多层复杂透明会被截断。
- 折射、吸收和景深均为演示级近似，不是完整 path tracing。
- 代码把材质、场景和 stack 调度放在一个大 Buffer 中，后续维护成本高。
