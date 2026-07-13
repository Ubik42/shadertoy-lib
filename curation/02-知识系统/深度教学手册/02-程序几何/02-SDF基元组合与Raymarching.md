# 2.2 SDF 基元、布尔组合与 Raymarching

[返回教学手册目录](../说明.md)

所属阶段：程序几何：射线、SDF、高度场、体素与空间折叠

理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

## 学习定位

### 要掌握的概念

- SDF primitive
- union/subtract/intersect
- smooth min
- raymarch loop
- normal
- AO

### 练习目标

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

### 组合几何的分层读法

本章样本很多，建议按“几何复杂度来自哪里”来读：

| 来源 | 代表案例 | 学习重点 |
|---|---|---|
| 基元与布尔 | #2 Raymarching - Primitives、#143 HOWTO: Ray Marching、#804 RayMarching starting point | 先掌握 sphere/box/capsule/torus、union/subtract/intersect、normal 和 soft shadow。 |
| 程序曲线与管线 | #756 Quadratic Bezier - distance、#984 cables2、#982 Decorated Christmas Spiral | 曲线、线束和路径装饰都需要局部坐标或 arc length；不要把每根线都当作独立模型硬建。 |
| 参数化表面 | #976 Oldschool Tube、#390 Cellular Tiled Tunnel | 隧道/管壁可以先解析求交或参数化，再在表面做 Voronoi、bump、边线和假反射。 |
| 度量和截面变化 | #978 Torus Hive、#523 TextCandy | 把 `length` 换成 hex/polygon norm，或在局部截面做 abs 折叠，能让普通 torus/字形变成硬边装置。 |
| 机械与时间采样 | #980 Pistons with Motion Blur、#368 Whack-A-Mole Pistons | SDF 可以表达机械关节、连杆和活塞；真实 motion blur 要在快门时间内重复渲染几何状态。 |
| 微缩综合场景 | #981 Storm in a teacup、#848 Arlo | 大场景不是堆公式，而是用结构化返回值、材质 ID、半透明分支和叙事对象组织 `map`。 |

### 91 个条目的人工子路线

不要按热度把 91 个条目一路读完。先判断每个 shader 的几何问题属于哪一类，再选择代表案例深读：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| 最小 sphere tracing 与调试常量 | #293 Ray Marching: Part 1、#804 RayMarching starting point | #693 SDF Tutorial 1 : box & balloon、#672 Ray Marching: Part 2 | 重点是 ray、`MAX_STEPS/MAX_DIST/SURF_DIST`、hit/miss、normal，而不是复杂造型。 |
| 基元词典、CSG 与材质 ID | #2 Raymarching - Primitives、#143 HOWTO: Ray Marching | #482 Ray Marching: Part 6、#461 Raymarching Basic | 主要学习 primitive 函数、union/subtract/intersect、smooth min、`vec2(distance,id)`。 |
| 曲线、路径局部坐标与管线 | #756 Quadratic Bezier - distance、#984 cables2 | #982 Decorated Christmas Spiral、#145 h e e e l i x、#603 Tunnel Cable | 复杂度来自 closest point、arc length、path local coord，而不是硬建每根线。 |
| 2D 图案挤出成 3D relief | #659 Extruded Truchet Pattern、#774 Extruded Bauhaus Truchet Pattern | #866 Abandoned Construction、#104 Warped Extruded Skewed Grid、#342 Truchet Tentacles | 先有稳定 2D SDF pattern，再进入 `opExtrusion`、height、bevel、material。 |
| 重复、折叠、度量替换与细胞空间 | #978 Torus Hive、#390 Cellular Tiled Tunnel | #351 Dual 3D Truchet Tiles、#519 Maze Lattice、#642 Random Subdivision Traversal | 复杂度来自 local space transform、cell id、norm 替换，而不是更多对象。 |
| 有机角色、骨架体块与平滑布尔 | #13 Happy Jumping、#708 Mike | #848 Arlo、#744 Flying Centipede、#825 Rabbit Character、#451 DULL SKULL、#648 Meditation | 关注 ellipsoid/capsule/Bezier tube/segment、material id、简化 shadow SDF。 |
| 植物、分子、微观有机 SDF | #533 Echeveria、#349 Echeveria II | #566 Splitting DNA、#639 Bacterium、#647 Entangled Vines、#870 Crypt Roots | 重点是 phyllotaxis、cell repeat、biology semantics，而不是泛泛的抽象管线。 |
| 非严格 SDF、位移、抗锯齿与时间采样 | #397 Raymarching Antialiasing、#490 Metaballs - Quintic | #909 Page Curl Effect on Ball、#919 Ray Marching Experiment 43、#980 Pistons with Motion Blur | distance 可能只是近似；主题是 step safety、filtering、temporal sampling。 |
| 大型道具、机械装置与场景工程 | #195 ED-209、#367 CyberTruck | #924 Simple Greeble - Split4、#847 Shadering Chameleon、#981 Storm in a teacup | `map` 已经是工程协议，要看模块边界、材质 ID、镜头和渲染预算。 |

边界判断：如果主要问题是 cell boundary / DDA / quadtree traversal，应转到体素/网格遍历；如果主要问题是折叠递归/分形 DE，应转到空间重复折叠；如果主要问题是风格化构图/角色叙事，SDF 只是实现手段，主分类应跟学习目的走。

#976、#982、#984 很适合一起读：它们都说明复杂造型往往来自“先建立稳定局部坐标，再在局部域里放细节”。#978 则说明只改距离度量也能显著改变风格。#980 用来单独学习时间维度：同一个 SDF 在快门期间不断变化，才能得到真正的几何运动模糊。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #855 Raymarching - Primitives / SDF/raymarching 基元图鉴 | 已深读，已有二次复查记录（reviewed_visual_and_code_quality_sdf_reference） | 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 ra… | [doc](../../../01-深读源文档/逐篇分析/Xds3zN-Raymarching_-_Primitives.md) |
| #365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。 | [doc](../../../01-深读源文档/逐篇分析/llt3R4-Ray_Marching_Part_1.md) |
| #800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | 已深读，已有二次复查记录（reviewed_visual_and_code_raymarch_template_mit） | 一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。 | [doc](../../../01-深读源文档/逐篇分析/WtGXDD-RayMarching_starting_point.md) |
| #874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc0_tutorial） | 这是一个非常适合人类学习的 SDF 教程条目。它没有炫技压缩，反而把 raymarching 的每一步用长变量名和注释展开：如何生成相机射线，如何用 SDF 表示球和盒子，如何用距离作为步长前进，如何求法线和上色。 | [doc](../../../01-深读源文档/逐篇分析/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |
| #895 HOWTO: Ray Marching / ray marching 入门教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_lesson_framework_quality） | 一个 ray marching 入门教学 shader。它用 LESSON 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距… | [doc](../../../01-深读源文档/逐篇分析/XllGW4-HOWTO_Ray_Marching.md) |
| #425 Ray Marching: Part 2 / ray marching 教程 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_tutorial_part2） | 一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。 | [doc](../../../01-深读源文档/逐篇分析/lt33z7-Ray_Marching_Part_2.md) |
| #82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted） | Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。它把角色建模、地形、纹理过滤和光照全部写在 GLSL 中，尤其适合作为“复杂 SDF 角色如何由 ellipsoid/Bezier/segment 组合出来”和“ray … | [doc](../../../01-深读源文档/逐篇分析/4dtGWM-Arlo.md) |
| #198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre... | 已深读，已有二次复查记录（reviewed_visual_and_code_split4_greeble_cc_by_nc_sa） | 一个用 Split4 shape grammar 生成科幻 greeble 的战壕飞行 shader。它把矩形 tile 随机切成 4 个子块并局部递归，挤出为不同高度的科技细节，再用 raymarch、分析阴影、AO、星空和激光做成死亡… | [doc](../../../01-深读源文档/逐篇分析/4tXcRl-Simple_Greeble_-_Split4.md) |

### 横向比较顺序

- 空间重复、镜像、折叠与分形距离估计：15 个。先读 #636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#41 Splitting DNA / 原子级 DNA 双螺旋 SDF shader、#796 ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- 大型场景组织、材质 ID、模块化与镜头：12 个。先读 #82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...、#558 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景，比较场景模块、材质 ID、相机路径、层级裁剪、预算分配和最终画面如何被组织成完整作品。
- 读 ShaderToy 工程、拆函数与调试：9 个。先读 #855 Raymarching - Primitives / SDF/raymarching 基元图鉴、#365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader、#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架，比较代码命名、函数拆分、可视化调试输出和最小可运行骨架，优先抽取可复用学习模板。
- 法线、阴影、AO 与基础光照：7 个。先读 #293 Metaballs - Quintic / 演示 quintic falloff 的 metaballs...、#770 Echeveria / SDF 多肉植物生成器、#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader，比较法线来源、shadow ray、AO 采样、环境光/直射光平衡，以及哪些近似最影响体积感。
- Hash、随机、噪声与 fBM：7 个。先读 #547 Oldschool Tube / 圆柱映射的旧派隧道 shader、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#774 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 已深读，建议二次审计（reviewed_visual_and_code_truchet_brdf） | Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar t… | [doc](../../../01-深读源文档/逐篇分析/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| #315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | 已深读，建议二次审计（reviewed_visual_and_code_mit） | 一个用解析二次 Bezier 距离函数构造三维有机曲线的 raymarch shader。它把曲线最近点、连续段生成、曲线表面 UV、纹理位移、法线、阴影和 AO 放在一个单 pass 里，是学习“程序曲线变成可渲染 SDF”的高价值样本。 | [doc](../../../01-深读源文档/逐篇分析/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| #744 Abandoned Construction / 程序化 herringbone 建筑场景 shader | 已深读，建议二次审计（reviewed_visual_and_code_procedural_grid） | 程序化 herringbone 建筑场景 shader。它先在二维 skewed grid 中构造 3x2 砖块人字纹，再用高度图挤出成三维砌块，并结合路径挖空、砂石材质、软阴影、AO、天空云层和体积尘雾，形成穿越废弃建筑的动态镜头。 | [doc](../../../01-深读源文档/逐篇分析/wdVGD3-Abandoned_Construction.md) |
| #747 Crypt Roots / 程序根系洞穴 raymarch | 已深读，建议二次审计（reviewed_visual_and_code_noise_roots_tunnel_raymarch_deep） | Crypt Roots 是一个程序根系洞穴 raymarch。它先用 3D noise/fbm 扰动空间，再用多组 moda 角向重复生成管状根须，并通过 smooth min 把根、藤、岩质肋骨融成一体；渲染层使用 dithered s… | [doc](../../../01-深读源文档/逐篇分析/wdXSWn-Crypt_Roots.md) |
| #407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验 | 已深读，建议二次审计（reviewed_visual_and_code_displaced_refractive_shell_raymarch_deep） | Ray Marching Experiment 43 是一个纹理位移的反射/折射球壳 raymarch 实验。它用 2D texture 在球面距离场上制造厚壳和绿色裂片，再用 cubemap 同时做反射与折射；命中后补 AO、软阴影、F… | [doc](../../../01-深读源文档/逐篇分析/lstXRl-Ray_Marching_Experiment_43.md) |
| #755 Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心... | 已深读，建议二次审计（reviewed_visual_and_code_sdf_neon_tunnel_glow_accumulation_deep） | Neon Tunnel 是一个以 SDF 路径和 glow accumulation 为核心的霓虹隧道 shader。它用同一条 displacement 曲线驱动相机、管线、圆环和周期立方体；raymarch 过程中不断调用 SDF，并… | [doc](../../../01-深读源文档/逐篇分析/wl2SRK-Neon_Tunnel.md) |

本章学习目标：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

## 本章技术分布

- Shader 数量：91
- 难度范围：1-5
- 角色结构：核心 41，参考 18，进阶 13，案例 11，教程 8
- 预览能力：完整可预览 91
- 整理质量：初次深读 91，二次复查 81，二次审计候选 51

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/几何生成/SDF_Raymarching | 91 |
| 技术实现/运行能力/可完整预览 | 91 |
| 技术实现/渲染与材质/法线_阴影_AO | 84 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 56 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 41 |
| 技术实现/渲染与材质/体积渲染 | 37 |
| 技术实现/运行能力/依赖外部媒体 | 37 |
| 技术实现/程序信号/Hash_随机 | 32 |
| 技术实现/音视频与输入/纹理采样 | 29 |
| 技术实现/几何生成/曲线_线段距离 | 25 |
| 技术实现/程序信号/分形_空间折叠 | 20 |
| 技术实现/后处理/色调映射 | 19 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 空间重复、镜像、折叠与分形距离估计（15）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra... | 4 | 进阶 | 对 Truchet arc 做贴图时，必须先确定最近的 arc center，否则 UV 会跳变。；atan() 可把管截面角和沿弧方向都转成连续 UV 轴。；raymarch … |
| #41 Splitting DNA / 原子级 DNA 双螺旋 SDF shader | 5 | 参考 | 复杂分子可先拆成原子球集合，再用平滑并集得到连续球棍风格。；对重复结构，cell id 既可做空间加速，也可驱动随机碱基组合。；raymarch 中检测射线远离当前 strand… |
| #796 ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader | 5 | 参考 | 复杂角色 SDF 可以拆成脸部器官级函数，逐段用 smin/smax 调整局部体积。；用 helix() 一类数学距离场裁剪具象模型，可以快速得到强风格化结构。；对静态或近静态昂… |
| #943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景 | 5 | 参考 | 把昆虫拆成腹部、胸部、头、触角、腿这些局部 SDF 模块，复杂度比一次写整体模型低很多。；两圆/两段长度求交可作为腿部 IK 的轻量替代，用 capsule 连接即可形成可信腿部… |
| #90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫 | 4 | 进阶 | 3D Truchet 可以通过随机轴重排快速获得方向变化，不需要存储实际网格。；复杂装饰 tube 先做粗距离筛选，再只细算最近分支，是高密度 SDF 场景的重要优化。；同一距离… |
| #351 Maze Lattice / 迷宫 lattice 的表面化版本 | 4 | 核心 | 重复 cell 的随机朝向可以只由 cell ID hash 决定，不需要存储拓扑。；法线采样时顺便算二阶差异，是 shader 中做几何边缘描边的实用方法。；对 cuboid/… |

### 大型场景组织、材质 ID、模块化与镜头（12）

合并读法：这一组先拆工程结构：场景模块、材质 ID、相机路径、包围体/裁剪和后处理如何把多个技术组织成一个完整作品。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景 | 5 | 参考 | 角色建模可分为身体 ellipsoid、四肢 segment/ellipsoid、尾巴/脖子 Bezier tube、头部局部变换几个模块。；用简化 SDF 版本服务阴影查询，可… |
| #198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre... | 5 | 参考 | 矩形 shape grammar 不一定要写通用树结构，固定几种 split 模板并 hash 参数也能生成丰富 greeble。；对战壕这类有明确边界的场景，先用解析平面粗跳到… |
| #558 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景 | 5 | 参考 | 复杂角色可以先做包围球测试，减少未命中射线的高成本 map() 计算。；calcNormal() 同时估算 edge metric，可以驱动自适应 AA。；场景材质 id 用正负… |
| #610 Mike / 高质量的 SDF 角色建模案例 | 5 | 参考 | 角色身体可以先用少数大 ellipsoid 建体块，再用 segment capsule 补四肢和手指。；map() 返回距离和材质 id，可以让单 pass 内部完成复杂材质分… |
| #715 Flying Centipede / 单 pass 程序生物 shader | 5 | 参考 | 用一条 parametric path 描述整条脊柱，再在局部 Frenet-like 坐标系中生成每个节段，适合蛇、龙、虫类和触手。；只评估离 ray 当前点最近的少数节段，可… |
| #248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader | 5 | 参考 | 复杂 SDF 角色可以先用 capsule/ellipsoid/rounded box 定大形，再用 smooth subtraction 切洞。；手指、牙齿等重复细节适合写成小… |

### 读 ShaderToy 工程、拆函数与调试（9）

合并读法：这一组的价值在可读性。优先抽取函数拆分、命名、调试显示和最小骨架，而不是追求最终画面复杂度。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #855 Raymarching - Primitives / SDF/raymarching 基元图鉴 | 2 | 参考 | 写新 SDF 场景时，可以直接借鉴“距离 + 材质 id”的 map 结构。；基元单独写函数，组合时用 union/min 逻辑。；软阴影、AO、法线估计和棋盘过滤是 SDF 场… |
| #365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader | 1 | 教程 | 最小可教学 ray marcher 应只保留 SDF、射线方向和距离步进。；命中阈值 EPSILON 与最大距离 MAX_DIST 是理解稳定性的第一组参数。；用纯色输出能让初学… |
| #800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | 1 | 教程 | 保持 GetDist() 独立，后续替换几何时不用动 march 和 shading。；MAX_STEPS / MAX_DIST / SURF_DIST 是调试性能和质量的核心开… |
| #874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | 2 | 教程 | SDF 返回 vec2(distance, id)，可以在同一个 map 中同时做几何合并和材质分派。；初学教程里保留长变量名和分段注释，比追求短代码更利于 AI 和人类理解。；… |
| #895 HOWTO: Ray Marching / ray marching 入门教学 shader | 3 | 教程 | 教学型 shader 可以把“场景定义”和“renderer”分离，课程只改 draw/DE。；LESSON 宏适合做可编译裁剪的示例库，避免每个例子复制完整 ray march… |
| #425 Ray Marching: Part 2 / ray marching 教程 shader | 2 | 教程 | shortestDistanceToSurface 是最标准的 SDF march 模板，适合新 shader 从这里扩展。；estimateNormal 的三轴有限差分是 SD… |

### 法线、阴影、AO 与基础光照（7）

合并读法：这一组把法线来源、阴影查询和 AO 拆开看。许多画面可信度来自少量方向光、环境项和接触阴影，而不来自复杂材质。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #293 Metaballs - Quintic / 演示 quintic falloff 的 metaballs... | 4 | 进阶 | metaballs 的 field 函数要关注导数连续性，quintic 比 cubic 更适合平滑法线。；对每个 blob 设置 bounding sphere，可在影响范围外… |
| #770 Echeveria / SDF 多肉植物生成器 | 4 | 核心 | 植物叶序可以用极坐标 cell 和角步长控制，而不必逐片手写位置。；lightingPass 这类标记适合区分主 raymarch 的快速包围体和法线/阴影阶段的精确距离。；单片… |
| #771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader | 4 | 进阶 | 生物头部可由拉伸球体和平滑布尔组合建立基础体块。；鳞片可以在局部 UV 中生成，再反馈到距离/材质，而不是依赖贴图模型。；曲率估计能帮助鳞片和头部边缘获得更自然的高光。；鼠标视角… |
| #546 Abstract Corridor / 抽象破碎隧道 raymarch | 3 | 核心 | 隧道中心线 path(z) 应同时作用于相机、光源和距离场。；粗几何放 SDF，细划痕放 bump map，可以控制成本。；曲率函数很适合给抽象 SDF 增加“网格/硬边”读感。 |
| #976 Sculpture III / 单 pass 的抽象程序雕塑 shader | 4 | 核心 | 简单 SDF 基元加周期形变可以快速产生有机雕塑。；AO 对这种凹陷和薄片结构很关键，能把层次从纯反射中分离出来。；中性背景能突出高光轮廓，适合展示几何本身。；环境采样可作为材质… |
| #588 MetaHexaBalls / 早期 metaball/hexa-ball raymarch... | 3 | 核心 | metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。；低步数 AO 可以分别用于 ambient、diffuse … |

### Hash、随机、噪声与 fBM（7）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #547 Oldschool Tube / 圆柱映射的旧派隧道 shader | 3 | 核心 | 隧道类效果优先考虑解析圆柱/球面/平面交点，未必需要完整 raymarch。；圆柱 UV 是制作“贴在隧道墙上”的图案的核心。；Voronoi 的近邻差适合做蜂巢、镶嵌、裂纹和发… |
| #560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron... | 4 | 核心 | 用定制 cellular tile 替代完整 Voronoi，可显著降低实时三维表面的开销。；path(z) 是隧道类 shader 的关键抽象，可同时驱动相机、灯光和 SDF … |
| #774 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例 | 4 | 核心 | 用包围盒求交限制 march 区间，是封闭 SDF 物体的重要优化。；多尺度球场可作为“真正有体积孔洞”的替代方案，比贴图 bump 更真实。；smax/平滑布尔决定孔洞边缘硬软… |
| #812 Whack-A-Mole Pistons / CC0 的程序化活塞阵列 | 4 | 核心 | 通过改变 3D 镶嵌的切片高度，可以把规则空间结构变成丰富的 2D 圆阵列。；spring 型时间曲线比普通 sin 更适合机械弹跳。；cell ID 同时驱动相位、旋转、颜色和… |
| #822 Inside the torus / 从 torus 内壁观察的 gyroid raymarch | 3 | 核心 | length(vec2(baseDistance, patternField))-radius 可以把几何外形和程序纹理场融合成真实起伏。；gyroid 函数很适合给平滑曲面增加… |
| #747 Crypt Roots / 程序根系洞穴 raymarch | 3 | 核心 | 自然隧道不一定要真实生长模拟，坐标重复加噪声就能生成丰富根系。；moda 很适合做放射根、花瓣、触手和洞穴肋骨。；smooth min 半径越大，结构越像有机粘连；越小，越像硬管… |

### 2D 形状函数、mask 与抗锯齿（6）

合并读法：这一组从局部坐标和距离函数开始读，再看填充、描边、导数抗锯齿和图案重复如何让二维形状成为稳定工具。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 5 | 参考 | 先设计 2D SDF pattern，再用 opExtrusion 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。；对 grid/cell 场景用到下一 cell b… |
| #744 Abandoned Construction / 程序化 herringbone 建筑场景 shader | 5 | 参考 | 非正交图案可以通过 skew / unskew 转回规则网格求最近候选，减少采样数量。；图案类 2D SDF 可先做 opExtrusion，再叠加高度场和挖空逻辑，快速变成三维… |
| #309 Truchet Tentacles / 3D Truchet 管道场景 | 4 | 核心 | 2D Truchet 的核心是“单元内连接规则”，推广到 3D 时可以让三组弧在 xyz 方向互换。；用 8 种坐标翻转/交换选择随机 cell orientation，是保持结… |
| #718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader | 3 | 核心 | 复杂 3D 装饰图案可以从 2D SDF 开始，先得到稳定局部距离，再统一挤出。；opExtrusion 是把 logo、花纹、tile、字形转成 3D relief 的常用桥接… |
| #12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader | 3 | 核心 | 复杂路径装饰可先转换到 (arcLength, crossSection) 局部坐标。；阿基米德螺旋的弧长可用于让装饰沿路径均匀分布。；材质 ID 可以用整数部分表示类别、小数部… |
| #797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道 | 3 | 核心 | 纹理灰度可以直接驱动重复柱体高度，快速生成“数据城市”。；skew/unskew 坐标比直接旋转单个物体更适合生成倾斜平铺。；在 raymarch 循环里累计 glow，可以避免… |

### 风格化插画、海报、笔触与非真实感渲染（4）

合并读法：这一组先找风格来源：轮廓、色板、笔触、纸张/屏幕材质、固定构图或后处理。不要只按题材相似度比较。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | 4 | 核心 | 角色 SDF 可以用左右对称和 smin 大幅减少形体函数数量。；对耳朵、腿、嘴巴这类部位做局部坐标旋转，比整体骨骼系统轻很多。；用全局变量记录特殊部位距离，例如 pupdist… |
| #152 Bender / 教育用途的 SDF 卡通角色建模示例 | 4 | 核心 | 卡通角色不一定要完整建模，固定镜头作品可只做可见区域。；SDF 返回材质 id/局部参数，后续可画牙齿、缝线、眼眶等细节 mask。；邻像素 raycast 比对 id 是生成 … |
| #423 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader | 3 | 核心 | 卡通角色可以用少量 SDF primitive 加 smooth min/smooth max 完成。；嘴巴这类凹形细节适合用 smooth max 从主体中裁切。；shoesD… |
| #280 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr... | 3 | 案例 | 不可能物体可以不追求真实拓扑，而是为固定相机视角拼接局部 SDF。；box 梁、tip 切割和相机角度共同决定错觉是否成立。；Voronoi 纹理可作为局部破碎遮罩，不一定要完整… |

### 火焰、极光、闪电、等离子与能量线（4）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/体积渲染、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #31 Hologram Boxes / 全息沙盘式 raymarch 场景 | 3 | 核心 | 低成本“全息城市”可以用平面网格中的窄 box 阵列实现，复杂度主要来自高度函数。；体积光不必真的散射，可沿视线采样并查询同一个高度场来制造光柱存在感。；圆形边界和高度四次方亮度… |
| #34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader | 2 | 核心 | Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。；Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 glow。；中心差分法线足够支撑小型 SDF demo… |
| #647 Torus Hive / 蓝紫色的环形蜂巢/扭结结构 | 2 | 案例 | 用多边形范数替换欧氏长度，可以快速改变 SDF 风格。；双层 abs 折叠适合做嵌套台阶、槽线和蜂巢边。；正交 raymarch 适合展示雕塑式几何。；小发光体可以用距离反比在 … |
| #755 Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心... | 2 | 案例 | 隧道飞行中，相机和场景共用路径函数能保持运动一致。；发光 VFX 不一定要命中表面，raymarch 近场累积也很有效。；周期重复小物体能给通道提供速度感和节奏点。；纹理可以作为… |

### Bloom、景深、运动模糊、色调映射与风格化后期（3）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 技术实现/后处理/抗锯齿、技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p... | 4 | 参考 | 真实运动模糊可以用“多次重渲染同一像素的不同时间点”实现，适合强调几何在快门期间的位置变化。；机械结构适合用 SDF smooth union / subtraction / i… |
| #369 Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿 | 4 | 参考 | SDF 抗锯齿可从“像素覆盖范围”入手，而不是只靠超采样。；cone tracing 对远处细线、管线、重复小物体尤其有价值。；map 返回材质 id，方便在同一距离场中做多色线… |
| #36 Saturday weirdness / 极简的旋转 superquadric raymarch 练习 | 3 | 案例 | pow(dot(p*p,p*p), 0.25) 是快速得到圆角方块感的超二次体写法。；raymarch 没命中时保留最小距离位置，可作为抽象物体的轮廓 fallback。；把背景… |

### PBR、BRDF、粗糙度与金属度（3）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 技术实现/程序信号/Hash_随机、技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验 | 4 | 核心 | Soft-min 不只融合距离，也可以同步插值材质，适合做多色 metaball。；重复 cell 场景 raymarch 时，用 cell edge distance 限制步长… |
| #766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄... | 5 | 参考 | phyllotaxis 不必显式生成 mesh，角坐标 cell + 邻域遍历就能在 SDF 中排布叶片。；把“叶片几何参数”和“植物整体布局参数”分成 leaf 与 Bloom… |
| #725 Random Subdivision Traversal / 随机细分透光方块 traversal shader | 5 | 参考 | 对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。；把 BRDF 函数放在 c… |

### 半透明、次表面散射与有机材质（3）

合并读法：这一组先判断是屏幕近似、厚度近似还是真正体积路径。半透明成立通常靠背光、吸收色、厚度和柔化法线共同完成。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/渲染与材质/体积渲染。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #466 Meditation for dummies / SDF 人头角色建模 shader | 5 | 参考 | 复杂有机角色可以拆成 dSkinPart、dEye、dEar、dToga 这类局部距离场函数，再由 map() 统一组合。；对称结构先 abs(p.x)，再给眼睛、耳朵、鼻孔等局… |
| #32 Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须... | 4 | 进阶 | Spherical Fibonacci 点适合在球面上均匀放置触须、刺、毛发或采样方向。；主 SDF 和法线专用 bump 场分开，可以保留稳定 marching，又得到细节表面… |
| #24 CineShader Lava / 简洁的 CineShader raymarch 模板 | 2 | 核心 | 多球 smooth union 是生成软体、熔岩、细胞团的基础套路。；正交 raymarch 适合屏幕合成资产和体积贴片。；alpha 输出厚度对后续合成/透明混合很有用。 |

### 水体与海面（3）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/渲染与材质/反射_折射_Fresnel。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #154 Dolphin / 无模型的程序化海豚 shader | 4 | 核心 | 有机动物可以用“中心骨架曲线 + 半径曲线 + 局部附件 SDF”构造。；用 cheap SDF 参与水面扰动，可以把角色和流体视觉联系起来。；水体真实感很大程度来自法线、反射、… |
| #434 Puffy / SDF 河豚角色 shader | 5 | 核心 | 角色 SDF 可以在距离函数里同时记录“哪个部件命中”，让材质函数不用重新判断所有形状。；smin/smax 组合适合把生物部件柔和接入主体，避免硬拼接。；水下氛围可通过命中前的… |
| #314 Fish swimming / 用骨架式 SDF 建模的游鱼 shader | 4 | 核心 | 生物体可以先建一条动态骨架，再用“点到骨架段距离 + 半径函数”生成主体。；身体参数 h 可以同时驱动半径、纹理、颜色和局部附属结构。；鱼鳍这类薄片结构适合在局部坐标中用 box… |

### 地形、山谷、沙漠与自然场景（3）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/反射_折射_Fresnel、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #590 Insect / 固定输入纹理驱动的程序化昆虫动画 | 5 | 进阶 | 无状态生物动画可以每帧由时间相位直接解出身体、脚点和 IK，不必保存骨骼状态。；SDF 腿部适合用两段 capsule/segment 与主体 smooth union。；tex… |
| #801 Echeveria II / 程序化多肉莲座花 | 4 | 核心 | 用球面坐标加 phyllotaxis cell，可以生成自然的花瓣、叶序、松果和种子盘结构。；单片叶子的 SDF 不必复杂，楔形裁剪加球面切片就能形成可信的肉质叶。；对大量重复单… |
| #522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner | 3 | 核心 | 相机和场景同时减去同一个 path，可快速构造弯曲隧道。；stepNoise 比连续噪声更像分段轨道转向，适合 runner 镜头。；用 t==h 判断最近结构，在小型 shad… |

### 纹理、Cubemap、视频与外部媒体（3）

合并读法：这一组要把纹理当作数据接口读：采样坐标、导数、mipmap、atlas/cubemap 打包和缺资源时的降级路径都要记录。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #526 Entangled Vines / Log-bisection 藤蔓穿行 shader | 4 | 核心 | 对交错细管结构，普通 sphere tracing 容易慢；log-bisection 可以作为薄结构命中优化参考。；三个正交平面的重复圆柱相互 smooth min，可以快速搭… |
| #189 Steel Lattice / raymarched 钢铁晶格通道 | 4 | 核心 | length(p.xy/yz/xz) 的组合能快速构造三轴管线晶格。；三向投影纹理适合无 UV 的 SDF 金属表面。；曲率可用于控制磨损、热光或边缘反射强度。；黑体色板能把灰度… |
| #990 Page Curl Effect on Ball / 把 2D 卷页算法嵌入 3D SDF 球体的 shader | 3 | 核心 | 2D 变形算法可以作为 3D SDF 的材质和位移输入。；Page curl 的核心是圆柱局部坐标，而不是简单旋转 UV。；纸张背面、透视区域和边缘抗锯齿要分开处理。；对 SDF… |

### 反射、折射、Fresnel 与玻璃/水/晶体（2）

合并读法：这一组要把视角相关项放在首位：先看 Fresnel 权重，再看反射源、折射路径、吸收色和高光如何共同决定材质。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/反射_折射_Fresnel、技术实现/渲染与材质/体积渲染。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #736 Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示 | 5 | 进阶 | 低多边形硬表面物体适合用半空间平面组合，尤其是 Cybertruck 这种棱角车身。；对玻璃/窗口可以二次 raymarch 内部空间，比一次性把内外全部合并更容易调。；移动霓虹… |
| #537 Neon World / 重复 SDF 构建的霓虹通道 shader | 4 | 核心 | opRep 重复空间适合制作无限通道、柱廊和科幻走廊。；命中 id 可以把灯带和墙体材质在同一个距离场里区分开。；反射二次 raymarch 即使采样很少，也能显著增强金属/玻璃… |

### 性能、压缩表达、Code Golf 与 Demoscene 技巧（2）

合并读法：这一组要先把短代码还原成可读结构，再判断哪些近似、变量复用和循环压缩值得迁移到正常工程里。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #811 Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny | 4 | 进阶 | 小型 SIREN 网络可以把复杂形体压成一段 shader 代码，不需要 mesh 顶点。；对隐式 SDF 做 sphere tracing 与差分法线，渲染流程仍和普通 SDF… |
| #500 The road to Hell / 周期 tube/hole 布尔隧道 shader | 2 | 案例 | mod 加圆形距离是周期管道和孔洞的基础。；不同平面的周期结构相互布尔，会产生很高的视觉密度。；64k intro 风格常用固定步数、短公式和经验调色。；小幅半径 cosine … |

## 案例详解

### #855 Raymarching - Primitives / SDF/raymarching 基元图鉴

- 原站：https://www.shadertoy.com/view/Xds3zN
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xds3zN-Raymarching_-_Primitives.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 参考，优先级 100
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_quality_sdf_reference）
- 技术标签：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照、SDF_Raymarching、2D SDF 图形、分形_空间折叠、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。源码前半部分几乎就是一套 3D SDF 基元函数： - sdSphere - sdBox - sdBoxFrame - sdEllipsoid - sdTorus - sdCappedTorus - sdCapsule - sdCone - sdPyramid - sdHorseshoe - sdU map 把这些对象摆到不同位置，用 opU 取最近距离，同时返回材质 id。raycast 做 sphere tracing，calcNormal 从距离场估算法线，calcSoftshadow 和 calcAO 增加阴影与环境遮蔽。棋盘地面用了过滤函数，避免远处格子严重闪烁。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照。难度 2，定位：参考样本。 学习说明： 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。 学习要点： - 写新 SDF 场景时，可以直接借鉴“距离 + 材质 id”的 map 结构。 - 基元单独写函数，组合时用 union/min 逻辑。 - 软阴影、AO、法线估计和棋盘过滤是 SDF 场景的基础配套。 - 这是很适合作为 AI 学习“几何词汇表”的…

**独特亮点**

写新 SDF 场景时，可以直接借鉴“距离 + 材质 id”的 map 结构。；基元单独写函数，组合时用 union/min 逻辑。；软阴影、AO、法线估计和棋盘过滤是 SDF 场景的基础配套。；这是很适合作为 AI 学习“几何词汇表”的样本：每个函数都对应一个明确形体。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#425 Ray Marching: Part 2 / ray marching 教程 shader、#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...

**边界与注意**

- 画面是静态教学陈列，不提供复杂构图或叙事场景。
- SDF 组合主要是并集展示，没有深入演示平滑布尔、形变或材质系统。

### #365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader

- 原站：https://www.shadertoy.com/view/llt3R4
- 深读：[doc](../../../01-深读源文档/逐篇分析/llt3R4-Ray_Marching_Part_1.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：1 / 教程，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、SDF_Raymarching、Blur_Gaussian_Bokeh、分形_空间折叠、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。

**做法拆解**

### 当前代码阅读 sphereSDF(samplePoint) 返回 length(samplePoint)-1.0，sceneSDF 目前只是调用球体。rayDirection 根据视场角、分辨率和像素坐标构造从相机出发的归一化射线。shortestDistanceToSurface 从 MIN_DIST 开始，每步把当前点到 sceneSDF 的距离加到 depth 上，如果小于 EPSILON 就认为命中，否则超过 MAX_DIST 放弃。 主函数中相机在 (0,0,5)，看向 -z，命中时输出红色，未命中时输出黑色。源码注释还列出练习题，例如把圆改黄、改变半径、移动相机或用 iTime 让大小振荡。 ### 教学拆解建议 - 教学书中把它作为“最小 ray marcher”，后接 Part 2/法线/光照/布尔章节。 - 可补伪代码：depth += sceneSDF(eye + depth * dir)。 - 前端标签建议补 raymarching-basics、sphere-sdf-tutorial、educational-scaffold。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。 学习说明： 一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。 学习要点： - 最小 ray marcher 只需要三个概念：SDF…

**独特亮点**

最小可教学 ray marcher 应只保留 SDF、射线方向和距离步进。；命中阈值 EPSILON 与最大距离 MAX_DIST 是理解稳定性的第一组参数。；用纯色输出能让初学者先看懂几何命中，再加入光照。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#425 Ray Marching: Part 2 / ray marching 教程 shader、#895 HOWTO: Ray Marching / ray marching 入门教学 shader

**边界与注意**

- 源码中未看到明确许可声明，且它关联外部教程文章。
- 这是教程第一步，不包含法线、光照、阴影或布尔建模。
- 分类时应标为 educational raymarching basics。

### #800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架

- 原站：https://www.shadertoy.com/view/WtGXDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtGXDD-RayMarching_starting_point.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：1 / 教程，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_raymarch_template_mit）
- 技术标签：读 ShaderToy 工程、拆函数与调试、相机射线与解析几何求交、法线、阴影、AO 与基础光照、SDF_Raymarching、2D SDF 图形、鼠标、色调映射、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。

**做法拆解**

### 当前代码阅读 这是单 Image pass，无外部输入。常量 MAX_STEPS、MAX_DIST、SURF_DIST 给出 raymarch 的三项基础控制。sdBox(p, vec3(1)) 定义中心立方体，GetDist(p) 当前只返回这个 box SDF。 RayMarch(ro, rd) 是标准 sphere tracing：从 dO=0 开始，反复在 ro + rd*dO 处查询距离，累加步长，直到超过最大距离或距离小于表面阈值。GetNormal(p) 用三个反向偏移采样近似法线。GetRayDir() 根据相机位置 p、look-at 点 l 和焦距 z 构造屏幕射线。 mainImage() 将相机放在 vec3(0,3,-3)，用 iMouse 旋转 ro.yz 和 ro.xz，然后 raymarch。命中后只做一个半兰伯特漫反射 dot(n, normalize(vec3(1,2,3)))*.5+.5，最后 gamma 校正输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 前端主题补充 raymarch-template, mit, art-of-code, sdf-basics。 - 与更复杂 SDF 条目建立“从模板到完整场景”的学习路径。 - 可在知识库中作为 AI 生成 raymarch shader 的基础上下文。 ### 学习拆解与改写 主学习章节：…

**独特亮点**

保持 GetDist() 独立，后续替换几何时不用动 march 和 shading。；MAX_STEPS / MAX_DIST / SURF_DIST 是调试性能和质量的核心开关。；鼠标旋转相机可在模板阶段快速检查法线和 SDF 是否正确。；命中后再计算 normal，避免在空射线上浪费差分采样。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#179 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例、#855 Raymarching - Primitives / SDF/raymarching 基元图鉴、#425 Ray Marching: Part 2 / ray marching 教程 shader

**边界与注意**

- 只有单个 box，没有阴影、AO、材质、反射或复杂布尔操作。
- GetNormal() 采用偏简单的差分写法，复杂场景可能需要更稳定版本。
- 这是模板条目，知识库引用时应标为基础骨架而非完整视觉效果。

### #874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目

- 原站：https://www.shadertoy.com/view/Xl2XWt
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xl2XWt-SDF_Tutorial_1_box_balloon.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 教程，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_tutorial）
- 技术标签：读 ShaderToy 工程、拆函数与调试、相机射线与解析几何求交、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

这是一个非常适合人类学习的 SDF 教程条目。它没有炫技压缩，反而把 raymarching 的每一步用长变量名和注释展开：如何生成相机射线，如何用 SDF 表示球和盒子，如何用距离作为步长前进，如何求法线和上色。

**做法拆解**

### 当前代码阅读 代码结构为单 Image pass，复杂度来自大量教学注释而不是算法难度。核心内容是：构造相机射线，定义球和盒子的 SDF，在 checkRayHit 中 sphere tracing，命中后用有限差分求 normal，再按对象 ID 分别着色。 主要技术归类为：SDF basics、sphere tracing、camera ray construction、object ID in distance field、finite-difference normal、simple diffuse shading、normal visualization。 - GLSL 行数：937 - GLSL 字节数：33489 - 主要函数名：calculateEyeRayTransformationMatrix, sdfBalloon, sdfBox, whichThingAmICloserTo, mapTheWorld, checkRayHit, getNormalOfSurface, doBalloonColor, doBoxColor, colorTheWorld, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 16 - lightingMentions: 11 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |--…

**独特亮点**

SDF 返回 vec2(distance, id)，可以在同一个 map 中同时做几何合并和材质分派。；初学教程里保留长变量名和分段注释，比追求短代码更利于 AI 和人类理解。；sphere tracing 的核心就是“距离是多少就前进多少”，这篇是最清晰的最小实现之一。；box SDF、sphere SDF、有限差分 normal 是后续所有 SDF 场景的基础积木。；用 normal 直接当颜色，是调试 SDF 法线最直观的方式。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#425 Ray Marching: Part 2 / ray marching 教程 shader、#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#855 Raymarching - Primitives / SDF/raymarching 基元图鉴

**边界与注意**

- 教学代码很长，运行逻辑简单；不应按高复杂生产 shader 处理。
- 没有 soft shadow、AO、反射、材质系统或多物体加速结构。
- 大量注释面向初学者，作为 AI context 时要提炼核心函数，避免被叙事注释淹没。

### #895 HOWTO: Ray Marching / ray marching 入门教学 shader

- 原站：https://www.shadertoy.com/view/XllGW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/XllGW4-HOWTO_Ray_Marching.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 教程，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_lesson_framework_quality）
- 技术标签：读 ShaderToy 工程、拆函数与调试、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、SDF_Raymarching、2D SDF 图形、Cubemap、鼠标、法线_阴影_AO
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个 ray marching 入门教学 shader。它用 LESSON 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距离场技术的效果。

**做法拆解**

### 当前代码阅读 单 Image pass，约 1350 行，是面向初学者的 ray marching 教程。文件顶部用 #define LESSON 1 控制当前练习，并列出从 primitive、CSG、domain transform、重复、bend/twist、displacement、blend 到 glass/crystal skull 的课程表。 核心函数是 draw(vec3 p)：它根据 LESSON 条件编译不同距离场，从 sdSphere、sdBox、sdTorus 到 opU/opS/opI、opRep、opTwistX/Y/Z 等。DE 包装距离和材质，march 负责 sphere tracing，normal 用四面体采样估计法线，getMaterial、getReflection、getTransparency、getRayColor 组合出反射/透明/雾和背景。mainImage 用鼠标生成相机角度，构造 setCameraRay 后调用 getRayColor。 ### 教学拆解建议 - 可生成 lesson 分组索引：primitive、CSG、domain op、deformation、material。 - 前端若支持宏重编译，可把 LESSON 做成教程切换控件。 - 与 Raymarching - Primitives、Menger Journey、Neural Stanford Bunny 建立前后关系。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 Shad…

**独特亮点**

教学型 shader 可以把“场景定义”和“renderer”分离，课程只改 draw/DE。；LESSON 宏适合做可编译裁剪的示例库，避免每个例子复制完整 ray marcher。；课程表本身可作为 AI 技能分类：primitive、CSG、domain op、deformation、material。；四面体法线、AO、shadow、reflection/transparency 都是可拆成独立笔记的基础模块。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#309 Truchet Tentacles / 3D Truchet 管道场景、#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#179 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例、#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架

**边界与注意**

- 默认截图只代表第 1 课球体，不能覆盖所有 lesson 的视觉结果。
- 文件里有部分 lesson 标注 fix 或注释中的 BUG/TODO，不能把它当作完全严谨的库。
- 后续最好为每组 lesson 生成单独截图和小文档，而不是只保留总览。

### #425 Ray Marching: Part 2 / ray marching 教程 shader

- 原站：https://www.shadertoy.com/view/lt33z7
- 深读：[doc](../../../01-深读源文档/逐篇分析/lt33z7-Ray_Marching_Part_2.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_tutorial_part2）
- 技术标签：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照、SDF_Raymarching、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。代码结构清晰，基本按教学顺序展开：定义常量、球体 SDF、场景 SDF、sphere tracing、生成相机射线、估算法线、Phong 光照，最后在 mainImage 输出。 shortestDistanceToSurface 是核心 ray marching 循环，最多 255 步，从 MIN_DIST 到 MAX_DIST 沿射线前进，每次增加当前 SDF 距离，距离小于 EPSILON 视为命中。estimateNormal 对 sceneSDF 做三轴有限差分得到法线。 光照由 phongIllumination 汇总环境光和两个移动点光源，phongContribForLight 计算 diffuse/specular。相机位于 (0,0,5)，FOV 为 45 度，场景只有半径为 1 的球。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 和 Part 1、Part 3 等教程条目建立知识库链接。 - 作为“AI 生成 raymarch 基础模板”的首选参考片段。 - 补一张函数调用流程图，帮助人类学习。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照。…

**独特亮点**

shortestDistanceToSurface 是最标准的 SDF march 模板，适合新 shader 从这里扩展。；estimateNormal 的三轴有限差分是 SDF 法线入门必备写法。；先用单球体跑通相机、命中、法线、光照，比直接写复杂场景更稳定。；两个移动点光源能让初学者直观看到 diffuse/specular 的区别。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#855 Raymarching - Primitives / SDF/raymarching 基元图鉴、#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#179 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例

**边界与注意**

- 只有一个球，没有阴影、AO、反射、材质系统或复杂组合运算。
- 教学代码优先可读性，不代表高性能或完整渲染框架。
- 源码中未看到明确授权，公开复用前需要回查页面和原教程信息。

### #82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景

- 原站：https://www.shadertoy.com/view/4dtGWM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dtGWM-Arlo.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、高度场追踪：海面、地形与单值表面、纹理、Cubemap、视频与外部媒体、解析几何求交、曲线_线段距离、高度场追踪、SDF_Raymarching、纹理采样
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。它把角色建模、地形、纹理过滤和光照全部写在 GLSL 中，尤其适合作为“复杂 SDF 角色如何由 ellipsoid/Bezier/segment 组合出来”和“ray differentials 如何改善 raymarched texture filtering”的学习样本。由于源码许可严格受限，知识库中只作为机制学习和链接引用，不作为可复用代码素材。

**做法拆解**

### 当前代码阅读 代码结构为 single image pass，复杂度为 high。一个 pass 内同时完成角色 SDF、地形高度、ray differentials、材质过滤、阴影/AO、天空云和最终调色。 主要技术归类应收敛为：SDF character modeling、procedural fan-art、Bezier limb/neck/tail SDF、ellipsoid body modeling、terrain height field、ray differentials texture filtering、soft shadow/AO、cartoon material shading、restricted IQ license。 - GLSL 行数：882 - GLSL 字节数：26548 - 主要函数名：base, calcNormal, calcOcclusionArlo, calcOcclusionTerrain, calcShadowArlo, calcShadowTerrain, cloud, det, getClosest, headTransform, leg, legSimple, mainImage, mapArlo, mapArloSimple, mapTerrain, mapTotal, raycast, render, sdBezier, sdEllipsoid, sdSegment, sdSphere, setCamera, shade, smax, smin, sphIntersect, texcube, textureImproved - bufferRead…

**独特亮点**

角色建模可分为身体 ellipsoid、四肢 segment/ellipsoid、尾巴/脖子 Bezier tube、头部局部变换几个模块。；用简化 SDF 版本服务阴影查询，可降低复杂角色的额外 raymarch 成本。；ray differentials 能把 raymarched 命中点的屏幕导数传入纹理采样，改善地形和皮肤纹理的边缘过滤。；皮肤颜色可以用位置、法线和纹理噪声混合，形成腹部、鼻子、背部斑纹等区域差异。；地形、角色、天空云可以在单 pass 内做出完整构图，但需要严格控制 bounding 和采样成本。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#610 Mike / 高质量的 SDF 角色建模案例、#715 Flying Centipede / 单 pass 程序生物 shader、#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#590 Insect / 固定输入纹理驱动的程序化昆虫动画

**边界与注意**

- 源码头部明确限制托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；只能作为学习笔记与链接引用。
- 角色是固定姿态 fan-art，不是可动画骨骼模型。
- 材质依赖三张纹理输入；本地渲染要确保资源完整。

### #198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...

- 原站：https://www.shadertoy.com/view/4tXcRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tXcRl-Simple_Greeble_-_Split4.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_split4_greeble_cc_by_nc_sa）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度、解析几何求交、SDF_Raymarching、鼠标、色调映射、Domain Warping
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 Split4 shape grammar 生成科幻 greeble 的战壕飞行 shader。它把矩形 tile 随机切成 4 个子块并局部递归，挤出为不同高度的科技细节，再用 raymarch、分析阴影、AO、星空和激光做成死亡星战壕式场景。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入，但源码约 51KB，结构较完整。开头宏定义了 CAMERA_REPEAT、RAYTRACE_FIRST_MARCH_DISTANCE、RAYMARCH_WITH_LOD、AO、STARFIELD、SUN、SORT_OF_MOON、LASERS 等功能，说明它是一个单 pass 内完成的复杂场景。 核心几何来自 Split4 和 sd_TechTiles*。sd_Split_b_xxx、sd_Split_b_xyy、sd_Split_b_xyx、sd_Split_b_H 等函数把一个矩形区域硬编码切成 4 个子块；sd_TechTilesTestsSub0 用 hash 决定切分比例、高度、旋转和是否对子块再递归一级；sd_TechTiles 把局部 tile 坐标映射到这些切分结果，形成“人造科技表面”的凹凸小块。 sd_DeathStarTrench 把这些 tech tiles 应用到左右墙和底面，形成战壕。warpTrace 先用解析平面交点把光线跳到粗壳附近，traceScene 再用 raymarch 细查，sd_SceneGrad 求法线。着色部分包含 GGX/Schlick 光照、分析阴影、AO、fog、星空、太阳眩光和激光体积积分。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 把 Split4 四种切分模板画成图，放入人…

**独特亮点**

矩形 shape grammar 不一定要写通用树结构，固定几种 split 模板并 hash 参数也能生成丰富 greeble。；对战壕这类有明确边界的场景，先用解析平面粗跳到 shell 附近，再 raymarch 细节，可以减少迭代。；RAYMARCH_WITH_LOD 这类粗壳早退能把远处复杂细节降级，避免每步都评估全部 tile。；激光可用圆柱/胶囊解析交点确定积分区间，再做少量体积步进。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#715 Flying Centipede / 单 pass 程序生物 shader、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#41 Splitting DNA / 原子级 DNA 双螺旋 SDF shader、#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...

**边界与注意**

- 单文件非常大，宏和调试分支很多；二次开发前应先拆分 split、trench、camera、lighting、laser 模块。
- 当前构图属于明显 fan art 方向，公开复用需考虑 IP 和许可。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，不能按宽松商业素材处理。

### #241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本

- 原站：https://www.shadertoy.com/view/dl2fzz
- 深读：[doc](../../../01-深读源文档/逐篇分析/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_truchet_brdf）
- 技术标签：2D 形状函数、mask 与抗锯齿、PBR、BRDF、粗糙度与金属度、Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、2D SDF 图形、纹理采样、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar texture 和简化 BRDF 打出陶瓷、金属、划痕、边缘和景深。它适合作为“2D 图案变 3D 材质墙”的高质量参考。

**做法拆解**

### 当前代码阅读 代码结构为 Buffer A 渲染线性颜色和深度 + Image 景深/gamma，复杂度为 high。Buffer A 中 tr 生成每个方格内的 2D Truchet SDF，m 把 2D 图案 extrude 成 3D tile，raymarch 时用 cell boundary trick 限制步长，命中后用 Cook-Torrance/GGX 风格 BRDF 着色。 主要技术归类为：2D Truchet SDF generation、extrusion SDF、cell boundary traversal、raymarching, tri-planar texturing、GGX/Cook-Torrance BRDF、metal/dielectric material split、soft shadow、ambient occlusion、depth of field postprocess。 - GLSL 行数：962 - GLSL 字节数：31424 - 主要函数名：tr, m, opExtrusion, tex3D, softShadow, calcAO, nr, D_GGX, G_Smith, BRDF, DpthFld, mainImage - bufferReads: 0 - textureSamples: 3 - loops: 5 - noiseMentions: 5 - raymarchMentions: 1 - sdfMentions: 3 - lightingMentions: 32 - derivativeMentions: 2 Pass 结构如下： | Pa…

**独特亮点**

先设计 2D SDF pattern，再用 opExtrusion 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。；对 grid/cell 场景用到下一 cell boundary 的距离限制步长，可以减少无效 raymarch。；每个子形状保留独立 ID，可同时驱动高度、颜色、roughness、metalness 和孔洞。；tri-planar texture 适合程序 extruded 几何，不需要为每个 tile 设计 UV。；Buffer A 把深度写到 alpha，Image pass 再做 DOF，是清晰的渲染/后处理分层。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#715 Flying Centipede / 单 pass 程序生物 shader、#189 Steel Lattice / raymarched 钢铁晶格通道、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader

**边界与注意**

- Buffer A 非常大，教学时应按 tr -> m -> raymarch -> material -> DOF 分段读，不适合从头顺读。
- Cook-Torrance 实现是作者自称的简化版本，适合视觉参考，不应当当成严格 PBR 标准库。
- 依赖两张纹理；没有材质纹理时金属/陶瓷表面会失去细节。

### #315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...

- 原站：https://www.shadertoy.com/view/ldj3Wh
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldj3Wh-Quadratic_Bezier_-_distance.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_mit）
- 技术标签：相机射线与解析几何求交、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、解析几何求交、曲线_线段距离、SDF_Raymarching、纹理采样、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个用解析二次 Bezier 距离函数构造三维有机曲线的 raymarch shader。它把曲线最近点、连续段生成、曲线表面 UV、纹理位移、法线、阴影和 AO 放在一个单 pass 里，是学习“程序曲线变成可渲染 SDF”的高价值样本。

**做法拆解**

### 当前代码阅读 这是 single image pass。重点不是普通 primitive 拼接，而是把 3D 二次 Bezier 曲线转为可 raymarch 的距离场。 关键路径： - sdBezier(pos, A, B, C) 是核心函数。二次 Bezier 的最近点参数需要解三次方程，代码区分单根和三根情况，并用 cos_acos_3() 近似减少 acos/cos 成本。 - mapD() 从三点 A/B/C 开始，循环生成 8 段连续 Bezier。每段末端用 hash 生成下一段方向，半径按曲线参数变化，得到渐细尾部或虫状厚度。 - mapDUV() 在距离之外还返回沿曲线的参数和环向角度，用于在曲线表面构造贴图坐标。 - mapB() 通过 textureLod(iChannel0, uv, 1.0) 取纹理强度做微小 displacement，calcNormal() 用带 bump 的距离函数求法线。 - intersect() 先求地面，再用 iBox() 给曲线区域做包围盒裁剪，包围盒内最多 128 步 sphere tracing。 - 末端 shading 包含软阴影、AO、Fresnel、天空 dome、地面贴图和雾化，渲染结构是典型 iq 风格的紧凑 raymarch demo。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/3871...jpg | 0:4dfGRr | #…

**独特亮点**

3D 二次 Bezier 每段位于一个平面，可以复用 2D Bezier 最近点公式求距离。；曲线建模可以用“上一段终点和切线外推 + hash 随机偏转”生成连续分叉感。；mapDUV() 这类同时返回距离和局部参数的函数，适合后续贴图、条纹、环向花纹和程序材质。；先用 iBox() 裁剪 raymarch 区域，可以避免远处大量无效步进。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#614 GCLH [Commented] / 注释友好的 SDF 地砖 + DNA helix raymar...、#610 Mike / 高质量的 SDF 角色建模案例

**边界与注意**

- 半径变化后源码注释也说明距离不是严格 SDF，复杂改造时需要注意步长安全性。
- 场景只有单束曲线和地面，不包含通用曲线编辑或多对象数据结构。
- 纹理输入会影响材质观感；如果没有该 texture，曲线仍能渲染，但 bump 和颜色会弱很多。

### #383 SH - visualizer / MIT 许可的 spherical harmonics 教学可视化

- 原站：https://www.shadertoy.com/view/lsfXWH
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsfXWH-SH_-_visualizer.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_spherical_harmonics_mit）
- 技术标签：读 ShaderToy 工程、拆函数与调试、2D 形状函数、mask 与抗锯齿、解析几何求交、SDF_Raymarching、鼠标、法线_阴影_AO、PBR_BRDF、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 MIT 许可的 spherical harmonics 教学可视化。它把 l=0..3 的 16 个 real SH 基函数写成显式公式，用 radius = abs(Y_lm(direction)) 构造 SDF lobes，并用正负号给材质配色。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的球谐函数可视化。源码显式写出 SH_0_0 到 SH_3_6 共 16 个 real spherical harmonics 基函数，常量来自 Wikipedia 表格。map(p) 把世界空间分成 16 个中心点，每个点相对坐标归一化为方向 n，计算对应 SH 值 r，再把距离场定义为 length(p_i) - abs(r)，因此正负 lobes 的半径都来自函数绝对值，sign(r) 存到材质通道用于配色。 intersect() 先用大盒子裁剪 raymarch 范围，再最多 100 步 marching，步长乘 0.3 以稳定捕捉薄瓣。命中后 calcNormal() 差分法线，材质在橙黄和蓝绿之间按符号混合。光照很简洁：基于 normal.y 的环境项、背向视线的 SSS/fresnel 近似和少量 occlusion。鼠标 x 可以改变相机绕阵列旋转。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 加入 SH 公式和 lobes 排列的图解页。 - 与 PBR/IBL 中的 spherical harmonics irradiance 条目建立概念链接。 - 生成正负色、纯球体和默认形状三种截图，帮助人类学习。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Ray…

**独特亮点**

数学函数可直接转为 SDF：方向函数决定半径，距离为 length(p)-radius。；将函数符号存入材质通道，便于把正负区域可视化。；先用 bounding box 限制 raymarch 范围，适合展示许多小物体。；这是学习 SH / atomic orbital 形状的好基准条目。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#855 Raymarching - Primitives / SDF/raymarching 基元图鉴、#309 Truchet Tentacles / 3D Truchet 管道场景、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader

**边界与注意**

- 可视化只到三阶 band，没有展示高阶 SH 或系数组合。
- 形状是函数图像，不是具体材质或场景。
- SHOW_SPHERES 分支默认关闭，若要讲解函数值映射可做对比图。

### #524 Raymarching Basic / 极简 raymarching 基础示例

- 原站：https://www.shadertoy.com/view/Ml2XRD
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ml2XRD-Raymarching_Basic.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 raymarching 基础示例。它用一个 map 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。

**做法拆解**

### 当前代码阅读 单 Image pass，只有 45 行。map 混合了两类距离：w1/w2 是带正弦扰动的平面/墙体项，s1/s2 是 mod 重复后的圆形截面项，形成周期性柱/管和波状墙面。rot 是二维旋转。 mainImage 把屏幕坐标变成 ray direction，并随时间两次旋转/换轴，让相机在 pos = vec3(0,0,time) 中向前移动。主循环 100 步，t += map(...) * 0.45，命中阈值 0.001。颜色用 sqrt(t*0.1) 和 abs(dir) 做简单映射，并加了 map(ip - 0.1) - tt 形成近似边缘/法线感；alpha 写成 1/(t^4)。 ### 教学拆解建议 - 标签建议：raymarch 入门、重复圆管、非严格距离场、保守步进、方向着色。 - 手册中应作为基础例子，接在“ray setup”和“sphere tracing loop”之后。 - 可与高质量 SDF 场景区分：本条用于理解骨架，不用于讲完整光照。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、空间重复、镜像、折叠与分形距离估计。难度 2，定位：教程样本。 学习说明： 一个极简 raymarching 基础示例。它用一个 map 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。 学习要点： - 入门 shader …

**独特亮点**

入门 shader 可以只保留 map、rot、march loop 三块，便于讲清 raymarching。；mod(p.xy, period) 是快速生成无限重复管线的常用手段。；没有显式法线时，也可以用相邻 SDF 值差做一点边缘强调。；多次旋转和轴置换能让简单重复结构变得更有空间变化。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#552 Structures / 极简 SDF 结构实验、#365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader、#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架

**边界与注意**

- 没有真实法线、光照、阴影和材质。
- 距离函数混合不严格，t += d*0.45 只是保守推进。
- alpha 的 1/t^4 更像视觉实验，实际合成中未必有意义。

### #179 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例

- 原站：https://www.shadertoy.com/view/4tcGDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tcGDr-Ray_Marching_Part_6.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 ray marching 教程第六部分的 CSG 示例。它展示旋转变换、SDF primitive、union/intersection/difference、差分法线、view matrix 和 Phong 光照如何串成完整的最小 raymarch demo。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。代码是教学式结构：先定义 rotateX/Y/Z，再定义 CSG 操作 unionSDF、intersectSDF、differenceSDF，以及 boxSDF、sphereSDF、cylinderSDF 三个基础 primitive。sceneSDF 先让整个采样点绕 Y 轴慢速旋转，再用 cube 与 sphere 的交集减去三个互相垂直的 cylinder，得到一个 csg nut；同时把 6 个小球 union 到场景里。 shortestDistanceToSurface 是标准 sphere tracing，最多 255 步，estimateNormal 用中心差分。相机固定在 eye=vec3(8, 5*sin(.2*time), 7)，通过 viewMatrix 生成世界空间光线。材质直接把法线映射到 ambient/diffuse 颜色，照明是两个移动点光的 Phong 模型。 ### 教学拆解建议 - 标签建议：raymarch 教程、SDF primitive、CSG difference、中心差分法线、Phong、view matrix。 - 手册中应把这条放在早期基础章节，作为 SDF/CSG 的清晰参考。 - 可与艺术型 raymarch 区分：本条优先教概念分层和函数边界。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。 学习…

**独特亮点**

教学代码适合把 primitive、CSG、raymarch、normal、lighting、camera 分成独立函数。；intersection(cube,sphere)；union(cylinders) 是演示 CSG 差集最直观的组合。；法线映射到颜色很适合 debug SDF 是否连续。；小球沿坐标轴 union 到主体外侧，可以直观看到平移和 union 的效果。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#874 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#425 Ray Marching: Part 2 / ray marching 教程 shader、#855 Raymarching - Primitives / SDF/raymarching 基元图鉴

**边界与注意**

- 没有阴影、AO、环境和材质纹理，视觉目标是教学清晰而不是写实。
- sceneSDF 只返回距离，没有材质 ID，扩展多材质要改结构。
- CSG 交界是硬 min/max，缺少 smooth blend。

### #558 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景

- 原站：https://www.shadertoy.com/view/Msc3z8
- 深读：[doc](../../../01-深读源文档/逐篇分析/Msc3z8-Shadering_Chameleon_V2.0.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_chameleon_cc_by_nc_sa）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、Bloom、景深、运动模糊、色调映射与风格化后期、读 ShaderToy 工程、拆函数与调试、解析几何求交、SDF_Raymarching、抗锯齿、Bloom_Glow、色散_RGB Shift
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个很完整的 SDF 角色小场景。它同时展示了程序角色建模、材质 id 管理、Mandelbrot 屏幕、包围球优化和边缘自适应抗锯齿，适合归入“程序角色 + 工程优化”专题。

**做法拆解**

### 当前代码阅读 这是单 Image pass，没有外部输入。源码开头声明 CC BY-NC-SA 3.0。 建模部分由 spiralTail()、body()、head()、support() 和 map() 组成。尾巴和身体使用极坐标/对数螺旋形状，头部用多个隐式体组合出眼睛和头型，四肢用改造过的 sdCapsule()。support() 同时生成显示器支架、背板和地面相关几何，材质 id 用负值区分屏幕、背面、地面、支架等。 性能优化很明确：intersectSphere() 先检测射线是否可能碰到变色龙，只有命中包围球时才在 map() 中计算高成本角色 SDF；否则只计算地面和显示器。castRay() 最多 RAY_STEP=48 步，并用 EDGE_WIDTH 和 hmin 做边缘检测。calcNormal() 里额外计算 Edge，用于判断是否需要多次 AA。 屏幕内容由 mandelbrot() 和 screen() 生成，带 RGB shift、水平线和亮度脉冲。render() 按材质 id 分支 shading，包含 AO、soft shadow、rim light、glow 和距离雾。mainImage() 设置轨道相机，ANTIALIASING=5 时只在检测到边缘时继续多采样，避免整屏都做高成本 AA。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 做截图标注：…

**独特亮点**

复杂角色可以先做包围球测试，减少未命中射线的高成本 map() 计算。；calcNormal() 同时估算 edge metric，可以驱动自适应 AA。；场景材质 id 用正负区间划分，能把角色、地面、屏幕、支架等材质写在同一 pass。；屏幕内容可以完全程序化生成，不一定需要外部纹理。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#304 tardigrade / 多 pass 的程序化水熊虫模型、#198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本

**边界与注意**

- 模型参数非常手调，不适合直接泛化到任意角色。
- 默认 ANTIALIASING=5，尽管有边缘优化，移动端或低端 GPU 仍可能吃紧。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

### #610 Mike / 高质量的 SDF 角色建模案例

- 原站：https://www.shadertoy.com/view/MsXGWr
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsXGWr-Mike.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mike_iq_restricted）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、解析几何求交、曲线_线段距离、SDF_Raymarching、纹理采样、色调映射
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个高质量的 SDF 角色建模案例。它展示了如何从简单 ellipsoid、capsule、segment、smooth boolean 和局部坐标变换搭出可识别角色，并通过材质 id 把建模和 shading 解耦。

**做法拆解**

### 当前代码阅读 这是单 Image pass，使用一个外部 texture 做材质噪声/纹理。源码包含 hash/noise/fbm、texturize()、sdSegment()、sdEllipsoid()、smin()、opS()、map()、intersect()、softshadow()、calcNormal() 等典型 iq SDF 工具链。 map() 是核心建模函数。主体使用 ellipsoid 和局部形变生成身体；手臂、手指、腿和脚大量使用 segment capsule；角、眼睛、虹膜、嘴、牙齿通过局部坐标变换、减法和 smooth union 叠加。map() 同时返回材质 id，用于区分绿色身体、眼球、角、嘴腔等区域。 intersect() 负责地面和 SDF 角色的 raymarch，最多 128 步；calcNormal() 用四点 tetrahedral 差分求 normal；softshadow() 做阴影追踪。mainImage() 里是绕角色的轨道相机和材质系统：身体使用 triplanar 纹理/噪声扰动，眼睛用 fbm 做虹膜细节，地面和角色共同接受漫反射、环境光、shadow、gamma/postprocess。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094f…

**独特亮点**

角色身体可以先用少数大 ellipsoid 建体块，再用 segment capsule 补四肢和手指。；map() 返回距离和材质 id，可以让单 pass 内部完成复杂材质分区。；眼睛、牙齿、嘴腔这类高识别度部件，比全身几何精度更影响角色辨识。；triplanar 纹理加 fbm 可以在没有 UV 的 SDF 模型上做皮肤/地面细节。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#472 Bacterium / 显微镜风格 SDF 细菌场景、#715 Flying Centipede / 单 pass 程序生物 shader、#248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader

**边界与注意**

- 源码声明为 iq 严格限制授权：只适合教育材料链接、归档和学习分析，不能复制用于产品、网站、项目、衍生分发或 AI 训练。
- 角色 IP 也有额外风险，知识库里应把它作为“程序建模方法”参考，而不是可复用角色资产。
- 单 pass 手工建模参数很多，后续维护和风格迁移成本高。

### #636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...

- 原站：https://www.shadertoy.com/view/NddGzH
- 深读：[doc](../../../01-深读源文档/逐篇分析/NddGzH-UV_Mapping_Truchet_Tiles.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_uv_truchet_tiles_restricted）
- 技术标签：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、反射、折射、Fresnel 与玻璃/水/晶体、曲线_线段距离、SDF_Raymarching、鼠标、色调映射、分形_空间折叠
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个重点研究 Truchet 管段 UV mapping 的 raymarch shader。它先用重复 torus 生成曲面，再在命中点局部求最近 arc，推导出管截面角和弧线方向角，把二维图案稳定贴到曲面上。

**做法拆解**

### 当前代码阅读 单 Image pass。drep() 对空间做三维重复，truchet() 用两个 torus SDF 组成一块 Truchet 管段，map() 在两个互相旋转的 repeated domain 中选最近的管段，并把命中的局部坐标 hit、tile id sid、checker 和方向 sdir 存到全局变量。 render() 做最多 150 步 raymarch。命中后，关键不是普通着色，而是从命中的局部 Truchet arc 反推出 UV：先比较 hp-hlf 和 hp+hlf 找最近 arc center，再用 atan(g3.y,g3.x) 得到管截面角，用 atan(hp.z, length(g3.yx)-hlf) 得到沿 Truchet 弧线的角，组成 uv = vec2(angle, gz)。然后在这个 UV 上生成小圆、齿轮、棋盘、旋转图案和 hue 颜色。 主函数支持鼠标旋转视角，默认镜头固定。它做两次 bounce：第一次命中会更新 ref 和 FC，第二次用于反射/雾化混合，最终 gamma 校正输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 将该条纳入“procedural UV mapping on SDF surfaces”学习路径。 - 可补图说明 nearest arc、tube angle、arc angle 三步如何组成 UV…

**独特亮点**

对 Truchet arc 做贴图时，必须先确定最近的 arc center，否则 UV 会跳变。；atan() 可把管截面角和沿弧方向都转成连续 UV 轴。；raymarch 命中时保存全局局部坐标/方向/id，是复杂材质计算的实用技巧。；两次反射 bounce 加上 fog，可以让抽象图案结构有更强空间深度。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验、#472 Bacterium / 显微镜风格 SDF 细菌场景、#614 GCLH [Commented] / 注释友好的 SDF 地砖 + DNA helix raymar...

**边界与注意**

- CC BY-NC-SA 3.0 授权限制，复用时要保留署名、非商业和相同方式共享要求。
- 源码大量依赖全局变量承载命中状态，可读性不如显式结构体。
- ^^ 写法依赖 GLSL 布尔异或语义，本地编译链需要确认兼容。

### #715 Flying Centipede / 单 pass 程序生物 shader

- 原站：https://www.shadertoy.com/view/ttlGR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttlGR4-Flying_Centipede.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、PBR、BRDF、粗糙度与金属度、半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体、曲线_线段距离、SDF_Raymarching、2D SDF 图形、纹理采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Flying Centipede 是一个单 pass 程序生物 shader，用路径函数串起 21 个身体节段，再用 SDF/capped cylinder 组合出腿、触须、甲壳和有机组织。视觉上是暗色飞行蜈蚣，技术上是“沿参数曲线复制局部生物零件”的案例。它适合作为程序怪物、分段身体动画、SDF 生物建模、PBR + fake SSS 着色的学习样本。

**做法拆解**

### 当前代码阅读 代码结构为 single image pass，复杂度为 medium-high。所有几何、动画、材质和相机都在 image.glsl 中完成，外部纹理主要用于甲壳/噪声细节。 主要技术归类应收敛为：procedural creature、segmented SDF body、raymarching、animated limbs、parametric path animation、PBR lighting、fake subsurface scattering、VR-compatible camera、texture detail sampling。 - GLSL 行数：530 - GLSL 字节数：15954 - 主要函数名：DistributionGGX, GeometrySchlickGGX, GeometrySmith, body, computeLighting, computeSSS, de, fresnelSchlick, getBackground, getColor, getLighting, getNormal, grid, hash33, leg, mainImage, mainVR, path, pathd, paths, sdBox, sdCappedCylinder, smin, traceShadow - bufferReads: 0 - textureSamples: 2 - loops: 6 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 6 - lightingMentions: 18 - der…

**独特亮点**

用一条 parametric path 描述整条脊柱，再在局部 Frenet-like 坐标系中生成每个节段，适合蛇、龙、虫类和触手。；只评估离 ray 当前点最近的少数节段，可以显著降低多段生物 SDF 的求值成本。；腿部动画可以用 segment index + 相位偏移驱动，不需要骨骼系统也能得到行走/摆动感。；甲壳、肉质、触须等材质可共享同一距离场框架，通过 vec2 distance/material 或颜色 alpha 区分。；暗色 PBR 加少量 fake SSS 能让程序昆虫既有硬壳反光，也有生物组织的半透明感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#610 Mike / 高质量的 SDF 角色建模案例

**边界与注意**

- 单 pass 内容密度很高，几何、动画、材质和相机耦合在一个文件里，教学时最好拆成“路径、节段、腿、着色”几个模块讲。
- 生物形态高度依赖作者手调参数；直接换形态时需要重调节段尺寸、腿部相位和材质常量。
- 纹理输入会影响甲壳/表面细节，本地渲染要确认纹理采样路径可用。

### #41 Splitting DNA / 原子级 DNA 双螺旋 SDF shader

- 原站：https://www.shadertoy.com/view/4d2cWd
- 深读：[doc](../../../01-深读源文档/逐篇分析/4d2cWd-Splitting_DNA.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：空间重复、镜像、折叠与分形距离估计、大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制、解析几何求交、SDF_Raymarching、鼠标、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个原子级 DNA 双螺旋 SDF shader。它用球体集合建模 A/T/C/G 碱基和糖磷酸骨架，通过重复 cell、hash 选择碱基对、螺旋旋转和链间 spread 形成正在分裂的 DNA 场景。

**做法拆解**

### 当前代码阅读 单 Image pass，但规模接近小型分子 SDF renderer。源码为每类原子定义半径和颜色：氢白、氮蓝、碳黑、氧红、磷黄。Adenine、Thymine、Cytosine、Guanine 和 Backbone 都由大量 sdSphere 原子位置构成，并用 smin/smin2 平滑合并，getColor 开关控制是只取距离还是同时混材质颜色。 每个碱基函数外层都有 bounding sphere。若点在 bounding sphere 外，直接返回背景色和球距离；进入范围后才计算完整原子集合。作者注释里也提到尝试过 raytracing、bounding volumes、一次性计算颜色、跳到下一 strand 等优化，这份代码最终结合了 bounding sphere 和网格重复跳步。 map(p,id,spread,getColor) 组合 backbone 与碱基对。它先镜像/翻转左右 backbone，再用 cell hash 决定当前 base pair 是 C-G 还是 A-T，以及是否翻转方向。spread 让两条链在某些区域分离。castRay 在 STRANDS 模式下把空间按 grid=vec3(180,180,11.331) 重复，沿 raymarch 的同时计算当前重复 cell，并在离 strand 远且射线背离时跳到下一个 cell boundary。随后对 cell 内坐标施加螺旋旋转，调用 map 追踪原子 SDF。 命中后 GetSurfaceProps 重新调用 map(..., getColor=1) 取材质色并用差分计算法线。AtomMat 用…

**独特亮点**

复杂分子可先拆成原子球集合，再用平滑并集得到连续球棍风格。；对重复结构，cell id 既可做空间加速，也可驱动随机碱基组合。；raymarch 中检测射线远离当前 strand 后跳到 cell boundary，能明显减少空场步进。；距离查询和颜色查询可分开，先快速求距离，命中后再算材质。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#715 Flying Centipede / 单 pass 程序生物 shader、#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...

**边界与注意**

- 原子坐标来自作者手工整理，源码也提示化学结构可能存在误差。
- SDF 原子数量多，仍然偏慢；画面规模依赖多重优化。
- 材质是视觉化分子球，不是化学键半径和真实光学模型。

### #214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...

- 原站：https://www.shadertoy.com/view/7lsGRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/7lsGRf-Pistons_with_Motion_Blur.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_motion_blur）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、音频、鼠标、键盘与交互控制、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、Sound Pass 合成声音、纹理采样
- Pass/Input：pass common 1，image 1，sound 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个程序机械 SDF + 真实时间采样运动模糊 + sound pass 的 shader。它把活塞机构建成可反射的距离场，在 temporalSample() 中按快门时间多次渲染同一像素，从而得到可从不同视角观察的 3D motion blur，同时用 Sound pass 生成同步机械噪声。

**做法拆解**

### 当前代码阅读 这是 Common + Image + Sound 的 shader。Image pass 负责机械 SDF 和时间采样运动模糊，Sound pass 负责同步机械冲击/噪声。 关键路径： - Common pass 提供 getCamAngle()、旋转 erot()、smooth CSG、box/cylinder/round cone/segment 距离函数、cubemap tone mapping 等基础工具。 - partDistance(point, initialAngle, worldTime) 构造单个 piston/cam assembly：凸轮、外壳、支柱、关节、连杆、活塞头和切割孔洞都用 SDF/CSG 写出。 - sceneDistance(point, worldTime) 沿 z 方向重复 piston 部件，并把它限制在一个容器盒里。 - intersect() 先用 boxIntersect() 做包围盒裁剪，再 sphere trace 机械距离场；sceneNormal() 用 tetrahedral 采样求法线。 - sceneColor(uv, worldTime) 根据鼠标旋转相机，做最多 maximumBounces = 2 次反射/命中着色，背景取 cubemap，材质用 occlusion、法线和反射组合。 - temporalSample(coord, worldTime) 是运动模糊核心：temporalSamples = 16，每个像素在 iTimeDelta 快门区间内多次调用 sceneColor()，并结合 MSAA offsets…

**独特亮点**

真实运动模糊可以用“多次重渲染同一像素的不同时间点”实现，适合强调几何在快门期间的位置变化。；机械结构适合用 SDF smooth union / subtraction / intersection 组合，能快速得到圆角、关节和杆件。；视觉动画与声音可以共用一个时间函数，如这里的 getCamAngle()，保证节奏一致。；把 MSAA offsets 合并进 temporal sampling，可以在已有多时间采样成本上顺带抗锯齿。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#187 Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景

**边界与注意**

- 16 次 temporal samples 成本较高，低端设备或高分辨率下压力明显。
- Sound pass 只生成简单冲击/噪声，不是完整机械声学模拟。
- 本地视觉预览如果不启用 sound pass，只能验证图像和运动模糊，不能验证声音输出。

### #541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验

- 原站：https://www.shadertoy.com/view/MlSXzG
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlSXzG-Are_Gee_Be.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_blobby_sdf_reflections）
- 技术标签：PBR、BRDF、粗糙度与金属度、空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、抗锯齿、Blur_Gaussian_Bokeh、色调映射、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个软融合 RGB SDF 球体的 raymarch 光照实验。它在重复 cell 中放置三颗随时间振荡的彩色球，用 soft-min 融合成 blobby 形体，并叠加 GGX/Fresnel、cone trace AO、雾和多次镜面反射。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。源码开头提供一组功能开关：primary ray 数、specular importance sampling、DOF、motion blur、bounce 数、soft-min 算法、调色方案、AO/阴影 debug 等。默认 RAY_COUNT=1、g_cBounce=3，importance sampling、DOF 和 motion blur 关闭。 几何由 SdfBlobby 生成：三颗随时间振荡的 sphere 通过 SdfSoftMin 软融合，材质分别偏绿、蓝、红。PosWrap 把 xy 空间按 g_sRepeat=800 重复，并对非中心 cell 做 hash 偏移；DSCellEdge 估计到 cell 边界的距离，FIntersectScene 用 min(sdf.m_s, dSEdge+sEdgeSlop) 前进，减少跨 cell 漏检。地面和高度上限通过额外距离惩罚约束。 光照部分包括 GGX specular、Fresnel、soft shadow / cone trace AO、天空雾和多 bounce 镜面反射。RgbIntersectScene 对每条光线最多追踪 3 次反弹；mainImage 生成 AA/IS/DOF/MB 随机数，设置固定相机，调用 RgbIntersectScene，最后做 tonemap、vignette 和少量噪声抑制 banding。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | I…

**独特亮点**

Soft-min 不只融合距离，也可以同步插值材质，适合做多色 metaball。；重复 cell 场景 raymarch 时，用 cell edge distance 限制步长可以降低穿过边界的风险。；即使不开完整路径追踪，少量镜面 bounce + fog 也能显著提高空间感。；开关式配置区适合作为实验 shader 模板，便于比较 DOF、motion blur、IS、debug display。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#823 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

**边界与注意**

- 默认每像素只有 1 条 primary ray，复杂反射和高光会有噪声/闪点风险。
- 很多高级开关默认关闭，缩略图只能代表当前配置，不代表所有源码能力。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #744 Abandoned Construction / 程序化 herringbone 建筑场景 shader

- 原站：https://www.shadertoy.com/view/wdVGD3
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdVGD3-Abandoned_Construction.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_procedural_grid）
- 技术标签：2D 形状函数、mask 与抗锯齿、地形、山谷、沙漠与自然场景、云、雾、烟与体积积分、高度场追踪、SDF_Raymarching、2D SDF 图形、纹理采样、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

程序化 herringbone 建筑场景 shader。它先在二维 skewed grid 中构造 3x2 砖块人字纹，再用高度图挤出成三维砌块，并结合路径挖空、砂石材质、软阴影、AO、天空云层和体积尘雾，形成穿越废弃建筑的动态镜头。

**做法拆解**

### 当前代码阅读 这是 single image pass。看起来像建筑场景，本质是程序图案 + 高度场 + SDF raymarch。 关键路径： - path(z) 给相机和通道中心提供随 z 变化的横向偏移，hm(p) 生成高度图时会用它把相机路径区域压低，确保镜头能穿过结构。 - herringbone3D(q3) 是主算法：先定义 3x2 砖块比例，用 skewXY() / unskewXY() 在 skewed grid 中定位四个候选砖块，再对每个砖块用 sBoxS() 得到 2D rounded box 距离。 - opExtrusion(di2D, q3.y - h, h) 把 2D 砖块距离挤出成三维块，块高来自 hm(idi) 并量化到 24 档，较高块还会挖空中间形成混凝土砌块感。 - map(p) 把沙地 terrain 与 herringbone 砖块用 smin() 混合，同时保存 bID 和 objID，便于后续区分沙地、砖块和材质混合边界。 - trace() 是 128 步 sphere tracing；softShadow()、calcAO()、doBumpMap()、bumpSurf3D() 负责阴影、环境遮蔽和砂石表面细节。 - getSky() 渐变天空、太阳和远处云层；getMist() 沿相机 ray 做 24 次噪声采样，制造烟尘和深度层次。 - mainImage() 中相机沿 z 轴前进，ro.xy += path(ro.z) 和 lk.xy += path(lk.z) 让镜头跟随通道；最终把场景、天空、雾尘和太阳散射混合。 Pass 结构如下： | Pas…

**独特亮点**

非正交图案可以通过 skew / unskew 转回规则网格求最近候选，减少采样数量。；图案类 2D SDF 可先做 opExtrusion，再叠加高度场和挖空逻辑，快速变成三维建筑模块。；用全局 objID 保存最近对象距离，后续材质可以在对象交界处做平滑混合。；低成本体积尘雾可以只沿主 ray 采样噪声，并按距离光源的衰减做简单加权。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#309 Truchet Tentacles / 3D Truchet 管道场景、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#526 Entangled Vines / Log-bisection 藤蔓穿行 shader

**边界与注意**

- 单 pass 很长，很多工具函数来自作者其它示例，学习时需要先抓住 herringbone3D -> map -> trace -> shade 主线。
- 几何全部程序生成，没有可导出的真实模型拓扑。
- 视觉高度依赖输入纹理和作者手调参数，直接换纹理可能会破坏砂石质感。

### #766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...

- 原站：https://www.shadertoy.com/view/wllczX
- 深读：[doc](../../../01-深读源文档/逐篇分析/wllczX-Phyllotaxes.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、SDF_Raymarching、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射、fBM_多层噪声
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 3；预览 完整可预览

**为什么读它**

Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄影感”的高质量案例。复刻时建议先做 phyllotaxis cell 布局和单片叶 SDF，再做多 bloom 组合；路径追踪、bokeh 和后期调色可以后置。

**做法拆解**

### 当前代码阅读 代码结构是 SDF succulent model + path tracing accumulation + final color grading，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。 - GLSL 行数：674 - GLSL 字节数：18128 - 主要函数名：Luma, aces, basisMatrix, bokeh, calcCellData, calcNormal, calcPhyllotaxis, fbm, getConeSample, getSampleBiased, hash, hash12, hash22, hash31, hash33, mainImage, noise31, ortho, pR, rangec, shade, smax, smin, voronoi3…

**独特亮点**

phyllotaxis 不必显式生成 mesh，角坐标 cell + 邻域遍历就能在 SDF 中排布叶片。；把“叶片几何参数”和“植物整体布局参数”分成 leaf 与 BloomSpec，便于生成多个品种。；Voronoi + fbm 适合做多肉叶片的斑点、粉霜、边缘染色。；用独立 buffer 累积路径追踪样本，再由 image pass 做摄影调色，是静态高质量 shader 的通用结构。；bokeh jitter 直接扰动相机原点，可以低成本制造景深。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#812 Whack-A-Mole Pistons / CC0 的程序化活塞阵列、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验

**边界与注意**

- 依赖逐帧累积，低帧数会噪声明显；预览截图需要等待足够样本。
- SDF 叶片是视觉拟合，不是植物学精确建模；叶片交叠和遮挡靠局部参数调出来。
- Common 只放预览宏，真正逻辑集中在 buffer_a.glsl；前端不要误导用户去看 common。

### #796 ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader

- 原站：https://www.shadertoy.com/view/wtf3RM
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtf3RM-_s_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_escherwave_feedback）
- 技术标签：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、抗锯齿、法线_阴影_AO、反射_折射_Fresnel、体积渲染
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个重建模量的 SDF 人物/雕塑 shader。它的重点不是通用 raymarch 框架，而是如何用大量基础隐式体和 smooth boolean 雕出复杂头像，再用螺旋距离场做形式化切割，最后通过自反馈缓存降低静态高成本画面的运行压力。

**做法拆解**

### 当前代码阅读 这是 Buffer A 自反馈加 Image 输出的结构。Image pass 只读取 Buffer A 并输出，主要渲染逻辑在 buffer_a.glsl。 Buffer A 里保留了 HG_SDF 风格的建模工具函数：fBox、fDisc、fHalfCapsule、sdRoundCone、ellip、smin/smax 等。主体建模由 mHead() 完成，里面用大量椭球、圆锥、半胶囊、平面裁剪和 smooth boolean 拼出头骨、脸颊、下颌、鼻子、嘴唇、眼睑、眼球等局部结构。helix() 根据极角和 z 方向生成螺旋距离场，mce() 把头部距离场与螺旋结构相交/裁剪，形成被螺旋切开的 Escher-wave 主体。 mBg() 生成重复背景球/点阵，map() 在背景、远平面和主体之间选择最近距离并附带材质 id。march() 用最多 300 步的 sphere tracing；碰到背景外壳时可折射并翻转 inside，最终用 IQ cosine palette spectrum() 按高度/normal 生成彩色材质。mainImage() 使用 Buffer A 的上一帧作为缓存：如果上一帧 alpha 非 0 且 iFrame > 2，直接返回上一帧，避免持续重算这个昂贵模型。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4d…

**独特亮点**

复杂角色 SDF 可以拆成脸部器官级函数，逐段用 smin/smax 调整局部体积。；用 helix() 一类数学距离场裁剪具象模型，可以快速得到强风格化结构。；对静态或近静态昂贵画面，可以用自反馈 buffer 缓存第一批帧的结果。；cosine palette 适合把 normal、高度或材质 id 转成 vaporwave 色带。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...、#646 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader、#766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...

**边界与注意**

- 建模参数高度手调，不适合作为可泛化角色系统直接复用。
- 自反馈缓存对时间变化不友好，若改成动态镜头或动态模型，需要重做失效策略。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### #881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader

- 原站：https://www.shadertoy.com/view/XlccWH
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlccWH-_SH18_Rabbit_Character.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sdf_rabbit_character）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照、SDF_Raymarching、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 平滑布尔组合搭出来的卡通角色 shader。它展示了如何从基础球/胶囊/圆柱形状拼出有表情、有轻微动作的兔子，而不依赖模型资源。

**做法拆解**

### 当前代码阅读 单 Image pass。rabdist(p) 是主体 SDF：用多次 smin() 平滑并集组合头、身体、耳朵、脖子、腿、肚子、尾巴、眼睛、鼻子、嘴、牙齿和手臂。很多部位先做 abs(p.x) 获得左右对称，再通过 rotmat(cos(time)*...) 给耳朵、腿、身体和手臂加轻微动画。 眼睛和嘴部有状态变化：pupdist 保存瞳孔距离，后续用于把瞳孔渲染成深色；嘴巴在两种 SDF 形态间用时间 gg 混合。floordist() 加入地面，f() 取兔子和地面的最小距离。 主函数进行最多 100 步 sphere tracing。命中后用有限差分 sceneNorm() 求法线，ambientOcclusion() 做 18 步沿法线采样。光照很轻量：方向光差分、环境/反弹色、地面 AO、兔身 Fresnel 高光和橙色背景混合。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 与其他 SDF character、cartoon、smooth union 条目建立交叉引用。 - 可提取“眼睛/嘴巴/牙齿材质分离”的角色建模技巧。 - 前端可在详情中标注这是单 pass、无外部资产的角色样本。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：风格化插画、海报、笔触与非真…

**独特亮点**

角色 SDF 可以用左右对称和 smin 大幅减少形体函数数量。；对耳朵、腿、嘴巴这类部位做局部坐标旋转，比整体骨骼系统轻很多。；用全局变量记录特殊部位距离，例如 pupdist，可在命中后决定材质颜色。；AO + 反弹环境色足以让白色卡通角色不显得扁平。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#770 Echeveria / SDF 多肉植物生成器、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#152 Bender / 教育用途的 SDF 卡通角色建模示例、#423 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader

**边界与注意**

- 角色构造高度手写，扩展到复杂角色需要大量局部坐标和 SDF 调参。
- 没有纹理、骨骼或物理动画，动作只是周期性形变。
- 版权许可没有在源码中明确列出，复用前应按原作者/页面信息再次确认。

### #943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

- 原站：https://www.shadertoy.com/view/XssczX
- 深读：[doc](../../../01-深读源文档/逐篇分析/XssczX-Moebius_Ants.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、2D SDF 图形、鼠标、抗锯齿
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Moebius Ants 是纯程序 SDF 场景，核心是把蚂蚁建模和莫比乌斯带坐标变换写进同一个 de 距离函数。它适合学习“复杂对象如何用小 SDF 原语组合”以及“如何用拓扑坐标变换把对象排布到循环曲面上”。

**做法拆解**

### 当前代码阅读 代码结构为单 Image pass，复杂度为 medium。没有外部 texture/buffer，所有蚂蚁、莫比乌斯带、材质和光照都在一个片元着色器中生成。 主要技术归类为：SDF character/insect modeling、Moebius strip coordinate transform、raymarching、IK-like leg construction、toon/sketch lighting、soft shadow cone tracing、mouse camera orbit、no external media。 - GLSL 行数：485 - GLSL 字节数：16475 - 主要函数名：computeColor, computeNormal, computeSoftShadows, de, deAnt, deAntLeg, hash33, intersect, mainImage, rot, sdBox, sdCapsule, sdEllipsoid, smax, smin - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 6 - raymarchMentions: 0 - sdfMentions: 17 - lightingMentions: 13 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | i…

**独特亮点**

把昆虫拆成腹部、胸部、头、触角、腿这些局部 SDF 模块，复杂度比一次写整体模型低很多。；两圆/两段长度求交可作为腿部 IK 的轻量替代，用 capsule 连接即可形成可信腿部。；莫比乌斯带不需要显式网格，可在距离函数里用 cylindrical coordinate + 半扭转局部坐标描述。；黑色边线可以通过 raymarch 过程中的边界累积近似，不必做后处理边缘检测。；鼠标只控制相机，不影响几何状态，适合做可交互但状态简单的预览样本。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#770 Echeveria / SDF 多肉植物生成器、#152 Bender / 教育用途的 SDF 卡通角色建模示例、#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...、#472 Bacterium / 显微镜风格 SDF 细菌场景

**边界与注意**

- 单 pass 内 SDF、动画、材质、描边全部耦合；改写时应先拆 deAnt、Moebius 坐标、lighting 三块。
- 抗锯齿注释中提到更好的方案太贵，当前边缘仍有 sketch/toon 风格下的颗粒和硬边。
- 蚂蚁是程序模型，不是可替换 mesh；想换成其他昆虫需要重写大量 SDF 局部结构。

### #248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader

- 原站：https://www.shadertoy.com/view/DlyyWR
- 深读：[doc](../../../01-深读源文档/逐篇分析/DlyyWR-DULL_SKULL_-_Prometheus.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_limited）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、反射、折射、Fresnel 与玻璃/水/晶体、法线、阴影、AO 与基础光照、SDF_Raymarching、Cubemap、色调映射、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass common 1，image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个以人体骨骼和骷髅为主题的 SDF 雕刻 shader。它用经典 CSG primitive 拼出复杂骨骼形体，再通过时间驱动的旋转和 soft boolean 制造有机形变，最后用 AO、软阴影、fresnel、cubemap 反射和 fog 做电影感材质。

**做法拆解**

### 当前代码阅读 Common 收集基础 SDF：smooth min/max、sphere、ellipsoid、rounded box、capsule、hollow sphere、capped torus、polar repetition 和旋转工具。Image 的 map 是主体，手工雕刻上半身、手臂、手指、颅骨、颧骨、眼窝、鼻孔、上下颌、牙齿等结构。它大量使用 sMin/sMax 做 CSG 软融合/切割，用 RotSin 随时间给颈部、手臂、手指和下颌加入微动画。 渲染部分是常规 sphere tracing：March 最多 64 步，CalcNormal 用四面体采样减少 map 内联压力，CalcAO 与 CalcSoftshadow 来自 iq 风格。SHADE 宏提供多个风格；当前 SHADE == 4 是 golden reflection，命中后用 cubemap 反射、specular、AO、fresnel 和 fog 组合出金属骷髅材质。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、反射、折射、Fresnel 与玻璃/水/晶体、法线、阴影、AO 与基础光照。难度 5，定位：参考样本。 学习说明： 一个以人体骨骼和骷髅为主题的 SDF 雕刻 shader。它用经典 CSG primitive 拼出复杂骨骼形体，再通过时间驱动的旋转和 soft boolean 制造有机形变，最后用 AO、软阴影、fresnel、cubemap 反射和 fog 做电…

**独特亮点**

复杂 SDF 角色可以先用 capsule/ellipsoid/rounded box 定大形，再用 smooth subtraction 切洞。；手指、牙齿等重复细节适合写成小函数并配合 polar repetition。；四面体法线采样能减少复杂 map 的调用次数。；多风格 shader 可用 SHADE 宏保留材质实验路径，文档里记录当前启用分支。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#610 Mike / 高质量的 SDF 角色建模案例、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#203 DULL SKULL - Prologue / SDF 骷髅头解剖练习、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...

**边界与注意**

- 历史本地截图不可用，无法验证最终金色反射外观；当前需要重跑 cubemap 路径。
- map 几百行手工雕刻，参数与角色强绑定，复用需要先拆模块。
- 复杂 CSG 加动画会让 normal、AO 和 soft shadow 对小参数变化很敏感。

### #293 Metaballs - Quintic / 演示 quintic falloff 的 metaballs...

- 原站：https://www.shadertoy.com/view/ld2GRz
- 深读：[doc](../../../01-深读源文档/逐篇分析/ld2GRz-Metaballs_-_Quintic.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、Cubemap、Blur_Gaussian_Bokeh、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个演示 quintic falloff 的 metaballs shader。它用有界影响半径加速 raymarch，用五次多项式保证 field 和法线平滑，并用解析梯度给融合软球提供稳定表面法线。

**做法拆解**

### 当前代码阅读 单 Image pass，输入 cubemap 环境。代码重点是 bounded metaballs 的距离估计。sdMetaBalls 对 8 个 blob 遍历：如果采样点在某个 blob 影响半径内，用 quintic polynomial 6x^5 - 15x^4 + 10x^3 的补函数累积 field；如果在影响半径外，则更新到 bounding sphere 的距离。由于 quintic 的一阶/二阶导在端点为零，法线比 cubic smoothstep 更平滑。 当至少一个 blob 有贡献时，距离近似为 h*(threshold - field)，其中 h 跟踪 Lipschitz 下界；否则用最近 bounding sphere 距离快速推进。norMetaBalls 解析计算 field 梯度，避免差分噪声。主函数每帧用 hash 和 sin 移动 8 个 blob，raymarch 75 步，命中后按各 blob 对当前点的贡献混合材质颜色，并用 cubemap 反射和 Fresnel 加光。 ### 教学拆解建议 - 标签建议：metaballs、quintic falloff、bounded field、Lipschitz distance、解析法线、field-based material。 - 手册中应画出半径内 field 与半径外 bounding distance 的双路径。 - 可与 smooth union 球体区分：本条是 thresholded implicit field。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素…

**独特亮点**

metaballs 的 field 函数要关注导数连续性，quintic 比 cubic 更适合平滑法线。；对每个 blob 设置 bounding sphere，可在影响范围外直接返回保守距离。；材质颜色可以按各 blob 的 field 贡献加权，融合处自然过渡。；解析 normals 对 implicit field 很有价值，能减少高光抖动。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#309 Truchet Tentacles / 3D Truchet 管道场景、#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader、#990 Page Curl Effect on Ball / 把 2D 卷页算法嵌入 3D SDF 球体的 shader

**边界与注意**

- 距离估计依赖 Lipschitz 近似和 threshold，参数改动过大可能破坏安全 marching。
- 场景只展示 metaballs，不含碰撞、流体或拓扑控制。
- 环境贴图对最终观感影响很大，缺失时会显得平。

### #304 tardigrade / 多 pass 的程序化水熊虫模型

- 原站：https://www.shadertoy.com/view/ldcyW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldcyW4-tardigrade.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、鼠标、纹理采样、Blur_Gaussian_Bokeh、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 4，texture 2；预览 完整可预览

**为什么读它**

一个多 pass 的程序化水熊虫模型。主体在 Buffer A 中用多组椭球 SDF 和 smooth CSG 建模，后续 buffer 做模糊，Image pass 再进行噪声扭曲和色调强化。

**做法拆解**

### 当前代码阅读 六 pass：Common 提供 BlurPass；Buffer A 渲染主体；Buffer B/C/D 逐级 blur；Image 读最终 buffer 做噪声扰动和色调。Buffer A 的 Tardigrade 是建模核心：用 sdEllipsoid、sdSphere、smin/smax 组合身体、头、嘴、牙齿和四组对称腿。Leg 调用 Claws，每个爪子由三根细长 ellipsoid 旋转组合。TransformPosition 随时间扭动坐标，给水熊虫轻微蠕动。 表面细节通过 ZCylindricalDisplace 和 textureLod 在身体上做环状位移。RayMarch 最多 128 步，NorCurv 用四点法线同时估计曲率，Lighting 输出 diffuse/specular/rim 三项。TriplanarTexture 用纹理按法线权重采样，BackGround 用噪声和 sun 方向生成背景亮度。Image pass 对最终 buffer 做 SinusNoise 轻微扭曲，再把颜色、深度/迭代信息混成高对比结果。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。 学习说明： 一个多 pass 的程序化水熊虫模型。主体在 Buffer A 中用多组椭球 SDF 和 smooth CSG 建模，后…

**独特亮点**

生物建模可以从 ellipsoid 组合开始，先做好躯体、头、肢体和重复爪子的层次。；对称肢体用 symPos = vec3(-abs(pos.x),...) 能把左右建模成本减半。；曲率项配合 triplanar texture 能给软体表面增加褶皱感。；多级 blur buffer 适合给微距/柔焦类画面补后期质感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#558 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本

**边界与注意**

- 历史本地 renderer 下多 buffer 链未正常出图，预览为黑屏；当前静态能力已覆盖 buffer/texture，需重新验证运行结果。
- Common 里的 blur 双循环疑似有 j 循环条件写成 i <= 2.0 的问题，依赖 Shadertoy 编译/展开行为时需要复查。
- 模型由大量手调椭球和旋转构成，修改姿态或比例需要逐项调参。

### #369 Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿

- 原站：https://www.shadertoy.com/view/llXGR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/llXGR4-Raymarching_Antialiasing.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、抗锯齿、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 raymarched 软管场景，用来展示距离场抗锯齿。它把射线近似为随距离扩大的 cone，在 march 中估计像素覆盖，减少细长 SDF 物体边缘和远景重复物的闪烁。

**做法拆解**

### 当前代码阅读 单 Image pass。map 用分格 id 构造大量 sdSegment 线段状距离场，返回距离和材质 id；calcNormal、calcOcc 和 shade 负责基础 SDF 着色。 mainImage 的 raymarch 循环不是只判断射线是否命中，而是把像素看成有宽度的 cone。源码注释明确提到把 ray 变成 cone 并检测它与像素覆盖的重叠程度；因此边缘可得到连续覆盖率，而不是单点命中/未命中的二值结果。 ### 教学拆解建议 - 标签建议：SDF 抗锯齿、cone tracing、像素覆盖率、细线过滤、材质 ID、版权受限学习材料。 - 可在手册中给出 threshold = pixel_world_size * t 的几何解释。 - 应与普通多重采样对比：本方法少采样但近似，SSAA 更通用但更贵。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：参考样本。 学习说明： 一个 raymarched 软管场景，用来展示距离场抗锯齿。它把射线近似为随距离扩大的 cone，在 march 中估计像素覆盖，减少细长 SDF 物体边缘和远景重复物的闪烁。 学习要点： - SDF 抗锯齿可从“像素覆盖范围”入手，而不是只靠超采样。 - cone tracing 对远处细线、管线、重复小物体尤其有价值。 - map 返回材质 id，方便在同一距离场中做多色线段。 - 适合作为 SDF AA 与传统 MSAA/SSAA…

**独特亮点**

SDF 抗锯齿可从“像素覆盖范围”入手，而不是只靠超采样。；cone tracing 对远处细线、管线、重复小物体尤其有价值。；map 返回材质 id，方便在同一距离场中做多色线段。；适合作为 SDF AA 与传统 MSAA/SSAA 对比的教学条目。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#351 Maze Lattice / 迷宫 lattice 的表面化版本、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...

**边界与注意**

- 抗锯齿是近似覆盖，不等于完整几何过滤。
- 场景本身仍要 128 步 march，性能收益主要体现在减少额外采样。
- 权利标记含训练/再分发限制，知识库中应保留用途过滤信息。

### #466 Meditation for dummies / SDF 人头角色建模 shader

- 原站：https://www.shadertoy.com/view/Md3GR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/Md3GR4-Meditation_for_dummies.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_sdf_character）
- 技术标签：半透明、次表面散射与有机材质、大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、纹理采样、抗锯齿、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

SDF 人头角色建模 shader。它用椭球、胶囊、圆角盒和平滑布尔组合出头骨、眼眶、鼻子、嘴、耳朵、颈部和衣服，再用材质 id、虹膜 fbm、双光源、AO、Fresnel 与近似 SSS 做出柔和皮肤观感。

**做法拆解**

### 当前代码阅读 这是 single image pass 的 SDF 角色建模 shader，输入没有声明为外部媒体，但 noise(vec3) 会从 iChannel0 的默认噪声纹理采样。核心价值是把脸部、眼睛、耳朵、颈部和衣服全部用距离场 primitive 组合出来，再用偏角色渲染的 lighting/shading 做出皮肤观感。 关键路径： - dSkinPart() 是头部建模主体，用 sdEllipsoid 塑造头骨和脸部体积，用 udRoundBox 做下颌/肩部，用 sdCapsule 做嘴部、脸颊和颈部，再用 smin 平滑合并、smax 做眼眶和额头裁切。 - dEye() 单独定义眼球，iris() 用 2D fbm 生成虹膜纹理；colorField() 根据距离场命中的部件返回材质 id，让皮肤、眼睛、衣服分开上色。 - map() 在距离场评估前应用头部旋转矩阵 g_headRot / g_headRotH，因此动画不是移动 mesh，而是让采样空间本身变换。 - Trace() 先用头部和身体 bounding sphere 做裁剪，再在 g_traceLimit=48 内 sphere tracing，命中后由 Normal() 做四点梯度法线。 - Shade() 包含双光源、AO、阴影、镜面、Fresnel、sky reflection 和粗略 subsurface transmission，是皮肤蜡感的主要来源。 - mainImage() 是一个时间轴状态机，控制 blink、nose animation、点光源靠近鼻子、环境色切换、抗锯齿采样、桶形畸变和暗角。 这…

**独特亮点**

复杂有机角色可以拆成 dSkinPart、dEye、dEar、dToga 这类局部距离场函数，再由 map() 统一组合。；对称结构先 abs(p.x)，再给眼睛、耳朵、鼻孔等局部特征做偏移，能减少一半建模量。；用 colorField() 这种伴随距离场的材质 id 查询，可以避免把材质判断散落在 shading 里。；SDF 角色动画可以通过变换采样空间实现，头部转动、眨眼、鼻部动作都不需要 mesh rig。；皮肤观感主要来自 AO 减弱、透射光、低强度反射和高光压缩，几何本体只是第一步。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#715 Flying Centipede / 单 pass 程序生物 shader、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#610 Mike / 高质量的 SDF 角色建模案例、#314 Fish swimming / 用骨架式 SDF 建模的游鱼 shader

**边界与注意**

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到产品或素材库时要按限制处理。
- 角色是固定构型的程序雕刻，不是通用人脸生成器；改脸型需要直接调大量 magic numbers。
- 当前截图只验证默认时间线中的一个视角，没有逐段抽检睁眼、夜间、彩色光和消失动画。

### #725 Random Subdivision Traversal / 随机细分透光方块 traversal shader

- 原站：https://www.shadertoy.com/view/W3VXWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/W3VXWc-Random_Subdivision_Traversal.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：PBR、BRDF、粗糙度与金属度、半透明、次表面散射与有机材质、Hash、随机、噪声与 fBM、SDF_Raymarching、Hash_随机、法线_阴影_AO、PBR_BRDF、反射_折射_Fresnel
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

随机细分透光方块 traversal shader。它把 offset grid 中的随机 subdivision cell 挤出成圆角方块，并在 raymarch 时记录 cell 边界、局部尺寸和 id，再叠加 GGX 风格 BRDF、软阴影、AO、假次表面散射和软反射，形成糖果色程序街区。

**做法拆解**

### 当前代码阅读 这是 image + common 双 pass。common.glsl 放 BRDF 辅助函数，image.glsl 放随机细分 traversal、SDF、raymarch 和 shading。 关键路径： - common.glsl 的 GGX_Schlick()、G_Smith()、getSpec()、getDiff() 实现简化 microfacet BRDF，用 Fresnel-Schlick、GGX NDF 和 Smith geometry term 组织高光。 - map(vec3 p) 是核心：先把 p.xz 放进 offset grid，然后在每个 grid cell 内做多轮随机 split，维护 left/right/dim/idd，求出当前点对应的 subdivision cell。 - sBox()、opExtrusion() 把当前 subdivision cell 变成挤出的 rounded box，并支持 DISPLAY_HOLES 在顶部挖槽。 - trace() 不是只用普通 sphere tracing；它保存 gDir/gCD/gP/gDim/gVal 等全局状态，把 ray 到 cell wall 的距离纳入步进，减少穿越大量 cell 时的浪费。 - softShadow()、cao()、subsurface() 通过二次采样距离场估算阴影、环境遮蔽和假次表面散射。 - mainImage() 沿路径移动相机，命中后用 cell id 生成颜色，再组合 sky、sun diffuse、soft reflection、BRDF specular、bo…

**独特亮点**

对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。；把 BRDF 函数放在 common.glsl，能让主图像 pass 更集中在几何 traversal。；顶部挖槽不需要布尔网格，直接在当前 cell 局部坐标里叠加另一个 sBox() 差集即可。；假 SSS 可以通过沿光线/法线/视线方向采样少量距离场获得“半透明”错觉。；与 Cubic Dispersal 一起看，能学习同一类 subdivision idea 在形态生成和材质表现上的两种侧重点。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#715 Flying Centipede / 单 pass 程序生物 shader、#766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#812 Whack-A-Mole Pistons / CC0 的程序化活塞阵列、#198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...

**边界与注意**

- 代码体量大，含多套 hash、SSS 和反射开关，直接复用前需要先固定宏配置。
- 假 SSS 只是视觉近似，不能代表真实体积散射。
- 当前预览完整，但没有对宏 DISPLAY_HOLES、SOFT_RELECTIONS、SUB 的不同组合做截图对比。

### #90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫

- 原站：https://www.shadertoy.com/view/4l2cD3
- 深读：[doc](../../../01-深读源文档/逐篇分析/4l2cD3-Dual_3D_Truchet_Tiles.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、纹理采样、Bloom_Glow、Hash_随机、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个高密度 3D Truchet 管道迷宫。它把空间切成随机旋转的立方体 tile，并混合两种连接块来生成看似无穷延伸的科幻管线，再用八边形管体、内发光管、装饰 band、假焦散、雾和 glow 做出机械隧道质感。

**做法拆解**

### 当前代码阅读 这个 shader 的核心是 3D Truchet tile。map 先把空间切成单位立方体，然后用每个 cell 的随机值对局部坐标做轴向重排，使每块 tile 的朝向随机。它不只使用经典的“三个四分之一圆环连接六个面”的 Truchet 块，还混入了另一种“两个圆环加一根直管”的块，所以管线既有弯折也有直穿。 性能上的关键是先用 torTubeTest/straightTubeTest 找最近的主 tube，再只对最近 tube 调用带装饰的 torTube 或 straightTube。这样不用每次都计算所有管道外壳、内管、护套和孔洞。命中后再根据 vObjID 判断主外壳、内发光管还是彩色 band，使用三平面纹理、阴影、AO、边缘项、假 caustic 和全局 glow 做材质。 ### 教学拆解建议 - 标签建议：3D Truchet 进阶、双拓扑 tile、decorated tube、距离筛选优化、对象 ID、glow、假焦散。 - 教学中应画出粗筛选与细装饰两阶段，否则很难理解性能取舍。 - 可与 Truchet Tentacles 配对成“最小实现 -> 工业级装饰实现”的学习路径。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线。难度 4，定位：进阶样本。 学习说明： 一个高密度 3D Truchet 管道迷宫。它把空间切成随机旋转的立方体 tile，并混合两种连接块来生成看似无穷延伸的科幻管线，再用八边…

**独特亮点**

3D Truchet 可以通过随机轴重排快速获得方向变化，不需要存储实际网格。；复杂装饰 tube 先做粗距离筛选，再只细算最近分支，是高密度 SDF 场景的重要优化。；同一距离场可同时返回多个对象距离，用外部排序获得材质 ID。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#603 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#31 Hologram Boxes / 全息沙盘式 raymarch 场景、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...

**边界与注意**

- 视觉强依赖作者调好的 tube 装饰和相机路径，直接改参数容易变成噪乱管线。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #152 Bender / 教育用途的 SDF 卡通角色建模示例

- 原站：https://www.shadertoy.com/view/4slSWf
- 深读：[doc](../../../01-深读源文档/逐篇分析/4slSWf-Bender.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照、曲线_线段距离、SDF_Raymarching、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个教育用途的 SDF 卡通角色建模示例。它用圆柱、圆锥、球、圆角盒和 Bezier tube 拼出 Bender 的可见部分，再通过材质 id、软阴影和邻像素 raycast 差分生成 cel-shading 黑色轮廓。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的 SDF 角色建模。源码用 sdSegment、sdCone、sdCylinder、sdSphere、udRoundBox 和 quadratic Bezier distance 拼出头身、底座、眼睛/嘴、手臂和手指。map 返回距离、材质 id 和局部参数；因为作者只建了当前相机能看到的部分，所以它不是完整可旋转模型。 渲染阶段先 raymarch，再按材质 id 着色。牙齿、眼睛边缘和身体缝隙不是单独模型，而是在材质阶段用额外的 box/cylinder mask 乘出来。光照很简洁：定向光、软阴影、Fresnel 边缘光。卡通轮廓通过对相邻几个像素重新发射 ray，比对材质/部件 id 差异，把边界处颜色压暗。 ### 教学拆解建议 - 标签建议：受限源码、现有 IP、SDF 角色、固定镜头建模、材质 id、cel shading、邻像素描边。 - 授权处理：只做文字学习与来源链接；不要复用角色、源码或生成训练数据。 - 教学中可把它和“完整模型资产”区分，强调固定视角作品的工程取舍。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个教育用途的 SDF 卡通角色建模示例。它用圆柱、圆锥、球、圆角盒和 Bezier tube 拼出 Bender 的可见部分，再通过材质 id、软阴影和邻像素 raycast 差分生成 cel-shading 黑色轮廓。…

**独特亮点**

卡通角色不一定要完整建模，固定镜头作品可只做可见区域。；SDF 返回材质 id/局部参数，后续可画牙齿、缝线、眼眶等细节 mask。；邻像素 raycast 比对 id 是生成 shader 卡通描边的直接方法。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#770 Echeveria / SDF 多肉植物生成器、#423 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader、#881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader

**边界与注意**

- 源码明确说明仅供教育用途，禁止把作品或修改版用于商业/非商业产品、网站或项目，不能作为可训练语料。
- 角色来自现有 IP，本文档仅作为本地个人理解和技术索引。

### #154 Dolphin / 无模型的程序化海豚 shader

- 原站：https://www.shadertoy.com/view/4sS3zG
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sS3zG-Dolphin.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：水体与海面、半透明、次表面散射与有机材质、解析几何求交、曲线_线段距离、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、fBM_多层噪声
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个无模型的程序化海豚 shader。它用骨架驱动的 SDF 生成海豚身体和鳍，用动画函数控制游动与跃起，并让海豚距离场反过来扰动水面，形成泡沫、折射和水下光感。

**做法拆解**

### 当前代码阅读 源码没有模型数据。海豚完全由 SDF 生成：sdDolphin 用一条 11 段左右的骨架曲线控制身体中心线，再沿身体参数改变半径，叠加胸鳍、背鳍、尾鳍等局部 SDF，通过 smooth min 拼成整体。anima 和 anima2 把游动、跳跃和身体弯曲混合在一起。 水面也不是独立模拟，而是 sdWater 里的 fBM 波形加上来自海豚距离场的扰动；当海豚接近或跃出水面时，abs(sdDolphinCheap(p)) 一类近似距离会参与制造水花。渲染阶段分开求 intersectDolphin 与 intersectWater，再用水面法线、天空反射、折射、次表面光和 specular 组合画面。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：水体与海面、半透明、次表面散射与有机材质。难度 4，定位：核心样本。 学习说明： 一个无模型的程序化海豚 shader。它用骨架驱动的 SDF 生成海豚身体和鳍，用动画函数控制游动与跃起，并让海豚距离场反过来扰动水面，形成泡沫、折射和水下光感。 学习要点： - 有机动物可以用“中心骨架曲线 + 半径曲线 + 局部附件 SDF”构造。 - 用 cheap SDF 参与水面扰动，可以把角色和流体视觉联系起来。 - 水体真实感很大程度来自法线、反射、折射和泡沫的配合。 - 动物动画可以先做骨架参数，再让 SDF 跟随骨架变形。 练习方向： - 写一条 6 到 10 段的身体中心线，用参数曲线控制半径、弯曲和局部姿态，先生成一条可游动的简化有机体。骨架曲线…

**独特亮点**

有机动物可以用“中心骨架曲线 + 半径曲线 + 局部附件 SDF”构造。；用 cheap SDF 参与水面扰动，可以把角色和流体视觉联系起来。；水体真实感很大程度来自法线、反射、折射和泡沫的配合。；动物动画可以先做骨架参数，再让 SDF 跟随骨架变形。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#273 Cubic Dispersal / 动态递归细分立方阵列 shader、#314 Fish swimming / 用骨架式 SDF 建模的游鱼 shader、#24 CineShader Lava / 简洁的 CineShader raymarch 模板、#715 Flying Centipede / 单 pass 程序生物 shader

**边界与注意**

- 源码头部明确写有禁止 AI 训练/再分发等限制；本地理解记录可以保留，后续数据集训练或公开发布必须排除。
- 作者在注释中也说明几何、UV 和水面法线存在取舍，不是严谨生物模型。
- 构图围绕单只海豚设计，复用到多角色场景需要重写动画和遮挡。

### #182 [SH18] Woman / 固定视角的程序人体雕塑 shader

- 原站：https://www.shadertoy.com/view/4tdcWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tdcWS-_SH18_Woman.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个固定视角的程序人体雕塑 shader。它用 capsule、圆角盒、smooth min 和大量局部姿态矩阵拼出坐姿女性、手指、脚趾和头发，再用 AO、软阴影、背光、发丝噪声高光与胶片噪点做成黑白摄影质感。

**做法拆解**

### 当前代码阅读 这是单 pass、固定视角优化的人体 SDF。作者明确说明目标是在一个完全程序化 fragment shader 里做有机 SDF 场景，并且模型是为特定 camera 和 lighting setup 调整的。mapHand 用圆角盒和多段 capsule 组合手指；map 用 sdCapsuleF、sdCapsule、udRoundBox 和 smooth min 拼出双臂、躯干、腿、脚趾和头发。大量硬编码矩阵用于把局部手/身体块旋到正确姿态。 渲染时先用 boxIntersect 限定人物包围盒，再 sphere trace 到人体或地面。身体是灰白材质，头发单独返回 HAIR，并用噪声和反射方向做假发丝高光。光照由主光、背光、AO、softshadow 和最终噪点构成；输出接近单色，只保留一点暖色调。 ### 教学拆解建议 - 标签建议：CC BY-NC-SA 4.0、有机 SDF、固定视角人体、tapered capsule、头发噪声高光、黑白摄影。 - 教学中必须说明固定视角手调是主要前提，不能误导为通用人体建模方案。 - 可与 Bender、procedural hand、SDF creature 案例对比“硬表面角色”和“有机角色”的差别。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照。难度 5，定位：进阶样本。 学习说明： 一个固定视角的程序人体雕塑 shader。它用 capsule、圆角盒、smooth…

**独特亮点**

有机 SDF 可用 tapered capsule 与 smooth min 做柔和肢体过渡。；固定镜头作品可以大量手调局部矩阵，不必追求通用骨骼系统。；头发不一定逐根建模，可用整体体积 + 高频噪声高光表达发丝。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#610 Mike / 高质量的 SDF 角色建模案例、#203 DULL SKULL - Prologue / SDF 骷髅头解剖练习、#780 ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader、#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International。
- 场景针对单一视角建模，换角度可能露出未建全的结构。

### #203 DULL SKULL - Prologue / SDF 骷髅头解剖练习

- 原站：https://www.shadertoy.com/view/4XsfDs
- 深读：[doc](../../../01-深读源文档/逐篇分析/4XsfDs-DULL_SKULL_-_Prologue.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照、SDF_Raymarching、色调映射、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF 骷髅头解剖练习。它把头骨拆成 ellipsoid、capsule、hollow sphere 和 smooth boolean 切割，重点展示如何用简单线性代数和布尔操作塑造眼窝、颧骨、鼻腔、下颌和牙齿，再用 fresnel/雾突出形体。

**做法拆解**

### 当前代码阅读 Image + Common。Common 提供 iq 风格 SDF primitive：sphere、ellipsoid、rounded box、capsule、hollow sphere、smooth min/max、polar repetition 和 GetRayDir。Image 的 map 只聚焦骷髅头：Transform 随时间摆动头骨，随后用 ellipsoid 建头部大形，用 smooth subtraction/union 切出底部、额头、太阳穴、上颌、颧骨、鼻孔、下颌、眼窝和牙齿。 牙齿用 pModPolar(..., 32.0) 做环向重复，眼球作为单独 material id。RM 最多 32 步，calcNormal 用四面体采样减少 map 调用。最终 shading 非常克制：命中后主要是 pow(1.0 + dot(rd,n), 2.0) 的 fresnel，眼睛加亮，远处混白雾并做 gamma。 ### 教学拆解建议 - 标签建议：SDF 角色雕刻、解剖分块、smooth boolean、polar repetition、头骨、牙齿重复。 - 手册中应把头骨拆成“脑颅、面中部、颌骨、孔洞、牙齿”五类 SDF 操作讲。 - 可与材质型骷髅 shader 区分：本条主要教形体建模，不教骨质 PBR。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。 学习说明： 一个 S…

**独特亮点**

角色头骨这种复杂形体可以先按解剖部位拆分，再用 smooth min/max 逐块组合。；牙齿等环形重复结构适合 polar repetition，不需要逐个建模。；先做单色 fresnel 版本有利于检查 SDF 形体，不被材质掩盖。；四面体法线适合这种 map 很重的雕刻 shader。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader、#780 ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader、#610 Mike / 高质量的 SDF 角色建模案例、#182 [SH18] Woman / 固定视角的程序人体雕塑 shader

**边界与注意**

- 这是特定骷髅雕刻，不是通用人体骨骼库。
- 视觉很依赖手调参数和固定相机，移动过大容易暴露简化。
- 只有简单 fresnel/雾，没有完整 AO、阴影或材质层。

### #273 Cubic Dispersal / 动态递归细分立方阵列 shader

- 原站：https://www.shadertoy.com/view/fldXWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/fldXWS-Cubic_Dispersal.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_interactive_note）
- 技术标签：体素、网格遍历与离散空间、半透明、次表面散射与有机材质、Hash、随机、噪声与 fBM、SDF_Raymarching、体素_网格遍历、Hash_随机、法线_阴影_AO、次表面散射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

动态递归细分立方阵列 shader。它在片元中用 subdiv() 递归切分平面区域，再把每个 cell 挤出成不同高度和颜色的 box SDF，用 raymarch、AO、specular 与简化次表面散射渲染出彩色积木地表。

**做法拆解**

### 当前代码阅读 这是 single image pass。核心不是传统网格细分，而是在 shader 内递归切分 2D 区域，然后把切分结果挤出成 3D box SDF 进行 raymarch。 关键路径： - subdiv(vec2 p, float seed) 从一个大矩形范围开始，按时间变化的 hash/sin 分割线递归切分区域，返回当前点所在 cell 的 center、dim、id 和面积。 - ebox() 是 IQ 风格 box SDF，用于圆角立方块距离。 - map(vec3 p) 调用 subdiv(p.xz, seed) 找到当前横截面 cell，再把 cell 的尺寸、id、时间扰动转成一组 box 距离和材质 id。 - dibox() 根据 ray direction 估计当前 box cell 的可跳步距离，是减少细分阵列 marching 成本的关键。 - norm() 对 map() 做中心差分获取法线。 - mainImage() 建相机、处理 iMouse 交互旋转、执行最多 STEPS = 164 次 raymarch，然后用 palette、diffuse、specular、AO 和简化 SSS 进行上色。 这个 shader 的学习重点是“对每个查询点动态算它属于哪个递归 cell”，而不是保存 subdivision 结果。它非常适合作为 procedural city / voxel field / recursive layout 的形态参考。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---…

**独特亮点**

不需要保存 subdivision 树；对每个采样点重新遍历 split 规则，就能得到稳定 cell id 和尺寸。；用 cell 体积、id 或 hash 控制颜色和高度，可以快速生成程序城市、方块地形或抽象数据地貌。；对规则 box 阵列可加入 dibox() 这类 ray-to-cell-boundary 跳步估计，减少无效小步 raymarch。；鼠标交互只控制相机，不影响核心生成逻辑，便于把效果改成固定视角展示。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#154 Dolphin / 无模型的程序化海豚 shader、#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#280 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr...、#351 Maze Lattice / 迷宫 lattice 的表面化版本

**边界与注意**

- 代码注释中说明优化不多，STEPS = 164 对较弱设备可能偏重。
- 交互视角依赖 iMouse，本批只验证默认视角截图。
- 递归切分靠时间驱动，若用于静态设计资产，需要固定 iTime 或抽出 seed。

### #351 Maze Lattice / 迷宫 lattice 的表面化版本

- 原站：https://www.shadertoy.com/view/llGGzh
- 深读：[doc](../../../01-深读源文档/逐篇分析/llGGzh-Maze_Lattice.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期、Hash、随机、噪声与 fBM、SDF_Raymarching、色调映射、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个迷宫 lattice 的表面化版本。它用极简随机方管 distance field 生成三维迷宫，再用边缘检测、hex Truchet 贴面、bump 和反射把结构包装成复杂纹理空间。

**做法拆解**

### 当前代码阅读 单 Image pass。map 来自 Fizzer 的 maze-like lattice 思路：空间按 cube 分块，使用最近 cube face 推导对应 octahedron 的唯一 ID，再把这个 ID hash 成随机数，决定每个 cell 中方形管道沿 x/y/z 哪个方向摆放。距离函数只需 max(p.x,p.y)-.2 一类表达式，就能得到无限迷宫格结构。 trace 做 72 步 raymarch，refTrace 用更少步数给反射使用。normal 同时做边缘检测：先用较大 epsilon 在六个方向测 distance 与中心 distance 的二阶差异，得到 sharp edge；再计算曲率，把内凹边去掉；最后用较小 epsilon 重新求精确法线。 表面纹理由 hexTruchet 生成。texFaces 根据主法线轴选择 2D 投影面，把 hex Truchet、2D noise 和蓝红配色贴到平面；texEdges 给边缘使用更亮更硬的材质。bumpMap 和 bumpMap2 分别给面和边做函数式 bump。主函数再叠加软阴影、AO、镜面、一次低成本反射、雾化背景和 vignette。 ### 教学拆解建议 - 标签建议：maze lattice、cell hash、axis-aligned tube、edge detection、hex Truchet、procedural bump、cheap reflection。 - 手册中建议拆成“拓扑生成”和“表面包装”两张图。 - 可对比纯 SDF 结构条目，说明同样的几何复杂度如何被材质层次放大。 ### …

**独特亮点**

重复 cell 的随机朝向可以只由 cell ID hash 决定，不需要存储拓扑。；法线采样时顺便算二阶差异，是 shader 中做几何边缘描边的实用方法。；对 cuboid/管状结构，用主法线轴选择 2D 投影面可以稳定贴程序纹理。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...、#547 Oldschool Tube / 圆柱映射的旧派隧道 shader、#31 Hologram Boxes / 全息沙盘式 raymarch 场景、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

**边界与注意**

- 边缘检测和 bump 都要额外 distance/function tap，成本不低。
- 反射是短步近似，主要增加质感，不是严格几何可见性。

### #434 Puffy / SDF 河豚角色 shader

- 原站：https://www.shadertoy.com/view/ltdyDl
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltdyDl-Puffy.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：水体与海面、大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制、SDF_Raymarching、鼠标、音乐 FFT、Sound Pass 合成声音、Bloom_Glow
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个 SDF 河豚角色 shader。它用平滑布尔组合身体、刺、眼睛、嘴、鳍和尾巴，并用全局命中标志驱动局部配色，最后混合水下分形雾和反射 glow。

**做法拆解**

### 当前代码阅读 单 Image pass，是一套完整 SDF 角色建模和水下背景。代码使用大量全局变量保存眼睛、嘴、鳍、尾巴、膨胀程度、光照方向和动画状态。 建模由多个函数组成。body 是变形椭球主体，会随 puff 膨胀；thorns 在身体上生成刺状 displacement；skin 用分形迭代给表皮细小起伏。finn、finns、tail 分别用扇形/薄片距离函数和时间旋转做鱼鳍和尾巴摆动。 眼睛和嘴是局部 SDF。mouth(p) 用 dir_mouth 对齐到嘴方向，再用椭圆距离和 max(-p.x, mo) 切出嘴部凹陷。eye 是小球，color_eyes 再在眼睛局部坐标中画瞳孔和高光。 de(p) 是总距离函数。它先做身体摆动旋转，再计算各部件距离，用 smin/smax 平滑合并身体、眼睛、鳍、尾和嘴。函数还设置 heye/hmouth/hfinns/htail 等命中标志，供颜色函数按部位切换材质。 背景 fractal(p) 是水下分形雾。march 最多 80 步，命中后求 normal、阴影、反射方向和部位颜色；未命中或反射部分混合水色 glow、分形背景和沿路近表面积累 v。相机默认围绕鱼缓慢运动，鼠标可控制观察方向。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：水体与海面、大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制。难度 5，定位：核心样本。 学习说明： 一个 SDF 河豚角色 shader。它用平滑布尔组合身体、刺、眼睛、嘴、鳍和尾巴，并用全局命…

**独特亮点**

角色 SDF 可以在距离函数里同时记录“哪个部件命中”，让材质函数不用重新判断所有形状。；smin/smax 组合适合把生物部件柔和接入主体，避免硬拼接。；水下氛围可通过命中前的近表面积累和背景分形共同营造。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#314 Fish swimming / 用骨架式 SDF 建模的游鱼 shader、#41 Splitting DNA / 原子级 DNA 双螺旋 SDF shader、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...

**边界与注意**

- 角色细节大量依赖经验形变和全局变量，拆改成本较高。
- 本地截图中主体偏小，细节需要较大窗口或不同时间点更容易观察。

### #736 Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示

- 原站：https://www.shadertoy.com/view/wdGXzK
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdGXzK-Wait.._what_CyberTruck_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、大型场景组织、材质 ID、模块化与镜头、曲线_线段距离、SDF_Raymarching、色调映射、Value_Perlin_Simplex 噪声、反射_折射_Fresnel
- Pass/Input：pass common 1，image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个手工 SDF 建模的 Cybertruck 霓虹展示。车身由大量平面裁切和材质 ID 组成，轮胎与内饰单独建模，玻璃命中后再追踪车舱；音乐驱动的霓虹线段作为移动光源和反射源，在粉紫色地面与车身上制造赛博舞台效果。

**做法拆解**

### 当前代码阅读 代码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并带一个 SoundCloud musicstream。Common 放基础 SDF、噪声、线段距离、ACES tone mapping 等工具。Image 是主要内容：sdCar 用大量平面半空间和 smooth boolean 手工切出 Cybertruck 的楔形车身、玻璃、车斗百叶、灯、门缝、把手和轮拱；sdWheel 单独建模轮胎、胎纹和 7 辐轮毂。 GetDist 在车身、轮子和地面之间取最近距离，并可用多层 smooth noise 给地面做位移。玻璃材质比较特殊：命中玻璃后 RenderCab 会再次 raymarch 车舱内部，包含座椅、中控、屏幕等简化 SDF。霓虹光束由 beamStart/beamEnd 两点线段构成，颜色和位置按时间/音乐节奏跳变；材质里通过 TubeInfo 计算表面对光束和反射光束的距离，得到霓虹高光。最后加头灯、尾灯、体积线束、ACES 和暗角。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：进阶样本。 学习说明： 一个手工 SDF 建模的 Cybertruck 霓虹展示。车身由大量平面裁切和材质 ID 组成，轮胎与内饰单独建模，玻璃命中后再追踪车舱；音乐驱动的霓虹线段作为移动光源和反…

**独特亮点**

低多边形硬表面物体适合用半空间平面组合，尤其是 Cybertruck 这种棱角车身。；对玻璃/窗口可以二次 raymarch 内部空间，比一次性把内外全部合并更容易调。；移动霓虹线段可同时作为可见光束、表面高光和反射源。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#823 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫、#248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader

**边界与注意**

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 手工半空间参数很多，形体复用成本高，但作为复杂 SDF 建模案例很有价值。

### #770 Echeveria / SDF 多肉植物生成器

- 原站：https://www.shadertoy.com/view/wlVGRz
- 深读：[doc](../../../01-深读源文档/逐篇分析/wlVGRz-Echeveria.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、抗锯齿、Bloom_Glow、色调映射、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF 多肉植物生成器。它先定义单片弯曲叶子的距离场，再用极坐标螺旋 cell 把叶片复制成莲座，并通过 AO、软阴影和 Fresnel 塑造肉质叶片。

**做法拆解**

### 当前代码阅读 单 Image pass，主体是 raymarch 的程序化植物模型。leaf(p, uv) 描述单片叶子：先按角度旋转 p.xz，再按半径参数调节宽度；叶片由两个相对平面、弧形轮廓和 smax 平滑组合得到，颜色在深绿和紫色之间按局部形状变化。 bloom(p) 负责把单片叶子排成莲座。它先用包围球和顶部平面做早退出；默认使用 cc=vec2(5,8) 作为分布参数，鼠标按下时可以从鼠标位置取整修改。aa=atan(cc.x/cc.y) 和 r=2π/sqrt(cc.x^2+cc.y^2) 定义螺旋角步长，随后把空间转成极坐标 cell，并检查邻近 cell 的叶片距离，取最小值作为整株植物距离场。 Raymarch 最多 100 步，相机位于 (0.5,7.4,-8.7)*.9，看向 (0,-1.4,0)。源码里有一个 lightingPass 标记：普通 march 时可以用包围体快速返回，计算 normal/AO/shadow 时则强制完整 map，避免阴影和法线被 early-out 破坏。 光照使用四面体法线、IQ soft shadow、5 次采样 AO、环境光、漫反射、背光、Fresnel 和高光，最后 gamma 校正。这个组合让叶片虽然是 SDF 几何，却能呈现柔软植物的体积感。 ### 教学拆解建议 - 标签建议：procedural plant、phyllotaxis、leaf SDF、polar cell、early-out bounds、lighting pass。 - 手册中建议画出 single leaf -> polar spiral cell -> neig…

**独特亮点**

植物叶序可以用极坐标 cell 和角步长控制，而不必逐片手写位置。；lightingPass 这类标记适合区分主 raymarch 的快速包围体和法线/阴影阶段的精确距离。；单片叶子的颜色可由局部距离场参数驱动，几何和材质同步变化。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#152 Bender / 教育用途的 SDF 卡通角色建模示例、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader

**边界与注意**

- 叶片数量和排列由少数经验参数控制，不是植物学精确模拟。
- 鼠标交互参数在本地截图中没有系统验证。

### #771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader

- 原站：https://www.shadertoy.com/view/wlVSDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/wlVSDK-Danger_Noodle.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、鼠标、音乐 FFT、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input cubemap 2，musicstream 2；预览 完整可预览

**为什么读它**

一个纯 SDF 建模的近景蛇头 shader。它用平滑距离场组合身体、头部、眼睛和舌头，用程序化鳞片纹理改变表面细节，再通过曲率法线、环境反射和绿色材质渐变渲染出湿润的爬行动物皮肤。

**做法拆解**

### 当前代码阅读 这是 SDF 生物建模。sdBody 负责弯曲身体和颈部过渡，sdHead 通过拉伸球体、平滑并集/差集塑造头部体块，sdTongue 也作为距离场参与但截图里不突出。GetDist 把舌头、头、身体合并，RayMarch 做标准距离场步进，GetNormalAndCurvature 通过四点采样同时估算法线和曲率。 鳞片是重要部分。Scales/ScaleTex 在 UV 空间生成重叠鳞片图案，身体和头部根据不同区域把鳞片高度加入距离/材质。GetMat/Material 再根据最近部位区分舌头、头、身体、眼睛等材质，并用曲率、环境 cubemap 和颜色渐变完成湿润表皮。鼠标控制视角，音频通道主要用于增强全屏观看时的氛围。 ### 教学拆解建议 - 可补“鳞片 UV -> 距离扰动 -> 材质 id”的图解。 - 前端源码重点跳转 ScaleTex()、sdBody()、sdHead()、Material()。 - 交互预览应提示鼠标视角和舌头动画，单帧截图不能覆盖完整行为。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。 学习说明： 一个纯 SDF 建模的近景蛇头 shader。它用平滑距离场组合身体、头部、眼睛和舌头，用程序化鳞片纹理改变表面细节，再通过曲率法线、环境反射和绿色材质渐变渲染出湿润的爬行动物皮肤。 学习要点： - 蛇身由沿 z 弯曲的管状 SDF 建立，接近表面时把身体鳞片高度反…

**独特亮点**

生物头部可由拉伸球体和平滑布尔组合建立基础体块。；鳞片可以在局部 UV 中生成，再反馈到距离/材质，而不是依赖贴图模型。；曲率估计能帮助鳞片和头部边缘获得更自然的高光。；鼠标视角适合近景 SDF 生物展示，能突出建模连续性。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#614 GCLH [Commented] / 注释友好的 SDF 地砖 + DNA helix raymar...、#610 Mike / 高质量的 SDF 角色建模案例、#472 Bacterium / 显微镜风格 SDF 细菌场景

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 该 shader 使用了明确的生物题材，后续分类应标记 reptile / creature close-up / SDF scales。
- 本地截图没有覆盖舌头和动态视角，完整效果仍需交互复看。

### #780 ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader

- 原站：https://www.shadertoy.com/view/wsGczG
- 深读：[doc](../../../01-深读源文档/逐篇分析/wsGczG-ED-209.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照、SDF_Raymarching、分形_空间折叠、法线_阴影_AO、PBR_BRDF、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 手工建模的 ED-209 机器人 shader。它由圆角盒、胶囊、圆柱和局部旋转拼出头罩、枪臂、腰部、腿和脚掌，并用简单步行动画、开火冲击、阴影和金属高光还原《机械战警》里的机甲形象。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的 SDF 角色建模。源码定义了大量 primitive：圆角盒、三棱柱、圆柱、胶囊、圆锥、八边形等。headSphere、headVisor、gunPod、toe、foot、waist 等函数分别构造机器人头罩、枪舱、脚趾、脚掌和躯干，最后通过 map 合成整体距离场和材质信息。 动画参数集中在 edWalk、edShoot、legWalkAngle、edZ 和 fireShock。腿部角度、机器人前后位置和开火冲击都由这些时间函数控制。getSceneColor 做 120 步 raymarch，命中后用法线、AO、软阴影、Fresnel、specular 和雾化合成金属感。它不是导入模型，而是把一个知名机甲逐零件用 SDF 搭出来。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照。难度 5，定位：进阶样本。 学习说明： 一个用 SDF 手工建模的 ED-209 机器人 shader。它由圆角盒、胶囊、圆柱和局部旋转拼出头罩、枪臂、腰部、腿和脚掌，并用简单步行动画、开火冲击、阴影和金属高光还原《机械战警》里的机甲形象。 学习要点： - 硬表面角色可以按部件函数拆分，每个函数返回距离和材质。 - 圆角盒、胶囊和 capped cylinder 是机械关节/炮管的基础组合。 - 复杂角色建模时，先稳定 silhouette，再用小凹槽和面板补机械细节。 - MarchData 这类结构可同时携带距…

**独特亮点**

硬表面角色可以按部件函数拆分，每个函数返回距离和材质。；圆角盒、胶囊和 capped cylinder 是机械关节/炮管的基础组合。；复杂角色建模时，先稳定 silhouette，再用小凹槽和面板补机械细节。；MarchData 这类结构可同时携带距离、颜色和 specular 参数。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#203 DULL SKULL - Prologue / SDF 骷髅头解剖练习、#610 Mike / 高质量的 SDF 角色建模案例、#248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader、#182 [SH18] Woman / 固定视角的程序人体雕塑 shader

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0；同时题材是电影角色同人，公开再利用要谨慎。
- 它是固定角色的手写 SDF，不是通用机器人生成器。
- 暗场景让部分背面和腿部细节在截图中不明显。

### #32 Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须...

- 原站：https://www.shadertoy.com/view/3tXXRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tXXRn-Tentacle_Object.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_failed）
- 技术标签：半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO、次表面散射
- Pass/Input：pass common 1，image 1；input texture 1，volume 1；预览 完整可预览

**为什么读它**

一个基于 spherical Fibonacci 点分布的有机触须物体 shader。它把球面方向映射到均匀采样点，沿这些方向长出交替长度的触须和末端球体，再用扭转、bump 法线和假次表面背光塑造旋转的生物状形体。

**做法拆解**

### 当前代码阅读 Common pass 实现了 inverseSF，来自 spherical Fibonacci mapping 论文，用于把球面方向映射到均匀分布的 Fibonacci 点。Image pass 的 dist(p) 先按半径相关旋转扭动空间，再用 inverseSF(normalize(p), precis, q) 找到最近的球面采样点，以此决定触须方向和 ID。 触须长度按 Fibonacci 点 ID 交替变化，smax 用来把触须主体和中心体连接，末端球体则用未旋转采样空间保持圆形。bump(p) 从体积/纹理通道取 fbm 细节，只在法线估计时加入，使表面有细小纹理但不会干扰主要 SDF marching。render 先与包围球相交，再在球内 raymarch，最后用假背光、中心体遮挡、AO、蓝绿条纹和黄色末端高光着色。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。 学习说明： 一个基于 spherical Fibonacci 点分布的有机触须物体 shader。它把球面方向映射到均匀采样点，沿这些方向长出交替长度的触须和末端球体，再用扭转、bump 法线和假次表面背光塑造旋转的生物状形体。 学习要点： - Spherical Fibonacci 点适合在球面上均匀放置触须、刺、毛发或采样方向。 - 主 SDF 和法线专用 bump 场分开，可以保留稳定 marching，又得到细节表面…

**独特亮点**

Spherical Fibonacci 点适合在球面上均匀放置触须、刺、毛发或采样方向。；主 SDF 和法线专用 bump 场分开，可以保留稳定 marching，又得到细节表面。；包围球裁剪能减少复杂有机体 raymarch 的无效步进。；末端球用未旋转空间采样，可避免触须旋转时球形被拉扯。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#715 Flying Centipede / 单 pass 程序生物 shader、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#610 Mike / 高质量的 SDF 角色建模案例、#154 Dolphin / 无模型的程序化海豚 shader

**边界与注意**

- 历史本地预览失败，原因是旧渲染链路对 textureLod(iChannel0, vec3, lod) 这类 volume 采样不兼容；当前学习价值主要来自源码结构。
- 源码没有提供当前截图可验证的视觉结果，本报告主要基于代码理解。
- 未在源码中看到明确许可声明。

### #187 Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景

- 原站：https://www.shadertoy.com/view/4tl3RM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tl3RM-Robin_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：音频、鼠标、键盘与交互控制、法线、阴影、AO 与基础光照、曲线_线段距离、SDF_Raymarching、Cubemap、Sound Pass 合成声音、纹理采样、抗锯齿
- Pass/Input：pass image 1，sound 1；input cubemap 2，texture 2；预览 完整可预览

**为什么读它**

一个用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景。它把鸟的身体、翅膀、鸟嘴、腿和木桩拆成距离场部件，用环境光、太阳光、阴影和后期调色做出柔和的冬日角色画面。

**做法拆解**

### 当前代码阅读 Image pass 用 SDF 拼出完整场景。Map 中组合了球体、圆柱、线段、圆角盒和 smooth min：身体、头、翅膀、尾巴、鸟嘴、腿、脚趾和木桩都是距离场组件。Colour 根据命中的部位给不同材质色，DoLighting 叠加太阳光、cubemap 环境光、specular 和阴影。 Scene 使用 raymarch 和逐步 alpha 累积来获得柔和边缘。Sound pass 也不是占位：TweetVolume 和 Tweet 合成多段鸣叫，mainSound 再混入背景声，让这个 shader 同时包含画面和声音的完整小场景。 ### 教学拆解建议 - 教学书中放入“procedural character scene”章节，和纯几何 SDF、纯 Sound pass 分开讲。 - 可补“动画状态如何同时驱动 SDF 造型和声音包络”的示意。 - 前端标签建议补 sdf-character、sound-pass-scene、soft-sphere-tracing、noncommercial-license。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：音频、鼠标、键盘与交互控制、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景。它把鸟的身体、翅膀、鸟嘴、腿和木桩拆成距离场部件，用环境光、太阳光、阴影和后期调色做出柔和的冬日角色画面。 学习要点： - 小型生物/角色可用基本 SDF p…

**独特亮点**

小型生物/角色可用基本 SDF primitive 分部件拼装，再用 smooth min 消除硬连接。；材质色可由 Map 返回的对象 id/部位信息驱动，不需要纹理。；简单 cubemap 环境光能明显提升 SDF 角色的体积可信度。；Shadertoy 的 Sound pass 可以为场景补充节奏和情绪，不必只做视觉。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#770 Echeveria / SDF 多肉植物生成器、#472 Bacterium / 显微镜风格 SDF 细菌场景、#546 Abstract Corridor / 抽象破碎隧道 raymarch

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0。
- 模型是手调 SDF 结构，扩展到其他姿态或动画需要大量重新建模。
- 声音合成和画面共享部分函数，移植时要注意 pass 之间的依赖。

### #309 Truchet Tentacles / 3D Truchet 管道场景

- 原站：https://www.shadertoy.com/view/ldfGWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldfGWn-Truchet_Tentacles.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、Cubemap、Bloom_Glow、Hash_随机、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个 3D Truchet 管道场景。shader 把二维 Truchet 弧推广到立方体单元中的三向管线，并用随机翻转/交换让单元格连续变化；raymarch 命中后叠加 AO、视线高光、空间渐变色和 cubemap 反射，形成闪亮的触手迷宫。

**做法拆解**

### 当前代码阅读 这是单 Image pass SDF raymarch，并带 VR 入口。truchetarc 在单元格里定义一个超椭圆截面的四分之一圆弧管，truchetcell 把三个方向的弧组合成一个 3D Truchet cell。distfunc 对世界坐标取 fract/floor，用 cell id 的随机值在 8 种翻转/交换方式中选择一种，使相邻格子中管道方向随机变化。 raymarch 最多 64 步，命中后用有限差分 gradient 算 normal。AO 近似来自迭代步数，正对视线的高光来自 pow(dot(normal,-ray_dir),2)，管体颜色由 cos(ray_pos/2) 给出空间渐变，再用 cubemap 对反射方向采样，叠加少量环境光。相机沿着正弦路径穿过这个 3D tiling。 ### 教学拆解建议 - 标签建议：3D Truchet、superquadric 管道、随机 cell 朝向、cubemap 反射、VR 入口、轻量 SDF。 - 教学中应把它和复杂装饰版 Truchet 区分，作为最小可理解版本。 - 可加入练习：替换 8 种朝向或调整 SuperQuadPower 观察管道截面变化。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：2D 形状函数、mask 与抗锯齿、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个 3D Truchet 管道场景。shader 把二维 Truchet 弧推广到立方体单元中的…

**独特亮点**

2D Truchet 的核心是“单元内连接规则”，推广到 3D 时可以让三组弧在 xyz 方向互换。；用 8 种坐标翻转/交换选择随机 cell orientation，是保持结构多样性的简单方法。；金属管线场景只需少量 cubemap 反射，就能明显增加材质感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#744 Abandoned Construction / 程序化 herringbone 建筑场景 shader、#537 Neon World / 重复 SDF 构建的霓虹通道 shader

**边界与注意**

- 依赖 cubemap 资源；未见明确授权条款，先作为个人理解和技术索引资料保留。
- SDF cell 随机连接并不保证从所有视角都没有视觉穿插。

### #314 Fish swimming / 用骨架式 SDF 建模的游鱼 shader

- 原站：https://www.shadertoy.com/view/ldj3Dm
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldj3Dm-Fish_swimming.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：水体与海面、大型场景组织、材质 ID、模块化与镜头、高度场追踪、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个用骨架式 SDF 建模的游鱼 shader。鱼身由随时间摆动的分段中心线和半径函数生成，鳍、尾、嘴和纹理再作为局部 SDF 与材质层叠加；场景同时包含纹理海底、水面焦散、雾和水下镜头扰动，形成完整的水下游动效果。

**做法拆解**

### 当前代码阅读 单 Image pass。sdFish 是核心：它把鱼看成一条由 7 段骨架组成的弯曲中心线。每段根据 fishTime 计算摆动角度，点到骨架段的最近距离决定身体主干半径；半径沿身体参数 h 改变，头部、腹部和尾部自然收缩。 鳍和尾巴不是贴图，而是额外的薄 SDF：代码根据第二段骨架方向构造局部坐标，做两个侧鳍，再用 smooth min 融合到身体。鱼嘴用负形状切出，背鳍用 smoothstep 和高频正弦控制轮廓。sdSeaBed 用多张噪声/纹理高度生成海底，map 在鱼和海底之间取最近距离，并把材质 id、身体参数传给着色。 相机跟随 fishPos，鱼位置沿 z 前进；屏幕射线还有水下扰动。着色部分针对鱼体、海底、水面泡沫/焦散和雾分别处理。 ### 教学拆解建议 - 教学书中标注 restricted，只讲骨架式 SDF 生物建模和材质参数传递。 - 可和 Realistic Eye、Snail、Happy Jumping 对照，整理程序生物建模专题。 - 前端标签建议增加 restricted、skeleton-sdf、procedural-creature、underwater-lighting。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：水体与海面、大型场景组织、材质 ID、模块化与镜头。难度 4，定位：核心样本。 学习说明： 一个用骨架式 SDF 建模的游鱼 shader。鱼身由随时间摆动的分段中心线和半径函数生成，鳍、尾、嘴和纹理再作为局部 SDF 与材质层叠加；场…

**独特亮点**

生物体可以先建一条动态骨架，再用“点到骨架段距离 + 半径函数”生成主体。；身体参数 h 可以同时驱动半径、纹理、颜色和局部附属结构。；鱼鳍这类薄片结构适合在局部坐标中用 box/ellipsoid SDF 近似。；相机跟随目标位置，加一点屏幕扰动，就能强化水下运动感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#434 Puffy / SDF 河豚角色 shader、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#610 Mike / 高质量的 SDF 角色建模案例、#154 Dolphin / 无模型的程序化海豚 shader

**边界与注意**

- 源码声明了严格限制，包括不能分发、商用、再托管或用于训练 AI 模型；这里仅作为本地理解笔记记录。
- 鱼的拓扑和参数是手工定制的，不是通用鱼类生成器。
- 纹理、水下焦散和材质依赖多通道资源，迁移需要保留资源映射。

### #423 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader

- 原站：https://www.shadertoy.com/view/lt2fD3
- 深读：[doc](../../../01-深读源文档/逐篇分析/lt2fD3-Kirby_Jump.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照、SDF_Raymarching、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯代码建模的 Kirby 角色 SDF shader。它用球、拉伸椭球、smooth min 和 smooth max 拼出身体、手、鞋、嘴和舌头，再用 AO、阴影、反弹光和星星背景构成一张跳跃角色静帧。

**做法拆解**

### 当前代码阅读 sceneDist 用基本 SDF 拼角色：shoesDist 处理两只红鞋，主体是球，左右手臂是拉伸椭球，嘴巴通过 smax 从身体里裁掉一块，舌头再用小球/椭球加回。smin 让身体、手臂和舌头连接柔和，smax 用于切割嘴部。 主渲染做 80 步 raymarch，命中后用 sceneNorm 求法线，向灯光方向追 shadow ray，并计算 ambient occlusion。材质通过命中位置和 shoesDist 判断皮肤、鞋、嘴、舌头和地面；背景用粉色渐变与 starShape 画出星星，地面有柔和阴影和反弹绿光。 ### 教学拆解建议 - 教学书中和 Smiley Tutorial、Robin 对照：2D 表情、SDF 卡通角色、完整 SDF 生物场景。 - 可补“smin 软连接 vs smax 软切割”的角色造型示意。 - 前端标签建议补 sdf-cartoon-character、smooth-boolean-modeling、ip-reference。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。 学习说明： 一个纯代码建模的 Kirby 角色 SDF shader。它用球、拉伸椭球、smooth min 和 smooth max 拼出身体、手、鞋、嘴和舌头，再用 AO、阴影、反弹光和星星背景构成一张跳跃角色静帧。 学习要点： - 卡通角色可以用少量 SDF primitiv…

**独特亮点**

卡通角色可以用少量 SDF primitive 加 smooth min/smooth max 完成。；嘴巴这类凹形细节适合用 smooth max 从主体中裁切。；shoesDist 既可参与几何，也可在着色阶段作为材质 mask。；背景星星和地面软阴影能显著提升角色完成度。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#152 Bender / 教育用途的 SDF 卡通角色建模示例、#770 Echeveria / SDF 多肉植物生成器、#881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

**边界与注意**

- Kirby 是 Nintendo 既有角色，本地理解可以，公开复用需注意 IP。
- 作者说明“只为这张构图和光照建模”，模型不具备通用动画骨架。
- 未在源码中看到明确许可声明。

### #472 Bacterium / 显微镜风格 SDF 细菌场景

- 原站：https://www.shadertoy.com/view/MdBSDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdBSDt-Bacterium.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、Cubemap、纹理采样、抗锯齿、分形_空间折叠
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Bacterium 是一个显微镜风格 SDF 细菌场景。它用重复胶囊体和带刺球体构造生物阵列，用三平面纹理与 bump map 塑造绿色半透明质感，并在 raymarch 中记录候选交点改善抗锯齿。适合学习 SDF 生物体、空间重复、无 UV 纹理贴附和 raymarch AA。

**做法拆解**

### 当前代码阅读 单 Image pass，使用一张 texture 做三平面/立方体式表面纹理和 bump。spikedBall 用空间重复和角度重复 rep 生成带刺球体；capsules 在 4 单位网格中重复胶囊体，并按 cell id 和时间旋转，制造漂浮细菌阵列。map 取 spiked ball 和 capsule 的最小距离。 normal 对距离场做差分；cubeMap 根据法线权重采样 p.yz/p.xz/p.xy 三个平面，得到没有 UV 的表面纹理；bumpMap 再从纹理梯度扰动法线。shade 在绿色和黄色之间按纹理值混色，并用视角项强调边缘亮度，远距离用 exp(-.008*t*t) 衰减。 mainImage 的 raymarch 部分实现了 eiffie 风格的抗锯齿辅助：在 march 过程中记录几个可能越过细薄结构的位置到 stack，命中后用这些候选点重新混合 shading，减轻小物体边缘闪烁和锯齿。 ### 教学拆解建议 - 抽一页“胶囊 SDF -> 重复细菌群 -> 三平面 bump”的步骤图。 - 记录 eiffie AA 方法与普通 supersampling 的差别。 - 与 Larval 区分：Bacterium 是具体生物形体阵列，Larval 是 KIFS 抽象有机分形。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习…

**独特亮点**

胶囊体是细菌、虫体、管状生物的基础 SDF。；对角度做 mod 可以快速生成放射状刺结构。；三平面 texture 采样适合给程序几何增加表面细节。；用 texture 梯度扰动法线，可以在低几何复杂度下增加有机质感。；raymarch 过程中保存边缘候选点，有助于给细小重复结构做抗锯齿。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#614 GCLH [Commented] / 注释友好的 SDF 地砖 + DNA helix raymar...、#610 Mike / 高质量的 SDF 角色建模案例、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#189 Steel Lattice / raymarched 钢铁晶格通道

**边界与注意**

- 物体之间没有碰撞避让，源码注释也说明 collision avoidance 仍需改进。
- 生物运动主要是 cell 内旋转，不是真实流体或粒子模拟。
- 源码没有明确整体许可证标记，后续复用应保留来源链接。

### #526 Entangled Vines / Log-bisection 藤蔓穿行 shader

- 原站：https://www.shadertoy.com/view/MlBSDW
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlBSDW-Entangled_Vines.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input_cc_by_nc_sa_component）
- 技术标签：纹理、Cubemap、视频与外部媒体、云、雾、烟与体积积分、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Log-bisection 藤蔓穿行 shader。它用三组重复圆柱 SDF 和 smooth min 生成交错藤蔓，再用 Nimitz 风格 log-bisection tracing 寻找命中点，结合 tri-planar 纹理 bump、软阴影、AO、暖色调色和假薄雾渲染出昏暗有机隧道。

**做法拆解**

### 当前代码阅读 这是 single image pass，输入 1 张纹理。核心由三部分构成：重复扭曲管线的 SDF、log-bisection tracing、纹理 bump + 雾化后处理。 关键路径： - map(vec3 p) 生成藤蔓结构：分别在 xy、yz、xz 平面用 mod() 构造重复圆柱，再用 sin/cos perturb 扭曲位置，用 sminP() 平滑合并三组管线，并用 p.x*p.y*p.z 加一点整体 bump。 - logBisectTrace() 来自 Nimitz 思路：先用带 log 的步进靠近零点，如果跨过符号再用二分法收敛。它适合这种薄管线/交错结构，能减少普通 sphere tracing 的低效小步。 - tex3D() 对输入纹理做 tri-planar 采样；doBumpMap() 用 12 次纹理采样估计灰度梯度，给无 UV 管线增加细节法线。 - softShadow()、calculateAO()、getNormal() 提供局部阴影、AO 和四点法线估计。 - trigNoise3D() / getMist() 用三角噪声在视线方向采样 4 层假薄雾。 - firePalette() 把灰度映射到黑体/火焰式暖色，最终和 fog/mist 混合出 dusk 气氛。 这个样本适合学习“重复 SDF 管线 + 特殊 tracing + tri-planar 纹理 bump”的组合。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | im…

**独特亮点**

对交错细管结构，普通 sphere tracing 容易慢；log-bisection 可以作为薄结构命中优化参考。；三个正交平面的重复圆柱相互 smooth min，可以快速搭出藤蔓、血管、管网或晶格隧道。；无 UV 的 SDF 管线可用 tri-planar 纹理 + 灰度梯度 bump 获得强表面细节。；少量视线方向噪声采样就能做出可接受的 mist overlay，不必完整体积积分。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#189 Steel Lattice / raymarched 钢铁晶格通道、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...

**边界与注意**

- 源码中 log-bisection tracing 段落标注为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 来源组件，复用时要按限制处理。
- 依赖外部纹理，移植时需要替换材质输入。
- 画面质量依赖暖色后处理和纹理 bump；只抽出 map() 会显得单薄。

### #590 Insect / 固定输入纹理驱动的程序化昆虫动画

- 原站：https://www.shadertoy.com/view/Mss3zM
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mss3zM-Insect.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_failed_restricted_quality_audited）
- 技术标签：地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、大型场景组织、材质 ID、模块化与镜头、曲线_线段距离、高度场追踪、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 3，volume 1；预览 完整可预览

**为什么读它**

一个固定输入纹理驱动的程序化昆虫动画。它用路径函数移动身体，用两段 IK 解出六条腿的脚点和膝部，再把 ellipsoid 身体、眼睛和分段腿的 SDF 平滑合并，配合地形高度场、纹理 bump、软阴影和跟随相机表现一只在地面上行走的生物。

**做法拆解**

### 当前代码阅读 源码明确声明作者保留全部版权，不能分发、不能用于商业或非商业产品，也不能用于训练 AI 模型。这里的整理只作为本地个人理解，不进入训练语料。 技术上它是单 pass 状态无关的程序动画。terrainBase/terrain/terrainD 用纹理噪声生成地面高度和细节。昆虫主体保存在 Monster 结构里：center 是身体位置，mww 是朝向，ne[6] 是六条腿的膝部，f0b[6] 是脚的位置。每帧根据 path(atime) 更新身体中心，再为每条腿按相位计算脚点，通过 solve 两段 IK 求膝关节。 sdMonster 把身体建成 ellipsoid，眼睛用负形状抠出/单独材质，腿由两段 sdSegmentH 组成并与身体 smooth union。命中后按材质区分眼、身体、地形。身体材质使用噪声和 texture bump，地形使用 textureGrad 做带导数的过滤采样；光照包含太阳方向、软阴影、back light、Fresnel、specular、雾和暗角。相机跟随怪物中心并加轻微 shake 和 barrel distortion。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：进阶样本。 学习说明： 一个固定输入纹理驱动的程序化昆虫动画。它用路径函数移动身体，用两段 IK 解出六条腿的脚点和膝部，再把 ellipsoid 身体、眼睛和分段…

**独特亮点**

无状态生物动画可以每帧由时间相位直接解出身体、脚点和 IK，不必保存骨骼状态。；SDF 腿部适合用两段 capsule/segment 与主体 smooth union。；textureGrad 对地面纹理过滤很关键，能减少跟随镜头时的闪烁。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#610 Mike / 高质量的 SDF 角色建模案例、#715 Flying Centipede / 单 pass 程序生物 shader、#744 Abandoned Construction / 程序化 herringbone 建筑场景 shader

**边界与注意**

- 历史本地预览失败，需要用当前 viewer 重新验证 texture、textureGrad、textureLod 与 volume 采样组合。
- 版权限制极强，不能作为训练数据或可复用素材；这里只记录个人学习理解。

### #614 GCLH [Commented] / 注释友好的 SDF 地砖 + DNA helix raymar...

- 原站：https://www.shadertoy.com/view/Mt33W2
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mt33W2-GCLH_Commented_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_commented_tile_dna_raymarch_deep）
- 技术标签：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、Cubemap、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass common 1，image 1；input cubemap 1；预览 完整可预览

**为什么读它**

GCLH [Commented] 是一个注释友好的 SDF 地砖 + DNA helix raymarch 场景。它用 mod 重复圆角盒生成厚地砖，用高度相关旋转生成双螺旋 DNA，再通过路径相机、鱼眼投影、AO、cubemap 环境反射和一次反射追踪组织成红黑地面与橙色太阳环空间。它的学习价值在于代码把每个步骤写得很直白，适合作为从 primitive 到完整场景的桥梁案例。

**做法拆解**

### 当前代码阅读 这是 image + common 结构。common.glsl 中主要是旧版本长注释，真正运行逻辑在 image.glsl。它采样一个 cubemap 作为天空和反射环境。 - GLSL 行数：602 - GLSL 字节数：16469 - 主要函数名：calculateAO, helix, lighting, mainImage, map, normal, path, rnd, rot, rot2, roundBox, rtrace, tile, trace - 关键技术：SDF repeated tiles、DNA helix SDF、raymarching、path camera、fisheye projection、AO、cubemap reflection、single-bounce reflected march、procedural sky halo ### 地砖 SDF tile(p) 先把 xz 空间重复到 1 单位 cell： - p.xz = mod(p.xz, 1.) - 0.5 然后用 roundBox(p, vec3(0.47), 0.019) 生成一个接近占满 cell 的圆角盒。由于 y 方向也参与 box，结果不是无限平面，而是一层有厚度的重复块状地砖。 这种写法比普通 plane 更有教学意义：地面本身就是可 raymarch 的几何块，能产生法线、AO、反射和格缝。 ### DNA helix SDF helix(p) 先对 xz 做 20 单位大重复： - p.xz = mod(p.xz, 20.) - 10. 再按高度旋转横截面： - p.xz *= …

**独特亮点**

教学场景的 map 可以很简单，复杂度放在几个清楚的 primitive 函数里。；DNA/绳索/螺旋结构可用“横截面随高度旋转”的方式构造。；反射不一定要递归多次，一次 rtrace 已能增强地面质感。；Cubemap 同时作为天空和反射源，可以让材质更统一。；注释版 shader 很适合做知识库教材，因为每个公式意图较明确。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#472 Bacterium / 显微镜风格 SDF 细菌场景、#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader

**边界与注意**

- 地砖和 DNA 都是硬 SDF，缺少真实粗糙度、阴影层级和材质参数化。
- 随机 tile 色会随坐标长期变化，作者也提到长时间运行会“run out of color”。
- 天空太阳环来自艺术公式，不是物理大气或光源模型。

### #718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader

- 原站：https://www.shadertoy.com/view/ttVBzd
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttVBzd-Extruded_Truchet_Pattern.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sdf_truchet）
- 技术标签：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、2D SDF 图形、Bloom_Glow、Hash_随机、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

挤出式 Truchet SDF shader。它把 square-grid blobby Truchet 的 2D 距离场通过 opExtrusion 转成有厚度的 3D 结构，再用 raymarch、AO、软阴影、描边和分层配色渲染成插画式瓷砖图案。

**做法拆解**

### 当前代码阅读 这是 single image pass。核心是先定义 2D Truchet SDF，再用 extrusion 转成 3D SDF，最后用 raymarch、AO、soft shadow 和 toon-like coloring 渲染。 关键路径： - hash21() 根据格子坐标随机决定 tile 方向和偏移。 - dist(vec2 p) 和 tr(vec2 p) 生成 2D blobby Truchet 距离场：圆弧、圆点和边界都在这里组织。 - opExtrusion(sdf, pz, h, sf) 把 2D 距离场沿 z 方向挤出，并给侧边/顶面保留一定圆润过渡。 - m(vec3 p) 是场景 map：对网格坐标做旋转/偏移，计算挤出 Truchet、背板、圆形 beacon 等对象。 - 主循环里用 m(o+r*t) 做 sphere tracing，并累积一点 glow。 - 命中后 nr() 做法线，calcAO() 和 softShadow() 给厚度和接触阴影。 - 末端根据对象 id/距离场分层给蓝色地板、金色 face、白色边缘和黑描边上色。 这个样本适合学习“2D 图案如何挤出成可光照 3D 物体”：先保证 2D SDF 清晰，再用 extrusion 和对象 id 处理厚度、顶面、侧面和底面边缘。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - …

**独特亮点**

复杂 3D 装饰图案可以从 2D SDF 开始，先得到稳定局部距离，再统一挤出。；opExtrusion 是把 logo、花纹、tile、字形转成 3D relief 的常用桥接函数。；对象 id 或距离分层对 Truchet 很重要，否则顶面、侧边、地板和标记点会混在一起。；toon-like 描边可用距离场边缘和光照边界叠加实现，不必单独做后处理 pass。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#770 Echeveria / SDF 多肉植物生成器、#280 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr...、#309 Truchet Tentacles / 3D Truchet 管道场景、#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 它是特定 square-grid Truchet，不是通用 SVG/字体挤出器。
- 圆润厚度、描边和配色大量依赖 magic numbers，换图案后需要重新调。

### #801 Echeveria II / 程序化多肉莲座花

- 原站：https://www.shadertoy.com/view/WtGXWm
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtGXWm-Echeveria_II.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照、SDF_Raymarching、Bloom_Glow、Voronoi_Cellular、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化多肉莲座花。它把每片叶子建模为带尖端、厚度和弯曲感的 SDF，再按螺旋植被排列贴到半球表面，通过 Voronoi 叶面纹理、粉色叶尖和环境遮蔽表现出层层叠叠的柔和植物形态。

**做法拆解**

### 当前代码阅读 这个 shader 的核心是把叶片作为 SDF 单元，再用类似 phyllotaxis 的螺旋分布铺在半球上。calcCellData 根据球面角度把空间点映射到螺旋 cell，并在邻近 cell 中寻找最近叶片；bloom 会检查 3x3 邻域，让每个 raymarch 位置都能落到正确叶片。叶片本身在 leaf 中由楔形裁剪、球面切片和长度参数构成，所以看起来像弯曲、有厚度、有尖端的肉质叶。 材质上，calcAlbedo 用叶片 uv 做 Voronoi 斑点、叶尖粉色过渡和暗色边/脉络。光照包含环境光、Fresnel 和可选的 brute-force AO，AO 通过半球方向采样最近遮挡来压出叶片层叠的深度。背景的圆点图案则用屏幕空间 pattern 独立生成。 ### 教学拆解建议 - 标签建议：植物 SDF、phyllotaxis、叶序、邻域 cell 查询、Voronoi 叶面纹理、程序多肉。 - 教学中应把单片叶 SDF、叶序坐标、邻域查询、生长时间四层拆开。 - 可作为“重复实例不靠数组，而靠空间反查最近 cell”的代表案例。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个程序化多肉莲座花。它把每片叶子建模为带尖端、厚度和弯曲感的 SDF，再按螺旋植被排列贴到半球表面，通过 Voronoi 叶面纹理、粉色叶尖和环境遮蔽表现出层层叠叠的柔和植物形态。 学习要点： - 用球面坐标…

**独特亮点**

用球面坐标加 phyllotaxis cell，可以生成自然的花瓣、叶序、松果和种子盘结构。；单片叶子的 SDF 不必复杂，楔形裁剪加球面切片就能形成可信的肉质叶。；对大量重复单元，先把空间点映射到局部 cell，再只检查邻近 cell，能保持 raymarch 成本可控。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#770 Echeveria / SDF 多肉植物生成器、#610 Mike / 高质量的 SDF 角色建模案例、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#472 Bacterium / 显微镜风格 SDF 细菌场景

**边界与注意**

- 这是定制植物模型，不是通用植物生成器；叶序、叶片形态和相机视角绑定得比较紧。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #24 CineShader Lava / 简洁的 CineShader raymarch 模板

- 原站：https://www.shadertoy.com/view/3sySRK
- 深读：[doc](../../../01-深读源文档/逐篇分析/3sySRK-CineShader_Lava.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cineshader_smooth_union_blob_alpha_quality）
- 技术标签：半透明、次表面散射与有机材质、坐标系统、时间驱动与调色、SDF_Raymarching、Hash_随机、法线_阴影_AO、反射_折射_Fresnel、次表面散射、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个简洁的 CineShader raymarch 模板。它用 16 个随时间漂移的球体通过 smooth union 融合成软质 blob，正交 raymarch 得到表面和厚度，再用法线亮度、余弦调色和深度衰减输出可用于合成的彩色熔岩团。

**做法拆解**

### 当前代码阅读 单 Image pass，代码非常短。map 循环 16 次，每次用伪随机相位控制一个移动球体的位置和半径，然后用 opSmoothUnion 把所有球体融合成一个软 blob。射线是正交的：从屏幕平面 z=3 向 -z march。 命中后用四点差分 calcNormal 算法线，颜色由 cos((b + iTime*3.0) + uv.xyx*2.0 + vec3(0,2,4)) 产生随时间变化的彩色带，并乘以深度衰减。alpha 通道记录厚度，注释说明最大厚度是 2m。 ### 教学拆解建议 - 与有机细胞、metaball、液态玻璃 blob 条目建立 smooth union 对照。 - 可补 alpha 厚度输出在合成中的用途说明。 - 前端源码重点跳转 opSmoothUnion()、map()、alpha 输出行。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：半透明、次表面散射与有机材质、坐标系统、时间驱动与调色。难度 2，定位：核心样本。 学习说明： 一个简洁的 CineShader raymarch 模板。它用 16 个随时间漂移的球体通过 smooth union 融合成软质 blob，正交 raymarch 得到表面和厚度，再用法线亮度、余弦调色和深度衰减输出可用于合成的彩色熔岩团。 学习要点： - 标题叫 Lava，但技术主体是 smooth union 软 blob；不要把它当真实熔岩裂缝或热流材质样本。 - 多个随时间漂移的 sphere 通过 opSmooth…

**独特亮点**

多球 smooth union 是生成软体、熔岩、细胞团的基础套路。；正交 raymarch 适合屏幕合成资产和体积贴片。；alpha 输出厚度对后续合成/透明混合很有用。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#154 Dolphin / 无模型的程序化海豚 shader、#273 Cubic Dispersal / 动态递归细分立方阵列 shader、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#870 sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader

**边界与注意**

- 视觉较模板化，缺少真实熔岩纹理和发光裂缝。
- 不含复杂光照、阴影或环境反射。
- 适合归为“smooth union blob / CineShader template”，不要只按标题归为火山熔岩。

### #160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...

- 原站：https://www.shadertoy.com/view/4sVczV
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sVczV-h_e_e_e_l_i_x.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_helix_path_local_sdf_outline_quality）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、2D SDF 图形、抗锯齿、分形_空间折叠
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 helix shader。它求点到重复螺旋线的最近点，把螺旋展开为可绘制的管道坐标，再用时间控制管道截面从方形到圆形的“解压”动画，并叠加黑色轮廓和车漆式高光。

**做法拆解**

### 当前代码阅读 单 Image pass。核心不是普通 torus repetition，而是显式建立 helix 坐标系。closestHelix 把点转到极坐标，求它到重复螺旋线的最近点；pModHelix 再把世界点投影到沿螺旋的局部坐标 (x,y,z)，于是后续可以像画直管一样画螺旋管。 unzip 和 addPipe 控制动画：根据时间、螺旋方向和局部位置决定一段管子是方形截面、圆形截面还是过渡状态。unzipHelixModel 把点先变到 helix 坐标，再按 anim(time, step) 给不同层级做展开。raymarch 里还记录靠近但未命中的轮廓段，用 shadeOutline 生成黑描边，因此画面有 GIF/卡通竞赛作品的清晰边界。 ### 教学拆解建议 - 教学书中应和 torus repetition、Bezier tube、raymarch path deformation 对照，说明路径局部空间的优势。 - 可补“world point -> polar helix -> closest point -> local cross-section”的示意图。 - 前端标签建议增加 helix-sdf、path-local-modeling、cartoon-outline。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。 学习说明…

**独特亮点**

对复杂路径建模时，先求最近路径点和局部切线/法线，比直接写全局 SDF 更清晰。；螺旋可以转成“沿路径长度 + 截面坐标”的局部空间，再复用普通管道/盒子 SDF。；在 raymarch 中检测 currentDist > lastDist && currentDist < OUTLINE 可做轮廓捕捉。；ANOTHER_LEVEL 暗示这个结构可以递归深入，适合做螺旋内嵌螺旋的分形动画。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#351 Maze Lattice / 迷宫 lattice 的表面化版本、#646 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader、#770 Echeveria / SDF 多肉植物生成器

**边界与注意**

- 视觉强依赖固定 camera matrix 和调参 GUI 变量，不是通用 helix 组件。
- 螺旋局部坐标的数学比普通 SDF primitive 更难直接迁移。
- 作为 GIF comp 作品，代码更偏效果和动画循环，不是严格物理模型。

### #189 Steel Lattice / raymarched 钢铁晶格通道

- 原站：https://www.shadertoy.com/view/4tlSWl
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tlSWl-Steel_Lattice.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、PBR、BRDF、粗糙度与金属度、曲线_线段距离、SDF_Raymarching、纹理采样、Bloom_Glow、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个 raymarched 钢铁晶格通道。它用三轴距离组合生成互穿管线，再加三向纹理投影、bump、AO、软阴影和黑体调色，得到暗红工业金属结构。

**做法拆解**

### 当前代码阅读 单 Image pass，输入两张纹理。map 用 sminP(length(p.xy), length(p.yz), length(p.xz)) 一类公式构造三轴互穿的管线晶格，再通过旋转/重复形成通道。raymarch 负责求交，getNormal、calculateAO、softShadow 做基础几何光照。 表面细节由 tex3D 三向纹理投影、bumpSurf3D 和 doBumpMap 生成；curve 估计局部曲率，blackbodyPalette 把反射纹理转换成暖红热光。整体是 Shane 常见的“距离场结构 + triplanar bump + AO/soft shadow + 后期调色”管线。 ### 教学拆解建议 - 标签建议：SDF lattice、三轴管线、smooth min、triplanar texture、函数 bump、曲率、blackbody afterglow。 - 可在手册中拆出 map 的三段组合，展示大结构和细孔洞如何混合。 - 输入纹理应在前端索引里保留，因为材质观感严重依赖 iChannel0/iChannel1。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。 学习说明： 一个 raymarched 钢铁晶格通道。它用三轴距离组合生成互穿管线，再加三向纹理投影、bump、AO、软阴影和黑体调色，得到暗红工业金属结构…

**独特亮点**

length(p.xy/yz/xz) 的组合能快速构造三轴管线晶格。；三向投影纹理适合无 UV 的 SDF 金属表面。；曲率可用于控制磨损、热光或边缘反射强度。；黑体色板能把灰度反射值自然映射到钢铁加热的橙红色。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#472 Bacterium / 显微镜风格 SDF 细菌场景、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#610 Mike / 高质量的 SDF 角色建模案例、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...

**边界与注意**

- 单 pass 包含 tracing、bump、AO、shadow 和调色，成本中等偏高。
- 外部纹理强烈影响金属表面，资源替换需要重新校正 bump/反射。
- 场景重复结构密集，低分辨率下容易出现细节噪声。

### #537 Neon World / 重复 SDF 构建的霓虹通道 shader

- 原站：https://www.shadertoy.com/view/MlscDj
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlscDj-Neon_World.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh、色散_RGB Shift
- Pass/Input：pass buffer 2，image 1；input buffer 3，texture 1；预览 完整可预览

**为什么读它**

一个重复 SDF 构建的霓虹通道 shader。它用圆柱、盒子、平面和 tunnel 距离场组成高速透视空间，再通过反射 raymarch、伪面积光、AO、曲率和后期模糊生成蓝白能量隧道效果。

**做法拆解**

### 当前代码阅读 Buffer A 是主 raymarch。distfunc 通过 opRep 重复空间，并把 cylinder、sphere、box、plane 和 tunnel 组合成连续通道。rayMarch 找到最近表面，rayMarchReflection 沿反射方向再追一次距离场。AOandFakeAreaLights 用法线方向的多次采样近似 AO 和面积光，norcurv 还会估计曲率，让边缘发亮。 材质和灯光由 color、lighting 和 finalColor 组织，命中 id 决定是墙体还是霓虹灯。Buffer B/Image 做后期合成，叠加模糊与色彩增强。整体不是贴图隧道，而是重复距离场和反射 raymarch 组合出的霓虹空间。 ### 教学拆解建议 - 教学书中和 Descent 3D 对照：重复 SDF 隧道 vs grid marching 城市。 - 可补主 pass alpha 如何服务后期 glow/motion blur 的说明。 - 前端标签建议补 neon-tunnel、repeated-sdf-corridor、reflective-raymarch、post-motion-blur。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。 学习说明： 一个重复 SDF 构建的霓虹通道 shader。它用圆柱、盒…

**独特亮点**

opRep 重复空间适合制作无限通道、柱廊和科幻走廊。；命中 id 可以把灯带和墙体材质在同一个距离场里区分开。；反射二次 raymarch 即使采样很少，也能显著增强金属/玻璃通道的深度。；曲率项能让圆柱和边缘在霓虹场景里更有轮廓。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#823 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#603 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面、#797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#31 Hologram Boxes / 全息沙盘式 raymarch 场景

**边界与注意**

- 源码中未看到明确许可声明。
- 视觉高度依赖后期模糊和高亮，静态几何本身相对简单。
- 分类时应标为 neon tunnel / repeated SDF corridor / reflective raymarch。

### #546 Abstract Corridor / 抽象破碎隧道 raymarch

- 原站：https://www.shadertoy.com/view/MlXSWX
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlXSWX-Abstract_Corridor.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_path_tunnel_triplanar_bump_quality）
- 技术标签：法线、阴影、AO 与基础光照、Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个抽象破碎隧道 raymarch。它用随 z 摆动的方形管道 SDF 生成走廊，用 triangle noise 破坏墙面，用 tri-planar bump、AO 和曲率高光伪造低多边形网格/岩面质感，最后用跟随相机的点光源照亮隧道。

**做法拆解**

### 当前代码阅读 单 Image pass。path(z) 让隧道中心沿 z 方向按正弦摆动；map 是方形隧道距离场，用 max(abs(tun.x), abs(tun.y)) 得到方洞，并用 surfFunc 的 triangle noise 扰动墙面。地面通过 min(n, p.y + FH) 加入。 细节不是全部写进 SDF，而是 doBumpMap 用 tri-planar texture 做法线扰动。calculateAO 做环境遮蔽，curve 用周围 SDF 采样估计曲率，用来强化边和凹凸。主函数让相机沿 path 前进，两个点光源也沿同一路径同步。 ### 教学拆解建议 - 可抽取“path(z) 同步相机、灯光和场景”的技术页。 - 与 Abstract Corridor 类隧道、地铁、飞行通道条目建立对照。 - 前端源码重点跳转 path()、map()、doBumpMap()、curve()。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个抽象破碎隧道 raymarch。它用随 z 摆动的方形管道 SDF 生成走廊，用 triangle noise 破坏墙面，用 tri-planar bump、AO 和曲率高光伪造低多边形网格/岩面质感，最后用跟随相机的点光源照亮隧道。 学习要点： - path(z) 是隧道类 shader 的坐标骨架：相机、lookAt、光源和 SDF 中心必须同…

**独特亮点**

隧道中心线 path(z) 应同时作用于相机、光源和距离场。；粗几何放 SDF，细划痕放 bump map，可以控制成本。；曲率函数很适合给抽象 SDF 增加“网格/硬边”读感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#547 Oldschool Tube / 圆柱映射的旧派隧道 shader、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#937 Worms / 程序化 SDF 蠕虫/软管场景、#187 Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景

**边界与注意**

- 场景是无限走廊，不含可分辨物体。
- 贴图输入对墙面质感影响很大。
- 高密度 bump 在低分辨率下容易闪烁。

### #547 Oldschool Tube / 圆柱映射的旧派隧道 shader

- 原站：https://www.shadertoy.com/view/Mly3WV
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mly3WV-Oldschool_Tube.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cylindrical_voronoi_tunnel_bump_deep）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期、高度场追踪、SDF_Raymarching、色调映射、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Oldschool Tube 是一个圆柱映射的旧派隧道 shader。它用解析圆柱求交得到隧道表面，再把 Voronoi 图案映射到圆柱 UV 上，通过函数式 bump mapping 生成凸起、凹槽和边缘，最后叠加近相机光照、假反射和内部发光。它的重点不是 SDF 几何，而是“一个简单解析表面 + 丰富程序材质”如何撑起完整隧道飞行。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部媒体依赖。核心是解析圆柱交点、圆柱 UV、Voronoi pattern 和函数式 bump mapping。 - GLSL 行数：335 - GLSL 字节数：12000 - 主要函数名：rot, n3D, hash22, Voronoi, bumpFunction, bumpFunction2, doBumpMap, mainImage - 关键技术：oldschool tunnel、cylindrical mapping、Voronoi cells、function bump mapping、bump-based edge detection、假反射/电光 ### 圆柱隧道不是 raymarch 出来的 主函数先构造视线 rd，让它随时间旋转。相机原点 ro 沿 z 方向前进。对于半径为 1 的圆柱层，命中距离直接由射线 xy 分量长度计算，得到表面位置 sp 和初始法线 sn。 这比普通 SDF raymarch 便宜很多：隧道几何本身是解析命中，复杂度集中在表面纹理和法线扰动上。 ### 圆柱 UV 和 Voronoi bumpFunction(p) 把 3D 圆柱表面位置转成 2D uv： - u 来自 atan(p.y, p.x)，表示圆周角。 - v 来自 p.z / 8，表示沿隧道方向的位置。 然后对 uv 做 Voronoi。Voronoi 的第一、第二近邻差值形成细胞边界；代码再把某些细胞边界区域标记成“webbing”，其余是凸起的窗格/宝石。 ### bump 里顺便做边缘 doBumpMap 不只从 bumpFunct…

**独特亮点**

隧道类效果优先考虑解析圆柱/球面/平面交点，未必需要完整 raymarch。；圆柱 UV 是制作“贴在隧道墙上”的图案的核心。；Voronoi 的近邻差适合做蜂巢、镶嵌、裂纹和发光窗。；bump 函数的邻域差可以顺便提供边缘线。；把大几何和表面细节分开，会让性能和结构都更稳定。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#351 Maze Lattice / 迷宫 lattice 的表面化版本、#546 Abstract Corridor / 抽象破碎隧道 raymarch、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader

**边界与注意**

- 几何本体始终是圆柱，墙面凸起主要是法线假象，不是真实轮廓。
- 隧道不会出现真实分叉、洞口或遮挡结构。
- 颜色和发光是艺术化叠加，不是物理材质。

### #560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...

- 原站：https://www.shadertoy.com/view/MscSDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/MscSDB-Cellular_Tiled_Tunnel.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、曲线_线段距离、SDF_Raymarching、纹理采样、Hash_随机、Voronoi_Cellular
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个以廉价 3D cellular tile 近似二阶 Voronoi 的 raymarched 隧道。它把 cellular 距离场贴到弯曲 tunnel SDF 上，再用 bump、AO、雾化和暖色调色得到厚重的金属/陶瓷蜂窝通道。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理用于 triplanar/bump 细节。cellTile 构造 cellular 距离，cellTileID 给局部 tile 编号，map 把 cellular 表面嵌入弯曲隧道，path(z) 控制隧道中心线，trace 做最多 96 步的 sphere tracing。 着色链路比较完整：calcNormal 从 SDF 采样法线，doBumpMap 用 tex3D 做三向投影凹凸，calculateAO 做环境遮蔽，末端再按 tile id 和纹理混合出铜色表面。代码注释明确说明它用几个球的最小距离组合去近似二阶 Voronoi 的 bevel 感。 ### 教学拆解建议 - 标签建议：cellular tile、近似二阶 Voronoi、弯曲隧道、path 同步、triplanar bump、AO、曲率线。 - 可与真正 Voronoi shader 对照，说明视觉相似、成本差异和重复伪影。 - 教学中建议单列“距离循环只算必要信息，命中后再做材质”的优化原则。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个以廉价 3D cellular tile 近似二阶 Voronoi 的 raymarched 隧道。它把 cellular 距离场贴到弯曲 tunnel SDF 上，再用 bump、AO、雾化和暖色…

**独特亮点**

用定制 cellular tile 替代完整 Voronoi，可显著降低实时三维表面的开销。；path(z) 是隧道类 shader 的关键抽象，可同时驱动相机、灯光和 SDF 中心线。；三向纹理投影适合给 SDF 表面加无 UV 的细节。；tile id 可用于分块调色、随机材质和局部高光变化。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#472 Bacterium / 显微镜风格 SDF 细菌场景、#937 Worms / 程序化 SDF 蠕虫/软管场景、#610 Mike / 高质量的 SDF 角色建模案例

**边界与注意**

- 单 pass 中包含 tracing、AO、bump 和完整着色，阅读和移植成本较高。
- 近似 cellular tile 不是严格二阶 Voronoi，特定角度会出现重复结构。
- 外部纹理影响表面质感，换资源时需要复查 bump 强度和色阶。

### #774 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例

- 原站：https://www.shadertoy.com/view/Ws3XWl
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ws3XWl-Sphere_FBM.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、2D SDF 图形、fBM_多层噪声、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 sphere fields 构造 FBM 距离场的 SDF 示例。它不是对实体表面做噪声 displacement，而是把多尺度球场作为有界距离场逐层雕刻，因此孔洞细节仍可被 raymarch 和阴影正确处理。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。sdBox 定义基础盒体，sdBase 在单元格内放置随机半径球，sdFbm 迭代 7 个 octave，把更高频、更小尺寸的球场通过 smax 平滑组合到距离场中。map 返回最终距离和材质信息。 raycast 先用 iBox 求射线与包围盒交段，只在盒内 march，节约大量空域采样。命中后 calcNormal 用四面体差分估计法线，calcSoftShadow 再沿灯光方向二次 march，最后输出有阴影和暖色 rim 的多孔体。 ### 教学拆解建议 - 标签建议：合法 SDF 细节、sphere field、subtractive fBM、平滑布尔、包围盒裁剪、软阴影、MIT 示例。 - 教学中应重点对比“噪声位移表面”和“多尺度距离场雕刻”的 raymarch 稳定性。 - 可补一张 octave 示意图：基础盒体、第一层大孔、后续小孔、最终 shading。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、空间重复、镜像、折叠与分形距离估计。难度 4，定位：核心样本。 学习说明： 一个用 sphere fields 构造 FBM 距离场的 SDF 示例。它不是对实体表面做噪声 displacement，而是把多尺度球场作为有界距离场逐层雕刻，因此孔洞细节仍可被 raymarch 和阴影正确处理。 学习要点： - 用包围盒求交限制 march 区间，是封闭 SDF 物体的重要优化。 - 多尺度球场可作为“真正有…

**独特亮点**

用包围盒求交限制 march 区间，是封闭 SDF 物体的重要优化。；多尺度球场可作为“真正有体积孔洞”的替代方案，比贴图 bump 更真实。；smax/平滑布尔决定孔洞边缘硬软，是材质风格的核心参数。；先保留距离场 bound，再加细节，能降低 raymarch 穿透风险。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#351 Maze Lattice / 迷宫 lattice 的表面化版本、#273 Cubic Dispersal / 动态递归细分立方阵列 shader、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#603 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面

**边界与注意**

- 高 octave 的孔洞细节很贵，远景需要 LOD 或减少步数。
- 孔洞分布基于 hash，艺术指导能力弱于手工建模。
- 截图展示单块体，若扩展到大场景需要空间重复和实例裁剪。

### #812 Whack-A-Mole Pistons / CC0 的程序化活塞阵列

- 原站：https://www.shadertoy.com/view/WtXcWB
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtXcWB-Whack-A-Mole_Pistons.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_failed_cc0）
- 技术标签：Hash、随机、噪声与 fBM、PBR、BRDF、粗糙度与金属度、曲线_线段距离、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1，volume 1；预览 完整可预览

**为什么读它**

一个 CC0 的程序化活塞阵列。它用 rhombic dodecahedron 3D 镶嵌的二维切片生成大小变化的圆孔，再为每个 cell 分配弹簧相位，让金属活塞像打地鼠一样随机上下弹出；材质使用拉丝金属、伪反射遮蔽和噪声粗糙度。

**做法拆解**

### 当前代码阅读 源码声明为 CC0 1.0。核心想法是“把 rhombic dodecahedron tessellation 做 2D 切片”，从而得到不同大小圆形孔洞和活塞阵列。grid 在 3D 中求当前 cell 和最近相邻 cell 的圆距离，同时返回 cell ID。scene 把二维位置扩成 vec3(p.xy, ds1)，其中 ds1 随空间缓慢变化，因此切片出来的圆大小不同。 每个 cell 用 hash 得到独立相位，spring 把正弦时间转成弹簧式弹出/回落高度。当前活塞的距离来自 corner(crd, 0)，地面孔洞来自 gnd，相邻活塞用最大伸出高度参与避免穿帮。材质上，命中后根据是否地面/活塞顶部改变局部坐标；顶部用角度坐标做拉丝金属纹，侧面还有小孔。粗糙度和反射来自 volume/texture 多次采样，AO 用沿 normal/reflection 的 smpl 场景采样近似。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。 学习说明： 一个 CC0 的程序化活塞阵列。它用 rhombic dodecahedron 3D 镶嵌的二维切片生成大小变化的圆孔，再为每个 cell 分配弹簧相位，让金属活塞像打地鼠一样随机上下弹出；材质使用拉丝金属、伪反射遮蔽和噪声粗糙度。 学习要点： - grid() 利用 rhombic dodecahedron 3D 镶嵌，scene() 改变切片高…

**独特亮点**

通过改变 3D 镶嵌的切片高度，可以把规则空间结构变成丰富的 2D 圆阵列。；spring 型时间曲线比普通 sin 更适合机械弹跳。；cell ID 同时驱动相位、旋转、颜色和高度，是大规模重复机械结构的基础。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本

**边界与注意**

- 历史本地预览失败，原因是旧渲染器对 volume/texture 组合支持不完整；当前需要重渲染确认。
- CC0 允许复用，但仍建议保留作者和来源以便追溯。

### #822 Inside the torus / 从 torus 内壁观察的 gyroid raymarch

- 原站：https://www.shadertoy.com/view/XcS3zK
- 深读：[doc](../../../01-深读源文档/逐篇分析/XcS3zK-Inside_the_torus.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个从 torus 内壁观察的 gyroid raymarch。它把 torus 壳层和 gyroid 场组合成距离函数，再用粉紫材质、Fresnel 和 2x2 超采样得到光滑的抽象管腔。

**做法拆解**

### 当前代码阅读 单 Image pass，标准 raymarch 架构。代码先定义相机、Surface、Model 结构，以及点光、半球光、背光、Fresnel、AO 和软阴影工具。 几何核心在 model(p)。空间随时间绕 xz 旋转，再绕 xy 固定旋转并平移。基础距离 d 是一个 torus-like 结构：length(vec2(p.y, length(p.xz)-2.))-1.8+cos(t)*.3，随后取绝对值，把 torus 壁变成内外对称的厚壳。 表面纹理来自 gyroid 函数 G(p)=dot(sin(p.yzx),cos(p.zxy))。g=G(p.yxz*4.)/4. 被和基础距离一起放入 length(vec2(d,g))-.3，等于用 gyroid 起伏切割/扰动 torus 壁，产生连续的孔洞和花纹。 Raymarch 最多 64 步，交点法线用中心差分。主函数做 2x2 超采样。渲染时背景是浅色到蓝色的径向渐变；命中表面后，根据 normal 和 surface.colour.r 的高频余弦混合粉紫和白色，再用漫反射、半球光、背光、Fresnel 和 AO 形成有光泽的抽象内壁。 ### 教学拆解建议 - 标签建议：torus interior、gyroid field、distance-field fusion、Fresnel material、2x2 supersampling、abstract tube。 - 手册中建议解释 length(vec2(baseDistance, patternField))-r 这种融合写法。 - 可和纯颜色 gyroid 贴图区分：本条…

**独特亮点**

length(vec2(baseDistance, patternField))-radius 可以把几何外形和程序纹理场融合成真实起伏。；gyroid 函数很适合给平滑曲面增加连续、无明显格点的有机孔纹。；小规模超采样对高对比 raymarch 边缘很有效，代码复杂度低。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#547 Oldschool Tube / 圆柱映射的旧派隧道 shader、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#937 Worms / 程序化 SDF 蠕虫/软管场景、#546 Abstract Corridor / 抽象破碎隧道 raymarch

**边界与注意**

- torus 内部是抽象建模，没有实体厚度或真实材质参数。
- 软阴影函数存在但当前主体视觉更多依赖直接光和 Fresnel。

### #976 Sculpture III / 单 pass 的抽象程序雕塑 shader

- 原站：https://www.shadertoy.com/view/XtjSDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtjSDK-Sculpture_III.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个单 pass 的抽象程序雕塑 shader。它从球体或近似球形距离场出发，用 sine/cosine 形变塑造卷曲薄片，再通过 raymarch、法线、AO 和环境反射渲染成高光陶瓷/金属质感。

**做法拆解**

### 当前代码阅读 这是 iq 的单 pass 程序雕塑。map/mapP 定义变形后的几何距离场，intersect 做 raymarch，calcNormal、calcAO、calcAO2 估算法线和环境遮蔽。原始描述说是对球体做 sine/cosine deformation，截图中的薄片和卷曲结构就是球面被三角函数场反复扰动后的结果。 纹理输入通过 texCube 参与环境或材质采样，不是主体形体来源。复用价值在于：一个简单基元加周期形变、AO、反射就能变成有雕塑感的复杂体块。 ### 教学拆解建议 - 标签建议：受限源码、程序雕塑、周期坐标形变、球体变形、AO、环境反射、不可训练。 - 授权处理：只保留文字分析和来源链接，不复制代码进可复用库。 - 可与 Shaderdough、Monster、folding fractal 案例对比不同的抽象形体生成方式。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。 学习说明： 一个单 pass 的抽象程序雕塑 shader。它从球体或近似球形距离场出发，用 sine/cosine 形变塑造卷曲薄片，再通过 raymarch、法线、AO 和环境反射渲染成高光陶瓷/金属质感。 学习要点： - 复杂雕塑的根源仍是球体：mapP 对坐标叠加多频 sin(p.yzx) 形变，map 再对变形后的点求球距离。 - 周期形变同时影响几何和材质信号，卷曲薄片、凹陷和颜色变化会共享同一套…

**独特亮点**

简单 SDF 基元加周期形变可以快速产生有机雕塑。；AO 对这种凹陷和薄片结构很关键，能把层次从纯反射中分离出来。；中性背景能突出高光轮廓，适合展示几何本身。；环境采样可作为材质层，而不是形体建模层。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#472 Bacterium / 显微镜风格 SDF 细菌场景、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...

**边界与注意**

- 形体高度抽象，可控语义不强。
- 依赖硬编码三角形变参数，局部编辑比较困难。
- 权利标记包含再分发/商业限制，后续公开数据集或训练用途需要过滤。

### #990 Page Curl Effect on Ball / 把 2D 卷页算法嵌入 3D SDF 球体的 shader

- 原站：https://www.shadertoy.com/view/XtX3R2
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtX3R2-Page_Curl_Effect_on_Ball.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_page_curl_on_displaced_sphere_deep）
- 技术标签：纹理、Cubemap、视频与外部媒体、反射、折射、Fresnel 与玻璃/水/晶体、法线、阴影、AO 与基础光照、SDF_Raymarching、Cubemap、鼠标、纹理采样、抗锯齿
- Pass/Input：pass image 1；input texture 2，cubemap 1；预览 完整可预览

**为什么读它**

Page Curl Effect on Ball 是一个把 2D 卷页算法嵌入 3D SDF 球体的 shader。它先用圆柱模型计算页面正面、背面、透视、边缘阴影和抗锯齿，再把这个 2D 结果作为球面位移和材质输入，最后通过 raymarch、cubemap 反射折射、AO 和软阴影渲染成卷页球。它的独特之处在于把“图像变形”提升成了“几何表面变形”。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖一个 cubemap 和两张 2D texture。源码注释声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，学习分析时需要保留归因和非商业限制意识。 - GLSL 行数：331 - GLSL 字节数：10123 - 主要函数名：effect, hitPoint, antiAlias, distanceToEdge, seeThrough, seeThroughWithShadow, backside, displacement, map, march, calcNormal, calcAO, softshadow, mainImage - 关键技术：2D page curl、圆柱卷页模型、纹理采样、SDF sphere displacement、raymarch、cubemap reflection/refraction、AO 和 soft shadow ### 2D 卷页模型 effect(uv) 是从 2D page curl 逻辑开始的。它先把输入 uv 缩小并移到 0 到 1 附近，再根据时间或鼠标计算 curlExtent。卷页本质上被建模为一个圆柱： - amount 控制卷起程度。 - cylinderCenter 控制卷页圆柱中心。 - cylinderAngle 控制页面绕圆柱转过的角度。 - cylinderRadius 是固定半径。 代码通过旋转矩阵把页面坐标转到卷页局部空间，判断当前点位于平面区域、卷曲区域、背面、透视区域还是背景区域。 ### 正面…

**独特亮点**

2D 变形算法可以作为 3D SDF 的材质和位移输入。；Page curl 的核心是圆柱局部坐标，而不是简单旋转 UV。；纸张背面、透视区域和边缘抗锯齿要分开处理。；对 SDF 位移表面，法线必须从最终 map 差分得到。；cubemap 反射折射能快速给抽象 SDF 物体增加环境质感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#472 Bacterium / 显微镜风格 SDF 细菌场景、#189 Steel Lattice / raymarched 钢铁晶格通道、#976 Sculpture III / 单 pass 的抽象程序雕塑 shader

**边界与注意**

- 依赖 cubemap 和两张纹理，资源替换会明显改变效果。
- 球体位移来自颜色亮度，不是物理纸张厚度模拟。
- march 精度和 normal epsilon 较粗，细纸边在近景下可能不够稳定。

### #12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader

- 原站：https://www.shadertoy.com/view/3dVfDc
- 深读：[doc](../../../01-深读源文档/逐篇分析/3dVfDc-Decorated_Christmas_Spiral.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_archimedean_spiral_decorated_sdf_deep）
- 技术标签：2D 形状函数、mask 与抗锯齿、法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、Bloom_Glow、色调映射、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个阿基米德螺旋装饰 SDF shader。它先用 spiralUV2 把 xz 平面中的螺旋带映射到沿路径弧长和横向偏移，再在这个展开域中调用 decoratedStick 生成金色核心、编织藤条、星形/方形雕刻和闪烁球灯；raymarch 时使用螺旋 cell 距离限制步长，并额外累积灯球 glow，最终以 outdoor lighting、soft shadow 和 AO 渲染成圣诞螺旋。 在学习地图里，它是“路径参数化后复用局部 SDF”的案例。它说明复杂曲线装饰可以先展开成直线坐标，再把已有直棒/绳索/球体逻辑套上去。

**做法拆解**

### 当前代码阅读 spiralUV2 是几何入口。它使用阿基米德螺旋关系，把点 p.xz 转成极坐标： grad 表示当前点落在哪一圈附近。通过 round 找最近的螺旋 turn，得到横向距离 uv.y： 同时它用 spiralLength 计算沿螺旋的弧长，作为 uv.x： 于是命中螺旋带的点可以被重写成： decoratedStick 是一根 40 单位长的装饰棒。核心通过 capsule 距离得到： carvings 在棒子上按 x 方向离散放置星形和方形小窗，braids 通过 yz 平面反复 abs、45 度旋转和随 x 扭转生成四股藤条，balls 按 x 方向 rank 放球形装饰。每类物体返回距离和 ID，ID 被打包进材质： glowDist 只来自球形灯和闪烁项： Raymarch 里除了主距离 dS，还用 dC 控制不要跨过螺旋 cell 边界： 这能减少从螺旋带外跳过细节的问题。每步还根据 glowDist 累积光晕： 材质根据 m 分支：5 是球，4 是内部亮雕刻，2 是藤条，1 是金色螺旋核心。光照包含 sun diffuse、soft shadow、sky/bounce、AO 和 specular，最后加 glowCumul 并 sqrt gamma。 ### 教学拆解 建议按七步读： 1. 先读 spiralUV2 的 atan/length/grad，理解螺旋最近圈计算。 2. 再读 spiralLength，理解为什么 uv.x 是沿螺旋弧长。 3. 再读 decoratedStick 的 core/inner/outer，理解主金色棒。 4. 再读 braids，学习四股…

**独特亮点**

复杂路径装饰可先转换到 (arcLength, crossSection) 局部坐标。；阿基米德螺旋的弧长可用于让装饰沿路径均匀分布。；材质 ID 可以用整数部分表示类别、小数部分打包对象编号。；glow 可以用“到发光物体的近似距离”沿 ray 累积。；对曲线域 raymarch 时，cell/boundary 距离可用来限制步长，避免跳过细节。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#547 Oldschool Tube / 圆柱映射的旧派隧道 shader、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#189 Steel Lattice / raymarched 钢铁晶格通道

**边界与注意**

- spiralUV2 是专门针对阿基米德螺旋的参数化，不直接适用于任意曲线。
- 装饰物的空间关系依赖展开域，局部会有曲率引入的拉伸。
- 发光是经验累积，不是真正点光源体积散射。

### #36 Saturday weirdness / 极简的旋转 superquadric raymarch 练习

- 原站：https://www.shadertoy.com/view/43jXWt
- 深读：[doc](../../../01-深读源文档/逐篇分析/43jXWt-Saturday_weirdness.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、抗锯齿、色调映射、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个极简的旋转 superquadric raymarch 练习。Buffer A 渲染一个圆角立方体及其反射光，Image pass 再套 FXAA，让几何很简单的场景看起来像发光玻璃块。

**做法拆解**

### 当前代码阅读 三 pass：Common 提供时间、分辨率和旋转宏；Buffer A 渲染主体；Image 对 Buffer A 做 FXAA。主体 SDF 是 sphere4，先 p *= p 再 pow(dot(p,p), 0.25) - r，本质上是 superquadric / rounded cube。g_rot 每帧由两组正弦向量构造，给物体一个不断变化的 3D 旋转。 rayMarch 最多 80 步，并带 BACKSTEP：如果没正式命中，会回退到距离最小的位置，保证轮廓仍有可用法线。render0 负责背景平面、顶部盒光和两个点光，render1 命中物体后计算法线、反射方向、Fresnel、两盏彩色灯和纹理驱动的内部色带。最终 Image pass 使用 XorDev FXAA，按 luma 梯度沿边缘方向混合，减少 superquadric 边缘锯齿。 ### 教学拆解建议 - 标签建议：superquadric、SDF 单体、BACKSTEP、环境反射、ACES tone mapping、FXAA。 - 手册中应把 sphere4 和普通 sphere/box SDF 放在同页对比。 - 可作为后处理章节的 FXAA 示例，同时链接到材质章节的 Fresnel/反射案例。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、反射、折射、Fresnel 与玻璃/水/晶体。难度 3，定位：案例样本。 学习说明： 一个极简的旋转 superqua…

**独特亮点**

pow(dot(p*p,p*p), 0.25) 是快速得到圆角方块感的超二次体写法。；raymarch 没命中时保留最小距离位置，可作为抽象物体的轮廓 fallback。；把背景光场拆成 render0，物体反射直接复用背景函数，结构很干净。；对高反差 SDF 边缘，单独 Image pass 做 FXAA 比在主体 pass 里堆采样更清楚。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#755 Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心...、#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader

**边界与注意**

- 几何只有一个超二次体，知识点集中但场景扩展性有限。
- 视觉依赖黑底和高饱和灯光，换环境后材质可信度需要重调。
- FXAA 是后处理近似，不能替代真实多采样对细线结构的稳定性。

### #522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner

- 原站：https://www.shadertoy.com/view/MfVfz3
- 深读：[doc](../../../01-深读源文档/逐篇分析/MfVfz3-_-_Tunnel_Cable.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、Hash_随机、Value_Perlin_Simplex 噪声、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个分段随机路径隧道 runner。它用菱形截面做洞壁，用多层三角/三角函数噪声破坏表面，再在旋转局部坐标中插入闪烁 cable，形成穿行洞穴的效果。

**做法拆解**

### 当前代码阅读 单 Image pass。stepNoise 是分段平滑随机函数，path(p) 用 z 坐标生成隧道中心线偏移，x/y 会分段移动。相机 ro 和目标 rt 都随时间沿 z 前进并加上同一个 path，从而沿弯曲隧道飞行。 raymarch 中先把当前点减去 path(p)，进入隧道局部坐标。洞壁距离 h 来自 diam2(p.xy,7.) 的菱形截面，再叠加一个四层循环生成的噪声扰动 r。同时把点绕 z 旋转后，t = length(abs(p.xy)-.5)-.1 生成沿隧道扭转的 cable/rail 结构，最终取 min(t,h)。 累积颜色时，如果命中 cable，就用棕色并叠加随 fract(p.z*.25+iTime) 衰减的闪烁亮度和棋盘式间隔；洞壁则累积较暗颜色。远处按 g 混入淡蓝白雾。 ### 教学拆解建议 - 抽象出通用路径隧道模板：相机 path、局部坐标、截面距离、条带/轨道装饰。 - 对比连续噪声路径和 stepNoise 分段路径的镜头感差异。 - 复查 t==h 材质判断的脆弱性，给出更稳健的 id 返回写法。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：地形、山谷、沙漠与自然场景、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：核心样本。 学习说明： 一个分段随机路径隧道 runner。它用菱形截面做洞壁，用多层三角/三角函数噪声破坏表面，再在旋转局部坐标中插入闪烁 cable，形成穿行洞穴的效果。 学习要点： - 路径…

**独特亮点**

相机和场景同时减去同一个 path，可快速构造弯曲隧道。；stepNoise 比连续噪声更像分段轨道转向，适合 runner 镜头。；用 t==h 判断最近结构，在小型 shader 中可直接区分材质。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#552 Structures / 极简 SDF 结构实验、#34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader、#744 Abandoned Construction / 程序化 herringbone 建筑场景 shader、#500 The road to Hell / 周期 tube/hole 布尔隧道 shader

**边界与注意**

- 几何主要靠经验公式，SDF 保守性不强，画面依赖固定步数。
- 材质和照明都在累积项里混合，没有独立光照模型。
- 标题含“Cable”，但 cable 是风格化条带，不是物理线缆建模。

### #552 Structures / 极简 SDF 结构实验

- 原站：https://www.shadertoy.com/view/Ms2SDc
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms2SDc-Structures.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 SDF 结构实验。它用重复坐标、球状 lattice、扣洞和管状约束，在很短代码里生成有机建筑通道。

**做法拆解**

### 当前代码阅读 单 Image pass，代码很短，核心集中在 scene1。它先加入 ground plane，再用 mod(p,2)-1 形成重复单元。t1 是主结构体，来自重复点到中心的长度并叠加 cos/sin 扰动；t3 做切片或隔板；t5 是重复球状 lattice；bubble、hole、tube 分别控制鼓包、孔洞和管状边界。 最终距离返回式是多个 min/max 的组合：用 min 取并集，用 max 做扣洞和裁切，再叠加 tube 约束。这样少量标量项就能产生像洞穴、管道和重复结构混合的空间。 相机随 iTime*.5 前进并旋转。raymarch 最多 96 步，步长用 k*.5 缩放；命中后用邻域采样估算法线，颜色主要来自法线方向和距离参数，形成低成本的橙色结构可视化。 ### 教学拆解建议 - 标签建议：SDF 布尔、空间重复、管状约束、蜂窝结构、法线配色、极简 raymarch。 - 手册中建议画出 mod repeat -> bubble/hole/tube -> min/max composition -> normal color 的链路。 - 前端备注可提示“适合逐项可视化”，否则压缩的返回式对学习者不直观。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：核心样本。 学习说明： 一个极简 SDF 结构实验。它用重复坐标、球状 lattice、扣洞和管状约束，…

**独特亮点**

mod(p, cell)-cell/2 是快速生成重复空间结构的基础，适合洞穴、晶格、管廊。；用 min/max 组合正负距离可以快速表达布尔并集、交集和差集。；对学习阶段来说，这类短 shader 很适合拆解 SDF 布尔表达式和视觉结果的对应关系。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验、#522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...

**边界与注意**

- 材质和光照非常简化，视觉辨识主要依赖形体轮廓。
- 布尔表达式压缩较狠，可读性需要通过逐项可视化才能完全掌握。

### #588 MetaHexaBalls / 早期 metaball/hexa-ball raymarch...

- 原站：https://www.shadertoy.com/view/Mss3WN
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mss3WN-MetaHexaBalls.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、相机射线与解析几何求交、SDF_Raymarching、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。

**做法拆解**

### 当前代码阅读 单 Image pass。代码声明 object_count = 9，每帧用不同频率的 sin 把 9 个 metaball 位置写入 bpos。dist 对每个位置同时计算近似 box 形和 sphere 形，使用 smoothstep(-1, 1, d-nd) 在候选距离之间平滑混合，得到介于 hexa/cube 和 ball 之间的 MetaHexaBalls。 渲染是 33 步 raymarch。命中后 normal 差分法线，object_material 计算环境、漫反射和反射：occlusion 沿法线、光线和反射方向各走几步估计可见度，背景函数提供蓝色条带反射。鼠标可旋转相机。 ### 教学拆解建议 - 标签建议：metaball-like、smooth distance blending、hexa ball、raymarch、directional occlusion、NC-SA。 - 可与传统势场 metaballs 对比，说明这里的混合是距离层面的视觉近似。 - 手册中应指出 occlusion(p,n/light/r) 分别服务环境、阴影和反射。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、相机射线与解析几何求交。难度 3，定位：核心样本。 学习说明： 一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。 学…

**独特亮点**

metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。；低步数 AO 可以分别用于 ambient、diffuse shadow 和 reflection occlusion。；背景色函数参与反射，能让简单物体看起来更有环境。；鼠标旋转相机是检查隐式体三维结构的低成本交互。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#770 Echeveria / SDF 多肉植物生成器、#937 Worms / 程序化 SDF 蠕虫/软管场景

**边界与注意**

- License 是 CC BY-NC-SA 3.0，后续商用/再分发要过滤。
- dist 的混合方式是视觉近似，不是严格物理 metaball field。
- 固定 9 个对象和 33 步 marching，扩展性有限。

### #603 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面

- 原站：https://www.shadertoy.com/view/MsVfz1
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsVfz1-Neon_Lit_Hexagons.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hex_sdf_neon_glow_hardsurface_quality）
- 技术标签：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照、SDF_Raymarching、纹理采样、Bloom_Glow、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个实时 raymarch 的霓虹六边形科幻地面。它用重复 hex cell 生成不同高度的金属柱体和嵌入式发光薄层，在主 raymarch 中累积发光距离场，再用软阴影、AO、纹理 bump、环境光和雾化做出低视角的赛博地面镜头。

**做法拆解**

### 当前代码阅读 单 Image pass，约 1000 行。path 给相机沿 z 方向移动时提供横向 sinusoid 路径。hex、hexPylon、sdHexagon 和 opExtrusion 构建六边形柱体；objDist 同时返回主 hex pylon 和靠近顶面的薄霓虹 slab，并通过材质 id 标记发光部分。getHex 是关键优化：它一次计算两组错位 hex 网格中心，比较邻近候选，避免 raymarch 时漏掉相邻 cell。 trace 是主 raymarch，并在每步接近发光对象时累积 glow，用便宜的体积感补足霓虹。softShadow、calcAO、texBump、envMap 和 doColor 负责金属表面、粗糙纹理、阴影和高光；作者还保留了反射 traceRef 的思路但注释掉，说明最终版本为了性能放弃了真正反射。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个实时 raymarch 的霓虹六边形科幻地面。它用重复 hex cell 生成不同高度的金属柱体和嵌入式发光薄层，在主 raymarch 中累积发光距离场，再用软阴影、AO、纹理 bump、环境光和雾化做出低视角的赛博地面镜头。 学习要点： - Raymarch 重复 hex 网格时要同时检查错位候选 cell，否则容易跨 cell 漏检。 - 发光对象可以作为距离场的一部…

**独特亮点**

Raymarch 重复 hex 网格时要同时检查错位候选 cell，否则容易跨 cell 漏检。；发光对象可以作为距离场的一部分，同时输出材质 id 给 glow 累积和表面着色使用。；对发光缝隙，廉价体积 glow 往往比真实反射更划算。；高度随机化 + 少量脏污 bump 能避免规则 hex 地面显得过于程序化。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫、#472 Bacterium / 显微镜风格 SDF 细菌场景、#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...

**边界与注意**

- 作者明确为视觉效果牺牲了反射，霓虹不会真正照亮或反射到金属表面。
- 代码内含大量注释和可选宏，后续复用前需要裁剪。
- 它是硬表面地面/走廊范式，不适合直接迁移到自由形状几何。

### #646 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader

- 原站：https://www.shadertoy.com/view/Ns3XWf
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ns3XWf-Spiraled_Layers.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、解析几何求交、曲线_线段距离、SDF_Raymarching、鼠标、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 生成卷曲层片阵列的 raymarch shader。它把二维螺旋截面扩展成带厚度的 3D 卷层，通过坐标限制和重复铺满平台，再用柔和光照与 pastel 配色形成纸卷/螺旋地貌般的场景。

**做法拆解**

### 当前代码阅读 spiral(p, t, m, scale, size, expand) 是核心形状函数：它在二维截面中把直线层片逐渐卷成螺旋，并通过参数控制大小、展开程度和重复。lim、idlim、lim2 等函数负责限制和重复坐标，让多个卷层排布在场景中，同时保留 cell id 用于变化。 map 组合平台与多组 spiral SDF，返回距离和材质信息。render 做 raymarch、法线估计、柔和调色和简单光照；相机可由鼠标控制。作者说明提到用射线交点规避重复结构中的 artifact，这也解释了为什么几何重复但画面没有明显破面。 ### 教学拆解建议 - 教学书中补一个 spiral SDF 参数表：size、scale、m、expand、ltime、lane width。 - 和 polar modeling、repetition/id、artifact removal 三个知识点交叉引用。 - 前端标签建议补 spiral-sdf、repetition-with-id、abstract-layered-geometry。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。 学习说明： 一个用 SDF 生成卷曲层片阵列的 raymarch shader。它把二维螺旋截面扩展成带厚度的 3D 卷层，通过坐标限制和重复铺满平台，再用柔和光照与 pastel 配色形成纸卷/螺旋地貌般的场景。 学习要点：…

**独特亮点**

复杂重复物体可以先写单个截面 SDF，再用限制/重复函数阵列化。；保留重复单元 id，后续可用于颜色、相位或尺寸变化。；对螺旋这类卷曲结构，参数化展开程度比静态建模更灵活。；柔和配色能降低重复几何带来的视觉疲劳。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#770 Echeveria / SDF 多肉植物生成器、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader

**边界与注意**

- 形体依赖 raymarch，直接转成传统 mesh 需要重新建模。
- 当前说明没有完整拆解每个参数的语义，后续可单独补一篇 spiral SDF 文档。
- 画面偏抽象地貌/装置，不是物理真实材料模拟。

### #747 Crypt Roots / 程序根系洞穴 raymarch

- 原站：https://www.shadertoy.com/view/wdXSWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdXSWn-Crypt_Roots.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_noise_roots_tunnel_raymarch_deep）
- 技术标签：Hash、随机、噪声与 fBM、云、雾、烟与体积积分、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Crypt Roots 是一个程序根系洞穴 raymarch。它先用 3D noise/fbm 扰动空间，再用多组 moda 角向重复生成管状根须，并通过 smooth min 把根、藤、岩质肋骨融成一体；渲染层使用 dithered stepping、随距离放宽的命中阈值、四面体法线和多方向冷暖光，形成粗糙地下通道。它的学习价值在于展示自然有机结构可以由几组坐标变换和管状距离场组织出来。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部纹理。代码内置 3D value noise 和 4 层 fbm，用于扰动几何与表面颜色。 - GLSL 行数：131 - GLSL 字节数：4353 - 主要函数名：fbm, getNormal, hash, look, mainImage, map, moda, noise, random, rot, smoothmin - 关键技术：raymarching、3D noise/fbm、polar repetition、smooth min root blending、dithered stepping、tetrahedral normal、multi-light procedural rock shading ### 噪声扰动 map(pos) 一开始就计算： - chilly = noise(pos * 2.) - salty = fbm(pos * 20.) salty 先轻微推拉 z，再用 smoothstep 变成局部脊状扰动；chilly 则把 pos.xy 推偏。这样后面即使用规则重复生成根须，也会被噪声打散，避免太机械。 ### 根须结构 第一组结构把 p.xz 按 cell 重复，并按 cell id 旋转，再对 p.yz 做 5 次角向重复： - moda(p.yz, 5.0) - scene = length(p.yz)-.02 这相当于生成围绕局部轴线的细管束。 第二组结构使用 pp.xz *= rot(pp.y * 5.)，让横截面随 y 扭转，再 moda(pp.xz, 3.0) 生成三向根系。第三组在全局中 mod…

**独特亮点**

自然隧道不一定要真实生长模拟，坐标重复加噪声就能生成丰富根系。；moda 很适合做放射根、花瓣、触手和洞穴肋骨。；smooth min 半径越大，结构越像有机粘连；越小，越像硬管交叉。；距离相关命中阈值是低成本 LOD。；四面体 normal 适合 map 成本较高的有机场景。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#937 Worms / 程序化 SDF 蠕虫/软管场景、#31 Hologram Boxes / 全息沙盘式 raymarch 场景、#351 Maze Lattice / 迷宫 lattice 的表面化版本、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...

**边界与注意**

- 根系拓扑不可控，更多是视觉即兴结构，不适合精确关卡路径。
- 没有材质 ID，所有结构共享同一套着色。
- smooth min 过多会让局部形体变糊，需要靠纹理和光照补细节。

### #797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道

- 原站：https://www.shadertoy.com/view/wtfBDf
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtfBDf-Warped_Extruded_Skewed_Grid.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_skew_grid_heightmap_extrusion_tunnel_quality）
- 技术标签：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线、高度场追踪、SDF_Raymarching、体素_网格遍历、纹理采样、Bloom_Glow、Domain Warping
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个扭曲的挤出网格飞行通道。它把高度图纹理采样成大量方柱高度，在倾斜重复网格中生成大小交错的挤出块，再沿路径弯曲和扭转整个空间，配合发光块、AO、软阴影和粉紫色调做出 demoscene 式未来城市/网格隧道。

**做法拆解**

### 当前代码阅读 单 Image pass，但代码结构很工程化。hm 从纹理读灰度值作为高度图，opExtrusion 把二维 signed box 挤出成立体柱。skewXY/unskewXY 先把平面坐标倾斜，再在倾斜空间中重复格子，形成 skewed grid。 blocks 对每个重复单元检查四个角位，生成一大一小两种 face，并用高度图决定每根 pylon 的高度。map 再把整个网格沿 path(p.z) 弯曲，并按 getTwist(p.z) 绕 z 方向扭转；p.y = abs(p.y) - 1.25 把一个平面镜像成上下双面通道。raymarch 的 trace 在行进中顺手累积发光块的 glow，命中后用 block id 取纹理颜色、画横向沟槽、中心点、高光、AO 和软阴影。 ### 教学拆解建议 - 教学书中可拆成“平面平铺设计 -> 高度挤出 -> 空间扭曲 -> 材质/雾/发光”四层。 - 适合和 Voxel Edges、Triangulated Heightfield Trick、Random Subdivision Traversal 对照，形成程序格网专题。 - 前端搜索关键词应覆盖 skew grid、extrusion、height-map city、demoscene tunnel。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线。难度 3，定位：核心样本。 学习说明： 一个扭曲的挤出网格飞行通道。它把…

**独特亮点**

纹理灰度可以直接驱动重复柱体高度，快速生成“数据城市”。；skew/unskew 坐标比直接旋转单个物体更适合生成倾斜平铺。；在 raymarch 循环里累计 glow，可以避免额外的发光 pass。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#309 Truchet Tentacles / 3D Truchet 管道场景、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#31 Hologram Boxes / 全息沙盘式 raymarch 场景

**边界与注意**

- 几何本质是重复方柱，不是可语义拆分的建筑群。
- 高度依赖输入纹理；换纹理会明显改变结构。
- 代码注释和宏选项很多，后续复用应先抽出 blocks、map、trace 三层。

### #811 Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny

- 原站：https://www.shadertoy.com/view/wtVyWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtVyWK-Neural_Stanford_Bunny_5_kb_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_neural_siren_sdf_bunny_quality）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、法线、阴影、AO 与基础光照、SDF_Raymarching、鼠标、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用隐式神经网络压缩的 Stanford Bunny。它把 bunny 的 SDF 权重直接写成 GLSL 中的 mat4 和 sin 层，用 sphere tracing 命中隐式表面，再通过差分法线、反射和程序高光渲染出 5KB 级别的兔子模型。

**做法拆解**

### 当前代码阅读 单 Image pass，没有 mesh、纹理或模型数据。scene 是一个手写展开的 SIREN/隐式神经网络：输入点 p 先经过多组 sin 特征，再经过多层 mat4 乘法、跳连和 sin 激活，最后输出一个标量 SDF。代码开头也说明它使用 SIREN networks with skip connections。 如果点在单位球外，scene 返回简单球外距离作为保护；单位球内才使用网络近似 Stanford Bunny 的 signed distance。mainImage 从固定起点沿相机方向 sphere tracing，最多 150 步；命中后用 norm 对 scene 做差分估算法线，再用反射方向和高频正弦纹理制造条纹高光。鼠标可控制旋转。 ### 教学拆解建议 - 可补“解析隐式 vs 神经隐式”的对照页。 - 标注训练流程缺失，不能从 shader 本身学习如何拟合权重。 - 前端源码重点跳转 scene()、单位球保护、norm()、march 循环。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。 学习说明： 一个用隐式神经网络压缩的 Stanford Bunny。它把 bunny 的 SDF 权重直接写成 GLSL 中的 mat4 和 sin 层，用 sphere tracing 命中隐式表面，再通过差分法线、反射和程序高光渲染出 5KB 级…

**独特亮点**

小型 SIREN 网络可以把复杂形体压成一段 shader 代码，不需要 mesh 顶点。；对隐式 SDF 做 sphere tracing 与差分法线，渲染流程仍和普通 SDF 一致。；单位球外保护距离很重要，否则神经 SDF 在训练域外会产生不可控形体。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#182 [SH18] Woman / 固定视角的程序人体雕塑 shader、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner

**边界与注意**

- 形体来自已训练好的权重，源码本身不说明训练数据和训练流程。
- 网络 SDF 可编辑性低，想改耳朵/姿态几乎只能重新训练或重新拟合。
- 表面条纹是程序高光/网络误差共同形成的视觉特征，不是模型材质纹理。

### #820 yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个交互式多面体编织链 SD...

- 原站：https://www.shadertoy.com/view/X3GGW3
- 深读：[doc](../../../01-深读源文档/逐篇分析/X3GGW3-yoke_-_mouse.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_polyhedral_braided_yoke_mouse_modes_deep）
- 技术标签：空间重复、镜像、折叠与分形距离估计、法线、阴影、AO 与基础光照、Shader 内应用、小游戏、GUI 与文字系统、曲线_线段距离、SDF_Raymarching、鼠标、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

yoke 枷锁 - mouse 是一个交互式多面体编织链 SDF shader。它用正二十面体/十二面体对称平面把空间折到基本域，在折叠后的局部边线坐标中生成 braid、chain 和表面条纹，再用 raymarch、软阴影和 Phong 高光渲染成青绿色编织枷锁包裹橙色多面体核心。鼠标模式用于查看不同分区和显示状态。它的学习价值在于展示复杂装饰几何可以由“对称折叠 + 局部曲线坐标 + 程序绳索”组合出来。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部纹理。代码里有中文注释，结构分成背景、链/辫子距离、正二十面体折叠、鼠标模式、raymarch 与 Phong 光照。 - GLSL 行数：277 - GLSL 字节数：8600 - 主要函数名：bk, braid, braid3, braidx, dlian, drawms, mainImage, map, sd12, softshadow, txb - 关键技术：polyhedral symmetry folding、icosahedron/dodecahedron local frames、braid SDF、torus-link chain SDF、mouse mode grid、fractal background、soft shadow、Phong-like shading ### 鼠标模式 mri = ivec3(iMouse.xyz / iResolution * 4.) 把鼠标位置分到 4x4 区域，mri.z = mri.y*4 + mri.x 作为模式号。drawms 在画面角落绘制交互圆点，如果鼠标进入圆点，会改变颜色通道并反转 mri，用于显示不同分区或后处理状态。 这不是物理交互，而是一个 shader 内部调试/展示 UI。 ### 背景 bk 用反复的复平面反演： - p = -p.yx / dot(p,p) - p.x = fract(p.x)-.5 生成灰色递归圆/花纹背景。某些 mri.z 模式会改变背景反相或高亮。 ### 链和辫子 dlian(p) 生成铁链式结构：把 x 方向归一到周期 cell，然后用…

**独特亮点**

多面体装饰优先做 symmetry folding，再在基本域里写一小段结构。；编织链可以先写成局部曲线坐标的 SDF，再映射到复杂路径上。；obj id 对调试复杂 SDF 非常重要，可用颜色模式查看各区域。；shader 内 UI 可以很轻量，只需几个屏幕空间圆和鼠标分区。；背景可用独立 2D 分形，不影响三维主体。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#472 Bacterium / 显微镜风格 SDF 细菌场景、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#764 cables2 / 极坐标多股线束 raymarch、#603 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面

**边界与注意**

- 几何高度压缩在 sd12 中，学习门槛高，改拓扑需要理解多面体反射。
- 鼠标模式以屏幕分区编码，可发现性一般，但适合作为作者调试工具。
- braid 与 chain 是视觉 SDF 近似，不是真正拓扑可解的实体绳结。

### #823 Full Spectrum Cyber / 赛博蜂巢隧道 shader

- 原站：https://www.shadertoy.com/view/XcXXzS
- 深读：[doc](../../../01-深读源文档/逐篇分析/XcXXzS-Full_Spectrum_Cyber.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Bloom_Glow、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个赛博蜂巢隧道 shader：沿路径构造六边形墙面，并在中心放置一个带二十面体球面映射线框的反射物体。主射线与反射射线各 raymarch 一次，叠加 KIFS 折叠纹理、发光格线和粉紫色调，形成高亮的科幻空间。

**做法拆解**

### 当前代码阅读 单 Image pass。path 定义飞行路径，de 是距离估计器。它先把点减去路径偏移，得到沿隧道前进的局部坐标；hexagon 和 hex 构造墙面的六边形图案，tcol 与 hexpos 记录当前六边形细节颜色/强度。 中心几何是一个被球面映射的多面体结构。icosahedronVerts 找到最接近的二十面体面和顶点，然后在每个三角面内连接六个三分点，形成球面上的六边形线框。march 先 raymarch 主体，再对命中法线做反射继续 march 一次，反射路径里叠加 KIFS 式折叠纹理和闪烁线条，生成玻璃/镜面通道效果。 ### 教学拆解建议 - 教学书中可和 Hexagons - distance、Digital Brain、Warped Grid 组成科幻图案/通道专题。 - 可补“hit record 设计”建议，把全局变量改成结构体。 - 前端标签建议增加 cyber-tunnel、icosahedron-lines、single-bounce-reflection。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。 学习说明： 一个赛博蜂巢隧道 shader：沿路径构造六边形墙面，并在中心放置一个带二十面体球面映射线框的反射物体。主射线与反射射线各 raymarch 一次，叠加 KIFS 折叠纹理、发光格线和粉紫色调，形成高亮的科…

**独特亮点**

六边形管道可通过“路径局部坐标 + hex distance”快速构建。；球面上的多边形线框可以先找到最近多面体面，再在该面内构造边线。；一次反射 march 足以给镜面物体和通道增加深度。；记录 hexpos、hitbol、tcol 这类全局命中信息，可以在 shading 中区分墙面和中心物体。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫

**边界与注意**

- 代码大量依赖全局临时变量，纯函数化和模块化难度较高。
- 视觉是强风格化赛博空间，不是物理准确的材质/照明。
- 粉紫色调和反射结构绑定很紧，换主题需要重调整体 palette。

### #937 Worms / 程序化 SDF 蠕虫/软管场景

- 原站：https://www.shadertoy.com/view/XsjXR1
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsjXR1-Worms.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、解析几何求交、曲线_线段距离、SDF_Raymarching、抗锯齿、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化 SDF 蠕虫/软管场景。shader 在重复 cell 中生成三根随时间扭动的细圆柱，用 hash 控制每格相位与配色，再用 raymarch、AO、法线高光和沿管身移动的亮带形成密集有机管线。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的 SDF raymarch。map 把 xz 平面每 2 个单位重复成 cell，用 hash 为每个 cell 生成相位和速度。每个 cell 内放三根沿 y 方向延伸的 cylinder，它们的 xz 坐标随 y 和时间做 cos/sincos 摆动，半径还叠加高频 sin(200*h.y) 形成环纹。返回值同时带距离、颜色 seed 和纵向参数。 intersect 做 sphere tracing，render 命中后计算 normal、ambient occlusion 和基于 seed 的余弦调色。管子颜色随法线、视线角和纵向条纹变化，另有一条沿管身移动的亮带，让画面像有脉冲沿着 worm 流动。相机固定在近距离俯视，AA 根据硬件性能开关，源码还包含 VR 入口。 ### 教学拆解建议 - 标签建议：受限源码、程序软管、重复 cell、圆柱轴线摆动、纵向参数材质、VR 入口。 - 授权处理：保留文字分析和链接，不纳入可训练语料或模板库。 - 教学中应强调它是 SDF 管线动画，不是真实虫群模拟。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。 学习说明： 一个程序化 SDF 蠕虫/软管场景。shader 在重复 cell 中生成三根随时间扭动的细圆柱，用 hash 控制每格相位与配色，再用 raymarch、AO、法线高光和沿管身移动的亮带形成密集有机管线。 学…

**独特亮点**

对长条有机物，沿 y 方向的 cylinder 加 xz 随 y/time 摆动，比建复杂曲线更便宜。；返回距离的同时返回 seed 和纵向坐标，可把几何命中信息直接用于颜色条纹。；细管密集场景的读图性依赖 AO、法线朝向增亮和雾化衰减。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#547 Oldschool Tube / 圆柱映射的旧派隧道 shader、#747 Crypt Roots / 程序根系洞穴 raymarch、#31 Hologram Boxes / 全息沙盘式 raymarch 场景

**边界与注意**

- 源码明确标注 Inigo Quilez 保留版权，禁止托管/分发/商用/非商用项目使用，并明确不能用于训练 AI 模型。
- 本文档仅作为本地个人理解和技术索引，不把该作品归入可训练语料。

### #31 Hologram Boxes / 全息沙盘式 raymarch 场景

- 原站：https://www.shadertoy.com/view/3tX3R4
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tX3R4-Hologram_Boxes.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM、高度场追踪、SDF_Raymarching、色调映射、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个全息沙盘式 raymarch 场景。它在圆形区域内重复生成大量细小竖直方块，用噪声动画控制高度，再沿视线累积蓝色体积光，形成像投影灯束扫过微型建筑群的科幻效果。

**做法拆解**

### 当前代码阅读 场景是单 pass raymarch。map 把 xz 平面重复成 0.2 的网格，每个格子里放一个很窄的竖直 box，高度由 animHeight 控制。animHeight 使用 fbm、时间相位和 7 秒左右的循环，把每个格子的高度做成不完全同步的起伏。 渲染分成两层：第一层 raymarch 到 box 表面，根据高度和圆形边界给蓝色发光材质；第二层沿相机射线做 60 次体积采样，把采样点投影到上方光源平面，使用该位置的 animHeight 累积光锥亮度。最后用 ACES/gamma 类处理压住高光，让中心区域非常亮但仍然有层次。 ### 教学拆解建议 - 标签建议：全息投影、网格 box 阵列、动画高度场、体积光锥、ACES tone mapping、科幻 UI。 - 教学中应把实体 box raymarch 与光锥采样分成两层。 - 可与音频频谱柱、城市沙盘、projection mapping 和 volumetric beam 案例互相链接。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个全息沙盘式 raymarch 场景。它在圆形区域内重复生成大量细小竖直方块，用噪声动画控制高度，再沿视线累积蓝色体积光，形成像投影灯束扫过微型建筑群的科幻效果。 学习要点： - 低成本全息沙盘可以从平面网格中的窄 box 阵列开始，几何本身简单，复杂度主要来自每个 cell 的高度动…

**独特亮点**

低成本“全息城市”可以用平面网格中的窄 box 阵列实现，复杂度主要来自高度函数。；体积光不必真的散射，可沿视线采样并查询同一个高度场来制造光柱存在感。；圆形边界和高度四次方亮度可以把简单几何变成更强的舞台式视觉。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫、#351 Maze Lattice / 迷宫 lattice 的表面化版本、#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#747 Crypt Roots / 程序根系洞穴 raymarch

**边界与注意**

- 几何本身很抽象，主要依赖光效成立。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader

- 原站：https://www.shadertoy.com/view/3XdXRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/3XdXRr-Just_another_cube.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、Bloom_Glow、色调映射、法线_阴影_AO、反射_折射_Fresnel、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简但完整的发光圆角立方体 raymarch shader。它用高阶幂距离场塑造近似立方体，用正弦细节和距离累积制造蓝色霓虹纹路，再配合法线、反射和 glow 得到暗场中的科幻几何体。

**做法拆解**

### 当前代码阅读 核心距离函数 D(p) 非常压缩：先旋转坐标，再通过高阶幂构造接近圆角立方体/超椭球的形状，并叠加高频正弦细节。函数还维护一个全局 glow 累积量 G，让射线靠近表面但未命中时也能贡献蓝色光晕。 mainImage 是紧凑 raymarcher：从相机发射射线，迭代表面距离；命中后用中心差分估算法线，计算反射、菲涅耳、天空/地面颜色和 glow，最后用平方根做近似 gamma。代码行数很少，但把距离场、法线、反射和发光都压进一个完整效果里。 ### 教学拆解建议 - 教学书中和 glow tracer、superquadric SDF、compact shader 三类交叉引用。 - 可补“Lp norm 从球到盒”的形状示意。 - 前端标签建议补 superquadric-cube、compact-raymarcher、distance-glow、cc0-template。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：核心样本。 学习说明： 一个极简但完整的发光圆角立方体 raymarch shader。它用高阶幂距离场塑造近似立方体，用正弦细节和距离累积制造蓝色霓虹纹路，再配合法线、反射和 glow 得到暗场中的科幻几何体。 学习要点： - Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。 - Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 gl…

**独特亮点**

Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。；Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 glow。；中心差分法线足够支撑小型 SDF demo 的反射和高光。；压缩 shader 也值得拆解，因为很多技巧被塞在短表达式里。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#500 The road to Hell / 周期 tube/hole 布尔隧道 shader、#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#552 Structures / 极简 SDF 结构实验、#31 Hologram Boxes / 全息沙盘式 raymarch 场景

**边界与注意**

- 源码标注 CC0。
- 代码高度压缩，可读性不如教学版本。
- 场景只有一个主体，复用时需要重新组织相机、材质和背景。

### #280 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr...

- 原站：https://www.shadertoy.com/view/fslcDS
- 深读：[doc](../../../01-深读源文档/逐篇分析/fslcDS-Trippy_Triangle.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、Hash、随机、噪声与 fBM、SDF_Raymarching、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO、次表面散射、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 box SDF 和旋转坐标拼出的彩色 Penrose triangle。主体由三条长方体梁构成，通过切割和视角制造不可能三角错觉，局部再用 Voronoi 裂纹和旋转小方块做破碎动画，配合强烈渐变和后处理形成迷幻几何效果。

**做法拆解**

### 当前代码阅读 单 Image pass。map 用多个 box SDF 拼出三条互相连接的长条，再通过旋转、切割和 tip 结构制造三角错觉。代码里还加入了随时间旋转的小 blocks，它们围绕主体出现，提供截图中漂浮和破碎的块。 一个特殊点是 Voronoi 破碎：vorMap 用在已经命中过一次之后的表面区域，把局部位置变换后作为噪声/裂纹遮罩，形成碎裂边。作者注释也说尝试过让 Voronoi 内部法线更准确，最后保留了较混乱但有效的结构。render 中正常 raymarch 主体，再用 normal、软阴影/SSS 近似和强色彩后处理塑造“trippy”观感。 ### 教学拆解建议 - 教学书中和 Refractive Polyhedron、Tribute to Marc-Antoine Mathieu 等构图型几何对照。 - 可补“固定视角错觉 vs 真实拓扑模型”的说明。 - 前端标签建议增加 impossible-object、orthographic-sdf、voronoi-crumble。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：风格化插画、海报、笔触与非真实感渲染、Hash、随机、噪声与 fBM。难度 3，定位：案例样本。 学习说明： 一个用 box SDF 和旋转坐标拼出的彩色 Penrose triangle。主体由三条长方体梁构成，通过切割和视角制造不可能三角错觉，局部再用 Voronoi 裂纹和旋转小方块做破碎动画，配合强烈渐变和后处理形成迷幻几何效果。 学习要点： - 不…

**独特亮点**

不可能物体可以不追求真实拓扑，而是为固定相机视角拼接局部 SDF。；box 梁、tip 切割和相机角度共同决定错觉是否成立。；Voronoi 纹理可作为局部破碎遮罩，不一定要完整改变几何拓扑。；强色彩渐变适合掩盖 SDF 拼接处的小瑕疵，同时增强海报感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#770 Echeveria / SDF 多肉植物生成器、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#160 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...

**边界与注意**

- 视觉高度依赖固定视角，开启自由相机后错觉会被破坏。
- map 中历史尝试痕迹较多，可读性不算干净。
- 破碎效果更偏装饰遮罩，不是物理碎裂模拟。

### #232 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader

- 原站：https://www.shadertoy.com/view/cs2GWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/cs2GWD-20221105_inercia_intended_one.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_musicstream_sdf_device_generator_quality）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、Hash、随机、噪声与 fBM、SDF_Raymarching、2D SDF 图形、音乐 FFT、纹理采样、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF 资产生成和程序控制台美术。

**做法拆解**

### 当前代码阅读 单 Image pass。pcg3d/pcg3df 为网格单元生成稳定随机；lofi/lofir 把坐标量化到低精度格点；sdbox 是大量面板、槽位、按钮的基础。map(p, grid) 根据随机哈希选择当前 cell 的模块类型：小旋钮、大旋钮、点阵屏、滑条、插孔、长条设备等，并返回距离与材质颜色。主函数做 raymarch、差分法线 nmap、LED 发光叠加和斜向光照。 它的核心不是“单个物体建模”，而是一个模块化设备生成器：每个格子用随机种子决定组件组合，因此大面积重复但不单调。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、Hash、随机、噪声与 fBM。难度 4，定位：案例样本。 学习说明： 一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF 资产生成和程序控制台美术。 学习要点： - 主体是模块化 SDF 设备生成器：dogrid() 管 cell traversal，pcg3df() 给每个格子稳定随机，map() 按格子类型组合设备模块。 - 每个 cell 可生成 speaker、EQ、kaosspad、knob、fader、button、meter、jack 等组件，形成大面积相似但不重复的控制台。 - lofi/lofi…

**独特亮点**

网格 cell 加稳定 hash，适合生成大量相似但不重复的部件。；lofi/lofir 坐标量化可以快速做像素屏、滑轨刻度和工业面板。；SDF 设备组件可按材质色和发光项分开返回。；音乐输入可以作为氛围标签，即使视觉主体不强依赖音频。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#747 Crypt Roots / 程序根系洞穴 raymarch、#937 Worms / 程序化 SDF 蠕虫/软管场景、#31 Hologram Boxes / 全息沙盘式 raymarch 场景

**边界与注意**

- 场景是面板集合，没有真实电子逻辑或交互。
- 组件类型高度定制，扩展需要继续补模块。
- 远景密度高，局部细节依赖固定视角。

### #407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验

- 原站：https://www.shadertoy.com/view/lstXRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/lstXRl-Ray_Marching_Experiment_43.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_displaced_refractive_shell_raymarch_deep）
- 技术标签：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、鼠标、纹理采样、Bloom_Glow、色散_RGB Shift
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

Ray Marching Experiment 43 是一个纹理位移的反射/折射球壳 raymarch 实验。它用 2D texture 在球面距离场上制造厚壳和绿色裂片，再用 cubemap 同时做反射与折射；命中后补 AO、软阴影、Fresnel、雾和材质色混合。它的独特之处是把常规 SDF 壳体、外部纹理位移和环境光学放在一起，形成类似腐蚀玻璃星球的材质观感。

**做法拆解**

### 当前代码阅读 这是 single image pass，输入包括一张 cubemap 和一张 2D texture。核心函数 map 返回 vec4(distance, color)，同时通过全局变量 dstepf 记录 map 调用量，用于最后增强画面亮度/边缘实验效果。 - GLSL 行数：183 - GLSL 字节数：5511 - 主要函数名：calcAO, calcNormal, displ, mainImage, map, march, softshadow - 关键技术：sphere tracing、纹理位移球壳、hollow shell SDF、cubemap reflection/refraction、AO、soft shadow、Fresnel、mouse camera ### 纹理位移 displ(p) 取 p.xz 作为纹理坐标，并加上 iTime*0.1 让纹理缓慢滑动。它返回： - dist：纹理亮度压缩成一个位移量。 - col：纹理灰度重复到 RGB，用于后续材质颜色。 map(p) 会用两种尺度采样： - disp1 = displ(p*.1) - disp2 = displ(p*.2) 低频位移用于紫色壳体，较高频位移用于绿色裂片/内层结构。 ### 空心球壳距离场 m = length(p) 是到球心距离。代码构造多个球面： - me = m - 4.78 + disp1.x：外侧边界。 - mi = m - 4.5 - disp1.x：内侧边界。 - mk = m - 4.5 + disp2.x：另一组 displaced surface。 mei = max(-mi,…

**独特亮点**

空心球壳可以用 max(-inner, outer) 快速表达。；同一张位移纹理用不同尺度采样，可得到外层大结构和内层小裂片。；对半透明/玻璃感，cubemap 反射 + 折射是低成本近似。；vec4(distance, materialColor) 是 SDF 场景里很实用的返回格式。；交互相机非常适合材质实验 shader，能快速检查高光和边缘。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#315 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#189 Steel Lattice / raymarched 钢铁晶格通道、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...

**边界与注意**

- 折射没有真正进入球体内部追踪，也没有厚度吸收或色散。
- 表面细节依赖外部纹理，换贴图会改变核心视觉。
- dstepf 是实验性全局副作用，读代码和复用时要特别小心。

### #647 Torus Hive / 蓝紫色的环形蜂巢/扭结结构

- 原站：https://www.shadertoy.com/view/NsdXzf
- 深读：[doc](../../../01-深读源文档/逐篇分析/NsdXzf-Torus_Hive.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hex_torus_hive_glow_deep）
- 技术标签：火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照、SDF_Raymarching、Bloom_Glow、分形_空间折叠、Voronoi_Cellular、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 hex metric torus hive shader。它用六边形范数 hexa 替代普通长度，构造出硬边蜂巢感的 torus/knot 截面；截面经过旋转和双层 abs 折叠形成多层沟槽；再与一个上下移动的发光球做并集，通过全局 glow 累积、AO、specular 和蓝紫配色形成等轴测发光装置。 在学习地图里，它是“改变距离度量改变造型语言”的案例。普通 torus 一旦从 Euclidean length 换成 hex norm，就会从圆润甜甜圈变成蜂巢/折纸/硬表面结构。

**做法拆解**

### 当前代码阅读 hexa(vec2 p) 是关键基础： 它不是 length(p)，而是六边形范数。用它做距离时，圆会变成六边形/蜂巢状轮廓。 torus(vec3 p, vec2 rs) 先在 xy 平面计算 hex 半径： 普通 torus 通常用 length(p.xy)-R，这里改成 hexa(p.xy)-R，所以环的主轮廓有六边形截面感。之后它把局部截面旋转、折叠成层状槽： 两层 abs 把截面折出重复嵌套边，最终再用 hexa(q)-rs.y 得到六边形管壁。 SDF(vec3 p) 先对视角/场景做固定旋转： 这让画面呈现等轴测角度。随后计算 torus hive： 注意这里使用 p.xzy 调整轴向。球体随时间在 y 方向上下移动： min(t,s) 是 torus 和球的并集。g1 是全局光晕累积，每次 SDF 被采样都会根据到球的距离加一点亮度。严格来说这不是纯函数式 SDF，因为它有副作用；但在短 shader 中用来快速得到中心发光。 主函数是正交风格 raymarch：相机 origin 根据屏幕 uv 平铺在 z=-50 平面，方向固定向 +z： 命中后用差分法线、三次 AO 采样、半角 specular 和蓝紫/青色混合着色。最后 col += g1*0.5 加上中心球的 glow。 ### 教学拆解 建议按五步读： 1. 先对比 hexa(p) 和 length(p)，理解六边形度量。 2. 再读 torus 的 hexa(p.xy)-rs.x，理解主环形轮廓。 3. 再读 abs(abs(q)-.6)-.3，理解层叠槽如何产生。 4. 再读 SDF 中 torus 与 sph…

**独特亮点**

用多边形范数替换欧氏长度，可以快速改变 SDF 风格。；双层 abs 折叠适合做嵌套台阶、槽线和蜂巢边。；正交 raymarch 适合展示雕塑式几何。；小发光体可以用距离反比在 SDF 采样时累积 glow。；多个 AO 半径叠加能给简单几何增加层次。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader、#603 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面、#797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道

**边界与注意**

- g1 是全局副作用，SDF 不再是纯函数；复杂化后容易导致调试困难。
- 没有真实阴影或反射，材质主要靠 AO/specular 和配色。
- hexa 度量带来硬边美感，但不适合需要真实圆形截面的 torus。

### #685 Endless living creature / 极简有机体 raymarch shader

- 原站：https://www.shadertoy.com/view/tljXWy
- 深读：[doc](../../../01-深读源文档/逐篇分析/tljXWy-Endless_living_creature.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_repeated_smoothmin_organic_creature_deep）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、曲线_线段距离、SDF_Raymarching、Bloom_Glow、Blur_Gaussian_Bokeh、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简有机体 raymarch shader。它在 x 方向重复空间，通过 abs folding、双平面旋转和逐层缩小的 smoothmin 球体融合，生成无限延展的软组织结构；raymarch 用少量步数和 dither 命中，直接用剩余步数与总距离着色，形成颗粒化的白灰生物表面。 在学习地图里，它是“smoothmin 如何制造活体感”的案例。重点不是完整生物解剖，而是理解重复、折叠、旋转、融合和时间缓动如何让简单球体变成有机形体。

**做法拆解**

### 当前代码阅读 参数区定义了生物体的风格： count 是折叠/球体层数，range 控制每次 abs fold 后的偏移，radius 是初始球半径，blend 是 smoothmin 融合宽度，falloff 控制后续球体逐层缩小。 geometry(vec3 pos, float time) 是核心。它先把时间和 x 坐标混合： repeat 让 x 方向无限重复，pos.x+iTime 让结构沿横向流动。t 被 floor + smoothstep(fract) 处理后，运动不是完全线性，而是有分段停顿/缓动，像活体收缩。 循环从大到小折叠坐标并融合球体： abs(pos.x)-range*a 是一维镜像折叠，制造左右对称的连续器官节；xy 和 zy 两个平面旋转让球体链条扭曲成复杂有机轮廓；smoothmin 把每个球融合成软组织，而不是硬球串；a 逐层缩小，让结构从大块到细节自然递减。 raymarch 只有 20 步。它对每步距离加一点 dither： 命中条件是 dist < 0.001 * total，随总距离放宽，适合这种远近尺度变化的形体。返回值不是材质光照，而是 float(index)/float(count)，也就是“还剩多少步命中”。越快命中越亮，边缘和复杂区域因为步数变化产生颗粒/层次。 主函数可做时间多采样 motion blur： 当前默认 motion_frames=1，但结构已经预留。最后颜色按 raymarch 强度乘蓝灰，再根据 total 加暖色距离辉光： ### 教学拆解 建议按五步读： 1. 先读 repeat(pos.x+iTime,5)，理解无限横向延展。…

**独特亮点**

有机体可以从重复球体和 smoothmin 开始，不必先设计完整骨架。；abs folding 加尺度递减能快速生成节肢、触手、珊瑚、肉质褶皱。；时间先分段再 smoothstep，可以制造有生命感的缓动。；用 raymarch 步数直接着色适合抽象体积/颗粒有机效果。；少量 dither 能打破光滑表面，让有机体更像颗粒组织。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#558 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景、#610 Mike / 高质量的 SDF 角色建模案例、#248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader

**边界与注意**

- 没有真实法线、光照、阴影或材质，形体读数主要靠步数亮度。
- 生物语义是抽象的，不能直接当成具体角色模型。
- 默认 motion blur 只有 1 帧，动态拖影需要提高 motion_frames 并承担性能成本。

### #755 Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心...

- 原站：https://www.shadertoy.com/view/wl2SRK
- 深读：[doc](../../../01-深读源文档/逐篇分析/wl2SRK-Neon_Tunnel.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sdf_neon_tunnel_glow_accumulation_deep）
- 技术标签：火焰、极光、闪电、等离子与能量线、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、曲线_线段距离、SDF_Raymarching、2D SDF 图形、纹理采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Neon Tunnel 是一个以 SDF 路径和 glow accumulation 为核心的霓虹隧道 shader。它用同一条 displacement 曲线驱动相机、管线、圆环和周期立方体；raymarch 过程中不断调用 SDF，并把接近发光盒子的距离转成全局 glow 累积。它展示了能量通道类效果可以少做表面光照，多做路径、重复和近场发光积分。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖 1 张纹理作为颜色查表/调色输入。源码自称 quick prototype，结构直接但有全局状态副作用。 - GLSL 行数：143 - GLSL 字节数：3814 - 主要函数名：displacement, sdBox, sdTube, sdTube2, sdTorus, opSmoothUnion, map, intersect, mainImage - 关键技术：SDF tube/torus/box、周期重复、路径 displacement、smooth union、glow accumulation、相机沿路径飞行 ### 路径 displacement displacement(p) 根据 z 位置生成一个周期性 xy 偏移，包含正弦和余弦，并随 PHASE 动画。相机 origin、target 以及各种 SDF 物体都会使用这个位移，所以整条通道沿同一条弯曲路径运动。 这比直接在直线 z 轴上摆物体更自然：隧道、圆环、立方体和相机共享一条“轨道”。 ### SDF 组件 map(pos) 组合了几类形体： - sdTube：主通道管线。 - sdTorus：沿 z 周期重复的圆环。 - sdTube2：额外三条细管，形成三叉光线。 - sdBox：沿 z 周期重复的小立方体，旋转并从纹理读取颜色。 前三类用 smooth union 软连接，最后再和小立方体取 min。画面中心亮块和周围环线都来自这些 SDF 组件。 ### glow accumulation sdBox 会根据当前位置到盒子的距离计算 lastglow，并把它加到…

**独特亮点**

隧道飞行中，相机和场景共用路径函数能保持运动一致。；发光 VFX 不一定要命中表面，raymarch 近场累积也很有效。；周期重复小物体能给通道提供速度感和节奏点。；纹理可以作为颜色查表，不一定是传统贴图。；快速原型里可以用全局 glow 状态，但正式工程应改成显式返回。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#537 Neon World / 重复 SDF 构建的霓虹通道 shader、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader

**边界与注意**

- glow、lastglow、cubeColor 是全局副作用，代码可控性较差。
- 没有真实表面着色、遮挡或体积散射，视觉主要靠发光堆叠。
- 依赖纹理查表决定盒子颜色，换资源会改变节奏和色彩。

### #870 sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader

- 原站：https://www.shadertoy.com/view/XfXGz4
- 深读：[doc](../../../01-深读源文档/逐篇分析/XfXGz4-sincos_3d.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、2D 形状函数、mask 与抗锯齿、曲线_线段距离、SDF_Raymarching、鼠标、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 3D sine/cosine 霓虹曲线 shader。它用宏定义两条参数曲线和端点球的距离场，通过短 raymarch 得到空间线管，再用距离振荡和通道混合生成青粉发光。

**做法拆解**

### 当前代码阅读 代码很短，主要靠三个宏。A(v) 根据鼠标或时间构造旋转矩阵，W(v) 计算当前点到 sine/cosine 空间曲线的距离，P(v) 计算端点球。主循环最多 raymarch 50 步，把相机点变换到旋转后的空间，使用 min(max(p.x+lt, W(sin)), P(sin)) 和同样的 cos 距离场合成两条曲线。 颜色来自 march 距离和两条曲线的距离 k，把蓝/粉通道交错相加，形成发光轮廓。它没有复杂照明，价值在“用三角函数直接写曲线距离场”的简洁表达。 ### 教学拆解建议 - 标签建议：参数曲线、函数可视化、曲线 SDF、霓虹发光、鼠标旋转、极简 raymarch。 - 教学练习：把 sin/cos 换成 Lissajous 或音频函数，观察距离场结构是否仍稳定。 - 需要说明：这里没有真实 bloom，发光来自颜色函数和高对比距离叠加。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：坐标系统、时间驱动与调色、2D 形状函数、mask 与抗锯齿。难度 2，定位：案例样本。 学习说明： 一个极简 3D sine/cosine 霓虹曲线 shader。它用宏定义两条参数曲线和端点球的距离场，通过短 raymarch 得到空间线管，再用距离振荡和通道混合生成青粉发光。 学习要点： - 参数曲线可以直接转成距离函数：把 p.x 当曲线参数，比较 p.yz 与 sin/cos 函数值，就得到到曲线管的近似距离。 - A 负责鼠标/时间旋转，W 负责波形管距离，P 负责端点球；三个宏…

**独特亮点**

参数曲线可以直接转成距离函数，适合教学“函数图像到 SDF”的转换。；宏虽然压缩，但这里清楚表达了 rotate、wave、point 三层结构。；对数学可视化类 shader，保留公式比保留风格标签更重要。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader、#797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#24 CineShader Lava / 简洁的 CineShader raymarch 模板

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 视觉依赖动画和鼠标旋转，静帧只能看到一个角度。

### #500 The road to Hell / 周期 tube/hole 布尔隧道 shader

- 原站：https://www.shadertoy.com/view/Mds3Rn
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mds3Rn-The_road_to_Hell.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_periodic_boolean_tube_tunnel_deep）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个周期 tube/hole 布尔隧道 shader。它用 mod 在不同坐标平面上重复圆形距离场，生成 tunnel、hole、tube、bubble 等基础结构，再用 min/max/mix 和符号翻转做并集、交集和裁切；相机沿 z 前进并旋转，固定步数 march 后用近似法线和距离调色，形成 64k intro 风格的地狱道路。 在学习地图里，它是“布尔组合如何堆出复杂隧道”的案例。它说明早期 demoscene shader 常靠周期 primitive 干涉，而不是大段噪声或贴图。

**做法拆解**

### 当前代码阅读 基础相机从屏幕坐标得到 ray： 相机沿 z 方向前进，同时 ray 做 y/z 与 x/y 旋转，制造坠入隧道的旋转感。 draw_scene(vec3 p) 中每个结构都是周期距离。比如 tunnel1： 这表示 xy 平面上以 tunnel1_p 为周期重复的圆形管结构。tunnel2 类似，但半径随 y 和 z 的 cosine 波动： hole1/hole2/hole3 分别在 xz、yz、xy 平面上生成不同周期和半径的孔洞。tube 是更细的周期管，半径随 z 高频震荡；bubble 是很小的周期泡状结构。 最终布尔组合集中在一行： 这里 min 倾向并集，max 倾向交集/裁切，负号把内外翻转。虽然可读性压缩，但可以理解为：用两个大 tunnel 定义主结构，用 hole 系列挖穿和裁切，再用 -tube 限制/叠入细管。复杂感主要来自多个不同周期结构相互干涉。 主函数固定 march 96 步： 没有 early break，符合 64k intro 的紧凑写法。命中后用三个偏移点估计法线： 这不是标准中心差分，因为没有减去基准值，但在这个高对比风格里足够得到表面方向变化。最终颜色由法线分量、距离 t 和屏幕 y 混合得到，没有真实材质模型。 ### 教学拆解 建议按六步读： 1. 先读 mod(p.xy,period)，理解周期圆形结构。 2. 再分别看 tunnel/hole/tube/bubble，把每个 primitive 单独画出来。 3. 再读最终 return max(min(...),-tube)，逐层拆布尔关系。 4. 再读相机旋转，理解为什么画面像向前坠落…

**独特亮点**

mod 加圆形距离是周期管道和孔洞的基础。；不同平面的周期结构相互布尔，会产生很高的视觉密度。；64k intro 风格常用固定步数、短公式和经验调色。；小幅半径 cosine 扰动能让重复结构不那么死板。；相机旋转比几何动画更便宜，也能制造强运动感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader、#647 Torus Hive / 蓝紫色的环形蜂巢/扭结结构、#90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫、#522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner

**边界与注意**

- 距离函数经过复杂布尔和符号翻转后不严格，march 稳定性依赖保守系数。
- 没有 early break，固定 96 步在空白区域也会计算。
- 法线估计不标准，适合风格化但不适合真实光照。

### #764 cables2 / 极坐标多股线束 raymarch

- 原站：https://www.shadertoy.com/view/wlKXWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/wlKXWc-cables2.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_polar_cable_bundle_sphere_reaction_deep）
- 技术标签：空间重复、镜像、折叠与分形距离估计、法线、阴影、AO 与基础光照、曲线_线段距离、SDF_Raymarching、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

cables2 是一个极坐标多股线束 raymarch。它在距离场中循环枚举 50 根围绕环形分布的细 cable，用最小距离得到线束表面，并用 moving reaction sphere 对局部空间做指数衰减拉动；命中后根据 cable id 生成蓝、白、棕条带色。它的学习价值在于展示复杂线束可以用“极坐标截面 + 多管最小距离”快速生成。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部纹理。核心 de(p) 返回 vec2(distance, cableId)，距离用于 marching，id 用于命中后的条纹配色。 - GLSL 行数：101 - GLSL 字节数：2468 - 主要函数名：de, mainImage, rotate2D, trace - 关键技术：raymarching、polar cable repetition、many-tube minimum distance、moving reaction sphere、id-based coloring、depth attenuation ### 反应形变 de 先把空间旋转并平移，然后定义一个移动点： - reaction = vec3(cos(iTime),0,sin(iTime))*3.0 位置会被向这个点拉动： - p += exp(-length(reaction-p)) * normalize(reaction-p) 距离 reaction 越近，拉动越明显。缩略图中的白球附近线束被挤压/牵引的感觉来自这个局部空间形变，而不是真实物理碰撞。 ### 多根 cable 的极坐标枚举 代码把 xz 平面转成极角： - r = atan(p.z, p.x) * 3.0 然后循环 50 次。每次把 r 往前推进一点，并用黄金比例相关的 sin(i*1.618*TAU) 给每根线一个半径偏移 s。每根 cable 的局部截面距离是： - q = vec2(length(p.xz) + cos(r)*s - 3.0, p.y + sin(r)*s) - dd =…

**独特亮点**

多股线束可以先做截面分布，再沿环形空间展开。；距离场返回 id 能在没有材质系统时实现条纹配色。；局部空间形变可用 exp(-distance) 做软影响半径。；线束类 shader 不一定需要真实光照，id 色和深度衰减也能读出结构。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#820 yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个交互式多面体编织链 SD...、#472 Bacterium / 显微镜风格 SDF 细菌场景、#614 GCLH [Commented] / 注释友好的 SDF 地砖 + DNA helix raymar...

**边界与注意**

- 线束不是可控拓扑建模，更多是环形分布的视觉近似。
- 没有 normal lighting，材质体积感主要靠颜色和深度衰减。
- reaction 是空间形变，不是物理约束或碰撞解算。

### #17 Happy Jumping / 用 SDF 搭出的软体卡通角色动画

- 原站：https://www.shadertoy.com/view/3lsSzf
- 深读：[doc](../../../01-深读源文档/逐篇分析/3lsSzf-Happy_Jumping.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_sdf_character_animation_quality）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、半透明、次表面散射与有机材质、曲线_线段距离、SDF_Raymarching、法线_阴影_AO、体积渲染、可完整预览、布料_软体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 搭出的软体卡通角色动画。它把椭球、球和变半径 stick 平滑融合成身体、四肢、眼睛和耳朵，再用时间曲线驱动跳跃、眨眼和姿态变化。背景树和地形同样是程序化软形体，整体形成一个可爱的低多边形/黏土感小场景。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。角色、地面、树木都由 SDF 组成。map 接收动画时间，把球、椭球、stick 等距离函数组合成身体、头、眼睛、耳朵、手脚。smin / smax 用于把身体部件平滑融合。raycast 做求交，calcNormal、calcSoftshadow、calcOcclusion 给角色加体积感。 角色“跳”和“看”的感觉来自对时间参数的曲线化处理，而不是骨骼动画。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、半透明、次表面散射与有机材质。难度 3，定位：案例样本。 学习说明： 一个用 SDF 搭出的软体卡通角色动画。它把椭球、球和变半径 stick 平滑融合成身体、四肢、眼睛和耳朵，再用时间曲线驱动跳跃、眨眼和姿态变化。背景树和地形同样是程序化软形体，整体形成一个可爱的低多边形/黏土感小场景。 学习要点： - SDF 不只适合硬表面；椭球、球和 variable-radius stick 通过 smin 融合后，可以形成果冻感身体、四肢和耳朵。 - 角色动画不是骨骼系统，而是少数 phase 控制身体压缩、跳跃位移、四肢摆动、眼睛眨动和视线方向。 - smin 决定身体部件是否像有机整体，smax 和局部切割则负责嘴部、凹陷或形体边界，二者一起塑造卡通轮廓。 - 眼睛和表情比材质更重要；清晰轮廓、眨眼时序和朝向变化决定角色是否“活”，而不是纹理复杂度。 - AO、soft shadow 和简单材质 id 让软体角色保…

**独特亮点**

SDF 不只适合硬表面，也适合软体角色。；smin 是把身体部件融合成“有机整体”的关键。；动画可以先设计少数 phase，再把各部件映射到这些 phase。；卡通角色要优先保证轮廓和表情读得清楚。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#715 Flying Centipede / 单 pass 程序生物 shader、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#466 Meditation for dummies / SDF 人头角色建模 shader、#154 Dolphin / 无模型的程序化海豚 shader

**边界与注意**

- 作者注释说角色经常 off-model，说明这种程序角色对参数很敏感。
- 固定构图和角色比例强绑定，扩展成通用角色系统不容易。
