# 9.2 状态纹理布局、寻址与紧凑数据结构

[返回教学手册目录](../说明.md)

所属阶段：09 多 Pass、反馈状态与模拟

用固定纹素、线性化索引和分段区域存储结构化状态。

## 学习定位

### 要掌握的概念

- 状态纹理布局、寻址与紧凑数据结构
- 用固定纹素、线性化索引和分段区域存储结构化状态。

### 练习目标

- 在源码中定位“状态纹理布局、寻址与紧凑数据结构”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #986 [SH18] Humanity / 全球尺度生态/气候叙事模拟 | 已深读，已有二次复查记录（reviewed_visual_and_code_global_ecology_simulation） | [SH18] Humanity 是一个全球尺度生态/气候叙事模拟。Buffer A 维护 plate id、uplift、height 和 flow accumulation；Buffer B 计算气压、温度和风场；Buffer C 做风… | [doc](../../../01-深读源文档/逐篇分析/XttcWn-_SH18_Humanity.md) |
| #861 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 已深读，已有二次复查记录（reviewed_visual_and_code_lpv_sh_propagation_deep） | 一个 Shadertoy 版 32^3 Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB … | [doc](../../../01-深读源文档/逐篇分析/XdtSRn-Light_Propagation_Volume.md) |
| #838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个完整的 shader 车辆物理/拉力驾驶 demo。它用缓冲纹理保存刚体和轮胎状态，实时积分悬挂、碰撞、驱动和打滑，再用 raymarch 渲染地形、车辆、轮胎痕迹和后期，支持键盘驾驶与相机控制。 | [doc](../../../01-深读源文档/逐篇分析/XdcGWS-Shader_Rally.md) |
| #443 Squishy balls / 把简化物理状态写进 feedback buffer | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | Squishy balls 是一个把简化物理状态写进 feedback buffer，再用 SDF 变形渲染软球碰撞的 shader。它的价值不只是“几个球在盒子里动”，而是展示了 Shadertoy 中如何用纹理像素保存对象状态，并把状… | [doc](../../../01-深读源文档/逐篇分析/ltjBzK-Squishy_balls.md) |
| #467 Wythoff explorer / Wythoff 构造交互探索器 | 已深读，已有二次复查记录（reviewed_visual_and_code_wythoff_explorer_tool_cc_by_nc_sa） | 一个 Wythoff 构造交互探索器。它用 p/q/r 球面三角和反射折叠生成对称多面体，把顶点、边、面和球杆/面片距离函数组合成可 raymarch 的模型，并用多 pass 状态纹理实现可点击 GUI、参数调节和球面图示。 | [doc](../../../01-深读源文档/逐篇分析/Md3yRB-Wythoff_explorer.md) |
| #329 ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个粒子笔尖驱动的圆珠笔速写 shader。它让大量粒子沿源图像亮度梯度和法线方向游走，把连续位置连成短线段并在 buffer 中累积，最后叠加纸张噪声与暗角，生成手绘街景草图。 | [doc](../../../01-深读源文档/逐篇分析/ldtcWS-ballpoint_sketch.md) |
| #898 ♫ Neuron proximitors / 音频驱动的 GPU 点状态网络 | 已深读，已有二次复查记录（reviewed_visual_and_code_audio_nearest_neighbor_points） | ♫ Neuron proximitors 是一个音频驱动的 GPU 点状态网络。Buffer A 用前 64 行维护点的位置、速度、最近邻目标和音量采样；Image pass 读取这些状态，把点和最近邻线段画成会随音乐触发的发光关系图。它… | [doc](../../../01-深读源文档/逐篇分析/XlsBDj-_Neuron_proximitors_.md) |

### 横向比较顺序

- 反馈纹理与状态生命周期：5 个。先读 #898 ♫ Neuron proximitors / 音频驱动的 GPU 点状态网络、#443 Squishy balls / 把简化物理状态写进 feedback buffer、#329 ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 交互状态、GUI 与 Shader 应用：2 个。先读 #467 Wythoff explorer / Wythoff 构造交互探索器、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo，比较输入纹理语义、FFT/waveform 采样、交互状态保存，以及输入是改颜色、改几何还是改时间结构。

本章学习目标：用固定纹素、线性化索引和分段区域存储结构化状态。

## 本章技术分布

- Shader 数量：7
- 难度范围：4-5
- 角色结构：核心 3，参考 2，封顶 2
- 预览能力：完整可预览 4，视觉可预览 3
- 整理质量：初次深读 7，二次复查 7，二次审计候选 7

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Buffer 管线、反馈初始化与状态生命周期 | 6 |
| 景深、CoC、Bokeh 与镜头采样 | 1 |
| 粒子状态更新、邻域与屏幕贡献 | 1 |
| 流体压力、散度、旋度与固定子步 | 1 |
| 鼠标、键盘与交互状态 | 1 |
| 随机采样、跨帧累积与历史有效性 | 1 |
| 音频纹理、频谱分析与音画映射 | 1 |
| 运动模糊、重投影与时域屏幕效果 | 1 |
| Hash、伪随机与采样序列 | 1 |
| Shader GUI、编辑器与可视化工具 | 1 |
| Shaping、阈值、Mask 与图层混合 | 1 |
| Sphere Tracing、命中条件与法线估计 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 反馈纹理与状态生命周期（5）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 Buffer 管线、反馈初始化与状态生命周期、粒子状态更新、邻域与屏幕贡献、流体压力、散度、旋度与固定子步。 本章目标仍然是：用固定纹素、线性化索引和分段区域存储结构化状态。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #898 ♫ Neuron proximitors / 音频驱动的 GPU 点状态网络 | 4 | 核心 | 用上一帧 buffer 保存点的位置、速度和触发强度，让 fragment shader 形成小型状态系统。；用音频频谱/波形改变连接阈值和发光强度，得到节拍驱动的拓扑变化。；用… |
| #443 Squishy balls / 把简化物理状态写进 feedback buffer | 4 | 核心 | 用 buffer 的少量像素保存对象状态，适合 Shadertoy 这类没有结构化 uniform 数组更新能力的环境。；物理和渲染拆 pass：Buffer A 只管位置/速度… |
| #329 ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader | 4 | 核心 | 用粒子状态保存“当前笔尖”和“上一笔尖”，能自然生成连续手绘线。；沿图像梯度和梯度法线混合移动，可以让线条贴合轮廓又保留乱笔触。；墨迹累积 buffer 需要缓慢衰减，否则线会越… |
| #861 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 5 | 参考 | 3D 体素数据可以打包到 2D buffer，需要明确 pack/unpack 规则和 channel layout。；LPV 文档要分清 geometry volume、alb… |
| #986 [SH18] Humanity / 全球尺度生态/气候叙事模拟 | 5 | 封顶 | 把地球系统拆成 plate/height、气压温度风、水汽 CO2、生态种群四类状态，便于逐层调试。；每个 buffer 只负责一类状态更新，Image pass 再按时间线决定… |

### 交互状态、GUI 与 Shader 应用（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 Buffer 管线、反馈初始化与状态生命周期、景深、CoC、Bokeh 与镜头采样、鼠标、键盘与交互状态。 本章目标仍然是：用固定纹素、线性化索引和分段区域存储结构化状态。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #467 Wythoff explorer / Wythoff 构造交互探索器 | 5 | 参考 | 球面反射折叠可以把对称几何的复杂重复压缩到一个基本三角里计算。；Shadertoy 里可以用 buffer 像素保存 GUI 状态，形成小型交互应用。；几何工具类 shader … |
| #838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo | 5 | 封顶 | 多 pass 可把 shader 从“画面程序”扩展成带持久状态的小游戏。；刚体状态适合拆成位置、四元数、动量、角动量和派生矩阵。；轮胎模型至少要包含悬挂压缩、接地点速度、驱动力… |

## 案例详解

### #986 [SH18] Humanity / 全球尺度生态/气候叙事模拟

- 原站：https://www.shadertoy.com/view/XttcWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/XttcWn-_SH18_Humanity.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 状态纹理布局、寻址与紧凑数据结构
- 难度与角色：5 / 封顶，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_global_ecology_simulation）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、流体压力、散度、旋度与固定子步
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 15，keyboard 2，musicstream 1；预览 视觉可预览

**为什么读它**

[SH18] Humanity 是一个全球尺度生态/气候叙事模拟。Buffer A 维护 plate id、uplift、height 和 flow accumulation；Buffer B 计算气压、温度和风场；Buffer C 做风驱动水汽、降水和 CO2 平流；Buffer D 做 soil moisture、vegetation、prey、predator 和 human colonisation；Image pass 按时间线切换地图展开、球体重包裹和多种可视化层。musicstream 是外部配乐元数据，本地 GLSL 未采样音频。

**做法拆解**

### 当前代码阅读 代码结构初判为 multi-buffer feedback renderer，复杂度为 high。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；keyboard-interaction: keyboard interaction；texture-sampling: texture / media sampling。 - GLSL 行数：1465 - GLSL 字节数：48668 - 主要函数名：FBM, Noise, background, climate, craters, density, edge, fromlatlon, getPosition, getVelocity, hash11, hash12, hash13, hash21, hash22, hash23, hash31, hash32, hash33, hash41, hash42, hash43, hash44, in_scat…

**独特亮点**

把地球系统拆成 plate/height、气压温度风、水汽 CO2、生态种群四类状态，便于逐层调试。；每个 buffer 只负责一类状态更新，Image pass 再按时间线决定展示方式和叙事镜头。；键盘可视化层适合大型模拟调试，能直接切换 CO2、wind、life、river、plates 等中间场。；水体、城市和生命都只是系统子层，主分类应围绕地球系统模拟和科学叙事。；配乐不参与本地 GLSL 采样，复用时不要把它当作音频响应系统。

**学习动作**

- 在源码中定位“状态纹理布局、寻址与紧凑数据结构”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#443 Squishy balls / 把简化物理状态写进 feedback buffer、#861 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#467 Wythoff explorer / Wythoff 构造交互探索器

**边界与注意**

- 这条记录已完成源码主路径复核，但仍需要长时间 storyboard 来覆盖从造陆、气候、生物、人类扩张到恢复的完整叙事。
- 如果后续用于 shader 生成参考，应按 Buffer A/B/C/D 的状态场分层复用，不要把它简化成普通海面或音频响应 shader。
- 预览支持： musicstream 缺失只影响原页面配乐同步感；默认源码还定义了 DISABLE_MINIGAME 与 DISABLE_SCATTERING。

### #861 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...

- 原站：https://www.shadertoy.com/view/XdtSRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdtSRn-Light_Propagation_Volume.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 状态纹理布局、寻址与紧凑数据结构
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_lpv_sh_propagation_deep）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个 Shadertoy 版 32^3 Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB 光通量，最终 raymarch 场景时从 LPV 中采样低频间接光和雾光。它是学习“体素 GI 缓存”非常清楚的案例：可见性来自 geometry volume，颜色来自 albedo volume，光能来自 radiance volume 的邻域传播。

**做法拆解**

### Pass 与数据流 这是参考 CryEngine 3 Light Propagation Volumes 的 Shadertoy 实现。它和 Voxel Cone Tracing 都属于“体素 GI 缓存”，但数据结构不同：Voxel Cone Tracing 把场景体素化成 mip cache 供 cone 查询；本例把场景压进 32^3 probe/voxel 网格，让低阶球谐光照在邻居 voxel 之间逐帧传播。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer C / LPV radiance volume | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | - | 0:4dXGR8 geometry volume | | Buffer B | buffer | buffer_b.glsl | - | 0:XsXGR8 albedo volume | | Buffer C | buffer | buffer_c.glsl | 0:Buffer A geometry<br>1:Buffer B albedo<br>2:Buffer C self feedback | 0:4sXGR8 radiance volume | | Common | common | common.glsl | - | - | 数据流可以拆成五层： 1. Common 定义 LPV 网格和场景。lpvsize…

**独特亮点**

3D 体素数据可以打包到 2D buffer，需要明确 pack/unpack 规则和 channel layout。；LPV 文档要分清 geometry volume、albedo volume、radiance volume 三类数据。；球谐系数适合存低频漫反射光照，比存大量方向采样数组更省。；复杂 GI shader 的截图验证必须等待足够帧数，并确认 pass 历史没有被重置。；用同一个 SDF 场景同时生成体素缓存和最终 raymarch 画面，可以避免 mesh 资产和 UV 展开。；LPV 很适合做“GI debug view”：单独显示 geometry、albedo、R/G/B radiance channel 和最终采样结果。

**学习动作**

- 在源码中定位“状态纹理布局、寻址与紧凑数据结构”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#467 Wythoff explorer / Wythoff 构造交互探索器、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#986 [SH18] Humanity / 全球尺度生态/气候叙事模拟、#443 Squishy balls / 把简化物理状态写进 feedback buffer

**边界与注意**

- 当前本地样本黑屏，后续需单独调试多 buffer 历史、32^3 打包尺寸和 Buffer C 传播帧数。
- LPV 是低频 diffuse GI，不能表达锐利阴影、镜面反射或高频间接光。
- 光泄漏、体素分辨率不足和边界稳定性是 LPV 的天然问题，不能把它当 path tracing 结果。

### #838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo

- 原站：https://www.shadertoy.com/view/XdcGWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdcGWS-Shader_Rally.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 状态纹理布局、寻址与紧凑数据结构
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、景深、CoC、Bokeh 与镜头采样、运动模糊、重投影与时域屏幕效果、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass buffer 3，image 1；input buffer 7，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个完整的 shader 车辆物理/拉力驾驶 demo。它用缓冲纹理保存刚体和轮胎状态，实时积分悬挂、碰撞、驱动和打滑，再用 raymarch 渲染地形、车辆、轮胎痕迹和后期，支持键盘驾驶与相机控制。

**做法拆解**

### 当前代码阅读 这是多 pass 车辆物理 demo。Buffer A 保存车辆、刚体、轮胎、相机等状态，包含四元数、动量、力、碰撞、悬挂和轮胎力。BodyIntegrate 将力和力矩积分为线动量/角动量，BodyCollideShapeSphere 用球形采样点处理车体与地形碰撞，WheelUpdate 计算悬挂压缩、轮胎接触、驱动力、侧向力和打滑。 Buffer B 更新轮胎轨迹。Buffer C 是 HDR 主场景渲染，包含地形 SDF、车体 SDF、raymarch、阴影、AO、点光、轮胎轨迹和天空；Image pass 再做景深、tonemap、vignette、color grade 和 gamma。它本质上是一个写在 shader 里的小型越野车游戏。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。 学习说明： 一个完整的 shader 车辆物理/拉力驾驶 demo。它用缓冲纹理保存刚体和轮胎状态，实时积分悬挂、碰撞、驱动和打滑，再用 raymarch 渲染地形、车辆、轮胎痕迹和后期，支持键盘驾驶与相机控制。 学习要点： - 多 pass 可把 shader 从“画面程序”扩展成带持久状态的小游戏；Buffer texel 就是状态内存。 - 刚体状态适合拆成位置、四元数、线动量、角动量、轮胎状态和派生矩阵，固定地址读…

**独特亮点**

多 pass 可把 shader 从“画面程序”扩展成带持久状态的小游戏。；刚体状态适合拆成位置、四元数、动量、角动量和派生矩阵。；轮胎模型至少要包含悬挂压缩、接地点速度、驱动力和侧向限制。；物理缓冲和渲染缓冲分离，便于调试车辆行为。

**学习动作**

- 在源码中定位“状态纹理布局、寻址与紧凑数据结构”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#986 [SH18] Humanity / 全球尺度生态/气候叙事模拟、#861 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#467 Wythoff explorer / Wythoff 构造交互探索器、#443 Squishy balls / 把简化物理状态写进 feedback buffer

**边界与注意**

- 代码体量很大，复用前应先拆成物理、地形、渲染和后期模块。
- 本地截图只能说明默认状态，不能验证驾驶手感。
- 车辆物理是 shader hackery，适合演示，不等同于专业车辆模拟。

### #443 Squishy balls / 把简化物理状态写进 feedback buffer

- 原站：https://www.shadertoy.com/view/ltjBzK
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltjBzK-Squishy_balls.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 状态纹理布局、寻址与紧凑数据结构
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：Shader GUI、编辑器与可视化工具、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Squishy balls 是一个把简化物理状态写进 feedback buffer，再用 SDF 变形渲染软球碰撞的 shader。它的价值不只是“几个球在盒子里动”，而是展示了 Shadertoy 中如何用纹理像素保存对象状态，并把状态反馈给下一帧的几何生成。视觉上适合索引为软体球、挤压变形、透明容器、程序物理；算法上适合作为 feedback simulation + raymarch rendering 的紧凑案例。

**做法拆解**

### 当前代码阅读 代码结构为 self-feedback buffer + image，复杂度为 medium。Buffer A 在前两行像小型状态纹理一样保存 5 个球的位置和速度，Image 读取这些状态后做 deformable SDF/raymarch 渲染。 主要技术归类应收敛为：SDF deformation、inverse metaballs、state stored in buffer pixels、simple physics feedback、raymarching、ambient occlusion、soft shadow、PBR-ish shading、transparent container box。 - GLSL 行数：424 - GLSL 字节数：11635 - 主要函数名：calcAO, hash3, iBox, mainImage, map, march, normal, rotx, roty, sbox, shade, shadow, smax, tri, tri3, triNoise3d - bufferReads: 0 - textureSamples: 15 - loops: 8 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 13 - lightingMentions: 6 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image |…

**独特亮点**

用 buffer 的少量像素保存对象状态，适合 Shadertoy 这类没有结构化 uniform 数组更新能力的环境。；物理和渲染拆 pass：Buffer A 只管位置/速度，Image 只管距离场和材质，职责清楚。；用 smax(dm, -d[i]) 这类 smooth maximum 组合方式制造球体之间互相压扁/排斥的“反向 metaball”外形。；简单指数排斥 + 摩擦 + 重力就能产生有生命感的软体运动，不一定需要完整刚体/软体求解器。；外层玻璃盒可以用解析 box intersection 单独处理，不必并入主 SDF 造成材质逻辑混乱。

**学习动作**

- 在源码中定位“状态纹理布局、寻址与紧凑数据结构”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#986 [SH18] Humanity / 全球尺度生态/气候叙事模拟、#861 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#467 Wythoff explorer / Wythoff 构造交互探索器

**边界与注意**

- 作者注释说明 deformable 版本会带来多项式级 SDF 计算增长；球数量扩大后会很快变慢。
- 物理是视觉近似，不是严格体积守恒或稳定软体模拟。
- License 为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，工程复用时要注意非商业和相同方式共享限制。

### #467 Wythoff explorer / Wythoff 构造交互探索器

- 原站：https://www.shadertoy.com/view/Md3yRB
- 深读：[doc](../../../01-深读源文档/逐篇分析/Md3yRB-Wythoff_explorer.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 状态纹理布局、寻址与紧凑数据结构
- 难度与角色：5 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_wythoff_explorer_tool_cc_by_nc_sa）
- 技术标签：鼠标、键盘与交互状态、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个 Wythoff 构造交互探索器。它用 p/q/r 球面三角和反射折叠生成对称多面体，把顶点、边、面和球杆/面片距离函数组合成可 raymarch 的模型，并用多 pass 状态纹理实现可点击 GUI、参数调节和球面图示。

**做法拆解**

### 当前代码阅读 多 pass 交互工具。Common 定义球面三角、投影、GUI 布局和 Wythoff 构造基础。setup_triangle 根据 p/q/r 三个角参数构造球面三角的边平面、顶点和投影矩阵。mirror 和 tile_sphere 把任意球面点通过反射折叠进基本球面三角，这是对称群平铺的核心。 Buffer A 保存 GUI 状态和鼠标交互：p/q/r spinner、顶点位置、距离函数、装饰开关等都会写进状态纹理。Buffer B 做真正的距离场渲染：construct 先把采样点折叠到基本三角，再计算到 polyhedron 顶点、边、面和装饰元素的距离；castRay march；shade 根据材质和面 id 上色。Image pass 从 Buffer B 取渲染结果并叠加 GUI、球面 inset、文字和抗锯齿。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：空间重复、镜像、折叠与分形距离估计、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。 学习说明： 一个 Wythoff 构造交互探索器。它用 p/q/r 球面三角和反射折叠生成对称多面体，把顶点、边、面和球杆/面片距离函数组合成可 raymarch 的模型，并用多 pass 状态纹理实现可点击 GUI、参数调节和球面图示。 学习要点： - 这条是交互式几何探索器，不是某一个静态多面体作品；截图只代表当前 p/q/r 状态。 - setup_t…

**独特亮点**

球面反射折叠可以把对称几何的复杂重复压缩到一个基本三角里计算。；Shadertoy 里可以用 buffer 像素保存 GUI 状态，形成小型交互应用。；几何工具类 shader 应单独分类为“interactive explorer/tool”，不要只按截图里的模型分类。

**学习动作**

- 在源码中定位“状态纹理布局、寻址与紧凑数据结构”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#861 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#986 [SH18] Humanity / 全球尺度生态/气候叙事模拟、#443 Squishy balls / 把简化物理状态写进 feedback buffer

**边界与注意**

- 源码标注 CC BY-NC-SA，公开复用或训练分发需要遵守授权。
- 代码是完整工具，文档后续应拆成球面折叠、距离函数、GUI 状态三份。
- 截图只展示一个默认构造，无法覆盖左侧所有可交互参数空间。

### #329 ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader

- 原站：https://www.shadertoy.com/view/ldtcWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldtcWS-ballpoint_sketch.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 状态纹理布局、寻址与紧凑数据结构
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，texture 5；预览 完整可预览

**为什么读它**

一个粒子笔尖驱动的圆珠笔速写 shader。它让大量粒子沿源图像亮度梯度和法线方向游走，把连续位置连成短线段并在 buffer 中累积，最后叠加纸张噪声与暗角，生成手绘街景草图。

**做法拆解**

### 当前代码阅读 Common 定义 Particle，每个粒子存位置、速度和编号。Buffer B 是笔尖模拟：propagate 从源图像取亮度梯度 getGrad，加入随机扰动，让速度趋向梯度、法线方向和左右偏转；每隔若干帧会重置部分粒子到随机位置。 Buffer A 读取当前粒子和上一批粒子位置，用 sdLine/segDist 把前后位置画成短线段；Buffer C 把这些线段随时间累积并慢慢衰减。Image pass 再把累积墨迹反相、加纸张噪声和暗角，形成圆珠笔纸面效果。 ### 教学拆解建议 - 教学书中可与 watercolor、tripney spears 同列为媒体风格化，但本条主轴是粒子笔迹。 - 可补 pass 图：Buffer B 更新笔尖 -> Buffer A 栅格化线段 -> Buffer C 墨迹累积 -> Image 纸面合成。 - 前端可在源码入口优先展示 Buffer B 的 propagate 和 Buffer A 的 segDist。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：流体、粒子、反应扩散与元胞自动机、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。 学习说明： 一个粒子笔尖驱动的圆珠笔速写 shader。它让大量粒子沿源图像亮度梯度和法线方向游走，把连续位置连成短线段并在 buffer 中累积，最后叠加纸张噪声与暗角，生成手绘街景草图。 学习要点： - 用粒子状态保存“当前笔尖”和“上一笔尖”，能自然生成连…

**独特亮点**

用粒子状态保存“当前笔尖”和“上一笔尖”，能自然生成连续手绘线。；沿图像梯度和梯度法线混合移动，可以让线条贴合轮廓又保留乱笔触。；墨迹累积 buffer 需要缓慢衰减，否则线会越画越满。；最终纸张噪声和 vignette 对“像手画”非常重要。

**学习动作**

- 在源码中定位“状态纹理布局、寻址与紧凑数据结构”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo、#986 [SH18] Humanity / 全球尺度生态/气候叙事模拟、#443 Squishy balls / 把简化物理状态写进 feedback buffer、#861 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0。
- 全屏高粒子数不算快，作者也提示高 PNUM 时性能较重。
- 依赖输入图片/纹理，换源图后效果语义会完全变化。

### #898 ♫ Neuron proximitors / 音频驱动的 GPU 点状态网络

- 原站：https://www.shadertoy.com/view/XlsBDj
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlsBDj-_Neuron_proximitors_.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 状态纹理布局、寻址与紧凑数据结构
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_nearest_neighbor_points）
- 技术标签：粒子状态更新、邻域与屏幕贡献、Hash、伪随机与采样序列、音频纹理、频谱分析与音画映射、Shaping、阈值、Mask 与图层混合、随机采样、跨帧累积与历史有效性
- Pass/Input：pass buffer 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

♫ Neuron proximitors 是一个音频驱动的 GPU 点状态网络。Buffer A 用前 64 行维护点的位置、速度、最近邻目标和音量采样；Image pass 读取这些状态，把点和最近邻线段画成会随音乐触发的发光关系图。它适合作为“buffer 存粒子状态 + 音频控制拓扑连接”的学习案例。

**做法拆解**

### 当前代码阅读 代码结构为 self-feedback buffer + image，复杂度为 medium-high。 主要技术归类为：temporal-feedback: temporal feedback / accumulation；particle-state: GPU buffer point state；audio-reactive: audio / sound reactive；curve-segment: nearest-neighbor line rendering。 - GLSL 行数：127 - GLSL 字节数：3857 - 主要函数名：SqDistancePtSegment, hash12, mainImage - bufferReads: 8 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buf A | buffer | buffer_a.glsl | 0:buffer /media/previz/buffer00.png<br>1:musicstre…

**独特亮点**

用上一帧 buffer 保存点的位置、速度和触发强度，让 fragment shader 形成小型状态系统。；用音频频谱/波形改变连接阈值和发光强度，得到节拍驱动的拓扑变化。；用点到线段距离函数把最近邻关系渲染为细线，比直接画粒子更容易读出结构。；将点状态、最近邻目标和音量采样分别放在固定列里，调试时可以单独显示每个状态通道。；音量越高连接阈值越明显变化，这类映射比直接把音量乘到颜色上更有结构感。

**学习动作**

- 在源码中定位“状态纹理布局、寻址与紧凑数据结构”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#443 Squishy balls / 把简化物理状态写进 feedback buffer、#986 [SH18] Humanity / 全球尺度生态/气候叙事模拟、#861 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#838 Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。
