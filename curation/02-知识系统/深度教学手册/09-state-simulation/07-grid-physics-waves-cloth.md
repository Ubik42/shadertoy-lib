# 9.7 网格波、布料与约束物理

[返回教学手册目录](../说明.md)

所属阶段：09 多 Pass、反馈状态与模拟

用固定网格和多子步更新位移、速度、弹簧或波动状态。

## 学习定位

### 要掌握的概念

- 网格波、布料与约束物理
- 用固定网格和多子步更新位移、速度、弹簧或波动状态。

### 练习目标

- 在源码中定位“网格波、布料与约束物理”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #55 2D Cloth / 极简 2D Verlet 布料模拟 | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | 一个极简 2D Verlet 布料模拟。它把 10x10 个粒子的当前位置和上一帧位置存在 buffer 像素中，通过重力、边界碰撞、结构/对角约束和顶部固定点形成下垂网格，再用距离场线段与圆点把弹簧网络渲染出来。 | [doc](../../../01-深读源文档/逐篇分析/4dG3R1-2D_Cloth.md) |
| #145 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程 | 已深读，已有二次复查记录（reviewed_visual_and_code） | Bloody 可以作为“外部媒体驱动的 2D 波动方程，再提升成 3D 液面”的案例。复刻时可以先做 x=height, y=external force 的反馈 buffer，再用固定相机 raymarch 高度图；如果不需要视频素材，… | [doc](../../../01-深读源文档/逐篇分析/4sKGWw-Bloody.md) |
| #528 curtain and ball / 多 buffer 布料物理实验 | 已深读，已有二次复查记录（reviewed_visual_and_code_cloth_gpgpu_point_raycast） | 一个多 buffer 布料物理实验。它在纹理中保存 128x64 布点的位置和速度，通过弹簧/阻尼/重力/风和球体碰撞逐帧更新，再用过采样体素式 raycast 把布点云渲染成一张被红球挤压的悬挂帘布。 | [doc](../../../01-深读源文档/逐篇分析/MldXWX-curtain_and_ball.md) |

### 横向比较顺序

- 反馈纹理与状态生命周期：3 个。先读 #55 2D Cloth / 极简 2D Verlet 布料模拟、#145 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程、#528 curtain and ball / 多 buffer 布料物理实验，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。

本章学习目标：用固定网格和多子步更新位移、速度、弹簧或波动状态。

## 本章技术分布

- Shader 数量：3
- 难度范围：3-5
- 角色结构：参考 1，教程 1，进阶 1
- 预览能力：完整可预览 3
- 整理质量：初次深读 3，二次复查 3，二次审计候选 3

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 波面、海洋、水滴与水面光学 | 1 |
| 高度场步进、割线与单值表面求根 | 1 |
| Buffer 管线、反馈初始化与状态生命周期 | 1 |
| Cubemap、视频、体纹理与外部数据解码 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 反馈纹理与状态生命周期（3）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 波面、海洋、水滴与水面光学、高度场步进、割线与单值表面求根、Buffer 管线、反馈初始化与状态生命周期。 本章目标仍然是：用固定网格和多子步更新位移、速度、弹簧或波动状态。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #55 2D Cloth / 极简 2D Verlet 布料模拟 | 3 | 教程 | 小规模物理模拟可以直接把每个粒子绑定到一个 buffer 像素。；Verlet 只需要当前和上一帧位置，适合在 fragment shader 中实现。；结构弹簧加对角弹簧能显著… |
| #145 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程 | 5 | 参考 | 把视频亮度先写成外部力 d_vid，再进入波动方程，比直接把视频染色更容易得到“画面推动液体”的结构。；双 buffer 交替推进波动方程，能在 Shadertoy 这种 pas… |
| #528 curtain and ball / 多 buffer 布料物理实验 | 5 | 进阶 | 位置和速度可以打包在同一 buffer 不同区域，适合做 Shadertoy GPGPU 粒子/布料模拟。；弹簧约束只需要读邻近点，天然适合 fragment shader 并行… |

## 案例详解

### #55 2D Cloth / 极简 2D Verlet 布料模拟

- 原站：https://www.shadertoy.com/view/4dG3R1
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dG3R1-2D_Cloth.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 网格波、布料与约束物理
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个极简 2D Verlet 布料模拟。它把 10x10 个粒子的当前位置和上一帧位置存在 buffer 像素中，通过重力、边界碰撞、结构/对角约束和顶部固定点形成下垂网格，再用距离场线段与圆点把弹簧网络渲染出来。

**做法拆解**

### 当前代码阅读 这个 shader 明确使用 MIT License。Buffer A 保存模拟状态，只使用纹理左上角 10x10 像素。每个像素的 RGBA 分别是当前粒子位置 xy 和上一帧位置 zw。初始化时把粒子放成规则网格，并给上一帧位置一点随机偏移。 运动使用 Verlet 思路：先把重力以 iTimeDelta^2 加到当前位置，再做屏幕边界碰撞，然后用 solveContrainsts 对上下左右结构弹簧和四个对角弹簧做距离修正。顶部一行 id.y > 8 被固定，最后用 np = 2*p.xy - p.zw 产生惯性并更新上一帧位置。Image pass 读取 10x10 粒子，使用 sdSegment 画结构线和对角线，再画带彩色条纹的节点圆。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。 学习说明： 一个极简 2D Verlet 布料模拟。它把 10x10 个粒子的当前位置和上一帧位置存在 buffer 像素中，通过重力、边界碰撞、结构/对角约束和顶部固定点形成下垂网格，再用距离场线段与圆点把弹簧网络渲染出来。 学习要点： - 每个粒子绑定到 Buffer A 左上角一个像素，xy 存当前位置、zw 存上一帧位置；这是理解 Shadertoy buffer 物理状态的最小模型。 - Verlet 更新不显式存速度，np = 2*p.xy - p.zw 就能产生惯性，因此非常适合 fragm…

**独特亮点**

小规模物理模拟可以直接把每个粒子绑定到一个 buffer 像素。；Verlet 只需要当前和上一帧位置，适合在 fragment shader 中实现。；结构弹簧加对角弹簧能显著增强布料抗剪切稳定性。

**学习动作**

- 在源码中定位“网格波、布料与约束物理”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#145 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程、#528 curtain and ball / 多 buffer 布料物理实验

**边界与注意**

- 规模只有 10x10，主要是教学示例，不是高分辨率布料方案。
- MIT 允许复用，但需要保留版权与许可声明。

### #145 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程

- 原站：https://www.shadertoy.com/view/4sKGWw
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sKGWw-Bloody.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 网格波、布料与约束物理
- 难度与角色：5 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：高度场步进、割线与单值表面求根、Cubemap、视频、体纹理与外部数据解码、波面、海洋、水滴与水面光学
- Pass/Input：pass buffer 2，image 1；input buffer 5，video 1；预览 完整可预览

**为什么读它**

Bloody 可以作为“外部媒体驱动的 2D 波动方程，再提升成 3D 液面”的案例。复刻时可以先做 x=height, y=external force 的反馈 buffer，再用固定相机 raymarch 高度图；如果不需要视频素材，可以把 d_vid 替换成程序噪声、鼠标笔刷或音频能量。

**做法拆解**

### 当前代码阅读 代码结构是双 buffer 波动模拟加最终高度场渲染，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：283 - GLSL 字节数：7580 - 主要函数名：DE, cam, h, mainImage - bufferReads: 0 - textureSamples: 14 - loops: 1 - noiseMentions: 0 - raymarchMentions: 4 - sdfMentions: 0 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer0…

**独特亮点**

把视频亮度先写成外部力 d_vid，再进入波动方程，比直接把视频染色更容易得到“画面推动液体”的结构。；双 buffer 交替推进波动方程，能在 Shadertoy 这种 pass 模型里做更快的液面振荡。；把视频亮度转换成力场，而不是直接贴到画面上，可以得到“素材影响动态、动态再决定视觉”的效果。；高度场 raymarch 中检测 surface crossing 后用 secant 法修正，能在少量步数下维持交点稳定。；固定相机、有限差分法线、强高光和暗角组合起来，可以把二维模拟包装成厚重的液体镜头。

**学习动作**

- 在源码中定位“网格波、布料与约束物理”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#528 curtain and ball / 多 buffer 布料物理实验、#55 2D Cloth / 极简 2D Verlet 布料模拟

**边界与注意**

- 视觉效果依赖视频输入；没有 channel2 的情况下仍能跑波动方程，但“人物轮廓浸在红色液体里”的核心观感会丢失。
- 这是高度场液面，不是完整 3D 体积血液；遮挡、翻卷、飞溅等三维流体现象都不在模型内。
- raymarch 步数很少，靠 secant 修正和固定镜头维持效果，迁移到大范围自由镜头时需要提高步数或改成解析高度场求交。

### #528 curtain and ball / 多 buffer 布料物理实验

- 原站：https://www.shadertoy.com/view/MldXWX
- 深读：[doc](../../../01-深读源文档/逐篇分析/MldXWX-curtain_and_ball.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 网格波、布料与约束物理
- 难度与角色：5 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cloth_gpgpu_point_raycast）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 4，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

一个多 buffer 布料物理实验。它在纹理中保存 128x64 布点的位置和速度，通过弹簧/阻尼/重力/风和球体碰撞逐帧更新，再用过采样体素式 raycast 把布点云渲染成一张被红球挤压的悬挂帘布。

**做法拆解**

### 当前代码阅读 四个 Buffer A-D 复制同一套布料模拟代码并串联使用，Image pass 负责渲染。模拟分辨率约 128x64 顶点，纹理里同一行区域存位置和速度：getpos 读位置，getvel 读速度。edge 对邻接点做弹簧约束和阻尼，findnormal 由左右/上下相邻位置叉乘求法线，ballcollis 把落入球半径内的布点推到球外并去掉朝球心的速度分量。 mainImage 中的模拟 pass 每帧对每个布点读取旧位置/速度，应用弹簧、阻尼、重力、风和球体碰撞，顶部/边界点承担固定/约束作用。Image pass 的 raytrace_curtain_background_rail 没有直接画三角面，而是把线性过滤后的顶点位置当作过采样体素点，用 spatial tree 式步进在 1024x512 级别搜索离相机射线最近的布点，再与球体和背景合成。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、相机射线与解析几何求交。难度 5，定位：进阶样本。 学习说明： 一个多 buffer 布料物理实验。它在纹理中保存 128x64 布点的位置和速度，通过弹簧/阻尼/重力/风和球体碰撞逐帧更新，再用过采样体素式 raycast 把布点云渲染成一张被红球挤压的悬挂帘布。 学习要点： - 位置和速度可以打包在同一 buffer 不同区域，适合做 Shadertoy GPGPU 粒子/布料模拟。 - 弹簧约束只需要读邻近点，天然适合 fragment shader…

**独特亮点**

位置和速度可以打包在同一 buffer 不同区域，适合做 Shadertoy GPGPU 粒子/布料模拟。；弹簧约束只需要读邻近点，天然适合 fragment shader 并行更新。；球体碰撞可以用“推回半径外 + 去掉法向速度”实现稳定的软体接触。；以点/体素方式渲染布料，避免在 Shadertoy 中真正构建网格索引。

**学习动作**

- 在源码中定位“网格波、布料与约束物理”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#145 Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程、#55 2D Cloth / 极简 2D Verlet 布料模拟

**边界与注意**

- 渲染结果是点云/体素感布面，不是传统连续三角网格布料。
- 多 buffer 串联对历史帧和线性过滤依赖强，离线截图需要足够 settle。
- 代码实验性很强，若要做通用布料教程，建议拆出“模拟”和“点云 raycast”两篇文档。
