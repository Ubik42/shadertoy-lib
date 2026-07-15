# 5.3 Mandelbox、Mandelbulb 与分形距离估计

[返回教学手册目录](../说明.md)

所属阶段：05 空间折叠与分形距离估计

掌握导数尺度、逃逸半径、反演和保守步进。

## 学习定位

### 要掌握的概念

- Mandelbox、Mandelbulb 与分形距离估计
- 掌握导数尺度、逃逸半径、反演和保守步进。

### 练习目标

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #737 Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page | 已深读，已有二次复查记录（reviewed_visual_and_code_isosurface_sss_cubemap） | 一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。 | [doc](../../../01-深读源文档/逐篇分析/WdjfDG-Isosurface_with_SSS.md) |
| #437 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim... | 已深读，可直接学习（reviewed_visual_and_code_restricted） | Mandelbulb - derivative 是一个经典 Mandelbulb 分形 distance estimator 样本。它通过解析导数追踪幂迭代的距离估计，用包围球裁剪 raymarch 区间，再用 orbit trap、软阴… | [doc](../../../01-深读源文档/逐篇分析/ltfSWn-Mandelbulb_-_derivative.md) |
| #29 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s... | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted） | 一个带时间重投影的四元数 Julia path tracing shader。它用 z^3+c 迭代和导数传播得到分形距离估计，叠加 orbit trap 与切割平面塑造表面，再通过三次漫反射 bounce 和历史帧累积得到柔和 GI。 | [doc](../../../01-深读源文档/逐篇分析/3tsyzl-Julia_-_Quaternion_3.md) |
| #122 Fractal Explorer / 交互式分形空间漫游器 | 已深读，已有二次复查记录（reviewed_visual_and_code_interactive_fractal_explorer_preview_gap） | Fractal Explorer 是一个交互式分形空间漫游器。它用 Buffer A/B 保存鼠标初始状态、相机位置、旋转和时间，再由 Image pass 对 fold/inversion 分形距离场做 raymarch，叠加阴影、法线… | [doc](../../../01-深读源文档/逐篇分析/4s3GW2-Fractal_Explorer.md) |
| #72 Apollonian / 经典 Apollonian/Kleinian 分形 rayma... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个经典 Apollonian/Kleinian 分形 raymarch shader。它通过重复空间折叠和球反演生成无限多孔结构，用 orbit trap 控制金色材质和遮蔽，再用高步数距离估计和简单光照渲染出金属蜂窝般的分形空间。 | [doc](../../../01-深读源文档/逐篇分析/4ds3zn-Apollonian.md) |
| #197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch... | 已深读，已有二次复查记录（reviewed_visual_and_code_video_fractal_spaceship） | 一个 video texture 驱动的分形飞船 raymarch shader。几何来自 Amazing Surface 类迭代和周期折叠，视频不是模型资源，而是被采样到屏幕和表面发光纹理中。 | [doc](../../../01-深读源文档/逐篇分析/4tX3Rj-Britney_s_Spaceship.md) |
| #516 mandelbulb_ / 经典 power-8 Mandelbulb shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个经典 power-8 Mandelbulb shader。它用球坐标幂迭代和导数估计距离，用保守的 overshoot/误差追踪寻找分形表面，再通过轨道陷阱值、软阴影和多方向光照渲染出青蓝暗红的复杂分形雕塑。 | [doc](../../../01-深读源文档/逐篇分析/MdXSWn-mandelbulb_.md) |
| #768 One Way Trip / 单 pass 4k intro / demoscene 分形旅... | 已深读，已有二次复查记录（reviewed_visual_and_code） | One Way Trip 是一个单 pass 4k intro / demoscene 分形旅程 shader。核心距离估计器 de 结合 pitpath、Mandelbox/Amazing Surface 风格 folding 和缩放生… | [doc](../../../01-深读源文档/逐篇分析/WlSSWV-One_Way_Trip.md) |

### 横向比较顺序

- 空间折叠与分形距离估计：14 个。先读 #803 Path to the colorful infinity / 极简分形层叠飞行 shader、#757 Apollian with a twist / CC0 的 2D Apollonian 分形发光图、#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- 外部媒体与紧凑数据解码：1 个。先读 #737 Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page，比较采样坐标、导数/mipmap、去重复、数据打包、纹理进入几何和缺资源时的可学习部分。
- 完整场景与异构模块组织：1 个。先读 #768 One Way Trip / 单 pass 4k intro / demoscene 分形旅...，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- SDF 表面查询与光线步进：1 个。先读 #18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

本章学习目标：掌握导数尺度、逃逸半径、反演和保守步进。

## 本章技术分布

- Shader 数量：17
- 难度范围：2-5
- 角色结构：核心 7，参考 5，进阶 3，案例 2
- 预览能力：完整可预览 15，视觉可预览 2
- 整理质量：初次深读 17，二次复查 16，二次审计候选 14

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 轨道陷阱、迭代统计与分形材质 | 7 |
| 材质载荷、对象装配与复杂 Map 查询 | 3 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 2 |
| 平铺、极坐标、对称与重复图案 | 2 |
| 性能预算、压缩表达与 Demoscene | 2 |
| 预计算缓存、昂贵查询复用与加速层 | 2 |
| 运动模糊、重投影与时域屏幕效果 | 2 |
| Sound Pass、振荡器与程序编曲 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 固定反弹路径追踪与材质散射 | 1 |
| 光学界面、折射、Fresnel 与全反射 | 1 |
| 厚度、背光与次表面散射近似 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 空间折叠与分形距离估计（14）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 轨道陷阱、迭代统计与分形材质、差分凹凸、Triplanar 与无 UV 纹理投影、平铺、极坐标、对称与重复图案。 本章目标仍然是：掌握导数尺度、逃逸半径、反演和保守步进。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #803 Path to the colorful infinity / 极简分形层叠飞行 shader | 2 | 案例 | 低成本飞行感可以由多层 2D/3D 切片缩放叠加实现，不一定需要真正 raymarch。；abs(p/dot(p,p)-offset) 这种反演折叠能用很短代码产生丰富分形纹理。… |
| #757 Apollian with a twist / CC0 的 2D Apollonian 分形发光图 | 3 | 核心 | 2D 图案可以嵌入 4D 分形空间，获得更复杂的时间变化。；距离场不一定用于表面命中，也可直接作为发光线条和装饰 UI 的基础。；HSV 以半径驱动，适合圆环/星图类分形。；通过… |
| #111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本 | 4 | 核心 | 分形迭代中的中间平均值可以作为形态分类和着色依据。；Surface trap 的 abs(value-target) 可直接转成亮度，不一定要形成严格距离场。；手工 path 对… |
| #112 Ancient Temple / “分形距离估计伪装成古代神庙长廊”的 shader | 3 | 核心 | 分形折叠不是只能做抽象图案，也可以用重复和裁切组织成建筑空间。；length(p) / DEfactor 是分形距离估计里常见的“反向缩放补偿”思路。；全局材质标志在短 shad… |
| #72 Apollonian / 经典 Apollonian/Kleinian 分形 rayma... | 4 | 核心 | fract 空间折叠加 p *= s/dot(p,p) 是 Apollonian 类分形的核心套路。；orbit trap 可同时服务颜色、假 AO 和局部细节强化。；对高频分形… |
| #516 mandelbulb_ / 经典 power-8 Mandelbulb shader | 4 | 核心 | Mandelbulb 距离估计要同时更新半径、角度和导数 dr。；保存最小屏幕误差的命中点，可以减少分形 raymarch 的错过和抖动。；轨道陷阱值 t0 很适合驱动分形表面配… |

## 案例详解

### #737 Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page

- 原站：https://www.shadertoy.com/view/WdjfDG
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdjfDG-Isosurface_with_SSS.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_isosurface_sss_cubemap）
- 技术标签：厚度、背光与次表面散射近似、预计算缓存、昂贵查询复用与加速层、Cubemap、视频、体纹理与外部数据解码、景深、CoC、Bokeh 与镜头采样
- Pass/Input：pass buffer 2，common 1，cubemap 1，image 1；input cubemap 5，buffer 3，keyboard 1；预览 视觉可预览

**为什么读它**

一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。

**做法拆解**

### Pass 与数据流 这是 Common + Cube A + Buffer A + Buffer B + Image 的复杂体数据 shader。它的主线不是普通表面 raymarch，而是先把三维密度场和透光结果塞进 cubemap page，再在 Image/Buffer 中把等值面渲染成半透明材质。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:cubemap sky cubemap<br>0:cubemap Cube A<br>2:buffer Buffer A<br>3:buffer Buffer B | 0:4dfGRr | | Common | common | common.glsl | - | - | | Cube A | cubemap | cubemap.glsl | 0:cubemap self-feedback/previz cubemap | 0:4dX3Rr | | Buffer A | buffer | buffer_a.glsl | 2:cubemap sky cubemap<br>1:keyboard /presets/tex00.jpg<br>0:cubemap Cube A | 0:4dXGR8 | | Buffer B | buffer | buffer_b.glsl | 0:buffer Buffer A | 0:XsXGR8 | 数据流可以拆成五层： 1. Common 定义体素空间。BOX_MIN=-1、BOX_M…

**独特亮点**

cubemap face 可被当作 3D voxel page 存储，适合在 Shadertoy 中实现体数据缓存。；先把密度和 light penetration 分 page 存储，再由最终渲染 pass 查询，可分摊复杂体积分。；density > threshold 的 level surface 命中后用二分细化，能得到比固定步长更稳定的表面。；用键盘切换 only SSS / no SSS / normal / depth，是复杂材质调试的好模式。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#122 Fractal Explorer / 交互式分形空间漫游器、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#630 Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...

**边界与注意**

- 本地预览标记为 visual-only，因为 cubemap feedback、page packing、keyboard debug 和多 buffer blur 都需要样本级验证。
- 128^3 voxel + 150 步 light march 的成本较高，实时性依赖 Shadertoy 的 cubemap pass 行为。
- 目前密度函数写死为 Mandelbulb；替换成其他体数据需要同时考虑 density、normal 和 light page。

### #437 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...

- 原站：https://www.shadertoy.com/view/ltfSWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltfSWn-Mandelbulb_-_derivative.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：轨道陷阱、迭代统计与分形材质
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Mandelbulb - derivative 是一个经典 Mandelbulb 分形 distance estimator 样本。它通过解析导数追踪幂迭代的距离估计，用包围球裁剪 raymarch 区间，再用 orbit trap、软阴影和多项光照把分形渲染成雕塑般的复杂有机形体。它非常适合学习 Mandelbulb DE 的结构，但受源码使用限制，只应作为教育分析条目保留。

**做法拆解**

### 当前代码阅读 代码结构为单 Image pass，无外部输入，复杂度 medium。源码头部有非常严格的使用限制，包括不能托管、分发、改作、商用/非商用项目使用、NFT 和 AI 训练；本文档只作为本地学习笔记和链接引用。 主要技术归类为：restricted educational reference、Mandelbulb fractal、analytic distance estimator、sphere-traced fractal、orbit trap coloring、SDF normal estimation、soft shadow、multi-term lighting。 - GLSL 行数：279 - GLSL 字节数：7697 - 主要函数名：isphere, map, calcNormal, softshadow, raycast, refVector, render, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 2 - lightingMentions: 0 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 核心链路： - isphere(vec4(0,0,0,1.25…

**独特亮点**

分形 raymarch 前先用包围球裁剪，能显著减少空背景步数。；distance estimator 中同步维护导数尺度 dz，比单纯数值梯度更适合稳定 marching。；orbit trap 不只用于调色，还能把迭代历史转成可解释的材质分区。；marching 命中阈值可随像素 footprint 和距离调整，兼顾远景速度和近景细节。；四面体法线采样比简单 xyz 中心差分更均衡，适合复杂距离场。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本、#141 Remnant X / 带音乐的分形机械飞行场景、#29 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...

**边界与注意**

- 源码头部明确限制托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；知识库只保留机制分析、链接和本地学习摘要。
- 分形参数高度专用，改成其他形态需要重新调 orbit trap、颜色和步进阈值。
- 光照是艺术化组合，不是物理材质模型。

### #29 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...

- 原站：https://www.shadertoy.com/view/3tsyzl
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tsyzl-Julia_-_Quaternion_3.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：轨道陷阱、迭代统计与分形材质、运动模糊、重投影与时域屏幕效果、固定反弹路径追踪与材质散射、包围代理、分层查询与混合加速、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个带时间重投影的四元数 Julia path tracing shader。它用 z^3+c 迭代和导数传播得到分形距离估计，叠加 orbit trap 与切割平面塑造表面，再通过三次漫反射 bounce 和历史帧累积得到柔和 GI。

**做法拆解**

### 当前代码阅读 两 pass 结构。Buffer A 完成实际渲染并把颜色和深度写入 buffer，Image pass 只读取 Buffer A 做调色、gamma 和 vignette。源码说明它是 f(z)=z^3+c 的四元数 Julia 集，用于 Geodes 视频开场，并通过减少 GI bounce 与 temporal reprojection 保持实时。 map(p) 把三维点扩成四元数 vec4(p,0)，循环最多 kNumIte=200 次执行 z = qCube(z) + kC。同时维护导数长度平方 dz2，用 0.25*log(m2)*sqrt(m2/dz2) 得到分形距离估计。开启 TRAPS 时还计算 orbit trap，把实际距离与 length(z.xz-vec2(0.45,0.55))-0.1 取 min，形成表面孔洞/纹路；开启 CUT 时用 max(d,p.y) 切掉一部分结构。 raycast 先裁剪到 bounding sphere 和下方 clipping plane，再用距离估计 march。因为 orbit trap 后距离场不够理想，步长被限制到 min(res.x,0.01) 并乘随机因子，减少条纹。命中后 calcNormal 使用 tetrahedral SDF 差分。 render 是简化 path tracer，最多 kNumBounces=3 次。每次命中后用 colorSurface 根据迭代次数 tn.y 和位置给表面上色，然后用 cosine hemisphere 采样下一条漫反射射线。Buffer A 还把上一帧相机矩阵存进左下 3 个像…

**独特亮点**

四元数分形距离估计需要同步传播导数长度，不能只迭代位置。；orbit trap 可直接参与距离场，制造被切开的纹理/孔洞。；在 buffer 低像素区域保存相机矩阵，是 Shadertoy temporal reprojection 的实用做法。；对高噪声 path tracing，可用世界点重投影回上一帧做 IIR 累积。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本、#437 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...、#122 Fractal Explorer / 交互式分形空间漫游器、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...

**边界与注意**

- Image pass 源码包含严格限制声明，本条仅作为个人理解资料，不作为训练候选。
- 时间累积依赖连续帧；单张截图只代表收敛过程中的某一帧。
- orbit trap 改动距离场后需要保守步进，性能成本较高。

### #122 Fractal Explorer / 交互式分形空间漫游器

- 原站：https://www.shadertoy.com/view/4s3GW2
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s3GW2-Fractal_Explorer.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_interactive_fractal_explorer_preview_gap）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 2，image 1；input buffer 4，keyboard 2，texture 2，musicstream 1；预览 视觉可预览

**为什么读它**

Fractal Explorer 是一个交互式分形空间漫游器。它用 Buffer A/B 保存鼠标初始状态、相机位置、旋转和时间，再由 Image pass 对 fold/inversion 分形距离场做 raymarch，叠加阴影、法线、纹理材质和后处理。它适合放入“可探索分形世界 / 交互相机 / 多 pass 状态持久化 / fractal distance estimation”章节，而不是归为普通太空背景。

**做法拆解**

### 当前代码阅读 代码结构初判为 self-feedback buffer + image，复杂度为 high。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：539 - GLSL 字节数：14917 - 主要函数名：Albedo, BarrelDistortion, Colour, DoLighting, GetNormal, Hash, Map, PostEffects, RotationMatrix, Scene, Shadow, SphereRadius, TexCube, isInside, isKeyPressed, loadValue1, loadValue2, loadValue3, loadValue4, loadValueA1, mainImage, rot2D, storeValue1, storeValue2, storeValue3, storeValue4 - bufferReads: 0 - textureSamples: 10 - loops: …

**独特亮点**

把相机位置、旋转和交互状态写进 feedback buffer，可以让 Shadertoy 获得类似第一人称漫游的连续控制。；分形距离估计的核心是 Map 内部的重复 fold / inversion；视觉上的“洞中洞”和球形孔隙来自空间被反复折叠后的最短距离。；Scene 用较高步数搜索命中，Shadow 和 DoLighting 再把距离场变成可读的体积深度、遮挡和高光。；TexCube 把外部纹理按三平面/立方体方向混入材质，让抽象分形表面有岩石、金属或腐蚀感。；Image pass 末端的 PostEffects 负责色调、暗角、gamma 和轻微屏幕畸变，应作为“让复杂 raymarch 画面可读”的后处理样本学习。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#4 Root Sanctum / 沿弯曲路径飞行的分形根系洞穴、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本、#141 Remnant X / 带音乐的分形机械飞行场景

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #72 Apollonian / 经典 Apollonian/Kleinian 分形 rayma...

- 原站：https://www.shadertoy.com/view/4ds3zn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ds3zn-Apollonian.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：轨道陷阱、迭代统计与分形材质
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个经典 Apollonian/Kleinian 分形 raymarch shader。它通过重复空间折叠和球反演生成无限多孔结构，用 orbit trap 控制金色材质和遮蔽，再用高步数距离估计和简单光照渲染出金属蜂窝般的分形空间。

**做法拆解**

### 当前代码阅读 核心是 map(vec3 p, float s)。它在 8 次循环中先把空间通过 fract 折叠回 [-1,1] 区间，再根据 r2 = dot(p,p) 做球反演缩放：k = s/r2，同时累积 scale。最终距离估计返回 0.25*abs(p.y)/scale，得到无限嵌套的 Apollonian 结构。 orb 是 orbit trap，循环中记录 abs(p) 和 r2 的最小值；渲染时用它控制金色/橙色材质变化和假遮蔽。trace 最多 512 步 raymarch，calcNormal 用四面体式有限差分估算法线，render 叠加方向光、背光、Fresnel 和指数雾化。 ### 教学拆解建议 - 教学书中标注 restricted，只做机制解释和原始链接引用。 - 可补“fold -> inversion -> scale compensation -> orbit trap”的结构图。 - 前端标签建议增加 restricted、apollonian-DE、sphere-inversion、orbit-trap. ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个经典 Apollonian/Kleinian 分形 raymarch shader。它通过重复空间折叠和球反演生成无限多孔结构，用 orbit trap 控制金色材质和遮蔽，再用高步数距离估计和简单光照渲染出金属蜂窝般的分形空间。 学习要点： - 这篇是 A…

**独特亮点**

fract 空间折叠加 p *= s/dot(p,p) 是 Apollonian 类分形的核心套路。；orbit trap 可同时服务颜色、假 AO 和局部细节强化。；对高频分形，法线精度应随命中距离缩放。；单色金属调色能突出复杂几何而不让画面过乱。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本、#516 mandelbulb_ / 经典 power-8 Mandelbulb shader、#437 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...

**边界与注意**

- 源码明确禁止托管、再分发、商业/非商业项目使用以及未授权神经网络训练；这里只能作为本地理解资料。
- 分形结构不可局部编辑，参数变化会整体改变空间。
- 512 步 marching 成本较高，适合展示而非轻量实时场景。

### #197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...

- 原站：https://www.shadertoy.com/view/4tX3Rj
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tX3Rj-Britney_s_Spaceship.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_video_fractal_spaceship）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、轨道陷阱、迭代统计与分形材质、CRT、Glitch、像素化与显示设备模拟
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

一个 video texture 驱动的分形飞船 raymarch shader。几何来自 Amazing Surface 类迭代和周期折叠，视频不是模型资源，而是被采样到屏幕和表面发光纹理中。

**做法拆解**

### 当前代码阅读 单 Image pass，输入为一个 webm video。核心距离函数 de() 先把 z 方向做周期折叠，再对 formula() 进行 8 次 amazing-surface 风格迭代，得到分形船体距离；screen() 额外放入两块薄屏幕 SDF，并通过 hid 标记命中的是否是屏幕。 raymarch() 最多 100 步，命中后用 normal()、shadow()、calcAO() 和 light() 做普通局部光照。colorize() 再跑 15 次 fractal orbit trap，为非屏幕表面提供能量线、细节和颜色控制。 视频输入主要在 light() 里使用：命中屏幕时用 texture(iChannel0, mod(1.-p.zy-vec2(.4,0.2), vec2(1.))) 把视频映射到屏幕；非屏幕表面也会采样视频作为微弱的彩色条纹/发光纹理。path() 和 move() 提供自动飞行路径，鼠标可在默认路径基础上旋转视角。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:video mirrored webm | - | ### 教学拆解建议 - 在本地 viewer 验证 video texture 播放、循环和采样坐标是否正常。 - 与其他 video/media shader 统一记录“视频作为动态材质”的检索标签。 - 可补一张屏幕命中 hid 分支和普通船体分支的材质流程说明。 #…

**独特亮点**

分形通道可以用 mod 周期折叠 z 轴，制造无限飞船/隧道感。；用 hid 这类命中类别标记区分屏幕和船体，方便在同一 raymarch 中走不同材质。；视频纹理可作为动态屏幕内容，也可低强度混入发光条纹，增加“活的”表面细节。；自动路径 path() + 鼠标旋转适合飞行类 fractal scene 的默认体验。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本、#141 Remnant X / 带音乐的分形机械飞行场景、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#437 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...

**边界与注意**

- 视觉依赖本地 webm 视频输入；缺视频时屏幕和发光纹理会明显失真。
- 分形结构和视频内容强绑定，复用时要注意视频素材授权和语义风险。
- 这是风格化 surreal 场景，不能当作真实 spaceship 建模或物理材质参考。

### #516 mandelbulb_ / 经典 power-8 Mandelbulb shader

- 原站：https://www.shadertoy.com/view/MdXSWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdXSWn-mandelbulb_.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：轨道陷阱、迭代统计与分形材质
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个经典 power-8 Mandelbulb shader。它用球坐标幂迭代和导数估计距离，用保守的 overshoot/误差追踪寻找分形表面，再通过轨道陷阱值、软阴影和多方向光照渲染出青蓝暗红的复杂分形雕塑。

**做法拆解**

### 当前代码阅读 单 Image pass。mb 实现 power=8 的 Mandelbulb 距离估计。每轮把点转为球坐标，角度乘以 power，半径取 pow(r,power)，再转回笛卡尔并加上原点 p；同时维护导数 dr，最终返回 0.5 * log(r) * r / dr 作为距离估计，t0 作为颜色/轨道陷阱信息。 intersect 不是最朴素的 sphere tracing。它跟踪 max_error 和 pixel_size，保存误差最小的 res_t，并用 overshoot 修正 os = 0.4*d*d/pd，当距离变差时回退一步。这是为分形薄细节和平台兼容做的更保守追踪。着色则用法线、soft shadow、sun/sky/back light、specular 和轨道陷阱颜色调制。 ### 教学拆解建议 - 教学书中和 Mandelbulb、Fractal Explorer、Kleinian Seahorse 对照，整理“距离估计分形”的共性。 - 可补 dr 导数和 0.5*log(r)*r/dr 的概念解释。 - 前端标签建议增加 mandelbulb-DE、orbit-trap、noncommercial-license。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：法线、阴影、AO 与基础光照、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：核心样本。 学习说明： 一个经典 power-8 Mandelbulb shader。它用球坐标幂迭代和导数估计…

**独特亮点**

Mandelbulb 距离估计要同时更新半径、角度和导数 dr。；保存最小屏幕误差的命中点，可以减少分形 raymarch 的错过和抖动。；轨道陷阱值 t0 很适合驱动分形表面配色。；分形材质通常需要 soft shadow 和背光，否则孔洞细节会糊成一团。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#72 Apollonian / 经典 Apollonian/Kleinian 分形 rayma...、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本、#437 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...

**边界与注意**

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。
- 代码只针对 Mandelbulb，不是通用 fractal explorer。
- 细节密度高，截图理解必须结合距离估计源码，否则很难区分真实结构和 shading。

### #768 One Way Trip / 单 pass 4k intro / demoscene 分形旅...

- 原站：https://www.shadertoy.com/view/WlSSWV
- 深读：[doc](../../../01-深读源文档/逐篇分析/WlSSWV-One_Way_Trip.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：5 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：性能预算、压缩表达与 Demoscene、材质载荷、对象装配与复杂 Map 查询、完整 Demo 的模块、镜头与叙事组织、运动模糊、重投影与时域屏幕效果
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

One Way Trip 是一个单 pass 4k intro / demoscene 分形旅程 shader。核心距离估计器 de 结合 pitpath、Mandelbox/Amazing Surface 风格 folding 和缩放生成隧道空间，march/normal/ao/shadow/shade 提供可见性和材质，campath 与 logo 组织镜头路径和片头片尾段落。它适合学习短代码分形、演出时间轴和配乐同步。

**做法拆解**

### 当前代码阅读 代码结构初判为 single image pass，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive。 - GLSL 行数：356 - GLSL 字节数：13467 - 主要函数名：ao, campath, de, logo, lookat, mainImage, march, normal, pitpath, rect, rot2D, rot2Ddeg, shade, shadow, tri - bufferReads: 0 - textureSamples: 0 - loops: 6 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 4 - lightingMentions: 16 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | …

**独特亮点**

de() 将 path、folding 和缩放合在一起，是短代码分形旅程的核心入口。；campath 可以把固定镜头、速度感和段落切换绑在同一条时间轴上。；logo / 片头片尾逻辑适合学习 demoscene 中“效果段落”如何服务演出结构。；单 pass 4k intro 代码高度压缩，复用前应先展开 distance estimator、march、shading 和 timeline。；musicstream 更像配乐或同步线索，不是 FFT 驱动的视觉输入。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#122 Fractal Explorer / 交互式分形空间漫游器、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#29 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #4 Root Sanctum / 沿弯曲路径飞行的分形根系洞穴

- 原站：https://www.shadertoy.com/view/3c2fz1
- 深读：[doc](../../../01-深读源文档/逐篇分析/3c2fz1-Root_Sanctum.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_root_sanctum_fractal_tunnel）
- 技术标签：扭曲、弯曲、位移与非严格距离场、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个沿弯曲路径飞行的分形根系洞穴。它用重复细管生成 root，用迭代分形生成洞穴表面，再把二者 smooth blend 成绿色有机隧道，并通过 glow 累积和纹理采样增强空间感。

**做法拆解**

### 当前代码阅读 单 Image pass，使用一个外部纹理做三平面采样。代码不长，但信息密度高：P(z) 定义镜头沿 z 方向前进的弯曲路径，主函数用 P(T) 和 P(T+1) 建立相机方向。 fractal 对点做 7 次 abs(sin(p))-1 和反比缩放，生成洞穴内部的碎裂有机表面。root 把 xy 坐标重复到小格子里，再随 z 旋转，生成细长根须管线。map 用 smooth min 把 fractal cave、root 和上下墙面组合起来，并通过全局 hitRoot 标记当前命中是否偏向根系材质。 主循环最多 march 128 步，同时做类似 glow 的累积；命中后用差分估计法线，tex3D 采样纹理，按 hitRoot 暗化根系，再叠加 AO、距离光照和 tanh/sqrt 压缩输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture shared image texture | 0:4dfGRr | ### 教学拆解建议 - 本地动态预览，确认相机路径和根须旋转节奏。 - 抽出 P(z) + tunnel march 模板，和其它飞行洞穴 shader 做对照。 - 检查纹理输入可否替换为程序噪声，降低资源依赖。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、C…

**独特亮点**

P(z) 路径函数同时驱动相机和场景反向偏移，是飞行隧道类 shader 的常用结构。；重复局部坐标 + 随 z 旋转，可以快速生成缠绕根须或管线。；用全局命中标记区分 root/cave 材质，能在短代码里做基本材质分层。；march 过程中的亮度累积可以让隧道深处自带雾光和能量感。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#122 Fractal Explorer / 交互式分形空间漫游器、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本

**边界与注意**

- 根系和洞穴材质判断依赖全局变量，复杂扩展时容易出错。
- 单纹理输入影响表面细节，本地资源缺失会降低质感。
- 光照比较 stylized，不是物理真实的地下场景。

### #111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本

- 原站：https://www.shadertoy.com/view/4lX3RB
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lX3RB-kali-traps_d.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_kali_traps_agplv3）
- 技术标签：轨道陷阱、迭代统计与分形材质、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个以 Kali-set surface trap 为主体的体积穿行样本。它适合学习如何不求精确 SDF，而是沿射线密集采样分形 trap 值，把“接近某个分形状态”的程度渲染成纹理和体积亮度。

**做法拆解**

### 当前代码阅读 这是单 Image pass，无外部输入。kali(p) 是核心迭代：循环 31 次执行 p = abs(p) / dot(p,p)，累积 average += vec4(p, mag)，再减去固定偏移 vec3(.5,.5,1.1)。返回值包括最终 p 和 mag，全局 average 用来做 trap 分类。 ray_color(pos, dir, stp) 做 40 步体积 march。每步计算 kali(p)，用 pick = abs(k.x - .9) 作为表面 trap 距离，mx = smoothstep(0.02, 0., abs(average.y-.448)) 作为局部形态分支。亮度 bright = 1/(1 + pick * ... * 200)，并将 mx 映射到偏红或灰白的颜色差异。 path(ti, pid) 手工给出 4 组观察位置，每组只做很小的正弦偏移。mainImage() 用 pid = ti/3. + uv.x 让不同屏幕横向区域和时间切换不同分形位置，再用 path(ti+0.3) - path(ti) 得到前向方向，构造相机矩阵。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | ### 教学拆解建议 - 前端主题补充 kali-set, surface-trap, volume-fractal, agplv3。 - 与 Night's Backbone、其它 Kali /…

**独特亮点**

分形迭代中的中间平均值可以作为形态分类和着色依据。；Surface trap 的 abs(value-target) 可直接转成亮度，不一定要形成严格距离场。；手工 path 对分形探索很实用，因为有趣结构常出现在少数参数位置。；小步长 clamp 能保证高频分形区域不会一次跨过亮带。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#437 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...、#29 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...、#122 Fractal Explorer / 交互式分形空间漫游器

**边界与注意**

- 作者注释已提示浮点精度敏感，不同 GPU 或精度设置可能改变细节。
- 不是物理体积，也没有真实表面法线、阴影或材质。
- 源码为 aGPLv3，复用时需要按对应开源协议处理。

### #141 Remnant X / 带音乐的分形机械飞行场景

- 原站：https://www.shadertoy.com/view/4sjSW1
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sjSW1-Remnant_X.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：5 / 进阶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_mandelbox_music_flight_quality）
- 技术标签：轨道陷阱、迭代统计与分形材质、Sound Pass、振荡器与程序编曲
- Pass/Input：pass image 1，sound 1；input texture 1；预览 完整可预览

**为什么读它**

一个带音乐的分形机械飞行场景。它用 Mandelbox 类折叠/反演距离估计生成无限复杂残骸结构，用二分细化提高命中精度，再叠加 orbit-trap 材质、双光源阴影、近表面 glow 和程序合成音乐，形成高密度科幻峡谷。

**做法拆解**

### 当前代码阅读 Image pass 是 Mandelbox/boxplorer 风格的分形距离估计。Map 对四维点反复 clamp-fold、球形 inversion、scale + translate，得到分形距离。Scene 用距离估计 raymarch，并在命中后用 BinarySubdivision 二分细化表面，避免分形表面漏掉。 Colour 用 orbit trap 生成材质色，renderColour 计算法线、点光/太阳光、阴影和高光。Scene 同时累积 near-surface glow。相机沿 CameraPath 飞行，鼠标 x 可以 time warp。Sound pass 是完整的合成音乐：bass、kick、snare、cymbals、lead。 ### 教学拆解建议 - 前端源码重点跳转 Map()、Scene()、BinarySubdivision()、Colour()、Sound pass 的 Lead()。 - 可以补“分形 distance estimate 为什么要二分细化”的小节。 - 许可为 CC BY-NC-SA，教学引用和工程复用要分开标记。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制。难度 5，定位：进阶样本。 学习说明： 一个带音乐的分形机械飞行场景。它用 Mandelbox 类折叠/反演距离估计生成无限复杂残骸结构，用二分细化提高命中精度，再叠加 orbit-trap 材质、双光源阴影、近表面 gl…

**独特亮点**

分形距离场命中后加二分细化，可以改善薄结构表面精度。；orbit trap 是给抽象分形上色的关键。；near-surface glow 能把密集分形从黑暗里提出来。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#916 Fractal Land / 卡通化分形飞行场景、#122 Fractal Explorer / 交互式分形空间漫游器、#437 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...

**边界与注意**

- 细节来自分形，结构不可语义化编辑。
- 采样和后处理较重，批量渲染成本高。
- 许可证为 CC BY-NC-SA，后续用途要过滤。

### #630 Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染

- 原站：https://www.shadertoy.com/view/mtScRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/mtScRc-Inside_the_mandelbulb_II.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：5 / 进阶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_mandelbulb_inside_glass_fxaa_quality）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个 CC0 的玻璃 Mandelbulb 内外边界渲染。Buffer A 用 power-8 Mandelbulb distance estimator 进行多次 bounce raymarch，结合 Fresnel、反射、吸收和 ACES/sRGB 输出生成半透明分形体；Image pass 再对结果做 FXAA，减少分形边缘锯齿。

**做法拆解**

### 当前代码阅读 Buffer A 负责真正渲染，Image pass 只做 FXAA。mandelBulb 是 power=8 的 Mandelbulb distance estimator，循环中把 3D 点转成球坐标，做幂变换后加回原点，同时累计导数 dr，最后返回 0.5 * log(r) * r / dr。df 把世界点乘上随时间旋转的矩阵，给分形整体做动画。 rayMarch 根据当前是在内侧还是外侧选择 dfactor，允许在分形内外边界间追踪。render 最多做 5 次 bounce：命中后计算法线、Fresnel、漫反射、反射方向、背景色和材质吸收，把玻璃状的内部反射/透射层层累积。Image pass 的 fxaa 读取 Buffer A，用 XorDev 风格 FXAA 平滑 Mandelbulb 边缘，正好对应作者说明里“修 aliasing”的目的。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：进阶样本。 学习说明： 一个 CC0 的玻璃 Mandelbulb 内外边界渲染。Buffer A 用 power-8 Mandelbulb distance estimator 进行多次 bounce raymarch，结合 Fresnel、反射、吸收和 ACES/sRGB 输出生成半透明分形体；Image pass 再对结果做 FXAA，减…

**独特亮点**

Mandelbulb 的距离估计需要同步维护导数 dr，否则 raymarch 不稳定。；用 dfactor 切换内/外表面追踪，可以做出“在壳体内部穿行”的玻璃效果。；多 bounce 不必路径追踪完整物理，也能通过 Fresnel 和环境反射制造透明分形质感。；后处理 FXAA 对高频分形边缘很实用，可作为多 pass 抗锯齿模板。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#122 Fractal Explorer / 交互式分形空间漫游器、#737 Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本

**边界与注意**

- 作者描述为 CC0，适合复用；但代码本身也引用了外部 FXAA 和 Mandelbulb 实现，应保留来源说明。
- 视觉成立依赖“幸运 bug”式材质和参数组合，不是严格物理玻璃。
- 默认 LOOPS 很低，细节和稳定性之间做了明显取舍。

### #18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...

- 原站：https://www.shadertoy.com/view/3lyXDm
- 深读：[doc](../../../01-深读源文档/逐篇分析/3lyXDm-_TWITCH_Mandelbox_Sweeper.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：性能预算、压缩表达与 Demoscene、闪电、极光、霓虹与发光能量线、材质载荷、对象装配与复杂 Map 查询、体积受光、阴影密度与发光载荷、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Twitch live coding 产物的 Mandelbox 分形飞行 shader。它用压缩的 raymarch/距离场函数生成黑蓝色管廊和金色分形核心，再通过发光、雾和后处理制造高速穿梭的 demoscene 视觉。

**做法拆解**

### 当前代码阅读 代码行数不多但高度压缩，函数名如 mp、tr、fb、bo 带有 live coding 风格。核心是 Mandelbox/mandelbulb 类分形距离场或密度场，tr 负责沿射线推进，fb 之类函数叠加发光、雾和后处理。标签中的 particles/beam/glow/starfield 与截图中的金色发光通道相符。 它的重点不是可维护架构，而是现场编码时用短函数快速搭出分形空间、体积发光和镜头速度感。 ### 教学拆解建议 - 标签建议：Mandelbox、live coding、分形飞行、glow accumulation、material id、demoscene、压缩代码。 - 教学中应重命名讲解 mp/tr/fb/bo 的角色，避免学生直接模仿命名。 - 可与更清晰的 Mandelbox/Julia/fractal corridor 案例形成“效果强但可维护性低”的对照。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线。难度 4，定位：案例样本。 学习说明： 一个 Twitch live coding 产物的 Mandelbox 分形飞行 shader。它用压缩的 raymarch/距离场函数生成黑蓝色管廊和金色分形核心，再通过发光、雾和后处理制造高速穿梭的 demoscene 视觉。 学习要点： - Mandelbox 类折叠分形适合做无模型的宏大机械/峡谷空间，尤其适合高速飞行镜头。 - 短函数 liv…

**独特亮点**

Mandelbox 类折叠分形适合做无模型的宏大机械/峡谷空间。；短函数 live coding 风格能快速探索视觉，但后续整理要重命名。；逆光和高亮核心可以给复杂分形场景建立视觉焦点。；黑蓝冷色几何配金色发光，是分形飞行类效果的稳定配色。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#768 One Way Trip / 单 pass 4k intro / demoscene 分形旅...、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本、#803 Path to the colorful infinity / 极简分形层叠飞行 shader

**边界与注意**

- 代码压缩明显，可读性低于教学型 shader。
- 视觉高度依赖镜头和曝光，静态截图只能覆盖一个片段。
- 语义类别混合了地形、分形、粒子和能量，不适合单标签归类。

### #112 Ancient Temple / “分形距离估计伪装成古代神庙长廊”的 shader

- 原站：https://www.shadertoy.com/view/4lX3Rj
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lX3Rj-Ancient_Temple.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fractal_temple_corridor_deep）
- 技术标签：平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Ancient Temple 是一个“分形距离估计伪装成古代神庙长廊”的 shader。它没有建模柱子、墙砖或雕像，而是通过周期重复、坐标折叠和反演缩放生成大量类建筑细节，再用地面/顶面把分形体夹成走廊。它的学习价值在于说明：只要空间结构、光线方向和相机运动组织得好，抽象分形也能被读成具体场景。

**做法拆解**

### 当前代码阅读 这是 single image pass，核心是距离估计 + sphere tracing + 分形材质。代码没有外部媒体依赖，画面全部由 GLSL 程序生成。 - GLSL 行数：187 - GLSL 字节数：4430 - 主要函数名：de, raymarch, normal, shadow, calcAO, kset, light, smin, mainImage - 关键技术：分形距离估计、周期重复、体积雾感、近场 glow、AO、软阴影、程序材质 ### 分形长廊如何生成 de(pos) 是整个 shader 的空间定义。它先对 pos.xz 做周期重复，把世界空间压到一个小格子里，形成长廊两侧反复出现的局部结构。随后进行 14 次折叠和反演式缩放： - 对坐标取绝对值，把空间折到对称区域。 - 沿 y 方向减去偏移，制造上下拉伸的柱廊感。 - 用半径平方控制缩放，越接近局部中心越强烈地反演。 - 累乘 DEfactor，最后用 length(p) / DEfactor 还原距离估计。 这类结构的关键不是“雕出一座神庙”，而是让折叠后的细节在重复格子里自然堆出石柱、壁龛和破碎浮雕。建筑感来自对称、重复和强光方向，而不是来自显式的柱子模型。 ### 场景中几个对象的组合 距离场里至少有三类形体： - 分形建筑主体：length(p) / DEfactor 产生的复杂表面。 - 地面和顶面：pos.y - 3.013 与 -pos.y + 3.9 把场景夹成走廊。 - 中央暗球：以时间偏移的球体距离 rr 插入画面，形成视觉焦点。 hitfloor 和 hitrock 是用来记录当前命中材…

**独特亮点**

分形折叠不是只能做抽象图案，也可以用重复和裁切组织成建筑空间。；length(p) / DEfactor 是分形距离估计里常见的“反向缩放补偿”思路。；全局材质标志在短 shader 里很实用，但要知道它会让距离函数带副作用。；近处细、远处粗的命中阈值适合高频分形场景。；低成本 glow 可以来自 raymarch 过程中对“小距离但未命中”的累积。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#757 Apollian with a twist / CC0 的 2D Apollonian 分形发光图、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...

**边界与注意**

- 这不是可控建筑生成器，柱子和雕塑来自分形偶然性，难以精确摆放。
- hitfloor / hitrock 这类全局状态方便但脆弱，复杂工程里应改成结构化命中信息。
- 画面强依赖固定光照、固定相机和雾化调色，换视角后建筑语义可能变弱。

### #757 Apollian with a twist / CC0 的 2D Apollonian 分形发光图

- 原站：https://www.shadertoy.com/view/Wl3fzM
- 深读：[doc](../../../01-深读源文档/逐篇分析/Wl3fzM-Apollian_with_a_twist.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：预计算缓存、昂贵查询复用与加速层、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的 2D Apollonian 分形发光图。它把屏幕点嵌入 4D 后做重复折叠和反演缩放，得到随时间扭动的 Apollonian 距离场，再用 HSV 调色、虚拟光源和指数 glow 渲染成彩色圆环星图。

**做法拆解**

### 当前代码阅读 apollian(vec4 p,s) 是核心：它在 7 次循环中把四维点折回 [-1,1] 区间，再按 k=s/dot(p,p) 做反演缩放，最后用 abs(p.y)/scale 得到距离。weird 把二维屏幕点扩展为 4D，加入时间变化 offset，并在不同平面上旋转，再调用 apollian。df 只是缩放包装。 color 把这个 2D 距离场当作平面上的发光线条来渲染。它设置两个虚拟光源，估算平面交点和影子距离，用 HSV 随半径变化调色，并对距离场边缘做指数 glow。postProcess 加 gamma、对比、饱和度和 vignette。 ### 教学拆解建议 - 教学书中与 3D Apollonian/raymarch 分形区分，补“距离场也可以只做平面图案”的说明。 - 可补 fract fold + inversion scale 的公式拆解。 - 前端标签建议补 apollonian-4d-fold、2d-fractal-distance-field、glowing-ui-pattern、cc0。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线。难度 3，定位：核心样本。 学习说明： 一个 CC0 的 2D Apollonian 分形发光图。它把屏幕点嵌入 4D 后做重复折叠和反演缩放，得到随时间扭动的 Apollonian 距离场，再用 HSV 调色、虚拟光源和指数 glow 渲染成彩色圆环星图。 学习要点： -…

**独特亮点**

2D 图案可以嵌入 4D 分形空间，获得更复杂的时间变化。；距离场不一定用于表面命中，也可直接作为发光线条和装饰 UI 的基础。；HSV 以半径驱动，适合圆环/星图类分形。；通过虚拟光源和阴影点估算，可以让平面距离场具有立体投影感。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#112 Ancient Temple / “分形距离估计伪装成古代神庙长廊”的 shader、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#111 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本、#737 Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page

**边界与注意**

- 源码标注 CC0。
- 这是 2D 分形可视化，不是三维 Apollonian raymarch。
- 标题里 Apollian 应视作 Apollonian 相关拼写变体保留。

### #803 Path to the colorful infinity / 极简分形层叠飞行 shader

- 原站：https://www.shadertoy.com/view/WtjyzR
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtjyzR-Path_to_the_colorful_infinity.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：密度采样、吸收与前到后体积合成
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简分形层叠飞行 shader。它用 4D 反演折叠函数生成彩色纹理，再把多个缩放层按时间推进叠加，形成通向无限的彩色路径。

**做法拆解**

### 当前代码阅读 单 Image pass，代码很短。tex(vec3 p) 把输入点扩展为 vec4 o，其中 w 受时间正弦影响；dec 是随时间轻微变化的 4D 偏移。循环 ITER=23 次执行 o.xzyw = abs(o/dot(o,o)-dec)，这是典型的反演/折叠分形迭代，输出 o 的 xyz 作为颜色信号。 主函数把屏幕坐标归一化后循环 NUM_LAYERS=16 层。每层的深度 d=fract(i+t) 随时间推进，scale 从 5 到 0.5 变化，fade 用 d*smoothstep(1,.9,d) 控制层出现/消失。每层调用 tex(vec3(uv*s,i*4.))，把不同 z 切片叠到同一画面，最后按层数平均、偏紫色放大、平方根 gamma。 ### 教学拆解建议 - 标签建议：fractal inversion、4D fold、layer compositing、pseudo flight、abstract texture、non-raymarch depth。 - 手册中建议和 Mandelbox/体积分形 raymarch 区分，强调本条是层叠切片。 - 可补充参数实验：NUM_LAYERS 提高会更密，但成本和糊感也会增加。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、星空、星云、行星与宇宙尺度。难度 2，定位：案例样本。 学习说明： 一个极简分形层叠飞行 shader。它用 4D 反演折叠函数生成彩色纹理，再把多个…

**独特亮点**

低成本飞行感可以由多层 2D/3D 切片缩放叠加实现，不一定需要真正 raymarch。；abs(p/dot(p,p)-offset) 这种反演折叠能用很短代码产生丰富分形纹理。；分层时用 fract(i+t) 控制深度循环，可以自然实现首尾连续推进。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#112 Ancient Temple / “分形距离估计伪装成古代神庙长廊”的 shader、#122 Fractal Explorer / 交互式分形空间漫游器、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...

**边界与注意**

- 没有明确几何深度和遮挡，画面更接近抽象分形贴片。
- 参数很少，风格调整主要靠迭代偏移和色彩缩放。

### #916 Fractal Land / 卡通化分形飞行场景

- 原站：https://www.shadertoy.com/view/XsBXWt
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsBXWt-Fractal_Land.md)
- 学习位置：05 空间折叠与分形距离估计 / Mandelbox、Mandelbulb 与分形距离估计
- 难度与角色：4 / 进阶，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fractal_cartoon_sound_sprite_quality）
- 技术标签：Sound Pass、振荡器与程序编曲、显式图层、插画构图与 NPR 合成、线段、Bezier、曲线距离与描边、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1，sound 1；input music 1，texture 1；预览 完整可预览

**为什么读它**

一个卡通化分形飞行场景。它用距离估计 raymarch 穿过重复分形结构，再用法线差和边缘增强把 3D 分形变成漫画式彩色隧道；额外叠加 Nyan Cat 纹理、彩虹尾迹、声音 pass 和镜头边框。适合学习分形 raymarch 如何转成强风格化画面，而不是写实地形。

**做法拆解**

### 当前代码阅读 Image + Sound pass，输入包括 music 和 texture。源码注释称它原本是 “Fractal Cartoon / DE edge detection”。核心结构： - formula / de 生成 Amazing Surface 一类的分形距离估计。 - raymarch 沿相机路径穿过分形世界。 - normal 同时用于法线和边缘检测，画面用深色边线强调卡通感。 - nyan 采样纹理贴出 Nyan Cat，并叠加 rainbow 尾迹。 - mainSound 生成/处理音频，画面中太阳大小会响应音乐纹理。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：风格化插画、海报、笔触与非真实感渲染、音频、鼠标、键盘与交互控制。难度 4，定位：进阶样本。 学习说明： 一个卡通化分形飞行场景。它用距离估计 raymarch 穿过重复分形结构，再用法线差和边缘增强把 3D 分形变成漫画式彩色隧道；额外叠加 Nyan Cat 纹理、彩虹尾迹、声音 pass 和镜头边框。适合学习分形 raymarch 如何转成强风格化画面，而不是写实地形。 学习要点： - 这篇主体是 Amazing Surface 分形距离场的卡通化飞行，不应按自然地形或纯资源拼贴分类。 - formula/de 生成重复分形结构和道路/栏杆状几何，raymarch 沿路径穿过这个空间。 - 画面没有走写实光照和 AO，而是用 1-abs(normal) 把法线方向直接映射成高饱和颜色。 - 法线采样中的二阶距离差兼作 ed…

**独特亮点**

分形距离估计不一定要走暗黑金属风，也可以用高饱和色和边缘线做卡通。；normal 差异可以兼作边缘检测。；2D sprite/纹理可以直接叠进 3D raymarch 场景，形成混合媒体效果。；音频输入可驱动局部参数，而不是整屏频谱可视化。

**学习动作**

- 在源码中定位“Mandelbox、Mandelbulb 与分形距离估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#141 Remnant X / 带音乐的分形机械飞行场景、#122 Fractal Explorer / 交互式分形空间漫游器、#197 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#630 Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染

**边界与注意**

- 有音乐和纹理依赖，离线复现要保证资源完整。
- Nyan Cat 是外部文化符号/纹理，数据库用途要单独标注。
- 画面强风格化，不适合归为自然地形。
