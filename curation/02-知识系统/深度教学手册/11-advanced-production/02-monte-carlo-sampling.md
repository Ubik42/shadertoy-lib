# 11.2 Monte Carlo 方向采样与重要性分布

[返回教学手册目录](../说明.md)

所属阶段：11 随机积分、优化与完整作品

掌握半球/球面采样、PDF、吞吐量和无偏估计。

## 学习定位

### 要掌握的概念

- Monte Carlo 方向采样与重要性分布
- 掌握半球/球面采样、PDF、吞吐量和无偏估计。

### 练习目标

- 在源码中定位“Monte Carlo 方向采样与重要性分布”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #841 Equi-Angular Sampling / 参与介质重要性采样教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_equiangular_volume_sampling_deep） | Equi-Angular Sampling 是一个参与介质重要性采样教学 shader。它在同一个雾状球体场景中用红线分出左右两半，左侧按介质散射距离采样，右侧按点光的等角采样，直观展示 equi-angular sampling 在点光… | [doc](../../../01-深读源文档/逐篇分析/Xdf3zB-Equi-Angular_Sampling.md) |
| #196 Ohanami Stipple / “程序樱花树 + 点描绘画后处理”的多 pass shader | 已深读，已有二次复查记录（reviewed_visual_and_code_stippled_ohanami_tree_buffer_paint_deep） | Ohanami Stipple 是一个“程序樱花树 + 点描绘画后处理”的多 pass shader。Buffer A 用 SDF/raymarch 生成树、地面和基础光照；Image pass 读取这张底图，再用随机圆点、亮度驱动半透明… | [doc](../../../01-深读源文档/逐篇分析/4tVcWR-Ohanami_Stipple.md) |

### 横向比较顺序

- 密度场采样与体积积分：1 个。先读 #841 Equi-Angular Sampling / 参与介质重要性采样教学 shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- 屏幕空间过滤与后处理：1 个。先读 #196 Ohanami Stipple / “程序樱花树 + 点描绘画后处理”的多 pass shader，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。

本章学习目标：掌握半球/球面采样、PDF、吞吐量和无偏估计。

## 本章技术分布

- Shader 数量：2
- 难度范围：3-4
- 角色结构：核心 1，进阶 1
- 预览能力：完整可预览 2
- 整理质量：初次深读 2，二次复查 2，二次审计候选 2

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 固定反弹路径追踪与材质散射 | 1 |
| 球、平面、盒与解析最近命中 | 1 |
| 鼠标、键盘与交互状态 | 1 |
| 梯度导向滤镜、轮廓扩散与图像 NPR | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |
| Hash、伪随机与采样序列 | 1 |
| Shaping、阈值、Mask 与图层混合 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 密度场采样与体积积分（1）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 固定反弹路径追踪与材质散射、球、平面、盒与解析最近命中。 本章目标仍然是：掌握半球/球面采样、PDF、吞吐量和无偏估计。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #841 Equi-Angular Sampling / 参与介质重要性采样教学 shader | 4 | 进阶 | 做算法对比时，保持场景、遮挡和光照一致，只替换采样函数和 PDF，结果最容易解释。；点光参与介质采样可以优先考虑 equi-angular sampling，把样本集中在光源附近… |

### 屏幕空间过滤与后处理（1）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 鼠标、键盘与交互状态、梯度导向滤镜、轮廓扩散与图像 NPR、线段、Bezier、曲线距离与描边。 本章目标仍然是：掌握半球/球面采样、PDF、吞吐量和无偏估计。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #196 Ohanami Stipple / “程序樱花树 + 点描绘画后处理”的多 pass shader | 3 | 核心 | 风格化 shader 可以先渲染“干净语义图”，再做绘画重采样。；点描圆点最好从源图采样颜色和亮度，而不是全屏随机撒。；多尺度 stipple 比单一半径更自然，能同时表现大花团… |

## 案例详解

### #841 Equi-Angular Sampling / 参与介质重要性采样教学 shader

- 原站：https://www.shadertoy.com/view/Xdf3zB
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xdf3zB-Equi-Angular_Sampling.md)
- 学习位置：11 随机积分、优化与完整作品 / Monte Carlo 方向采样与重要性分布
- 难度与角色：4 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_equiangular_volume_sampling_deep）
- 技术标签：固定反弹路径追踪与材质散射、球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Equi-Angular Sampling 是一个参与介质重要性采样教学 shader。它在同一个雾状球体场景中用红线分出左右两半，左侧按介质散射距离采样，右侧按点光的等角采样，直观展示 equi-angular sampling 在点光附近能降低噪声。知识库中它应作为 volume/path tracing sampling 的算法样本，而不是视觉参考为主的 shader。 在学习地图里，它适合作为“采样 PDF 改变画面噪声”的入门案例。许多体积渲染教程会直接讲相函数、体密度和多重散射，但这篇更聚焦一个非常具体的问题：当体积光主要来自一个点光源时，沿射线均匀/指数采样并不一定把样本放到高贡献区域，等角采样能更聪明地分配样本。

**做法拆解**

### 当前代码阅读 代码结构为 single image pass，复杂度为 medium。它没有外部媒体输入，核心是用同一场景比较两种参与介质采样 PDF 对噪声的影响。这个 shader 的好处是变量很少：均匀介质 SIGMA=0.3、每像素 STEP_COUNT=16、三个解析 sphere、一个点光、一个左右分割线。学习者可以清楚看到采样分布改变后，估计器噪声如何改变。 主要技术归类应收敛为：participating media、homogeneous medium、importance sampling、equi-angular sampling、point light volume scattering、Monte Carlo estimator、sampling comparison UI、surface visibility/shadow test。 - GLSL 行数：221 - GLSL 字节数：5693 - 主要函数名：hash, intersectScene, intersectSphere, mainImage, sampleCamera, sampleEquiAngular, sampleScattering, sampleUniform - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 2 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 1 - derivativeMentions: 0 Pass 结构如下： | Pass | Typ…

**独特亮点**

做算法对比时，保持场景、遮挡和光照一致，只替换采样函数和 PDF，结果最容易解释。；点光参与介质采样可以优先考虑 equi-angular sampling，把样本集中在光源附近的高贡献区域。；采样函数必须同时返回 dist 和 pdf，主估计器用 贡献 / pdf 保持无偏或近似无偏。；鼠标控制分割线是展示采样方法差异的简单交互设计，适合教学 viewer。；即使没有 temporal accumulation，固定 16 spp 的左右对比也能直观看出噪声模式差异。

**学习动作**

- 在源码中定位“Monte Carlo 方向采样与重要性分布”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#196 Ohanami Stipple / “程序樱花树 + 点描绘画后处理”的多 pass shader

**边界与注意**

- 只实现 homogenous medium + point light case，不覆盖异质介质、多光源或复杂 phase function。
- 没有跨帧累积，画面噪声是故意保留的教学信号。
- 这类条目更适合 AI 检索“采样方法/体积渲染”问题，不适合作为最终视觉风格参考。

### #196 Ohanami Stipple / “程序樱花树 + 点描绘画后处理”的多 pass shader

- 原站：https://www.shadertoy.com/view/4tVcWR
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tVcWR-Ohanami_Stipple.md)
- 学习位置：11 随机积分、优化与完整作品 / Monte Carlo 方向采样与重要性分布
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_stippled_ohanami_tree_buffer_paint_deep）
- 技术标签：鼠标、键盘与交互状态、线段、Bezier、曲线距离与描边、Shaping、阈值、Mask 与图层混合、Hash、伪随机与采样序列、梯度导向滤镜、轮廓扩散与图像 NPR
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

Ohanami Stipple 是一个“程序樱花树 + 点描绘画后处理”的多 pass shader。Buffer A 用 SDF/raymarch 生成树、地面和基础光照；Image pass 读取这张底图，再用随机圆点、亮度驱动半透明混合、边缘暗化和纸面噪声把它重绘成樱花点描画。它的独特亮点是把 3D 场景生成和 2D 绘画风格化分成两层处理。

**做法拆解**

### 当前代码阅读 这是 buffer + image + common 结构。Common 提供 hash/value noise；Buffer A raymarch 出低分辨率樱花树场景；Image pass 读取 Buffer A，把它转成点描绘画。 - GLSL 行数：220 - GLSL 字节数：6082 - 主要函数名：hash, noise, valnoise, f, samp, rand, mainImage - 关键技术：SDF/raymarch 树形、空间折叠树枝、材质标志、软阴影、buffer-to-stipple 后处理、边缘暗化 ### Buffer A：先生成一棵可读的树 f(p) 是距离场函数。它把场景拆成几类： - 地面：用 p.y 加上 x 方向余弦起伏形成轻微丘陵。 - 树干/枝条：用折叠后的圆柱结构表现树枝。 - 樱花：用 length(p) - 0.25 这类球状团块作为花簇命中。 树枝的做法很压缩：每轮循环把坐标变换到一个分支局部空间，做 abs 折叠、向上平移、缩放，再继续生成下一级分支。这样不用显式建树，也能得到左右分叉和树冠扩张。 col、col2、col3 是材质/区域标志。Buffer A 在命中后根据这些标志把像素染成樱花粉、树干棕或草地绿。再用方向光、上方向补光和 shadow loop 得到基础明暗。 ### Image pass：用采样点重新画一遍 Image pass 并不直接显示 Buffer A，而是在屏幕上分两层网格撒圆点： - 大圆点负责水彩花团和大块颜色。 - 小圆点负责细节、纸面颗粒和花瓣密度。 每个格子里根据随机种子生成多个圆心，去 sa…

**独特亮点**

风格化 shader 可以先渲染“干净语义图”，再做绘画重采样。；点描圆点最好从源图采样颜色和亮度，而不是全屏随机撒。；多尺度 stipple 比单一半径更自然，能同时表现大花团和细颗粒。；边缘检测乘暗是低成本的手绘轮廓方法。；分支树形可以用坐标折叠近似，不一定要建真实树骨架。

**学习动作**

- 在源码中定位“Monte Carlo 方向采样与重要性分布”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#841 Equi-Angular Sampling / 参与介质重要性采样教学 shader

**边界与注意**

- 源码来自 4kb demo 移植，变量较压缩，可维护性不如教学代码。
- Buffer A 的树形是艺术近似，无法精确控制每根枝条。
- 点描后处理依赖源图结构；如果底图明暗不清，圆点也会失去可读性。
