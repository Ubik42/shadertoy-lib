# 9.3 反向平流、反馈拖尾与自平流场

[返回教学手册目录](../说明.md)

所属阶段：09 多 Pass、反馈状态与模拟

从速度场回采样上一帧，理解耗散、注入和数值扩散。

## 学习定位

### 要掌握的概念

- 反向平流、反馈拖尾与自平流场
- 从速度场回采样上一帧，理解耗散、注入和数值扩散。

### 练习目标

- 在源码中定位“反向平流、反馈拖尾与自平流场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #599 Satin Flow / 多 buffer 曲率驱动流动纹理 | 已深读，已有二次复查记录（reviewed_visual_and_code_satin_flow_curvature_advection） | 一个多 buffer 曲率驱动流动纹理。它在反馈场中估计离散曲率来控制 advection，再用拉普拉斯和 Poisson 卷积生成高度场，最终以抗锯齿 bump normal 和 GGX 高光渲染成红色缎面。 | [doc](../../../01-深读源文档/逐篇分析/Mstczn-Satin_Flow.md) |
| #544 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_fluid_voronoi_mosaic_deep） | 一个流体驱动的自修复 Voronoi 粒子 shader。Buffer A / D 用短反馈算法维护速度和压力，Buffer B 把每个像素当作带身份的粒子单元，通过回溯、邻域竞争和复制保持 Voronoi 分区连续，Image 再用邻域… | [doc](../../../01-深读源文档/逐篇分析/MlVfDR-Fluid_Mosaic.md) |
| #347 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统 | 已深读，已有二次复查记录（reviewed_visual_and_code_dynamical_flame_feedback） | Dynamical Flame 是一个用非线性反馈场做出来的火焰动态系统。它没有真实粒子，也没有三维体渲染，而是在一张 RGBA buffer 里保存图像空间的位移场，通过邻域传播、高斯模糊、advection 和 reaction 迭代… | [doc](../../../01-深读源文档/逐篇分析/lld3z8-Dynamical_Flame.md) |
| #303 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个由向量场驱动的各向异性图像模糊/扭曲 shader。它先在 buffer 中演化可交互的流场，再用这个流场为每个像素构造方向性模糊核，反复把输入图像拉伸成油画般的旋涡笔触。 | [doc](../../../01-深读源文档/逐篇分析/ldcSDB-Anisotropic_Blur_Image_Warp.md) |
| #489 single pass CFD / 这是一个单 buffer 的二维流体近似 | 已深读，已有二次复查记录（reviewed_visual_and_code_rotational_self_advection_cfd） | 这是一个单 buffer 的二维流体近似。它不求压力、不做显式散度清除，而是从上一帧场中估计多尺度局部旋度，把旋度转换成采样位移，再用反馈纹理自平流颜色场。随机方向采样提供统计平均，多尺度循环提供大涡和小涡，中心 motor 提供持续能量… | [doc](../../../01-深读源文档/逐篇分析/MdKXRy-single_pass_CFD.md) |
| #574 spilled / 用反馈纹理做出的快速黏稠流体 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_rotational_feedback_fluid_init_limited） | 一个用反馈纹理做出的快速黏稠流体 shader。Buffer A 通过多尺度旋度采样估计局部旋转速度，再从上一帧偏移回采，实现不求解完整流体方程的 self-advection；Image pass 把颜色标量场的梯度当作高度法线，叠加漫… | [doc](../../../01-深读源文档/逐篇分析/MsGSRd-spilled.md) |
| #745 molten bismuth / 自反馈的金属流体表面 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_metallic_feedback_fluid_material） | 一个自反馈的金属流体表面 shader。它用多尺度旋转采样形成近似流速，反向平流上一帧纹理，并把速度场反馈回状态；最终把颜色场梯度解释成法线，叠加环境反射，做出熔融铋一样的金属旋涡表面。 | [doc](../../../01-深读源文档/逐篇分析/WdVXWy-molten_bismuth.md) |

### 横向比较顺序

- 网格模拟与固定子步求解：6 个。先读 #489 single pass CFD / 这是一个单 buffer 的二维流体近似、#574 spilled / 用反馈纹理做出的快速黏稠流体 shader、#347 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。
- 反馈纹理与状态生命周期：1 个。先读 #303 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。

本章学习目标：从速度场回采样上一帧，理解耗散、注入和数值扩散。

## 本章技术分布

- Shader 数量：7
- 难度范围：4-5
- 角色结构：进阶 5，参考 1，核心 1
- 预览能力：视觉可预览 6，完整可预览 1
- 整理质量：初次深读 7，二次复查 7，二次审计候选 7

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 流体压力、散度、旋度与固定子步 | 5 |
| 卷积、模糊、Bloom 与邻域核 | 2 |
| Buffer 管线、反馈初始化与状态生命周期 | 2 |
| 光学界面、折射、Fresnel 与全反射 | 1 |
| 镜面反射、环境贴图与二次射线 | 1 |
| 粒子状态更新、邻域与屏幕贡献 | 1 |
| 扭曲、弯曲、位移与非严格距离场 | 1 |
| 曝光、Tone Mapping、Gamma 与调色 | 1 |
| 显式图层、插画构图与 NPR 合成 | 1 |
| Diffuse、Specular、Rim 与经验补光 | 1 |
| GGX 微表面、PBR 与环境光照 | 1 |
| Voronoi、Worley 与最近特征点搜索 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 网格模拟与固定子步求解（6）

合并读法：这一组重点看射线如何跨 cell 前进：cell id、下一边界距离、步进方向和局部命中信息，比最终方块外观更重要。 共享技术主要是 流体压力、散度、旋度与固定子步、卷积、模糊、Bloom 与邻域核、光学界面、折射、Fresnel 与全反射。 本章目标仍然是：从速度场回采样上一帧，理解耗散、注入和数值扩散。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #489 single pass CFD / 这是一个单 buffer 的二维流体近似 | 4 | 进阶 | 单 buffer 自反馈可以保存随时间演化的颜色/速度混合状态。；局部旋度估计可以制造涡旋感，适合颜料、烟雾、云图、抽象流体纹理。；多尺度旋转采样比单尺度 blur/advect… |
| #574 spilled / 用反馈纹理做出的快速黏稠流体 shader | 4 | 进阶 | 只估计旋度并做反馈回采，也能产生足够可信的视觉流体，不一定要完整流体求解。；多尺度采样能同时制造大涡旋和小皱褶，是这类流体纹理的关键。；每帧随机采样角度可以减轻固定采样伪影，用时… |
| #347 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统 | 4 | 核心 | 用一个 buffer 同时保存局部位移和速度，形成可被下一帧继续推进的状态场。；advect() 从上一帧读取状态并做 Gaussian 邻域混合，负责让扰动随场迁移。；nl()… |
| #745 molten bismuth / 自反馈的金属流体表面 shader | 4 | 进阶 | 2D 反馈场也能通过梯度法线和 cubemap 反射变成“材质表面”。；多尺度旋转采样可以生成稳定的卷曲流动，不一定要完整 Navier-Stokes。；鼠标扰动和初始化键适合做… |
| #599 Satin Flow / 多 buffer 曲率驱动流动纹理 | 5 | 参考 | 曲率可以从邻域角度亏损近似得到，并直接反馈到流动速度里。；用独立 pass 解拉普拉斯/Poisson 场，能把模拟逻辑和最终材质 shading 分开。；对 bump norm… |
| #544 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader | 5 | 进阶 | 流体速度场和粒子身份场分离，可以同时获得平滑运动和清晰 mosaic 边界。；让粒子在邻域中按距离竞争，并允许概率复制，可以自动修补空洞。；鼠标轨迹可以作为速度扰动，也可以直接生… |

## 案例详解

### #599 Satin Flow / 多 buffer 曲率驱动流动纹理

- 原站：https://www.shadertoy.com/view/Mstczn
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mstczn-Satin_Flow.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反向平流、反馈拖尾与自平流场
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_satin_flow_curvature_advection）
- 技术标签：GGX 微表面、PBR 与环境光照、卷积、模糊、Bloom 与邻域核、流体压力、散度、旋度与固定子步
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 12，keyboard 1；预览 视觉可预览

**为什么读它**

一个多 buffer 曲率驱动流动纹理。它在反馈场中估计离散曲率来控制 advection，再用拉普拉斯和 Poisson 卷积生成高度场，最终以抗锯齿 bump normal 和 GGX 高光渲染成红色缎面。

**做法拆解**

### 当前代码阅读 多 pass。shader 描述写明这是用 surface curvature 控制 advection 的实验。Common 提供 IQ simplex noise 和 Noby Goo 中的 GGX 高光函数。 Buffer B 保存位置/状态场 u。它从 Buffer A 的速度场读取 v，做 3x3 gaussian blur 后用 du = u_blur + TIMESTEP * v.xyz 推进位置，并用软 clamping 防止向量长度爆掉。前 10 帧或 reset 时用 simplex noise 初始化。 Buffer A 保存速度/导数场。它读取 Buffer B 的当前位置 u 和上一轮速度 v，对 12 个邻接方向计算距离非线性权重 di_*，同时计算围绕当前点的角度和 gcurve = TWO_PI - sum(angles)，近似离散高斯曲率。随后把邻居偏移加权成 ma，再用两次 advect 进行反馈式平流，得到新的 dv。 Buffer C 计算输入场的散度/拉普拉斯相关量：laplacian 实际由 x/y 差分组合而成，输出 -laplacian，alpha 通道混合当前长度和旧 mip 值，用于后续低频信息。 Buffer D 是定制 Poisson solver kernel。它用 11x11 权重数组 a 和 b 卷积 Buffer C 与旧状态，相当于对拉普拉斯场做扩散/泊松式平滑求解，生成最终供 Image 使用的高度/密度场。 Image pass 把 Buffer D 的 x 通道当高度场。它读取 3x3 邻域构造多个 dx/dy 组合，对 …

**独特亮点**

曲率可以从邻域角度亏损近似得到，并直接反馈到流动速度里。；用独立 pass 解拉普拉斯/Poisson 场，能把模拟逻辑和最终材质 shading 分开。；对 bump normal 的 3x3 组合做加权平均，可以减少高频高度场在 specular 中的闪烁。

**学习动作**

- 在源码中定位“反向平流、反馈拖尾与自平流场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#303 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader、#489 single pass CFD / 这是一个单 buffer 的二维流体近似、#544 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader、#347 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统

**边界与注意**

- 多 buffer feedback 对 pass 顺序、mipmap 和 reset 通道依赖较强。
- 物理上更接近数值纹理实验，不是布料力学模拟。

### #544 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader

- 原站：https://www.shadertoy.com/view/MlVfDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlVfDR-Fluid_Mosaic.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反向平流、反馈拖尾与自平流场
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fluid_voronoi_mosaic_deep）
- 技术标签：Voronoi、Worley 与最近特征点搜索、Buffer 管线、反馈初始化与状态生命周期、流体压力、散度、旋度与固定子步、粒子状态更新、邻域与屏幕贡献
- Pass/Input：pass buffer 4，image 1；input buffer 12，musicstream 1；预览 完整可预览

**为什么读它**

一个流体驱动的自修复 Voronoi 粒子 shader。Buffer A / D 用短反馈算法维护速度和压力，Buffer B 把每个像素当作带身份的粒子单元，通过回溯、邻域竞争和复制保持 Voronoi 分区连续，Image 再用邻域距离差画出黑色 cell 边界，并用身份参数和音频相位生成彩虹色流线马赛克。 在学习地图里，它适合作为“状态场分离”的案例：速度场不负责颜色身份，粒子身份场不负责物理压力，最后渲染层再把身份差异转成图案边界。这个分工比单纯看颜色更值得学。

**做法拆解**

### 当前代码阅读 这是一个非常短但结构清楚的四 buffer feedback shader。它的关键不是 Navier-Stokes 的完整物理正确性，而是把两个状态场分开维护：Buffer A / D 存速度和压力，Buffer B 存粒子位置与颜色身份，Image 把身份场渲染成 mosaic。Buffer C 只保存当前和上一帧鼠标，用来给流体和粒子注入交互扰动。 Buffer A 和 Buffer D 是同一套 fluid step。每个像素先用当前速度反向取样 Q = T(U0)，再通过四邻域函数 X 更新速度和压力。X 会看邻居速度把坐标推到 V0/V1，用长度差和压力差估计新的 pressure，并把 pressure 差反馈到 Q.xy 速度中。之后代码在五个固定位置写入喷口速度，鼠标拖拽则通过点到线段距离 ln 给局部注入速度和压力。 Buffer B 是本 shader 的真正亮点：Voronoi particle tracking。Q.xy 存当前像素所属粒子的位置，Q.zw 存颜色身份参数。每帧先用流体速度回溯 U = U - T(U).xy，取到上一帧粒子，再检查上下左右四个邻居。swap 比较“当前粒子位置到 U 的距离”和“邻居粒子位置到 U 的距离”，如果邻居更适合，就把邻居身份复制过来。代码里还写了 self-healing 版本和非 self-healing 版本的切换思路。 这个“自修复”很重要。普通粒子 advection 会拉开空洞、断裂或变得稀疏；这里每个像素都在四邻域里竞争最近粒子，所以身份场会自动填补缝隙，保持完整的 Voronoi 分区。流体负责移动，Voro…

**独特亮点**

流体速度场和粒子身份场分离，可以同时获得平滑运动和清晰 mosaic 边界。；让粒子在邻域中按距离竞争，并允许概率复制，可以自动修补空洞。；鼠标轨迹可以作为速度扰动，也可以直接生成新粒子。；用粒子邻域距离差做暗边，能把抽象流体转成有结构的彩色带。；音频不一定要驱动模拟本体，放在最终调色层更容易保持反馈系统稳定。

**学习动作**

- 在源码中定位“反向平流、反馈拖尾与自平流场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#303 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader、#489 single pass CFD / 这是一个单 buffer 的二维流体近似、#599 Satin Flow / 多 buffer 曲率驱动流动纹理、#574 spilled / 用反馈纹理做出的快速黏稠流体 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 依赖历史 buffer，静帧只代表某一时刻的流线结构。
- 更适合归入 fluid particles / Voronoi advection / self-healing mosaic，而不是普通流体彩带。

### #347 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统

- 原站：https://www.shadertoy.com/view/lld3z8
- 深读：[doc](../../../01-深读源文档/逐篇分析/lld3z8-Dynamical_Flame.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反向平流、反馈拖尾与自平流场
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_dynamical_flame_feedback）
- 技术标签：光学界面、折射、Fresnel 与全反射、卷积、模糊、Bloom 与邻域核
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

Dynamical Flame 是一个用非线性反馈场做出来的火焰动态系统。它没有真实粒子，也没有三维体渲染，而是在一张 RGBA buffer 里保存图像空间的位移场，通过邻域传播、高斯模糊、advection 和 reaction 迭代让场产生持续翻卷。最终画面只是把这个场当作折射/扰动坐标，去采样底图并映射成红橙火焰。 它适合放进教学手册的“反馈模拟如何产生生命感运动”章节：同样是火焰，重点不是噪声叠加，而是状态场每帧被自己推进。

**做法拆解**

### 当前代码阅读 代码结构是 self-feedback buffer + image，复杂度为 medium。Buffer A 保存二维位移/速度状态场，Image pass 读取这个状态场去偏移底图采样，再用红橙调色和对比度处理得到火焰亮部。 - GLSL 行数：221 - GLSL 字节数：7545 - 主要函数名：advect, contrast, diagH, diagV, gaussian, mainImage, nl, normz, reset - bufferReads: 0 - textureSamples: 31 - loops: 1 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buf A | buffer | buffer_a.glsl | 1:texture /media/a/3083c722c0c738cad0f468383167a0d2…

**独特亮点**

用一个 buffer 同时保存局部位移和速度，形成可被下一帧继续推进的状态场。；advect() 从上一帧读取状态并做 Gaussian 邻域混合，负责让扰动随场迁移。；nl()、diagH()、diagV() 把相邻向量差变成非线性传播项，使纹理出现火焰式卷曲和分叉。；鼠标交互不直接画颜色，而是向动力系统注入局部位移，适合做可扰动火焰、熔岩、能量膜。；Image pass 的色彩工作相对轻：位移折射底图后，用红橙混合和 contrast/sigmoid 强化亮区。

**学习动作**

- 在源码中定位“反向平流、反馈拖尾与自平流场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#599 Satin Flow / 多 buffer 曲率驱动流动纹理、#489 single pass CFD / 这是一个单 buffer 的二维流体近似、#303 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader、#544 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader

**边界与注意**

- 这是二维图像空间反馈场，不是三维火焰体积、粒子火焰或物理燃烧模拟。
- 火焰颜色主要来自后处理映射，底层状态并不存温度、燃料或烟尘浓度。
- 交互输入只注入局部扰动，不能像流体求解器那样保持真实速度场或压力约束。

### #303 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader

- 原站：https://www.shadertoy.com/view/ldcSDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldcSDB-Anisotropic_Blur_Image_Warp.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反向平流、反馈拖尾与自平流场
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：显式图层、插画构图与 NPR 合成、Buffer 管线、反馈初始化与状态生命周期、流体压力、散度、旋度与固定子步、扭曲、弯曲、位移与非严格距离场、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass buffer 2，image 1；input buffer 4，keyboard 2，texture 2；预览 视觉可预览

**为什么读它**

一个由向量场驱动的各向异性图像模糊/扭曲 shader。它先在 buffer 中演化可交互的流场，再用这个流场为每个像素构造方向性模糊核，反复把输入图像拉伸成油画般的旋涡笔触。

**做法拆解**

### 当前代码阅读 Buffer A 维护一个二维向量场，注释里可以看到 reverse advection、divergence、laplacian 和 curl。它会读取 3x3 邻域，对向量场做反向平流、扩散、旋度增强和鼠标扰动，按空格或初始化 reset。这个 buffer 不是图像本身，而是后续决定“往哪个方向糊”的控制场。 Buffer B 才处理图像。它读取原始图片、向量场和上一帧结果，在 3x3 邻域上构造一个由局部向量控制的高斯权重，注释明确写着 normalize the blur kernel。这样模糊不是各方向等价，而是沿向量方向更强。Image pass 只做最终对比度/显示。结果像“图像被流体化的定向笔刷反复重绘”。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：流体、粒子、反应扩散与元胞自动机、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。 学习说明： 一个由向量场驱动的各向异性图像模糊/扭曲 shader。它先在 buffer 中演化可交互的流场，再用这个流场为每个像素构造方向性模糊核，反复把输入图像拉伸成油画般的旋涡笔触。 学习要点： - 把控制向量场和图像处理分成两个 buffer，能让效果可交互且可累积。 - 3x3 邻域也能做方向性模糊，关键是权重由局部向量和距离共同决定。 - curl 项能让普通 blur warp 产生更自然的旋转笔触。 - reset 逻辑对这类反馈式图像处理很重要，否则状态很难恢…

**独特亮点**

把控制向量场和图像处理分成两个 buffer，能让效果可交互且可累积。；3x3 邻域也能做方向性模糊，关键是权重由局部向量和距离共同决定。；curl 项能让普通 blur warp 产生更自然的旋转笔触。；reset 逻辑对这类反馈式图像处理很重要，否则状态很难恢复。

**学习动作**

- 在源码中定位“反向平流、反馈拖尾与自平流场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#544 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader、#489 single pass CFD / 这是一个单 buffer 的二维流体近似、#599 Satin Flow / 多 buffer 曲率驱动流动纹理、#574 spilled / 用反馈纹理做出的快速黏稠流体 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 效果依赖输入图片，本地截图只代表当前 texture 样本。
- 更适合归入 image processing / anisotropic blur / vector-field warp，而不是纯生成图像。

### #489 single pass CFD / 这是一个单 buffer 的二维流体近似

- 原站：https://www.shadertoy.com/view/MdKXRy
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdKXRy-single_pass_CFD.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反向平流、反馈拖尾与自平流场
- 难度与角色：4 / 进阶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_rotational_self_advection_cfd）
- 技术标签：流体压力、散度、旋度与固定子步
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

这是一个单 buffer 的二维流体近似。它不求压力、不做显式散度清除，而是从上一帧场中估计多尺度局部旋度，把旋度转换成采样位移，再用反馈纹理自平流颜色场。随机方向采样提供统计平均，多尺度循环提供大涡和小涡，中心 motor 提供持续能量。它是“用旋转驱动的自反馈流体纹理”，不是严格物理 CFD。

**做法拆解**

### 当前代码阅读 结构非常精简：Buffer A 是唯一模拟状态，Image pass 只是直接显示 Buffer A。Buffer A 的通道包括自身反馈、随机纹理、初始化图像和 keyboard。init 函数在 iFrame <= 4 或按下 KEY_I 时把初始化纹理拷贝进状态场。 作者在注释里说明核心思想：self-advection 是 purely rotational on all scales，因此不需要 divergence-free step。传统稳定流体通常要有速度场、平流、扩散、压力投影和散度清除；这里不做完整 CFD，而是用多尺度旋转采样构造近似不可压缩的运动。 getRot(uv, sc) 是关键函数。它围绕当前 uv 在半径 sc 上取 RotNum 个方向样本，读取上一帧纹理的 xy 分量作为局部向量 v，再用 cross(v, p2) / dot(p2, p2) 估计这个尺度上的旋转量。angRnd 会给采样方向加随机角度，posRnd 可给采样位置加扰动。RotNum=3 说明它只用三个方向估计局部旋度，性能很低成本。 主循环从像素尺度 sc=1/max(res.x,res.y) 开始，逐级把尺度翻倍，最多 20 层，直到 sc > 0.7。每一层都随机选择方向，在圆周上采样 getRot，再把旋转量转成垂直方向的位移 v += p2.yx * rot * vec2(-1, 1)。这相当于在多个尺度上叠加由局部旋度驱动的位移场。 最后，Buffer A 用 texture(iChannel0, fract(uv + v * 3.0 / Res.x)) 从上一帧反向采样，完成…

**独特亮点**

单 buffer 自反馈可以保存随时间演化的颜色/速度混合状态。；局部旋度估计可以制造涡旋感，适合颜料、烟雾、云图、抽象流体纹理。；多尺度旋转采样比单尺度 blur/advection 更容易得到大结构和细节同时存在的流动。；随机方向采样可用时间平均换取低成本近似。；中心 motor 或外部 force 很重要，否则反馈系统可能缺乏持续能量。；对 simulation shader，预览器应支持按键初始化和 settle 帧数，而不是只抓首帧。

**学习动作**

- 在源码中定位“反向平流、反馈拖尾与自平流场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#544 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader、#303 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader、#599 Satin Flow / 多 buffer 曲率驱动流动纹理、#574 spilled / 用反馈纹理做出的快速黏稠流体 shader

**边界与注意**

- 它不是完整流体求解，没有压力投影、边界条件、质量守恒或真实速度场。
- 输出颜色和状态混在同一张纹理里，难以像标准 CFD 那样分别调试速度/密度/压力。
- 视觉高度依赖初始化图像、随机纹理和时间演化，单帧蓝屏不能代表效果。

### #574 spilled / 用反馈纹理做出的快速黏稠流体 shader

- 原站：https://www.shadertoy.com/view/MsGSRd
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsGSRd-spilled.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反向平流、反馈拖尾与自平流场
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_rotational_feedback_fluid_init_limited）
- 技术标签：流体压力、散度、旋度与固定子步、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个用反馈纹理做出的快速黏稠流体 shader。Buffer A 通过多尺度旋度采样估计局部旋转速度，再从上一帧偏移回采，实现不求解完整流体方程的 self-advection；Image pass 把颜色标量场的梯度当作高度法线，叠加漫反射和强高光，形成湿润、黏稠、被搅动的泼洒液体表面。适合学习轻量反馈模拟和“用 shading 放大模拟质感”。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的轻量反馈流体。它不是完整 Navier-Stokes 求解器，也没有显式 pressure projection、速度场/密度场分离或不可压缩约束。作者把它称为 single pass CFD 的快速版，本质是“多尺度局部旋度估计 + 反馈回采 + 高度场着色”。 Buffer A 保存反馈状态。RotNum = 5 表示每次围绕当前点取 5 个旋转方向采样，m 是一个旋转矩阵，mh 是半角旋转矩阵。randS 从噪声纹理取每帧变化的随机偏移，作者明确用它避免固定 texture caching 伪影。 核心函数是 getRot(pos, b)。它从当前点周围按 RotNum 个方向采样上一帧反馈纹理，把采样到的 xy 分量减去 0.5 后，与切向方向 p.yx * vec2(1,-1) 点乘，得到局部旋转趋势。最后除以采样数量和尺度平方，形成某个半径 b 上的平均旋度估计。 主循环把尺度 b 逐级翻倍，最多 20 层，直到超过画面尺度上限。每个尺度上又跑一圈 RotNum 采样，把局部旋转转换成速度累积 v。如果 RotNum 是奇数，代码走更快的分支；偶数版本则需要半角偏移避免对称误差。这个结构让大尺度涡旋和小尺度皱褶同时影响流动。 得到 v 后，Buffer A 不是向前写入粒子，而是用 texture(iChannel0, fract((pos + v * vec2(-1,1) * 2.0) / Res.xy)) 回采上一帧。也就是典型 self-advection：当前像素从上一帧的偏移位置取值。接着中心区域加一点 “motor”，持续向场里…

**独特亮点**

只估计旋度并做反馈回采，也能产生足够可信的视觉流体，不一定要完整流体求解。；多尺度采样能同时制造大涡旋和小皱褶，是这类流体纹理的关键。；每帧随机采样角度可以减轻固定采样伪影，用时间平均换视觉稳定。；初始纹理和重置键是反馈 shader 的重要交互设计，不应只当调试功能。；标量场梯度生成伪法线，再叠加 specular，是把 2D 模拟变成“有厚度表面”的便宜办法。

**学习动作**

- 在源码中定位“反向平流、反馈拖尾与自平流场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#489 single pass CFD / 这是一个单 buffer 的二维流体近似、#303 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader、#544 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader、#599 Satin Flow / 多 buffer 曲率驱动流动纹理

**边界与注意**

- 它是视觉近似，不保证质量守恒、不可压缩或物理准确。
- 反馈历史、输入纹理、分辨率和初始化顺序都会显著影响结果；批量单帧截图容易失败。
- 缩略图的“黏稠质感”高度依赖 Image pass 的高光，直接复用 Buffer A 不会有同样的材质感。

### #745 molten bismuth / 自反馈的金属流体表面 shader

- 原站：https://www.shadertoy.com/view/WdVXWy
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdVXWy-molten_bismuth.md)
- 学习位置：09 多 Pass、反馈状态与模拟 / 反向平流、反馈拖尾与自平流场
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_metallic_feedback_fluid_material）
- 技术标签：镜面反射、环境贴图与二次射线
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，texture 2，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

一个自反馈的金属流体表面 shader。它用多尺度旋转采样形成近似流速，反向平流上一帧纹理，并把速度场反馈回状态；最终把颜色场梯度解释成法线，叠加环境反射，做出熔融铋一样的金属旋涡表面。

**做法拆解**

### 当前代码阅读 这是多 pass 反馈流体。Buffer A 是核心：它从上一帧颜色/速度场中多尺度采样旋转量 getRot，累积成速度 v，然后用这个速度反向 advect 当前场，并把计算出的速度少量写回颜色场，形成“self-consistent-ish velocity field”。Buffer B 只记录鼠标运动，Common 提供缩放 UV 和平滑采样。 Image pass 把 Buffer A 当作高度/颜色场。getVal 取颜色长度，getGrad 做屏幕梯度，把梯度转成法线 n；再用 cubemap 环境反射 myenv 乘上颜色。材质感主要来自“流体纹理的高度梯度 + 环境反射”，而不是真正 3D 几何。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：进阶样本。 学习说明： 一个自反馈的金属流体表面 shader。它用多尺度旋转采样形成近似流速，反向平流上一帧纹理，并把速度场反馈回状态；最终把颜色场梯度解释成法线，叠加环境反射，做出熔融铋一样的金属旋涡表面。 学习要点： - Buffer A 的重点是自反馈平流：从上一帧场中多尺度估计旋度，累积成速度后反向采样历史纹理，让画面自己卷曲和延续。 - 它没有完整压力求解，也不是严格 Navier-Stokes；视觉稳定性来自多尺度 getRot、衰减、扰动和历史状态之间的平衡。 - Image pass 把颜色场长度当高度，用屏幕梯度构造法线…

**独特亮点**

2D 反馈场也能通过梯度法线和 cubemap 反射变成“材质表面”。；多尺度旋转采样可以生成稳定的卷曲流动，不一定要完整 Navier-Stokes。；鼠标扰动和初始化键适合做可交互流体画布。

**学习动作**

- 在源码中定位“反向平流、反馈拖尾与自平流场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#489 single pass CFD / 这是一个单 buffer 的二维流体近似、#544 Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader、#303 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader、#347 Dynamical Flame / 用非线性反馈场做出来的火焰动态系统

**边界与注意**

- 依赖反馈累积；刚启动时和长时间运行后的视觉差异很大。
- 本质是屏幕空间高度/颜色场，不是可从侧面观察的液体。
- 后续如果用于知识库，应归到“反馈流体材质/金属反射”，不要只按 fluid 标签归类。
