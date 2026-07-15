# 3.6 Quadtree、Octree 与层次格网查询

[返回教学手册目录](../说明.md)

所属阶段：03 相机射线与直接几何查询

学习递归格元、层级编码、粗到细查询和边界感知推进。

## 学习定位

### 要掌握的概念

- Quadtree、Octree 与层次格网查询
- 学习递归格元、层级编码、粗到细查询和边界感知推进。

### 练习目标

- 在源码中定位“Quadtree、Octree 与层次格网查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #236 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap | 已深读，已有二次复查记录（reviewed_visual_and_code_texture_input） | Voxel Terrain Minmax Traversal 是一个把高度场压进 cubemap，并用 minmax mipmap/quadtree traversal 加速体素地形求交的复杂地形 shader。画面上是块状峡谷、草地、蓝… | [doc](../../../01-深读源文档/逐篇分析/csscD4-Voxel_Terrain_Minmax_Traversal.md) |
| #543 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader | 已深读，可直接学习（reviewed_visual_and_code_quadtree_sdf） | 一个 quadtree 方格棱柱 raymarch shader。它把二维 SDF 方块按 quadtree 规则细分，再挤出为不同高度的 3D prism，并用 cell-boundary 距离限制步进，是学习“网格结构 + SDF r… | [doc](../../../01-深读源文档/逐篇分析/mltyDX-2D_SDF_Quadtree_Prisms.md) |
| #273 Cubic Dispersal / 动态递归细分立方阵列 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_interactive_note） | 动态递归细分立方阵列 shader。它在片元中用 subdiv() 递归切分平面区域，再把每个 cell 挤出成不同高度和颜色的 box SDF，用 raymarch、AO、specular 与简化次表面散射渲染出彩色积木地表。 | [doc](../../../01-深读源文档/逐篇分析/fldXWS-Cubic_Dispersal.md) |
| #356 quadtree 3 / 极短的 quadtree 可视化 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个极短的 quadtree 可视化 shader。它把屏幕坐标和运动圆心一起递归映射到子象限，只在与圆相关的 cell 继续细分，从而显示一个圆形对象如何驱动四叉树局部细化。 | [doc](../../../01-深读源文档/逐篇分析/lljSDy-quadtree_3.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：2 个。先读 #273 Cubic Dispersal / 动态递归细分立方阵列 shader、#543 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- DDA、体素与离散网格遍历：1 个。先读 #236 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。
- 交互状态、GUI 与 Shader 应用：1 个。先读 #356 quadtree 3 / 极短的 quadtree 可视化 shader，比较输入纹理语义、FFT/waveform 采样、交互状态保存，以及输入是改颜色、改几何还是改时间结构。

本章学习目标：学习递归格元、层级编码、粗到细查询和边界感知推进。

## 本章技术分布

- Shader 数量：4
- 难度范围：2-5
- 角色结构：参考 1，核心 1，教程 1，进阶 1
- 预览能力：完整可预览 4
- 整理质量：初次深读 4，二次复查 3，二次审计候选 2

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 材质载荷、对象装配与复杂 Map 查询 | 1 |
| 程序地形、LOD 与大尺度景观 | 1 |
| 二维 SDF 基元、布尔组合与轮廓 | 1 |
| 高度场步进、割线与单值表面求根 | 1 |
| 规则网格 DDA、体素与单元内求交 | 1 |
| 厚度、背光与次表面散射近似 | 1 |
| 镜面反射、环境贴图与二次射线 | 1 |
| 距离场重复、格元实例化与局部坐标 | 1 |
| 纹理坐标、过滤、LOD 与重采样 | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |
| Cubemap、视频、体纹理与外部数据解码 | 1 |
| Diffuse、Specular、Rim 与经验补光 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 材质载荷、对象装配与复杂 Map 查询、二维 SDF 基元、布尔组合与轮廓、厚度、背光与次表面散射近似。 本章目标仍然是：学习递归格元、层级编码、粗到细查询和边界感知推进。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #273 Cubic Dispersal / 动态递归细分立方阵列 shader | 4 | 核心 | 不需要保存 subdivision 树；对每个采样点重新遍历 split 规则，就能得到稳定 cell id 和尺寸。；用 cell 体积、id 或 hash 控制颜色和高度，可… |
| #543 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader | 4 | 进阶 | 距离场如果跨 cell 容易出错，可以在 map() 里额外返回到 cell 边界的距离，raymarch 时取 min(distance, cellBoundary)。；用全局… |

## 案例详解

### #236 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap

- 原站：https://www.shadertoy.com/view/csscD4
- 深读：[doc](../../../01-深读源文档/逐篇分析/csscD4-Voxel_Terrain_Minmax_Traversal.md)
- 学习位置：03 相机射线与直接几何查询 / Quadtree、Octree 与层次格网查询
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：程序地形、LOD 与大尺度景观、Cubemap、视频、体纹理与外部数据解码、纹理坐标、过滤、LOD 与重采样、规则网格 DDA、体素与单元内求交、高度场步进、割线与单值表面求根
- Pass/Input：pass common 1，cubemap 1，image 1；input texture 5，cubemap 2；预览 完整可预览

**为什么读它**

Voxel Terrain Minmax Traversal 是一个把高度场压进 cubemap，并用 minmax mipmap/quadtree traversal 加速体素地形求交的复杂地形 shader。画面上是块状峡谷、草地、蓝天和云，但知识库里更值得索引的是它的数据组织方式：cubemap 不只是环境贴图，而是承载高度、标记和层级 minmax 的查询结构。它适合作为“体素地形加速结构”“高度场转体素渲染”“cubemap 作为 GPU 数据容器”的重点案例。

**做法拆解**

### Pass 与数据流 代码结构为 Common + Cube A + Image，复杂度为 high。Cube A 负责把高度信息、特殊块标记和层级最大高度写进 cubemap，Image 再用这个 cubemap 做地形 traversal、体素命中和最终着色。原始描述使用 minmax mipmaps/quadtree displacement mapping；从本地源码看，核心缓存是 max pyramid：每个高层 cell 存下一层 2x2 邻域的最大高度，用来判断当前 ray cell 是否可能撞到地形。 主要技术归类应收敛为：voxel terrain、minmax mipmap traversal、quadtree traversal、height-field displacement、cubemap data storage、terrain shading、fake 2D clouds、voxel ambient occlusion、texture-driven material blending。 - GLSL 行数：1102 - GLSL 字节数：29339 - 主要函数名：ACESFilm, CatmullRomSpline, ReinhardExtLuma, SampleCubemapLod, SampleCubemapLodNearest, asign, cubeID, cubeIntersect, cubeNearest, cubePosToUV, cubeUVToPos, getCamPath, getCameraMatrix, getClouds, getLodSize, g…

**独特亮点**

把高度场和 mip/minmax 信息编码到 cubemap face 中，绕开普通 2D texture mip 结构不方便存自定义层级数据的问题。；先用粗 LOD 做“可能命中”判断，再逐级细分到 voxel/cell 级别，可显著减少地形 ray traversal 的无效步进。；在高度场之上叠加 getVoxel 和 intersectObject，可以把连续高度图转成块状地形、草、特殊物件等混合表达。；体素 AO 可以用邻接块占用情况快速估计，比纯法线/噪声 AO 更贴合块状地形边缘。；远景云层不必总上体积积分；2D 云 + 假阴影 + 雾能在地形 shader 中提供足够空间层次。

**学习动作**

- 在源码中定位“Quadtree、Octree 与层次格网查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#543 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader、#273 Cubic Dispersal / 动态递归细分立方阵列 shader、#356 quadtree 3 / 极短的 quadtree 可视化 shader

**边界与注意**

- 该 shader 依赖多张地形/细节纹理和 cubemap 预览资源，本地资源完整性会影响最终画面一致性；当前历史拉取中 cubemap 部分 face 曾出现过预览路径 404，需要渲染时再核对实际可用资源。
- 算法理解成本高，重点不在“复制视觉”，而在理解 minmax mip 层如何驱动 traversal。
- 如果要迁移到普通 WebGL/Three.js 工程，建议把 cubemap 数据结构重做成明确的 2D texture array 或多张纹理，调试会更直观。

### #543 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader

- 原站：https://www.shadertoy.com/view/mltyDX
- 深读：[doc](../../../01-深读源文档/逐篇分析/mltyDX-2D_SDF_Quadtree_Prisms.md)
- 学习位置：03 相机射线与直接几何查询 / Quadtree、Octree 与层次格网查询
- 难度与角色：4 / 进阶，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_quadtree_sdf）
- 技术标签：距离场重复、格元实例化与局部坐标、二维 SDF 基元、布尔组合与轮廓、镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个 quadtree 方格棱柱 raymarch shader。它把二维 SDF 方块按 quadtree 规则细分，再挤出为不同高度的 3D prism，并用 cell-boundary 距离限制步进，是学习“网格结构 + SDF raymarch + 准遍历”的高价值样本。

**做法拆解**

### 当前代码阅读 这是 single image pass。核心不是常规 voxel traversal，而是在 raymarch 的距离函数里同时计算 quadtree cell 与 cell 边界距离，形成“准遍历”。 关键路径： - hm(p) 用旋转的 2D box SDF 生成高度图，同时把结果写入全局 gBx 供颜色使用。 - getGrid(p, sc) 从基础尺度 GSCALE 开始，根据 hm(ip) 决定是否继续细分，最多二级 quadtree，并返回局部坐标和 cell ID。 - map(q3) 用 getGrid() 得到当前 cell，把 sBoxS() 的 2D 方形距离通过 opExtrusion() 拉成棱柱。它还计算到下一条 cell 边界的距离 gCD，让 raymarch 不会在跨 cell 时过冲。 - rayMarch() 每步使用 t += min(d*.9, gCD)，结合 iq 的 edge desparkle trick，在方格边界处减少闪烁和漏步。 - render() 保存命中时的 cell 尺寸、局部坐标、ID 和 gBx，再做顶面/侧面材质、三平面贴图、cubemap 反射、边缘线、soft shadow 和 AO。 - mainImage() 相机沿 z 方向缓慢推进，CAM_Z = 1./3.，并用 fbm 轻微扭曲 ray 方向，让方格通道更有动态感。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image…

**独特亮点**

距离场如果跨 cell 容易出错，可以在 map() 里额外返回到 cell 边界的距离，raymarch 时取 min(distance, cellBoundary)。；用全局变量缓存命中 cell 的局部坐标、尺寸和 ID，可以把几何信息带到 shading 阶段做边缘线和材质分面。；顶面与侧面可以通过法线主轴判断，再套不同配色逻辑。；cubemap 反射可以给抽象几何增加空间感，不需要真实环境模型。

**学习动作**

- 在源码中定位“Quadtree、Octree 与层次格网查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#236 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap、#273 Cubic Dispersal / 动态递归细分立方阵列 shader、#356 quadtree 3 / 极短的 quadtree 可视化 shader

**边界与注意**

- getGrid() 只有有限层级细分，不是通用可扩展 quadtree 数据结构。
- 几何由 shader 中的高度函数实时生成，没有持久化网格或编辑接口。
- 全局状态较多，改 raymarch 或 shading 时要注意 gSc/gP/gID/gCD/gBx 的更新顺序。

### #273 Cubic Dispersal / 动态递归细分立方阵列 shader

- 原站：https://www.shadertoy.com/view/fldXWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/fldXWS-Cubic_Dispersal.md)
- 学习位置：03 相机射线与直接几何查询 / Quadtree、Octree 与层次格网查询
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_interactive_note）
- 技术标签：厚度、背光与次表面散射近似、材质载荷、对象装配与复杂 Map 查询、Diffuse、Specular、Rim 与经验补光、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

动态递归细分立方阵列 shader。它在片元中用 subdiv() 递归切分平面区域，再把每个 cell 挤出成不同高度和颜色的 box SDF，用 raymarch、AO、specular 与简化次表面散射渲染出彩色积木地表。

**做法拆解**

### 当前代码阅读 这是 single image pass。核心不是传统网格细分，而是在 shader 内递归切分 2D 区域，然后把切分结果挤出成 3D box SDF 进行 raymarch。 关键路径： - subdiv(vec2 p, float seed) 从一个大矩形范围开始，按时间变化的 hash/sin 分割线递归切分区域，返回当前点所在 cell 的 center、dim、id 和面积。 - ebox() 是 IQ 风格 box SDF，用于圆角立方块距离。 - map(vec3 p) 调用 subdiv(p.xz, seed) 找到当前横截面 cell，再把 cell 的尺寸、id、时间扰动转成一组 box 距离和材质 id。 - dibox() 根据 ray direction 估计当前 box cell 的可跳步距离，是减少细分阵列 marching 成本的关键。 - norm() 对 map() 做中心差分获取法线。 - mainImage() 建相机、处理 iMouse 交互旋转、执行最多 STEPS = 164 次 raymarch，然后用 palette、diffuse、specular、AO 和简化 SSS 进行上色。 这个 shader 的学习重点是“对每个查询点动态算它属于哪个递归 cell”，而不是保存 subdivision 结果。它非常适合作为 procedural city / voxel field / recursive layout 的形态参考。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---…

**独特亮点**

不需要保存 subdivision 树；对每个采样点重新遍历 split 规则，就能得到稳定 cell id 和尺寸。；用 cell 体积、id 或 hash 控制颜色和高度，可以快速生成程序城市、方块地形或抽象数据地貌。；对规则 box 阵列可加入 dibox() 这类 ray-to-cell-boundary 跳步估计，减少无效小步 raymarch。；鼠标交互只控制相机，不影响核心生成逻辑，便于把效果改成固定视角展示。

**学习动作**

- 在源码中定位“Quadtree、Octree 与层次格网查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#236 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap、#543 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader、#356 quadtree 3 / 极短的 quadtree 可视化 shader

**边界与注意**

- 代码注释中说明优化不多，STEPS = 164 对较弱设备可能偏重。
- 交互视角依赖 iMouse，本批只验证默认视角截图。
- 递归切分靠时间驱动，若用于静态设计资产，需要固定 iTime 或抽出 seed。

### #356 quadtree 3 / 极短的 quadtree 可视化 shader

- 原站：https://www.shadertoy.com/view/lljSDy
- 深读：[doc](../../../01-深读源文档/逐篇分析/lljSDy-quadtree_3.md)
- 学习位置：03 相机射线与直接几何查询 / Quadtree、Octree 与层次格网查询
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：线段、Bezier、曲线距离与描边
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短的 quadtree 可视化 shader。它把屏幕坐标和运动圆心一起递归映射到子象限，只在与圆相关的 cell 继续细分，从而显示一个圆形对象如何驱动四叉树局部细化。

**做法拆解**

### 当前代码阅读 源码很短，主函数直接在屏幕空间模拟“跟随一个圆形对象的 quadtree 细分”。P 是随时间运动的圆心，r 是圆半径。循环最多 7 层：先检查当前局部坐标 U 是否靠近 cell 边界，靠近就把颜色压暗画出边线；再用 length(P-.5)-r 判断圆是否与当前 cell 相关，如果离得太远就停止继续细分。 如果需要进入子格，step(.5,U) 选择四个子象限，随后把 U 和 P 都映射到该子格的局部坐标，半径同步放大。每深入一层颜色 o += .13，因此越接近目标区域越偏热/亮。最后用圆心和像素相对距离画出对象本身。 ### 教学拆解建议 - 标签建议：quadtree、空间细分、局部坐标递归、数据结构可视化、极短代码。 - 教学中应说明它是概念图，不是工程级 quadtree 数据结构。 - 可与 BVH、octree、mipmap/LOD、clipmap 放在“空间层级”章节。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。 学习说明： 一个极短的 quadtree 可视化 shader。它把屏幕坐标和运动圆心一起递归映射到子象限，只在与圆相关的 cell 继续细分，从而显示一个圆形对象如何驱动四叉树局部细化。 学习要点： - 这篇不是工程级 quadtree 存储，而是在 fragment shader 中用循环可视化局部坐标递归。 - 每层同时把像素坐标 U 和圆心 P 映射到子象限，半径 r 同步放大，保持对象与…

**独特亮点**

教学型空间数据结构可以直接在 fragment shader 里画“局部坐标递归”，不需要真实树节点数组。；同时变换像素坐标和对象坐标，是在 shader 中表达层级空间的关键。；用颜色深度表达递归层数，比只画边框更容易读出细分逻辑。

**学习动作**

- 在源码中定位“Quadtree、Octree 与层次格网查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#236 Voxel Terrain Minmax Traversal / 把高度场压进 cubemap、#273 Cubic Dispersal / 动态递归细分立方阵列 shader、#543 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader

**边界与注意**

- 这是 quadtree 概念可视化，不是可直接用于碰撞/渲染加速的数据结构实现。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
