# 4.7 Soft Shadow 与方向可见度步进

[返回教学手册目录](../说明.md)

所属阶段：04 距离场建模与 Raymarching

沿光源或目标方向复用距离查询，估计阴影、透光和遮挡。

## 学习定位

### 要掌握的概念

- Soft Shadow 与方向可见度步进
- 沿光源或目标方向复用距离查询，估计阴影、透光和遮挡。

### 练习目标

- 在源码中定位“Soft Shadow 与方向可见度步进”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 光照可信度分层读法

这章不是“加一盏灯”，而是学习表面方向、遮蔽和采样如何让几何读得出来：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 法线与遮蔽基础 | #823 Sphere - occlusion、#888 Cheap curvature | 解析 AO、SDF 曲率、法线差分和如何把几何凹凸转成明暗层次。 |
| Soft shadow | #263 Soft Shadow Variation、#799 Analytic Direct Lighting | 阴影 ray、距离比率、半影宽度和解析 2D 光照的对照。 |
| Monte Carlo 入门 | #310 Basic Montecarlo、#426 GLSL smallpt、Simple path tracer | 随机采样、路径累积、噪声和渐进收敛；Basic Montecarlo 负责讲每帧一条路径、alpha 样本数和 `rgb/a` progressive mean，GLSL smallpt 负责讲 Cornell sphere scene、DIFF/SPEC/REFR 分支和 Fresnel 抽样，Simple path tracer 负责讲单帧多样本、左右分屏和 next-event estimation 降噪动机。 |
| 屏幕/场传播 GI | #198 Screen Space Horizon GI、#220 Radiance Cascades 3D、#423 Light Propagation Volume | 从局部遮蔽走向多反弹近似，理解 screen-space horizon、surface probe cascade 和 voxel SH propagation 的边界。 |
| 随机路径追踪 | #250 Path traced GI、#475 stochastic path tracer v1 | 多 buffer 累积、材质采样和稳定收敛问题；Path traced GI 要特别看 world-hit reprojection、previous hit buffer 和 GI-only history。 |

初学者先从 #263 的 soft shadow 参数开始调，再读 #823 的解析遮蔽。路径追踪案例用来解释极限方向，不要一开始就把所有光照问题都搬到 Monte Carlo。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #243 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 已深读，建议二次审计（reviewed_visual_and_code_analytic_2d_lighting） | 一个 2D 解析直接光照和软阴影 demo。它把所有线段端点按角度排序，对每个角区间判断首个遮挡/发光线段，再解析积分天空光和 area line light，Buffer A 让线段端点可拖动。 | [doc](../../../01-深读源文档/逐篇分析/dlcXR4-Analytic_Direct_Lighting.md) |
| #385 Soft Shadow Variation / raymarch 软阴影算法对照 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 raymarch 软阴影算法对照 shader。它用重复盒子和平面构造简单测试场景，在传统 h/(w*t) 阴影估计和 Sebastian Aaltonen 的三角修正版之间切换，用长投影展示改进后的软阴影质量。 | [doc](../../../01-深读源文档/逐篇分析/lsKcDD-Soft_Shadow_Variation.md) |
| #130 Radiolarian #3 / 二十面体折叠的放射虫 SDF shader | 已深读，已有二次复查记录（reviewed_visual_and_code_sdf_geodesic） | 二十面体折叠的放射虫 SDF shader。它把空间折到 icosahedron 基本域，在局部域中用圆润布尔组合孔洞、壳体和尖刺，再经 sphere tracing、AO 与软阴影渲染成白色多孔骨架球。 | [doc](../../../01-深读源文档/逐篇分析/4sdGzs-Radiolarian_3.md) |
| #238 Origami [318] / 318 字符级别的软阴影纸片 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 318 字符级别的软阴影纸片 shader。它在循环中绘制多个旋转的圆角方形，用 SDF 抗锯齿、正弦调色和距离驱动的亮度衰减制造出彩色纸片层层叠放的折纸/软垫效果。 | [doc](../../../01-深读源文档/逐篇分析/ctGyWK-Origami_318_.md) |

### 横向比较顺序

- 解析射线求交：1 个。先读 #243 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- 法线、可见性与经验光照：1 个。先读 #385 Soft Shadow Variation / raymarch 软阴影算法对照 shader，比较法线来源、shadow ray、AO 采样、环境光/直射光平衡，以及哪些近似最影响体积感。
- 空间折叠与分形距离估计：1 个。先读 #130 Radiolarian #3 / 二十面体折叠的放射虫 SDF shader，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- 性能预算、短代码与 Demoscene：1 个。先读 #238 Origami [318] / 318 字符级别的软阴影纸片 shader，先把压缩表达展开成普通结构，再比较哪些近似省成本、哪些变量被复用成多重语义。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #243 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 已深读，建议二次审计（reviewed_visual_and_code_analytic_2d_lighting） | 一个 2D 解析直接光照和软阴影 demo。它把所有线段端点按角度排序，对每个角区间判断首个遮挡/发光线段，再解析积分天空光和 area line light，Buffer A 让线段端点可拖动。 | [doc](../../../01-深读源文档/逐篇分析/dlcXR4-Analytic_Direct_Lighting.md) |

本章学习目标：沿光源或目标方向复用距离查询，估计阴影、透光和遮挡。

## 本章技术分布

- Shader 数量：4
- 难度范围：2-5
- 角色结构：案例 1，核心 1，教程 1，进阶 1
- 预览能力：完整可预览 4
- 整理质量：初次深读 4，二次复查 3，二次审计候选 1

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 轨道陷阱、迭代统计与分形材质 | 1 |
| 镜像、极坐标折叠与万花筒对称 | 1 |
| 距离场重复、格元实例化与局部坐标 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |
| 字形寻址、位图数据与 Shader 排版 | 1 |
| CSG、Smooth Blend 与距离布尔 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 解析射线求交（1）

合并读法：这一组先把相机射线和解析命中公式读清楚。解析求交通常没有步进误差，适合球、盒、平面、圆柱和简单二次曲面。 本章目标仍然是：沿光源或目标方向复用距离查询，估计阴影、透光和遮挡。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #243 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 5 | 进阶 | 2D 可见性可以转成角域分段问题，而不是每个方向大量采样。；发光线段、墙体线段和天空光可共用同一套 angular visibility。；Buffer 存控制点状态，是实现 S… |

### 法线、可见性与经验光照（1）

合并读法：这一组把法线来源、阴影查询和 AO 拆开看。许多画面可信度来自少量方向光、环境项和接触阴影，而不来自复杂材质。 本章目标仍然是：沿光源或目标方向复用距离查询，估计阴影、透光和遮挡。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #385 Soft Shadow Variation / raymarch 软阴影算法对照 shader | 3 | 教程 | 算法 demo 场景应尽量简单，方便看出阴影误差而不是被材质干扰。；保存前一次 march 距离，可以用很低成本改进软阴影最接近点估计。；对照模式用时间切换，适合录制或肉眼比较。… |

### 空间折叠与分形距离估计（1）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 轨道陷阱、迭代统计与分形材质、镜像、极坐标折叠与万花筒对称、距离场重复、格元实例化与局部坐标。 本章目标仍然是：沿光源或目标方向复用距离查询，估计阴影、透光和遮挡。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #130 Radiolarian #3 / 二十面体折叠的放射虫 SDF shader | 4 | 核心 | 对称结构优先考虑空间折叠，把局部几何复制到整个球面，而不是逐个摆放。；多孔壳体可以写成“外壳距离场；孔洞距离场”的布尔组合，再用 round union/intersection… |

### 性能预算、短代码与 Demoscene（1）

合并读法：这一组要先把短代码还原成可读结构，再判断哪些近似、变量复用和循环压缩值得迁移到正常工程里。 共享技术主要是 字形寻址、位图数据与 Shader 排版。 本章目标仍然是：沿光源或目标方向复用距离查询，估计阴影、透光和遮挡。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #238 Origami [318] / 318 字符级别的软阴影纸片 shader | 2 | 案例 | mat2(cos(angle + vec4(...))) 是极短的 2D 旋转写法。；用 clamp 到盒子边界再取长度，可以快速构造圆角方形 SDF。；短代码里可用同一个距离量… |

## 案例详解

### #243 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo

- 原站：https://www.shadertoy.com/view/dlcXR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/dlcXR4-Analytic_Direct_Lighting.md)
- 学习位置：04 距离场建模与 Raymarching / Soft Shadow 与方向可见度步进
- 难度与角色：5 / 进阶，优先级 96
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_analytic_2d_lighting）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 2D 解析直接光照和软阴影 demo。它把所有线段端点按角度排序，对每个角区间判断首个遮挡/发光线段，再解析积分天空光和 area line light，Buffer A 让线段端点可拖动。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image 的交互式 2D 光照 shader。Common 定义 26 个点，也就是 13 条线段的端点，并提供从 Buffer A 读取点数据的函数。Buffer A 负责交互几何：首帧初始化所有端点；鼠标按下时查找距离鼠标最近的控制点并跟随拖动；第 25 个点还会随时间围绕第 24 个点做圆弧动画。 Image pass 在每个像素局部坐标下把所有端点转成相对向量，sortAngles() 对所有端点角度排序，把 0..2PI 切成若干角区间。每个区间取中间角，用 findIndex() 判断该方向首先命中的线段；如果没有命中线段，就对天空辐射做解析积分 integrateSkyRadiance()，否则对命中的 emissive line segment 做 integrateRadiance()。最终 calculateFluence() 累加整圈角域的可见辐射，输出 1 - 1/(1+fluence)^3 的显示映射，并用 SDF 把线段本体画在上层。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer self-feedback | 0:4dXGR8 | | Common | common | common.glsl | -…

**独特亮点**

2D 可见性可以转成角域分段问题，而不是每个方向大量采样。；发光线段、墙体线段和天空光可共用同一套 angular visibility。；Buffer 存控制点状态，是实现 Shadertoy 拖拽编辑器的轻量方式。；用 SDF 叠加线段可视化，能同时展示几何和光照结果。

**学习动作**

- 在源码中定位“Soft Shadow 与方向可见度步进”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#385 Soft Shadow Variation / raymarch 软阴影算法对照 shader、#130 Radiolarian #3 / 二十面体折叠的放射虫 SDF shader、#238 Origami [318] / 318 字符级别的软阴影纸片 shader

**边界与注意**

- 作者明确说明不处理相交线段，几何拓扑复杂时结果会不正确。
- 该方法是 2D 解析模型，不能直接泛化成 3D 场景全局光照。
- 端点数量固定为 26，扩展更多线段需要改常量和初始化数据。

### #385 Soft Shadow Variation / raymarch 软阴影算法对照 shader

- 原站：https://www.shadertoy.com/view/lsKcDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsKcDD-Soft_Shadow_Variation.md)
- 学习位置：04 距离场建模与 Raymarching / Soft Shadow 与方向可见度步进
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 raymarch 软阴影算法对照 shader。它用重复盒子和平面构造简单测试场景，在传统 h/(w*t) 阴影估计和 Sebastian Aaltonen 的三角修正版之间切换，用长投影展示改进后的软阴影质量。

**做法拆解**

### 当前代码阅读 场景距离场只有 sdPlane 和重复排列的 sdBox。castRay 负责从相机命中盒子/平面，calcNormal 和 calcAO 做常规法线与环境遮蔽。重点函数是 calcSoftshadow(ro, rd, mint, tmax, w, technique)。 当 technique==0 时，它使用传统 raymarch 软阴影公式 h/(w*t)，只根据当前距离和光线步长估算遮挡。当 technique==1 时，它使用 Sebastian Aaltonen 的改进思路：根据前一步距离 ph 与当前距离 h 估计 ray 上更接近遮挡物的点，用三角关系得到 y 和 d，再用 d/(w*max(0,t-y)) 更新阴影。mainImage 会按时间在两种 technique 之间切换，所以这是一个可视对照 demo。 ### 教学拆解建议 - 教学书中和 IQ soft shadow、AO、penumbra 相关条目归并，形成 SDF 光照算法章节。 - 可补一张 h/ph/y/d 的几何示意，帮助理解三角改进。 - 前端标签建议补 raymarch-soft-shadow、algorithm-comparison、sebastian-aaltonen-shadow。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：SDF 基元、布尔组合与 Raymarching。难度 3，定位：教程样本。 学习说明： 一个 raymarch 软阴影算法对照 shader。它用重复盒子和平面构造简单测试场景，在传统 …

**独特亮点**

算法 demo 场景应尽量简单，方便看出阴影误差而不是被材质干扰。；保存前一次 march 距离，可以用很低成本改进软阴影最接近点估计。；对照模式用时间切换，适合录制或肉眼比较。；重复 box 阵列能在一个画面中暴露多种距离/角度下的阴影表现。

**学习动作**

- 在源码中定位“Soft Shadow 与方向可见度步进”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#243 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo、#130 Radiolarian #3 / 二十面体折叠的放射虫 SDF shader、#238 Origami [318] / 318 字符级别的软阴影纸片 shader

**边界与注意**

- 源码中没有看到明确许可声明。
- 这不是完整渲染作品，而是特定软阴影公式的实验台。
- 分类时应优先标为 raymarch soft-shadow technique / rendering algorithm demo。

### #130 Radiolarian 3 / 二十面体折叠的放射虫 SDF shader

- 原站：https://www.shadertoy.com/view/4sdGzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sdGzs-Radiolarian_3.md)
- 学习位置：04 距离场建模与 Raymarching / Soft Shadow 与方向可见度步进
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sdf_geodesic）
- 技术标签：镜像、极坐标折叠与万花筒对称、CSG、Smooth Blend 与距离布尔、距离场重复、格元实例化与局部坐标、平铺、极坐标、对称与重复图案、轨道陷阱、迭代统计与分形材质
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

二十面体折叠的放射虫 SDF shader。它把空间折到 icosahedron 基本域，在局部域中用圆润布尔组合孔洞、壳体和尖刺，再经 sphere tracing、AO 与软阴影渲染成白色多孔骨架球。

**做法拆解**

### 当前代码阅读 这是 single image pass 的 SDF 几何 shader。核心不是噪声，而是二十面体对称折叠：先把空间折到一个 icosahedron wedge 内，在局部 wedge 里建孔、杆和尖刺，再通过对称复制形成完整球壳。 关键路径： - initIcosahedron() 准备二十面体折叠所需的顶点/边/面方向。 - pReflect()、pModIcosahedron() 用多个平面反射把空间折叠到基本域，subdivisions 控制几何细分级别。 - fCapsule()、fCone()、fLineSegment()、fBox() 是局部 SDF primitive；fOpUnionRound() 和 fOpIntersectionRound() 做圆润布尔。 - fHolePart() / fHole() 构造壳面上的孔洞边界，holes() 根据折叠域 id 组合多处孔。 - spikes() 在若干方向放置圆锥刺；shell() 将球壳、孔洞和尖刺合成，并限制孔洞不要切掉尖刺根部。 - model() 对折叠后的点调用 shell()，map() 返回距离和材质 id。 - calcIntersection() 做 sphere tracing，calcNormal() 三轴差分法线，calcAO()、softshadow() 和 doLighting() 提供白色陶瓷/骨架质感。 这个样本适合学习“对称折叠 + 局部 SDF”如何生成复杂多孔生物/几何结构。它比手写全部杆件更可扩展，也比纯分形更可控。 Pass 结构如下： | Pass | Type | File …

**独特亮点**

对称结构优先考虑空间折叠，把局部几何复制到整个球面，而不是逐个摆放。；多孔壳体可以写成“外壳距离场；孔洞距离场”的布尔组合，再用 round union/intersection 修边。；尖刺和壳面连接处要单独限制孔洞裁切，否则容易出现刺根 artifact。；这类白色几何体很依赖 AO 和 soft shadow；没有局部遮蔽会显得扁平。

**学习动作**

- 在源码中定位“Soft Shadow 与方向可见度步进”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#238 Origami [318] / 318 字符级别的软阴影纸片 shader、#243 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo、#385 Soft Shadow Variation / raymarch 软阴影算法对照 shader

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 作者描述中已提到 spikes artifact，尖刺建模不是完全稳定的通用方案。
- 几何参数和二十面体折叠强绑定，改成其他多面体需要重写方向常量。

### #238 Origami [318] / 318 字符级别的软阴影纸片 shader

- 原站：https://www.shadertoy.com/view/ctGyWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/ctGyWK-Origami_318_.md)
- 学习位置：04 距离场建模与 Raymarching / Soft Shadow 与方向可见度步进
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：字形寻址、位图数据与 Shader 排版
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 318 字符级别的软阴影纸片 shader。它在循环中绘制多个旋转的圆角方形，用 SDF 抗锯齿、正弦调色和距离驱动的亮度衰减制造出彩色纸片层层叠放的折纸/软垫效果。

**做法拆解**

### 当前代码阅读 这是 Xor 的短代码折纸/纸片实验。宏 R 用 mat2(cos(a/4.+vec4(0,11,33,0))) 生成旋转矩阵，循环从外到内绘制多个圆角方形层。每层先用 a-=sin(a-=sin(...)) 让角度以接近四分之一转的方式平滑变化，再把坐标缩放居中，并用 clamp(u*R,-i,i) 计算圆角方形 SDF。 颜色 h 来自 sin(i+a/3.+vec4(1,3,5,0))，alpha A 使用 SDF 与分辨率做抗锯齿。最后的乘法 (l + h + .5*A*u.y/L)/L 把距离、颜色和垂直方向混在一起，产生类似纸面阴影和局部反弹光的软 shading。它没有真实光照模型，却用非常短的表达式模拟出了堆叠纸片的体积感。 ### 教学拆解建议 - 教学书中和其他 short-code 图形条目合并，讲“短代码里的 SDF 与调色压缩”。 - 可补一个圆角方形 SDF 的图解，说明 clamp 如何把平面坐标变成盒体边缘距离。 - 前端标签建议补 code-golf-2d-sdf、layered-rounded-square、soft-paper-shading。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 2，定位：案例样本。 学习说明： 一个 318 字符级别的软阴影纸片 shader。它在循环中绘制多个旋转的圆角方形，用 SDF 抗锯齿、正弦调色和距离驱动的亮度衰减制造出彩色纸片层层…

**独特亮点**

mat2(cos(angle + vec4(...))) 是极短的 2D 旋转写法。；用 clamp 到盒子边界再取长度，可以快速构造圆角方形 SDF。；短代码里可用同一个距离量同时控制 alpha、阴影和亮度。；分层循环加轻微旋转能在 2D 中模拟堆叠深度。

**学习动作**

- 在源码中定位“Soft Shadow 与方向可见度步进”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#130 Radiolarian #3 / 二十面体折叠的放射虫 SDF shader、#385 Soft Shadow Variation / raymarch 软阴影算法对照 shader、#243 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo

**边界与注意**

- 源码没有看到明确许可声明。
- 这是短代码视觉技巧，不是物理折纸模拟。
- 分类时应标为 short-code 2D SDF / layered paper shading。
