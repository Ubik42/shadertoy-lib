# 3.4 高度场步进、割线与单值表面求根

[返回教学手册目录](../说明.md)

所属阶段：03 相机射线与直接几何查询

用区间、松弛步进和割线法命中地形、海面等单值表面。

## 学习定位

### 要掌握的概念

- 高度场步进、割线与单值表面求根
- 用区间、松弛步进和割线法命中地形、海面等单值表面。

### 练习目标

- 在源码中定位“高度场步进、割线与单值表面求根”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 高度场追踪分层读法

高度场是介于解析几何和 SDF 之间的实用路线：几何通常写成 `y = h(x,z)`，难点是如何稳定找到交点。

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 最小高度场 | #540 sin_wave | 用简单函数建立高度、切片和法线，先理解单值表面限制。 |
| 自然地形衔接 | #830 Terrian、#512 Elevated | 从函数可视化进入真实地形：先读 height-field 求交、水面排序，再读 L/M/H 高度预算、相机路径和 motion blur。 |
| 三角网格遍历 | #737 Triangulated Heightfield Trick、#743 Triangulated Heightfield Trick 2 | 第一版用方格对角线三角讲 `tr2()` 和单采样顶点滚动，第二版用等边三角网格讲坐标定位、mirror 更新和 barycentric 边线。 |
| 预计算高度 | #248 Precalculated Voronoi Heightmap | 先在 buffer 中生成复杂 heightmap，再在最终 pass 中追踪和着色。 |
| 抽象地表 | #343 Abstract Plane | tile、随机高度、局部法线和低成本材质如何组成可飞行地表。 |

高度场适合海面、地形、沙丘和地板浮雕；它不适合多层悬垂结构。遇到洞穴、树枝、桥梁或封闭物体时，应转向 SDF、体素或解析网格。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #690 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示 | 已深读，已有二次复查记录（reviewed_visual_and_code_heightfield_traversal） | Triangulated Heightfield Trick 2 的价值在 traversal 算法：它不是普通 height raymarch，也不是逐点采样 signed distance，而是在等边三角网格上逐 cell 前进，每跨… | [doc](../../../01-深读源文档/逐篇分析/tlXSzB-Triangulated_Heightfield_Trick_2.md) |
| #512 Elevated / 程序化山地飞行场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted_terrain_flythrough_motionblur_quality） | 一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声… | [doc](../../../01-深读源文档/逐篇分析/MdX3Rr-Elevated.md) |

### 横向比较顺序

- 高度场求根与单值表面：2 个。先读 #690 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示、#512 Elevated / 程序化山地飞行场景，比较高度来源、求交方式、法线差分、远近 LOD、雾和水色/地表材质如何共同成立。

本章学习目标：用区间、松弛步进和割线法命中地形、海面等单值表面。

## 本章技术分布

- Shader 数量：2
- 难度范围：4-5
- 角色结构：核心 1，进阶 1
- 预览能力：完整可预览 2
- 整理质量：初次深读 2，二次复查 2，二次审计候选 2

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 1 |
| 程序地形、LOD 与大尺度景观 | 1 |
| 纹理坐标、过滤、LOD 与重采样 | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |
| 运动模糊、重投影与时域屏幕效果 | 1 |
| MIS、显式光源采样与光谱传输 | 1 |
| Shaping、阈值、Mask 与图层混合 | 1 |
| Sphere Tracing、命中条件与法线估计 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 高度场求根与单值表面（2）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 差分凹凸、Triplanar 与无 UV 纹理投影、程序地形、LOD 与大尺度景观、纹理坐标、过滤、LOD 与重采样。 本章目标仍然是：用区间、松弛步进和割线法命中地形、海面等单值表面。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #690 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示 | 5 | 进阶 | 把三角网格变换到 square grid 定位，再变回等边三角坐标，可以简化起始 cell 选择。；traversal 时只更新跨边对面的那个顶点高度，另外两个顶点复用，是“每步… |
| #512 Elevated / 程序化山地飞行场景 | 4 | 核心 | 地形 shader 应区分低/中/高精度高度函数，兼顾速度和细节。；相机路径是效果的一部分，不是附属功能。；雾和远景云能隐藏高度场远处细节不足。 |

## 案例详解

### #690 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示

- 原站：https://www.shadertoy.com/view/tlXSzB
- 深读：[doc](../../../01-深读源文档/逐篇分析/tlXSzB-Triangulated_Heightfield_Trick_2.md)
- 学习位置：03 相机射线与直接几何查询 / 高度场步进、割线与单值表面求根
- 难度与角色：5 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_heightfield_traversal）
- 技术标签：线段、Bezier、曲线距离与描边、Sphere Tracing、命中条件与法线估计、纹理坐标、过滤、LOD 与重采样、MIS、显式光源采样与光谱传输、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass common 1，image 1；input texture 2；预览 完整可预览

**为什么读它**

Triangulated Heightfield Trick 2 的价值在 traversal 算法：它不是普通 height raymarch，也不是逐点采样 signed distance，而是在等边三角网格上逐 cell 前进，每跨一个三角只采样一个新顶点高度。这样能以低采样成本得到严格的低多边形地形交点和法线。

**做法拆解**

### Pass 与数据流 代码结构为 Common + Image，复杂度为 high。Common 只有旋转矩阵和三角形面积；Image 中 trace 是核心，沿等边三角形网格 traversal，每跨过一条网格线只采样新顶点高度，然后用当前三角面与射线求交。 主要技术归类为：triangulated heightfield tracing、equilateral triangle grid traversal、single-sample-per-step height update、barycentric edge rendering、shadow by secondary trace、low-poly terrain shading。 - GLSL 行数：280 - GLSL 字节数：8192 - 主要函数名：area, sampleHeightfield, trace, rfunc, mainImage - bufferReads: 0 - textureSamples: 2 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 3 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/52d2a8f514c4fd2d9866587f4d7b…

**独特亮点**

把三角网格变换到 square grid 定位，再变回等边三角坐标，可以简化起始 cell 选择。；traversal 时只更新跨边对面的那个顶点高度，另外两个顶点复用，是“每步一个 height sample”的关键。；barycentric min 可直接用于绘制三角边线或 wireframe 风格。；同一个 trace 函数可用于主可见性和阴影测试，保证几何一致。；高度场纹理可以用多张纹理组合，算法并不依赖具体噪声函数。

**学习动作**

- 在源码中定位“高度场步进、割线与单值表面求根”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#512 Elevated / 程序化山地飞行场景

**边界与注意**

- 适用于规则三角高度场，不适用于任意 mesh 或会折叠的 overhang 几何。
- 纹理高度需要本地资源；缺纹理时地形会塌成错误形态。
- 单步一个采样的效率来自网格结构约束，迁移到非规则网格需要重写 traversal。

### #512 Elevated / 程序化山地飞行场景

- 原站：https://www.shadertoy.com/view/MdX3Rr
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdX3Rr-Elevated.md)
- 学习位置：03 相机射线与直接几何查询 / 高度场步进、割线与单值表面求根
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_terrain_flythrough_motionblur_quality）
- 技术标签：程序地形、LOD 与大尺度景观、运动模糊、重投影与时域屏幕效果、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass buffer 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。

**做法拆解**

### Pass 与数据流 Buffer A + Image。Buffer A 做主要地形渲染，Image pass 读取 buffer 并做模糊/重投影类后处理。地形是高度场： - terrainH / terrainM / terrainL 是不同精度高度函数。 - noised 提供带解析导数的噪声。 - raycast / render 负责地形求交、软阴影、雾和户外光照。 - camPath / moveCamera 控制飞行路径。 | Pass | 源码 | 输入 | 输出 | 教学作用 | |---|---|---|---|---| | Buffer A | buffer_a.glsl | 噪声纹理 iChannel0 | 主颜色 + 压缩速度/天空标记 | 渲染地形、天空、雾、材质，并把世界命中点回投成 motion vector。 | | Image | image.glsl | Buffer A | 最终颜色 | 解码 data.w 里的速度，沿速度方向 32 次采样做线性 motion blur，再做暗角和调色。 | 阅读顺序应是 moveCamera -> terrainL/M/H -> raycast/render -> velocity encode -> Image motion blur。它不是单纯“噪声山体”，而是把高度函数预算、相机路径和后处理合成一条高速飞行管线。 ### 核心函数与带注释代码 terrainH/M/L 是同一个高度生成器的三档预算。每一层噪声都返回值和解析导数，导数累积到 d 后用 1.0+dot(d,d) 压制过陡坡度： terrainL 只循环 3 次，给…

**独特亮点**

地形 shader 应区分低/中/高精度高度函数，兼顾速度和细节。；相机路径是效果的一部分，不是附属功能。；雾和远景云能隐藏高度场远处细节不足。

**学习动作**

- 在源码中定位“高度场步进、割线与单值表面求根”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#690 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示

**边界与注意**

- 用途限制严格；本地理解可以，后续训练/公开使用要过滤。
- 固定飞行路径调校充分，自由相机下不一定稳定。
