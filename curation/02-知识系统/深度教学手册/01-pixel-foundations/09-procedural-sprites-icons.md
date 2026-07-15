# 1.9 程序 Sprite、图标与像素资产生成

[返回教学手册目录](../说明.md)

所属阶段：01 片元语言与二维构造

用对称 Mask、形态规则、调色板和像素层序生成可复用二维资产。

## 学习定位

### 要掌握的概念

- 程序 Sprite、图标与像素资产生成
- 用对称 Mask、形态规则、调色板和像素层序生成可复用二维资产。

### 练习目标

- 在源码中定位“程序 Sprite、图标与像素资产生成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #654 Procedural Swords / 完整的像素剑生成管线 | 已深读，已有二次复查记录（reviewed_visual_and_code_pixelart_generator） | Procedural Swords 是一个完整的像素剑生成管线。它把“形状生成”和“上色”拆开：Buffer A 负责剑刃/宝石几何，Buffer B 用 cellular automata 生成手柄，Buffer C 生成对称噪声纹理，… | [doc](../../../01-深读源文档/逐篇分析/slBXWc-Procedural_Swords.md) |

### 横向比较顺序

- 反馈纹理与状态生命周期：1 个。先读 #654 Procedural Swords / 完整的像素剑生成管线，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。

本章学习目标：用对称 Mask、形态规则、调色板和像素层序生成可复用二维资产。

## 本章技术分布

- Shader 数量：1
- 难度范围：5-5
- 角色结构：参考 1
- 预览能力：完整可预览 1
- 整理质量：初次深读 1，二次复查 1，二次审计候选 1

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 反应扩散、元胞自动机与邻域迭代 | 1 |
| Hash、伪随机与采样序列 | 1 |
| Shaping、阈值、Mask 与图层混合 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 反馈纹理与状态生命周期（1）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 反应扩散、元胞自动机与邻域迭代、Hash、伪随机与采样序列、Shaping、阈值、Mask 与图层混合。 本章目标仍然是：用对称 Mask、形态规则、调色板和像素层序生成可复用二维资产。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #654 Procedural Swords / 完整的像素剑生成管线 | 5 | 参考 | 程序化 sprite 可以先生成 mask 和分区通道，再最后统一调色。；对称武器/角色部件可以用 abs(x-center) 生成镜像随机数。；Cellular automat… |

## 案例详解

### #654 Procedural Swords / 完整的像素剑生成管线

- 原站：https://www.shadertoy.com/view/slBXWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/slBXWc-Procedural_Swords.md)
- 学习位置：01 片元语言与二维构造 / 程序 Sprite、图标与像素资产生成
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pixelart_generator）
- 技术标签：反应扩散、元胞自动机与邻域迭代、Shaping、阈值、Mask 与图层混合、Hash、伪随机与采样序列
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5；预览 完整可预览

**为什么读它**

Procedural Swords 是一个完整的像素剑生成管线。它把“形状生成”和“上色”拆开：Buffer A 负责剑刃/宝石几何，Buffer B 用 cellular automata 生成手柄，Buffer C 生成对称噪声纹理，Image pass 再按调色板组合成最终像素武器。适合学习程序化 2D sprite、像素艺术 mask、CA 形状清理和多 buffer 生成器架构。

**做法拆解**

### 当前代码阅读 代码结构为 Common + Buffer A + Buffer B + Buffer C + Image，复杂度 high。它不是渲染已有剑贴图，而是在多个 buffer 中分别生成宝石/剑刃 mask、手柄形状、手柄纹理噪声，最后在 Image pass 中组合、配色和绘制背景。 主要技术归类为：procedural pixel art generation、multi-buffer sprite pipeline、cellular automata shape generation、symmetric handle mask、gem/blade mask generation、palette mapping、mirrored noise material、DawnBringer-like pixel palette。 - GLSL 行数：520 - GLSL 字节数：16762 - 主要函数名：setDimGem, setDimHandle, randIndex, hexagon, hexTop, stepHole, chooseN, CA, Cell, sumNeighbours, prodNeighbours, hasWhiteNeighbour, darkMap, lightMap, handleMap, noise, mainImage - bufferReads: 4 - textureSamples: 0 - loops: 1 - noiseMentions: 19 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentio…

**独特亮点**

程序化 sprite 可以先生成 mask 和分区通道，再最后统一调色。；对称武器/角色部件可以用 abs(x-center) 生成镜像随机数。；Cellular automata 适合把随机噪声收敛成可读的像素风手柄/护手轮廓。；用 0/0.5/1 这类离散 mask 值区分背景、轮廓和实体，后续配色很方便。；Image pass 用 ceil 映射屏幕坐标，可保持低分辨率像素艺术边缘。

**学习动作**

- 在源码中定位“程序 Sprite、图标与像素资产生成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**边界与注意**

- 形状生成跨 120 帧完成，依赖 feedback buffer 和帧序；直接跳帧可能看不到稳定最终剑。
- Common 注释说明重置尺寸有 bug 倾向，当前通过大初始尺寸规避。
- 作者明确说明这是 fork 作品，并提供外部解释/交互版本链接；公开复用要追踪上游来源。
