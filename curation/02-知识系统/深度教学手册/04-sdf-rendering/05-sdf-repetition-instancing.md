# 4.5 距离场重复、格元实例化与局部坐标

[返回教学手册目录](../说明.md)

所属阶段：04 距离场建模与 Raymarching

用 mod、cell id、有限重复和局部变换生成大规模结构。

## 学习定位

### 要掌握的概念

- 距离场重复、格元实例化与局部坐标
- 用 mod、cell id、有限重复和局部变换生成大规模结构。

### 练习目标

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 折叠与分形分层读法

这章的核心不是“奇怪形状”，而是空间变换如何重复使用同一小段几何或距离估计：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 规则重复 | #750 Menger Sponge | cell repeat、abs fold、scale fold、距离估计和可读的分形骨架。 |
| 真实分形距离估计 | #846 Mandelbulb - derivative、#565 Julia - Quaternion 3 | 迭代轨迹、导数/逃逸半径、法线估计、路径追踪累积和时间重投影。 |
| 拓扑/递归空间 | #564 Alexander horned sphere zoom、#567 Escher gallery | 递归缩放、Droste 变换、图像/几何嵌套和固定镜头错觉。 |
| Portal/非欧空间 | #438 Portal 1 | 坐标被门或窗口重映射后，场景连续性由变换规则维护。 |
| 硬表面折叠 | #915 HardSurface Sphere、#698 Polyhedral Gears | 分形/折叠不只做自然有机，也可以生成面板、齿轮和机械拓扑。 |

### 92 个条目的人工子路线

这一章样本很多，不能只按热度顺序读。建议把 92 个条目拆成下面 8 条线，每条线先读最小案例，再读标准案例，最后看视觉风格或工程包装的变体：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| 基础坐标重复与发光隧道 | #28 fractal pyramid、#53 Octagrams | #873 Flying into digital tunnel、#718 HexaGold 2 | 核心是 `mod/fract`、局部 cell、距离倒数或 march 内 glow，不需要真正分形导数。 |
| Menger / box fold 可读分形 SDF | #750 Menger Sponge、#196 Menger Journey | #669 Menger Sponge Variation、#778 The cubitree | 有明确层级迭代、孔洞/盒体规则、layer/material 返回值，适合作为分形 SDF 入门主线。 |
| Mandelbrot / Mandelbulb / Julia 真实 DE | #411 Mandelbrot - distance、#709 Mandelbrot - smooth | #178 mandelbulb_、#846 Mandelbulb - derivative、#565 Julia - Quaternion 3、#875 Kleinian Seahorse | 距离来自迭代与导数传播，重点是逃逸半径、derivative、orbit trap 和保守步进。 |
| KIFS / orbit trap / 体积发光 | #241 Simplicity、#79 Phantom Star for CineShader | #614 Larval、#80 Remnant X、#695 Rhodium Fractalscape、#795 kali-traps d | 折叠核不一定给严格表面；orbit trap、closest ratio、密度累积和 bloom 往往比命中点更重要。 |
| 反射群、圆反演与非欧平铺 | #576 Tilings、#605 Poincare Disc Animation | #664 Hyperbolic Poincare Weave、#446 Hyperbolic Group Limit Set | 重复来自 Coxeter 反射、Poincare 圆反演或基本域，不是普通二维 tile 贴图。 |
| 球面/多面体基本域与硬表面 | #64 Geodesic tiling、#525 Spherical polyhedra | #915 HardSurface Sphere、#698 Polyhedral Gears、#506 Shaderdough | 先折到 icosahedron/dodecahedron 基本域，再在局部面上生成面板、齿轮、孔洞或发光线。 |
| Droste、Portal 与递归拓扑空间 | #438 Portal 1、#567 Escher gallery | #564 Alexander horned sphere zoom、#713 Fractal Explorer | 重点是递归坐标、子空间进入/退出、screen-space Droste 或交互式递归状态，而不是普通重复。 |
| 有机/自然化折叠 | #66 Taste of Noise 7、#191 fractal trees gif | #674 Root Sanctum、#939 Mycorrhizae、#655 Radiolarian #3 | 折叠公式服务植物、菌丝、放射虫或有机洞穴，阅读时要区分形体语义和纯抽象分形。 |

边界判断：Hilbert 曲线、L-system、Truchet、Mandelbrot 2D 图案可以放在这章学习空间算法，但读法不同于 3D raymarch 分形；如果主要问题是抗锯齿、图案排版或 UI 教学，主分类应优先服从学习目的，而不是看到“迭代/重复”就塞进分形。

读这章时先把每次迭代前后的坐标画出来。很多案例的“空间视差感”来自重复域和相机运动共同作用，不是普通 2D parallax。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #724 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_snub_polygon_raymarch_traversal） | 一个基于 snub polygon 镶嵌的 raymarch 城市场景。它把空间划分为非正交多边形单元，每个单元按噪声高度挤出成建筑或塔，再用 cell 边界约束步长来稳定遍历复杂镶嵌结构。 | [doc](../../../01-深读源文档/逐篇分析/W3V3zR-Snub_Polygon_Raymarch_Traversal.md) |
| #41 Splitting DNA / 原子级 DNA 双螺旋 SDF shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个原子级 DNA 双螺旋 SDF shader。它用球体集合建模 A/T/C/G 碱基和糖磷酸骨架，通过重复 cell、hash 选择碱基对、螺旋旋转和链间 spread 形成正在分裂的 DNA 场景。 | [doc](../../../01-深读源文档/逐篇分析/4d2cWd-Splitting_DNA.md) |
| #659 HexaGold 2 / 结构清晰的六边形 SDF 隧道 | 已深读，已有二次复查记录（reviewed_visual_and_code_hexagold_cc_by_nc_sa） | 一个结构清晰的六边形 SDF 隧道。它把“波动隧道壁”和“重复六边柱”分开计算，再用 smooth max 做交集式组合，很适合学习重复空间、hex prism SDF、金属反射和前进镜头的组合。 | [doc](../../../01-深读源文档/逐篇分析/sltSR2-HexaGold_2.md) |
| #770 Echeveria / SDF 多肉植物生成器 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 SDF 多肉植物生成器。它先定义单片弯曲叶子的距离场，再用极坐标螺旋 cell 把叶片复制成莲座，并通过 AO、软阴影和 Fresnel 塑造肉质叶片。 | [doc](../../../01-深读源文档/逐篇分析/wlVGRz-Echeveria.md) |
| #160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he... | 已深读，已有二次复查记录（reviewed_visual_and_code_helix_path_local_sdf_outline_quality） | 一个把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 helix shader。它求点到重复螺旋线的最近点，把螺旋展开为可绘制的管道坐标，再用时间控制管道截面从方形到圆形的“解压”动画，并叠加黑色轮廓和车漆式高光。 | [doc](../../../01-深读源文档/逐篇分析/4sVczV-h_e_e_e_l_i_x.md) |
| #688 Octagrams / 短小的 octagram/arabesque 风格 rayma... | 已深读，已有二次复查记录（reviewed_visual_and_code_periodic_sdf_glow_octagram_quality） | 一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 gl… | [doc](../../../01-深读源文档/逐篇分析/tlVGDt-Octagrams.md) |
| #782 Hexagone / 音乐语境的六角线网 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个音乐语境的六角线网 shader。它用六角坐标系生成 cell-local 距离场，通过叠亮组合多组邻近六角，再把时间、鼠标和 cell id 映射到层级缩放、旋转、颜色和亮度，得到迷幻发光网格。metadata 带 musicstr… | [doc](../../../01-深读源文档/逐篇分析/wsl3WB-Hexagone.md) |
| #552 Structures / 极简 SDF 结构实验 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个极简 SDF 结构实验。它用重复坐标、球状 lattice、扣洞和管状约束，在很短代码里生成有机建筑通道。 | [doc](../../../01-深读源文档/逐篇分析/Ms2SDc-Structures.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：9 个。先读 #552 Structures / 极简 SDF 结构实验、#688 Octagrams / 短小的 octagram/arabesque 风格 rayma...、#646 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 音频采样、合成与音画同步：1 个。先读 #782 Hexagone / 音乐语境的六角线网 shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。

本章学习目标：用 mod、cell id、有限重复和局部变换生成大规模结构。

## 本章技术分布

- Shader 数量：10
- 难度范围：2-5
- 角色结构：核心 7，参考 2，案例 1
- 预览能力：完整可预览 10
- 整理质量：初次深读 10，二次复查 10，二次审计候选 7

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 扭曲、弯曲、位移与非严格距离场 | 5 |
| SDF 基元与距离函数语义 | 4 |
| 材质载荷、对象装配与复杂 Map 查询 | 3 |
| 平铺、极坐标、对称与重复图案 | 3 |
| 线段、Bezier、曲线距离与描边 | 3 |
| 厚度、背光与次表面散射近似 | 2 |
| 闪电、极光、霓虹与发光能量线 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 高度场步进、割线与单值表面求根 | 1 |
| 规则网格 DDA、体素与单元内求交 | 1 |
| 镜面反射、环境贴图与二次射线 | 1 |
| 密度采样、吸收与前到后体积合成 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（9）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 扭曲、弯曲、位移与非严格距离场、SDF 基元与距离函数语义、材质载荷、对象装配与复杂 Map 查询。 本章目标仍然是：用 mod、cell id、有限重复和局部变换生成大规模结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #552 Structures / 极简 SDF 结构实验 | 2 | 核心 | mod(p, cell)-cell/2 是快速生成重复空间结构的基础，适合洞穴、晶格、管廊。；用 min/max 组合正负距离可以快速表达布尔并集、交集和差集。；对学习阶段来说，… |
| #688 Octagrams / 短小的 octagram/arabesque 风格 rayma... | 3 | 核心 | SDF box 经过旋转、重复和对称排列，可以形成复杂纹样。；mod 周期空间非常适合走廊/花纹/晶格。；距离指数累积能让硬几何变成发光体。；动画可通过改变重复单元内的 scal… |
| #646 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader | 3 | 核心 | 复杂重复物体可以先写单个截面 SDF，再用限制/重复函数阵列化。；保留重复单元 id，后续可用于颜色、相位或尺寸变化。；对螺旋这类卷曲结构，参数化展开程度比静态建模更灵活。；柔和… |
| #160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he... | 4 | 核心 | 对复杂路径建模时，先求最近路径点和局部切线/法线，比直接写全局 SDF 更清晰。；螺旋可以转成“沿路径长度 + 截面坐标”的局部空间，再复用普通管道/盒子 SDF。；在 raym… |
| #659 HexaGold 2 / 结构清晰的六边形 SDF 隧道 | 4 | 核心 | 两排错位 hex prism 能快速构成蜂巢/六边形网格。；common_map() 同时服务 map() 和 mat()，可以避免材质判断和几何定义分离后漂移。；沿 z 方向的… |
| #164 Luminescence / 程序深海水母群渲染器 | 4 | 案例 | 半透明生物适合把 SDF 表面和局部体积采样结合，而不是只画一个硬壳。；重复网格渲染群体时，可以先做 cell 级距离判断，远离主体时直接跳到下个 cell 边界。；触须、藤蔓、… |

## 案例详解

### #724 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景

- 原站：https://www.shadertoy.com/view/W3V3zR
- 深读：[doc](../../../01-深读源文档/逐篇分析/W3V3zR-Snub_Polygon_Raymarch_Traversal.md)
- 学习位置：04 距离场建模与 Raymarching / 距离场重复、格元实例化与局部坐标
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_snub_polygon_raymarch_traversal）
- 技术标签：扭曲、弯曲、位移与非严格距离场、规则网格 DDA、体素与单元内求交、Sphere Tracing、命中条件与法线估计、线段、Bezier、曲线距离与描边、高度场步进、割线与单值表面求根
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

一个基于 snub polygon 镶嵌的 raymarch 城市场景。它把空间划分为非正交多边形单元，每个单元按噪声高度挤出成建筑或塔，再用 cell 边界约束步长来稳定遍历复杂镶嵌结构。

**做法拆解**

### 当前代码阅读 Common 提供多边形距离、八面体距离、hash 和旋转工具；Image pass 是主体。输入纹理通过 tex3D 做三平面采样，用来给地面和建筑表面增加颗粒材质。 df 和 map 是核心。代码把空间点折算到 snub 3,3,4,3,4 棱柱镶嵌的局部多边形单元中，得到单元 ID、边界距离和局部多边形点集。高度来自 hm(id)，多边形被 opExtrusion 挤出成柱体；部分单元再生成塔、尖顶或屋顶。rayLine/distLineS 用于计算到单元边界的距离，并用全局 gCD 限制 raymarch 步长，避免穿过 cell 边界漏检。 trace 最多 128 步，步长使用 min(d*.8, gCD)。命中后 render 计算法线、软阴影、AO、bump、边线和 fog，最后在 mainImage 做 tone mapping。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Common | common | common.glsl | - | - | | Image | image | image.glsl | 0:texture shared image texture | 0:4dfGRr | ### 教学拆解建议 - 把 snub polygon 单元构造单独画成示意图，方便人类学习。 - 比较不使用 gCD 限步时的穿透问题，形成 traversal 经验卡。 - 记录纹理输入对材质的影响，判断是否可替换成纯程序噪声。 ### 学习拆解与改写 主学习章节：程…

**独特亮点**

对非规则 cell raymarch，不能只依赖 SDF 距离；用 cell crossing distance 限制步长可以减少穿透错误。；多边形 ID 驱动高度、塔楼概率和材质变化，是程序城市场景的核心控制点。；三平面纹理采样适合给程序几何快速增加粗糙表面，不需要 UV 展开。；AO、边线和远雾一起用，能让复杂多边形结构更容易读。

**学习动作**

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#659 HexaGold 2 / 结构清晰的六边形 SDF 隧道、#770 Echeveria / SDF 多肉植物生成器、#688 Octagrams / 短小的 octagram/arabesque 风格 rayma...、#164 Luminescence / 程序深海水母群渲染器

**边界与注意**

- map 同时负责 cell 归属、建筑生成、材质 ID 和步长限制，后续维护难度较高。
- 动态路径固定在 path(z)，如果改成自由相机，需要重新检查 traversal 稳定性。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #41 Splitting DNA / 原子级 DNA 双螺旋 SDF shader

- 原站：https://www.shadertoy.com/view/4d2cWd
- 深读：[doc](../../../01-深读源文档/逐篇分析/4d2cWd-Splitting_DNA.md)
- 学习位置：04 距离场建模与 Raymarching / 距离场重复、格元实例化与局部坐标
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：SDF 基元与距离函数语义、Hash、伪随机与采样序列、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个原子级 DNA 双螺旋 SDF shader。它用球体集合建模 A/T/C/G 碱基和糖磷酸骨架，通过重复 cell、hash 选择碱基对、螺旋旋转和链间 spread 形成正在分裂的 DNA 场景。

**做法拆解**

### 当前代码阅读 单 Image pass，但规模接近小型分子 SDF renderer。源码为每类原子定义半径和颜色：氢白、氮蓝、碳黑、氧红、磷黄。Adenine、Thymine、Cytosine、Guanine 和 Backbone 都由大量 sdSphere 原子位置构成，并用 smin/smin2 平滑合并，getColor 开关控制是只取距离还是同时混材质颜色。 每个碱基函数外层都有 bounding sphere。若点在 bounding sphere 外，直接返回背景色和球距离；进入范围后才计算完整原子集合。作者注释里也提到尝试过 raytracing、bounding volumes、一次性计算颜色、跳到下一 strand 等优化，这份代码最终结合了 bounding sphere 和网格重复跳步。 map(p,id,spread,getColor) 组合 backbone 与碱基对。它先镜像/翻转左右 backbone，再用 cell hash 决定当前 base pair 是 C-G 还是 A-T，以及是否翻转方向。spread 让两条链在某些区域分离。castRay 在 STRANDS 模式下把空间按 grid=vec3(180,180,11.331) 重复，沿 raymarch 的同时计算当前重复 cell，并在离 strand 远且射线背离时跳到下一个 cell boundary。随后对 cell 内坐标施加螺旋旋转，调用 map 追踪原子 SDF。 命中后 GetSurfaceProps 重新调用 map(..., getColor=1) 取材质色并用差分计算法线。AtomMat 用…

**独特亮点**

复杂分子可先拆成原子球集合，再用平滑并集得到连续球棍风格。；对重复结构，cell id 既可做空间加速，也可驱动随机碱基组合。；raymarch 中检测射线远离当前 strand 后跳到 cell boundary，能明显减少空场步进。；距离查询和颜色查询可分开，先快速求距离，命中后再算材质。

**学习动作**

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#646 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader、#770 Echeveria / SDF 多肉植物生成器、#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...、#688 Octagrams / 短小的 octagram/arabesque 风格 rayma...

**边界与注意**

- 原子坐标来自作者手工整理，源码也提示化学结构可能存在误差。
- SDF 原子数量多，仍然偏慢；画面规模依赖多重优化。
- 材质是视觉化分子球，不是化学键半径和真实光学模型。

### #659 HexaGold 2 / 结构清晰的六边形 SDF 隧道

- 原站：https://www.shadertoy.com/view/sltSR2
- 深读：[doc](../../../01-深读源文档/逐篇分析/sltSR2-HexaGold_2.md)
- 学习位置：04 距离场建模与 Raymarching / 距离场重复、格元实例化与局部坐标
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hexagold_cc_by_nc_sa）
- 技术标签：镜面反射、环境贴图与二次射线、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个结构清晰的六边形 SDF 隧道。它把“波动隧道壁”和“重复六边柱”分开计算，再用 smooth max 做交集式组合，很适合学习重复空间、hex prism SDF、金属反射和前进镜头的组合。

**做法拆解**

### 当前代码阅读 这是单 Image pass，iChannel0 是 cubemap，用来给金色表面提供反射。源码开头声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。 建模核心在 common_map()。它先按 p.z * 0.05 旋转空间，再把 y 方向镜像成上下对称的隧道壁，并用 sin(length(p.xz)*0.25 - iTime*1.5) 做横向波动。随后用两排错位的 sdHexPrism() 通过 mod() 在 x/z 上重复，得到蜂巢形六边柱阵列。map() 对波动表面和 hex pattern 做 smooth max，相当于保留两者交界形成的六边形镂空/凸起结构。 mat() 重复 common_map() 并根据 df0/df1 判断材质区域：六边形正面在橙金到白色之间随 var_z 变化，侧边是更稳定的金色。mainImage() 的相机沿 z 方向 iTime * 20 + 5 前进，raymarch 最多 200 步，步长使用 s * 0.5。命中后计算 normal、环境遮蔽、阴影、反射采样和距离雾。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:cubemap /media/a/793a105653fbdadabdc1325ca08675e1ce48ae5f12e37973829c87bea4be…

**独特亮点**

两排错位 hex prism 能快速构成蜂巢/六边形网格。；common_map() 同时服务 map() 和 mat()，可以避免材质判断和几何定义分离后漂移。；沿 z 方向的 var_z 可同时驱动几何尺度和材质色彩变化。；cubemap 反射乘金色基色，是低成本金属质感的有效做法。

**学习动作**

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#724 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#688 Octagrams / 短小的 octagram/arabesque 风格 rayma...、#770 Echeveria / SDF 多肉植物生成器、#552 Structures / 极简 SDF 结构实验

**边界与注意**

- AO 和 shadow 都是短循环近似，近景接缝可能偏硬。
- 路径完全沿 z 自动推进，交互和构图变化有限。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

### #770 Echeveria / SDF 多肉植物生成器

- 原站：https://www.shadertoy.com/view/wlVGRz
- 深读：[doc](../../../01-深读源文档/逐篇分析/wlVGRz-Echeveria.md)
- 学习位置：04 距离场建模与 Raymarching / 距离场重复、格元实例化与局部坐标
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、材质载荷、对象装配与复杂 Map 查询、平铺、极坐标、对称与重复图案、包围代理、分层查询与混合加速
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF 多肉植物生成器。它先定义单片弯曲叶子的距离场，再用极坐标螺旋 cell 把叶片复制成莲座，并通过 AO、软阴影和 Fresnel 塑造肉质叶片。

**做法拆解**

### 当前代码阅读 单 Image pass，主体是 raymarch 的程序化植物模型。leaf(p, uv) 描述单片叶子：先按角度旋转 p.xz，再按半径参数调节宽度；叶片由两个相对平面、弧形轮廓和 smax 平滑组合得到，颜色在深绿和紫色之间按局部形状变化。 bloom(p) 负责把单片叶子排成莲座。它先用包围球和顶部平面做早退出；默认使用 cc=vec2(5,8) 作为分布参数，鼠标按下时可以从鼠标位置取整修改。aa=atan(cc.x/cc.y) 和 r=2π/sqrt(cc.x^2+cc.y^2) 定义螺旋角步长，随后把空间转成极坐标 cell，并检查邻近 cell 的叶片距离，取最小值作为整株植物距离场。 Raymarch 最多 100 步，相机位于 (0.5,7.4,-8.7)*.9，看向 (0,-1.4,0)。源码里有一个 lightingPass 标记：普通 march 时可以用包围体快速返回，计算 normal/AO/shadow 时则强制完整 map，避免阴影和法线被 early-out 破坏。 光照使用四面体法线、IQ soft shadow、5 次采样 AO、环境光、漫反射、背光、Fresnel 和高光，最后 gamma 校正。这个组合让叶片虽然是 SDF 几何，却能呈现柔软植物的体积感。 ### 教学拆解建议 - 标签建议：procedural plant、phyllotaxis、leaf SDF、polar cell、early-out bounds、lighting pass。 - 手册中建议画出 single leaf -> polar spiral cell -> neig…

**独特亮点**

植物叶序可以用极坐标 cell 和角步长控制，而不必逐片手写位置。；lightingPass 这类标记适合区分主 raymarch 的快速包围体和法线/阴影阶段的精确距离。；单片叶子的颜色可由局部距离场参数驱动，几何和材质同步变化。

**学习动作**

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...、#724 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#646 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader、#41 Splitting DNA / 原子级 DNA 双螺旋 SDF shader

**边界与注意**

- 叶片数量和排列由少数经验参数控制，不是植物学精确模拟。
- 鼠标交互参数在本地截图中没有系统验证。

### #160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...

- 原站：https://www.shadertoy.com/view/4sVczV
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sVczV-h_e_e_e_l_i_x.md)
- 学习位置：04 距离场建模与 Raymarching / 距离场重复、格元实例化与局部坐标
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_helix_path_local_sdf_outline_quality）
- 技术标签：显式图层、插画构图与 NPR 合成、Shaping、阈值、Mask 与图层混合、SDF 基元与距离函数语义、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 helix shader。它求点到重复螺旋线的最近点，把螺旋展开为可绘制的管道坐标，再用时间控制管道截面从方形到圆形的“解压”动画，并叠加黑色轮廓和车漆式高光。

**做法拆解**

### 当前代码阅读 单 Image pass。核心不是普通 torus repetition，而是显式建立 helix 坐标系。closestHelix 把点转到极坐标，求它到重复螺旋线的最近点；pModHelix 再把世界点投影到沿螺旋的局部坐标 (x,y,z)，于是后续可以像画直管一样画螺旋管。 unzip 和 addPipe 控制动画：根据时间、螺旋方向和局部位置决定一段管子是方形截面、圆形截面还是过渡状态。unzipHelixModel 把点先变到 helix 坐标，再按 anim(time, step) 给不同层级做展开。raymarch 里还记录靠近但未命中的轮廓段，用 shadeOutline 生成黑描边，因此画面有 GIF/卡通竞赛作品的清晰边界。 ### 教学拆解建议 - 教学书中应和 torus repetition、Bezier tube、raymarch path deformation 对照，说明路径局部空间的优势。 - 可补“world point -> polar helix -> closest point -> local cross-section”的示意图。 - 前端标签建议增加 helix-sdf、path-local-modeling、cartoon-outline。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。 学习说明…

**独特亮点**

对复杂路径建模时，先求最近路径点和局部切线/法线，比直接写全局 SDF 更清晰。；螺旋可以转成“沿路径长度 + 截面坐标”的局部空间，再复用普通管道/盒子 SDF。；在 raymarch 中检测 currentDist > lastDist && currentDist < OUTLINE 可做轮廓捕捉。；ANOTHER_LEVEL 暗示这个结构可以递归深入，适合做螺旋内嵌螺旋的分形动画。

**学习动作**

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#770 Echeveria / SDF 多肉植物生成器、#688 Octagrams / 短小的 octagram/arabesque 风格 rayma...、#646 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader、#41 Splitting DNA / 原子级 DNA 双螺旋 SDF shader

**边界与注意**

- 视觉强依赖固定 camera matrix 和调参 GUI 变量，不是通用 helix 组件。
- 螺旋局部坐标的数学比普通 SDF primitive 更难直接迁移。
- 作为 GIF comp 作品，代码更偏效果和动画循环，不是严格物理模型。

### #688 Octagrams / 短小的 octagram/arabesque 风格 rayma...

- 原站：https://www.shadertoy.com/view/tlVGDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/tlVGDt-Octagrams.md)
- 学习位置：04 距离场建模与 Raymarching / 距离场重复、格元实例化与局部坐标
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_periodic_sdf_glow_octagram_quality）
- 技术标签：闪电、极光、霓虹与发光能量线、密度采样、吸收与前到后体积合成、SDF 基元与距离函数语义、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow raymarch。

**做法拆解**

### 当前代码阅读 单 Image pass，无输入，代码很短。box 用 sdBox 生成扁平方盒，并在局部坐标里旋转/缩放；box_set 把同一盒子向上下左右和中心重复，随 sin(gTime*0.4) 改变位置和缩放；map 返回这个组合距离。 主函数沿 z 方向前进，空间用 mod(pos-2.,4.)-2. 重复成周期 cell。raymarch 中不只找命中，而是把 exp(-d*23.) 累加到 ac，因此图像是发光体积/距离场密度，而不是硬表面。 ### 教学拆解建议 - 和 fractal pyramid 共用“非表面式 raymarch”术语。 - 可补一个 mod 周期 cell 的教学示意。 - 前端源码重点跳到 box_set() 和主循环的 ac += exp(-d*23.)。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线。难度 3，定位：核心样本。 学习说明： 一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow raymarch。 学习要点： - 复杂 octagram 纹样只来自一个扁平 sdBox、局部旋转/缩放和 box_set 的中心/四向重复，几何积木非常少。 - mod(pos-2.,4.)-2. 把世界折回周期…

**独特亮点**

SDF box 经过旋转、重复和对称排列，可以形成复杂纹样。；mod 周期空间非常适合走廊/花纹/晶格。；距离指数累积能让硬几何变成发光体。；动画可通过改变重复单元内的 scale/offset，而不是移动相机。

**学习动作**

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#659 HexaGold 2 / 结构清晰的六边形 SDF 隧道、#724 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#770 Echeveria / SDF 多肉植物生成器、#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...

**边界与注意**

- 没有材质、阴影或真实表面光照。
- 结构语义抽象，主要用于纹样/视觉氛围。
- 距离估计和 alpha 不追求物理准确。

### #782 Hexagone / 音乐语境的六角线网 shader

- 原站：https://www.shadertoy.com/view/wsl3WB
- 深读：[doc](../../../01-深读源文档/逐篇分析/wsl3WB-Hexagone.md)
- 学习位置：04 距离场建模与 Raymarching / 距离场重复、格元实例化与局部坐标
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：音频纹理、频谱分析与音画映射、Truchet、六边形与结构化格网、线段、Bezier、曲线距离与描边
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个音乐语境的六角线网 shader。它用六角坐标系生成 cell-local 距离场，通过叠亮组合多组邻近六角，再把时间、鼠标和 cell id 映射到层级缩放、旋转、颜色和亮度，得到迷幻发光网格。metadata 带 musicstream，但源码主路径没有采样音频。

**做法拆解**

### 当前代码阅读 单 Image pass，输入 SoundCloud musicstream。HexCoords 把平面坐标转换到六角网格局部坐标和 cell id，GetSize 为每个 cell 生成随 seed 变化的尺寸，Hexagon 画六角距离，Xor 用形状组合得到线条交叠，Layer 生成一层六角结构。 mainImage 中对 uv 和鼠标矩阵做旋转、缩放和多层累加，用 iTime、鼠标和 cell id hash 改变节奏、尺寸与颜色。shader.json 声明了 SoundCloud musicstream，源码也在注释里标了 Music 链接，但实际 GLSL 没有采样 iChannel0，因此本地预览里的重复线网就是完整的程序结构，而不是音频缺失后的降级画面。 ### 教学拆解建议 - 与 Favela 对照：同样 hex cell，前者做城市插画，后者做发光图案。 - 前端能力提示应识别未采样的 musicstream，避免误判为缺媒体不可看。 - 前端源码重点跳转 HexCoords()、Layer()、平面投影段。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计、音频、鼠标、键盘与交互控制。难度 3，定位：核心样本。 学习说明： 一个音乐语境的六角线网 shader。它用六角坐标系生成 cell-local 距离场，通过叠亮组合多组邻近六角，再把时间、鼠标和 cell id 映射到层级缩放、旋转、颜色和亮度，得到迷幻发光网格。metadata 带 musicstrea…

**独特亮点**

HexCoords 是六角图案的核心，可复用于蜂窝 UI、地板网格和节奏视觉。；XOR/差集式距离组合能让简单 primitive 产生复杂线框。；音频输入不要直接绑定全部结构，保留时间 fallback 可提升离线预览可用性。；多层缩放叠加比单层 tile 更容易形成纵深。

**学习动作**

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#724 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#659 HexaGold 2 / 结构清晰的六边形 SDF 隧道、#770 Echeveria / SDF 多肉植物生成器、#164 Luminescence / 程序深海水母群渲染器

**边界与注意**

- 真实效果依赖 musicstream，本地截图不能代表完整音频节奏。
- 高频线条密集，压缩或缩放后容易摩尔纹。
- 部分标签风格偏迷幻，复用到产品 UI 时需要大幅降低亮度和闪烁。

### #552 Structures / 极简 SDF 结构实验

- 原站：https://www.shadertoy.com/view/Ms2SDc
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms2SDc-Structures.md)
- 学习位置：04 距离场建模与 Raymarching / 距离场重复、格元实例化与局部坐标
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：性能预算、压缩表达与 Demoscene、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 SDF 结构实验。它用重复坐标、球状 lattice、扣洞和管状约束，在很短代码里生成有机建筑通道。

**做法拆解**

### 当前代码阅读 单 Image pass，代码很短，核心集中在 scene1。它先加入 ground plane，再用 mod(p,2)-1 形成重复单元。t1 是主结构体，来自重复点到中心的长度并叠加 cos/sin 扰动；t3 做切片或隔板；t5 是重复球状 lattice；bubble、hole、tube 分别控制鼓包、孔洞和管状边界。 最终距离返回式是多个 min/max 的组合：用 min 取并集，用 max 做扣洞和裁切，再叠加 tube 约束。这样少量标量项就能产生像洞穴、管道和重复结构混合的空间。 相机随 iTime*.5 前进并旋转。raymarch 最多 96 步，步长用 k*.5 缩放；命中后用邻域采样估算法线，颜色主要来自法线方向和距离参数，形成低成本的橙色结构可视化。 ### 教学拆解建议 - 标签建议：SDF 布尔、空间重复、管状约束、蜂窝结构、法线配色、极简 raymarch。 - 手册中建议画出 mod repeat -> bubble/hole/tube -> min/max composition -> normal color 的链路。 - 前端备注可提示“适合逐项可视化”，否则压缩的返回式对学习者不直观。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：核心样本。 学习说明： 一个极简 SDF 结构实验。它用重复坐标、球状 lattice、扣洞和管状约束，…

**独特亮点**

mod(p, cell)-cell/2 是快速生成重复空间结构的基础，适合洞穴、晶格、管廊。；用 min/max 组合正负距离可以快速表达布尔并集、交集和差集。；对学习阶段来说，这类短 shader 很适合拆解 SDF 布尔表达式和视觉结果的对应关系。

**学习动作**

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#688 Octagrams / 短小的 octagram/arabesque 风格 rayma...、#724 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#659 HexaGold 2 / 结构清晰的六边形 SDF 隧道、#770 Echeveria / SDF 多肉植物生成器

**边界与注意**

- 材质和光照非常简化，视觉辨识主要依赖形体轮廓。
- 布尔表达式压缩较狠，可读性需要通过逐项可视化才能完全掌握。

### #646 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader

- 原站：https://www.shadertoy.com/view/Ns3XWf
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ns3XWf-Spiraled_Layers.md)
- 学习位置：04 距离场建模与 Raymarching / 距离场重复、格元实例化与局部坐标
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、厚度、背光与次表面散射近似、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 生成卷曲层片阵列的 raymarch shader。它把二维螺旋截面扩展成带厚度的 3D 卷层，通过坐标限制和重复铺满平台，再用柔和光照与 pastel 配色形成纸卷/螺旋地貌般的场景。

**做法拆解**

### 当前代码阅读 spiral(p, t, m, scale, size, expand) 是核心形状函数：它在二维截面中把直线层片逐渐卷成螺旋，并通过参数控制大小、展开程度和重复。lim、idlim、lim2 等函数负责限制和重复坐标，让多个卷层排布在场景中，同时保留 cell id 用于变化。 map 组合平台与多组 spiral SDF，返回距离和材质信息。render 做 raymarch、法线估计、柔和调色和简单光照；相机可由鼠标控制。作者说明提到用射线交点规避重复结构中的 artifact，这也解释了为什么几何重复但画面没有明显破面。 ### 教学拆解建议 - 教学书中补一个 spiral SDF 参数表：size、scale、m、expand、ltime、lane width。 - 和 polar modeling、repetition/id、artifact removal 三个知识点交叉引用。 - 前端标签建议补 spiral-sdf、repetition-with-id、abstract-layered-geometry。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。 学习说明： 一个用 SDF 生成卷曲层片阵列的 raymarch shader。它把二维螺旋截面扩展成带厚度的 3D 卷层，通过坐标限制和重复铺满平台，再用柔和光照与 pastel 配色形成纸卷/螺旋地貌般的场景。 学习要点：…

**独特亮点**

复杂重复物体可以先写单个截面 SDF，再用限制/重复函数阵列化。；保留重复单元 id，后续可用于颜色、相位或尺寸变化。；对螺旋这类卷曲结构，参数化展开程度比静态建模更灵活。；柔和配色能降低重复几何带来的视觉疲劳。

**学习动作**

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#41 Splitting DNA / 原子级 DNA 双螺旋 SDF shader、#770 Echeveria / SDF 多肉植物生成器、#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...、#688 Octagrams / 短小的 octagram/arabesque 风格 rayma...

**边界与注意**

- 形体依赖 raymarch，直接转成传统 mesh 需要重新建模。
- 当前说明没有完整拆解每个参数的语义，后续可单独补一篇 spiral SDF 文档。
- 画面偏抽象地貌/装置，不是物理真实材料模拟。

### #164 Luminescence / 程序深海水母群渲染器

- 原站：https://www.shadertoy.com/view/4sXBRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sXBRn-Luminescence.md)
- 学习位置：04 距离场建模与 Raymarching / 距离场重复、格元实例化与局部坐标
- 难度与角色：4 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_jellyfish_volume_tentacles）
- 技术标签：平铺、极坐标、对称与重复图案、线段、Bezier、曲线距离与描边、球、平面、盒与解析最近命中、厚度、背光与次表面散射近似、闪电、极光、霓虹与发光能量线
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个程序深海水母群渲染器。它用重复网格组织大量水母，用 sphere SDF 布尔构造伞体，用极坐标重复和线段距离场生成触须，再用局部体积采样、表面放射纹、菲涅尔反射、蓝绿色水体雾和光束背景表现半透明发光生物在深海中漂浮的效果。 在学习地图里，它适合作为“半透明生物材质”的核心案例。它比普通 SDF 表面多了一层内部采样，也比纯体积云更有明确外形。学习它的重点不是记住某个水母公式，而是理解半透明生物通常需要同时解决外壳轮廓、内部密度、边缘反射、发光纹理、细长附属结构和环境雾化。

**做法拆解**

### 当前代码阅读 这是单 Image pass，但内部结构接近一个完整的水母群渲染器。代码包含相机、空间重复、raymarch、伞体 SDF、触须距离场、局部体积采样、水体背景、调色和后期。因为没有拆成多个 buffer，阅读时要主动把它分成“场景组织、单体建模、材质体积、背景合成”几层。 空间层的关键是 Repeat 和 CastRay。水母被放进一个重复网格里，随着时间整体向上漂浮，相机同时向前移动。CastRay 不会在每一步都完整评估水母 SDF，而是先判断当前 ray 离 cell 中心水母是否足够近；如果离得远，就推进到下一个 cell 边界。这个技巧让“很多个水母”的场景仍能在单 pass 内运行，是学习重复场景加速的好例子。 单只水母的伞体由 map 构造。代码先用 per-cell hash 生成随机相位和位置，再计算 pump 作为收缩节奏。伞体基本形状来自两个 sphere SDF 的布尔组合：上半球保留，下面用另一个球形区域切掉，再通过平滑布尔形成柔和边缘。这样得到的不是完整球，而是类似水母伞盖的空腔形状。 触须分成内外两组。内层触须用极坐标重复出较少的主触须，外层触须用更多重复形成周边细丝。距离函数本质上是“到一条随高度变细、随时间摆动的管线的距离”，再叠加正弦扰动和水流偏移。这里可以学到一个很实用的做法：柔软细长结构不一定要骨骼模拟，距离场线段、极坐标重复和时间相位已经能做出很强的生物感。 半透明材质由 VolTex、JellyTex 和 render 共同完成。JellyTex 根据伞体局部坐标生成表面条纹和放射纹；VolTex 用角度、壳层位置、泵动参数生成内部密度和发光纹理。r…

**独特亮点**

半透明生物适合把 SDF 表面和局部体积采样结合，而不是只画一个硬壳。；重复网格渲染群体时，可以先做 cell 级距离判断，远离主体时直接跳到下个 cell 边界。；触须、藤蔓、毛发一类细长结构可以用线段/管线距离场、极坐标重复和时间扰动低成本构造。；表面纹理和体积纹理要分工：表面给方向性和边缘细节，体积给厚度和内部发光。；半透明物体的真实感很依赖环境：水体雾、背景光束和距离衰减会反过来增强主体材质。

**学习动作**

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#724 Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景、#770 Echeveria / SDF 多肉植物生成器、#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...、#688 Octagrams / 短小的 octagram/arabesque 风格 rayma...

**边界与注意**

- 代码注释标明 CC BY-NC-SA，公开再利用或训练分发需要额外注意授权。
- 水母运动是程序摆动，不是流体或软体模拟。
- 单 pass 里塞入建模、体积、光照和相机，后续整理应拆为水母 SDF、触须、体积发光三个子主题。
