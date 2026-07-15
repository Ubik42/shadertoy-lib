# 9.5 反应扩散、元胞自动机与邻域迭代

[返回教学手册目录](../说明.md)

所属阶段：09 多 Pass、反馈状态与模拟

用局部邻域规则迭代标量/离散状态并控制稳定性。

## 学习定位

### 要掌握的概念

- 反应扩散、元胞自动机与邻域迭代
- 用局部邻域规则迭代标量/离散状态并控制稳定性。

### 练习目标

- 在源码中定位“反应扩散、元胞自动机与邻域迭代”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #689 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 已深读，建议二次审计（reviewed_visual_and_code_simulation） | Lattice Reaction 是一个短代码但结构清晰的多 pass 反应扩散样本。它的重点不是复杂函数，而是把同一更新 pass 串联多次：浓度扩散、反应项、梯度平流和高度化着色层层叠加，最终形成明亮的蜂窝/裂纹网络。 | [doc](../../../01-深读源文档/逐篇分析/tlX3zs-Lattice_Reaction.md) |
| #601 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可... | 已深读，已有二次复查记录（reviewed_visual_and_code） | Raymarched reaction-diffusion 可作为“2D 模拟纹理驱动 3D SDF”的清晰模板。复刻时可以先只做 buffer 的 x/y 两通道反馈，确认反应扩散图案能稳定演化，再把它映射到球、地形或角色表面做位移。 | [doc](../../../01-深读源文档/逐篇分析/MstXWS-Raymarched_reaction-diffusion.md) |
| #932 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个两 pass 自反馈反应扩散 shader。Buffer A 把当前值和模糊值分别存在不同通道，用邻域模糊、噪声和梯度反馈更新图案；Image pass 再把模拟场转成带高光的彩色细胞纹理。 | [doc](../../../01-深读源文档/逐篇分析/XsG3z1-Reaction_Diffusion_-_2_Pass.md) |
| #144 Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统 | 已深读，已有二次复查记录（reviewed_visual_and_code_multibuffer_rps_reaction_diffusion_quality） | 一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。 | [doc](../../../01-深读源文档/逐篇分析/4sK3RD-Rock-Paper-Scissor-4D.md) |
| #45 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_expansive_reaction_diffusion） | 这是一个“扩张式反应扩散”案例。它用 Buffer A 保存并更新红通道状态，用 B/C 做可分离 Gaussian diffusion，再让主反馈根据模糊场梯度偏移采样位置，产生边界膨胀和细胞挤压感。Image pass 将红通道梯度转… | [doc](../../../01-深读源文档/逐篇分析/4dcGW2-expansive_reaction-diffusion.md) |
| #799 Paint streams / 像素粒子追踪的保守颜料流 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_conservative_paint_streams_deep） | 一个像素粒子追踪的保守颜料流 shader。它把每个像素当作一个 virtual particle 的存储槽，用 encode / decode 在 RGBA buffer 里保存粒子局部位置、速度、质量和颜色身份；Buffer A 通过… | [doc](../../../01-深读源文档/逐篇分析/WtfyDj-Paint_streams.md) |

### 横向比较顺序

- 网格模拟与固定子步求解：6 个。先读 #932 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader、#601 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#45 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #689 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 已深读，建议二次审计（reviewed_visual_and_code_simulation） | Lattice Reaction 是一个短代码但结构清晰的多 pass 反应扩散样本。它的重点不是复杂函数，而是把同一更新 pass 串联多次：浓度扩散、反应项、梯度平流和高度化着色层层叠加，最终形成明亮的蜂窝/裂纹网络。 | [doc](../../../01-深读源文档/逐篇分析/tlX3zs-Lattice_Reaction.md) |

本章学习目标：用局部邻域规则迭代标量/离散状态并控制稳定性。

## 本章技术分布

- Shader 数量：6
- 难度范围：4-5
- 角色结构：进阶 3，核心 2，参考 1
- 预览能力：完整可预览 6
- 整理质量：初次深读 6，二次复查 5，二次审计候选 6

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 卷积、模糊、Bloom 与邻域核 | 1 |
| 粒子状态更新、邻域与屏幕贡献 | 1 |
| 流体压力、散度、旋度与固定子步 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 网格模拟与固定子步求解（6）

合并读法：这一组重点看射线如何跨 cell 前进：cell id、下一边界距离、步进方向和局部命中信息，比最终方块外观更重要。 共享技术主要是 卷积、模糊、Bloom 与邻域核、粒子状态更新、邻域与屏幕贡献、流体压力、散度、旋度与固定子步。 本章目标仍然是：用局部邻域规则迭代标量/离散状态并控制稳定性。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #932 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader | 4 | 核心 | 将原值和 blurred value 分通道保存，可避免额外 buffer。；反应扩散类 shader 对初始化和参数很敏感，文档应记录自反馈依赖。；用模糊场梯度做 bump/高… |
| #601 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可... | 4 | 核心 | 用一个 buffer 同时存“原始值”和“模糊值”，下一帧就能低成本取近似扩散项。；反应扩散纹理不只可以做颜色，也可以作为 SDF 半径、法线或粗糙度的驱动源。；球面 UV 映射… |
| #45 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例 | 4 | 进阶 | 大核扩散优先拆成 separable blur，水平/垂直分 pass 方便调试。；反应扩散状态用 feedback buffer 保存，Image pass 专注材质化。；模糊… |
| #799 Paint streams / 像素粒子追踪的保守颜料流 shader | 4 | 进阶 | 用 encode/decode 把粒子位置和速度塞进 RGBA float buffer。；每个像素一粒子，可以把粒子系统和屏幕网格合并。；注入口只需在模拟 pass 中覆盖局部… |
| #689 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 5 | 参考 | 多个 buffer 轮流执行同一更新公式，可以在一帧内增加迭代次数，适合反应扩散、扩散平滑和状态传播。；Q.zw 存梯度/位移，Q.xy 存反应物浓度，是把 advection … |
| #144 Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统 | 5 | 进阶 | 反馈 shader 的“智能”常在状态更新规则里，而不在最终 Image pass。；多尺度 blur 能同时控制大形体流动和局部边缘细节。；鼠标交互适合以速度场/旋涡对注入，而… |

## 案例详解

### #689 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本

- 原站：https://www.shadertoy.com/view/tlX3zs
- 深读：[doc](../../../01-深读源文档/逐篇分析/tlX3zs-Lattice_Reaction.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反应扩散、元胞自动机与邻域迭代
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_simulation）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 4，image 1；input buffer 5；预览 完整可预览

**为什么读它**

Lattice Reaction 是一个短代码但结构清晰的多 pass 反应扩散样本。它的重点不是复杂函数，而是把同一更新 pass 串联多次：浓度扩散、反应项、梯度平流和高度化着色层层叠加，最终形成明亮的蜂窝/裂纹网络。

**做法拆解**

### 当前代码阅读 代码结构为 Buffer A/B/C 三段连续状态更新 + Buffer D 高度/光照转换 + Image 后处理合成，复杂度为 high。A/B/C 使用同一段短小反应扩散代码串联执行，相当于一帧内多次迭代；D 把状态 x 当高度场做简化射线/反射着色；Image 从 D 做方向性拖影。 主要技术归类为：reaction-diffusion、gradient advection、multi-step feedback、height-field lighting、iterative simulation、mouse reset、screen-space glow/blur。 - GLSL 行数：166 - GLSL 字节数：4692 - 主要函数名：A, ln, mainImage - bufferReads: 0 - textureSamples: 5 - loops: 6 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer03.png | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer /media/…

**独特亮点**

多个 buffer 轮流执行同一更新公式，可以在一帧内增加迭代次数，适合反应扩散、扩散平滑和状态传播。；Q.zw 存梯度/位移，Q.xy 存反应物浓度，是把 advection 和 reaction 存在同一 RGBA texture 的紧凑做法。；用状态场的一通道直接转高度，再做简化高度面 ray step，可以把 2D 模拟渲染成有厚度的发光结构。；鼠标清零扰动比注入常量更适合观察系统如何重新长出纹理。；Image 末端的方向性多采样可以把模拟结果从“数值图”变成视觉作品。

**学习动作**

- 在源码中定位“反应扩散、元胞自动机与邻域迭代”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#601 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#932 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader、#45 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例、#144 Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统

**边界与注意**

- 反应项是经验公式，不对应标准 Gray-Scott 参数化模型。
- A/B/C 的 pass 名义不同但代码重复，理解时应按“迭代次数”而不是独立职责来看。
- 高度着色是视觉近似；Buffer D 的 shadow/reflection 迭代不是严格的物理光照。

### #601 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...

- 原站：https://www.shadertoy.com/view/MstXWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/MstXWS-Raymarched_reaction-diffusion.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反应扩散、元胞自动机与邻域迭代
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Raymarched reaction-diffusion 可作为“2D 模拟纹理驱动 3D SDF”的清晰模板。复刻时可以先只做 buffer 的 x/y 两通道反馈，确认反应扩散图案能稳定演化，再把它映射到球、地形或角色表面做位移。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. Buffer A 完整复用二维双通道竞争反馈：R 是主值，G 是 R 的 3x3 模糊，前 10 帧噪声初始化。 2. Image 对每个 raymarch 查询点先平移到球体局部空间，再按鼠标和时间旋转模型。 3. 局部点归一化后转成经纬 UV，使用该 UV 从 Buffer A 的 G 通道读取已经沉淀的细胞纹理。 4. G 将局部球半径从 0.4 提高到 0.5；整体再乘尺度 5，所以世界空间球半径在 2.0 到 2.5 之间变化。 5. 射线最多推进 50 步，命中后重新差分这条位移距离场，法线、AO 和软阴影都会读取真实凸起。 6. 同一个 G 还与时间相加成为 HSV 色相，细胞状态因此同时控制几何和颜色。 7. 天空、直接光、背光、菲涅耳、镜面和距离雾完成最终三维展示。 ### 关键算法 **1. 模拟部分完全继承二维锚点。** 伪代码中的 [1] 复用双通道模糊竞争反馈，源码与 Reaction Diffusion - 2 Pass 使用同一结构：3x3 模糊写 G，G 梯度偏移 UV，R 按噪声、衰减和 0.145*(R-G) 更新。这里没有新增化学模型；本例真正新增的是 Image 如何消费 G。 **2. 经纬 UV 把二维状态贴到球面参数域。** 伪代码中的 [2] 对应： 经度由 x/z 方向角得到，纬度由 y 的反正弦得到。uv.x=0/1 是同一条经线，纹理若不水平无缝会出现接缝；纬线在极点汇聚，同样大小的二维细胞会被横向压缩。鼠标和时间先旋转局部点，改变的是球体朝向而不是 Buffer 本身。 **3. G 真正进入 SDF 半径。**…

**独特亮点**

用一个 buffer 同时存“原始值”和“模糊值”，下一帧就能低成本取近似扩散项。；反应扩散纹理不只可以做颜色，也可以作为 SDF 半径、法线或粗糙度的驱动源。；球面 UV 映射让二维反馈纹理快速变成 3D 生物/行星表面，但要注意极点和接缝。；固定相机加鼠标旋转模型，适合做材质实验的展示模式。

**学习动作**

- 在源码中定位“反应扩散、元胞自动机与邻域迭代”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#932 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader、#689 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本、#144 Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统、#45 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例

**边界与注意**

- Buffer 需要预热数帧，第一帧噪声状态不能代表最终图案。
- 这里的 reaction-diffusion 是视觉化简公式，不是完整 Gray-Scott 参数系统；如果要教学严谨模型，需要另开条目。
- 经纬 UV 会带来球体接缝和极点压缩，近距离镜头可能暴露纹理畸变。

### #932 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader

- 原站：https://www.shadertoy.com/view/XsG3z1
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsG3z1-Reaction_Diffusion_-_2_Pass.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反应扩散、元胞自动机与邻域迭代
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个两 pass 自反馈反应扩散 shader。Buffer A 把当前值和模糊值分别存在不同通道，用邻域模糊、噪声和梯度反馈更新图案；Image pass 再把模拟场转成带高光的彩色细胞纹理。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. Buffer A 自反馈；上一帧 R 保存主标量，上一帧 G 保存更平滑的 R 局部平均。 2. 当前帧先对上一帧 R 做 3x3 加权模糊，得到将写入新 G 的值。 3. 对上一帧 G 做中心差分，将 UV 沿模糊场变化方向移动约几个像素，再从偏移位置读取上一帧 R。 4. 新 R 在旧 R 上加入微弱随机扰动和固定衰减，再加入 0.145*(R-G) 的局部竞争项。 5. 前 10 帧持续写入噪声种子；之后把新 R 和略放大的模糊值写回 RG，并钳制到 0 到 1。 6. Image 只读取更平滑的 G，反相后做紫橙幂次调色，并用半像素偏移的亮度差增加单侧高光。 7. 暗角、前两秒淡入和平方根校正只影响显示，不会写回反应场。 ### 关键算法 **1. 3x3 核把 R 缓存成 G。** 伪代码中的 [1] 复用双通道模糊竞争反馈。四角权重为 1、四边为 2、中心为 4，总权重 16： G 是 R 的低通版本，而不是独立化学浓度。源码写 avgReactDiff/0.98，相当于将模糊值放大约 2%，再钳制到 1；这项微弱增益与 R 的固定衰减共同维持图案竞争。 **2. 模糊梯度移动反馈查询位置。** 伪代码中的 [2] 从上一帧 G 读取左右和上下差： 变量名 lap 容易误导：这是 G 的二维梯度，不是 邻居和-4*中心 的离散 Laplacian。它让采样位置沿平滑场变化方向偏移，推动细胞边界移动；乘 px 把位移压到像素尺度。 **3. R-G 竞争项形成斑图。** 伪代码中的 [3] 对应 dot(sample.rg,(1,-1))*0.145，即： …

**独特亮点**

将原值和 blurred value 分通道保存，可避免额外 buffer。；反应扩散类 shader 对初始化和参数很敏感，文档应记录自反馈依赖。；用模糊场梯度做 bump/高光，可以把二维模拟场变得更有材质感。；两 pass 是较低成本的 RD 教学结构，适合和单 pass 近似法对比。

**学习动作**

- 在源码中定位“反应扩散、元胞自动机与邻域迭代”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#601 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#689 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本、#144 Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统、#45 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例

**边界与注意**

- 截图依赖已积累的帧数，不同 settle 时间会得到不同图案阶段。
- 算法是视觉化 reaction diffusion，不是严格 Gray-Scott 参数模型。
- 自动截图无法证明长期稳定性，后续可补多帧演化对比。

### #144 Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统

- 原站：https://www.shadertoy.com/view/4sK3RD
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sK3RD-Rock-Paper-Scissor-4D.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反应扩散、元胞自动机与邻域迭代
- 难度与角色：5 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_multibuffer_rps_reaction_diffusion_quality）
- 技术标签：流体压力、散度、旋度与固定子步
- Pass/Input：pass buffer 4，image 1；input buffer 11，texture 2；预览 完整可预览

**为什么读它**

一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。

**做法拆解**

### 当前代码阅读 这是多 pass 反馈系统。Buffer A/B 保存四通道反应状态，Buffer C/D 做多尺度高斯模糊金字塔，Image pass 再从不同模糊层级和梯度中取色。名字里的 Rock-Paper-Scissor 指 cyclic reaction：RGBA 状态之间按循环关系互相增强或压制，形成持续变化的占领边界。 vortex_pair_warp 根据鼠标速度制造一对相反旋涡，用来揉动画面且避免单旋涡快速抵消。warpFilter 和 vortex_warp 对历史状态做平面变形，reaction-diffusion 更新再叠加扩张项和梯度项。Image pass 的颜色不是直接显示状态，而是混合 BlurA、BlurB、GradientA 这些不同尺度的结果，所以画面同时有大块流动和锐利边缘。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 5，定位：进阶样本。 学习说明： 一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。 学习要点： - RGBA 四通道不是颜色，而是四类互相竞争的状态；循环克制关系决定了谁扩张、谁被吞噬，最终颜色只是 Image pass 的解释。 - Buffer A/B 负责推进状态，Buffer C/D 负责把状态整理成多尺度模糊金字塔…

**独特亮点**

反馈 shader 的“智能”常在状态更新规则里，而不在最终 Image pass。；多尺度 blur 能同时控制大形体流动和局部边缘细节。；鼠标交互适合以速度场/旋涡对注入，而不是直接涂颜色。

**学习动作**

- 在源码中定位“反应扩散、元胞自动机与邻域迭代”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#45 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例、#601 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#689 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本、#932 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader

**边界与注意**

- 效果依赖历史帧；单张截图只能看某个演化阶段。
- 不是物理流体，参数是视觉导向的反应/扩散/形变系统。
- 若本地环境清空 buffer 或丢帧，早期图案会与原站运行状态不同。

### #45 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例

- 原站：https://www.shadertoy.com/view/4dcGW2
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dcGW2-expansive_reaction-diffusion.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反应扩散、元胞自动机与邻域迭代
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_expansive_reaction_diffusion）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 4，image 1；input buffer 8，texture 2；预览 完整可预览

**为什么读它**

这是一个“扩张式反应扩散”案例。它用 Buffer A 保存并更新红通道状态，用 B/C 做可分离 Gaussian diffusion，再让主反馈根据模糊场梯度偏移采样位置，产生边界膨胀和细胞挤压感。Image pass 将红通道梯度转成位移、蓝紫重着色和暖色高光，最终形成类似细胞泡沫、油膜组织和湿润裂纹的图案。

**做法拆解**

### 当前代码阅读 结构是一个非常清晰的多 buffer 反馈模拟： - Buffer A：主 reaction-diffusion loop，保存红通道状态并更新。 - Buffer B：水平 9-tap Gaussian blur。 - Buffer C：垂直 9-tap Gaussian blur。 - Buffer D：当前只保存鼠标历史的小区域，注释为 not used yet / 8 channel feedback。 - Image：根据状态场和模糊梯度做位移、重着色和假光照。 Buffer B/C 是扩散层。B 对 Buffer A 做水平 9-tap blur，权重为 0.05, 0.09, 0.12, 0.15, 0.16, ...；C 再对 B 做同样权重的垂直 blur。两次一维卷积合起来近似 9x9 Gaussian diffusion，但采样数从 81 次降到 18 次。这是反应扩散、模糊扩散和形态模拟里非常实用的 separable blur。 Buffer A 读取模糊后的 iChannel1，并计算红通道梯度：dx = blur(uv+d) - blur(uv-d)，dy 同理。然后它用 uv_red = uv + vec2(dx.x, dy.x) * pixelSize * 8 改变采样位置。这个步骤叫 morphological expansion 更准确：红通道不是只在原地反应，而是沿模糊场梯度被推开，让图案边界膨胀、挤压，形成细胞状边缘。 真正的反应更新很短：new_red 从上一帧红通道采样开始，加一点噪声扰动和随机衰减，再减去“模糊红通道与原红通道差值”的一部分。模糊…

**独特亮点**

大核扩散优先拆成 separable blur，水平/垂直分 pass 方便调试。；反应扩散状态用 feedback buffer 保存，Image pass 专注材质化。；模糊场梯度可以驱动采样坐标，制造形态扩张和边界挤压。；简化 Turing pattern 不一定要完整 Gray-Scott，blur-original 差值也能形成有用的视觉反应项。；用梯度位移 + 假光照可以把平面 simulation 变成湿润、浮雕状表面。

**学习动作**

- 在源码中定位“反应扩散、元胞自动机与邻域迭代”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#144 Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统、#689 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本、#601 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#932 Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader

**边界与注意**

- 它是视觉反应扩散近似，不是严格化学反应或真实生物组织模拟。
- 当前本地预览需要更长 settle 和正确 buffer 顺序；短预览容易只看到初始蓝场。
- 主要状态只更新红通道，其他扩散通道在描述中有潜力，但当前可见主体集中在红通道。

### #799 Paint streams / 像素粒子追踪的保守颜料流 shader

- 原站：https://www.shadertoy.com/view/WtfyDj
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtfyDj-Paint_streams.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反应扩散、元胞自动机与邻域迭代
- 难度与角色：4 / 进阶，优先级 83
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_conservative_paint_streams_deep）
- 技术标签：粒子状态更新、邻域与屏幕贡献、卷积、模糊、Bloom 与邻域核
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 6；预览 完整可预览

**为什么读它**

一个像素粒子追踪的保守颜料流 shader。它把每个像素当作一个 virtual particle 的存储槽，用 encode / decode 在 RGBA buffer 里保存粒子局部位置、速度、质量和颜色身份；Buffer A 通过邻域 reintegration 把移动后的粒子贡献重新分配回网格，Buffer B 根据压力、重力、鼠标和边界推进速度并持续注入两股颜料，Buffer C 把粒子卷积成密度场，Image 再从密度梯度生成法线、高光、半透明和橙蓝混色。 在学习地图里，它应当放在“反馈模拟中的守恒式输运”分支。它比普通 reaction-diffusion 或噪声流线更接近一个可解释的模拟器：状态是什么、如何移动、如何守恒、如何渲染，都能在 pass 边界上看清楚。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A/B/C + Image 的保守粒子流体。作者把思路描述为 cellular automaton particle tracking：每个像素不是只存颜色，而是存一个 particle，包含局部位置 X、速度 V、质量/颜色 M。由于 Shadertoy buffer 只有 RGBA，Common 里用 encode / decode 把二维向量打包进 float，再由 getParticle / saveParticle 统一读写状态。 Common 是最重要的文件。particle 的 M.x 表示密度/质量，M.y 表示颜色混合标量。Pf(vec2 rho) 给出压力函数，border(p) 和 bN(p) 定义边界与边界法线，distribution 计算一个粒子分布方块和当前像素的覆盖关系。它们共同构成了一个小型粒子模拟框架。 Reintegration 是这个 shader 最值得学的部分。它会遍历周围 5x5 邻域，读取邻居粒子，把邻居粒子按速度推进到新位置，然后看它的分布是否覆盖当前像素。如果覆盖，就把它的质量、速度、位置和颜色按权重累积到当前像素。这个过程相当于把粒子移动后的贡献重新积分回规则网格，目标是尽量守恒，避免普通 advection 那种越采样越糊、越漏质量的问题。 Simulation 负责速度更新。它同样读邻域粒子，根据密度和压力函数计算近似压力力，再加入重力、鼠标拖拽和边界碰撞。边界不是简单 clamp，而是用 border 的法线做反弹/滑动处理，让颜料可以沿边缘堆积或被挡住。 Buffer A 调 Reintegra…

**独特亮点**

用 encode/decode 把粒子位置和速度塞进 RGBA float buffer。；每个像素一粒子，可以把粒子系统和屏幕网格合并。；注入口只需在模拟 pass 中覆盖局部状态，就能持续产生流。；渲染 pass 单独从密度梯度做法线/高光，模拟和视觉可以解耦。；通过 reintegration 把移动后的粒子贡献重新投回网格，比简单颜色回溯更适合表现带质量感的颜料。；颜色可以作为粒子属性随流体一起输运，再在渲染阶段混合成可见材质。

**学习动作**

- 在源码中定位“反应扩散、元胞自动机与邻域迭代”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#45 expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例、#689 Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本、#601 Raymarched reaction-diffusion / Raymarched reaction-diffusion 可...、#144 Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统

**边界与注意**

- 需要较长反馈时间才能看到充分展开的流体结构。
- 算法较定制，依赖固定 buffer 精度和读写顺序。
- 当前截图只记录早期状态，后续可增加更长 settle 时间复测。
