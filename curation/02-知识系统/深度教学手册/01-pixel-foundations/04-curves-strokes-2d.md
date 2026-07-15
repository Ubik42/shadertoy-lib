# 1.4 线段、Bezier、曲线距离与描边

[返回教学手册目录](../说明.md)

所属阶段：01 片元语言与二维构造

从点线距离进入曲线求最近点、内外核和矢量描边。

## 学习定位

### 要掌握的概念

- 线段、Bezier、曲线距离与描边
- 从点线距离进入曲线求最近点、内外核和矢量描边。

### 练习目标

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个二次 Bezier SDF 的教学实现。它完整展示了如何通过三次方程求最近点，并补上曲线两侧符号、控制点和等距线可视化。 | [doc](../../../01-深读源文档/逐篇分析/ltXSDB-Bezier_-_Signed_Distance.md) |
| #101 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_fourier_interpolation_mit） | 一个很适合作教学的 DFT 曲线插值 shader。它把离散点路径拆成 Fourier 系数，再在片元里重建连续曲线，显示“有限点集如何变成平滑周期曲线”。 | [doc](../../../01-深读源文档/逐篇分析/4lGSDw-Fourier_-_interpolation.md) |
| #292 Ishigami Kouko / 大型程序化漫画角色 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_programmatic_anime_portrait_preview_issue） | 一个大型程序化漫画角色 shader。它用 SDF 生成头、脸、身体和头发块面，再在命中点的局部 UV 中用 2D SDF/Bezier 画出漫画线稿，鼠标交互通过 buffer feedback 存 quaternion 状态。 | [doc](../../../01-深读源文档/逐篇分析/lcV3Dt-Ishigami_Kouko.md) |
| #315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | 已深读，建议二次审计（reviewed_visual_and_code_mit） | 一个用解析二次 Bezier 距离函数构造三维有机曲线的 raymarch shader。它把曲线最近点、连续段生成、曲线表面 UV、纹理位移、法线、阴影和 AO 放在一个单 pass 里，是学习“程序曲线变成可渲染 SDF”的高价值样本。 | [doc](../../../01-深读源文档/逐篇分析/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| #396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库 | 已深读，已有二次复查记录（reviewed_visual_and_code_public_domain） | Cairo 风格 GLSL 2D 矢量绘图库。它在 fragment shader 中维护绘图上下文、路径距离场、渐变/纹理 source、抗锯齿 stroke/fill、变换栈和查询接口，用一个 demo 展示图表、文字、圆角矩形、曲线… | [doc](../../../01-深读源文档/逐篇分析/lslXW8-2D_Vector_Graphics_Library.md) |
| #177 Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例 | 已深读，已有二次复查记录（reviewed_visual_and_code_glorious_line_sdf_cc0_deep） | 一个面向实用绘制的 2D SDF 线段库示例。它用 LineDistField 将任意端点线段转换到局部坐标，统一处理线宽、长度、圆角端点和虚线切分，再通过导数 dFdy 把距离场转成抗锯齿覆盖率。包装函数分别提供像素单位线、UV 单位线… | [doc](../../../01-深读源文档/逐篇分析/4tc3DX-Glorious_Line_Algorithm.md) |
| #151 Rasterizer - Object / 片元着色器实现的软件三角形光栅器 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个片元着色器实现的软件三角形光栅器。它把程序生成的变形 mesh 投影到屏幕，对每个像素遍历三角形并做重心插值、深度测试和纹理光照，最终渲染出一个多面体对象。 | [doc](../../../01-深读源文档/逐篇分析/4slGzn-Rasterizer_-_Object.md) |
| #686 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹 | 已深读，已有二次复查记录（reviewed_visual_and_code_hyperbolic_poincare_weave） | 一个 Poincare 圆盘里的双曲 Truchet 织纹。代码把屏幕点反复反演回基础双曲域，在每个域内随机配对边并画 Bezier 连接线，再用多层描边和外圈装饰做出 Escher 式编织图案。 | [doc](../../../01-深读源文档/逐篇分析/tljyRR-Hyperbolic_Poincare_Weave.md) |

### 横向比较顺序

- 2D SDF、曲线与覆盖率：12 个。先读 #264 Discoteq 2 / 18 行的极简发光线条 shader、#290 cube wave 3 / 极简的线框立方体波、#439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- SDF 表面查询与光线步进：4 个。先读 #700 sin_wave / 黑白正弦高度场切片 shader、#820 yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个交互式多面体编织链 SD...、#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 解析射线求交：1 个。先读 #151 Rasterizer - Object / 片元着色器实现的软件三角形光栅器，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- 空间折叠与分形距离估计：1 个。先读 #686 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- 坐标、时间与直接着色：1 个。先读 #354 It's a Question of Time / 用 Descartes configuration 生成 Ap...，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | 已深读，建议二次审计（reviewed_visual_and_code_mit） | 一个用解析二次 Bezier 距离函数构造三维有机曲线的 raymarch shader。它把曲线最近点、连续段生成、曲线表面 UV、纹理位移、法线、阴影和 AO 放在一个单 pass 里，是学习“程序曲线变成可渲染 SDF”的高价值样本。 | [doc](../../../01-深读源文档/逐篇分析/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| #439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目 | 已深读，建议二次审计（reviewed_visual_and_code_sigmoids_sines_2d） | 一个纯数学 2D procedural 条目。它的重点是用 sigmoid 限幅、sine 相位组、手写递归式变量依赖和多采样时间偏移，制造类似反馈/液体的迷幻结构，而不需要真正的 buffer feedback。 | [doc](../../../01-深读源文档/逐篇分析/ltfXzj-_SIG15_sigmoids_n_sines.md) |

本章学习目标：从点线距离进入曲线求最近点、内外核和矢量描边。

## 本章技术分布

- Shader 数量：20
- 难度范围：1-5
- 角色结构：教程 8，核心 4，案例 3，参考 2，进阶 2，封顶 1
- 预览能力：完整可预览 18，视觉可预览 2
- 整理质量：初次深读 20，二次复查 17，二次审计候选 8

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 二维 SDF 基元、布尔组合与轮廓 | 10 |
| Shaping、阈值、Mask 与图层混合 | 5 |
| 平铺、极坐标、对称与重复图案 | 3 |
| 材质载荷、对象装配与复杂 Map 查询 | 2 |
| Hash、伪随机与采样序列 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 波面、海洋、水滴与水面光学 | 1 |
| 镜像、极坐标折叠与万花筒对称 | 1 |
| 屏幕导数、像素覆盖率与抗锯齿 | 1 |
| 球、平面、盒与解析最近命中 | 1 |
| 闪电、极光、霓虹与发光能量线 | 1 |
| 纹理坐标、过滤、LOD 与重采样 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D SDF、曲线与覆盖率（12）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 二维 SDF 基元、布尔组合与轮廓、Shaping、阈值、Mask 与图层混合、Hash、伪随机与采样序列。 本章目标仍然是：从点线距离进入曲线求最近点、内外核和矢量描边。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #264 Discoteq 2 / 18 行的极简发光线条 shader | 1 | 教程 | smoothstep(width, 0, abs(distance)) 是画发光细线的核心模式。；线条的位移幅度可以按 abs(x) 衰减，制造中心清晰、两端拖尾的镜头感。；多条… |
| #290 cube wave 3 / 极简的线框立方体波 | 1 | 教程 | 线框几何可先把 3D 顶点投影成 2D，再用 point-segment distance 画边。；对 tile 图案，采样周围 2x2 cell 可以避免边界裁切。；tanh(… |
| #439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目 | 2 | 案例 | x/(1+abs(x)) 是便宜稳定的软限幅函数，适合把激烈函数压回可显示范围。；多个 phase 错开的 sine 叠加，可以得到比单层 sin 更复杂的流动图案。；把前一步输… |
| #452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | 3 | 教程 | 曲线 SDF 的关键不是采样，而是对距离函数导数求根，找到有限个候选最近点。；对退化控制点做微小扰动，是 shader 中避免 NaN 和不稳定分支的实用办法。；signed d… |
| #177 Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例 | 2 | 教程 | 任意方向线段可以先投影到局部坐标，再当作轴对齐矩形/胶囊处理。；把圆角半径限制在 thick.y 内，可以防止圆角超过线宽导致形状翻转。；用 dFdy 做覆盖率尺度，可以让线条在… |
| #422 Brush Experiment 2 / 2D 程序笔刷实验 | 2 | 案例 | 2D 笔刷的最小信息集是“距离到 stroke”和“沿 stroke 的参数”。；任意方向 stroke 可先旋转到局部坐标再处理。；笔刷纤维适合用沿笔画方向拉伸的 noise，… |

### SDF 表面查询与光线步进（4）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 材质载荷、对象装配与复杂 Map 查询、包围代理、分层查询与混合加速、波面、海洋、水滴与水面光学。 本章目标仍然是：从点线距离进入曲线求最近点、内外核和矢量描边。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #700 sin_wave / 黑白正弦高度场切片 shader | 2 | 教程 | 高度函数可以通过薄切片距离场转成 3D 线框，适合做教学和可视化。；非严格 SDF 的场景可以用小于 1 的步长系数保守 march。；单色线框不需要复杂光照，距离到目标曲面本身… |
| #820 yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个交互式多面体编织链 SD... | 3 | 核心 | 多面体装饰优先做 symmetry folding，再在基本域里写一小段结构。；编织链可以先写成局部曲线坐标的 SDF，再映射到复杂路径上。；obj id 对调试复杂 SDF 非… |
| #315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | 4 | 进阶 | 3D 二次 Bezier 每段位于一个平面，可以复用 2D Bezier 最近点公式求距离。；曲线建模可以用“上一段终点和切线外推 + hash 随机偏转”生成连续分叉感。；ma… |
| #292 Ishigami Kouko / 大型程序化漫画角色 shader | 5 | 封顶 | 角色脸部可以用简单 3D SDF 建体，再把五官作为局部 2D 程序贴图投射到表面。；眨眼/表情参数集中在 FacialInfo，比直接改几何更容易做动画。；头发用独立 marc… |

## 案例详解

### #452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现

- 原站：https://www.shadertoy.com/view/ltXSDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltXSDB-Bezier_-_Signed_Distance.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个二次 Bezier SDF 的教学实现。它完整展示了如何通过三次方程求最近点，并补上曲线两侧符号、控制点和等距线可视化。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. 起点和终点固定，鼠标点或时间动画决定曲线经过的中间位置，再反推出真正的二次 Bezier 控制点。 2. 近共线时先微扰控制点，避免后续除以二次项长度平方时出现零除。 3. 点到曲线距离平方对参数求导后得到三次方程，求根函数返回最多三个实数候选。 4. 所有候选参数钳制到 0 到 1，分别还原曲线点并取最短距离，端点最近的情况也因此被覆盖。 5. 最近距离本身没有方向，signBezier 另用控制三角形和叉积判断点位于曲线哪一侧。 6. 有符号距离驱动橙蓝两侧、指数明暗、密集等距线和白色零等值线；控制点则提前输出在最上层。 ### 关键算法 **1. 近共线退化保护。** [1] 检查 abs(2B-A-C)；两个分量都小于 1e-6 时，B 加上 1e-4。此时二次项 b=A-2B+C 原本接近零，公式会退化成线段并在 dot(b,b) 处分母趋零。微扰保住统一求解路径，但也意味着极端退化时距离是近似值。 **2. 最近点转成三次方程。** 二次曲线写成 Q(t)=A+2at+bt²，令 D(t)=|Q(t)-p|²。最近点满足： \[ D'(t)=2(Q(t)-p)\cdot Q'(t)=0 \] 展开后是三次方程。源码把归一化系数存入 k，solveCubic 在判别式非负时用立方根求唯一实根，在判别式为负时用三角形式返回三个实根。 **3. 候选根必须限制在线段参数域。** [3] 将三个根逐个 clamp 到 [0,1]，再计算 A+(2a+bt)t。根落在区间外时会变成端点 0 或 1，因此无需另写端点分支。重复候选不影响最小值，固定评估三次也比动态根列…

**独特亮点**

曲线 SDF 的关键不是采样，而是对距离函数导数求根，找到有限个候选最近点。；对退化控制点做微小扰动，是 shader 中避免 NaN 和不稳定分支的实用办法。；signed distance 可视化时同时画控制点、曲线和 iso-lines，能快速验证算法正确性。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#211 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#354 It's a Question of Time / 用 Descartes configuration 生成 Ap...、#422 Brush Experiment 2 / 2D 程序笔刷实验、#829 Time Coordinates / Doctor Who 风格的时间坐标线框 shader

**边界与注意**

- 这里只覆盖二次 Bezier，三次 Bezier 或 spline 需要不同的最近点求解策略。
- solveCubic 的数值稳定性足够教学和实时视觉，但工程字体渲染场景仍需更严格测试。

### #101 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader

- 原站：https://www.shadertoy.com/view/4lGSDw
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lGSDw-Fourier_-_interpolation.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fourier_interpolation_mit）
- 技术标签：Shaping、阈值、Mask 与图层混合、预计算缓存、昂贵查询复用与加速层
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个很适合作教学的 DFT 曲线插值 shader。它把离散点路径拆成 Fourier 系数，再在片元里重建连续曲线，显示“有限点集如何变成平滑周期曲线”。

**做法拆解**

### 当前代码阅读 这是单 Image pass，源码为 MIT License。核心数据是 kPath[38]，一组 2D 点坐标。 前半段用 sdSegmentSq() 和 sdPointSq() 绘制原始折线和红色采样点。随后在每个像素里计算路径的离散 Fourier 变换：对 k=0..19，遍历 38 个点，把 x 和 y 坐标分别投影到复指数 vec2(cos(an), sin(an)) 上，得到 fcsX[k] 和 fcsY[k] 两组复系数。 反变换部分按时间 ani 控制进度，在 256 个插值点上求和 20 个频率项：q.x/q.y += w*dot(fcsX/Y[k], ex)/NUM。每个新点和上一个点组成线段，用 sdSegmentSq() 判断当前像素离插值曲线的距离并绘制黑线。最后加轻微 vignette。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 归入 math-visualization、fourier、line-rendering 主题。 - 和 epicycle / Fourier drawing 类条目建立关联。 - 可在前端加一张原始点、折线、插值线的对比说明。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 3，定位：教程样本…

**独特亮点**

2D 点可以把 x/y 分开做 DFT，再用同一组频率反变换重建路径。；对小点集，直接在 shader 中计算 Fourier 系数可读性很高，适合教学。；用距离到线段的 signed-distance 风格测试，可以无贴图绘制细线。；动画只需控制反变换采样上限，就能展示曲线逐步绘制过程。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#354 It's a Question of Time / 用 Descartes configuration 生成 Ap...、#177 Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例、#290 cube wave 3 / 极简的线框立方体波、#738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader

**边界与注意**

- 每像素都重新计算 DFT，性能上不是生产写法；真实工具应预计算系数。
- 曲线是周期闭合插值，处理开放路径或尖锐转角时会有 Fourier 过冲。
- 授权为 MIT，可复用时保留版权和许可文本。

### #292 Ishigami Kouko / 大型程序化漫画角色 shader

- 原站：https://www.shadertoy.com/view/lcV3Dt
- 深读：[doc](../../../01-深读源文档/逐篇分析/lcV3Dt-Ishigami_Kouko.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_programmatic_anime_portrait_preview_issue）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个大型程序化漫画角色 shader。它用 SDF 生成头、脸、身体和头发块面，再在命中点的局部 UV 中用 2D SDF/Bezier 画出漫画线稿，鼠标交互通过 buffer feedback 存 quaternion 状态。

**做法拆解**

### 当前代码阅读 三 pass：Common 提供工具函数、SDF、Bezier、quaternion、hash/noise 和 buffer memory 宏；Buffer B 用几个像素存鼠标旋转状态；Image 做角色建模、纹理和渲染。Buffer B 的 POINTER_ROT/TIME/PRESS/MOUSE 通过 texelFetch(iChannel2, ivec2(P),0) 读取上一帧状态，拖动鼠标时写入当前 quaternion，松开后用 quaternionLerp 在 RECOVER_TIME=2 秒内回正。 Image pass 的基础身体由 animeHead、neck、body 组成。头部用额头 ellipsoid、下巴 round cone、脸颊 ellipsoid、鼻梁/下颚平面切除和鼻子 pyramid 组合；身体和手臂用 capsule/segment 组合。材质不是贴图，而是把命中点投影到局部 2D 坐标后调用 getEyeTexture/getNoseTexture/getLipTexture/getScarTexture/getEarTexture/getFlushTexture，这些函数大量使用 Bezier、ellipse、capsule 和 line distance 画漫画眼、眉毛、嘴、疤痕和红晕。update 以 12fps 量化时间生成眨眼，并把根骨骼随时间轻微旋转。 头发单独处理：animeHair 用两个 sdRoundCone 形成粗略发体，并把极角/纵向参数写进 material；getHairTexture 在这个参数空间画条状发束、刘海、侧发和…

**独特亮点**

角色脸部可以用简单 3D SDF 建体，再把五官作为局部 2D 程序贴图投射到表面。；眨眼/表情参数集中在 FacialInfo，比直接改几何更容易做动画。；头发用独立 marching 并分前后两次覆盖，是处理透明/遮挡关系的实用技巧。；小 buffer 像素可以作为跨帧交互状态内存，适合存相机旋转、按键和鼠标状态。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#422 Brush Experiment 2 / 2D 程序笔刷实验、#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#211 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#820 yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个交互式多面体编织链 SD...

**边界与注意**

- 当前本地 renderer 没有成功跑出 Image/Buffer B 的有效结果，预览为黑屏。
- 代码体量大且大量参数手调，换角色或表情需要理解局部坐标和 Bezier 线稿。
- 黑白漫画风主要靠程序线条和二值混合，抗锯齿依赖 pixelSize，分辨率变化需复查。

### #315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...

- 原站：https://www.shadertoy.com/view/ldj3Wh
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldj3Wh-Quadratic_Bezier_-_distance.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：4 / 进阶，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_mit）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个用解析二次 Bezier 距离函数构造三维有机曲线的 raymarch shader。它把曲线最近点、连续段生成、曲线表面 UV、纹理位移、法线、阴影和 AO 放在一个单 pass 里，是学习“程序曲线变成可渲染 SDF”的高价值样本。

**做法拆解**

### 当前代码阅读 这是 single image pass。重点不是普通 primitive 拼接，而是把 3D 二次 Bezier 曲线转为可 raymarch 的距离场。 关键路径： - sdBezier(pos, A, B, C) 是核心函数。二次 Bezier 的最近点参数需要解三次方程，代码区分单根和三根情况，并用 cos_acos_3() 近似减少 acos/cos 成本。 - mapD() 从三点 A/B/C 开始，循环生成 8 段连续 Bezier。每段末端用 hash 生成下一段方向，半径按曲线参数变化，得到渐细尾部或虫状厚度。 - mapDUV() 在距离之外还返回沿曲线的参数和环向角度，用于在曲线表面构造贴图坐标。 - mapB() 通过 textureLod(iChannel0, uv, 1.0) 取纹理强度做微小 displacement，calcNormal() 用带 bump 的距离函数求法线。 - intersect() 先求地面，再用 iBox() 给曲线区域做包围盒裁剪，包围盒内最多 128 步 sphere tracing。 - 末端 shading 包含软阴影、AO、Fresnel、天空 dome、地面贴图和雾化，渲染结构是典型 iq 风格的紧凑 raymarch demo。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/3871...jpg | 0:4dfGRr | #…

**独特亮点**

3D 二次 Bezier 每段位于一个平面，可以复用 2D Bezier 最近点公式求距离。；曲线建模可以用“上一段终点和切线外推 + hash 随机偏转”生成连续分叉感。；mapDUV() 这类同时返回距离和局部参数的函数，适合后续贴图、条纹、环向花纹和程序材质。；先用 iBox() 裁剪 raymarch 区域，可以避免远处大量无效步进。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#292 Ishigami Kouko / 大型程序化漫画角色 shader、#686 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#264 Discoteq 2 / 18 行的极简发光线条 shader、#422 Brush Experiment 2 / 2D 程序笔刷实验

**边界与注意**

- 半径变化后源码注释也说明距离不是严格 SDF，复杂改造时需要注意步长安全性。
- 场景只有单束曲线和地面，不包含通用曲线编辑或多对象数据结构。
- 纹理输入会影响材质观感；如果没有该 texture，曲线仍能渲染，但 bump 和颜色会弱很多。

### #396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库

- 原站：https://www.shadertoy.com/view/lslXW8
- 深读：[doc](../../../01-深读源文档/逐篇分析/lslXW8-2D_Vector_Graphics_Library.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_public_domain）
- 技术标签：二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass common 1，image 1；input texture 2；预览 完整可预览

**为什么读它**

Cairo 风格 GLSL 2D 矢量绘图库。它在 fragment shader 中维护绘图上下文、路径距离场、渐变/纹理 source、抗锯齿 stroke/fill、变换栈和查询接口，用一个 demo 展示图表、文字、圆角矩形、曲线和发光形状。

**做法拆解**

### 当前代码阅读 Common tab 是库主体，开头列出公开 API：set_source_* 设置颜色、渐变或纹理源；set_line_width、set_blur、premultiply_alpha、depth_test 控制绘制状态；circle、ellipse、rectangle、rounded_rectangle、grid、rings、move_to、line_to、curve_to、close_path 负责 path 构造；fill、stroke、stroke_isolines 输出结果；save/restore、translate/rotate/scale/transform 提供上下文变换。 内部 Context 保存当前像素位置、query 位置、shape 距离、clip、scale、line width、blur、source、path 起点/终点、blend mode 和 depth。库通过 SDF/距离场方式累积当前路径，再根据 fill/stroke 的距离和像素宽度做抗锯齿。in_fill 和 in_stroke 让 demo 能根据鼠标/查询点改变颜色，形成 hover 式反馈。 Image tab 的 paint 是用法示例：清屏渐变、画 grid、画 1D/2D graph、填充椭圆和圆、描边、画模糊阴影、保存/恢复变换后绘制发光五边形、使用纹理和渐变填充圆角矩形、绘制盾牌形贝塞尔路径，最后用字体纹理画字母表。 ### 教学拆解建议 - 在手册里新增“工具库型 shader 如何阅读”的说明：先看 Common API，再看 Image demo。 - 把 Context…

**独特亮点**

用 SDF/path distance 统一表示 fill、stroke、blur 和 hover 查询。；把绘制状态集中到 Context，GLSL 里也能模拟 retained drawing API。；save(ctx) / restore(ctx) 宏能让局部变换不污染后续图形。；图表可以通过函数值和数值梯度转成距离场后直接 stroke/fill。；字体可作为纹理 atlas 输入，和矢量形状共用同一套 source/blend 管线。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#292 Ishigami Kouko / 大型程序化漫画角色 shader、#439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目、#177 Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例、#211 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader

**边界与注意**

- 库作者声明主体发布到 public domain，但源码也说明部分 estimator 来自其他 shader，具体片段仍需按注释核对。
- 这是 immediate-style fragment 绘制库，不适合大量独立对象的复杂 UI 状态管理。
- 字体和纹理填充依赖外部 texture 输入。

### #177 Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例

- 原站：https://www.shadertoy.com/view/4tc3DX
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tc3DX-Glorious_Line_Algorithm.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：2 / 教程，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_glorious_line_sdf_cc0_deep）
- 技术标签：屏幕导数、像素覆盖率与抗锯齿、Shaping、阈值、Mask 与图层混合、Shader GUI、编辑器与可视化工具、二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个面向实用绘制的 2D SDF 线段库示例。它用 LineDistField 将任意端点线段转换到局部坐标，统一处理线宽、长度、圆角端点和虚线切分，再通过导数 dFdy 把距离场转成抗锯齿覆盖率。包装函数分别提供像素单位线、UV 单位线、填充线、描边线和虚线，mainImage 则把这些能力摆成测试板。 在学习地图里，它适合放在“2D SDF 图形与 UI 绘制”分支。相比复杂场景，它更像一个可以直接搬进工具、调试界面和游戏 HUD 的基础组件。

**做法拆解**

### 当前代码阅读 源码开头明确声明 CC0，并在注释里列出功能：抗锯齿、矩形/正方形/线/圆/圆角矩形、方形或圆形端点、描边、虚线动画、分辨率相关或无关单位。核心函数是 LineDistField，其余 FillLinePix、DrawOutlinePix、FillLine、FillLineDash、DrawOutline 都是围绕它的包装。 LineDistField(vec2 uv, vec2 pA, vec2 pB, vec2 thick, float rounded, float dashOn) 的思路很清楚： 1. 先根据端点 pA/pB 得到线段中点 mid、方向向量 unit、长度 lenD 和垂直方向 perp。 2. 把当前像素 uv 投影到线段局部坐标：dpx 是沿线方向距离，dpy 是垂直线段方向距离。 3. distx 描述超过线段长度端点的距离，disty 描述超过线宽的距离。 4. length(vec2(max(0, distx), max(0, disty))) - rounded 负责圆角区域，min(dist, max(distx, disty)) 则把内部矩形和圆角外部组合成统一 SDF。 5. 如果启用 dash，就用 repeat(dpx/dashScale + iTime) 生成沿线方向的三角波，并通过 max 和原线段距离场相交，切出虚线段。 抗锯齿来自导数。像素单位函数里先取 scale = abs(dFdy(uv).y)，把用户输入的像素线宽换算到当前 UV 空间；最终用 saturate(df / scale) 把 SDF 距离变成覆盖率。UV 单位函数则直接…

**独特亮点**

任意方向线段可以先投影到局部坐标，再当作轴对齐矩形/胶囊处理。；把圆角半径限制在 thick.y 内，可以防止圆角超过线宽导致形状翻转。；用 dFdy 做覆盖率尺度，可以让线条在不同分辨率下保持平滑边缘。；描边、虚线、圆端点都能作为同一个 SDF 的变体，而不需要维护多套绘制函数。；端点调试标记对这类几何工具很有价值，能快速发现坐标和单位问题。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#354 It's a Question of Time / 用 Descartes configuration 生成 Ap...、#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目、#101 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader

**边界与注意**

- 作者注释里也提示 outline 形状可能仍有小 bug，实际工程使用前要按目标场景测试。
- dFdy(uv).y 假设局部尺度较规整，复杂非均匀变换下可能需要更稳健的 fwidth。
- 这是 2D 屏幕图形工具，不是 3D SDF raymarching 场景。

### #151 Rasterizer - Object / 片元着色器实现的软件三角形光栅器

- 原站：https://www.shadertoy.com/view/4slGzn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4slGzn-Rasterizer_-_Object.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、纹理坐标、过滤、LOD 与重采样、球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个片元着色器实现的软件三角形光栅器。它把程序生成的变形 mesh 投影到屏幕，对每个像素遍历三角形并做重心插值、深度测试和纹理光照，最终渲染出一个多面体对象。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理。func 根据参数生成网格顶点/属性，setRotation、setTranslation 构造模型视图矩阵，主循环遍历 128 个三角形。每个三角形投影到屏幕后，用 cross2d 计算子三角面积判断当前像素是否在三角形内。 通过重心坐标插值法线、遮蔽、UV 和 1/z，再用 pixelShader 做纹理与光照。它本质上在每个像素里循环所有三角形，维护最近深度，模拟常规 GPU raster pipeline 的 primitive assembly、inside test、perspective-correct interpolation 和 fragment shading。 ### 教学拆解建议 - 标签建议：软件三角形光栅器、重心坐标、透视正确插值、深度测试、wire overlay、版权受限学习材料。 - 与 Da Rasterizer 做前后章节衔接：先点线投影，再三角形填充。 - 手册中建议配一段公式解释 attr = (sum bary * attr/z) / (sum bary * 1/z)。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：参考样本。 学习说明： 一个片元着色器实现的软件三角形光栅器。它把程序生成的变形 mesh 投影到屏幕，对每个像素遍历三角形并做重心插值、深度测试和纹理光照，最终渲染出一个多面体对象。 学习要点： - 用 cross product 的符号…

**独特亮点**

用 cross product 的符号可以快速做 2D 三角形 inside test。；透视正确插值要插值 attr/z 和 1/z，最后再相除。；shader 内软件光栅化适合解释传统管线，而不是追求性能。；程序 mesh + 软件 rasterizer 可以作为比较 raymarch/SDF 的教学案例。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#354 It's a Question of Time / 用 Descartes configuration 生成 Ap...、#820 yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个交互式多面体编织链 SD...、#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader

**边界与注意**

- 每像素遍历 128 个三角形，复杂度随三角形数线性增长。
- 只有单对象、简单材质和简化深度测试，不是通用渲染器。
- 权利标记含 copyright/redistribution 限制，公开再分发需谨慎。

### #686 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹

- 原站：https://www.shadertoy.com/view/tljyRR
- 深读：[doc](../../../01-深读源文档/逐篇分析/tljyRR-Hyperbolic_Poincare_Weave.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hyperbolic_poincare_weave）
- 技术标签：Truchet、六边形与结构化格网
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Poincare 圆盘里的双曲 Truchet 织纹。代码把屏幕点反复反演回基础双曲域，在每个域内随机配对边并画 Bezier 连接线，再用多层描边和外圈装饰做出 Escher 式编织图案。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。代码默认使用 N=3、Q=8 定义双曲域，也提供 pentagon 和 half-plane 等可选宏。 initDomain 根据 N/Q 计算 Poincare 圆盘中的基础反射圆。transform 对点做圆反演/双曲反射，主流程会多次折叠点，把任意位置映射回基础域。鼠标位置也可通过 mouseInversion 被反演到圆盘中，并参与时间旋转。 Polygon 是图案绘制核心。它构造基础多边形顶点、边中点和法线，再用 hash 做随机边配对。doSeg 在配对边之间绘制二次 Bezier 曲线，并通过多层 stroke、drop shadow、颜色线、内侧细线和外圈 ring blend 形成织纹层次。圆盘外还绘制黑白边界环和刻度式装饰。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 记录 N、Q、PENTAGON、HALF_PLANE 组合的视觉变化。 - 把圆反演折叠流程整理成数学笔记，供 AI 生成双曲图案时调用。 - 检查鼠标交互在本地查看器中的可用性。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 4，定位：核心样本。 学习说明： 一个 Poincare …

**独特亮点**

双曲图案可以先通过反射/圆反演把点折回基础域，再只在基础多边形里写一次局部绘制逻辑。；边中点配对 + Bezier 连接，是构造 Truchet weave 的通用方法。；同一条曲线用阴影、粗描边、彩色主线和细内线分层绘制，会比单线条更像真实编织物。；外圈 ring blend 能把数学圆盘边界变成装饰边框，而不是硬裁切。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#211 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#422 Brush Experiment 2 / 2D 程序笔刷实验、#292 Ishigami Kouko / 大型程序化漫画角色 shader、#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...

**边界与注意**

- 双曲几何参数和绘制逻辑耦合较深，改 N/Q 后需要复查局部曲线是否仍然美观。
- 当前是 2D 图案 shader，不适合作为三维场景 raymarch 参考。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #211 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader

- 原站：https://www.shadertoy.com/view/7lcyz8
- 深读：[doc](../../../01-深读源文档/逐篇分析/7lcyz8-KITTIES_.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完全程序化的 2D 小猫贴纸 shader。它用格子随机生成猫的颜色、体型、斑纹和姿态，再用 egg、capsule、circle、heart、triangle 等 SDF 组合身体、头部、耳朵、眼睛、尾巴和描边。

**做法拆解**

### 当前代码阅读 单 Image pass，核心是一个程序化猫生成器。Cat 结构缓存每只猫的体型、旋转、毛色、眼色、肚皮色、随机值、斑纹开关和类型。GetCat(uv) 先按 floor(uv*2) 把画面分成猫咪格子，再用 FBMRandom(cUV) 选择 5 套基色、眼睛、旋转角、身体高度、屁股宽度、深色脸、心形标记、斑点和 tabby 条纹。 几何全部由 2D SDF 组成：身体是 UnevenCapsule，头部是 Egg，耳朵也是旋转后的 egg，鼻子/嘴部用 Isosceles 与圆形组合，眼睛用圆形、瞳孔和高光构成。HeadMarkings 用心形、顶部斑纹、脸部斑块和 tabby mark 叠加毛色；BackPattern 在身体上画三角斑点或条纹。 尾巴由三次 Bezier 风格的 interpolate(a,b,c,d,p) 采样成 20 段线段，再用 Spline 到线段距离的 min 形成连续曲线 SDF。DoOutline 对负距离区域按厚度混入 outline color，因此身体、头、尾巴和须线都有统一描边。 SceneSDF 先在重复格内绘制身体和肚皮，再把头部、尾巴、阴影依次叠上。主函数让全局坐标随时间向 x 方向滚动，形成不断经过屏幕的猫咪阵列。 ### 教学拆解建议 - 标签建议：2D character generator、SDF sticker、Cat struct、random palette、Bezier tail、outline compositing。 - 手册中建议列出“参数生成 -> 部件 SDF -> 斑纹 mask -> outline -> 阵列滚…

**独特亮点**

角色贴纸可以用结构体保存一组随机外观参数，再由多个 SDF 部件组合。；Bezier 曲线采样成线段距离场，是画尾巴、绳子、须线的简单办法。；毛色斑纹不需要纹理，局部 SDF mask 就能生成 heart、spots 和 tabby stripes。；floor 分格加 hash 可快速做无限角色阵列。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#422 Brush Experiment 2 / 2D 程序笔刷实验、#829 Time Coordinates / Doctor Who 风格的时间坐标线框 shader、#354 It's a Question of Time / 用 Descartes configuration 生成 Ap...、#292 Ishigami Kouko / 大型程序化漫画角色 shader

**边界与注意**

- 画面受原设计参考影响，复用时要注意素材风格来源。
- SDF 部件按绘制顺序混色，不是真正分层矢量图系统。
- 随机种子依赖鼠标值参与 FBMRandom，交互状态会改变猫咪分布。

### #354 It's a Question of Time / 用 Descartes configuration 生成 Ap...

- 原站：https://www.shadertoy.com/view/lljfRD
- 深读：[doc](../../../01-深读源文档/逐篇分析/lljfRD-It_s_a_Question_of_Time.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、Shaping、阈值、Mask 与图层混合、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 Descartes configuration 生成 Apollonian circle packing 的 2D shader。它把不同半径层级映射成钟表、齿轮和螺丝，并用 SDF fill/stroke 和时间旋转指针强化“时间机器”主题。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。主体函数 apollonian 使用 Descartes configuration 来寻找当前点所属的 Apollonian circle。初始配置来自对称 Steiner chain：一个负 bend 的外圆和三个相切内圆。随后最多 7 次迭代，每次找离采样点最远的圆，把它替换成 Descartes 新解，直到找到包含该点的圆或半径过小。 scene 根据返回的局部圆坐标和半径决定画什么。半径大于 .3 时画 clock：圆盘、外圈、小时/分钟刻度、两根随时间旋转的指针和中心点。半径 .05-.3 之间画 gear，用角度 modulo 生成齿；更小的圆画 screw。鼠标按下时可对 UV 做 circle inversion，改变 packing 的映射位置。 ### 教学拆解建议 - 标签建议：Apollonian packing、Descartes configuration、circle inversion、钟表、齿轮、2D SDF 绘制。 - 手册中应画出 bend、外圆负曲率、替换最远圆的迭代思路。 - 可作为数学图案如何转成语义插画的案例。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统。难度 3，定位：核心样本。 学习说明： 一个用 Descartes configuration 生成 Apollonian circle packing 的 2D shader。它把不…

**独特亮点**

Apollonian packing 不一定要显式生成所有圆，可以按当前点局部迭代找到所属圆。；半径层级可以直接驱动语义绘制：大圆画主体，小圆画装饰。；stroke、fill、sdfRect、sdfCircle 组合足够画复杂 2D 图标。；circle inversion 是给 2D packing 增加交互变化的有效方式。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目、#211 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#177 Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例、#422 Brush Experiment 2 / 2D 程序笔刷实验

**边界与注意**

- 迭代深度固定，极小圆层级会被截断。
- 图案是局部判定绘制，不保留全局圆对象列表，做选择或编号不方便。
- 色彩和主题强绑定钟表装饰，作为通用 packing 可视化还要重写绘制层。

### #738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader

- 原站：https://www.shadertoy.com/view/WdK3Dz
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdK3Dz-NEON_LOVE.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个二次贝塞尔 SDF 霓虹心形 shader。它从参数心形曲线取点，拼成移动的 Bezier 曲线段，用距离场生成白色核心和粉/蓝 glow，形成沿心形轨迹流动的霓虹灯笔划。

**做法拆解**

### 当前代码阅读 getHeartPosition 使用经典 heart curve 参数方程生成心形点。getSegment 每帧沿心形轨迹取 8 个点，使用相邻点的中点构造多段 quadratic Bezier，并通过 sdBezier 计算当前像素到这些曲线段的最小距离。两个 segment 使用不同 offset，因此显示成两条相隔的心形笔划。 getGlow(dist, radius, intensity) 用 pow(radius/dist, intensity) 生成霓虹外发光，核心则用 smoothstep 做白色细线。主函数先渲染粉色段，再渲染蓝色段，最后做 1-exp(-col) tonemap 和 gamma。 ### 教学拆解建议 - 教学书中和 2D SDF glyph、Bezier neon、trail glow 放在一组。 - 可补“参数曲线采样点如何变成连续 Bezier 距离场”的过程图。 - 前端标签建议补 bezier-sdf、parametric-curve、neon-glow-template。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。 学习说明： 一个二次贝塞尔 SDF 霓虹心形 shader。它从参数心形曲线取点，拼成移动的 Bezier 曲线段，用距离场生成白色核心和粉/蓝 glow，形成沿心形轨迹流动的霓虹灯笔划。 学习要点： - 复杂曲线可先采样成点，再用相邻中点组成连续…

**独特亮点**

复杂曲线可先采样成点，再用相邻中点组成连续 quadratic Bezier。；sdBezier 可用于高质量曲线描边，比折线距离更平滑。；霓虹 glow 可以从 pow(radius/dist, intensity) 开始，再加白色核心。；多个 offset segment 能制造“沿路径流动”的动画。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#264 Discoteq 2 / 18 行的极简发光线条 shader、#290 cube wave 3 / 极简的线框立方体波、#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#151 Rasterizer - Object / 片元着色器实现的软件三角形光栅器

**边界与注意**

- Common 里是 MIT 风格许可，复用时保留版权和许可文本。
- 源码注释提到锐角处远场 SDF 会有 crease，作者也引用了修复方向。
- 当前效果是局部心形笔划，不是完整文字排版系统。

### #439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目

- 原站：https://www.shadertoy.com/view/ltfXzj
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltfXzj-_SIG15_sigmoids_n_sines.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：2 / 案例，优先级 89
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sigmoids_sines_2d）
- 技术标签：平铺、极坐标、对称与重复图案、Shaping、阈值、Mask 与图层混合、运动模糊、重投影与时域屏幕效果、二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯数学 2D procedural 条目。它的重点是用 sigmoid 限幅、sine 相位组、手写递归式变量依赖和多采样时间偏移，制造类似反馈/液体的迷幻结构，而不需要真正的 buffer feedback。

**做法拆解**

### 当前代码阅读 这是单 Image pass，没有外部输入。代码很短，核心只有 sigmoid()、iter()、scene() 和 mainImage()。 sigmoid(x) 使用 x/(1+abs(x))，把任意值压到有限范围。iter(p, a, wt, ws, t, m, stereo) 构造四个 phase，使用时间频率 wt、空间频率 ws、角度 a、局部 zoom 和 stereo/pan 偏移生成四组 sine，再把它们求和后过 sigmoid。 scene() 不是循环写法，而是手工串起 p0 到 p13：反复把上一次的函数值当成下一次的 m 或除数，形成非线性反馈感。颜色由若干 p 值组合成 r/g/b，并用 canary = min(abs(p1), abs(p2), ...) 找接近零的边界，再用很陡的 sigmoid 把边界压暗/提边。mainImage() 对 scene() 采样 9 次，既做抗锯齿也做极小时间偏移的 motion blur。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 与真正 self-feedback shader 对比，整理“单 pass 非线性递归 vs 多 pass 历史反馈”。 - 归到 2D procedural / psychedelic / sigmoid-shaping 主题。 - 若做前端展示，可补充动态预览，因为静态…

**独特亮点**

x/(1+abs(x)) 是便宜稳定的软限幅函数，适合把激烈函数压回可显示范围。；多个 phase 错开的 sine 叠加，可以得到比单层 sin 更复杂的流动图案。；把前一步输出作为下一步参数，能在单 pass 内模拟“递归反馈”的视觉。；9 次轻微空间和时间偏移采样，可以同时处理抗锯齿和 motion blur。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#354 It's a Question of Time / 用 Descartes configuration 生成 Ap...、#422 Brush Experiment 2 / 2D 程序笔刷实验、#829 Time Coordinates / Doctor Who 风格的时间坐标线框 shader、#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库

**边界与注意**

- 参数高度即兴，缺少可解释的场景语义，适合作视觉参考多于工程模板。
- 没有明确 license，知识库中按学习分析条目处理。
- 自动分类曾误判为 temporal feedback，需要在索引里区分“数学反馈感”和“真实 buffer feedback”。

### #576 Da Rasterizer / 手写极简 rasterizer shader

- 原站：https://www.shadertoy.com/view/MsjSzz
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsjSzz-Da_Rasterizer.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：2 / 教程，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个手写极简 rasterizer shader。它在 GLSL 里完成旋转/平移矩阵、投影、线段和圆的平滑光栅化，绘出一组透明线框方块和圆形，是理解 3D pipeline 与屏幕空间距离绘制的好样例。

**做法拆解**

### 当前代码阅读 函数名直接说明结构：getRotMatrix、getPosMatrix 做物体变换，line 和 circle 做屏幕空间平滑光栅化，fragment 负责把几何投影后的线段/圆形转换成像素颜色。mix3 处理颜色混合。 这类 shader 的学习价值在于“软件 rasterizer 思路”：在 fragment shader 中手动完成模型变换、投影、线段距离和抗锯齿，适合讲解 3D pipeline 的最小实现。 ### 教学拆解建议 - 标签建议：软件光栅化、线段距离场、透视投影、instance 阵列、点线 primitive、渲染管线入门。 - 手册中应把它与 Rasterizer - Object 连续讲解：本条负责点线可视化，后者负责三角形填充和插值。 - 可补一张管线图，按 input assembly、vertex transform、perspective divide、screen-space distance rasterization 展开。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。 学习说明： 一个手写极简 rasterizer shader。它在 GLSL 里完成旋转/平移矩阵、投影、线段和圆的平滑光栅化，绘出一组透明线框方块和圆形，是理解 3D pipeline 与屏幕空间距离绘制的好样例。 学习要点： - 这篇是最小软件光栅化管线，不是 raymarch；它把 input assembly、vertex transfo…

**独特亮点**

线段和圆可以用屏幕空间距离场实现平滑抗锯齿。；手写矩阵和投影有助于把传统 3D pipeline 拆成 shader 内部步骤。；透明线框适合调试排序、深度感和几何关系。；简单 rasterizer 可以作为教学工具，解释比效果更重要。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#354 It's a Question of Time / 用 Descartes configuration 生成 Ap...、#292 Ishigami Kouko / 大型程序化漫画角色 shader、#211 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#422 Brush Experiment 2 / 2D 程序笔刷实验

**边界与注意**

- 它不是完整三角形 rasterizer，没有通用网格、深度缓存或裁剪。
- 视觉目标偏教学，艺术表现比较克制。
- 复杂模型需要大量额外数据结构，不适合直接扩展成完整引擎。

### #422 Brush Experiment 2 / 2D 程序笔刷实验

- 原站：https://www.shadertoy.com/view/lt23D3
- 深读：[doc](../../../01-深读源文档/逐篇分析/lt23D3-Brush_Experiment_2.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_distance_brush_stroke_deep）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、二维 SDF 基元、布尔组合与轮廓、显式图层、插画构图与 NPR 合成、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Brush Experiment 2 是一个 2D 程序笔刷实验。它把任意线段旋转到轴对齐空间，用矩形 SDF 得到“距离到笔画”，用路径进度控制笔锋和干湿变化，再叠加多尺度 simplex noise 生成纤维、纸面渗墨和颗粒。它的学习价值在于把笔刷效果拆成可迁移的两个核心量：距离和路径进度。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部纹理。代码先写通用 noise、随机数、矩形 SDF 和 dtoa 距离转 alpha 工具，再用 colorBrushStroke 把任意线段旋转到轴对齐空间，最终交给 colorAxisAlignedBrushStroke 生成笔刷颜色。 - GLSL 行数：178 - GLSL 字节数：5803 - 主要函数名：colorAxisAlignedBrushStroke, colorBrushStroke, dtoa, hash, mainImage, noise, noise01, opS, rand, rot2D, sdAxisAlignedRect, smoothstep4 - 关键技术：2D SDF、线段局部坐标、path progress、simplex noise 纤维、距离转 alpha、纸张颗粒、鼠标交互 ### 任意线段转轴对齐笔刷 colorBrushStroke(uv, ..., p1, p2, lineWidth) 先计算 p2-p1 的方向，把整套坐标旋转到笔画轴对齐空间。这样真正的笔刷函数只需要处理一条竖直/轴对齐的矩形笔触，避免为每条斜线重写距离公式。 旋转后，代码按 lineWidth 扩展 p1/p2，再调用： - colorAxisAlignedBrushStroke(uv * rotMat, uv, ..., p1, p2) uvPaper 保留原始纸面坐标，用于纸张渗墨随机项，避免纹理跟着笔画一起旋转得太假。 ### 距离到几何 笔画主体用 sdAxisAlignedRect 得到像素到矩形笔触的距离： …

**独特亮点**

2D 笔刷的最小信息集是“距离到 stroke”和“沿 stroke 的参数”。；任意方向 stroke 可先旋转到局部坐标再处理。；笔刷纤维适合用沿笔画方向拉伸的 noise，而不是各向同性噪声。；纸面 bleed 应使用世界/纸面坐标，避免贴在笔画局部坐标上。；鼠标控制终点是调试 stroke 模型的好方法。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#211 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#829 Time Coordinates / Doctor Who 风格的时间坐标线框 shader、#292 Ishigami Kouko / 大型程序化漫画角色 shader、#439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目

**边界与注意**

- 当前只处理直线 stroke；曲线需要先提供曲线距离和曲线参数。
- 没有历史 buffer，不能真正累计手绘路径或模拟湿墨叠加。
- 笔触之间不会互相拖拽、混色或 smearing，作者也在注释里提到这点。

### #700 sin_wave / 黑白正弦高度场切片 shader

- 原站：https://www.shadertoy.com/view/tsKSzR
- 深读：[doc](../../../01-深读源文档/逐篇分析/tsKSzR-sin_wave.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：波面、海洋、水滴与水面光学、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个黑白正弦高度场切片 shader。它用随 z 和时间变化的高度函数定义波面，再用周期 z 条带只保留细线，raymarch 出线框式波浪。

**做法拆解**

### Pass 与数据流 两 pass，但 Common 主要是共享结构体和相机工具：rayDirection、viewMatrix、calcLookAtMatrix 负责从相机位置和目标点生成射线。 | Pass | 源码 | 输入 | 输出 | 教学作用 | |---|---|---|---|---| | Common | common.glsl | 无纹理输入 | 相机射线和 look-at 矩阵工具 | 把屏幕像素变成世界空间 ray。 | | Image | image.glsl | iTime、iResolution | 黑白线框高度场 | 定义高度函数、切片距离场、保守 raymarch 和亮度。 | 这篇的读法应从 heightAtPos -> world -> march -> color 顺着走：先有一个可独立画成 2D 图的高度函数，再用 z 方向薄切片把连续曲面变成线框，最后用保守步进找到白线。Common 的相机工具是通用基础，不是本例的算法核心。 ### 核心函数与带注释代码 Image pass 的核心是 heightAtPos(p)。它先计算 p.x + sin(p.z*.5+iTime)*3，并 clamp 到 [-PI, PI]，再取 cos 映射到 0..1，随后 pow(abs(val),4) 强化峰谷，最后乘以 sin(p.z*.5+iTime)*3 得到沿 z 方向变化的高度。 phase 让 x 方向的波形随 z/time 横向偏移；pow(abs(val), 4.) 把普通余弦波压成更尖的脊线；最后一项让整体高度沿 z 起伏。把 pow 指数降到 1，会得到更圆滑的…

**独特亮点**

高度函数可以通过薄切片距离场转成 3D 线框，适合做教学和可视化。；非严格 SDF 的场景可以用小于 1 的步长系数保守 march。；单色线框不需要复杂光照，距离到目标曲面本身就能作为亮度。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#686 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#422 Brush Experiment 2 / 2D 程序笔刷实验、#738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader、#576 Da Rasterizer / 手写极简 rasterizer shader

**边界与注意**

- 视觉表达很克制，几乎没有材质和阴影信息。
- world 不是精确距离场，步数和步长对稳定性比较敏感。

### #820 yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个交互式多面体编织链 SD...

- 原站：https://www.shadertoy.com/view/X3GGW3
- 深读：[doc](../../../01-深读源文档/逐篇分析/X3GGW3-yoke_-_mouse.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_polyhedral_braided_yoke_mouse_modes_deep）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、Soft Shadow 与方向可见度步进、镜像、极坐标折叠与万花筒对称、包围代理、分层查询与混合加速
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

yoke 枷锁 - mouse 是一个交互式多面体编织链 SDF shader。它用正二十面体/十二面体对称平面把空间折到基本域，在折叠后的局部边线坐标中生成 braid、chain 和表面条纹，再用 raymarch、软阴影和 Phong 高光渲染成青绿色编织枷锁包裹橙色多面体核心。鼠标模式用于查看不同分区和显示状态。它的学习价值在于展示复杂装饰几何可以由“对称折叠 + 局部曲线坐标 + 程序绳索”组合出来。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部纹理。代码里有中文注释，结构分成背景、链/辫子距离、正二十面体折叠、鼠标模式、raymarch 与 Phong 光照。 - GLSL 行数：277 - GLSL 字节数：8600 - 主要函数名：bk, braid, braid3, braidx, dlian, drawms, mainImage, map, sd12, softshadow, txb - 关键技术：polyhedral symmetry folding、icosahedron/dodecahedron local frames、braid SDF、torus-link chain SDF、mouse mode grid、fractal background、soft shadow、Phong-like shading ### 鼠标模式 mri = ivec3(iMouse.xyz / iResolution * 4.) 把鼠标位置分到 4x4 区域，mri.z = mri.y*4 + mri.x 作为模式号。drawms 在画面角落绘制交互圆点，如果鼠标进入圆点，会改变颜色通道并反转 mri，用于显示不同分区或后处理状态。 这不是物理交互，而是一个 shader 内部调试/展示 UI。 ### 背景 bk 用反复的复平面反演： - p = -p.yx / dot(p,p) - p.x = fract(p.x)-.5 生成灰色递归圆/花纹背景。某些 mri.z 模式会改变背景反相或高亮。 ### 链和辫子 dlian(p) 生成铁链式结构：把 x 方向归一到周期 cell，然后用…

**独特亮点**

多面体装饰优先做 symmetry folding，再在基本域里写一小段结构。；编织链可以先写成局部曲线坐标的 SDF，再映射到复杂路径上。；obj id 对调试复杂 SDF 非常重要，可用颜色模式查看各区域。；shader 内 UI 可以很轻量，只需几个屏幕空间圆和鼠标分区。；背景可用独立 2D 分形，不影响三维主体。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#292 Ishigami Kouko / 大型程序化漫画角色 shader、#686 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#151 Rasterizer - Object / 片元着色器实现的软件三角形光栅器、#354 It's a Question of Time / 用 Descartes configuration 生成 Ap...

**边界与注意**

- 几何高度压缩在 sd12 中，学习门槛高，改拓扑需要理解多面体反射。
- 鼠标模式以屏幕分区编码，可发现性一般，但适合作为作者调试工具。
- braid 与 chain 是视觉 SDF 近似，不是真正拓扑可解的实体绳结。

### #290 cube wave 3 / 极简的线框立方体波

- 原站：https://www.shadertoy.com/view/lcSGDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/lcSGDD-cube_wave_3.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：1 / 教程，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简的线框立方体波。它在 2D tile 网格中绘制正交投影的 cube 边线，并用 tile 坐标和时间控制每个 cube 的旋转角，形成从左到右传播的 cube wave。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。segment 计算点到线段距离，用来画线。T(vec3 p) 是简化投影函数：对 3D 点依次做 xy、xz、yz 旋转后返回 p.xy，没有真正透视，整体更像等距/正交投影。 主函数把屏幕分成大小 M=vec2(2,2.3) 的 tile。外层 k<4 检查当前 tile 周围 2x2 个 cube，保证跨边界线条不断。每个 cube 的相位 t = tanh(-.2*(J.x+J.y)+mod(2*iTime,10)-1.6)*.785，使旋转波沿网格传播。内层 a 每 90 度取一组顶点 A/B，宏 L(A,B) 用 smoothstep 根据线段距离累加三类边，画出完整 cube。 ### 教学拆解建议 - 标签建议：线框 cube、2D segment distance、伪 3D 投影、tile 邻域、tanh wave、短代码图形。 - 手册中应画出 3D corner -> T projection -> segment distance -> line alpha。 - 可与真实 3D raymarch/mesh 区分：本条只做无深度的线段绘制。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 1，定位：教程样本。 学习说明： 一个极简的线框立方体波。它在 2D tile 网格中绘制正交投影的 cube 边线，并用 tile 坐标和时间控制每个 cube 的旋转角，形成…

**独特亮点**

线框几何可先把 3D 顶点投影成 2D，再用 point-segment distance 画边。；对 tile 图案，采样周围 2x2 cell 可以避免边界裁切。；tanh(phase)*angle 能让旋转波有柔和进入和饱和停止。；宏封装线段绘制能让短代码中的重复边绘制更清晰。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#264 Discoteq 2 / 18 行的极简发光线条 shader、#439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目、#177 Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例、#354 It's a Question of Time / 用 Descartes configuration 生成 Ap...

**边界与注意**

- 没有透视、遮挡和深度排序，线框只是 2D 绘制结果。
- 立方体边没有材质或颜色编码，视觉重点单一。
- 适合作短代码图案，不适合作复杂 3D 场景基础。

### #264 Discoteq 2 / 18 行的极简发光线条 shader

- 原站：https://www.shadertoy.com/view/DtXfDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/DtXfDr-Discoteq_2.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：1 / 教程，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_minimal_smoothstep_glow_curve_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 18 行的极简发光线条 shader。它用 smoothstep 绘制细线，并用正弦函数沿 x 方向扰动 y 位置，循环叠加多条不同速度和颜色的曲线，形成黑底上的舞池灯光/示波器式交叉轨迹。

**做法拆解**

### 当前代码阅读 单 Image pass，只有 18 行。Line 接收 UV、速度、高度和颜色，先用 smoothstep 让靠近中心的 x 区域发生随时间和 x 变化的正弦位移，再用另一层 smoothstep 在 abs(uv.y) 附近画出极细曲线。线条强度还乘上随 abs(uv.x) 变化的衰减，因此两端会拖成柔光。 mainImage 把屏幕坐标中心化后循环 6 次，每次给 Line 传入略不同的速度、高度和颜色，把多条相位不同的曲线加法混合成最终画面。它是“短代码发光曲线”的纯粹例子。 ### 教学拆解建议 - 在教学书中归入 2D glow curve/code-golf 小节，作为 smoothstep 画线的最短案例。 - 可和 UI noise halo、Total Noob 对照，形成“线、环、halo”的入门 UI 形状组。 - 前端标签建议增加 smoothstep-line、minimal-glow、procedural-curve。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 1，定位：教程样本。 学习说明： 一个 18 行的极简发光线条 shader。它用 smoothstep 绘制细线，并用正弦函数沿 x 方向扰动 y 位置，循环叠加多条不同速度和颜色的曲线，形成黑底上的舞池灯光/示波器式交叉轨迹。 学习要点： - smoothstep(width, 0, abs(distance)) 是画发…

**独特亮点**

smoothstep(width, 0, abs(distance)) 是画发光细线的核心模式。；线条的位移幅度可以按 abs(x) 衰减，制造中心清晰、两端拖尾的镜头感。；多条同构曲线只需改变 speed/height/color，就能快速得到复杂叠加。；很适合做 UI 背景、音频可视化占位或代码高尔夫示例。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader、#290 cube wave 3 / 极简的线框立方体波、#422 Brush Experiment 2 / 2D 程序笔刷实验、#292 Ishigami Kouko / 大型程序化漫画角色 shader

**边界与注意**

- 没有真实音频输入，视觉只是时间驱动的正弦线。
- 没有几何/材质/交互，作为语料应归到“极简 2D 发光曲线”。
- 效果简单，独立文档价值主要在短代码技法，而不是复杂 shader 架构。

### #829 Time Coordinates / Doctor Who 风格的时间坐标线框 shader

- 原站：https://www.shadertoy.com/view/Xd2XWR
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xd2XWR-Time_Coordinates.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_drwho_time_coordinates_deep）
- 技术标签：二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Doctor Who 风格的时间坐标线框 shader。它用圆环、实心节点和点到线段距离函数构成科幻仪表盘，再用多组 sin/cos(iTime * rate + phase) 生成轨道节点和指针位置；部分时间变量经过 mod 分段处理，形成停顿、跳动和突然加速的 tick 运动。画面是黑底白线的程序 UI/星图，不依赖外部资源。 在学习地图里，它适合作为“2D primitive 如何被时间编排成复杂界面”的案例。它不难，但能说明图形复杂度可以来自大量简单图元的层次、连接和时间节奏。

**做法拆解**

### 当前代码阅读 源码是单 Image pass，标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。核心工具函数有四个： - rot(p,a)：二维旋转。 - circle(pos,radius)：画一个细圆环。 - circleFill(pos,radius)：画实心点或小圆盘。 - line(p,a,b)：来自 iq 的点到线段距离函数，返回一条抗锯齿感较硬的白线 mask。 circle 和 line 都用类似： 把距离变成 0..1 mask。写法不如 SDF + fwidth 通用，但对于黑白线框足够直接。源码里还保留了 EvilLine，作者称这是早期“特殊”的线段函数，文档价值在于能对比标准投影式线段距离更稳健。 主函数先把屏幕坐标变成居中的 aspect-corrected p，然后累加变量 c。静态部分先画大圆、中心圆、半圆、固定节点等构图骨架。动态部分大量使用： 这相当于把时间转成圆周运动。不同节点使用不同速度和相位：t、t*0.5、t*-0.01、t*0.03、t3+4.0 等，让各个圆环和指针不同步。 “tick”效果来自分段时间： 它先把时间拆成周期内小数部分，再在周期末尾加速推进，形成停顿后跳动的机械感。后面多个 tangle 都用类似方法生成离散或不匀速的指针。 最后代码把这些动态点之间连线，并添加小圆点。c = clamp(c,0,1) 后输出白色线框。整个画面没有复杂状态，所有运动都由当前 iTime 即时计算。 ### 教学拆解 建议按五步读： 1. 先读 circle、circleFill 和 line…

**独特亮点**

科幻 UI 可以由圆、点、线段三类 2D primitive 组合出来。；sin/cos 生成的单位圆向量是最简单的轨道/指针动画。；mod + 条件加速可以做机械式 tick，而不是连续匀速。；多个不同速度和相位的节点连线，比单个旋转图形更有“系统感”。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#422 Brush Experiment 2 / 2D 程序笔刷实验、#211 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目、#292 Ishigami Kouko / 大型程序化漫画角色 shader

**边界与注意**

- 许可为 CC BY-NC-SA 3.0，复用需保留署名、非商用和相同方式共享约束。
- 线条抗锯齿较原始，移植时可改成 SDF + fwidth。
- 这是单帧时间函数驱动，不保存历史，也没有真实交互或数据输入。

### #663 Lover 2 / 多 buffer 的生成式一笔画曲线 shader

- 原站：https://www.shadertoy.com/view/ssjyWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/ssjyWc-Lover_2.md)
- 学习位置：01 片元语言与二维构造 / 线段、Bezier、曲线距离与描边
- 难度与角色：4 / 进阶，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_generative_line_feedback）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 14，keyboard 1；预览 视觉可预览

**为什么读它**

一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。

**做法拆解**

### 当前代码阅读 Common 定义 texture 访问宏 A/B/C/D、高斯核 G1/G2、heart 目标函数、噪声和梯度。Buffer A 存储粒子/曲线点位置，空格键或首帧初始化；它根据邻居、噪声梯度和目标心形场调整点位。Buffer B 计算每个屏幕点附近最近的曲线段/粒子索引，并把 heart(U) 压入 w 通道；Buffer C/D 对 B 的结果做横向/纵向扩散和混合。Image 最终只显示 B(U).z 的白线强度。 它的核心是把一组点松弛成连续曲线，再用距离场/最近点查询把曲线渲成线稿。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 4，定位：进阶样本。 学习说明： 一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。 学习要点： - 曲线可以由点列反馈迭代生成，而不是直接写解析曲线；Buffer A 保存的是随时间松弛的点链状态。 - 邻居约束、heart 隐式目标场和噪声梯度共同更新点位置，让线条逐渐收敛成心形一笔画。 - Buffer B 搜索最近点/线段，把离散点链转成距离/线宽场，并把目标场信息压入附加通道。 - Buffer C/D 做横向和纵向扩散混合，让离散距离场变成连续柔和的白线。 - 空格键 reset 是反馈…

**独特亮点**

曲线可以由点列反馈迭代生成，而不是直接写解析曲线。；最近点 buffer 能把粒子链转成连续线宽。；空格键 reset 对实验型反馈 shader 很重要。；目标函数如 heart 可以作为曲线收敛的隐式吸引场。

**学习动作**

- 在源码中定位“线段、Bezier、曲线距离与描边”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#292 Ishigami Kouko / 大型程序化漫画角色 shader、#396 2D Vector Graphics Library / Cairo 风格 GLSL 2D 矢量绘图库、#686 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#211 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader

**边界与注意**

- 自动截图只捕捉某个迭代状态，最终形态会随时间变化。
- 多 buffer 反馈和键盘 reset 使复现比单 pass 复杂。
- 线条可能交叉，作者描述里也提到仍有 crossings。
