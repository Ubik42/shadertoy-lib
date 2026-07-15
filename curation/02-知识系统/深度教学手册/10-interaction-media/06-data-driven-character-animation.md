# 10.6 姿态数据、程序角色与 Shader 动画

[返回教学手册目录](../说明.md)

所属阶段：10 交互、音频与 Shader 应用

解码关键点或姿态数据，用胶囊/曲线重建角色并组织时间动画。

## 学习定位

### 要掌握的概念

- 姿态数据、程序角色与 Shader 动画
- 解码关键点或姿态数据，用胶囊/曲线重建角色并组织时间动画。

### 练习目标

- 在源码中定位“姿态数据、程序角色与 Shader 动画”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader | 已深读，建议二次审计（reviewed_visual_and_code_humanimation_mocap_feedback） | [SH18] Humanimation 是一个用硬编码动作采样点驱动的 SDF 人形舞蹈 shader。它通过 Buffer A 解码 mocap pin 位置，Buffer B 用胶囊和球体拼出可读角色，再由 Image pass 添加… | [doc](../../../01-深读源文档/逐篇分析/ltdcW7-_SH18_Humanimation_.md) |
| #966 [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个把动作捕捉数据压缩并渲染成纸上人体的多 pass shader。它用 Fourier 系数重建骨骼动画，再用 SDF capsule 和球体生成身体，放入桌面、纸张和铅笔组成的 PBR 场景中，形成“人体文档”的概念画面。 | [doc](../../../01-深读源文档/逐篇分析/XtcyW4-_SH18_Human_Document.md) |

### 横向比较顺序

- 交互状态、GUI 与 Shader 应用：1 个。先读 #433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader，比较输入纹理语义、FFT/waveform 采样、交互状态保存，以及输入是改颜色、改几何还是改时间结构。
- 反馈纹理与状态生命周期：1 个。先读 #966 [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader | 已深读，建议二次审计（reviewed_visual_and_code_humanimation_mocap_feedback） | [SH18] Humanimation 是一个用硬编码动作采样点驱动的 SDF 人形舞蹈 shader。它通过 Buffer A 解码 mocap pin 位置，Buffer B 用胶囊和球体拼出可读角色，再由 Image pass 添加… | [doc](../../../01-深读源文档/逐篇分析/ltdcW7-_SH18_Humanimation_.md) |

本章学习目标：解码关键点或姿态数据，用胶囊/曲线重建角色并组织时间动画。

## 本章技术分布

- Shader 数量：2
- 难度范围：5-5
- 角色结构：参考 1，进阶 1
- 预览能力：完整可预览 2
- 整理质量：初次深读 2，二次复查 1，二次审计候选 2

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 状态纹理布局、寻址与紧凑数据结构 | 1 |
| Buffer 管线、反馈初始化与状态生命周期 | 1 |
| GGX 微表面、PBR 与环境光照 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 交互状态、GUI 与 Shader 应用（1）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 本章目标仍然是：解码关键点或姿态数据，用胶囊/曲线重建角色并组织时间动画。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader | 5 | 参考 | 把骨骼或 mocap 关键点压缩成整数表，再在 buffer 中解码成实时姿态。；用少量 SDF 胶囊连接关节点，快速得到有动态可信度的人形。；把角色姿态、场景建模和后处理拆成不… |

### 反馈纹理与状态生命周期（1）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期、GGX 微表面、PBR 与环境光照。 本章目标仍然是：解码关键点或姿态数据，用胶囊/曲线重建角色并组织时间动画。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #966 [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 5 | 进阶 | 动作数据可用 Fourier 系数压缩进纹理或缓冲，再在 shader 端反变换。；简化人体可由骨骼点之间的 capsule 和关节球 smooth min 生成。；把抽象技术对… |

## 案例详解

### #433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader

- 原站：https://www.shadertoy.com/view/ltdcW7
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltdcW7-_SH18_Humanimation_.md)
- 学习位置：10 交互、音频与 Shader 应用 / 姿态数据、程序角色与 Shader 动画
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_humanimation_mocap_feedback）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

[SH18] Humanimation 是一个用硬编码动作采样点驱动的 SDF 人形舞蹈 shader。它通过 Buffer A 解码 mocap pin 位置，Buffer B 用胶囊和球体拼出可读角色，再由 Image pass 添加 bloom、glow 和径向模糊。适合作为“无模型资源角色动画”“姿态 buffer”“SDF 胶囊骨架”的学习样本。

**做法拆解**

### 当前代码阅读 代码结构是 Common + Buffer A + Buffer B + Image。Common 定义 ROOT、hips、knees、ankles、spine、neck、head、shoulders、elbows、hands 等 pin 索引，并在注释里说明动画来自 Samba Dance FBX 采样后导出为代码。运行时没有加载模型文件，动作数据已经变成 buffer_a.glsl 里的整数数组。 Buffer A 是动画数据层。PINS_DATA_NUM 6020 保存采样帧，dec() 把 bit-packed 整数解码为坐标，mainImage() 只在低分辨率区域写入 pin 数据。它按 totsecs=716./30. 循环播放，用 fract(time/totsecs) 找到帧号，再在相邻采样点之间插值，最终把每个 pin 的当前位置写进 Buffer A。 Buffer B 是建模和光照层。pins(x) 从 Buffer A 读取关节点，sdHuman() 用头、脊柱、手臂、腿和脚掌的胶囊 SDF 组合人形，sdFat() 和 sdTrail() 提供体型变体和尾迹装饰。sdScene() 把房间、地面、墙面和人形合并，Raymarcher() 负责 sphere tracing，后续用 GetNormal()、AO()、softshadow() 和 EvaluateMaterials() 生成材质。macho、fatty、pompom、faceted、springs 等全局参数由时间分段驱动，形成多种舞台状态。 Image pass 是合成层。它采样 Buffer B，…

**独特亮点**

把骨骼或 mocap 关键点压缩成整数表，再在 buffer 中解码成实时姿态。；用少量 SDF 胶囊连接关节点，快速得到有动态可信度的人形。；把角色姿态、场景建模和后处理拆成不同 pass，方便调试和替换。；用时间分段驱动材质参数，让同一套几何产生多种风格变化。；用低分辨率 buffer 存结构化状态，避免每个像素重复解码整套动画。

**学习动作**

- 在源码中定位“姿态数据、程序角色与 Shader 动画”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#966 [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader

**边界与注意**

- 动作数据已经硬编码，适合学习“采样姿态驱动 SDF 角色”，不适合作为通用动画系统直接复用。
- 人体由胶囊和体块近似，轮廓可读但没有真实骨骼蒙皮、衣料或面部细节。
- Buffer A 的数组很长，代码阅读成本高；二次改动作需要回到采样/导出环节。

### #966 [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader

- 原站：https://www.shadertoy.com/view/XtcyW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtcyW4-_SH18_Human_Document.md)
- 学习位置：10 交互、音频与 Shader 应用 / 姿态数据、程序角色与 Shader 动画
- 难度与角色：5 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、状态纹理布局、寻址与紧凑数据结构、GGX 微表面、PBR 与环境光照
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个把动作捕捉数据压缩并渲染成纸上人体的多 pass shader。它用 Fourier 系数重建骨骼动画，再用 SDF capsule 和球体生成身体，放入桌面、纸张和铅笔组成的 PBR 场景中，形成“人体文档”的概念画面。

**做法拆解**

### 当前代码阅读 这个作品的重点是把人体动作数据压缩进 shader。Common 注释说明：它取 CMU motion capture 中 14 根骨骼、760 帧的位置，对每根骨骼的坐标做 Fourier 变换，只保留一部分系数；Buffer A 保存这些系数并在运行时反变换重建骨骼位置。 Buffer B 生成 BRDF LUT 或环境光相关数据，Buffer C 做开头/结尾的自定义动画辅助。Image pass 的 getSpherePosition 取回重建后的骨骼点，mapBody 用球和 capsule 在骨骼之间 smooth min 成人体。map 再把人体、桌面、纸张、头部和铅笔统一到同一个 SDF 场景里，最后用 IBL/PBR 方式渲染。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：进阶样本。 学习说明： 一个把动作捕捉数据压缩并渲染成纸上人体的多 pass shader。它用 Fourier 系数重建骨骼动画，再用 SDF capsule 和球体生成身体，放入桌面、纸张和铅笔组成的 PBR 场景中，形成“人体文档”的概念画面。 学习要点： - 动作数据可用 Fourier 系数压缩进纹理或缓冲，再在 shader 端反变换。 - 简化人体可由骨骼点之间的 capsule 和关节球 smooth min 生成。 - 把抽象技术对象放到真实桌面场景…

**独特亮点**

动作数据可用 Fourier 系数压缩进纹理或缓冲，再在 shader 端反变换。；简化人体可由骨骼点之间的 capsule 和关节球 smooth min 生成。；把抽象技术对象放到真实桌面场景中，能让概念更容易被理解。；IBL/BRDF LUT 可以提升 SDF 静物的材质可信度。

**学习动作**

- 在源码中定位“姿态数据、程序角色与 Shader 动画”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#433 [SH18] Humanimation / 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader

**边界与注意**

- 源码标注 CC BY-NC-SA 4.0，并引用 CMU mocap 数据；整理和后续使用需要保留来源与许可。
- 人体是胶囊化近似，不追求解剖细节。
- 核心价值在 mocap 压缩和重建，若脱离动画数据，场景本身并不复杂。
