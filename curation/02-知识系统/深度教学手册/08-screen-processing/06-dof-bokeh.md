# 8.6 景深、CoC、Bokeh 与镜头采样

[返回教学手册目录](../说明.md)

所属阶段：08 纹理采样与屏幕空间处理

理解焦平面、弥散圈、孔径采样和前后景遮挡。

## 学习定位

### 要掌握的概念

- 景深、CoC、Bokeh 与镜头采样
- 理解焦平面、弥散圈、孔径采样和前后景遮挡。

### 练习目标

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #845 Where the River Goes (+ PostFX) / 程序化河流漫游场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_heightfield_river_postfx） | Where the River Goes (+ PostFX) 是一个程序化河流漫游场景。Buffer A 负责高度场河谷、水面求交、泡沫、反射折射和 CoC 输出；Buffer B 做 golden-angle DOF；Image pa… | [doc](../../../01-深读源文档/逐篇分析/XdG3zd-Where_the_River_Goes_PostFX_.md) |
| #998 Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch... | 已深读，已有二次复查记录（reviewed_visual_and_code） | Polar Grid Raymarch Traversal 是一个极坐标网格 traversal 与 SDF raymarch 混合案例。它把径向线和圆弧构成的 polar cell 当作空间分区，用 gCD 约束 raymarch 步长… | [doc](../../../01-深读源文档/逐篇分析/XXscRs-Polar_Grid_Raymarch_Traversal.md) |
| #14 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +... | 已深读，已有二次复查记录（reviewed_visual_and_code_multipass_mesh_animation） | Stop Motion Fox 是一个“shader 内嵌低模网格 + buffer 顶点动画 + 三角地形 ray tracing + 后期景深”的完整风格化场景。它的重点不是 SDF，而是如何把小型 mesh 和地形追踪塞进 Shad… | [doc](../../../01-深读源文档/逐篇分析/3dXGWB-Stop_Motion_Fox.md) |
| #176 Ladybug / 高度手工建模的 IQ 微距 SDF 场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted_macro_sdf_ladybug_dof_quality） | 一个高度手工建模的 IQ 微距 SDF 场景。它用 ellipsoid、capsule/line、smooth boolean 和实例化草叶构建瓢虫、蘑菇、苔藓和草地，Buffer A 完成 raymarch、材质和光照，Image pa… | [doc](../../../01-深读源文档/逐篇分析/4tByz3-Ladybug.md) |
| #645 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马 | 已深读，已有二次复查记录（reviewed_visual_and_code_kleinian_path_traced_feedback） | 一个带路径追踪积累的 Kleinian 分形海马。Buffer A 对分形距离场做多次采样、景深和直接光阴影，Image pass 再把累积结果 tone map 成柔焦的粉紫分形照片效果。 | [doc](../../../01-深读源文档/逐篇分析/Ns2fzy-Kleinian_Seahorse.md) |
| #519 Fractal Explorer DOF / 交互式分形浏览器 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个交互式分形浏览器。它把相机控制和碰撞放在反馈 Buffer A，把 box-folding fractal raymarch、材质、阴影和深度写到 Buffer B，最后用深度 alpha 做 40 sample DOF 后处理，得到… | [doc](../../../01-深读源文档/逐篇分析/MdyGRW-Fractal_Explorer_DOF.md) |
| #571 Three Pass DOF Example / 多 pass 景深示例 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个多 pass 景深示例。它先 raymarch 渲染反射球并在 alpha 中保存离焦半径，再用三次方向不同的 separable blur 累积大光斑，最后叠加轻微色差、tone mapping 和 gamma。 | [doc](../../../01-深读源文档/逐篇分析/MsG3Dz-Three_Pass_DOF_Example.md) |
| #127 Blurry Spheres / 紧凑的单 pass 景深示例 | 已深读，已有二次复查记录（reviewed_visual_and_code_blurry_spheres_cone_dof） | 一个紧凑的单 pass 景深示例。它没有先渲染深度再做后处理，而是在 marching 过程中把像素射线扩展成 cone，根据焦距改变命中半径和 alpha，从而直接得到失焦球阵。 | [doc](../../../01-深读源文档/逐篇分析/4scBW8-Blurry_Spheres.md) |

### 横向比较顺序

- 屏幕空间过滤与后处理：8 个。先读 #42 Bokeh disc / 圆盘 bokeh 后处理 shader、#480 The Drive Home / 雨夜驾驶镜头 shader、#307 Bokeh blur / 解析式 bokeh blur 实验，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。
- 2D SDF、曲线与覆盖率：2 个。先读 #119 Bokeh Paralax / 程序化 2D bokeh 背景、#127 Blurry Spheres / 紧凑的单 pass 景深示例，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- SDF 表面查询与光线步进：1 个。先读 #998 Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 解析射线求交：1 个。先读 #14 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- 反馈纹理与状态生命周期：1 个。先读 #645 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #405 post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理 | 已深读，建议二次审计（reviewed_visual_and_code_multipass_octagon_bokeh_blur_deep） | 一个四 buffer 的八边形 bokeh blur 后处理。它把复杂 aperture 分解为两组可分离线性 blur：水平/垂直一组，对角/反对角一组；每组先阈值强化亮部，再做 16 sample 线性采样；最终 Image pass… | [doc](../../../01-深读源文档/逐篇分析/lst3Df-post_bokeh_blur_octagon_4pass.md) |

本章学习目标：理解焦平面、弥散圈、孔径采样和前后景遮挡。

## 本章技术分布

- Shader 数量：18
- 难度范围：2-5
- 角色结构：参考 5，核心 4，教程 4，案例 2，进阶 2，封顶 1
- 预览能力：完整可预览 17，视觉可预览 1
- 整理质量：初次深读 18，二次复查 17，二次审计候选 16

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 卷积、模糊、Bloom 与邻域核 | 3 |
| 波面、海洋、水滴与水面光学 | 2 |
| 平铺、极坐标、对称与重复图案 | 2 |
| 曝光、Tone Mapping、Gamma 与调色 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 材质载荷、对象装配与复杂 Map 查询 | 1 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 1 |
| 二维 SDF 基元、布尔组合与轮廓 | 1 |
| 固定反弹路径追踪与材质散射 | 1 |
| 规则网格 DDA、体素与单元内求交 | 1 |
| 轨道陷阱、迭代统计与分形材质 | 1 |
| 距离场重复、格元实例化与局部坐标 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 屏幕空间过滤与后处理（8）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 卷积、模糊、Bloom 与邻域核、波面、海洋、水滴与水面光学、平铺、极坐标、对称与重复图案。 本章目标仍然是：理解焦平面、弥散圈、孔径采样和前后景遮挡。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #42 Bokeh disc / 圆盘 bokeh 后处理 shader | 3 | 教程 | 黄金角旋转能用很少状态生成均匀圆盘采样。；高亮加权累积会让 bokeh 更像真实镜头中的亮斑扩散。；在循环外预计算旋转矩阵，可避免每步三角函数。；鼠标控制 radius 是调试景… |
| #480 The Drive Home / 雨夜驾驶镜头 shader | 3 | 案例 | 交通夜景可以用 bokeh 光斑表达，不必建模车辆和道路。；雨滴前景层能显著增强镜头感。；音乐输入适合控制镜头抖动、节奏和亮度，而不是必须可视化频谱。 |
| #307 Bokeh blur / 解析式 bokeh blur 实验 | 4 | 进阶 | 景深不一定只能从深度 buffer 做，可以对几何元素直接积分。；面、边、角拆开处理能减少多边形 bokeh 的边界问题。；鼠标控制焦平面适合验证散焦算法是否连续。；简单立方体场… |
| #662 Sea the Night / 夜色海面摄影感 shader | 4 | 核心 | 水面高度可以先用多方向波函数生成，再用高度场 raymarch 求交。；渲染 pass 把线性距离写进 alpha，后处理 pass 就能做景深。；黄金角采样适合 bokeh/D… |
| #405 post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理 | 3 | 教程 | 非圆形 bokeh 可以通过多方向可分离 blur 近似。；先提取/强化亮部，再 blur，更接近镜头散景观感。；两组方向 blur 取 min 可以得到 aperture 交集… |
| #571 Three Pass DOF Example / 多 pass 景深示例 | 4 | 进阶 | 把 defocus 半径存在 alpha，可让后续 blur pass 不必重新理解场景深度。；三个不同方向的一维 blur 可以近似圆形/多边形散焦核。；blur 时比较邻居 … |

### 2D SDF、曲线与覆盖率（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 二维 SDF 基元、布尔组合与轮廓。 本章目标仍然是：理解焦平面、弥散圈、孔径采样和前后景遮挡。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #119 Bokeh Paralax / 程序化 2D bokeh 背景 | 2 | 案例 | Bokeh 背景可用 cell 随机圆形 SDF 实现，不需要输入照片。；多层速度差比单层随机点更容易产生空间感。；Circle 输出可直接作为 alpha/亮度曲线，适合调节柔… |
| #127 Blurry Spheres / 紧凑的单 pass 景深示例 | 3 | 教程 | 对规则重复物体，只检查邻近 cell 可以把距离估计控制在小常数成本。；cone tracing 的核心是让步进半径跟像素角尺寸和离焦量同时增长。；smoothstep(r, -… |

## 案例详解

### #845 Where the River Goes (+ PostFX) / 程序化河流漫游场景

- 原站：https://www.shadertoy.com/view/XdG3zd
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdG3zd-Where_the_River_Goes_PostFX_.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_heightfield_river_postfx）
- 技术标签：卷积、模糊、Bloom 与邻域核、波面、海洋、水滴与水面光学
- Pass/Input：pass buffer 2，image 1；input buffer 2，texture 2，musicstream 1；预览 完整可预览

**为什么读它**

Where the River Goes (+ PostFX) 是一个程序化河流漫游场景。Buffer A 负责高度场河谷、水面求交、泡沫、反射折射和 CoC 输出；Buffer B 做 golden-angle DOF；Image pass 做 bloom、tonemap 和暗角。Buffer A 使用两张纹理作为地表/天空云纹理，Image pass metadata 中带有 musicstream，但源码未采样该音频通道。

**做法拆解**

### 当前代码阅读 代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：raymarching: height-field raymarching / terrain tracing；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；water-shading: flow normal / foam / extinction；lighting-materials: lighting / material shading；postprocess: DOF / bloom / tonemap；texture-sampling: texture / media sampling。 - GLSL 行数：1084 - GLSL 字节数：29965 - 主要函数名：AddSkyLight, AddSunLight, ApplyPostFX, ApplyVignetting, FBM, FBM_DXY, FBM_Simple, GIV, GetBaseFlow, GetCameraRayDir, GetCoC, GetEnvColour, GetFlowDistance, GetFlowRate, GetFresnel, GetGradient, GetRayColour, GetRiverBedOffset, GetRiverMeander, GetRiverMeanderDx, GetSceneColour, GetSceneDistance, GetSceneN…

**独特亮点**

GetRiverMeander 和 GetRiverBedOffset 可把普通地形高度场切成弯曲河谷。；GetFlowRate 从河床深度和梯度推导水流方向，比单纯平移水纹更稳定。；SampleFlowingNormal 用两组错相时间采样混合法线，能减少水流纹理跳变。；Buffer A 把 CoC 写进 alpha，后续 Buffer B 可以直接用 golden-angle blur 做景深。；Image pass 的 musicstream 没有参与核心视觉采样，水体学习应聚焦高度场、泡沫、吸收和 DOF 链路。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#662 Sea the Night / 夜色海面摄影感 shader、#991 Neptune Racing / 带声音的外星地形竞速飞行 shader、#14 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#519 Fractal Explorer DOF / 交互式分形浏览器

**边界与注意**

- Image pass 带有 musicstream metadata，但核心 GLSL 未采样该音频；预览重点应检查本地纹理映射、DOF 和 bloom 链路。
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 mainImage 线性阅读。

### #998 Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch...

- 原站：https://www.shadertoy.com/view/XXscRs
- 深读：[doc](../../../01-深读源文档/逐篇分析/XXscRs-Polar_Grid_Raymarch_Traversal.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：规则网格 DDA、体素与单元内求交、平铺、极坐标、对称与重复图案、Quadtree、Octree 与层次格网查询、距离场重复、格元实例化与局部坐标、GGX 微表面、PBR 与环境光照
- Pass/Input：pass buffer 1，common 1，image 1；input texture 2，buffer 1，cubemap 1；预览 完整可预览

**为什么读它**

Polar Grid Raymarch Traversal 是一个极坐标网格 traversal 与 SDF raymarch 混合案例。它把径向线和圆弧构成的 polar cell 当作空间分区，用 gCD 约束 raymarch 步长，避免跨过 cell 边界；局部几何则由高度函数、纹理和 opExtrusion() 挤出成不同高度的径向柱块。Buffer A 输出颜色和深度，Image pass 再用深度做 bokeh/DOF。 在学习地图里，它应该和 voxel DDA、Sparse grid marching、Quadtree Prisms、Snub Polygon Raymarch Traversal 放在一起。它的价值是说明：raymarch 和 grid traversal 可以协作，SDF 负责局部形体，cell boundary 负责安全前进。

**做法拆解**

### 当前代码阅读 代码结构是 Common + Buffer A + Image，但学习主线在 Buffer A。Common 只提供 BRDF()、GGX 分布/遮蔽项和 smax()；Buffer A 负责极坐标 cell 计算、混合步进、材质光照和深度输出；Image pass 只读取 Buffer A 的颜色与 alpha 深度做焦外模糊。 核心不是普通 map()。getGrid(inout p) 先按 length(p) 得到径向 ring id iR，再令 aNum = max(floor(iR*3.), 1.)，让外圈拥有更多角向分段。每个 ring 还有随时间变化的 gRot，所以 cell 本身在转动；随后用 atan 得到极角 a，把角度量化成 angular id ia。这一步得到的是“当前点属于哪个极坐标格子”，不是几何表面距离。 map(q3) 同时做两件事。第一件事是计算 cell traversal 的安全步长：外圆和内圆边界用 circleIntersect(q3.xz, rdXZ, vec2(0), r) 求交，两条径向边界用 rayLine(q3.xz, gRd.xz, vec2(0), n) 求交；四个候选距离取最小后写入全局 gCD = t + .0015。第二件事才是构造当前格子的实体：根据 ring/id 去采 hm(rCoord) 得到块高，用局部极坐标把环形 cell 转成近似矩形截面，smax() 裁出 wedge 边界，opExtrusion(d2, q3.y - h/2., h/2., 0.) 把 2D cell 挤出成有高度的柱块。HOLES 分支还会用…

**独特亮点**

非笛卡尔网格也可以做 traversal，关键是算清每类 cell 边界的 crossing distance。；t += min(sdfDistance, cellBoundaryDistance) 是混合 SDF 与空间分区的核心模式。；极坐标 cell 可用于径向城市、环形机械结构、放射状地形和仪表盘式 3D 网格。；主 pass 写深度，后处理 pass 做 bokeh，是 Shadertoy 中组织 DOF 的实用方式。；BRDF/纹理/DOF 都是表现层，学习时应先把 traversal 主线拆清。；用全局变量传递 gRd/gCD/gID/gP 不够工程化，但在 Shadertoy 单文件里能把“距离估计”和“cell 边界估计”连接起来，读源码时要特别追踪这些隐式状态。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#14 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#804 Unstable Universe / 多 pass 后处理链条示例、#176 Ladybug / 高度手工建模的 IQ 微距 SDF 场景、#519 Fractal Explorer DOF / 交互式分形浏览器

**边界与注意**

- 代码体量大，BRDF、纹理和 DOF 会干扰阅读；初学者应先只看 grid traversal 与 gCD。
- 它不是通用极坐标 DDA 库，而是面向当前 radial extrusion 场景的工程实现。
- DOF 后处理依赖 Buffer A 写出的深度，本地改 pass 时要保留 alpha/depth 语义。

### #14 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...

- 原站：https://www.shadertoy.com/view/3dXGWB
- 深读：[doc](../../../01-深读源文档/逐篇分析/3dXGWB-Stop_Motion_Fox.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_multipass_mesh_animation）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 2，common 1，image 1；input texture 3，buffer 2；预览 完整可预览

**为什么读它**

Stop Motion Fox 是一个“shader 内嵌低模网格 + buffer 顶点动画 + 三角地形 ray tracing + 后期景深”的完整风格化场景。它的重点不是 SDF，而是如何把小型 mesh 和地形追踪塞进 Shadertoy 多 pass 管线，并通过 8fps 动画量化、低多边形材质、雪地色调和 DOF 做出 stop-motion 质感。

**做法拆解**

### 当前代码阅读 代码结构为 Common + Buffer A + Buffer B + Image，复杂度 high。Common 内嵌狐狸网格的顶点和三角面索引；Buffer A 把动画后的顶点烘到一张 64x64 texture；Buffer B 做主要 ray tracing，追踪狐狸三角网格和三角地形；Image 从 Buffer B 取颜色/深度做景深、调色、暗角和胶片噪声。 主要技术归类为：encoded mesh in shader、procedural vertex animation、buffer-baked geometry texture、brute-force triangle intersection、triangulated heightfield traversal、stylized low-poly shading、depth of field postprocess、rights-sensitive asset reuse。 - GLSL 行数：679 - GLSL 字节数：25147 - 主要函数名：animate, getVertex, triIntersect, intersectMesh, intersectShadowMesh, height, intersectTerrain, setCamera, mainImage - bufferReads: 1 - textureSamples: 4 - loops: 7 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 0 - lightingMention…

**独特亮点**

小型模型可以编码进 Common，用 buffer pass 把动画后的顶点烘成 texture，再供主渲染 pass 查询。；对低面数 mesh，暴力三角形求交配合包围盒裁剪在 shader 中可行。；将时间量化到 8fps 是制造 stop-motion 手感的直接方法。；主渲染 pass 输出深度到 alpha，后处理 pass 可独立做景深和风格调色。；地形单三角穿越算法适合雪地/山谷这类单值高度场，比固定步进更稳定。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#998 Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch...、#176 Ladybug / 高度手工建模的 IQ 微距 SDF 场景、#645 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马、#845 Where the River Goes (+ PostFX) / 程序化河流漫游场景

**边界与注意**

- 源码包含 CC BY-NC-SA 声明，并使用外部狐狸模型和外部地形算法；知识库中应作为本地学习和来源明确的技术分析，不当作无约束训练/复用素材。
- 狐狸网格只有 576 个三角面，靠风格化低模成立，不适合直接扩展到高精模型。
- intersectMesh 是 brute force，面数增加后成本会快速上升。

### #176 Ladybug / 高度手工建模的 IQ 微距 SDF 场景

- 原站：https://www.shadertoy.com/view/4tByz3
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tByz3-Ladybug.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_macro_sdf_ladybug_dof_quality）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、包围代理、分层查询与混合加速
- Pass/Input：pass buffer 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个高度手工建模的 IQ 微距 SDF 场景。它用 ellipsoid、capsule/line、smooth boolean 和实例化草叶构建瓢虫、蘑菇、苔藓和草地，Buffer A 完成 raymarch、材质和光照，Image pass 再按深度做大光圈景深，得到自然摄影感的瓢虫蘑菇画面。

**做法拆解**

### 当前代码阅读 Buffer A 是主渲染，Image pass 做景深后处理。mapLadyBug 用多个 ellipsoid、smooth min/max、细线段 SDF 组合出瓢虫身体、头、斑点、腿和触角，并给不同部件分配材质 ID。mapMushroom、mapGrass、mapMoss、mapCrapInTheAir 等函数构建蘑菇、草、苔藓和空气中的散景点；terrain 给地面一点波动。 mapShadow 先处理地形、蘑菇、草和瓢虫，并用 bounding volume 加速；map 再加入空气中颗粒。raycast 256 步 sphere tracing 命中场景；materials 根据材质 ID 返回颜色、粗糙度、法线扰动、AO、SSS 和反射遮蔽；lighting 混合太阳、天空、背光、SSS、Fresnel 和 specular。Image pass 读取 Buffer A 的颜色和深度，用大范围采样根据 coc 做 depth of field。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。 学习说明： 一个高度手工建模的 IQ 微距 SDF 场景。它用 ellipsoid、capsule/line、smooth boolean 和实例化草叶构建瓢虫、蘑菇、苔藓和草地，Buffer A 完成 raymarch、材质和光照，Image pass …

**独特亮点**

有机角色可以用多个 ellipsoid 和线段 SDF 拼出，关键是材质 ID 和局部扰动。；微距感来自近景遮挡、强景深、散景点和低机位，而不仅是模型本身。；materials 将颜色、粗糙度、SSS、normal 和遮蔽一起返回，是复杂 SDF 场景的好结构。；后处理 DOF 用深度通道驱动，适合把昂贵主渲染和相机效果分开。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#14 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#998 Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch...、#845 Where the River Goes (+ PostFX) / 程序化河流漫游场景、#405 post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理

**边界与注意**

- 源码和 Image pass 均带 IQ 的严格限制，包括不能训练 AI 模型；本报告只做本地理解。
- 作者说明渲染很慢，不适合作为实时复杂场景模板直接套用。
- 单篇报告只能概括整体，瓢虫建模、草叶实例化、DOF 都值得拆成独立文档。

### #645 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马

- 原站：https://www.shadertoy.com/view/Ns2fzy
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ns2fzy-Kleinian_Seahorse.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_kleinian_path_traced_feedback）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、固定反弹路径追踪与材质散射、Mandelbox、Mandelbulb 与分形距离估计、轨道陷阱、迭代统计与分形材质
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个带路径追踪积累的 Kleinian 分形海马。Buffer A 对分形距离场做多次采样、景深和直接光阴影，Image pass 再把累积结果 tone map 成柔焦的粉紫分形照片效果。

**做法拆解**

### 当前代码阅读 核心渲染在 Buffer A，Image pass 只负责把累积颜色除以采样权重后做 ACES tone map 和 gamma。Buffer A 自反馈读取上一帧，所以画面质量依赖多帧积累。 JosKleinian 是主距离估计函数，先做平移，再用 wrap、TransA、球反演和 80 次左右的 Kleinian group 迭代得到距离与 orbit trap。shadeModel 用 orbit trap 的分量驱动 spectrum 调色，形成粉紫到橙色的分形表面色带。 draw 是路径追踪主循环。相机固定在近距离位置，先做一次焦点命中估计，再用镜头采样扩散射线，最多 3 次 bounce。每次命中后计算法线、材质色、漫反射方向，并用 sampleDirect 对太阳方向做 cone sample 和阴影 march。背景来自 env，最终和上一帧 Buffer A 做累积。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer Buffer A self-feedback | 0:4dXGR8 | ### 教学拆解建议 - 本地运行多帧预览，确认积累收敛速度和截图中的柔焦程度。 - 分离 JosKleinian 的可调参数，整理出“分形形体调参表”。 - 检查是否真的需要 …

**独特亮点**

Orbit trap 不只用于调色，也能让分形不同折叠区域产生稳定的材质分区。；自反馈 Buffer 可以把昂贵的路径追踪采样摊到多帧，适合静态相机或低速运动镜头。；先估计焦点命中点，再做镜头抖动，可以用较少代码得到明显景深。；直接光 cone sample 加阴影 march，是在分形场景里提高立体感的关键。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#14 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#519 Fractal Explorer DOF / 交互式分形浏览器、#845 Where the River Goes (+ PostFX) / 程序化河流漫游场景、#998 Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch...

**边界与注意**

- 依赖历史帧积累，首帧噪声和相机变化后的收敛都需要时间。
- 分形函数、采样函数和路径追踪结构混在一个 pass 内，改造时需要先拆清距离场、材质、采样三部分。
- 源码中引用了多个作者的算法组件，复用到公开项目时要回查页面和注释里的原始来源。

### #519 Fractal Explorer DOF / 交互式分形浏览器

- 原站：https://www.shadertoy.com/view/MdyGRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdyGRW-Fractal_Explorer_DOF.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：状态纹理布局、寻址与紧凑数据结构
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 3，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个交互式分形浏览器。它把相机控制和碰撞放在反馈 Buffer A，把 box-folding fractal raymarch、材质、阴影和深度写到 Buffer B，最后用深度 alpha 做 40 sample DOF 后处理，得到可飞行探索的有机分形场景。

**做法拆解**

### 当前代码阅读 四部分：Common 定义分形距离函数 Map；Buffer A 保存相机状态；Buffer B 渲染带深度的主画面；Image 根据深度做 DOF。 Map 对点做 8 次 box-fold/clamp 迭代，累计 scale 后返回一个管状/有机结构距离。Buffer A 用第 0 行几个 texel 存相机位置、旋转、鼠标基准、速度和上一帧时间；WASD/方向键移动，鼠标拖拽旋转，Shift/Space 加速，并用 Map(camPos) 防止穿进分形。Buffer B 读取相机状态，做 barrel distortion 后 sphere trace；Scene 最多 180 步，命中后用 GetNormal、Shadow、Colour/TexCube、DoLighting、fog 和 PostEffects 渲染，并把命中距离写进 alpha。Image pass 读取 alpha 作为 zed，用 golden-angle 旋转采样 40 次，根据深度差决定取邻域颜色还是 central color，形成景深。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。 学习说明： 一个交互式分形浏览器。它把相机控制和碰撞放在反馈 Buffer A，把 box-folding fractal raymarch、材质、阴影和深度写到 …

**独特亮点**

相机状态 texel 化后，Shadertoy 也能做连续 WASD 飞行和碰撞。；主渲染 pass 把线性/伪线性深度写 alpha，后续 DOF 就不需要重新 march。；DOF 采样用 golden-angle spiral，可在固定样本数下减少方向性条纹。；复杂分形 explorer 文档应拆成 Map、camera buffer、main render、post pass 四层。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#845 Where the River Goes (+ PostFX) / 程序化河流漫游场景、#998 Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch...、#14 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#645 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马

**边界与注意**

- Buffer A 依赖 keyboard 输入，本地静态截图只能覆盖默认相机状态。
- 分形距离估计不是严格几何，碰撞和法线都只是视觉近似。
- 40 次 DOF 采样加 180 步 raymarch 成本较高，低端环境容易掉帧。

### #571 Three Pass DOF Example / 多 pass 景深示例

- 原站：https://www.shadertoy.com/view/MsG3Dz
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsG3Dz-Three_Pass_DOF_Example.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：4 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：卷积、模糊、Bloom 与邻域核、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass buffer 4，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个多 pass 景深示例。它先 raymarch 渲染反射球并在 alpha 中保存离焦半径，再用三次方向不同的 separable blur 累积大光斑，最后叠加轻微色差、tone mapping 和 gamma。

**做法拆解**

### 当前代码阅读 这是四级渲染链：Buffer A 先渲染场景并把 defocus 半径写入 alpha，Buffer B/C/D 连续做三次方向不同的景深模糊，Image pass 做色差和后处理。 Buffer A 的场景是重复排列的球或盒子，默认使用 SPHERE。它用 SDF raymarch 命中物体和地板，并做多次反射：第一次主追踪最多 80 步，后续反射逐步减少到 20、10、5 步。每次命中都计算 Fresnel 和局部着色，再把反射颜色累积回来。焦距信息由 abs(distance(p,pos)-FOCUS_DISTANCE)*DEFOCUS_PER_UNIT 得到，并钳制到 BLUR_LIMIT 后写入 alpha。 Buffer B/C/D 是同一类 blur kernel，只是方向分别为 (0.02,0.02)、(0.02,-0.02)、(0,0.04)。每 pass 采样 21 个 tap，偏移量与当前像素 alpha 表示的散焦距离相关，权重使用 1-x^4。为了避免前景颜色被背景大半径 blur 拉走，采样时会比较邻近像素的 alpha，当前景更清晰时降低权重。 Image pass 从最终 blur buffer 读取三次略微缩放的 UV，形成简单 chromatic aberration。之后做 color/(1+color) 风格 tone mapping，并用 DISPLAY_GAMMA=1.8 做显示伽马校正。 ### 教学拆解建议 - 标签建议：depth of field、multi-pass blur、defocus alpha、chromatic aberrati…

**独特亮点**

把 defocus 半径存在 alpha，可让后续 blur pass 不必重新理解场景深度。；三个不同方向的一维 blur 可以近似圆形/多边形散焦核。；blur 时比较邻居 alpha，能减少前景边缘被背景散焦污染。；反射步数逐级降低，是实时多反射 raymarch 的常见折中。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#845 Where the River Goes (+ PostFX) / 程序化河流漫游场景、#804 Unstable Universe / 多 pass 后处理链条示例、#127 Blurry Spheres / 紧凑的单 pass 景深示例、#307 Bokeh blur / 解析式 bokeh blur 实验

**边界与注意**

- 景深是后处理近似，不是真实透镜积分。
- 多 pass blur 成本较高，分辨率越高越明显。
- alpha 同时承担 blur 半径，若后续需要透明度要另存通道。

### #127 Blurry Spheres / 紧凑的单 pass 景深示例

- 原站：https://www.shadertoy.com/view/4scBW8
- 深读：[doc](../../../01-深读源文档/逐篇分析/4scBW8-Blurry_Spheres.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_blurry_spheres_cone_dof）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个紧凑的单 pass 景深示例。它没有先渲染深度再做后处理，而是在 marching 过程中把像素射线扩展成 cone，根据焦距改变命中半径和 alpha，从而直接得到失焦球阵。

**做法拆解**

### 当前代码阅读 这是单 Image pass，没有外部输入。场景由 hexCenter() 和 getSphereCenter() 生成：片元空间 xy 被映射到六边形网格，每个格子中心有一个半径约 0.3 的球，z/高度随 sin(c.x - c.y*4.3 + iTime) 轻微起伏。 de(p, dir, r, out color) 同时承担距离估计和局部颜色估计。它只检查当前 hex cell 附近的 7 个候选球，选择最近距离，并把静态方向光、移动蓝色点光、高光和局部 alpha 累到颜色中。LIGHT_FREQ 控制蓝色发光球在网格中跳动。 mainImage() 用固定相机生成 ray，然后做最多 100 步 cone tracing。每一步根据当前距离 totdist 和焦平面 focal 计算 cone 半径 r = max(totdist*sinPix, abs((totdist-focal)*0.1))，再用 smoothstep(r, -r, dist) 把表面命中变成半透明覆盖。这样离焦处的表面会以更大的 cone 半径累积，形成景深模糊。鼠标按下时 iMouse.y 会把焦距从 1 到 5 之间调节。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 用不同焦距截图，标注近景/焦平面/远景模糊变化。 - 和 Unstable Universe 的后处理 DOF 对比：…

**独特亮点**

对规则重复物体，只检查邻近 cell 可以把距离估计控制在小常数成本。；cone tracing 的核心是让步进半径跟像素角尺寸和离焦量同时增长。；smoothstep(r, -r, dist) 可以把硬表面命中转为失焦覆盖。；鼠标调焦适合做景深教学 demo，能直观看到焦平面移动。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#571 Three Pass DOF Example / 多 pass 景深示例、#405 post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理、#307 Bokeh blur / 解析式 bokeh blur 实验、#998 Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch...

**边界与注意**

- 这是近似景深，不处理复杂遮挡关系和真实散景形状。
- 颜色在 de() 内随候选球一起混合，清晰度和 shading 耦合较强。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### #405 post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理

- 原站：https://www.shadertoy.com/view/lst3Df
- 深读：[doc](../../../01-深读源文档/逐篇分析/lst3Df-post_bokeh_blur_octagon_4pass.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_multipass_octagon_bokeh_blur_deep）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 4，image 1；input buffer 6，texture 6；预览 完整可预览

**为什么读它**

一个四 buffer 的八边形 bokeh blur 后处理。它把复杂 aperture 分解为两组可分离线性 blur：水平/垂直一组，对角/反对角一组；每组先阈值强化亮部，再做 16 sample 线性采样；最终 Image pass 对两组二维 blur 结果取 min，得到接近八边形的光斑轮廓。 在学习地图里，它是“多 pass 后处理如何构造非圆形滤波核”的案例。它比单 pass 采样更工程化，也更能说明 buffer pass 在后处理中的作用。

**做法拆解**

### 当前代码阅读 Buffer A 和 Buffer C 是第一阶段。A 的 blurdir = vec2(1,0)，C 的 blurdir = vec2(1,1)。二者都从原始纹理或左侧测试图案取样。采样线段由 p0 到 p1 定义： NUM_SAMPLES 为 16。起点还加了 hash12n 随机偏移，减少固定采样造成的 banding： 右侧图像采样时先做阈值和平方： 这会突出亮部，让 bokeh 更像镜头散景的高亮扩散，而不是普通均匀 blur。MULT 再放大亮度。源码用 c*c 和 sqrt(c) 近似 sRGB/linear 转换。 Buffer B 和 Buffer D 是第二阶段。B 从 Buffer A 读取并沿 vec2(0,1) 做垂直 blur；D 从 Buffer C 读取并沿 vec2(1,-1) 做反对角 blur。这样得到两组二维核：水平+垂直形成轴向菱/方形结构，对角+反对角形成另一组斜向结构。 Image pass 同时读取四个 buffer，但最终使用： s1 是 A->B 的结果，s3 是 C->D 的结果。取 min 会得到两组方向模糊的交集，形成八边形 aperture；注释里也写了如果取 max 会得到 star-like 形状。这个 min/max 组合是理解八边形 bokeh 的关键。 鼠标左键可以改变 blur size；没有鼠标时，sinblur 让模糊半径随 x 和时间变化，方便观察不同半径下的伪影。 ### 教学拆解 建议按六步读： 1. 先读 Buffer A。理解一维线性 blur 的 p0/p1/stepvec。 2. 再读 Buffer B。…

**独特亮点**

非圆形 bokeh 可以通过多方向可分离 blur 近似。；先提取/强化亮部，再 blur，更接近镜头散景观感。；两组方向 blur 取 min 可以得到 aperture 交集，取 max 会得到星形扩张。；随机化采样起点能减少低采样数 blur 的 banding。；多 pass 后处理应明确每个 buffer 的方向和输入输出，方便调试。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#307 Bokeh blur / 解析式 bokeh blur 实验、#127 Blurry Spheres / 紧凑的单 pass 景深示例、#845 Where the River Goes (+ PostFX) / 程序化河流漫游场景、#998 Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch...

**边界与注意**

- 需要四个 buffer pass，工程成本和显存带宽都高于普通 blur。
- sRGB/linear 转换只是平方和开方近似，不是严格色彩管理。
- 阈值和平方是经验调色，换源图后需要重调。

### #662 Sea the Night / 夜色海面摄影感 shader

- 原站：https://www.shadertoy.com/view/ssG3Wt
- 深读：[doc](../../../01-深读源文档/逐篇分析/ssG3Wt-Sea_the_Night.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_night_sea_dof）
- 技术标签：波面、海洋、水滴与水面光学
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个夜色海面摄影感 shader。它先用多方向波函数 raymarch 出近景海浪，并把距离写入 alpha；再用单独 Image pass 做黄金角景深采样、tone mapping 和 gamma，得到月光下低机位海浪的虚化效果。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image 的两阶段渲染。Common 中 wavedx() 和 getwaves() 用多方向指数正弦波叠加水面高度，带有 DRAG_MULT 的坐标拖拽，让波形有尖峰和互相牵引的感觉。 Buffer A 执行海面 raymarch。map() 把水面写成 p.y - finalWaveHeight 的高度场距离，rayMarch() 最多 200 步沿视线推进，命中后 calcNormal() 做四点法线。render() 负责背景光斑、少量噪声、月光和填充光；输出的 alpha 写入 ray distance，供后处理当深度使用。 Image pass 读取 Buffer A，depthOfField() 使用黄金角圆盘采样，根据 alpha 深度估算 circle of confusion，对远近处做景深虚化。最后进行简化 tone mapping 和 gamma。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Common | common | common.glsl | - | - | | Buffer A | buffer | buffer_a.glsl | - | 0:4dXGR8 | ### 教学拆解建议 - 拆出 getwaves() 作为“程序海浪函数”独立案例。 - 做一张 Buffer A 深度…

**独特亮点**

水面高度可以先用多方向波函数生成，再用高度场 raymarch 求交。；渲染 pass 把线性距离写进 alpha，后处理 pass 就能做景深。；黄金角采样适合 bokeh/DOF，采样分布均匀且状态少。；深色场景里背景光斑和少量噪声能显著增加夜景层次。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#845 Where the River Goes (+ PostFX) / 程序化河流漫游场景、#804 Unstable Universe / 多 pass 后处理链条示例、#991 Neptune Racing / 带声音的外星地形竞速飞行 shader、#14 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...

**边界与注意**

- 水面是视觉高度场，不处理真实反射环境和折射。
- DOF 依赖固定采样上限，成本随 MAX_BLUR_SIZE 增大。
- 静态缩略图能表现景深，但很难展示水波细节的时间演化。

### #804 Unstable Universe / 多 pass 后处理链条示例

- 原站：https://www.shadertoy.com/view/wtlfz8
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtlfz8-Unstable_Universe.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_unstable_universe_multipass_dof）
- 技术标签：卷积、模糊、Bloom 与邻域核、平铺、极坐标、对称与重复图案
- Pass/Input：pass buffer 3，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个多 pass 后处理链条示例。它把 SDF 场景渲染、深度写出、景深采样、径向模糊和色差分成独立 pass，适合学习“把空间场景结果变成电影感画面”的基本管线。

**做法拆解**

### 当前代码阅读 这是四 pass 管线：Buffer A 生成主场景和深度，Buffer B 做 depth of field，Buffer D 做径向模糊/色差，Image 负责显示 Buffer D。 Buffer A 是 SDF/raymarch 主场景。GetDist() 组合地面、旋转 octahedron、box、sphere、capsule/噪声位移等距离体，并用全局累积量 g2/g3/g4/g8 记录近场辉光。RayMarch() 最多 64 步，traceRef() 额外做反射方向上的短步进，并把 marchCount 用作反射/高光强度参考。命中后计算 tetrahedral normal、随机半球 AO、shadow 和从发光球位置来的光照，最后把颜色和距离 t 一起写到 fragColor，alpha/w 通道被后续当作 depth。 Buffer B 读取 Buffer A，按 GPU Gems 23 的 Circle of Confusion 公式 getCoC() 计算景深模糊半径，使用 32 个 golden-angle taps 采样周围像素，并按被采样像素的 CoC 加权。焦平面随 sin(iTime)+4.4 缓慢变化。 Buffer D 读取 Buffer B，做 20 步径向 blur，并对 RGB 使用轻微偏移制造 chromatic aberration。末尾有增亮、smoothstep、pow 和 vignette。Image pass 只输出 Buffer D。 Pass 结构如下： | Pass | Type | File | Inputs | Output…

**独特亮点**

主渲染 pass 可以把深度塞进 alpha/w 通道，供后续景深 pass 使用。；golden-angle taps 是景深/散焦采样的实用分布，样本少时也不容易形成明显方向纹。；径向 blur 和 chromatic aberration 放在景深后面，会强化中心发光主体和边缘速度感。；兼容性不稳定的 shader 应记录 pass 依赖和深度通道假设，方便以后排查黑屏。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#998 Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch...、#845 Where the River Goes (+ PostFX) / 程序化河流漫游场景、#571 Three Pass DOF Example / 多 pass 景深示例、#662 Sea the Night / 夜色海面摄影感 shader

**边界与注意**

- Buffer A 中全局累积变量和反射步进较手调，跨 GPU/浏览器可能更容易触发未初始化或精度问题。
- 景深使用单层深度近似，遮挡边缘会有常见 halo/bleeding。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### #42 Bokeh disc / 圆盘 bokeh 后处理 shader

- 原站：https://www.shadertoy.com/view/4d2Xzw
- 深读：[doc](../../../01-深读源文档/逐篇分析/4d2Xzw-Bokeh_disc.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个圆盘 bokeh 后处理 shader。它用黄金角螺旋在圆盘内分布 150 个采样点，并按高亮颜色加权累积，使输入纹理产生类似镜头散景的柔化和亮斑扩散。

**做法拆解**

### 当前代码阅读 核心函数 Bokeh 使用黄金角采样。GOLDEN_ANGLE 构成旋转矩阵，每次循环让采样方向旋转固定角度，同时 r += 1./r 让样本逐渐向外扩展，形成均匀圆盘采样。它不在循环中调用三角函数，性能比每步重新算 sin/cos 更好。 每个样本取输入纹理后先增强对比，再用 pow(col, vec3(4)) 得到偏向高亮的权重；累积时使用 acc += col * bokeh、div += bokeh，让亮点在散景里更突出。mainImage 用时间或鼠标控制 radius。 ### 教学拆解建议 - 教学书中和 depth-of-field、gather blur、scatter bokeh 分层比较。 - 可补“黄金角采样点如何铺满圆盘”的示意。 - 前端标签建议补 golden-angle-bokeh、postprocess-blur、noncommercial-license。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体。难度 3，定位：教程样本。 学习说明： 一个圆盘 bokeh 后处理 shader。它用黄金角螺旋在圆盘内分布 150 个采样点，并按高亮颜色加权累积，使输入纹理产生类似镜头散景的柔化和亮斑扩散。 学习要点： - 黄金角旋转用固定矩阵不断旋转采样方向，配合半径增长形成均匀圆盘采样，不需要预存 kernel。 - r += 1.0/r 让采样点从中心向外扩展，150 次循环直观展示 gather blur 的采样密度与成本。…

**独特亮点**

黄金角旋转能用很少状态生成均匀圆盘采样。；高亮加权累积会让 bokeh 更像真实镜头中的亮斑扩散。；在循环外预计算旋转矩阵，可避免每步三角函数。；鼠标控制 radius 是调试景深/模糊强度的简单方式。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#405 post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理、#127 Blurry Spheres / 紧凑的单 pass 景深示例、#596 Camera Obsession #1 / 相机景深与衍射星芒粒子 shader、#571 Three Pass DOF Example / 多 pass 景深示例

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0，公开复用需遵守许可。
- 它只处理颜色散景，没有真实深度图或焦平面逻辑。
- 150 次采样成本较高，实际产品可能需要降采样或分离模糊。

### #596 Camera Obsession 1 / 相机景深与衍射星芒粒子 shader

- 原站：https://www.shadertoy.com/view/MssXDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/MssXDn-Camera_Obsession_1.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：曝光、Tone Mapping、Gamma 与调色、性能预算、压缩表达与 Demoscene、实体玻璃、内部追踪、Beer 吸收与色散
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

相机景深与衍射星芒粒子 shader。它用薄透镜近似计算粒子在胶片平面的 circle of confusion，再把点光源绘制成彩色散景圆和六向星芒，适合作为 bokeh、焦距、film size、点光源镜头伪影的短代码教学样本。

**做法拆解**

### 当前代码阅读 这是 single image pass，没有外部输入。代码很短，但主题明确：不做真实 3D 渲染，而是直接模拟相机成像几何。 关键路径： - palette() 用三相正弦生成沿粒子序号变化的彩虹色。 - starline() 根据相对 film 坐标、circle of confusion 半径和 film size 生成一条长衍射线。 - star() 把 starline() 旋转成三组方向，叠出六角星芒。 - mainImage() 对 NumberOfParticles = 64 个点做循环，粒子位置由三角函数曲线给出，然后通过薄透镜公式计算 filmdistance。 - 每个粒子根据 focaldistance、focallength、lensradius 计算 confradius，也就是散景圆半径；片元落在圆内时叠加漫散景，另外叠加星芒贡献。 它适合归为 camera effect / bokeh 教学样本：大部分效果来自“点光源投到胶片平面后的 blur kernel”，不是后处理模糊。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 抽出 confradius 公式，写成相机/景深知识条目。 - 增加一个可交互版，调整焦距、光圈半径和 film size。 - 与已有 bloom / DOF shader 对比，区分“几何散景绘制”和“图像后处理模糊”。…

**独特亮点**

直接在屏幕空间绘制点光源散景时，用 confradius 控制圆斑大小，比整屏 blur 更便宜。；把星芒写成可旋转的 1D line kernel，再叠加多个方向形成镜头衍射感。；用物理量命名变量，例如 focallength、filmsize、focaldistance，能让短 shader 更容易解释。；彩虹色粒子可以用相位错开的 sin palette，不需要纹理。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#571 Three Pass DOF Example / 多 pass 景深示例、#405 post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理、#307 Bokeh blur / 解析式 bokeh blur 实验、#127 Blurry Spheres / 紧凑的单 pass 景深示例

**边界与注意**

- 粒子数固定为 64，属于视觉演示而不是通用粒子系统。
- 相机模型是简化版，没有真实光圈形状、遮挡、HDR bloom 或真实衍射。
- 背景光线来自星芒函数累积，不适合直接作为真实摄影模拟结论。

### #991 Neptune Racing / 带声音的外星地形竞速飞行 shader

- 原站：https://www.shadertoy.com/view/XtX3Rr
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtX3Rr-Neptune_Racing.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计、屏幕导数、像素覆盖率与抗锯齿、球、平面、盒与解析最近命中、差分凹凸、Triplanar 与无 UV 纹理投影、Sound Pass、振荡器与程序编曲
- Pass/Input：pass image 1，sound 1；input texture 5；预览 完整可预览

**为什么读它**

一个带声音的外星地形竞速飞行 shader。它用纹理高度场和 turbulence 生成地表，通过 sphere tracing 的 8 层 alpha/distance stack 做抗锯齿和景深，再叠加行星、星空、云层、飞行相机和程序引擎音。

**做法拆解**

### 当前代码阅读 Image pass 的核心是带 stack 的 sphere tracing。Terrain 从多张纹理取高度，Map 把地形高度和 turbulence 组合成距离。Scene 沿 ray 前进时不只记录第一个命中，而是用 ScoopRadius(t) 计算采样半径，把足够贡献的 8 个地形片段 alpha 和距离压入 aStack/dStack。后面再遍历两个 stack，按距离恢复位置、估算法线、采样 Albedo，并用 DoLighting 合成雾化后的地表。 天空由 GetSky、星点纹理、SphereIntersect 月球和 GetClouds 组成。CameraPath 生成高速飞行曲线，相机高度贴着地形上方，roll 由前后路径夹角控制。Sound pass 复用 CameraPath，用路径速度和纹理噪声合成 rocket/引擎式音频，因此这不是单纯静帧 shader，而是带声音的飞行短片。 ### 教学拆解建议 - 标签建议：地形飞行、scoop stack、景深抗锯齿、程序相机、程序引擎音、外星天空。 - 教学中应单独画出 stack 合成流程：march 采样、记录距离/alpha、重建位置、逐层着色。 - 音频章节可引用它作为“视觉相机路径驱动声音”的案例。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、星空、星云、行星与宇宙尺度。难度 4，定位：核心样本。 学习说明： 一个带声音的外星地形竞速飞行 shader。…

**独特亮点**

远景地形可以用“sphere scoop stack”近似多层命中，兼顾抗锯齿、DOF 和透明过渡。；相机路径、画面和声音共享同一速度变量，会让视听同步更自然。；地形飞行要把 camera height 绑定到 Terrain(cameraPos.xz)，否则容易穿地或失去速度感。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#845 Where the River Goes (+ PostFX) / 程序化河流漫游场景、#519 Fractal Explorer DOF / 交互式分形浏览器、#662 Sea the Night / 夜色海面摄影感 shader、#66 Haunted Forest / 2D 树剪影加程序大气的月夜森林 shader

**边界与注意**

- 依赖多张纹理；Sound pass 可由 Web 查看器生成，但这份深读没有做完整听感验证。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #66 Haunted Forest / 2D 树剪影加程序大气的月夜森林 shader

- 原站：https://www.shadertoy.com/view/4dl3z7
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dl3z7-Haunted_Forest.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_forest_moon_fog_deep）
- 技术标签：fBM、Ridged 与多频分形信号、Shaping、阈值、Mask 与图层混合、密度采样、吸收与前到后体积合成、云、烟、雾的多尺度密度场
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 树剪影加程序大气的月夜森林 shader。它用手工组合的枝干函数绘制多层树木，用高次幂方向光画月亮和月晕，用噪声生成星星，用 60 层 fbm 透明累积生成云，再把远树、中树、前景树和移动雾按景深顺序合成。结果虽然没有真实 3D 树模型，却有清晰的森林空间、月光遮挡和阴冷雾气。 在学习地图里，它是“环境氛围优先于真实几何”的案例。学习者可以从中理解：很多场景的可信度来自层次、遮罩和颜色关系，而不是每个元素都要三维化。

**做法拆解**

### 当前代码阅读 树木由一组 2D 距离式函数画出。branch、trunk、fir 都接收角度、局部 uv、长度、粗细和锐度。函数先把 uv 投影到枝干的方向坐标上： ans2 表示沿枝干长度的位置，ans 表示离枝干中心线的横向距离。只有 ans2 在 0..len 内才可能命中。枝干半径 t 随长度衰减，并混入纹理采样扰动，让树皮边缘不是完全平滑直线。返回值接近 0 表示树干内部，接近 1 表示背景。 tree1 和 tree2 是手工搭出来的树形模板。它们把一根主干和多根分叉的 branch 相乘： 因为每个分支函数都返回遮罩，乘法会得到整棵树的剪影。tree1 分叉更多，适合前中景枯树；tree2 更简单，适合远景枝条。fir 则用于远处针叶树轮廓。 主函数先生成三层树遮罩： | 层 | 变量 | 视觉作用 | |---|---|---| | 前景 | val1 | 粗黑树干，直接压暗画面 | | 中景 | val2 | 主要枯树枝，带月光边缘 | | 远景 | val3 | 杉树和更远的树影 | 每棵树的角度都带一个很小的 sin(time*5.0) 摆动，因此森林有轻微风动，但不会破坏剪影构图。 天空部分先建立相机方向 rd 和月亮方向 light。sundot=dot(rd,light) 用高次幂画月亮核心和月晕： 星空用高幂噪声制造稀疏亮点，再乘一层 fbm 闪烁。云层是这份代码里最像体积渲染的部分：循环 60 层高度平面，沿视线找云层位置 cpos，用 3D fbm 估计密度，并按 alpha 前向累积： 云累积完成后再和天空混合，并根据月亮方向减亮或增亮，形成月前厚云和月边辉光。最后的移动…

**独特亮点**

2D 枝干可以用“沿枝方向距离 + 横向距离”构造。；树木剪影用乘法遮罩组合很方便。；远中近三层剪影比单层树更容易产生森林纵深。；月亮和星点可以用方向点乘的高次幂快速生成。；体积云可以先用多层平面 alpha 累积近似，不必完整 raymarch。；大气场景的最终质量高度依赖合成顺序。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#991 Neptune Racing / 带声音的外星地形竞速飞行 shader、#662 Sea the Night / 夜色海面摄影感 shader、#845 Where the River Goes (+ PostFX) / 程序化河流漫游场景、#14 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...

**边界与注意**

- 树是 2D 硬编码剪影，不能随相机自由绕行。
- 云层是固定高度平面累积，不是真实体积散射。
- 树形模板需要手工调参数，扩展到大量不同树种不方便。

### #307 Bokeh blur / 解析式 bokeh blur 实验

- 原站：https://www.shadertoy.com/view/ldf3RN
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldf3RN-Bokeh_blur.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：4 / 进阶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析式 bokeh blur 实验。它把立方体的面、边和角投影到屏幕上，按焦平面距离分别生成散焦贡献，让前景保持清晰、背景方块柔和虚化，展示了不依赖传统后处理管线的几何景深算法。

**做法拆解**

### 当前代码阅读 作者描述点明方法：每个 cube face 分别模糊，边和角单独处理。代码中的 bokehsquare、bokehtria、cap、handleCorner、project 说明它把立方体投影成屏幕空间面片、边和角，再对这些几何元素做解析 bokeh，而不是先渲染深度图再后处理。 这种方法适合教学“几何感知的景深”：对多边形整体模糊会产生很多 corner case，所以把 face/edge/corner 拆开更可控。 ### 教学拆解建议 - 标签建议：解析 bokeh、几何景深、projected polygon、面/边/角积分、鼠标焦平面、非后处理 DOF。 - 教学中应说明这是算法实验，不是通用游戏 DOF 管线。 - 可与 screen-space DOF、circle of confusion、Rolling hills 草场模糊半径互相对照。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：相机射线与解析几何求交。难度 4，定位：进阶样本。 学习说明： 一个解析式 bokeh blur 实验。它把立方体的面、边和角投影到屏幕上，按焦平面距离分别生成散焦贡献，让前景保持清晰、背景方块柔和虚化，展示了不依赖传统后处理管线的几何景深算法。 学习要点： - 这篇不是 depth buffer 后处理，而是直接计算散焦圆盘与投影多边形的覆盖贡献。 - project 先把立方体角点投到屏幕，主函数再按可见面调用 bokehsquare 处理每个 cube face。 - cap/cap1/…

**独特亮点**

景深不一定只能从深度 buffer 做，可以对几何元素直接积分。；面、边、角拆开处理能减少多边形 bokeh 的边界问题。；鼠标控制焦平面适合验证散焦算法是否连续。；简单立方体场景是测试景深和 bokeh 的好基准。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#405 post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理、#571 Three Pass DOF Example / 多 pass 景深示例、#519 Fractal Explorer DOF / 交互式分形浏览器、#127 Blurry Spheres / 紧凑的单 pass 景深示例

**边界与注意**

- 当前案例几何简单，推广到复杂网格会增加大量元素处理。
- 背景是纯色，不能完全验证真实场景里的遮挡和透明混合问题。
- 文档截图只记录一个焦距状态，交互焦平面变化还需要动图验证。

### #480 The Drive Home / 雨夜驾驶镜头 shader

- 原站：https://www.shadertoy.com/view/MdfBRX
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdfBRX-The_Drive_Home.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：3 / 案例，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_rain_bokeh_no_audio_dependency_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个雨夜驾驶镜头 shader。它用点线距离函数构造道路灯、车灯和尾灯的散景层，再叠加程序化雨滴玻璃，让整个画面像隔着挡风玻璃看夜间交通。它的重点是情绪化摄影效果：bokeh、雨滴、暗部和音乐同步，而不是完整三维街景。

**做法拆解**

### 当前代码阅读 单 Image pass，输入 musicstream。代码注释说作者想用 point-line distance function 做 3D 感。核心函数： - StreetLights、HeadLights、TailLights 生成不同道路灯光。 - BokehMask 控制散景形状。 - GetDrops 生成雨滴场。 - DistLine / ClosestPoint 用线段距离组织道路/灯光。 雨滴不是 buffer 模拟，而是屏幕空间函数直接生成；背景交通是程序化光斑而不是实际城市模型。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、音频、鼠标、键盘与交互控制。难度 3，定位：案例样本。 学习说明： 一个雨夜驾驶镜头 shader。它用点线距离函数构造道路灯、车灯和尾灯的散景层，再叠加程序化雨滴玻璃，让整个画面像隔着挡风玻璃看夜间交通。它的重点是情绪化摄影效果：bokeh、雨滴、暗部和音乐同步，而不是完整三维街景。 学习要点： - 这类镜头的核心不是城市建模，而是摄影语言：前景玻璃雨滴、焦外车灯、暗部天空和颜色叙事先把“雨夜驾驶”读出来。 - 道路灯、车灯和尾灯可以用 ray-to-point / point-line distance 组织成空间光斑，不需要建车辆、路灯杆或街道网格。 - BokehMask 决定焦外光斑的形状和亮度衰减，是画面情绪的主要来源；灯光位置只提供叙事线索。 - 屏幕空间雨滴不做真实水膜模拟，而是用网格、随…

**独特亮点**

交通夜景可以用 bokeh 光斑表达，不必建模车辆和道路。；雨滴前景层能显著增强镜头感。；音乐输入适合控制镜头抖动、节奏和亮度，而不是必须可视化频谱。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#571 Three Pass DOF Example / 多 pass 景深示例、#127 Blurry Spheres / 紧凑的单 pass 景深示例、#405 post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理、#307 Bokeh blur / 解析式 bokeh blur 实验

**边界与注意**

- 完整体验依赖 musicstream。
- 背景是程序化抽象光场，不适合当真实城市渲染参考。

### #119 Bokeh Paralax / 程序化 2D bokeh 背景

- 原站：https://www.shadertoy.com/view/4s2yW1
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s2yW1-Bokeh_Paralax.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 景深、CoC、Bokeh 与镜头采样
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化 2D bokeh 背景。它在随机网格中画柔边圆斑，多次旋转和时间平移叠加不同颜色层，形成带视差的抽象柔焦光点。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。Circle 是圆形 SDF，Rand 为 cell 生成稳定随机，BokehLayer 在网格 cell 内决定圆斑位置、半径、亮度和颜色。mainImage 先给背景调渐变，再对同一个坐标连续 Rotate 并调用多次 BokehLayer。 每一层都有不同时间偏移、移动速度和颜色权重，因此无需真实 3D，也能得到类似景深散景的分层运动。 ### 教学拆解建议 - 标签建议：程序 bokeh、cell random、圆形 SDF、指数 glow、2D 视差层、UI 背景。 - 可与真实 bokeh blur/DOF shader 对比，区分生成光斑和模糊已有图像。 - 前端搜索同义词里应补 Parallax，避免原文件拼写影响检索。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、Hash、随机、噪声与 fBM。难度 2，定位：案例样本。 学习说明： 一个程序化 2D bokeh 背景。它在随机网格中画柔边圆斑，多次旋转和时间平移叠加不同颜色层，形成带视差的抽象柔焦光点。 学习要点： - 这条是程序生成 bokeh 背景，不是对已有图像做真实景深卷积。 - BokehLayer 用固定尺寸 cell、奇偶行半格错位和 Rand(cell) 生成稳定但不死板的圆斑分布。 - 圆斑核心来自 Circle 距离场，柔边来自 smoothstep，外圈亮晕来自指数衰减。 - 多层视差来自同一坐标系的多次旋转、平移和不同速度，而不是场景深度…

**独特亮点**

Bokeh 背景可用 cell 随机圆形 SDF 实现，不需要输入照片。；多层速度差比单层随机点更容易产生空间感。；Circle 输出可直接作为 alpha/亮度曲线，适合调节柔边。；可作为 UI 背景或过渡动画素材，但需要控制亮度避免抢主体。

**学习动作**

- 在源码中定位“景深、CoC、Bokeh 与镜头采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#405 post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理、#845 Where the River Goes (+ PostFX) / 程序化河流漫游场景、#991 Neptune Racing / 带声音的外星地形竞速飞行 shader、#127 Blurry Spheres / 紧凑的单 pass 景深示例

**边界与注意**

- 是程序散景，不是从真实景深图卷积出来的 bokeh。
- 圆点分布有网格基础，极端参数下会露出重复感。
- 文件名保留原拼写 Paralax，检索时要注意和 Parallax 的拼写差异。
