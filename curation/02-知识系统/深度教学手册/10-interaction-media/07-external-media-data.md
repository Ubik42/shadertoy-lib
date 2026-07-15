# 10.7 Cubemap、视频、体纹理与外部数据解码

[返回教学手册目录](../说明.md)

所属阶段：10 交互、音频与 Shader 应用

理解外部资源的坐标、颜色空间、分页、紧凑静态数据和依赖边界。

## 学习定位

### 要掌握的概念

- Cubemap、视频、体纹理与外部数据解码
- 理解外部资源的坐标、颜色空间、分页、紧凑静态数据和依赖边界。

### 练习目标

- 在源码中定位“Cubemap、视频、体纹理与外部数据解码”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 纹理作为数据的分层读法

本章的主线是“纹理不只是颜色贴图”，而是可以承担采样、几何、缓存和数据传输：

| 用法 | 代表案例 | 学习重点 |
|---|---|---|
| 采样质量 | #226 Texture - Better Filtering、#363 Filtering procedurals | filter、导数、抗锯齿和程序纹理 supersampling；先解决纹理稳定性。 |
| 去重复采样 | #989 Texture Repetition I、#502 Texture Repetition V | 用 cell hash、Voronoi 权重、随机 offset 和 `textureGrad` 打散小纹理平铺，同时保持 mipmap 稳定。 |
| 纹理进入几何 | #988 Raymarched Surface Displacement、#563 Extruded Video Image | 纹理高度或视频亮度直接进入距离函数、挤出高度或命中位置；这已经不是普通颜色贴图。 |
| Cubemap/atlas 体数据 | #296 Copper / Flesh、#867 Geometric Cellular Surfaces、#816 Asteroid Debris | 用 2D face/atlas 打包 3D SDF、体素或预计算距离场，再在 Image pass 查询。 |
| 媒体即信号 | #840 Matrix Rain Shader、#123 oilArt | 视频、音频或图像可作为视觉驱动、数据载体或重建目标。 |

#989 和 #988 可以连读：前者说明“同一张纹理如何更聪明地采样”，后者说明“纹理值如何影响真实 raymarch 几何”。这两者正好对应材质系统里最常见的两条工程路线。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #699 Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 已深读，建议二次审计（reviewed_visual_and_code_texture_input） | Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image p… | [doc](../../../01-深读源文档/逐篇分析/tsGXWm-Asteroid_Debris.md) |
| #789 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | 已深读，已有二次复查记录（reviewed_visual_and_code_geometric_cellular_cubemap） | 一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。 | [doc](../../../01-深读源文档/逐篇分析/Wt33zH-Geometric_Cellular_Surfaces.md) |
| #762 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh … | [doc](../../../01-深读源文档/逐篇分析/WljSWz-Copper_Flesh.md) |
| #105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个用 128 个 Gabor 基函数重建人像的 shader。视觉不是实时识别或采样照片，而是把离线拟合出的参数常量塞进 GLSL，在片元阶段求和生成灰度图。 | [doc](../../../01-深读源文档/逐篇分析/4ljSRR-Gabor_2.md) |
| #945 AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个 code-golf 风格 Utah teapot SDF。它把茶壶轮廓压进整数数组，再用少量宏解码距离函数、raymarch、法线、阴影和红色材质。 | [doc](../../../01-深读源文档/逐篇分析/XsSGzG-AsciiArt_Teapot_-_1117ch.md) |

### 横向比较顺序

- 外部媒体与紧凑数据解码：3 个。先读 #699 Asteroid Debris / 用 cubemap face 预计算 3D 距离场、#789 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本、#762 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验，比较采样坐标、导数/mipmap、去重复、数据打包、纹理进入几何和缺资源时的可学习部分。
- 性能预算、短代码与 Demoscene：2 个。先读 #105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader、#945 AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF，先把压缩表达展开成普通结构，再比较哪些近似省成本、哪些变量被复用成多重语义。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #699 Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 已深读，建议二次审计（reviewed_visual_and_code_texture_input） | Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image p… | [doc](../../../01-深读源文档/逐篇分析/tsGXWm-Asteroid_Debris.md) |

本章学习目标：理解外部资源的坐标、颜色空间、分页、紧凑静态数据和依赖边界。

## 本章技术分布

- Shader 数量：5
- 难度范围：3-5
- 角色结构：案例 2，参考 2，进阶 1
- 预览能力：完整可预览 4，视觉可预览 1
- 整理质量：初次深读 5，二次复查 4，二次审计候选 3

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 预计算缓存、昂贵查询复用与加速层 | 3 |
| 性能预算、压缩表达与 Demoscene | 2 |
| 字形寻址、位图数据与 Shader 排版 | 2 |
| 镜面反射、环境贴图与二次射线 | 1 |
| 曝光、Tone Mapping、Gamma 与调色 | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |
| 星空、星云、行星与弯曲射线路径 | 1 |
| 状态纹理布局、寻址与紧凑数据结构 | 1 |
| fBM、Ridged 与多频分形信号 | 1 |
| Hash、伪随机与采样序列 | 1 |
| Soft Shadow 与方向可见度步进 | 1 |
| Sphere Tracing、命中条件与法线估计 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 外部媒体与紧凑数据解码（3）

合并读法：这一组要把纹理当作数据接口读：采样坐标、导数、mipmap、atlas/cubemap 打包和缺资源时的降级路径都要记录。 共享技术主要是 预计算缓存、昂贵查询复用与加速层、星空、星云、行星与弯曲射线路径、状态纹理布局、寻址与紧凑数据结构。 本章目标仍然是：理解外部资源的坐标、颜色空间、分页、紧凑静态数据和依赖边界。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #699 Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 5 | 参考 | 用 cubemap face 当 2D atlas 存 3D voxel field，可在 Shadertoy 中绕开没有 3D texture 的限制。；RGB 三通道可一次 … |
| #789 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | 5 | 参考 | 3D 体素坐标和 2D texel 坐标都先转成一维 index，能简化 pack/unpack 逻辑。；RGBA 四通道打包 x 方向相邻体素，可把 1024x1024 单 f… |
| #762 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | 5 | 进阶 | cubemap 可以被当作简化 3D texture，用来存储可 raymarch 的 SDF 体数据。；体数据模型可在渲染时继续叠加程序位移，得到比原始 SDF 更丰富的表面。… |

### 性能预算、短代码与 Demoscene（2）

合并读法：这一组要先把短代码还原成可读结构，再判断哪些近似、变量复用和循环压缩值得迁移到正常工程里。 共享技术主要是 性能预算、压缩表达与 Demoscene、字形寻址、位图数据与 Shader 排版、镜面反射、环境贴图与二次射线。 本章目标仍然是：理解外部资源的坐标、颜色空间、分页、紧凑静态数据和依赖边界。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | 3 | 案例 | Gabor 函数适合表达局部方向纹理，可用于压缩/重建具有明确边缘方向的图像。；多个参数可以打包进少量浮点常量，再用 floor/mod 解码，适合 shader 常量预算紧张的… |
| #945 AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF | 4 | 案例 | 旋转体对象可以用二维轮廓距离生成，大幅减少建模数据量。；整数打包控制点适合 shader toy/code golf，但需要额外文档说明编码。；命中后只做有限差分法线和少量阴影迭… |

## 案例详解

### #699 Asteroid Debris / 用 cubemap face 预计算 3D 距离场

- 原站：https://www.shadertoy.com/view/tsGXWm
- 深读：[doc](../../../01-深读源文档/逐篇分析/tsGXWm-Asteroid_Debris.md)
- 学习位置：10 交互、音频与 Shader 应用 / Cubemap、视频、体纹理与外部数据解码
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_texture_input）
- 技术标签：预计算缓存、昂贵查询复用与加速层、星空、星云、行星与弯曲射线路径
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，texture 1；预览 完整可预览

**为什么读它**

Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image pass 再通过 8 邻域插值读回并合成岩石距离场。知识库中它适合作为“GPU texture/cubemap 作为体数据缓存”“程序小行星场”“实时 raymarch 预计算距离场”的重点案例。

**做法拆解**

### Pass 与数据流 代码结构为 cubemap + image，复杂度为 high。Cube A 预计算并打包三种 3D 等值场，Image 用平滑 3D 读取重建距离场并 raymarch。 主要技术归类应收敛为：cubemap data packing、3D distance field atlas、voxel field precomputation、asteroid field raymarching、Voronoi/gradient noise rocks、trilinear interpolation from cubemap face、triplanar rock texture、bump mapping、space fog/glow。 - GLSL 行数：1096 - GLSL 字节数：42100 - 主要函数名：BlurTri, Voronoi, bumpSurf3D, calcAO, convertCoord, doBumpMap, fBm, fBm2, getView, gradN3D, hash33, hash33G, hash41, mainCubemap, mainImage, map, n3D, normal, path, rot2, smax, smaxExp, smin, sminExp, softShadow, tMap, tMapSm, tex3D, texMapSmooth, trace, tx - bufferReads: 0 - textureSamples: 0 - loops: 12 - noiseMentions: 42 - raymarchMentions…

**独特亮点**

用 cubemap face 当 2D atlas 存 3D voxel field，可在 Shadertoy 中绕开没有 3D texture 的限制。；RGB 三通道可一次 texel read 取回多个场：低频密度、坑洼/中频 Voronoi、结构 mask 等。；昂贵 Voronoi/gradient noise 可在 Cube pass 初始化时预计算，Image pass 只做插值读取和组合。；用路径函数切出飞行隧道，既保证相机不撞岩石，又保留周围密集碎石。；体数据读取出来后仍可叠加三平面纹理和函数 bump，让低分辨率 voxel field 看起来更细。

**学习动作**

- 在源码中定位“Cubemap、视频、体纹理与外部数据解码”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#789 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本、#762 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验、#105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader、#945 AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF

**边界与注意**

- 当前只使用一个 cubemap face 的一部分容量，作者也提到还有更高效的 packing 空间。
- texMapSmooth 每次 8 次 texel read，距离函数里重复调用会有成本；扩大体分辨率或增加场数量需要重新权衡。
- cubemap 预计算依赖初始化标记和上一帧内容，本地渲染器需要确认 cubemap feedback 行为与 Shadertoy 一致。

### #789 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本

- 原站：https://www.shadertoy.com/view/Wt33zH
- 深读：[doc](../../../01-深读源文档/逐篇分析/Wt33zH-Geometric_Cellular_Surfaces.md)
- 学习位置：10 交互、音频与 Shader 应用 / Cubemap、视频、体纹理与外部数据解码
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_geometric_cellular_cubemap）
- 技术标签：预计算缓存、昂贵查询复用与加速层、Voronoi、Worley 与最近特征点搜索、状态纹理布局、寻址与紧凑数据结构
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，texture 1；预览 完整可预览

**为什么读它**

一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。

**做法拆解**

### Pass 与数据流 这是 multi-pass shader，包含 Common、Cube A 和 Image。Common 定义 cubemapRes = vec2(1024)、dimsVox = vec3(160) 和一系列 2D/3D 坐标打包读取函数。核心思想是把 160x160x160 的体素场压进 cubemap 某个 face 的 RGBA 通道：x 维每 4 个体素对应一个 texel 的 4 个 channel。 Voronoi(p, rd) 在 Common 中实现 3D cellular field。它先找最近 cell point，再二次遍历邻居求到 cell border 的距离，并用 smooth minimum 得到圆滑边界。texMapSmoothCh() 从 cubemap 中按 8 个角采样并手动插值，解决体素场读取时的平滑问题。 Cube A pass 负责初始化 cubemap。funcFace0(p) 把 3D Voronoi isovalue 写入第一个 cube face 的四个通道；funcFace1(uv) 把一个 2D slice/邻域值写入第二个 face，用于背景墙面。mainCubemap() 通过 CubeFaceCoords(rayDir) 识别 face，首次运行时填充数据，并在第 5 face 的 w 通道记录分辨率作为初始化标记；后续帧直接回读已有 cubemap。 Image pass 用 surfFunc3D() 从 cubemap 读取 3D cellular surface，用 surfFunc2D() 读取 2D 面数据。map(…

**独特亮点**

3D 体素坐标和 2D texel 坐标都先转成一维 index，能简化 pack/unpack 逻辑。；RGBA 四通道打包 x 方向相邻体素，可把 1024x1024 单 face 提升到 160^3 级别。；初始化 pass 写入分辨率标记，可避免每帧重新计算体数据。；objID 在 map() 中缓存各对象距离，命中后可快速分材质。；预计算场不仅能用于表面距离，也能用于假反射、墙面纹理和颜色遮罩。

**学习动作**

- 在源码中定位“Cubemap、视频、体纹理与外部数据解码”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#699 Asteroid Debris / 用 cubemap face 预计算 3D 距离场、#105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader、#762 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验、#945 AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF

**边界与注意**

- Pass 结构复杂，依赖 cubemap 输出和回读；本地预览若 cubemap 初始化或 face 映射不一致，结果可能偏差。
- Metadata 中存在 cubemap 侧面历史 404 记录，当前本地只确认基础 cubemap seed 文件存在。
- 体素分辨率和手动插值决定细节上限，仍无法完全等同实时高精度 Voronoi 计算。

### #762 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验

- 原站：https://www.shadertoy.com/view/WljSWz
- 深读：[doc](../../../01-深读源文档/逐篇分析/WljSWz-Copper_Flesh.md)
- 学习位置：10 交互、音频与 Shader 应用 / Cubemap、视频、体纹理与外部数据解码
- 难度与角色：5 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号、Soft Shadow 与方向可见度步进
- Pass/Input：pass buffer 1，common 1，cubemap 1，image 1；input cubemap 3，keyboard 2，buffer 1，texture 1；预览 视觉可预览

**为什么读它**

一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh 模式切换。

**做法拆解**

### 当前代码阅读 这是一个“把 polymesh/SDF 烘成体数据再做体位移”的复杂实验。Cube A 用 mHead 在 cubemap 各面写入头部 SDF 体数据，Common 提供 cubemap face 与 3D 空间之间的 texToSpace、spaceToTex 和 mapTex。Image pass 再通过 mHead 从 cubemap 读取头部距离场。 calcDisplacement 用 fBm/纹理在模型可见区域制造细节位移，map 会在靠近头部表面时把位移叠回距离。calcNormal 多步采样位移后的距离场，softshadow 和 calcAO 增加光照层次。按描述可用 f 切换 flesh 版本，l 关闭 texture loop，鼠标点击 closeup。这个 shader 的重点是体数据 SDF 与表面位移材质，而不是截图中的抽象色块。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：进阶样本。 学习说明： 一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh 模式切换。 学习要点： - cubemap 可以被当作简化 3D texture，用来存储可 ra…

**独特亮点**

cubemap 可以被当作简化 3D texture，用来存储可 raymarch 的 SDF 体数据。；体数据模型可在渲染时继续叠加程序位移，得到比原始 SDF 更丰富的表面。；mapTex 需要处理 cubemap face 接缝和镜像裁剪，否则体数据会出血。；按键切换材质/纹理 loop 对材质研究很有价值。

**学习动作**

- 在源码中定位“Cubemap、视频、体纹理与外部数据解码”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#699 Asteroid Debris / 用 cubemap face 预计算 3D 距离场、#789 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本、#945 AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF、#105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 本地截图没有清晰显示完整头部，应补充其他相机/按键状态截图。
- 这个样本应归为 volume-SDF material experiment，而不是普通抽象纹理。

### #105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader

- 原站：https://www.shadertoy.com/view/4ljSRR
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ljSRR-Gabor_2.md)
- 学习位置：10 交互、音频与 Shader 应用 / Cubemap、视频、体纹理与外部数据解码
- 难度与角色：3 / 案例，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：字形寻址、位图数据与 Shader 排版、性能预算、压缩表达与 Demoscene、预计算缓存、昂贵查询复用与加速层、曝光、Tone Mapping、Gamma 与调色、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 128 个 Gabor 基函数重建人像的 shader。视觉不是实时识别或采样照片，而是把离线拟合出的参数常量塞进 GLSL，在片元阶段求和生成灰度图。

**做法拆解**

### 当前代码阅读 单 Image pass。核心函数 gabor(p, q) 把一个 vec4 常量解码成 8 个参数：中心坐标、方向、相位、波长、两轴宽度和振幅。解码方式是把 q 通过 floor(q * 1/512) 和 mod(q, 512) 分成两组，再乘 scl 恢复到实际范围。 每个 Gabor 基函数先旋转/平移坐标，再计算椭圆高斯包络乘余弦波。主函数把 128 个离线拟合出来的 vec4 常量逐个累加，得到灰度值 k。全局 cnt 用来让每个基函数按时间顺序出现，smoothstep(cnt, cnt+0.5, iTime*32.0) 会形成逐步绘制人像的动画。 高分辨率下还叠加 Dave Hoskins 风格 hash speckles，模拟照片颗粒。最终输出 0.5*k + 0.5，把正负叠加值映射到灰度。 ### 教学拆解建议 - 补一节“Gabor 基函数是什么”，用一张椭圆高斯乘余弦的示意图解释。 - 标注离线拟合与运行时渲染的边界，避免把它误解为实时 AI 或通用滤镜。 - 后续可和 ASCII teapot、压缩字体 shader 放在“数据打包与重建”同一学习单元。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体。难度 3，定位：案例样本。 学习说明： 一个用 128 个 Gabor 基函数重建人像的 shader。视觉不是实时识别或采样照片，而是把离线拟合出的参数常量塞进 GLSL，在片元阶段求和生成…

**独特亮点**

Gabor 函数适合表达局部方向纹理，可用于压缩/重建具有明确边缘方向的图像。；多个参数可以打包进少量浮点常量，再用 floor/mod 解码，适合 shader 常量预算紧张的场景。；用全局计数配合时间门控，可以把静态基函数集合变成逐步显影动画。

**学习动作**

- 在源码中定位“Cubemap、视频、体纹理与外部数据解码”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#945 AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF、#699 Asteroid Debris / 用 cubemap face 预计算 3D 距离场、#789 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本、#762 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验

**边界与注意**

- 关键内容来自离线优化出的 128 组常量，不是通用照片转换器。
- 参数拟合成本在 shader 外部，代码本身只负责重放结果。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需保留非商业和相同方式共享限制。

### #945 AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF

- 原站：https://www.shadertoy.com/view/XsSGzG
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsSGzG-AsciiArt_Teapot_-_1117ch.md)
- 学习位置：10 交互、音频与 Shader 应用 / Cubemap、视频、体纹理与外部数据解码
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：线段、Bezier、曲线距离与描边、字形寻址、位图数据与 Shader 排版、Sphere Tracing、命中条件与法线估计、镜面反射、环境贴图与二次射线、性能预算、压缩表达与 Demoscene
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 code-golf 风格 Utah teapot SDF。它把茶壶轮廓压进整数数组，再用少量宏解码距离函数、raymarch、法线、阴影和红色材质。

**做法拆解**

### 当前代码阅读 这是高度压缩的单 Image pass。源码用宏把控制点和几何计算挤在一起，T 数组存储轮廓/控制点数据，A(i) 从整数中解码二维点。B(i) 根据相邻控制点计算一段二次曲线/轮廓到当前点的距离，并把最近参数写入全局 K。 M(p) 是主距离函数：先平移缩放，再用多段 B(i) 组合壶身轮廓、口沿、盖子和把手，局部还通过旋转/归一化让二维轮廓绕轴形成三维 teapot。主函数设置相机，支持用鼠标控制竖直视角，raymarch 最多 99 步。命中后用四点差分估算法线，再做一轮简化软阴影和高光。 最终颜色通过背景灰、漫反射和镜面项混合，形成红色茶壶。代码目标明显是用很少字符表达完整模型，因此牺牲了可读性。 ### 教学拆解建议 - 尝试把 A/B/M 还原成带语义变量的教学版伪代码。 - 和真正 ASCII 后处理案例分开，避免标题误导分类。 - 补一节“旋转体 SDF 如何从 2D 轮廓生成 3D 对象”。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统。难度 4，定位：案例样本。 学习说明： 一个 code-golf 风格 Utah teapot SDF。它把茶壶轮廓压进整数数组，再用少量宏解码距离函数、raymarch、法线、阴影和红色材质。 学习要点： - 这篇不是 ASCII 后处理，而是 code-golf 风格 SDF 建模：控制点、距离函数、raymarch 和材质都被压缩进…

**独特亮点**

旋转体对象可以用二维轮廓距离生成，大幅减少建模数据量。；整数打包控制点适合 shader toy/code golf，但需要额外文档说明编码。；命中后只做有限差分法线和少量阴影迭代，就能得到可读的产品轮廓。

**学习动作**

- 在源码中定位“Cubemap、视频、体纹理与外部数据解码”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader、#699 Asteroid Debris / 用 cubemap face 预计算 3D 距离场、#789 Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本、#762 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验

**边界与注意**

- 源码极度压缩，变量语义弱，不适合作为可维护工程模板。
- 模型为固定茶壶，控制点数据没有通用编辑接口。
- 注释标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需核对授权。
