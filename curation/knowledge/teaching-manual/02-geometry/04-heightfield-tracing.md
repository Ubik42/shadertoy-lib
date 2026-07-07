# 2.4 高度场追踪：海面、地形与单值表面

[返回教学手册目录](../README.md)

所属阶段：程序几何：射线、SDF、高度场、体素与空间折叠

掌握海面、山地、沙丘等单值表面如何用高度函数和区间搜索快速求交。

## 学习定位

### 要掌握的概念

- height map
- height field tracing
- terrain march
- 法线差分
- LOD height
- relaxation marching

### 练习目标

- 写一个噪声地形
- 实现海面高度场求交
- 按距离降低法线细节

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #743 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示 | 已深读，建议二次审计（reviewed_visual_and_code_heightfield_traversal） | Triangulated Heightfield Trick 2 的价值在 traversal 算法：它不是普通 height raymarch，也不是逐点采样 signed distance，而是在等边三角网格上逐 cell 前进，每跨… | [doc](../../../deep-generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md) |
| #737 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示 | 已深读，建议二次审计（reviewed_visual_and_code_triangulated_heightfield） | 一个针对规则高度场三角网格的 ray traversal 技巧演示。它把 grid DDA、对角线划分和滚动更新三角顶点结合起来，实现每步单 height sample 的 ray-triangle 测试。 | [doc](../../../deep-generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md) |
| #248 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r... | 已深读，建议二次审计（reviewed_visual_and_code） | 一个把多尺度 Voronoi 预计算成 heightmap 再 raymarch 的石材 shader。它先在 buffer 中生成可重复的抽象岩石高度图，再把高度图当作凹凸平面渲染，配合 tri-planar 纹理、曲率暗化、AO 和高… | [doc](../../../deep-generated/shaders/ldtGWj-Precalculated_Voronoi_Heightmap.md) |
| #343 Abstract Plane / 随机 3D tile 抽象地表 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个随机 3D tile 抽象地表 shader。它在重复空间里用四个局部形状做二阶距离差，生成带倒角的 Voronoi/晶体块，再把它作为高度扰动铺到弯曲平面上，叠加 triplanar 纹理、bump、AO、曲率阴影和假环境反射。 | [doc](../../../deep-generated/shaders/4sGSRV-Abstract_Plane.md) |
| #540 sin_wave / 黑白正弦高度场切片 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个黑白正弦高度场切片 shader。它用随 z 和时间变化的高度函数定义波面，再用周期 z 条带只保留细线，raymarch 出线框式波浪。 | [doc](../../../deep-generated/shaders/tsKSzR-sin_wave.md) |

### 横向比较顺序

- 相机射线与解析几何求交：2 个。先读 #743 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示、#737 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Hash、随机、噪声与 fBM：2 个。先读 #248 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#343 Abstract Plane / 随机 3D tile 抽象地表 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 2D 形状函数、mask 与抗锯齿：1 个。先读 #540 sin_wave / 黑白正弦高度场切片 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #743 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示 | 已深读，建议二次审计（reviewed_visual_and_code_heightfield_traversal） | Triangulated Heightfield Trick 2 的价值在 traversal 算法：它不是普通 height raymarch，也不是逐点采样 signed distance，而是在等边三角网格上逐 cell 前进，每跨… | [doc](../../../deep-generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md) |
| #737 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示 | 已深读，建议二次审计（reviewed_visual_and_code_triangulated_heightfield） | 一个针对规则高度场三角网格的 ray traversal 技巧演示。它把 grid DDA、对角线划分和滚动更新三角顶点结合起来，实现每步单 height sample 的 ray-triangle 测试。 | [doc](../../../deep-generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md) |
| #248 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r... | 已深读，建议二次审计（reviewed_visual_and_code） | 一个把多尺度 Voronoi 预计算成 heightmap 再 raymarch 的石材 shader。它先在 buffer 中生成可重复的抽象岩石高度图，再把高度图当作凹凸平面渲染，配合 tri-planar 纹理、曲率暗化、AO 和高… | [doc](../../../deep-generated/shaders/ldtGWj-Precalculated_Voronoi_Heightmap.md) |

本章学习目标：掌握海面、山地、沙丘等单值表面如何用高度函数和区间搜索快速求交。

## 本章技术分布

- Shader 数量：5
- 难度范围：2-5
- 角色结构：教程 3，核心 2
- 预览能力：完整可预览 5
- 整理质量：初次深读 5，二次复查 0，二次审计候选 3

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/几何生成/SDF_Raymarching | 5 |
| 技术实现/渲染与材质/法线_阴影_AO | 5 |
| 技术实现/运行能力/可完整预览 | 5 |
| 技术实现/几何生成/高度场追踪 | 4 |
| 技术实现/音视频与输入/纹理采样 | 3 |
| 技术实现/运行能力/依赖外部媒体 | 3 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 2 |
| 技术实现/程序信号/Voronoi_Cellular | 2 |
| 技术实现/几何生成/解析几何求交 | 2 |
| 技术实现/几何生成/曲线_线段距离 | 2 |
| 技术实现/几何生成/体素_网格遍历 | 2 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 2 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 相机射线与解析几何求交（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/高度场追踪、技术实现/几何生成/解析几何求交。 本章目标仍然是：掌握海面、山地、沙丘等单值表面如何用高度函数和区间搜索快速求交。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #743 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示 | 5 | 教程 | 把三角网格变换到 square grid 定位，再变回等边三角坐标，可以简化起始 cell 选择。；traversal 时只更新跨边对面的那个顶点高度，另外两个顶点复用，是“每步… |
| #737 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示 | 4 | 教程 | 高度场 ray tracing 可以沿 xz grid 遍历，不必做 SDF sphere tracing。；将每个方格拆成两个三角面后，可把 ray-vs-triangle 简… |

### Hash、随机、噪声与 fBM（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Voronoi_Cellular、技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：掌握海面、山地、沙丘等单值表面如何用高度函数和区间搜索快速求交。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #248 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r... | 4 | 核心 | 重的程序纹理可先放进 buffer 预计算，再作为 heightmap 重复采样。；多尺度 Voronoi 很适合生成石块、裂缝和矿物颗粒。；对高度平面 raymarch 只需要… |
| #343 Abstract Plane / 随机 3D tile 抽象地表 shader | 4 | 核心 | 二阶距离差可以快速得到 beveled tile/晶体边界，比单纯最近点 Voronoi 更有厚度。；同一 tile 函数既可返回高度，也可返回 cell id 做局部配色。；伪… |

## 案例详解

### #743 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示

- 原站：https://www.shadertoy.com/view/tlXSzB
- 深读：[doc](../../../deep-generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面
- 难度与角色：5 / 教程，优先级 96
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_heightfield_traversal）
- 技术标签：相机射线与解析几何求交、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、解析几何求交、高度场追踪、SDF_Raymarching、体素_网格遍历、音乐 FFT
- Pass/Input：pass common 1，image 1；input texture 2；预览 完整可预览

**为什么读它**

Triangulated Heightfield Trick 2 的价值在 traversal 算法：它不是普通 height raymarch，也不是逐点采样 signed distance，而是在等边三角网格上逐 cell 前进，每跨一个三角只采样一个新顶点高度。这样能以低采样成本得到严格的低多边形地形交点和法线。

**做法拆解**

代码结构为 Common + Image，复杂度为 high。Common 只有旋转矩阵和三角形面积；Image 中 trace 是核心，沿等边三角形网格 traversal，每跨过一条网格线只采样新顶点高度，然后用当前三角面与射线求交。 主要技术归类为：triangulated heightfield tracing、equilateral triangle grid traversal、single-sample-per-step height update、barycentric edge rendering、shadow by secondary trace、low-poly terrain shading。 - GLSL 行数：280 - GLSL 字节数：8192 - 主要函数名：area, sampleHeightfield, trace, rfunc, mainImage - bufferReads: 0 - textureSamples: 2 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 3 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e7…

**独特亮点**

把三角网格变换到 square grid 定位，再变回等边三角坐标，可以简化起始 cell 选择。；traversal 时只更新跨边对面的那个顶点高度，另外两个顶点复用，是“每步一个 height sample”的关键。；barycentric min 可直接用于绘制三角边线或 wireframe 风格。；同一个 trace 函数可用于主可见性和阴影测试，保证几何一致。；高度场纹理可以用多张纹理组合，算法并不依赖具体噪声函数。

**学习动作**

- 写一个噪声地形
- 实现海面高度场求交
- 按距离降低法线细节

**对照阅读**

#737 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示、#343 Abstract Plane / 随机 3D tile 抽象地表 shader、#248 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#540 sin_wave / 黑白正弦高度场切片 shader

**边界与注意**

- 适用于规则三角高度场，不适用于任意 mesh 或会折叠的 overhang 几何。
- 纹理高度需要本地资源；缺纹理时地形会塌成错误形态。
- 单步一个采样的效率来自网格结构约束，迁移到非规则网格需要重写 traversal。

### #737 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示

- 原站：https://www.shadertoy.com/view/XlcBRX
- 深读：[doc](../../../deep-generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面
- 难度与角色：4 / 教程，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_triangulated_heightfield）
- 技术标签：相机射线与解析几何求交、地形、山谷、沙漠与自然场景、解析几何求交、高度场追踪、SDF_Raymarching、体素_网格遍历、fBM_多层噪声、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个针对规则高度场三角网格的 ray traversal 技巧演示。它把 grid DDA、对角线划分和滚动更新三角顶点结合起来，实现每步单 height sample 的 ray-triangle 测试。

**做法拆解**

单 Image pass。height() 用 value noise + fbm 生成高度场。核心函数是 tr2(o, r)：它先把射线推进到高度场上界 maxh，再在 xz 平面的 uniform grid 中做 DDA 遍历。 每个 grid cell 被对角线分成两个三角形。算法维护三个三角顶点 ta/tb/tc，每走到新 cell 或跨过 cell 对角线，只更新新进入的那个顶点高度。这样每步只需要一次 height()，而不是为当前三角形重新采三次高度。命中测试用 hn = cross(ta-tb, tc-tb) 得到三角面法线，hh = dot(ta-o,hn)/dot(r,hn) 是 ray-plane 交点；如果交点落在本 step 的 t0..t1 区间内，就认为命中当前三角。 主函数还用同一个 tr2() 发射 shadow ray。命中后用 checkerboard 区分三角边、按高度调色，再加 directional light 和 fog。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

高度场 ray tracing 可以沿 xz grid 遍历，不必做 SDF sphere tracing。；将每个方格拆成两个三角面后，可把 ray-vs-triangle 简化为 ray-vs-plane + 当前 step 区间判断。；保留上一步三角顶点，只更新一个新顶点，是减少 height sampling 的关键。；主射线和阴影射线可共用同一个 traversal 函数，算法结构清晰。

**学习动作**

- 写一个噪声地形
- 实现海面高度场求交
- 按距离降低法线细节

**对照阅读**

#743 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示、#248 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#343 Abstract Plane / 随机 3D tile 抽象地表 shader、#540 sin_wave / 黑白正弦高度场切片 shader

**边界与注意**

- 仅适用于规则网格高度场，不处理悬垂、洞穴或多层地形。
- tr2() 最多 450 步，远距离或低角度视线仍可能成本较高。
- 法线来自命中三角面，刻意保留 low-poly 外观，不适合光滑地形材质。

### #248 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...

- 原站：https://www.shadertoy.com/view/ldtGWj
- 深读：[doc](../../../deep-generated/shaders/ldtGWj-Precalculated_Voronoi_Heightmap.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、曲线_线段距离、高度场追踪、SDF_Raymarching、纹理采样、Voronoi_Cellular
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

一个把多尺度 Voronoi 预计算成 heightmap 再 raymarch 的石材 shader。它先在 buffer 中生成可重复的抽象岩石高度图，再把高度图当作凹凸平面渲染，配合 tri-planar 纹理、曲率暗化、AO 和高光得到复杂矿物表面。

**做法拆解**

Buffer A 预先生成 heightmap。voronoi(p) 是 2D 二阶 Voronoi 的整理版，最终高度把多尺度 Voronoi 相加：大尺度主石块、中尺度破碎、小尺度裂纹/颗粒一起组成纹理。预计算到 buffer 后，Image pass 每帧只需采 heightmap。 Image pass 的 heightMap(p) 从 buffer 取高度，map(vec3 p) 把一个 XY 平面按高度向 z 方向抬起，形成可 raymarch 的近景表面。命中后用四面体差分求 normal，用 tex3D 做 tri-planar blending 取纹理，结合曲率 curve、AO、Fresnel、specular 和衰减光照，做出石头的裂缝暗部和闪亮边缘。

**独特亮点**

重的程序纹理可先放进 buffer 预计算，再作为 heightmap 重复采样。；多尺度 Voronoi 很适合生成石块、裂缝和矿物颗粒。；对高度平面 raymarch 只需要少量步数，因为几何结构很直接。；曲率和 AO 可让没有真实阴影的近景表面也有深沟暗部。

**学习动作**

- 写一个噪声地形
- 实现海面高度场求交
- 按距离降低法线细节

**对照阅读**

#343 Abstract Plane / 随机 3D tile 抽象地表 shader、#743 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示、#737 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示、#540 sin_wave / 黑白正弦高度场切片 shader

**边界与注意**

- 注释引用了 tri-planar/GPU Gems 和 IQ Voronoi 思路，复用时要保留来源。
- 这是局部材质表面，不是完整地形系统。
- Heightmap buffer 不 wrap，需要手动 fract 处理重复。

### #343 Abstract Plane / 随机 3D tile 抽象地表 shader

- 原站：https://www.shadertoy.com/view/4sGSRV
- 深读：[doc](../../../deep-generated/shaders/4sGSRV-Abstract_Plane.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、曲线_线段距离、SDF_Raymarching、Cubemap、纹理采样、Domain Warping、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个随机 3D tile 抽象地表 shader。它在重复空间里用四个局部形状做二阶距离差，生成带倒角的 Voronoi/晶体块，再把它作为高度扰动铺到弯曲平面上，叠加 triplanar 纹理、bump、AO、曲率阴影和假环境反射。

**做法拆解**

这是单 pass raymarch。drawObject 对重复域内的局部坐标做距离度量，cellTile 在同一 tile 里放四个变换后的 object，然后取最大/次大与最小/次小差值，得到类似二阶 Voronoi 的 beveled 区域边界。cellTileColor 复用同样逻辑，根据最近 object id 给局部区域染红或保持灰色。 map 把这个 tile 值作为扰动叠到一个沿 z 前进的 warped plane 上。命中后用中心差分 normal、tri-planar texture、texture bump、AO、曲率阴影、两个跟随相机的点光和伪 environment map 合成。相机沿 path(z) 正弦曲线前进，所以平面像不断向前铺开。

**独特亮点**

二阶距离差可以快速得到 beveled tile/晶体边界，比单纯最近点 Voronoi 更有厚度。；同一 tile 函数既可返回高度，也可返回 cell id 做局部配色。；伪环境映射不一定采 cubemap；把反射方向送入同类 3D 函数也能给抽象材质补光。

**学习动作**

- 写一个噪声地形
- 实现海面高度场求交
- 按距离降低法线细节

**对照阅读**

#248 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#743 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示、#737 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示、#540 sin_wave / 黑白正弦高度场切片 shader

**边界与注意**

- 依赖一张纹理做 triplanar bump/color。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #540 sin_wave / 黑白正弦高度场切片 shader

- 原站：https://www.shadertoy.com/view/tsKSzR
- 深读：[doc](../../../deep-generated/shaders/tsKSzR-sin_wave.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、SDF 基元、布尔组合与 Raymarching、高度场追踪、SDF_Raymarching、法线_阴影_AO、可完整预览
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个黑白正弦高度场切片 shader。它用随 z 和时间变化的高度函数定义波面，再用周期 z 条带只保留细线，raymarch 出线框式波浪。

**做法拆解**

两 pass，但 Common 主要是共享结构体和相机工具：rayDirection、viewMatrix、calcLookAtMatrix 负责从相机位置和目标点生成射线。 Image pass 的核心是 heightAtPos(p)。它先计算 p.x + sin(p.z*.5+iTime)*3，并 clamp 到 [-PI, PI]，再取 cos 映射到 0..1，随后 pow(abs(val),4) 强化峰谷，最后乘以 sin(p.z*.5+iTime)*3 得到沿 z 方向变化的高度。 world(p) 把这个高度函数转成距离场式的线框切片。它设定 z 方向 spacing 为 .2，通过 mod(mp.z, spacing)-spacing*.5 取得当前切片内偏移 v，再用两次 opSubtraction 把一个薄 z 条带和高度面组合起来，留下接近波面高度的细线。 march 最多 128 步，每步前进 hit*.25，阈值 .001。因为距离场不是严格 SDF，步长保守缩小。color 根据当前位置 y 与 heightAtPos(pos)-.05 的距离给白色，离波面越近越亮。 相机从 (0,10,10) 看向原点，输出没有复杂光照、材质或后处理，重点是把一个简单高度函数展示成可读的线框波面。

**独特亮点**

高度函数可以通过薄切片距离场转成 3D 线框，适合做教学和可视化。；非严格 SDF 的场景可以用小于 1 的步长系数保守 march。；单色线框不需要复杂光照，距离到目标曲面本身就能作为亮度。

**学习动作**

- 写一个噪声地形
- 实现海面高度场求交
- 按距离降低法线细节

**对照阅读**

#743 Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示、#737 Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示、#248 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#343 Abstract Plane / 随机 3D tile 抽象地表 shader

**边界与注意**

- 视觉表达很克制，几乎没有材质和阴影信息。
- world 不是精确距离场，步数和步长对稳定性比较敏感。
