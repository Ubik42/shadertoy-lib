# 9.6 粒子状态更新、邻域与屏幕贡献

[返回教学手册目录](../说明.md)

所属阶段：09 多 Pass、反馈状态与模拟

学习粒子位置/速度打包、更新、碰撞、排序替代和拖尾。

## 学习定位

### 要掌握的概念

- 粒子状态更新、邻域与屏幕贡献
- 学习粒子位置/速度打包、更新、碰撞、排序替代和拖尾。

### 练习目标

- 在源码中定位“粒子状态更新、邻域与屏幕贡献”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #792 My virtual slime molds / 二维黏菌反馈系统 | 已深读，已有二次复查记录（reviewed_visual_and_code_simulation） | My virtual slime molds 是一个二维黏菌反馈系统：粒子被编码在像素中，通过 reintegration 保持连续移动，再通过 trail sensing 和压力/边界力产生自组织网络。它对 AI/人类学习的价值在于“如… | [doc](../../../01-深读源文档/逐篇分析/WtBcDG-My_virtual_slime_molds.md) |
| #787 Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟 | 已深读，已有二次复查记录（reviewed_visual_and_code_emergent_life_particle_slime_fluid） | 一个粒子-流体-黏菌混合的多 buffer 生命涌现模拟。它把位置、速度和质量打包在纹理中，先保守搬运密度，再用压力梯度与 slime-mold 感知力更新速度，随后平滑密度并平流颜色，最终把密度场映射成蓝色有机纹理。 | [doc](../../../01-深读源文档/逐篇分析/Wt2BR1-Emergence_of_life.md) |
| #711 Everflow / 保守粒子重积分 / SPH-like 流体案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_conservative_sph_like_fluid_musicstream_metadata） | Everflow 是一个保守粒子重积分 / SPH-like 流体案例。Common 用 pack/unpack、encode/decode 把粒子局部位置和速度压进 float；Buffer A 做 reintegration，Buff… | [doc](../../../01-深读源文档/逐篇分析/ttBcWm-Everflow.md) |
| #33 Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个多 buffer 的 Voronoi 粒子追踪 shader。它把粒子或 boids 状态写进 buffer，用反馈帧维护位置和邻域，再把密集轨迹显示成黑白涡旋波纹，适合作为 Shadertoy 中用纹理存状态的群体模拟案例。 | [doc](../../../01-深读源文档/逐篇分析/3ty3Dy-Crowdy_waves_2.md) |
| #295 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个 feedback motion blur 的魔法粒子 shader。主粒子沿三项 harmonic 曲线运动，普通粒子从历史轨迹中出生并受随机偏移和重力影响，所有粒子以八芒星亮度核绘制，再通过 buffer 反馈形成彩色拖尾。 | [doc](../../../01-深读源文档/逐篇分析/ld3GWS-Magic_Particles_Multi-Pass.md) |
| #483 Synaptic / 3D 粒子反馈光轨 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_particle_state_feedback_synaptic_quality） | 一个 3D 粒子反馈光轨 shader。Buffer A 在纹理中保存粒子速度和位置，让粒子在随机扰动与中心吸引之间运动；Buffer B 把 3D 粒子投射到相机 ray 上，多次绘制每帧位移并累积历史反馈，形成类似神经突触或能量爆发的… | [doc](../../../01-深读源文档/逐篇分析/MdG3Dd-Synaptic.md) |

### 横向比较顺序

- 网格模拟与固定子步求解：3 个。先读 #792 My virtual slime molds / 二维黏菌反馈系统、#711 Everflow / 保守粒子重积分 / SPH-like 流体案例、#787 Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。
- 粒子状态、邻域与屏幕贡献：3 个。先读 #295 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader、#483 Synaptic / 3D 粒子反馈光轨 shader、#33 Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader，比较状态变量打包、更新方程、边界条件、稳定性控制和可视化 pass 如何分离。

本章学习目标：学习粒子位置/速度打包、更新、碰撞、排序替代和拖尾。

## 本章技术分布

- Shader 数量：6
- 难度范围：3-5
- 角色结构：参考 2，核心 2，进阶 2
- 预览能力：完整可预览 4，视觉可预览 2
- 整理质量：初次深读 6，二次复查 6，二次审计候选 6

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Buffer 管线、反馈初始化与状态生命周期 | 5 |
| 反向平流、反馈拖尾与自平流场 | 4 |
| 状态纹理布局、寻址与紧凑数据结构 | 2 |
| 流体压力、散度、旋度与固定子步 | 1 |
| 鼠标、键盘与交互状态 | 1 |
| 运动模糊、重投影与时域屏幕效果 | 1 |
| Diffuse、Specular、Rim 与经验补光 | 1 |
| Voronoi、Worley 与最近特征点搜索 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 网格模拟与固定子步求解（3）

合并读法：这一组重点看射线如何跨 cell 前进：cell id、下一边界距离、步进方向和局部命中信息，比最终方块外观更重要。 共享技术主要是 Buffer 管线、反馈初始化与状态生命周期、反向平流、反馈拖尾与自平流场、流体压力、散度、旋度与固定子步。 本章目标仍然是：学习粒子位置/速度打包、更新、碰撞、排序替代和拖尾。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #792 My virtual slime molds / 二维黏菌反馈系统 | 5 | 参考 | 用 float bit packing 存局部位置和速度，可以在 RGBA buffer 中放下较复杂的粒子状态。；Reintegration 先推进邻居粒子再分配质量，比简单 … |
| #711 Everflow / 保守粒子重积分 / SPH-like 流体案例 | 5 | 参考 | pack/unpack 和 encode/decode 可把粒子局部位置、速度和质量压进普通 float buffer。；Reintegration pass 先把邻域粒子沿速度… |
| #787 Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟 | 5 | 进阶 | 复杂 2D 模拟可以把 position offset、velocity 和 mass 打包在 RGBA texture 中循环更新。；保守搬运时从邻域反向收集“会落入当前像素的… |

### 粒子状态、邻域与屏幕贡献（3）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 反向平流、反馈拖尾与自平流场、Buffer 管线、反馈初始化与状态生命周期、状态纹理布局、寻址与紧凑数据结构。 本章目标仍然是：学习粒子位置/速度打包、更新、碰撞、排序替代和拖尾。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #295 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader | 3 | 核心 | 多项 harmonic 比简单圆周更适合做优雅的主粒子轨迹。；粒子星芒可以由中心距离、水平/垂直距离和对角距离相加构成。；feedback buffer 是低成本 motion … |
| #483 Synaptic / 3D 粒子反馈光轨 shader | 4 | 核心 | 存储显式位置和速度，比纯参数化轨迹更容易做非周期、非公式化运动。；每帧内部多次“预积分绘制”可以避免高速粒子断线。；3D 粒子到 ray 的距离场渲染适合做体积光线和神经/电弧感… |
| #33 Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader | 5 | 进阶 | 纹理 buffer 可以当粒子数据库，按像素写入位置、ID 或临时状态。；Voronoi/邻域追踪适合表现人群、粒子群、流场和“crowd wave”。；单独的 image pa… |

## 案例详解

### #792 My virtual slime molds / 二维黏菌反馈系统

- 原站：https://www.shadertoy.com/view/WtBcDG
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtBcDG-My_virtual_slime_molds.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 粒子状态更新、邻域与屏幕贡献
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simulation）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

My virtual slime molds 是一个二维黏菌反馈系统：粒子被编码在像素中，通过 reintegration 保持连续移动，再通过 trail sensing 和压力/边界力产生自组织网络。它对 AI/人类学习的价值在于“如何把大量粒子状态打包进 texture，并用局部邻域完成稳定传播”。

**做法拆解**

### 当前代码阅读 代码结构为 Common + Buffer A + Buffer B + Image，复杂度为 high。Buffer A 做粒子 reintegration/advection，Buffer B 做力和速度更新，Image 渲染当前粒子密度/轨迹。 主要技术归类为：slime mold simulation、packed particle state、conservative reintegration、SPH-like pressure force、pheromone/trail sensing、sensor steering、mouse force injection、border collision、feedback particle system。 - GLSL 行数：368 - GLSL 字节数：8381 - 主要函数名：Dir, G, G0, Pf, Reintegration, Rot, Simulation, V, bN, border, decode, distribution, encode, hash32, hsv2rgb, mainImage, mixN, saveParticle, sdBox, unpack - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 4 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | Fi…

**独特亮点**

用 float bit packing 存局部位置和速度，可以在 RGBA buffer 中放下较复杂的粒子状态。；Reintegration 先推进邻居粒子再分配质量，比简单 nearest-pixel 移动更平滑、也更守恒。；黏菌 steering 可用前方左右两个 sensor 读取 trail 强度，再施加侧向力。；将边界写成 SDF 并用数值法线反弹速度，可快速加入容器或障碍。；Image pass 与模拟 pass 分离，方便替换渲染风格而不改动力学。

**学习动作**

- 在源码中定位“粒子状态更新、邻域与屏幕贡献”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#483 Synaptic / 3D 粒子反馈光轨 shader、#787 Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟、#711 Everflow / 保守粒子重积分 / SPH-like 流体案例、#295 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader

**边界与注意**

- 这是视觉/动力学模拟，不是真实生物黏菌模型。
- 对 feedback 精度、pass 顺序和 float bit packing 支持敏感；部分移动端或降精度路径可能出错。
- 初始粒子只在中心区域播种，长时间形态依赖随机 seed、边界和 trail 参数。

### #787 Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟

- 原站：https://www.shadertoy.com/view/Wt2BR1
- 深读：[doc](../../../01-深读源文档/逐篇分析/Wt2BR1-Emergence_of_life.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 粒子状态更新、邻域与屏幕贡献
- 难度与角色：5 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_emergent_life_particle_slime_fluid）
- 技术标签：反向平流、反馈拖尾与自平流场、流体压力、散度、旋度与固定子步、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 9，keyboard 2，texture 2，cubemap 1；预览 视觉可预览

**为什么读它**

一个粒子-流体-黏菌混合的多 buffer 生命涌现模拟。它把位置、速度和质量打包在纹理中，先保守搬运密度，再用压力梯度与 slime-mold 感知力更新速度，随后平滑密度并平流颜色，最终把密度场映射成蓝色有机纹理。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A/B/C/D + Image 的状态模拟。Common 定义数据打包：把二维 offset/velocity 用 PACK/UNPACK 编进 float，从而在纹理通道中存局部位置 X、速度 V 和质量/密度 M。Buffer A 做保守质量搬运：对邻域内上一帧粒子分布积分，计算落入当前像素的质量、中心和速度，并把密度向目标值归一化。空格可重置初始条件。 Buffer B 计算动力：压力梯度来自邻近密度，速度场可算 div/curl；同时以当前速度方向为中心发散出 slime mold sensors，从 Buffer C 的平滑密度/速度中采样，并添加转向力。Buffer C 对 A 的状态做高斯平滑，输出平滑速度和密度。Buffer D 负责颜色/场的 normal advection，根据速度回溯采样上一帧颜色。Image 默认不是 3D heightmap，而是直接用密度 r 的三次方进入 sin(vec4(1,2,3,4)*25*r^3) 上色。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：进阶样本。 学习说明： 一个粒子-流体-黏菌混合的多 buffer 生命涌现模拟。它把位置、速度和质量打包在纹理中，先保守搬运密度，再用压力梯度与 slime-mold 感知力更新速度，随后平滑密度并平流颜色，最终把密度场映射成蓝色有机纹理。 学习要点： - 复杂 2D 模拟可以把 position o…

**独特亮点**

复杂 2D 模拟可以把 position offset、velocity 和 mass 打包在 RGBA texture 中循环更新。；保守搬运时从邻域反向收集“会落入当前像素的质量”，比直接前向写入更适合 fragment shader。；slime mold sensors 与压力/流体项混合，会产生比单一 CA 更有生命感的分叉纹理。

**学习动作**

- 在源码中定位“粒子状态更新、邻域与屏幕贡献”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#483 Synaptic / 3D 粒子反馈光轨 shader、#295 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader、#33 Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader、#711 Everflow / 保守粒子重积分 / SPH-like 流体案例

**边界与注意**

- 参数很多，稳定性和视觉结果高度依赖分辨率、帧数和反馈初始化。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #711 Everflow / 保守粒子重积分 / SPH-like 流体案例

- 原站：https://www.shadertoy.com/view/ttBcWm
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttBcWm-Everflow.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 粒子状态更新、邻域与屏幕贡献
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_conservative_sph_like_fluid_musicstream_metadata）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、Diffuse、Specular、Rim 与经验补光、鼠标、键盘与交互状态
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，cubemap 1，musicstream 1；预览 完整可预览

**为什么读它**

Everflow 是一个保守粒子重积分 / SPH-like 流体案例。Common 用 pack/unpack、encode/decode 把粒子局部位置和速度压进 float；Buffer A 做 reintegration，Buffer B 根据压力、边界和鼠标力更新速度，Buffer C 汇总 density，Image pass 根据 density 梯度、cubemap 高光和颜色场渲染蓝橙液体。它适合学习 GLSL 中的状态编码、质量守恒和多 pass 流体管线。

**做法拆解**

### 当前代码阅读 代码结构初判为 multi-buffer renderer，复杂度为 high。 主要技术归类为：sdf-distance-field: SDF / distance field；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：380 - GLSL 字节数：8941 - 主要函数名：Dir, G, G0, Pf, Reintegration, Rot, Simulation, V, bN, border, decode, distribution, encode, hash32, hsv2rgb, mainImage, mixN, saveParticle, sdBox, unpack - bufferReads: 0 - textureSamples: 1 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 4 - lightingMentions: 2 - derivativeMentions: 0 Pass 结…

**独特亮点**

pack/unpack 和 encode/decode 可把粒子局部位置、速度和质量压进普通 float buffer。；Reintegration pass 先把邻域粒子沿速度推进再按 overlap distribution 重沉积，是保持质量连续性的核心。；Simulation pass 中把压力、边界法线和鼠标力分开处理，便于单独调试流体行为。；Density pass 单独汇总质量/速度，让最终渲染只关心密度梯度、法线和 cubemap 高光。；musicstream 声明没有进入源码采样，真正依赖的是多 buffer 顺序、足够帧数和 cubemap。

**学习动作**

- 在源码中定位“粒子状态更新、邻域与屏幕贡献”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#787 Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟、#483 Synaptic / 3D 粒子反馈光轨 shader、#295 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader、#792 My virtual slime molds / 二维黏菌反馈系统

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #33 Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader

- 原站：https://www.shadertoy.com/view/3ty3Dy
- 深读：[doc](../../../01-深读源文档/逐篇分析/3ty3Dy-Crowdy_waves_2.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 粒子状态更新、邻域与屏幕贡献
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Voronoi、Worley 与最近特征点搜索、状态纹理布局、寻址与紧凑数据结构、反向平流、反馈拖尾与自平流场、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 10，keyboard 3；预览 视觉可预览

**为什么读它**

一个多 buffer 的 Voronoi 粒子追踪 shader。它把粒子或 boids 状态写进 buffer，用反馈帧维护位置和邻域，再把密集轨迹显示成黑白涡旋波纹，适合作为 Shadertoy 中用纹理存状态的群体模拟案例。

**做法拆解**

### 当前代码阅读 这是多 buffer feedback 作品。Common 里有随机和数据写入辅助，Buffer A/B/C 保存粒子、Voronoi 或轨迹状态，Image pass 只负责读取状态并显示。原描述提到 Voronoi particle tracking、boids、write2xy，说明它用纹理 buffer 把粒子位置/ID/邻域关系编码到像素里。 截图中的“波”来自大量粒子在反馈 buffer 中累积和互相追踪，而不是高度场水面。键盘输入可切换 ID/Voronoi 等调试模式。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：进阶样本。 学习说明： 一个多 buffer 的 Voronoi 粒子追踪 shader。它把粒子或 boids 状态写进 buffer，用反馈帧维护位置和邻域，再把密集轨迹显示成黑白涡旋波纹，适合作为 Shadertoy 中用纹理存状态的群体模拟案例。 学习要点： - 纹理 buffer 可以当粒子数据库，按像素写入位置、ID 或临时状态。 - Voronoi/邻域追踪适合表现人群、粒子群、流场和“crowd wave”。 - 单独的 image pass 保持简单，让复杂逻辑留在 buffer 中。 - 键盘调试模式对状态型 shader 很重要，可以切换 ID 或中间场。 练习方向： - 第一阶段建立粒子数据库。Buffer A 把每个粒子的 position…

**独特亮点**

纹理 buffer 可以当粒子数据库，按像素写入位置、ID 或临时状态。；Voronoi/邻域追踪适合表现人群、粒子群、流场和“crowd wave”。；单独的 image pass 保持简单，让复杂逻辑留在 buffer 中。；键盘调试模式对状态型 shader 很重要，可以切换 ID 或中间场。

**学习动作**

- 在源码中定位“粒子状态更新、邻域与屏幕贡献”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#483 Synaptic / 3D 粒子反馈光轨 shader、#787 Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟、#295 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader、#711 Everflow / 保守粒子重积分 / SPH-like 流体案例

**边界与注意**

- 静态截图难以说明粒子运动方向，需要多帧观察。
- buffer 状态和键盘模式强相关，复现时要记录初始帧和交互。
- “waves” 容易被误解成水面，本质更接近粒子/人群流场。

### #295 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader

- 原站：https://www.shadertoy.com/view/ld3GWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/ld3GWS-Magic_Particles_Multi-Pass.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 粒子状态更新、邻域与屏幕贡献
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：运动模糊、重投影与时域屏幕效果、反向平流、反馈拖尾与自平流场、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 feedback motion blur 的魔法粒子 shader。主粒子沿三项 harmonic 曲线运动，普通粒子从历史轨迹中出生并受随机偏移和重力影响，所有粒子以八芒星亮度核绘制，再通过 buffer 反馈形成彩色拖尾。

**做法拆解**

### 当前代码阅读 两 pass 结构。Buffer A 生成粒子并保留上一帧反馈，Image pass 只是把 Buffer A 拷贝到屏幕。作者把 complexity 设为 1，本地运行同时显示 95 个粒子；更高 complexity 可到 500，但注释提醒可能拖垮浏览器。 粒子轨迹由三组 harmonic 组成。harms(freq,amp,phase,time) 把三项 cos 叠加到 [0,1]，getParticlePosition_mp 用它得到主粒子位置；普通粒子在出生后沿主粒子历史轨道移动，同时加入随机线性偏移和 gravitation 抛物线下落。每个粒子有 start_time、life time、life run number、随机 intensity、sparkle frequency 和 hue offset。 drawParticles 遍历所有粒子。对每个粒子，先计算到中心点的距离，再额外计算水平/垂直和两条对角方向的距离，组合成八芒星亮度：中心 1/(dist+0.015)，四组 star branch 另加较弱项。亮度按生命末期衰减、出生时 smoothstep 增长，并乘以 sin sparkle。颜色由 HSV 转 RGB，hue 随时间漂移。 Buffer A 的 motion blur 来自 feedback：pcolor = texture(iChannel0, uv2).rgb * mb_factor，然后加当前帧 drawParticles(uv,0)*0.9。因此粒子轨迹不是一次性画出来，而是由上一帧残留逐步拖成光迹。 ### 教学拆解建议 - 教学书中可…

**独特亮点**

多项 harmonic 比简单圆周更适合做优雅的主粒子轨迹。；粒子星芒可以由中心距离、水平/垂直距离和对角距离相加构成。；feedback buffer 是低成本 motion blur/光迹方案。；用 run number 参与随机数，可让粒子每次重生获得不同颜色和速度。

**学习动作**

- 在源码中定位“粒子状态更新、邻域与屏幕贡献”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#483 Synaptic / 3D 粒子反馈光轨 shader、#787 Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟、#33 Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader、#711 Everflow / 保守粒子重积分 / SPH-like 流体案例

**边界与注意**

- feedback 依赖历史帧，截图早期和稳定状态差异较大。
- 粒子循环是固定上限，complexity 增大时性能线性下降。
- Image pass 无后处理，主要视觉质量由 Buffer A 的参数决定。

### #483 Synaptic / 3D 粒子反馈光轨 shader

- 原站：https://www.shadertoy.com/view/MdG3Dd
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdG3Dd-Synaptic.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 粒子状态更新、邻域与屏幕贡献
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_particle_state_feedback_synaptic_quality）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、反向平流、反馈拖尾与自平流场、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 2，image 1；input buffer 4，texture 1；预览 完整可预览

**为什么读它**

一个 3D 粒子反馈光轨 shader。Buffer A 在纹理中保存粒子速度和位置，让粒子在随机扰动与中心吸引之间运动；Buffer B 把 3D 粒子投射到相机 ray 上，多次绘制每帧位移并累积历史反馈，形成类似神经突触或能量爆发的绿色放射轨迹。

**做法拆解**

### 当前代码阅读 三 pass。Buffer A 存粒子速度和位置：前 30 行存速度，后面存位置。update 每帧给速度加入 hash 扰动，再根据时间把速度在随机游走和“拉回原点”的力之间混合；位置则按速度积分。初始化时从纹理通道采样随机初始速度/位置。 Buffer B 渲染粒子并做反馈。drawParticles 对每个像素构造相机 ray，遍历约 140 个 3D 粒子，并在每个粒子上做 stepsPerFrame=7 次沿速度预积分，计算粒子到 ray 的最近距离，将距离转成亮度贡献。然后读取上一帧 Buffer B，加上当前粒子贡献并乘以 0.9975 衰减，形成长时间光轨。Image pass 只是输出 Buffer B。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。 学习说明： 一个 3D 粒子反馈光轨 shader。Buffer A 在纹理中保存粒子速度和位置，让粒子在随机扰动与中心吸引之间运动；Buffer B 把 3D 粒子投射到相机 ray 上，多次绘制每帧位移并累积历史反馈，形成类似神经突触或能量爆发的绿色放射轨迹。 学习要点： - Buffer A 把状态纹理纵向拆成两张表：低 y 保存 velocity，高 y 保存 position，用 texel 坐标索引粒子。 - update() 每帧混合 hash 随机扰动和向原点回拉的力，再按速度积分位置，生成非周期放射运动。 - Bu…

**独特亮点**

存储显式位置和速度，比纯参数化轨迹更容易做非周期、非公式化运动。；每帧内部多次“预积分绘制”可以避免高速粒子断线。；3D 粒子到 ray 的距离场渲染适合做体积光线和神经/电弧感。；历史反馈衰减是生成长光轨的核心，衰减系数决定拖尾寿命。

**学习动作**

- 在源码中定位“粒子状态更新、邻域与屏幕贡献”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#33 Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader、#295 Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader、#787 Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟、#711 Everflow / 保守粒子重积分 / SPH-like 流体案例

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不能直接进入可训练/商用语料。
- 粒子间没有相互作用或拓扑连接，“synaptic” 是视觉联想而非生物模拟。
- 依赖历史 buffer，静态截图只反映 settle 后某一瞬间的累积状态。
