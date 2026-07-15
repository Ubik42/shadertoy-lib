# 9.1 Buffer 管线、反馈初始化与状态生命周期

[返回教学手册目录](../说明.md)

所属阶段：09 多 Pass、反馈状态与模拟

掌握 pass 依赖、首帧初始化、ping-pong 和历史有效性。

## 学习定位

### 要掌握的概念

- Buffer 管线、反馈初始化与状态生命周期
- 掌握 pass 依赖、首帧初始化、ping-pong 和历史有效性。

### 练习目标

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 多 Pass 与反馈分层读法

多 pass 章节必须先画 pass 图。先确认每个 buffer 存什么，再看最终画面如何消费这些状态：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 算法工具 pass | #683 Jump Flooding | 用多轮 buffer 传播距离/最近点，理解算法 pass 不一定直接画最终画面。 |
| 反馈视觉 | #562 Sinking、#827 Neuron proximitors | 上一帧纹理、衰减、注入和扰动如何制造残影、流动或神经网络感。 |
| 光照传播 | #198 Screen Space Horizon GI、#421 Radiance Cascades、#220 Radiance Cascades 3D、#423 Light Propagation Volume | screen-space horizon、2D cascade、3D surface probe 和体素光照如何被缓存、更新和查询；Screen Space Horizon GI 要看 G-buffer、bitmask 与 temporal denoise，3D Radiance Cascades 要看 surface atlas、hit distance 和 visibility-weighted merge，LPV 要看 geometry volume、albedo volume 和 RGB SH radiance 三段 buffer。 |
| 昂贵场预计算 | #692 Desert Passage II、#518 Fractal Explorer Multi-res. | 把复杂距离、分形或表面函数提前放进 buffer/cubemap，最终 pass 降成本。 |
| 路径追踪降噪 | #404 LEGO Denoising、#942 Reservoir sampling | 采样历史、重投影、储层/滤波和画面稳定性的工程取舍。 |

一个多 pass shader 的学习记录应该写清楚：pass 名称、分辨率、输入输出、初始化条件、是否读取上一帧、哪些像素是状态、哪些像素只是颜色。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #26 Biological Particles / 高度压缩的多缓冲生态模拟 | 已深读，已有二次复查记录（reviewed_visual_and_code_simulation） | Biological Particles 是一个高度压缩的多缓冲生态模拟。它通过 feedback buffer 把“速度场、粒子传播、激素扩散、受力反馈”串成闭环，因此视觉会从自由粒子演化出类似细胞群落的竞争边界。知识库里应把它标成 s… | [doc](../../../01-深读源文档/逐篇分析/3tBGzh-Biological_Particles.md) |
| #563 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_one_sample_blur_feedback_runtime_issue_cc_by_nc_sa_3） | One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffe… | [doc](../../../01-深读源文档/逐篇分析/MsdGD2-One_Sample_Blur.md) |
| #514 physics engine / 在 Shadertoy buffer 中实现的刚体方块物理引擎 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个在 Shadertoy buffer 中实现的刚体方块物理引擎。它用 texture 像素存 cube 的位置、四元数、速度、角速度、碰撞点、分离平面和约束力，通过 Verlet/约束求解、摩擦锥和排斥力模拟 16 个立方体的碰撞堆叠… | [doc](../../../01-深读源文档/逐篇分析/MdXBD8-physics_engine.md) |
| #540 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本 | 已深读，已有二次复查记录（reviewed_visual_and_code_feedback_simulation） | Visualizing Curl Noise 是一个“curl 场驱动坐标反馈”的视觉化样本。它不是 Navier-Stokes 流体，而是用 procedural noise 的二维 curl 推动上一帧纹理做 domain warp，… | [doc](../../../01-深读源文档/逐篇分析/mlsSWH-Visualizing_Curl_Noise.md) |
| #749 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_lattice_boltzmann_fluid_field_visualization） | 一个基于格子 Boltzmann 思路的二维流体 shader。它用四通道存储上下左右方向的分布，通过压力梯度、速度回溯、边界交换和粘性混合推进流场，再让坐标场随流体变形输入图像，最后用法线高光和 glow 可视化。 | [doc](../../../01-深读源文档/逐篇分析/WdyGzy-Lattice_Boltzmann_.md) |
| #484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个基于海陆图和简化气压模型的全球风场 shader。它先按纬度、海陆和季节生成平均海平面气压，再通过模糊、压力梯度和 Coriolis 项得到风向量，最后用流线把全球环流可视化到世界地图上。 | [doc](../../../01-深读源文档/逐篇分析/MdGBWG-Global_Wind_Circulation.md) |
| #227 Curling Smoke / curl noise 反馈烟雾 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 curl noise 反馈烟雾 shader。它用 gyroid 噪声的有限差分生成卷曲速度场，从上一帧反向采样 advect 颜色，并在最终 pass 中用邻域差分给烟雾加方向光。 | [doc](../../../01-深读源文档/逐篇分析/cl23Wt-Curling_Smoke.md) |
| #279 Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader。它把整屏像素映射成链上粒子，Buffer A 更新粒子位置，Buffer B 把粒子链栅格化成线条和心形约束，Image 再加入纸纹理、彩色墨线和阴影。 | [doc](../../../01-深读源文档/逐篇分析/fsjyR3-Lover.md) |

### 横向比较顺序

- 反馈纹理与状态生命周期：12 个。先读 #563 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#908 maze worms / graffitis 3c / 极简 feedback automata shader、#837 strange fluid / 反馈采样式“怪流体” shader，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 网格模拟与固定子步求解：2 个。先读 #227 Curling Smoke / curl noise 反馈烟雾 shader、#749 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。
- Hash、噪声与多频程序信号：1 个。先读 #540 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 空间折叠与分形距离估计：1 个。先读 #87 The cubitree / 分形方块树 raymarch，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- 粒子状态、邻域与屏幕贡献：1 个。先读 #139 Sinuous / 用粒子和反馈伪装流体的多 pass shader，比较状态变量打包、更新方程、边界条件、稳定性控制和可视化 pass 如何分离。

本章学习目标：掌握 pass 依赖、首帧初始化、ping-pong 和历史有效性。

## 本章技术分布

- Shader 数量：18
- 难度范围：2-5
- 角色结构：核心 10，参考 3，进阶 2，案例 1，封顶 1，教程 1
- 预览能力：完整可预览 18
- 整理质量：初次深读 18，二次复查 18，二次审计候选 18

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 粒子状态更新、邻域与屏幕贡献 | 4 |
| 反向平流、反馈拖尾与自平流场 | 3 |
| 卷积、模糊、Bloom 与邻域核 | 3 |
| 流体压力、散度、旋度与固定子步 | 3 |
| 状态纹理布局、寻址与紧凑数据结构 | 3 |
| Hash、伪随机与采样序列 | 3 |
| Domain Warp、湍流与嵌套噪声 | 2 |
| fBM、Ridged 与多频分形信号 | 2 |
| SDF 基元与距离函数语义 | 2 |
| 材质载荷、对象装配与复杂 Map 查询 | 1 |
| 固定反弹路径追踪与材质散射 | 1 |
| 镜面反射、环境贴图与二次射线 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 反馈纹理与状态生命周期（12）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 粒子状态更新、邻域与屏幕贡献、Hash、伪随机与采样序列、状态纹理布局、寻址与紧凑数据结构。 本章目标仍然是：掌握 pass 依赖、首帧初始化、ping-pong 和历史有效性。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #563 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | 2 | 教程 | 采样 texel 角点可以借助 bilinear filtering 免费得到 2x2 平均。；用 feedback buffer 重复应用同一个廉价操作，可以累积出更强的 bl… |
| #908 maze worms / graffitis 3c / 极简 feedback automata shader | 3 | 核心 | 用少量像素当作状态内存，可以在纯 shader 里维护 agent 位置、方向和生命周期。；自反馈 buffer 同时承担“世界占用图”和“可视输出”，适合做生长/绘画类模拟。；… |
| #837 strange fluid / 反馈采样式“怪流体” shader | 3 | 核心 | 不需要完整流体方程，自反馈采样也能生成强烈的流动错觉。；把当前标量值作为采样偏移，会自然产生非线性扭曲和细胞边界。；鼠标输入适合初始化或扰动这类反馈系统。 |
| #735 Sand Rain / 反馈 buffer 粒子雨 shader | 4 | 核心 | Shadertoy 没有粒子数组时，可把每个粒子存在 buffer 像素里，用上一帧反馈推进状态。；“反向查找到达者”可以避免多个粒子直接写同一目标像素的问题，但会丢弃冲突粒子。… |
| #602 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader | 3 | 核心 | feedback buffer 很适合做拖影、下沉、流体感和能量残留。；多层 star field 可用尺度/时间错位模拟深度移动。；中心光源可叠加角向噪声，避免圆形 glow … |
| #305 Interactive Shoal of fish / 交互式二维鱼群 shader | 4 | 核心 | 多 agent 状态可以直接存进缓冲纹理，每个像素/texel 对应一个个体。；鱼群、鸟群、粒子群都可从“避让 + 对齐 + 聚合”规则开始。；行为模拟和绘制拆分后，视觉形状可以… |

### 网格模拟与固定子步求解（2）

合并读法：这一组重点看射线如何跨 cell 前进：cell id、下一边界距离、步进方向和局部命中信息，比最终方块外观更重要。 共享技术主要是 反向平流、反馈拖尾与自平流场、镜面反射、环境贴图与二次射线、流体压力、散度、旋度与固定子步。 本章目标仍然是：掌握 pass 依赖、首帧初始化、ping-pong 和历史有效性。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #227 Curling Smoke / curl noise 反馈烟雾 shader | 4 | 核心 | curl noise 可以由标量噪声的二维偏导组合得到，适合做不会快速塌缩的烟雾流线。；反馈 buffer 的边界持续注入颜色，可以让画面长期保持活性。；对流体标量场做邻域差分可… |
| #749 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader | 5 | 进阶 | vec4 可以分别存储四个方向的流体分布，用差值得到速度。；坐标场随流体一起推进后，可用来扭曲任意输入图像或纹理。；对二维标量/颜色场做邻域差分估算法线，可以快速生成液体高光。；… |

## 案例详解

### #26 Biological Particles / 高度压缩的多缓冲生态模拟

- 原站：https://www.shadertoy.com/view/3tBGzh
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tBGzh-Biological_Particles.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simulation）
- 技术标签：流体压力、散度、旋度与固定子步、粒子状态更新、邻域与屏幕贡献
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 20；预览 完整可预览

**为什么读它**

Biological Particles 是一个高度压缩的多缓冲生态模拟。它通过 feedback buffer 把“速度场、粒子传播、激素扩散、受力反馈”串成闭环，因此视觉会从自由粒子演化出类似细胞群落的竞争边界。知识库里应把它标成 simulation，而不是普通粒子特效。

**做法拆解**

### 当前代码阅读 代码结构为四个 feedback buffer + Image，复杂度为 high。代码行数很短，但 pass 之间互相读取上一帧状态，实际行为来自迭代反馈。 主要技术归类为：multi-buffer simulation、fluid velocity field、particle nearest-site propagation、trail cloning、multi-channel hormone diffusion、two-pass Gaussian blur、reaction/competition visual、mouse reset/seed、no external media。 - GLSL 行数：149 - GLSL 字节数：4227 - 主要函数名：T, hash, mainImage, swap - bufferReads: 0 - textureSamples: 6 - loops: 2 - noiseMentions: 7 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer …

**独特亮点**

多 buffer 不一定需要长代码；只要每个 pass 保存清晰状态，就能形成复杂迭代系统。；用最近站点传播维护粒子归属区域，能自然得到 Voronoi-like 的细胞边界。；将粒子 id hash 成四通道 signature，再让扩散场反向影响速度，是模拟“个体差异/群落竞争”的简洁办法。；横向/纵向两 pass Gaussian blur 比单 pass 大核 blur 更适合 Shadertoy 反馈模拟。；鼠标重置 seed 对调试很有用，适合本地预览器暴露为“重新播种”按钮。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#139 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#227 Curling Smoke / curl noise 反馈烟雾 shader、#279 Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader

**边界与注意**

- 对 feedback 顺序和 buffer 精度非常敏感；如果本地渲染器 pass 顺序或 ping-pong 处理不一致，效果会完全不同。
- 没有真实生物学模型，hormone/selection 是视觉和动力学隐喻。
- 图像可读性依赖时间演化；单张缩略图不能体现吞并、扩散和群落竞争过程。

### #563 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader

- 原站：https://www.shadertoy.com/view/MsdGD2
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsdGD2-One_Sample_Blur.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_one_sample_blur_feedback_runtime_issue_cc_by_nc_sa_3）
- 技术标签：卷积、模糊、Bloom 与邻域核
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffer 重复应用 blur。当前本地 viewer 截图未能正确表现预期画面，但源码路径清楚，适合学习低采样数后处理和 buffer 反馈。

**做法拆解**

### 当前代码阅读 包含 Buffer A 和 Image 两个 pass。Buffer A 的核心技巧是只做一次 textureLod 采样，但采样位置放在 texel 角点附近，让 GPU 的 bilinear filtering 自动平均相邻 2x2 texel。vec2 s = vec2(float(iFrame&1))-0.5 在 -0.5 和 +0.5 之间交替，让每帧采样角点发生变化，从而不断扩散 blur。 Buffer A 在 iFrame == 0 时用 createTexture 生成初始图像。createTexture 本身是 Mandelbrot/Julia 风格的迭代图案生成器，用 80 次复平面迭代和多个距离最小值构造有细节的源图。后续帧则从自己的上一帧 buffer 采样，形成重复 box blur。 Image pass 很薄，只用 texelFetch(iChannel0, ivec2(fragCoord), 0) 把 Buffer A 复制到屏幕。真正的技术点全部在 Buffer A 和 buffer feedback。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 2，定位：教程样本。 学习说明： One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价…

**独特亮点**

采样 texel 角点可以借助 bilinear filtering 免费得到 2x2 平均。；用 feedback buffer 重复应用同一个廉价操作，可以累积出更强的 blur。；初始化图像和反馈更新放在同一个 Buffer pass 里，iFrame==0 负责 seed。；Image pass 只做最终显示，便于把调试重点集中到 Buffer pass。；做本地 renderer 验证时，feedback shader 要专门检查 iFrame、buffer 尺寸和 sampler filter。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#87 The cubitree / 分形方块树 raymarch、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader

**边界与注意**

- 当前本地截图是白屏状结果，说明本地渲染链路对这个反馈案例仍需排查。
- 这个技巧依赖线性过滤和准确的 texel 坐标，移植到不同纹理尺寸或 WebGL 设置时要复核。
- 它演示的是 box blur 思路，不是高质量可控半径的 Gaussian blur。

### #514 physics engine / 在 Shadertoy buffer 中实现的刚体方块物理引擎

- 原站：https://www.shadertoy.com/view/MdXBD8
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdXBD8-physics_engine.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：状态纹理布局、寻址与紧凑数据结构
- Pass/Input：pass buffer 4，image 1；input buffer 14，texture 1；预览 完整可预览

**为什么读它**

一个在 Shadertoy buffer 中实现的刚体方块物理引擎。它用 texture 像素存 cube 的位置、四元数、速度、角速度、碰撞点、分离平面和约束力，通过 Verlet/约束求解、摩擦锥和排斥力模拟 16 个立方体的碰撞堆叠，再用平面相交渲染方块。

**做法拆解**

### 当前代码阅读 这是四个 buffer 加 Image 的状态模拟。Image 顶部注释已经给出算法说明：Buffer A 为每对 cube 分配 12x4 像素，计算最多 48 个碰撞点；右侧还存 30 种候选分离平面，包括边-边叉乘和平面-顶点情况。Buffer B 从 A 中选择最佳分离平面，同时把上一帧 C 的力作为初值更新速度和角速度。Buffer C 对每个碰撞点计算放松相对速度所需的力，并把切向力限制在 friction cone 中。Buffer D 把力施加到速度/角速度，加入穿透排斥力，更新位置、四元数旋转和重力。 渲染端 Image 反而很直接：没有 raymarch，而是对每个 cube 的六个平面做 ray-box intersection，选最近面，按法线做天空光、太阳光、阴影检查和 Fresnel 反射。截图中的方块位置来自模拟 buffer，不是手写动画。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、相机射线与解析几何求交。难度 5，定位：参考样本。 学习说明： 一个在 Shadertoy buffer 中实现的刚体方块物理引擎。它用 texture 像素存 cube 的位置、四元数、速度、角速度、碰撞点、分离平面和约束力，通过 Verlet/约束求解、摩擦锥和排斥力模拟 16 个立方体的碰撞堆叠，再用平面相交渲染方块。 学习要点： - 多 buffer 可以当作小型 compute texture 使用，把每个物体/碰撞对映射到固定像素区…

**独特亮点**

多 buffer 可以当作小型 compute texture 使用，把每个物体/碰撞对映射到固定像素区域。；刚体碰撞要同时存 collision points 和 separating plane，后续解力和穿透修正才有依据。；渲染不必复杂；对物理 shader，状态布局和约束求解比画面材质更重要。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#139 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#749 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#227 Curling Smoke / curl noise 反馈烟雾 shader

**边界与注意**

- 作者说明不同 GPU 上结果会不同，且没有 compute shader 时很难完全消除弹性。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #540 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本

- 原站：https://www.shadertoy.com/view/mlsSWH
- 深读：[doc](../../../01-深读源文档/逐篇分析/mlsSWH-Visualizing_Curl_Noise.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：4 / 核心，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_feedback_simulation）
- 技术标签：Domain Warp、湍流与嵌套噪声、fBM、Ridged 与多频分形信号
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

Visualizing Curl Noise 是一个“curl 场驱动坐标反馈”的视觉化样本。它不是 Navier-Stokes 流体，而是用 procedural noise 的二维 curl 推动上一帧纹理做 domain warp，再把结果当高度图打光。适合作为学习 curl noise、反馈积分、bump/curvature shading 的条目。

**做法拆解**

### 当前代码阅读 代码结构为 self-feedback Buffer A + Image，复杂度为 medium。Buffer A 生成并积分被 curl 场扭曲的颜色纹理，Image 把该纹理当高度图做法线、曲率和电影式红蓝补光。 主要技术归类为：curl noise、procedural fBm、domain warping、feedback integration、height-to-normal bump mapping、curvature shading、blue-noise jittered sampling、colored rim/highlight lighting。 - GLSL 行数：387 - GLSL 字节数：13968 - 主要函数名：fBm, flow, getHeight, hash33, mainImage, rot2, tetraNoise, tx2D - bufferReads: 0 - textureSamples: 9 - loops: 1 - noiseMentions: 34 - raymarchMentions: 1 - sdfMentions: 0 - lightingMentions: 3 - derivativeMentions: 5 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png<br>1:texture /media/a/…

**独特亮点**

对标量噪声场做中心差分，再用 vec2(dy, -dx) 得到二维 curl，可以快速得到涡旋式流向。；用 feedback buffer 积分坐标变形，比单帧 warp 更容易形成长丝带和历史轨迹。；把反馈纹理当高度图二次打光，可以把平面纹理做成浮雕材质。；用 blue-noise/随机纹理扰动高度采样距离，可以减少规则采样带来的条纹。；曲率项 center*4-neighborSum 是低成本强化沟壑/脊线的办法。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#227 Curling Smoke / curl noise 反馈烟雾 shader、#279 Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader、#26 Biological Particles / 高度压缩的多缓冲生态模拟、#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader

**边界与注意**

- 视觉上像流体，但没有速度/压力守恒，不能当物理解算参考。
- 强依赖上一帧 feedback；静态首帧不能代表最终形态，需要运行若干帧后观察。
- Image 的随机纹理输入只是辅助采样抖动，不是主要视觉来源。

### #749 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader

- 原站：https://www.shadertoy.com/view/WdyGzy
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdyGzy-Lattice_Boltzmann_.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：5 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_lattice_boltzmann_fluid_field_visualization）
- 技术标签：反向平流、反馈拖尾与自平流场、镜面反射、环境贴图与二次射线
- Pass/Input：pass buffer 4，image 1；input buffer 8，texture 1；预览 完整可预览

**为什么读它**

一个基于格子 Boltzmann 思路的二维流体 shader。它用四通道存储上下左右方向的分布，通过压力梯度、速度回溯、边界交换和粘性混合推进流场，再让坐标场随流体变形输入图像，最后用法线高光和 glow 可视化。

**做法拆解**

### 当前代码阅读 Buffer A 是流体演化核心。每个像素的 vec4 表示四个方向上的能量或分布，v 从左右/上下差值得到速度，p 求平均得到压力。A(U) 先按速度回溯坐标再取样，相当于做半拉格朗日式平流；随后根据上下左右邻居的压力梯度更新四个方向的能量，并加入边界、粘性混合和重力偏置。 Buffer D 保存随流体移动的坐标场，初始值为屏幕坐标，之后同样随速度回溯并受邻域能量交换影响。Buffer B 用 Buffer D 去采样一张输入图，形成被流体扭曲的图像；Buffer C 根据 Buffer B 的邻域差分估算法线并做高光照明。Image pass 再做一个小范围的 lens flare / glow 合成，输出最终抽象流体。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 5，定位：进阶样本。 学习说明： 一个基于格子 Boltzmann 思路的二维流体 shader。它用四通道存储上下左右方向的分布，通过压力梯度、速度回溯、边界交换和粘性混合推进流场，再让坐标场随流体变形输入图像，最后用法线高光和 glow 可视化。 学习要点： - Buffer A 的 vec4 分别保存左右上下四个方向分布，v() 用方向差得到速度，p() 用平均值得到压力。 - A(U) 根据速度回溯取样，再用邻居压力梯度、方向交换、粘性混合和边界条件更新分布。 - Buffer D 维护随流体移动的坐标场，Bu…

**独特亮点**

vec4 可以分别存储四个方向的流体分布，用差值得到速度。；坐标场随流体一起推进后，可用来扭曲任意输入图像或纹理。；对二维标量/颜色场做邻域差分估算法线，可以快速生成液体高光。；鼠标重置或注入区域适合作为流体实验的交互入口。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#227 Curling Smoke / curl noise 反馈烟雾 shader、#139 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#602 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader

**边界与注意**

- 这是视觉化的格子 Boltzmann 近似，不是严格工程流体求解器。
- 参数和边界条件偏艺术调试，稳定性依赖分辨率与时间步。
- 当前输出偏抽象，需要额外配色/材质设计才能变成具体水、烟或墨水。

### #484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader

- 原站：https://www.shadertoy.com/view/MdGBWG
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdGBWG-Global_Wind_Circulation.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：粒子状态更新、邻域与屏幕贡献、Hash、伪随机与采样序列
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 7；预览 完整可预览

**为什么读它**

一个基于海陆图和简化气压模型的全球风场 shader。它先按纬度、海陆和季节生成平均海平面气压，再通过模糊、压力梯度和 Coriolis 项得到风向量，最后用流线把全球环流可视化到世界地图上。

**做法拆解**

### 当前代码阅读 Buffer A 存储 1-bit 海陆地图，数据由压缩位图和调色板解码。Buffer B 在一张 buffer 的四个象限中依次计算四个 pass：mslp 按纬度和海陆生成平均海平面气压及季节变化项，pass1 做水平高斯模糊，pass2 做垂直模糊，pass3 根据 iTime 模拟月份生成时间相关气压，pass4 从相邻气压差得到梯度，并加入随纬度变化的 Coriolis 项得到风向量。 Buffer C 使用 getVelocity 和 getPosition 对粒子/流线做反复推进，让风流线能沿向量场运动。Image pass 再把海陆图、气压/风线和地图轮廓合成，支持原始矩形投影，也预留了 Mollweide 投影开关。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、星空、星云、行星与宇宙尺度。难度 5，定位：参考样本。 学习说明： 一个基于海陆图和简化气压模型的全球风场 shader。它先按纬度、海陆和季节生成平均海平面气压，再通过模糊、压力梯度和 Coriolis 项得到风向量，最后用流线把全球环流可视化到世界地图上。 学习要点： - 可把一个 buffer 切成四个象限，在同一纹理中缓存多个中间场。 - 从压力场的邻域差分生成风向，再加纬度相关 Coriolis 项，是轻量气候可视化的核心。 - 海陆图可压缩进 shader 数据，避免外部纹理依赖。 - 流线/粒子位置单独缓存，能把静态向量场变成动态…

**独特亮点**

可把一个 buffer 切成四个象限，在同一纹理中缓存多个中间场。；从压力场的邻域差分生成风向，再加纬度相关 Coriolis 项，是轻量气候可视化的核心。；海陆图可压缩进 shader 数据，避免外部纹理依赖。；流线/粒子位置单独缓存，能把静态向量场变成动态风场。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#602 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader、#139 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#26 Biological Particles / 高度压缩的多缓冲生态模拟、#749 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader

**边界与注意**

- 这是简化气候模型，不是数值天气预报。
- Common 中包含 Hash without Sine 的 CC BY-SA 4.0 来源，复用时要保留对应来源。
- 地图分辨率是 2.5 度级别，海岸线和局地风都很粗略。

### #227 Curling Smoke / curl noise 反馈烟雾 shader

- 原站：https://www.shadertoy.com/view/cl23Wt
- 深读：[doc](../../../01-深读源文档/逐篇分析/cl23Wt-Curling_Smoke.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：反向平流、反馈拖尾与自平流场、Domain Warp、湍流与嵌套噪声、云、烟、雾的多尺度密度场、流体压力、散度、旋度与固定子步
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个 curl noise 反馈烟雾 shader。它用 gyroid 噪声的有限差分生成卷曲速度场，从上一帧反向采样 advect 颜色，并在最终 pass 中用邻域差分给烟雾加方向光。

**做法拆解**

### 当前代码阅读 两 pass。Buffer A 是反馈流场，Image pass 负责把反馈结果做简单法线式 shading。 Buffer A 用 gyroid(p)=dot(sin(p),cos(p.yzx)) 构造三维噪声，noise 以 6 到 8 个 octave 叠加绝对值 gyroid。随后对噪声做有限差分：x = noise(pos+e.yxy)-noise(pos-e.yxy)，y = noise(pos+e.xyy)-noise(pos-e.xyy)，组合成 curl = vec2(x,-y)，得到无散度感的卷曲速度场。 除了 curl，代码还叠加一个从中心向外/向内振荡的径向力 -normalize(p)*sin(iTime*2.-length(p)*6.)。当前像素从上一帧 iChannel0 的偏移位置采样，形成持续 advection。边缘像素和首帧负责注入新颜色，颜色来自 IQ palette 风格的余弦调色。 Image pass 从 Buffer A 采样颜色，再用蓝噪声纹理扰动采样半径，比较邻近红通道生成近似 normal。dot(normal, normalize(vec3(0,1,1))) 给烟雾加了一层方向性明暗，所以输出不是单纯显示 buffer，而是带有浅浮雕感的流体纹理。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、云、雾、烟与体积积分。难度 4，定位：核心样本。 学习说明： 一个 curl …

**独特亮点**

curl noise 可以由标量噪声的二维偏导组合得到，适合做不会快速塌缩的烟雾流线。；反馈 buffer 的边界持续注入颜色，可以让画面长期保持活性。；对流体标量场做邻域差分可快速得到假 normal，用很低成本增加体积感。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#139 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#26 Biological Particles / 高度压缩的多缓冲生态模拟、#749 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader、#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader

**边界与注意**

- 这是视觉流场，不解 Navier-Stokes，也没有真实压力投影。
- 图案长期依赖 feedback，单帧截图只能代表当前累计状态。

### #279 Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader

- 原站：https://www.shadertoy.com/view/fsjyR3
- 深读：[doc](../../../01-深读源文档/逐篇分析/fsjyR3-Lover.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：5 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：粒子状态更新、邻域与屏幕贡献、fBM、Ridged 与多频分形信号
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 14；预览 完整可预览

**为什么读它**

一个用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader。它把整屏像素映射成链上粒子，Buffer A 更新粒子位置，Buffer B 把粒子链栅格化成线条和心形约束，Image 再加入纸纹理、彩色墨线和阴影。

**做法拆解**

### 当前代码阅读 六 pass：Common 定义宏、坐标索引、Gaussian 权重、heart mask、线段距离、hash/noise/fbm 和梯度；Buffer A 存一串点的状态；Buffer B 做最近点/线段覆盖；Buffer C/D 是中间 buffer 转发；Image 合成纸面和线条。 Buffer A 把每个像素索引当成一条长链上的点，_12/_21 在像素坐标和线性 id 之间转换。每个点受相邻若干链点的 Gaussian 弹力、Buffer D 中心形/距离场的排斥力影响，再更新速度 zw 和位置 xy。Buffer B 通过局部传播寻找每个屏幕像素最近的链点 id，并计算与前后点线段的距离，得到线条 mask；同时用 heart(U) 从 mask 中扣出纸心影响。Image 根据 Buffer B 的最近点 id 给线条上色，用 fbm 梯度做纸纹理，再沿竖直方向采样多次线条 mask 做阴影/压痕。 ### 教学拆解建议 - 教学书中可和 ballpoint sketch 对比：两者都是线条，但一个是图像梯度笔尖，一个是链式粒子曲线。 - 前端预览应允许跳到更晚时间，避免只看到未收敛的早期线条。 - 可补 pass 图：Buffer A 链点状态 -> Buffer B 最近线段 -> C/D 传播 -> Image 纸面合成。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调…

**独特亮点**

Shadertoy 可以把每个像素当作一个粒子，利用 _12/_21 做粒子 id 映射。；线条渲染可先求最近链点，再用前后点线段距离重建连续 stroke。；反馈模拟和最终纸面 shading 应分 pass，方便形成延迟/残影质感。；心形或任意 mask 可以作为力场，而不只是最终遮罩。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#26 Biological Particles / 高度压缩的多缓冲生态模拟、#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#139 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#540 Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本

**边界与注意**

- 作品时间依赖强，短 settle 截图只看到演化阶段。
- 多 buffer 粒子链对分辨率敏感，改变分辨率会改变粒子数量和动态。
- 算法是视觉模拟，不是稳定的物理绳/纸张求解器。

### #305 Interactive Shoal of fish / 交互式二维鱼群 shader

- 原站：https://www.shadertoy.com/view/ldd3DB
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldd3DB-Interactive_Shoal_of_fish.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Hash、伪随机与采样序列
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个交互式二维鱼群 shader。它用 Buffer A 为每条鱼保存位置和速度，通过鼠标排斥和鱼之间的局部规则更新运动，再用简单 SDF 鱼形在 Image pass 中绘制白色鱼群。

**做法拆解**

### 当前代码阅读 Common 里定义基础常量，Buffer A 保存每条鱼的位置和速度。每个鱼对应一格或一行纹理数据，Fish(i) 从缓冲读取状态。更新时先处理鼠标排斥力，再遍历其他鱼，根据距离做近距离避让、方向调整或聚合倾向，最后写回新的位置/速度。 Image pass 负责绘制。sdFish(i,p,a) 用一个简单二维距离场画鱼体，mainImage 遍历全部鱼，把每条鱼按其位置和朝向叠到画面上。它是典型的“Buffer 保存 agent 状态，Image 只负责可视化”的多 pass 小型群体系统。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿。难度 4，定位：核心样本。 学习说明： 一个交互式二维鱼群 shader。它用 Buffer A 为每条鱼保存位置和速度，通过鼠标排斥和鱼之间的局部规则更新运动，再用简单 SDF 鱼形在 Image pass 中绘制白色鱼群。 学习要点： - 多 agent 状态可以直接存进缓冲纹理，每条鱼占一个 texel，xy 存位置、zw 存速度。 - Buffer A 负责持久状态更新，Image pass 只读取状态并绘制鱼形，这种拆分比把行为和绘制混在一起更容易调试。 - 鼠标排斥、边界回拉、邻居吸引/分离组合成基础群游行为；它不追求完整物理，而追求稳定、可读的群体运动。 - 速度和加速度 clamp 是保持系统稳定的关键；全鱼遍历是 O(N^2)，适合小规模演…

**独特亮点**

多 agent 状态可以直接存进缓冲纹理，每个像素/texel 对应一个个体。；鱼群、鸟群、粒子群都可从“避让 + 对齐 + 聚合”规则开始。；行为模拟和绘制拆分后，视觉形状可以随时替换。；鼠标力场是测试群体交互最简单有效的入口。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#602 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader、#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#139 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#26 Biological Particles / 高度压缩的多缓冲生态模拟

**边界与注意**

- 鱼形和背景非常简化，不表现真实水体或生物细节。
- 个体数量受循环和缓冲布局限制，规模不宜过大。
- 当前规则偏示范性质，不是完整 boids 物理实现。

### #87 The cubitree / 分形方块树 raymarch

- 原站：https://www.shadertoy.com/view/4dXSzn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dXSzn-The_cubitree.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_feedback_fractal_cubes_restricted）
- 技术标签：卷积、模糊、Bloom 与邻域核、镜像、极坐标折叠与万花筒对称、SDF 基元与距离函数语义、Mandelbox、Mandelbulb 与分形距离估计、距离场重复、格元实例化与局部坐标
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个分形方块树 raymarch。Buffer A 用镜像、旋转和 15 次 box 迭代构造对称枝条，并与上一帧混合形成拖影；Image pass 用 mipmap bloom、暗角和幂次调色强化强背光的能量感。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的反馈后处理 shader。Buffer A 做主 raymarch。map() 先对空间反复 abs() 镜像，再按固定轴旋转，形成对称分形空间；随后循环 15 次，每次平移、旋转并放置一个随 impulsTime 脉冲变化尺寸的 box，最后再加一个 sphere。ill 全局变量记录当前最近 box 的发光强度，用于后续着色。 raymarche() 只做 42 步距离场推进，normal() 差分法线，ambiantOcclusion() 做 6 步 AO。shade() 使用天空色、方向光、ill 发光项、AO 和雾化混合。Buffer A 在输出时还与上一帧 texture(iChannel0,q) 按 0.8 混合，所以主体有时间拖影/累积感，并通过 jitter 减少锯齿。 Image pass 读取 Buffer A，做高对比幂次调色、IQ 风格 vignette，以及基于 mipmap 的 cheap bloom：textureLod() 读取多个 mip level，把亮部扩散出来。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buf A | buffer | buffer_a.glsl | 0:buffer self-feedback | 0:4dXGR8 | ### 教学拆解建议 - 做关闭 fee…

**独特亮点**

abs() 镜像 + 旋转 + 重复放置 box 是快速生成对称分形物体的基本套路。；在 map() 中记录命中对象的辅助量，可用于把距离场和发光/材质绑定。；self-feedback 混合可以给静态 raymarch 物体增加时间残影和柔化。；mipmap bloom 是很便宜的亮部扩散方案，适合 Shadertoy 后处理。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#563 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader

**边界与注意**

- 许可为 CC BY-NC-SA 3.0，不适合商业直接复用。
- feedback 混合会让首帧和快速切视角时有历史残留。
- 几何语义是抽象“树”，不是真实植物结构。

### #139 Sinuous / 用粒子和反馈伪装流体的多 pass shader

- 原站：https://www.shadertoy.com/view/4sGSDw
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sGSDw-Sinuous.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sinuous_fake_fluid_particles_cc_by_nc_sa）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、粒子状态更新、邻域与屏幕贡献、反向平流、反馈拖尾与自平流场、流体压力、散度、旋度与固定子步
- Pass/Input：pass buffer 2，image 1；input buffer 4，texture 1；预览 完整可预览

**为什么读它**

一个用粒子和反馈伪装流体的多 pass shader。Buffer A 在平滑噪声角度场中更新粒子速度和位置；Buffer B 遍历粒子绘制亮点，并把上一帧结果衰减反馈成拖尾；Image pass 做最终反相调色，形成浅底青绿色的丝状流线。

**做法拆解**

### 当前代码阅读 三 pass：Buffer A 维护粒子速度和位置，Buffer B 渲染轨迹并做反馈，Image pass 做最终反相/调色。Buffer A 的关键是 fbm 和 update：它用平滑噪声生成一个角度场 nn，再把粒子速度缓慢混向 vec2(cos(nn), sin(nn))*1.5。作者注释里说明，只要角度场平滑，用单位方向向量场就能做出类似无散度流体的运动。 Buffer A 把速度存前 30 行，把位置存后 30 行，并用 iFrame 周期性重置一批初始状态。Buffer B 的 drawParticles 遍历约 500 个粒子，在当前屏幕像素到粒子位置的距离上生成亮度；同时读取上一帧 Buffer B，做反相和衰减反馈，形成连续拖尾。Image pass 再把 Buffer B 结果做一次随 y 和时间变化的反相混合。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。 学习说明： 一个用粒子和反馈伪装流体的多 pass shader。Buffer A 在平滑噪声角度场中更新粒子速度和位置；Buffer B 遍历粒子绘制亮点，并把上一帧结果衰减反馈成拖尾；Image pass 做最终反相调色，形成浅底青绿色的丝状流线。 学习要点： - 平滑标量噪声可以转成角度，再生成单位向量场，作为便宜的流体感速度场。 - 粒子位置/速度分行存储在 buffer 里，是 Shadertoy 粒子系统的常…

**独特亮点**

平滑标量噪声可以转成角度，再生成单位向量场，作为便宜的流体感速度场。；粒子位置/速度分行存储在 buffer 里，是 Shadertoy 粒子系统的常见结构。；绘制时多粒子距离场叠加，再加历史帧反馈，能得到连续丝线而不是离散点。；周期性重置粒子可防止所有粒子最终陷入死区。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#227 Curling Smoke / curl noise 反馈烟雾 shader、#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#26 Biological Particles / 高度压缩的多缓冲生态模拟、#602 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不能直接进入可训练/商用语料。
- 不是物理流体模拟，没有压力投影或真实不可压条件。
- Buffer B 每像素遍历 500 粒子，粒子数增加会很快变贵。

### #735 Sand Rain / 反馈 buffer 粒子雨 shader

- 原站：https://www.shadertoy.com/view/wdGSzw
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdGSzw-Sand_Rain.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1，video 1；预览 完整可预览

**为什么读它**

一个反馈 buffer 粒子雨 shader。它把粒子的位置和速度编码在 Buffer A 的像素中，每帧从邻域反查“会到达当前像素的粒子”，再用视频输入调节下落速度，最终显示成暗背景里的稀疏沙粒雨。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image。Buffer A 把每个活动粒子的数据存进像素 RGBA：xy 是粒子位置，zw 是速度。顶部三行每帧生成随机粒子，横向速度来自 hash，纵向速度大约向下。arrivingParticle 会在当前像素周围 A=6 的邻域扫描上一帧 buffer，查找哪个粒子的下一步位置会落到当前像素；找到后把它继承到当前位置。这样每个粒子不用独立数组，也能靠反馈 buffer 在像素网格中移动。 速度更新时读取 iChannel2 视频的 red/blue 分量，vel=max(0,1-length(...)*.95)，视频越强的位置粒子越慢或被阻挡。Image pass 很简单：读取 Buffer A，若粒子存在就画成米白色，并乘以横向中心权重，让两侧更暗。 ### 教学拆解建议 - 本地预览需要确认视频输入存在时粒子速度变化。 - 可抽取“forward scatter 不可用时用 gather 反查粒子”的技术页。 - 前端可给 video-input 条目显示媒体依赖提示。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。 学习说明： 一个反馈 buffer 粒子雨 shader。它把粒子的位置和速度编码在 Buffer A 的像素中，每帧从邻域反查“会到达当前像素的粒子”，再用视频输入调节下落速度，最终显示成暗背景里的稀疏沙粒雨。 学习要点： - Buffer…

**独特亮点**

Shadertoy 没有粒子数组时，可把每个粒子存在 buffer 像素里，用上一帧反馈推进状态。；“反向查找到达者”可以避免多个粒子直接写同一目标像素的问题，但会丢弃冲突粒子。；视频/纹理输入可以作为速度场或障碍场，不一定直接显示在最终画面里。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#139 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#227 Curling Smoke / curl noise 反馈烟雾 shader、#602 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader、#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader

**边界与注意**

- 当前截图很暗，主要验证了反馈粒子存在，未完全展示视频影响的动态。
- 粒子邻域扫描固定为 12x12，速度过大时会漏检；冲突粒子会被舍弃。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #908 maze worms / graffitis 3c / 极简 feedback automata shader

- 原站：https://www.shadertoy.com/view/Xs2cRD
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xs2cRD-maze_worms_graffitis_3c.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：状态纹理布局、寻址与紧凑数据结构
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个极简 feedback automata shader。它把 buffer 的首行当作 worm 状态表，其余区域当作轨迹画布，每帧根据局部碰撞检测推进 100 条彩色 worm，最终形成类似迷宫、涂鸦和细胞生长的图案。

**做法拆解**

### 当前代码阅读 两 pass：Image 只把 Buffer A 复制到屏幕；Buffer A 是全部逻辑。iChannel0 读上一帧 buffer，第一行像素存储最多 N=100 条 worm 的头部状态：P.xy 是位置，P.z 是朝向，P.w 是激活/寿命标记。初始化时用 rnd(U.x) 把头分散到画布中间，并避开已经被占据的像素。 普通像素先读取上一帧颜色，再遍历所有头部，用 smoothstep(r,0,length(P.xy-U)) 在当前位置累加彩色圆头。第一行像素执行“头部程序”：从当前方向 P.z-1.6 开始扫描角度，检查 P.xy+(r+2)*CS(a) 是否撞到已有轨迹，找到可走方向后前进一步；如果前方已经被占据则让该头失活。T(R).x==0 的分支用于窗口尺寸变化时重新写边界和清空状态。 ### 教学拆解建议 - 标签建议：feedback simulation、agent state、worm growth、state pixels、occupancy buffer、procedural graffiti。 - 手册中应画出第一行状态表和画布占用图的内存布局。 - 前端预览要注意 feedback pass 和 resize 行为，否则图案会和原始运行差异较大。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 3，定位：核心样本。 学习说明： 一个极简 feedback automata shader…

**独特亮点**

用少量像素当作状态内存，可以在纯 shader 里维护 agent 位置、方向和生命周期。；自反馈 buffer 同时承担“世界占用图”和“可视输出”，适合做生长/绘画类模拟。；头部方向扫描比全局寻路便宜很多，能用很短代码做避障。；用窗口边界像素初始化占用场，可以自然限制 agent 不跑出画布。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#139 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#602 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader、#227 Curling Smoke / curl noise 反馈烟雾 shader、#26 Biological Particles / 高度压缩的多缓冲生态模拟

**边界与注意**

- 结果强依赖上一帧 buffer，首次运行、resize 或 renderer feedback 行为不同都会改变图案。
- 状态表写在 U.y==.5 这一行，移植到不同坐标/整数像素规则时要小心。
- 这是视觉 automata，不保证 worm 分布均匀或长期稳定。

### #537 Neon World / 重复 SDF 构建的霓虹通道 shader

- 原站：https://www.shadertoy.com/view/MlscDj
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlscDj-Neon_World.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线、SDF 基元与距离函数语义、平铺、极坐标、对称与重复图案、卷积、模糊、Bloom 与邻域核、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass buffer 2，image 1；input buffer 3，texture 1；预览 完整可预览

**为什么读它**

一个重复 SDF 构建的霓虹通道 shader。它用圆柱、盒子、平面和 tunnel 距离场组成高速透视空间，再通过反射 raymarch、伪面积光、AO、曲率和后期模糊生成蓝白能量隧道效果。

**做法拆解**

### 当前代码阅读 Buffer A 是主 raymarch。distfunc 通过 opRep 重复空间，并把 cylinder、sphere、box、plane 和 tunnel 组合成连续通道。rayMarch 找到最近表面，rayMarchReflection 沿反射方向再追一次距离场。AOandFakeAreaLights 用法线方向的多次采样近似 AO 和面积光，norcurv 还会估计曲率，让边缘发亮。 材质和灯光由 color、lighting 和 finalColor 组织，命中 id 决定是墙体还是霓虹灯。Buffer B/Image 做后期合成，叠加模糊与色彩增强。整体不是贴图隧道，而是重复距离场和反射 raymarch 组合出的霓虹空间。 ### 教学拆解建议 - 教学书中和 Descent 3D 对照：重复 SDF 隧道 vs grid marching 城市。 - 可补主 pass alpha 如何服务后期 glow/motion blur 的说明。 - 前端标签建议补 neon-tunnel、repeated-sdf-corridor、reflective-raymarch、post-motion-blur。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。 学习说明： 一个重复 SDF 构建的霓虹通道 shader。它用圆柱、盒…

**独特亮点**

opRep 重复空间适合制作无限通道、柱廊和科幻走廊。；命中 id 可以把灯带和墙体材质在同一个距离场里区分开。；反射二次 raymarch 即使采样很少，也能显著增强金属/玻璃通道的深度。；曲率项能让圆柱和边缘在霓虹场景里更有轮廓。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#87 The cubitree / 分形方块树 raymarch、#563 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 视觉高度依赖后期模糊和高亮，静态几何本身相对简单。
- 分类时应标为 neon tunnel / repeated SDF corridor / reflective raymarch。

### #602 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader

- 原站：https://www.shadertoy.com/view/MsVfWy
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsVfWy-Sinking.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Hash、伪随机与采样序列、星空、星云、行星与弯曲射线路径、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

一个反馈驱动的蓝绿色星云/下沉空间 shader。它把多层 hash 星点、扭曲 UV、中心放射光和上一帧反馈叠加起来，再用距离相关 mip 采样让边缘漂移模糊。

**做法拆解**

### 当前代码阅读 三文件结构：Common 放 hash、旋转和 CalculateUv，Buffer A 生成主要反馈画面，Image pass 做最终采样和 gamma。CalculateUv(coord,time) 对 UV 做旋转、平移和扭曲，是整幅画不断下沉/旋涡化的基础。 Buffer A 中 star/starField 先在网格 cell 内生成动画星点。每个 cell 用 hash 决定局部偏移、颜色和闪烁，颜色偏青绿蓝。主循环叠 15 层，层尺度从大到小变化，时间 t=iTime*-0.075 让层级像朝深处移动。每层同时叠加 star field 和噪声纹理，形成从远到近的粒子云。 中心光源使用扭曲后的 distuv 计算圆形 glow，并从 iChannel2 取角向/径向噪声增强放射光。最后把当前帧颜色 c 与上一帧 old*0.85 相加，形成反馈残影。反馈让粒子和中心光线不只是当前帧图案，而是留下持续漂移的轨迹。 Image pass 从 Buffer A 读取颜色，mip level 随离中心距离增加而变大，边缘更模糊。最终 pow(col,2) 提高对比和发光感。 ### 教学拆解建议 - 可补“当前帧星点 + 旧帧反馈 = 拖影”的可视化说明。 - 前端预览应等待若干帧后截图，初始化第一帧不能代表效果。 - 源码重点跳转 CalculateUv()、starField()、15 层循环和 old*0.85。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：星空、星云、行星与宇…

**独特亮点**

feedback buffer 很适合做拖影、下沉、流体感和能量残留。；多层 star field 可用尺度/时间错位模拟深度移动。；中心光源可叠加角向噪声，避免圆形 glow 太机械。；距离中心越远使用更高 mip level，是廉价径向模糊手段。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#139 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#227 Curling Smoke / curl noise 反馈烟雾 shader、#749 Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader

**边界与注意**

- 视觉严重依赖反馈历史，单帧初始化阶段不代表稳定效果。
- 需要噪声输入通道配合，输入缺失会明显改变画面。
- 不是真实粒子系统，粒子位置由屏幕空间函数近似。

### #716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader

- 原站：https://www.shadertoy.com/view/ttlXRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttlXRf-in_my_crawl_space.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：5 / 封顶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：随机采样、跨帧累积与历史有效性、音频纹理、频谱分析与音画映射、Monte Carlo 方向采样与重要性分布
- Pass/Input：pass buffer 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。

**做法拆解**

### 当前代码阅读 这是 Windows 4k intro 的 Shadertoy 移植。Image pass 很薄，主要读取 Buffer A 的结果并做显示/合成；Buffer A 里才是真正的场景 raymarch。map 根据时间分段构造通道、墙体、灯箱、旋转圆角盒、柱子和后续变体，sdRoundBox 是主要几何基元之一。pattern 给墙面/地面生成重复纹理，vines 通过折叠和旋转坐标生成沿空间蔓延的细长结构。 normal 从 map 取差分法线，主循环按时间 iTime 推进镜头和场景事件。由于原作来自 4k intro，代码非常压缩，很多视觉变化由时间阈值和少量函数复用控制，而不是清晰的对象系统。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、音频、鼠标、键盘与交互控制。难度 5，定位：综合案例。 学习说明： 一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。 学习要点： - 这篇是 4k intro 式 timeline-driven SDF 走廊，不是音频响应案例。 - Buffer A 承担主渲染、时间线、feedback 混合和反射/散射累积，Image pass 基本只显示 Buffer A。 - map 由时间阈值驱动走廊、墙体、灯箱、圆角盒、柱子和后续变体，少…

**独特亮点**

demoscene 风格可以用少量 SDF 基元加时间阈值制造多个镜头段落。；墙面 pattern 和几何 map 放在同一距离场里，能让纹理随空间稳定附着。；灰度调色配合强顶灯，很适合突出体积雾和通道深度。；Shadertoy 移植时可以把复杂渲染集中在 Buffer A，Image pass 保持简单。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#26 Biological Particles / 高度压缩的多缓冲生态模拟、#87 The cubitree / 分形方块树 raymarch

**边界与注意**

- 源码中未看到明确许可声明，但描述指出它是已有 4k intro 的移植，带有原作上下文。
- 当前截图只是其中一个时间片，不能代表完整 intro 的镜头变化。
- 代码高度压缩，后续自动分析应标为 demoscene port / procedural corridor / timeline-driven SDF。

### #660 20210930_CLUB-CAVE-09 / 现场 live-coded 的反馈路径追踪洞穴

- 原站：https://www.shadertoy.com/view/ss3SD8
- 深读：[doc](../../../01-深读源文档/逐篇分析/ss3SD8-20210930_CLUB-CAVE-09.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：固定反弹路径追踪与材质散射、球、平面、盒与解析最近命中
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个现场 live-coded 的反馈路径追踪洞穴。它用盒体相交和递归式空间切分生成块状隧道，再用红白发光材质、随机反射和上一帧反馈累积，形成噪点丰富的俱乐部视觉场景。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的反馈式路径追踪。Image pass 基本只显示 Buffer A；真正逻辑在 Buffer A。源码使用短宏和 live-coding 风格函数：tbox 做盒体相交，qt 在射线方向上构造类似 quadtree/subdivision 的格子结构，时间偏移让洞穴块体不断变化。主循环大约 200 步，在红、白、蓝等材料间选择 emission/反射/漫反射贡献，并把当前采样与上一帧 buffer 混合，靠时间累积降低噪声。 作者描述这是 CLUB CAVE 现场 45 分钟写出的 live coding session，所以代码刻意短促、直接、带 improvisation 痕迹。它的价值在于展示如何用少量结构和反馈累积制造可演出的视觉强度。 ### 教学拆解建议 - 可作为“实时演出 shader”章节样本，和结构化 demo 分开讲。 - 后续若前端支持时间累积预览，应提供几秒稳定后的截图，而不只展示第一帧附近。 - 教学时重点提炼 qt 空间切分、path loop 和 feedback accumulation 三个模块。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：法线、阴影、AO 与基础光照、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：案例样本。 学习说明： 一个现场 live-coded 的反馈路径追踪洞穴。它用盒体相交和递归式空间切分生成块状隧道，再用红白发光材质、随机反射和上一帧反馈累积，形成噪点丰富…

**独特亮点**

Live coding 场景可以牺牲可读性，优先用短函数和反馈累积快速获得复杂画面。；块状空间的视觉强度来自格子切分、孔洞、强色 emission 和相机运动。；Path tracing 噪声在演出视觉中不一定是缺陷，配合反馈会成为风格。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#139 Sinuous / 用粒子和反馈伪装流体的多 pass shader、#563 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#514 physics engine / 在 Shadertoy buffer 中实现的刚体方块物理引擎

**边界与注意**

- 源码可维护性较低，变量名和宏明显服务于现场速度。
- 依赖纹理与上一帧反馈；单帧截图不能完整体现时间累积后的稳定效果。

### #837 strange fluid / 反馈采样式“怪流体” shader

- 原站：https://www.shadertoy.com/view/XdcGW2
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdcGW2-strange_fluid.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / Buffer 管线、反馈初始化与状态生命周期
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：鼠标、键盘与交互状态
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个反馈采样式“怪流体” shader。它在 buffer 中把上一帧标量值用于偏移采样自身邻域，再加入随机 erosion 和鼠标输入，最终通过颜色映射生成对称、破碎、细胞状的流动纹理。

**做法拆解**

### 当前代码阅读 Buffer A 是整个状态模拟。step_simulation 读取当前像素值 val，先加入随机 erosion，然后把 val 当作采样偏移的一部分，去读取周围像素并生成下一帧。具体偏移用 sin(get_pixel(val,0)-get_pixel(-val,0)+pi) 等形式构成，所以它是自反馈采样，而不是速度/压力场流体。 Image pass 读取 Buffer A 的标量值并做颜色映射；注释提到有部分代码 taken from Xsd3DB。鼠标可绘制扰动，使反馈场从局部输入扩散成复杂彩色边界。 ### 教学拆解建议 - 分类上归到 simulation-fluid 的“非物理反馈流体错觉”子类。 - 可补一张状态图：上一帧标量 -> 自身偏移采样 -> erosion/mouse -> 颜色映射。 - 后续若做教学演示，应提供暂停/重置按钮，因为历史帧决定最终图案。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：核心样本。 学习说明： 一个反馈采样式“怪流体” shader。它在 buffer 中把上一帧标量值用于偏移采样自身邻域，再加入随机 erosion 和鼠标输入，最终通过颜色映射生成对称、破碎、细胞状的流动纹理。 学习要点： - 这篇的“流体感”来自 feedback texture automaton，而不是速度场、压力投影或 Navier-Stokes 方程。 - Buffer A 中的标量值同时充当状态、采样…

**独特亮点**

不需要完整流体方程，自反馈采样也能生成强烈的流动错觉。；把当前标量值作为采样偏移，会自然产生非线性扭曲和细胞边界。；鼠标输入适合初始化或扰动这类反馈系统。

**学习动作**

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#227 Curling Smoke / curl noise 反馈烟雾 shader、#602 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader、#484 Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader、#87 The cubitree / 分形方块树 raymarch

**边界与注意**

- 源码中未看到明确许可声明，且注释说明部分代码取自另一个 shader。
- 它不应被标为物理流体模拟，更接近 feedback texture automaton。
- 输出高度依赖历史帧，单张截图不是完整行为。
