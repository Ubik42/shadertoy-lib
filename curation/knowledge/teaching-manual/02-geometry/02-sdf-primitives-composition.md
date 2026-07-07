# 2.2 SDF 基元、布尔组合与 Raymarching

[返回教学手册目录](../README.md)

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

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #2 Raymarching - Primitives / SDF/raymarching 基元图鉴 | 已深读，可直接学习（reviewed_visual_and_code） | 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 ra… | [doc](../../../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) |
| #143 HOWTO: Ray Marching / ray marching 入门教学 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个 ray marching 入门教学 shader。它用 LESSON 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距… | [doc](../../../deep-generated/shaders/XllGW4-HOWTO_Ray_Marching.md) |
| #293 Ray Marching: Part 1 / SDF ray marching 入门教程 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。 | [doc](../../../deep-generated/shaders/llt3R4-Ray_Marching_Part_1.md) |
| #693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | 已深读，可直接学习（reviewed_visual_and_code_cc0_tutorial） | 这是一个非常适合人类学习的 SDF 教程条目。它没有炫技压缩，反而把 raymarching 的每一步用长变量名和注释展开：如何生成相机射线，如何用 SDF 表示球和盒子，如何用距离作为步长前进，如何求法线和上色。 | [doc](../../../deep-generated/shaders/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |
| #804 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | 已深读，可直接学习（reviewed_visual_and_code_raymarch_template_mit） | 一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。 | [doc](../../../deep-generated/shaders/WtGXDD-RayMarching_starting_point.md) |
| #672 Ray Marching: Part 2 / ray marching 教程 shader | 已深读，可直接学习（reviewed_visual_and_code_raymarching_tutorial_part2） | 一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。 | [doc](../../../deep-generated/shaders/lt33z7-Ray_Marching_Part_2.md) |
| #461 Raymarching Basic / 极简 raymarching 基础示例 | 已深读，可直接学习（reviewed_visual_and_code） | 一个极简 raymarching 基础示例。它用一个 map 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。 | [doc](../../../deep-generated/shaders/Ml2XRD-Raymarching_Basic.md) |
| #756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | 已深读，可直接学习（reviewed_visual_and_code_mit） | 一个用解析二次 Bezier 距离函数构造三维有机曲线的 raymarch shader。它把曲线最近点、连续段生成、曲线表面 UV、纹理位移、法线、阴影和 AO 放在一个单 pass 里，是学习“程序曲线变成可渲染 SDF”的高价值样本。 | [doc](../../../deep-generated/shaders/ldj3Wh-Quadratic_Bezier_-_distance.md) |

### 横向比较顺序

- 空间重复、镜像、折叠与分形距离估计：15 个。先读 #834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#566 Splitting DNA / 原子级 DNA 双螺旋 SDF shader、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 大型场景组织、材质 ID、模块化与镜头：12 个。先读 #848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#924 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...、#708 Mike / 高质量的 SDF 角色建模案例，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 读 ShaderToy 工程、拆函数与调试：9 个。先读 #2 Raymarching - Primitives / SDF/raymarching 基元图鉴、#143 HOWTO: Ray Marching / ray marching 入门教学 shader、#293 Ray Marching: Part 1 / SDF ray marching 入门教程 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 法线、阴影、AO 与基础光照：7 个。先读 #490 Metaballs - Quintic / 演示 quintic falloff 的 metaballs...、#261 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#533 Echeveria / SDF 多肉植物生成器，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Hash、随机、噪声与 fBM：7 个。先读 #368 Whack-A-Mole Pistons / CC0 的程序化活塞阵列、#390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#392 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #451 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader | 生成记录，待确认深度（reviewed_code_preview_limited） | 一个以人体骨骼和骷髅为主题的 SDF 雕刻 shader。它用经典 CSG primitive 拼出复杂骨骼形体，再通过时间驱动的旋转和 soft boolean 制造有机形变，最后用 AO、软阴影、fresnel、cubemap 反射和… | [doc](../../../deep-generated/shaders/DlyyWR-DULL_SKULL_-_Prometheus.md) |
| #484 tardigrade / 多 pass 的程序化水熊虫模型 | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 一个多 pass 的程序化水熊虫模型。主体在 Buffer A 中用多组椭球 SDF 和 smooth CSG 建模，后续 buffer 做模糊，Image pass 再进行噪声扭曲和色调强化。 | [doc](../../../deep-generated/shaders/ldcyW4-tardigrade.md) |
| #370 Insect / 固定输入纹理驱动的程序化昆虫动画 | 生成记录，待确认深度（reviewed_code_preview_failed_restricted） | 一个固定输入纹理驱动的程序化昆虫动画。它用路径函数移动身体，用两段 IK 解出六条腿的脚点和膝部，再把 ellipsoid 身体、眼睛和分段腿的 SDF 平滑合并，配合地形高度场、纹理 bump、软阴影和跟随相机表现一只在地面上行走的生物。 | [doc](../../../deep-generated/shaders/Mss3zM-Insect.md) |
| #236 Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须... | 生成记录，待确认深度（reviewed_code_preview_failed） | 一个基于 spherical Fibonacci 点分布的有机触须物体 shader。它把球面方向映射到均匀采样点，沿这些方向长出交替长度的触须和末端球体，再用扭转、bump 法线和假次表面背光塑造旋转的生物状形体。 | [doc](../../../deep-generated/shaders/3tXXRn-Tentacle_Object.md) |
| #783 GCLH [Commented] / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | GCLH [Commented] 是一个以程序几何为核心的三维 shader。代码结构属于 image + common，主要技术线索包括 raymarching / sphere tracing、lighting / material … | [doc](../../../deep-generated/shaders/Mt33W2-GCLH_Commented_.md) |
| #368 Whack-A-Mole Pistons / CC0 的程序化活塞阵列 | 生成记录，待确认深度（reviewed_code_preview_failed_cc0） | 一个 CC0 的程序化活塞阵列。它用 rhombic dodecahedron 3D 镶嵌的二维切片生成大小变化的圆孔，再为每个 cell 分配弹簧相位，让金属活塞像打地鼠一样随机上下弹出；材质使用拉丝金属、伪反射遮蔽和噪声粗糙度。 | [doc](../../../deep-generated/shaders/WtXcWB-Whack-A-Mole_Pistons.md) |

本章学习目标：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

## 本章技术分布

- Shader 数量：91
- 难度范围：1-5
- 角色结构：核心 41，参考 18，教程 13，案例 11，进阶 8
- 预览能力：完整可预览 86，媒体缺失 5
- 整理质量：已深读 74，结构化草稿 12，其他生成/未知 5

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/几何生成/SDF_Raymarching | 91 |
| 技术实现/运行能力/可完整预览 | 86 |
| 技术实现/渲染与材质/法线_阴影_AO | 78 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 46 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 42 |
| 技术实现/运行能力/依赖外部媒体 | 37 |
| 技术实现/音视频与输入/纹理采样 | 34 |
| 技术实现/程序信号/Hash_随机 | 29 |
| 技术实现/渲染与材质/体积渲染 | 29 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 22 |
| 技术实现/音视频与输入/鼠标 | 20 |
| 技术实现/后处理/色调映射 | 18 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 空间重复、镜像、折叠与分形距离估计（15）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra... | 4 | 教程 | 对 Truchet arc 做贴图时，必须先确定最近的 arc center，否则 UV 会跳变。；atan() 可把管截面角和沿弧方向都转成连续 UV 轴。；raymarch … |
| #566 Splitting DNA / 原子级 DNA 双螺旋 SDF shader | 5 | 参考 | 复杂分子可先拆成原子球集合，再用平滑并集得到连续球棍风格。；对重复结构，cell id 既可做空间加速，也可驱动随机碱基组合。；raymarch 中检测射线远离当前 strand… |
| #696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景 | 5 | 参考 | 把昆虫拆成腹部、胸部、头、触角、腿这些局部 SDF 模块，复杂度比一次写整体模型低很多。；两圆/两段长度求交可作为腿部 IK 的轻量替代，用 capsule 连接即可形成可信腿部… |
| #702 ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader | 5 | 参考 | 复杂角色 SDF 可以拆成脸部器官级函数，逐段用 smin/smax 调整局部体积。；用 helix() 一类数学距离场裁剪具象模型，可以快速得到强风格化结构。；对静态或近静态昂… |
| #351 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫 | 4 | 进阶 | 3D Truchet 可以通过随机轴重排快速获得方向变化，不需要存储实际网格。；复杂装饰 tube 先做粗距离筛选，再只细算最近分支，是高密度 SDF 场景的重要优化。；同一距离… |
| #519 Maze Lattice / 迷宫 lattice 的表面化版本 | 4 | 核心 | 重复 cell 的随机朝向可以只由 cell ID hash 决定，不需要存储拓扑。；法线采样时顺便算二阶差异，是 shader 中做几何边缘描边的实用方法。；对 cuboid/… |

### 大型场景组织、材质 ID、模块化与镜头（12）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景 | 5 | 参考 | 角色建模可分为身体 ellipsoid、四肢 segment/ellipsoid、尾巴/脖子 Bezier tube、头部局部变换几个模块。；用简化 SDF 版本服务阴影查询，可… |
| #924 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre... | 5 | 参考 | 矩形 shape grammar 不一定要写通用树结构，固定几种 split 模板并 hash 参数也能生成丰富 greeble。；对战壕这类有明确边界的场景，先用解析平面粗跳到… |
| #708 Mike / 高质量的 SDF 角色建模案例 | 5 | 参考 | 角色身体可以先用少数大 ellipsoid 建体块，再用 segment capsule 补四肢和手指。；map() 返回距离和材质 id，可以让单 pass 内部完成复杂材质分… |
| #744 Flying Centipede / 单 pass 程序生物 shader | 5 | 参考 | 用一条 parametric path 描述整条脊柱，再在局部 Frenet-like 坐标系中生成每个节段，适合蛇、龙、虫类和触手。；只评估离 ray 当前点最近的少数节段，可… |
| #847 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景 | 5 | 参考 | 复杂角色可以先做包围球测试，减少未命中射线的高成本 map() 计算。；calcNormal() 同时估算 edge metric，可以驱动自适应 AA。；场景材质 id 用正负… |
| #451 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader | 5 | 参考 | 复杂 SDF 角色可以先用 capsule/ellipsoid/rounded box 定大形，再用 smooth subtraction 切洞。；手指、牙齿等重复细节适合写成小… |

### 读 ShaderToy 工程、拆函数与调试（9）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #2 Raymarching - Primitives / SDF/raymarching 基元图鉴 | 2 | 参考 | 写新 SDF 场景时，可以直接借鉴“距离 + 材质 id”的 map 结构。；基元单独写函数，组合时用 union/min 逻辑。；软阴影、AO、法线估计和棋盘过滤是 SDF 场… |
| #143 HOWTO: Ray Marching / ray marching 入门教学 shader | 3 | 教程 | 教学型 shader 可以把“场景定义”和“renderer”分离，课程只改 draw/DE。；LESSON 宏适合做可编译裁剪的示例库，避免每个例子复制完整 ray march… |
| #293 Ray Marching: Part 1 / SDF ray marching 入门教程 shader | 1 | 教程 | 最小可教学 ray marcher 应只保留 SDF、射线方向和距离步进。；命中阈值 EPSILON 与最大距离 MAX_DIST 是理解稳定性的第一组参数。；用纯色输出能让初学… |
| #693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | 2 | 教程 | SDF 返回 vec2(distance, id)，可以在同一个 map 中同时做几何合并和材质分派。；初学教程里保留长变量名和分段注释，比追求短代码更利于 AI 和人类理解。；… |
| #804 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | 1 | 教程 | 保持 GetDist() 独立，后续替换几何时不用动 march 和 shading。；MAX_STEPS / MAX_DIST / SURF_DIST 是调试性能和质量的核心开… |
| #672 Ray Marching: Part 2 / ray marching 教程 shader | 2 | 教程 | shortestDistanceToSurface 是最标准的 SDF march 模板，适合新 shader 从这里扩展。；estimateNormal 的三轴有限差分是 SD… |

### 法线、阴影、AO 与基础光照（7）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #490 Metaballs - Quintic / 演示 quintic falloff 的 metaballs... | 4 | 教程 | metaballs 的 field 函数要关注导数连续性，quintic 比 cubic 更适合平滑法线。；对每个 blob 设置 bounding sphere，可在影响范围外… |
| #261 Danger Noodle / 纯 SDF 建模的近景蛇头 shader | 4 | 进阶 | 生物头部可由拉伸球体和平滑布尔组合建立基础体块。；鳞片可以在局部 UV 中生成，再反馈到距离/材质，而不是依赖贴图模型。；曲率估计能帮助鳞片和头部边缘获得更自然的高光。；鼠标视角… |
| #533 Echeveria / SDF 多肉植物生成器 | 4 | 核心 | 植物叶序可以用极坐标 cell 和角步长控制，而不必逐片手写位置。；lightingPass 这类标记适合区分主 raymarch 的快速包围体和法线/阴影阶段的精确距离。；单片… |
| #88 Abstract Corridor / 抽象破碎隧道 raymarch | 3 | 核心 | 隧道中心线 path(z) 应同时作用于相机、光源和距离场。；粗几何放 SDF，细划痕放 bump map，可以控制成本。；曲率函数很适合给抽象 SDF 增加“网格/硬边”读感。 |
| #377 Sculpture III / 单 pass 的抽象程序雕塑 shader | 4 | 核心 | 简单 SDF 基元加周期形变可以快速产生有机雕塑。；AO 对这种凹陷和薄片结构很关键，能把层次从纯反射中分离出来。；中性背景能突出高光轮廓，适合展示几何本身。；环境采样可作为材质… |
| #439 MetaHexaBalls / 早期 metaball/hexa-ball raymarch... | 3 | 核心 | metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。；低步数 AO 可以分别用于 ambient、diffuse … |

### Hash、随机、噪声与 fBM（7）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/Hash_随机。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #368 Whack-A-Mole Pistons / CC0 的程序化活塞阵列 | 4 | 核心 | 通过改变 3D 镶嵌的切片高度，可以把规则空间结构变成丰富的 2D 圆阵列。；spring 型时间曲线比普通 sin 更适合机械弹跳。；cell ID 同时驱动相位、旋转、颜色和… |
| #390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron... | 4 | 核心 | 用定制 cellular tile 替代完整 Voronoi，可显著降低实时三维表面的开销。；path(z) 是隧道类 shader 的关键抽象，可同时驱动相机、灯光和 SDF … |
| #392 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例 | 4 | 核心 | 用包围盒求交限制 march 区间，是封闭 SDF 物体的重要优化。；多尺度球场可作为“真正有体积孔洞”的替代方案，比贴图 bump 更真实。；smax/平滑布尔决定孔洞边缘硬软… |
| #542 Inside the torus / 从 torus 内壁观察的 gyroid raymarch | 3 | 核心 | length(vec2(baseDistance, patternField))-radius 可以把几何外形和程序纹理场融合成真实起伏。；gyroid 函数很适合给平滑曲面增加… |
| #976 Oldschool Tube / 以程序几何为核心的三维 shader | 3 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；SDF 基元、布尔组合与 Raymarchi… |
| #334 Worms / 程序化 SDF 蠕虫/软管场景 | 3 | 核心 | 对长条有机物，沿 y 方向的 cylinder 加 xz 随 y/time 摆动，比建复杂曲线更便宜。；返回距离的同时返回 seed 和纵向坐标，可把几何命中信息直接用于颜色条纹… |

### 2D 形状函数、mask 与抗锯齿（6）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 5 | 参考 | 先设计 2D SDF pattern，再用 opExtrusion 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。；对 grid/cell 场景用到下一 cell b… |
| #866 Abandoned Construction / 程序化 herringbone 建筑场景 shader | 5 | 参考 | 非正交图案可以通过 skew / unskew 转回规则网格求最近候选，减少采样数量。；图案类 2D SDF 可先做 opExtrusion，再叠加高度场和挖空逻辑，快速变成三维… |
| #342 Truchet Tentacles / 3D Truchet 管道场景 | 4 | 核心 | 2D Truchet 的核心是“单元内连接规则”，推广到 3D 时可以让三组弧在 xyz 方向互换。；用 8 种坐标翻转/交换选择随机 cell orientation，是保持结… |
| #659 Extruded Truchet Pattern / 挤出式 Truchet SDF shader | 3 | 核心 | 复杂 3D 装饰图案可以从 2D SDF 开始，先得到稳定局部距离，再统一挤出。；opExtrusion 是把 logo、花纹、tile、字形转成 3D relief 的常用桥接… |
| #104 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道 | 3 | 核心 | 纹理灰度可以直接驱动重复柱体高度，快速生成“数据城市”。；skew/unskew 坐标比直接旋转单个物体更适合生成倾斜平铺。；在 raymarch 循环里累计 glow，可以避免… |
| #982 Decorated Christmas Spiral / 以程序几何为核心的三维 shader | 3 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；SDF 基元、布尔组合与 Raymarchi… |

### 风格化插画、海报、笔触与非真实感渲染（4）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #825 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | 4 | 核心 | 角色 SDF 可以用左右对称和 smin 大幅减少形体函数数量。；对耳朵、腿、嘴巴这类部位做局部坐标旋转，比整体骨骼系统轻很多。；用全局变量记录特殊部位距离，例如 pupdist… |
| #340 Bender / 教育用途的 SDF 卡通角色建模示例 | 4 | 核心 | 卡通角色不一定要完整建模，固定镜头作品可只做可见区域。；SDF 返回材质 id/局部参数，后续可画牙齿、缝线、眼眶等细节 mask。；邻像素 raycast 比对 id 是生成 … |
| #247 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader | 3 | 核心 | 卡通角色可以用少量 SDF primitive 加 smooth min/smooth max 完成。；嘴巴这类凹形细节适合用 smooth max 从主体中裁切。；shoesD… |
| #171 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr... | 3 | 案例 | 不可能物体可以不追求真实拓扑，而是为固定相机视角拼接局部 SDF。；box 梁、tip 切割和相机角度共同决定错觉是否成立。；Voronoi 纹理可作为局部破碎遮罩，不一定要完整… |

### 火焰、极光、闪电、等离子与能量线（4）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #225 Just another cube / 极简但完整的发光圆角立方体 raymarch shader | 2 | 核心 | Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。；Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 glow。；中心差分法线足够支撑小型 SDF demo… |
| #350 Hologram Boxes / 全息沙盘式 raymarch 场景 | 3 | 核心 | 低成本“全息城市”可以用平面网格中的窄 box 阵列实现，复杂度主要来自高度函数。；体积光不必真的散射，可沿视线采样并查询同一个高度场来制造光柱存在感。；圆形边界和高度四次方亮度… |
| #897 Neon Tunnel / 火焰、能量或发光体效果 | 2 | 案例 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；SDF 基元、布尔组合与 Raymarching：理解距离函数… |
| #978 Torus Hive / 火焰、能量或发光体效果 | 2 | 案例 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、sof… |

### Bloom、景深、运动模糊、色调映射与风格化后期（3）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 技术实现/后处理/抗锯齿、技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p... | 4 | 参考 | 真实运动模糊可以用“多次重渲染同一像素的不同时间点”实现，适合强调几何在快门期间的位置变化。；机械结构适合用 SDF smooth union / subtraction / i… |
| #397 Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿 | 4 | 参考 | SDF 抗锯齿可从“像素覆盖范围”入手，而不是只靠超采样。；cone tracing 对远处细线、管线、重复小物体尤其有价值。；map 返回材质 id，方便在同一距离场中做多色线… |
| #473 Saturday weirdness / 极简的旋转 superquadric raymarch 练习 | 3 | 案例 | pow(dot(p*p,p*p), 0.25) 是快速得到圆角方块感的超二次体写法。；raymarch 没命中时保留最小距离位置，可作为抽象物体的轮廓 fallback。；把背景… |

### PBR、BRDF、粗糙度与金属度（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Hash_随机、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/路径追踪。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #690 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄... | 5 | 参考 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；phyllotaxis 不必显式生成 mesh，角坐标 cell + 邻域遍历就能在 SDF 中排布叶片。；把… |
| #962 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验 | 4 | 核心 | Soft-min 不只融合距离，也可以同步插值材质，适合做多色 metaball。；重复 cell 场景 raymarch 时，用 cell edge distance 限制步长… |
| #642 Random Subdivision Traversal / 随机细分透光方块 traversal shader | 5 | 参考 | 对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。；把 BRDF 函数放在 c… |

### 半透明、次表面散射与有机材质（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/次表面散射、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #648 Meditation for dummies / SDF 人头角色建模 shader | 5 | 参考 | 复杂有机角色可以拆成 dSkinPart、dEye、dEar、dToga 这类局部距离场函数，再由 map() 统一组合。；对称结构先 abs(p.x)，再给眼睛、耳朵、鼻孔等局… |
| #236 Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须... | 4 | 进阶 | Spherical Fibonacci 点适合在球面上均匀放置触须、刺、毛发或采样方向。；主 SDF 和法线专用 bump 场分开，可以保留稳定 marching，又得到细节表面… |
| #84 CineShader Lava / 简洁的 CineShader raymarch 模板 | 2 | 核心 | 多球 smooth union 是生成软体、熔岩、细胞团的基础套路。；正交 raymarch 适合屏幕合成资产和体积贴片。；alpha 输出厚度对后续合成/透明混合很有用。 |

### 水体与海面（3）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/反射_折射_Fresnel、技术实现/运行能力/依赖外部媒体。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #185 Dolphin / 无模型的程序化海豚 shader | 4 | 核心 | 有机动物可以用“中心骨架曲线 + 半径曲线 + 局部附件 SDF”构造。；用 cheap SDF 参与水面扰动，可以把角色和流体视觉联系起来。；水体真实感很大程度来自法线、反射、… |
| #549 Puffy / SDF 河豚角色 shader | 5 | 核心 | 角色 SDF 可以在距离函数里同时记录“哪个部件命中”，让材质函数不用重新判断所有形状。；smin/smax 组合适合把生物部件柔和接入主体，避免硬拼接。；水下氛围可通过命中前的… |
| #170 Fish swimming / 用骨架式 SDF 建模的游鱼 shader | 4 | 核心 | 生物体可以先建一条动态骨架，再用“点到骨架段距离 + 半径函数”生成主体。；身体参数 h 可以同时驱动半径、纹理、颜色和局部附属结构。；鱼鳍这类薄片结构适合在局部坐标中用 box… |

### 地形、山谷、沙漠与自然场景（3）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #349 Echeveria II / 程序化多肉莲座花 | 4 | 核心 | 用球面坐标加 phyllotaxis cell，可以生成自然的花瓣、叶序、松果和种子盘结构。；单片叶子的 SDF 不必复杂，楔形裁剪加球面切片就能形成可信的肉质叶。；对大量重复单… |
| #370 Insect / 固定输入纹理驱动的程序化昆虫动画 | 5 | 进阶 | 无状态生物动画可以每帧由时间相位直接解出身体、脚点和 IK，不必保存骨骼状态。；SDF 腿部适合用两段 capsule/segment 与主体 smooth union。；tex… |
| #603 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner | 3 | 核心 | 相机和场景同时减去同一个 path，可快速构造弯曲隧道。；stepNoise 比连续噪声更像分段轨道转向，适合 runner 镜头。；用 t==h 判断最近结构，在小型 shad… |

### 纹理、Cubemap、视频与外部媒体（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #647 Entangled Vines / Log-bisection 藤蔓穿行 shader | 4 | 核心 | 对交错细管结构，普通 sphere tracing 容易慢；log-bisection 可以作为薄结构命中优化参考。；三个正交平面的重复圆柱相互 smooth min，可以快速搭… |
| #408 Steel Lattice / raymarched 钢铁晶格通道 | 4 | 核心 | length(p.xy/yz/xz) 的组合能快速构造三轴管线晶格。；三向投影纹理适合无 UV 的 SDF 金属表面。；曲率可用于控制磨损、热光或边缘反射强度。；黑体色板能把灰度… |
| #909 Page Curl Effect on Ball / 图像后处理或屏幕滤镜效果 | 3 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；SDF 基元、布尔组合与 Raymarching：理解距离函数… |

### 反射、折射、Fresnel 与玻璃/水/晶体（2）

合并读法：这一组要把视角相关项放在首位：先看 Fresnel 权重，再看反射源、折射路径、吸收色和高光如何共同决定材质。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/反射_折射_Fresnel、技术实现/运行能力/依赖外部媒体。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #367 Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示 | 5 | 进阶 | 低多边形硬表面物体适合用半空间平面组合，尤其是 Cybertruck 这种棱角车身。；对玻璃/窗口可以二次 raymarch 内部空间，比一次性把内外全部合并更容易调。；移动霓虹… |
| #273 Neon World / 重复 SDF 构建的霓虹通道 shader | 4 | 核心 | opRep 重复空间适合制作无限通道、柱廊和科幻走廊。；命中 id 可以把灯带和墙体材质在同一个距离场里区分开。；反射二次 raymarch 即使采样很少，也能显著增强金属/玻璃… |

### 性能、压缩表达、Code Golf 与 Demoscene 技巧（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #120 Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny | 4 | 进阶 | 小型 SIREN 网络可以把复杂形体压成一段 shader 代码，不需要 mesh 顶点。；对隐式 SDF 做 sphere tracing 与差分法线，渲染流程仍和普通 SDF… |
| #803 The road to Hell / 以程序几何为核心的三维 shader | 2 | 案例 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、sof… |

## 案例详解

### #2 Raymarching - Primitives / SDF/raymarching 基元图鉴

- 原站：https://www.shadertoy.com/view/Xds3zN
- 深读：[doc](../../../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 参考，优先级 100
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照、SDF_Raymarching、2D SDF 图形、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。

**做法拆解**

单 Image pass，无外部输入。源码前半部分几乎就是一套 3D SDF 基元函数： - sdSphere - sdBox - sdBoxFrame - sdEllipsoid - sdTorus - sdCappedTorus - sdCapsule - sdCone - sdPyramid - sdHorseshoe - sdU map 把这些对象摆到不同位置，用 opU 取最近距离，同时返回材质 id。raycast 做 sphere tracing，calcNormal 从距离场估算法线，calcSoftshadow 和 calcAO 增加阴影与环境遮蔽。棋盘地面用了过滤函数，避免远处格子严重闪烁。

**独特亮点**

写新 SDF 场景时，可以直接借鉴“距离 + 材质 id”的 map 结构。；基元单独写函数，组合时用 union/min 逻辑。；软阴影、AO、法线估计和棋盘过滤是 SDF 场景的基础配套。；这是很适合作为 AI 学习“几何词汇表”的样本：每个函数都对应一个明确形体。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#804 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#672 Ray Marching: Part 2 / ray marching 教程 shader、#482 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例

**边界与注意**

- 画面是静态教学陈列，不提供复杂构图或叙事场景。
- SDF 组合主要是并集展示，没有深入演示平滑布尔、形变或材质系统。

### #143 HOWTO: Ray Marching / ray marching 入门教学 shader

- 原站：https://www.shadertoy.com/view/XllGW4
- 深读：[doc](../../../deep-generated/shaders/XllGW4-HOWTO_Ray_Marching.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 教程，优先级 98
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、2D SDF 图形、Cubemap、麦克风_摄像头、鼠标、纹理采样
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个 ray marching 入门教学 shader。它用 LESSON 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距离场技术的效果。

**做法拆解**

单 Image pass，约 1350 行，是面向初学者的 ray marching 教程。文件顶部用 #define LESSON 1 控制当前练习，并列出从 primitive、CSG、domain transform、重复、bend/twist、displacement、blend 到 glass/crystal skull 的课程表。 核心函数是 draw(vec3 p)：它根据 LESSON 条件编译不同距离场，从 sdSphere、sdBox、sdTorus 到 opU/opS/opI、opRep、opTwistX/Y/Z 等。DE 包装距离和材质，march 负责 sphere tracing，normal 用四面体采样估计法线，getMaterial、getReflection、getTransparency、getRayColor 组合出反射/透明/雾和背景。mainImage 用鼠标生成相机角度，构造 setCameraRay 后调用 getRayColor。

**独特亮点**

教学型 shader 可以把“场景定义”和“renderer”分离，课程只改 draw/DE。；LESSON 宏适合做可编译裁剪的示例库，避免每个例子复制完整 ray marcher。；课程表本身可作为 AI 技能分类：primitive、CSG、domain op、deformation、material。；四面体法线、AO、shadow、reflection/transparency 都是可拆成独立笔记的基础模块。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#482 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例、#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#804 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架

**边界与注意**

- 默认截图只代表第 1 课球体，不能覆盖所有 lesson 的视觉结果。
- 文件里有部分 lesson 标注 fix 或注释中的 BUG/TODO，不能把它当作完全严谨的库。
- 后续最好为每组 lesson 生成单独截图和小文档，而不是只保留总览。

### #293 Ray Marching: Part 1 / SDF ray marching 入门教程 shader

- 原站：https://www.shadertoy.com/view/llt3R4
- 深读：[doc](../../../deep-generated/shaders/llt3R4-Ray_Marching_Part_1.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：1 / 教程，优先级 98
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、SDF_Raymarching、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。

**做法拆解**

sphereSDF(samplePoint) 返回 length(samplePoint)-1.0，sceneSDF 目前只是调用球体。rayDirection 根据视场角、分辨率和像素坐标构造从相机出发的归一化射线。shortestDistanceToSurface 从 MIN_DIST 开始，每步把当前点到 sceneSDF 的距离加到 depth 上，如果小于 EPSILON 就认为命中，否则超过 MAX_DIST 放弃。 主函数中相机在 (0,0,5)，看向 -z，命中时输出红色，未命中时输出黑色。源码注释还列出练习题，例如把圆改黄、改变半径、移动相机或用 iTime 让大小振荡。

**独特亮点**

最小可教学 ray marcher 应只保留 SDF、射线方向和距离步进。；命中阈值 EPSILON 与最大距离 MAX_DIST 是理解稳定性的第一组参数。；用纯色输出能让初学者先看懂几何命中，再加入光照。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#804 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#672 Ray Marching: Part 2 / ray marching 教程 shader、#143 HOWTO: Ray Marching / ray marching 入门教学 shader

**边界与注意**

- 源码中未看到明确许可声明，且它关联外部教程文章。
- 这是教程第一步，不包含法线、光照、阴影或布尔建模。
- 分类时应标为 educational raymarching basics。

### #693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目

- 原站：https://www.shadertoy.com/view/Xl2XWt
- 深读：[doc](../../../deep-generated/shaders/Xl2XWt-SDF_Tutorial_1_box_balloon.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 教程，优先级 98
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc0_tutorial）
- 技术标签：读 ShaderToy 工程、拆函数与调试、相机射线与解析几何求交、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、麦克风_摄像头、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

这是一个非常适合人类学习的 SDF 教程条目。它没有炫技压缩，反而把 raymarching 的每一步用长变量名和注释展开：如何生成相机射线，如何用 SDF 表示球和盒子，如何用距离作为步长前进，如何求法线和上色。

**做法拆解**

代码结构为单 Image pass，复杂度来自大量教学注释而不是算法难度。核心内容是：构造相机射线，定义球和盒子的 SDF，在 checkRayHit 中 sphere tracing，命中后用有限差分求 normal，再按对象 ID 分别着色。 主要技术归类为：SDF basics、sphere tracing、camera ray construction、object ID in distance field、finite-difference normal、simple diffuse shading、normal visualization。 - GLSL 行数：937 - GLSL 字节数：33489 - 主要函数名：calculateEyeRayTransformationMatrix, sdfBalloon, sdfBox, whichThingAmICloserTo, mapTheWorld, checkRayHit, getNormalOfSurface, doBalloonColor, doBoxColor, colorTheWorld, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 16 - lightingMentions: 11 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|-…

**独特亮点**

SDF 返回 vec2(distance, id)，可以在同一个 map 中同时做几何合并和材质分派。；初学教程里保留长变量名和分段注释，比追求短代码更利于 AI 和人类理解。；sphere tracing 的核心就是“距离是多少就前进多少”，这篇是最清晰的最小实现之一。；box SDF、sphere SDF、有限差分 normal 是后续所有 SDF 场景的基础积木。；用 normal 直接当颜色，是调试 SDF 法线最直观的方式。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#804 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#482 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例、#756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#672 Ray Marching: Part 2 / ray marching 教程 shader

**边界与注意**

- 教学代码很长，运行逻辑简单；不应按高复杂生产 shader 处理。
- 没有 soft shadow、AO、反射、材质系统或多物体加速结构。
- 大量注释面向初学者，作为 AI context 时要提炼核心函数，避免被叙事注释淹没。

### #804 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架

- 原站：https://www.shadertoy.com/view/WtGXDD
- 深读：[doc](../../../deep-generated/shaders/WtGXDD-RayMarching_starting_point.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：1 / 教程，优先级 98
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_raymarch_template_mit）
- 技术标签：读 ShaderToy 工程、拆函数与调试、相机射线与解析几何求交、法线、阴影、AO 与基础光照、SDF_Raymarching、2D SDF 图形、鼠标、色调映射、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。

**做法拆解**

这是单 Image pass，无外部输入。常量 MAX_STEPS、MAX_DIST、SURF_DIST 给出 raymarch 的三项基础控制。sdBox(p, vec3(1)) 定义中心立方体，GetDist(p) 当前只返回这个 box SDF。 RayMarch(ro, rd) 是标准 sphere tracing：从 dO=0 开始，反复在 ro + rd*dO 处查询距离，累加步长，直到超过最大距离或距离小于表面阈值。GetNormal(p) 用三个反向偏移采样近似法线。GetRayDir() 根据相机位置 p、look-at 点 l 和焦距 z 构造屏幕射线。 mainImage() 将相机放在 vec3(0,3,-3)，用 iMouse 旋转 ro.yz 和 ro.xz，然后 raymarch。命中后只做一个半兰伯特漫反射 dot(n, normalize(vec3(1,2,3)))*.5+.5，最后 gamma 校正输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

保持 GetDist() 独立，后续替换几何时不用动 march 和 shading。；MAX_STEPS / MAX_DIST / SURF_DIST 是调试性能和质量的核心开关。；鼠标旋转相机可在模板阶段快速检查法线和 SDF 是否正确。；命中后再计算 normal，避免在空射线上浪费差分采样。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#672 Ray Marching: Part 2 / ray marching 教程 shader、#756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#482 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例

**边界与注意**

- 只有单个 box，没有阴影、AO、材质、反射或复杂布尔操作。
- GetNormal() 采用偏简单的差分写法，复杂场景可能需要更稳定版本。
- 这是模板条目，知识库引用时应标为基础骨架而非完整视觉效果。

### #672 Ray Marching: Part 2 / ray marching 教程 shader

- 原站：https://www.shadertoy.com/view/lt33z7
- 深读：[doc](../../../deep-generated/shaders/lt33z7-Ray_Marching_Part_2.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_raymarching_tutorial_part2）
- 技术标签：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照、SDF_Raymarching、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。

**做法拆解**

单 Image pass，无外部资源。代码结构清晰，基本按教学顺序展开：定义常量、球体 SDF、场景 SDF、sphere tracing、生成相机射线、估算法线、Phong 光照，最后在 mainImage 输出。 shortestDistanceToSurface 是核心 ray marching 循环，最多 255 步，从 MIN_DIST 到 MAX_DIST 沿射线前进，每次增加当前 SDF 距离，距离小于 EPSILON 视为命中。estimateNormal 对 sceneSDF 做三轴有限差分得到法线。 光照由 phongIllumination 汇总环境光和两个移动点光源，phongContribForLight 计算 diffuse/specular。相机位于 (0,0,5)，FOV 为 45 度，场景只有半径为 1 的球。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

shortestDistanceToSurface 是最标准的 SDF march 模板，适合新 shader 从这里扩展。；estimateNormal 的三轴有限差分是 SDF 法线入门必备写法。；先用单球体跑通相机、命中、法线、光照，比直接写复杂场景更稳定。；两个移动点光源能让初学者直观看到 diffuse/specular 的区别。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#804 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#482 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例、#2 Raymarching - Primitives / SDF/raymarching 基元图鉴

**边界与注意**

- 只有一个球，没有阴影、AO、反射、材质系统或复杂组合运算。
- 教学代码优先可读性，不代表高性能或完整渲染框架。
- 源码中未看到明确授权，公开复用前需要回查页面和原教程信息。

### #461 Raymarching Basic / 极简 raymarching 基础示例

- 原站：https://www.shadertoy.com/view/Ml2XRD
- 深读：[doc](../../../deep-generated/shaders/Ml2XRD-Raymarching_Basic.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 raymarching 基础示例。它用一个 map 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。

**做法拆解**

单 Image pass，只有 45 行。map 混合了两类距离：w1/w2 是带正弦扰动的平面/墙体项，s1/s2 是 mod 重复后的圆形截面项，形成周期性柱/管和波状墙面。rot 是二维旋转。 mainImage 把屏幕坐标变成 ray direction，并随时间两次旋转/换轴，让相机在 pos = vec3(0,0,time) 中向前移动。主循环 100 步，t += map(...) * 0.45，命中阈值 0.001。颜色用 sqrt(t*0.1) 和 abs(dir) 做简单映射，并加了 map(ip - 0.1) - tt 形成近似边缘/法线感；alpha 写成 1/(t^4)。

**独特亮点**

入门 shader 可以只保留 map、rot、march loop 三块，便于讲清 raymarching。；mod(p.xy, period) 是快速生成无限重复管线的常用手段。；没有显式法线时，也可以用相邻 SDF 值差做一点边缘强调。；多次旋转和轴置换能让简单重复结构变得更有空间变化。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#143 HOWTO: Ray Marching / ray marching 入门教学 shader、#293 Ray Marching: Part 1 / SDF ray marching 入门教程 shader、#693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#804 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架

**边界与注意**

- 没有真实法线、光照、阴影和材质。
- 距离函数混合不严格，t += d*0.45 只是保守推进。
- alpha 的 1/t^4 更像视觉实验，实际合成中未必有意义。

### #756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...

- 原站：https://www.shadertoy.com/view/ldj3Wh
- 深读：[doc](../../../deep-generated/shaders/ldj3Wh-Quadratic_Bezier_-_distance.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：相机射线与解析几何求交、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、解析几何求交、曲线_线段距离、SDF_Raymarching、麦克风_摄像头、纹理采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个用解析二次 Bezier 距离函数构造三维有机曲线的 raymarch shader。它把曲线最近点、连续段生成、曲线表面 UV、纹理位移、法线、阴影和 AO 放在一个单 pass 里，是学习“程序曲线变成可渲染 SDF”的高价值样本。

**做法拆解**

这是 single image pass。重点不是普通 primitive 拼接，而是把 3D 二次 Bezier 曲线转为可 raymarch 的距离场。 关键路径： - sdBezier(pos, A, B, C) 是核心函数。二次 Bezier 的最近点参数需要解三次方程，代码区分单根和三根情况，并用 cos_acos_3() 近似减少 acos/cos 成本。 - mapD() 从三点 A/B/C 开始，循环生成 8 段连续 Bezier。每段末端用 hash 生成下一段方向，半径按曲线参数变化，得到渐细尾部或虫状厚度。 - mapDUV() 在距离之外还返回沿曲线的参数和环向角度，用于在曲线表面构造贴图坐标。 - mapB() 通过 textureLod(iChannel0, uv, 1.0) 取纹理强度做微小 displacement，calcNormal() 用带 bump 的距离函数求法线。 - intersect() 先求地面，再用 iBox() 给曲线区域做包围盒裁剪，包围盒内最多 128 步 sphere tracing。 - 末端 shading 包含软阴影、AO、Fresnel、天空 dome、地面贴图和雾化，渲染结构是典型 iq 风格的紧凑 raymarch demo。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/3871...jpg | 0:4dfGRr |

**独特亮点**

3D 二次 Bezier 每段位于一个平面，可以复用 2D Bezier 最近点公式求距离。；曲线建模可以用“上一段终点和切线外推 + hash 随机偏转”生成连续分叉感。；mapDUV() 这类同时返回距离和局部参数的函数，适合后续贴图、条纹、环向花纹和程序材质。；先用 iBox() 裁剪 raymarch 区域，可以避免远处大量无效步进。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#708 Mike / 高质量的 SDF 角色建模案例、#390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#783 GCLH [Commented] / 以程序几何为核心的三维 shader、#693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目

**边界与注意**

- 半径变化后源码注释也说明距离不是严格 SDF，复杂改造时需要注意步长安全性。
- 场景只有单束曲线和地面，不包含通用曲线编辑或多对象数据结构。
- 纹理输入会影响材质观感；如果没有该 texture，曲线仍能渲染，但 bump 和颜色会弱很多。

### #774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本

- 原站：https://www.shadertoy.com/view/dl2fzz
- 深读：[doc](../../../deep-generated/shaders/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_truchet_brdf）
- 技术标签：2D 形状函数、mask 与抗锯齿、PBR、BRDF、粗糙度与金属度、Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、麦克风_摄像头、纹理采样、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar texture 和简化 BRDF 打出陶瓷、金属、划痕、边缘和景深。它适合作为“2D 图案变 3D 材质墙”的高质量参考。

**做法拆解**

代码结构为 Buffer A 渲染线性颜色和深度 + Image 景深/gamma，复杂度为 high。Buffer A 中 tr 生成每个方格内的 2D Truchet SDF，m 把 2D 图案 extrude 成 3D tile，raymarch 时用 cell boundary trick 限制步长，命中后用 Cook-Torrance/GGX 风格 BRDF 着色。 主要技术归类为：2D Truchet SDF generation、extrusion SDF、cell boundary traversal、raymarching, tri-planar texturing、GGX/Cook-Torrance BRDF、metal/dielectric material split、soft shadow、ambient occlusion、depth of field postprocess。 - GLSL 行数：962 - GLSL 字节数：31424 - 主要函数名：tr, m, opExtrusion, tex3D, softShadow, calcAO, nr, D_GGX, G_Smith, BRDF, DpthFld, mainImage - bufferReads: 0 - textureSamples: 3 - loops: 5 - noiseMentions: 5 - raymarchMentions: 1 - sdfMentions: 3 - lightingMentions: 32 - derivativeMentions: 2 Pass 结构如下： | Pass | Type |…

**独特亮点**

先设计 2D SDF pattern，再用 opExtrusion 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。；对 grid/cell 场景用到下一 cell boundary 的距离限制步长，可以减少无效 raymarch。；每个子形状保留独立 ID，可同时驱动高度、颜色、roughness、metalness 和孔洞。；tri-planar texture 适合程序 extruded 几何，不需要为每个 tile 设计 UV。；Buffer A 把深度写到 alpha，Image pass 再做 DOF，是清晰的渲染/后处理分层。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#744 Flying Centipede / 单 pass 程序生物 shader、#690 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#982 Decorated Christmas Spiral / 以程序几何为核心的三维 shader

**边界与注意**

- Buffer A 非常大，教学时应按 tr -> m -> raymarch -> material -> DOF 分段读，不适合从头顺读。
- Cook-Torrance 实现是作者自称的简化版本，适合视觉参考，不应当当成严格 PBR 标准库。
- 依赖两张纹理；没有材质纹理时金属/陶瓷表面会失去细节。

### #822 SH - visualizer / MIT 许可的 spherical harmonics 教学可视化

- 原站：https://www.shadertoy.com/view/lsfXWH
- 深读：[doc](../../../deep-generated/shaders/lsfXWH-SH_-_visualizer.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_spherical_harmonics_mit）
- 技术标签：读 ShaderToy 工程、拆函数与调试、2D 形状函数、mask 与抗锯齿、解析几何求交、SDF_Raymarching、麦克风_摄像头、鼠标、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 MIT 许可的 spherical harmonics 教学可视化。它把 l=0..3 的 16 个 real SH 基函数写成显式公式，用 radius = abs(Y_lm(direction)) 构造 SDF lobes，并用正负号给材质配色。

**做法拆解**

这是单 Image pass 的球谐函数可视化。源码显式写出 SH_0_0 到 SH_3_6 共 16 个 real spherical harmonics 基函数，常量来自 Wikipedia 表格。map(p) 把世界空间分成 16 个中心点，每个点相对坐标归一化为方向 n，计算对应 SH 值 r，再把距离场定义为 length(p_i) - abs(r)，因此正负 lobes 的半径都来自函数绝对值，sign(r) 存到材质通道用于配色。 intersect() 先用大盒子裁剪 raymarch 范围，再最多 100 步 marching，步长乘 0.3 以稳定捕捉薄瓣。命中后 calcNormal() 差分法线，材质在橙黄和蓝绿之间按符号混合。光照很简洁：基于 normal.y 的环境项、背向视线的 SSS/fresnel 近似和少量 occlusion。鼠标 x 可以改变相机绕阵列旋转。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

数学函数可直接转为 SDF：方向函数决定半径，距离为 length(p)-radius。；将函数符号存入材质通道，便于把正负区域可视化。；先用 bounding box 限制 raymarch 范围，适合展示许多小物体。；这是学习 SH / atomic orbital 形状的好基准条目。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#143 HOWTO: Ray Marching / ray marching 入门教学 shader、#693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#672 Ray Marching: Part 2 / ray marching 教程 shader、#461 Raymarching Basic / 极简 raymarching 基础示例

**边界与注意**

- 可视化只到三阶 band，没有展示高阶 SH 或系数组合。
- 形状是函数图像，不是具体材质或场景。
- SHOW_SPHERES 分支默认关闭，若要讲解函数值映射可做对比图。

### #848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景

- 原站：https://www.shadertoy.com/view/4dtGWM
- 深读：[doc](../../../deep-generated/shaders/4dtGWM-Arlo.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、高度场追踪：海面、地形与单值表面、纹理、Cubemap、视频与外部媒体、解析几何求交、曲线_线段距离、高度场追踪、SDF_Raymarching、纹理采样
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。它把角色建模、地形、纹理过滤和光照全部写在 GLSL 中，尤其适合作为“复杂 SDF 角色如何由 ellipsoid/Bezier/segment 组合出来”和“ray differentials 如何改善 raymarched texture filtering”的学习样本。由于源码许可严格受限，知识库中只作为机制学习和链接引用，不作为可复用代码素材。

**做法拆解**

代码结构为 single image pass，复杂度为 high。一个 pass 内同时完成角色 SDF、地形高度、ray differentials、材质过滤、阴影/AO、天空云和最终调色。 主要技术归类应收敛为：SDF character modeling、procedural fan-art、Bezier limb/neck/tail SDF、ellipsoid body modeling、terrain height field、ray differentials texture filtering、soft shadow/AO、cartoon material shading、restricted IQ license。 - GLSL 行数：882 - GLSL 字节数：26548 - 主要函数名：base, calcNormal, calcOcclusionArlo, calcOcclusionTerrain, calcShadowArlo, calcShadowTerrain, cloud, det, getClosest, headTransform, leg, legSimple, mainImage, mapArlo, mapArloSimple, mapTerrain, mapTotal, raycast, render, sdBezier, sdEllipsoid, sdSegment, sdSphere, setCamera, shade, smax, smin, sphIntersect, texcube, textureImproved - bufferReads: 0 - text…

**独特亮点**

角色建模可分为身体 ellipsoid、四肢 segment/ellipsoid、尾巴/脖子 Bezier tube、头部局部变换几个模块。；用简化 SDF 版本服务阴影查询，可降低复杂角色的额外 raymarch 成本。；ray differentials 能把 raymarched 命中点的屏幕导数传入纹理采样，改善地形和皮肤纹理的边缘过滤。；皮肤颜色可以用位置、法线和纹理噪声混合，形成腹部、鼻子、背部斑纹等区域差异。；地形、角色、天空云可以在单 pass 内做出完整构图，但需要严格控制 bounding 和采样成本。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#744 Flying Centipede / 单 pass 程序生物 shader、#708 Mike / 高质量的 SDF 角色建模案例、#370 Insect / 固定输入纹理驱动的程序化昆虫动画、#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...

**边界与注意**

- 源码头部明确限制托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；只能作为学习笔记与链接引用。
- 角色是固定姿态 fan-art，不是可动画骨骼模型。
- 材质依赖三张纹理输入；本地渲染要确保资源完整。

### #924 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...

- 原站：https://www.shadertoy.com/view/4tXcRl
- 深读：[doc](../../../deep-generated/shaders/4tXcRl-Simple_Greeble_-_Split4.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_split4_greeble_cc_by_nc_sa）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度、解析几何求交、SDF_Raymarching、鼠标、色调映射、Domain Warping
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 Split4 shape grammar 生成科幻 greeble 的战壕飞行 shader。它把矩形 tile 随机切成 4 个子块并局部递归，挤出为不同高度的科技细节，再用 raymarch、分析阴影、AO、星空和激光做成死亡星战壕式场景。

**做法拆解**

单 Image pass，无外部输入，但源码约 51KB，结构较完整。开头宏定义了 CAMERA_REPEAT、RAYTRACE_FIRST_MARCH_DISTANCE、RAYMARCH_WITH_LOD、AO、STARFIELD、SUN、SORT_OF_MOON、LASERS 等功能，说明它是一个单 pass 内完成的复杂场景。 核心几何来自 Split4 和 sd_TechTiles*。sd_Split_b_xxx、sd_Split_b_xyy、sd_Split_b_xyx、sd_Split_b_H 等函数把一个矩形区域硬编码切成 4 个子块；sd_TechTilesTestsSub0 用 hash 决定切分比例、高度、旋转和是否对子块再递归一级；sd_TechTiles 把局部 tile 坐标映射到这些切分结果，形成“人造科技表面”的凹凸小块。 sd_DeathStarTrench 把这些 tech tiles 应用到左右墙和底面，形成战壕。warpTrace 先用解析平面交点把光线跳到粗壳附近，traceScene 再用 raymarch 细查，sd_SceneGrad 求法线。着色部分包含 GGX/Schlick 光照、分析阴影、AO、fog、星空、太阳眩光和激光体积积分。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

矩形 shape grammar 不一定要写通用树结构，固定几种 split 模板并 hash 参数也能生成丰富 greeble。；对战壕这类有明确边界的场景，先用解析平面粗跳到 shell 附近，再 raymarch 细节，可以减少迭代。；RAYMARCH_WITH_LOD 这类粗壳早退能把远处复杂细节降级，避免每步都评估全部 tile。；激光可用圆柱/胶囊解析交点确定积分区间，再做少量体积步进。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#744 Flying Centipede / 单 pass 程序生物 shader、#642 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景

**边界与注意**

- 单文件非常大，宏和调试分支很多；二次开发前应先拆分 split、trench、camera、lighting、laser 模块。
- 当前构图属于明显 fan art 方向，公开复用需考虑 IP 和许可。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，不能按宽松商业素材处理。

### #482 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例

- 原站：https://www.shadertoy.com/view/4tcGDr
- 深读：[doc](../../../deep-generated/shaders/4tcGDr-Ray_Marching_Part_6.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 ray marching 教程第六部分的 CSG 示例。它展示旋转变换、SDF primitive、union/intersection/difference、差分法线、view matrix 和 Phong 光照如何串成完整的最小 raymarch demo。

**做法拆解**

单 Image pass，无外部输入。代码是教学式结构：先定义 rotateX/Y/Z，再定义 CSG 操作 unionSDF、intersectSDF、differenceSDF，以及 boxSDF、sphereSDF、cylinderSDF 三个基础 primitive。sceneSDF 先让整个采样点绕 Y 轴慢速旋转，再用 cube 与 sphere 的交集减去三个互相垂直的 cylinder，得到一个 csg nut；同时把 6 个小球 union 到场景里。 shortestDistanceToSurface 是标准 sphere tracing，最多 255 步，estimateNormal 用中心差分。相机固定在 eye=vec3(8, 5*sin(.2*time), 7)，通过 viewMatrix 生成世界空间光线。材质直接把法线映射到 ambient/diffuse 颜色，照明是两个移动点光的 Phong 模型。

**独特亮点**

教学代码适合把 primitive、CSG、raymarch、normal、lighting、camera 分成独立函数。；intersection(cube,sphere)；union(cylinders) 是演示 CSG 差集最直观的组合。；法线映射到颜色很适合 debug SDF 是否连续。；小球沿坐标轴 union 到主体外侧，可以直观看到平移和 union 的效果。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#672 Ray Marching: Part 2 / ray marching 教程 shader、#804 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#143 HOWTO: Ray Marching / ray marching 入门教学 shader

**边界与注意**

- 没有阴影、AO、环境和材质纹理，视觉目标是教学清晰而不是写实。
- sceneSDF 只返回距离，没有材质 ID，扩展多材质要改结构。
- CSG 交界是硬 min/max，缺少 smooth blend。

### #708 Mike / 高质量的 SDF 角色建模案例

- 原站：https://www.shadertoy.com/view/MsXGWr
- 深读：[doc](../../../deep-generated/shaders/MsXGWr-Mike.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mike_iq_restricted）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、解析几何求交、曲线_线段距离、SDF_Raymarching、纹理采样、色调映射
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个高质量的 SDF 角色建模案例。它展示了如何从简单 ellipsoid、capsule、segment、smooth boolean 和局部坐标变换搭出可识别角色，并通过材质 id 把建模和 shading 解耦。

**做法拆解**

这是单 Image pass，使用一个外部 texture 做材质噪声/纹理。源码包含 hash/noise/fbm、texturize()、sdSegment()、sdEllipsoid()、smin()、opS()、map()、intersect()、softshadow()、calcNormal() 等典型 iq SDF 工具链。 map() 是核心建模函数。主体使用 ellipsoid 和局部形变生成身体；手臂、手指、腿和脚大量使用 segment capsule；角、眼睛、虹膜、嘴、牙齿通过局部坐标变换、减法和 smooth union 叠加。map() 同时返回材质 id，用于区分绿色身体、眼球、角、嘴腔等区域。 intersect() 负责地面和 SDF 角色的 raymarch，最多 128 步；calcNormal() 用四点 tetrahedral 差分求 normal；softshadow() 做阴影追踪。mainImage() 里是绕角色的轨道相机和材质系统：身体使用 triplanar 纹理/噪声扰动，眼睛用 fbm 做虹膜细节，地面和角色共同接受漫反射、环境光、shadow、gamma/postprocess。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.p…

**独特亮点**

角色身体可以先用少数大 ellipsoid 建体块，再用 segment capsule 补四肢和手指。；map() 返回距离和材质 id，可以让单 pass 内部完成复杂材质分区。；眼睛、牙齿、嘴腔这类高识别度部件，比全身几何精度更影响角色辨识。；triplanar 纹理加 fbm 可以在没有 UV 的 SDF 模型上做皮肤/地面细节。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#744 Flying Centipede / 单 pass 程序生物 shader、#756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#370 Insect / 固定输入纹理驱动的程序化昆虫动画

**边界与注意**

- 源码声明为 iq 严格限制授权：只适合教育材料链接、归档和学习分析，不能复制用于产品、网站、项目、衍生分发或 AI 训练。
- 角色 IP 也有额外风险，知识库里应把它作为“程序建模方法”参考，而不是可复用角色资产。
- 单 pass 手工建模参数很多，后续维护和风格迁移成本高。

### #744 Flying Centipede / 单 pass 程序生物 shader

- 原站：https://www.shadertoy.com/view/ttlGR4
- 深读：[doc](../../../deep-generated/shaders/ttlGR4-Flying_Centipede.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_texture_input）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、PBR、BRDF、粗糙度与金属度、半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体、曲线_线段距离、SDF_Raymarching、2D SDF 图形、纹理采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Flying Centipede 是一个单 pass 程序生物 shader，用路径函数串起 21 个身体节段，再用 SDF/capped cylinder 组合出腿、触须、甲壳和有机组织。视觉上是暗色飞行蜈蚣，技术上是“沿参数曲线复制局部生物零件”的案例。它适合作为程序怪物、分段身体动画、SDF 生物建模、PBR + fake SSS 着色的学习样本。

**做法拆解**

代码结构为 single image pass，复杂度为 medium-high。所有几何、动画、材质和相机都在 image.glsl 中完成，外部纹理主要用于甲壳/噪声细节。 主要技术归类应收敛为：procedural creature、segmented SDF body、raymarching、animated limbs、parametric path animation、PBR lighting、fake subsurface scattering、VR-compatible camera、texture detail sampling。 - GLSL 行数：530 - GLSL 字节数：15954 - 主要函数名：DistributionGGX, GeometrySchlickGGX, GeometrySmith, body, computeLighting, computeSSS, de, fresnelSchlick, getBackground, getColor, getLighting, getNormal, grid, hash33, leg, mainImage, mainVR, path, pathd, paths, sdBox, sdCappedCylinder, smin, traceShadow - bufferReads: 0 - textureSamples: 2 - loops: 6 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 6 - lightingMentions: 18 - derivativeMent…

**独特亮点**

用一条 parametric path 描述整条脊柱，再在局部 Frenet-like 坐标系中生成每个节段，适合蛇、龙、虫类和触手。；只评估离 ray 当前点最近的少数节段，可以显著降低多段生物 SDF 的求值成本。；腿部动画可以用 segment index + 相位偏移驱动，不需要骨骼系统也能得到行走/摆动感。；甲壳、肉质、触须等材质可共享同一距离场框架，通过 vec2 distance/material 或颜色 alpha 区分。；暗色 PBR 加少量 fake SSS 能让程序昆虫既有硬壳反光，也有生物组织的半透明感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#924 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...、#642 Random Subdivision Traversal / 随机细分透光方块 traversal shader

**边界与注意**

- 单 pass 内容密度很高，几何、动画、材质和相机耦合在一个文件里，教学时最好拆成“路径、节段、腿、着色”几个模块讲。
- 生物形态高度依赖作者手调参数；直接换形态时需要重调节段尺寸、腿部相位和材质常量。
- 纹理输入会影响甲壳/表面细节，本地渲染要确认纹理采样路径可用。

### #834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...

- 原站：https://www.shadertoy.com/view/NddGzH
- 深读：[doc](../../../deep-generated/shaders/NddGzH-UV_Mapping_Truchet_Tiles.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_uv_truchet_tiles_restricted）
- 技术标签：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、鼠标、纹理采样、色调映射、分形_空间折叠
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个重点研究 Truchet 管段 UV mapping 的 raymarch shader。它先用重复 torus 生成曲面，再在命中点局部求最近 arc，推导出管截面角和弧线方向角，把二维图案稳定贴到曲面上。

**做法拆解**

单 Image pass。drep() 对空间做三维重复，truchet() 用两个 torus SDF 组成一块 Truchet 管段，map() 在两个互相旋转的 repeated domain 中选最近的管段，并把命中的局部坐标 hit、tile id sid、checker 和方向 sdir 存到全局变量。 render() 做最多 150 步 raymarch。命中后，关键不是普通着色，而是从命中的局部 Truchet arc 反推出 UV：先比较 hp-hlf 和 hp+hlf 找最近 arc center，再用 atan(g3.y,g3.x) 得到管截面角，用 atan(hp.z, length(g3.yx)-hlf) 得到沿 Truchet 弧线的角，组成 uv = vec2(angle, gz)。然后在这个 UV 上生成小圆、齿轮、棋盘、旋转图案和 hue 颜色。 主函数支持鼠标旋转视角，默认镜头固定。它做两次 bounce：第一次命中会更新 ref 和 FC，第二次用于反射/雾化混合，最终 gamma 校正输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

对 Truchet arc 做贴图时，必须先确定最近的 arc center，否则 UV 会跳变。；atan() 可把管截面角和沿弧方向都转成连续 UV 轴。；raymarch 命中时保存全局局部坐标/方向/id，是复杂材质计算的实用技巧。；两次反射 bounce 加上 fog，可以让抽象图案结构有更强空间深度。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#639 Bacterium / 显微镜风格 SDF 细菌场景、#172 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#783 GCLH [Commented] / 以程序几何为核心的三维 shader

**边界与注意**

- CC BY-NC-SA 3.0 授权限制，复用时要保留署名、非商业和相同方式共享要求。
- 源码大量依赖全局变量承载命中状态，可读性不如显式结构体。
- ^^ 写法依赖 GLSL 布尔异或语义，本地编译链需要确认兼容。

### #847 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景

- 原站：https://www.shadertoy.com/view/Msc3z8
- 深读：[doc](../../../deep-generated/shaders/Msc3z8-Shadering_Chameleon_V2.0.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_chameleon_cc_by_nc_sa）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、Bloom、景深、运动模糊、色调映射与风格化后期、读 ShaderToy 工程、拆函数与调试、解析几何求交、SDF_Raymarching、抗锯齿、Bloom_Glow、色散_RGB Shift
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个很完整的 SDF 角色小场景。它同时展示了程序角色建模、材质 id 管理、Mandelbrot 屏幕、包围球优化和边缘自适应抗锯齿，适合归入“程序角色 + 工程优化”专题。

**做法拆解**

这是单 Image pass，没有外部输入。源码开头声明 CC BY-NC-SA 3.0。 建模部分由 spiralTail()、body()、head()、support() 和 map() 组成。尾巴和身体使用极坐标/对数螺旋形状，头部用多个隐式体组合出眼睛和头型，四肢用改造过的 sdCapsule()。support() 同时生成显示器支架、背板和地面相关几何，材质 id 用负值区分屏幕、背面、地面、支架等。 性能优化很明确：intersectSphere() 先检测射线是否可能碰到变色龙，只有命中包围球时才在 map() 中计算高成本角色 SDF；否则只计算地面和显示器。castRay() 最多 RAY_STEP=48 步，并用 EDGE_WIDTH 和 hmin 做边缘检测。calcNormal() 里额外计算 Edge，用于判断是否需要多次 AA。 屏幕内容由 mandelbrot() 和 screen() 生成，带 RGB shift、水平线和亮度脉冲。render() 按材质 id 分支 shading，包含 AO、soft shadow、rim light、glow 和距离雾。mainImage() 设置轨道相机，ANTIALIASING=5 时只在检测到边缘时继续多采样，避免整屏都做高成本 AA。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

复杂角色可以先做包围球测试，减少未命中射线的高成本 map() 计算。；calcNormal() 同时估算 edge metric，可以驱动自适应 AA。；场景材质 id 用正负区间划分，能把角色、地面、屏幕、支架等材质写在同一 pass。；屏幕内容可以完全程序化生成，不一定需要外部纹理。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#484 tardigrade / 多 pass 的程序化水熊虫模型、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#566 Splitting DNA / 原子级 DNA 双螺旋 SDF shader、#549 Puffy / SDF 河豚角色 shader

**边界与注意**

- 模型参数非常手调，不适合直接泛化到任意角色。
- 默认 ANTIALIASING=5，尽管有边缘优化，移动端或低端 GPU 仍可能吃紧。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

### #566 Splitting DNA / 原子级 DNA 双螺旋 SDF shader

- 原站：https://www.shadertoy.com/view/4d2cWd
- 深读：[doc](../../../deep-generated/shaders/4d2cWd-Splitting_DNA.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：空间重复、镜像、折叠与分形距离估计、大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制、解析几何求交、SDF_Raymarching、鼠标、音乐 FFT、Blur_Gaussian_Bokeh
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个原子级 DNA 双螺旋 SDF shader。它用球体集合建模 A/T/C/G 碱基和糖磷酸骨架，通过重复 cell、hash 选择碱基对、螺旋旋转和链间 spread 形成正在分裂的 DNA 场景。

**做法拆解**

单 Image pass，但规模接近小型分子 SDF renderer。源码为每类原子定义半径和颜色：氢白、氮蓝、碳黑、氧红、磷黄。Adenine、Thymine、Cytosine、Guanine 和 Backbone 都由大量 sdSphere 原子位置构成，并用 smin/smin2 平滑合并，getColor 开关控制是只取距离还是同时混材质颜色。 每个碱基函数外层都有 bounding sphere。若点在 bounding sphere 外，直接返回背景色和球距离；进入范围后才计算完整原子集合。作者注释里也提到尝试过 raytracing、bounding volumes、一次性计算颜色、跳到下一 strand 等优化，这份代码最终结合了 bounding sphere 和网格重复跳步。 map(p,id,spread,getColor) 组合 backbone 与碱基对。它先镜像/翻转左右 backbone，再用 cell hash 决定当前 base pair 是 C-G 还是 A-T，以及是否翻转方向。spread 让两条链在某些区域分离。castRay 在 STRANDS 模式下把空间按 grid=vec3(180,180,11.331) 重复，沿 raymarch 的同时计算当前重复 cell，并在离 strand 远且射线背离时跳到下一个 cell boundary。随后对 cell 内坐标施加螺旋旋转，调用 map 追踪原子 SDF。 命中后 GetSurfaceProps 重新调用 map(..., getColor=1) 取材质色并用差分计算法线。AtomMat 用背景反射、fresne…

**独特亮点**

复杂分子可先拆成原子球集合，再用平滑并集得到连续球棍风格。；对重复结构，cell id 既可做空间加速，也可驱动随机碱基组合。；raymarch 中检测射线远离当前 strand 后跳到 cell boundary，能明显减少空场步进。；距离查询和颜色查询可分开，先快速求距离，命中后再算材质。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#744 Flying Centipede / 单 pass 程序生物 shader、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#549 Puffy / SDF 河豚角色 shader

**边界与注意**

- 原子坐标来自作者手工整理，源码也提示化学结构可能存在误差。
- SDF 原子数量多，仍然偏慢；画面规模依赖多重优化。
- 材质是视觉化分子球，不是化学键半径和真实光学模型。

### #690 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...

- 原站：https://www.shadertoy.com/view/wllczX
- 深读：[doc](../../../deep-generated/shaders/wllczX-Phyllotaxes.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、SDF_Raymarching、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射、fBM_多层噪声
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 3；预览 完整可预览

**为什么读它**

Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄影感”的高质量案例。复刻时建议先做 phyllotaxis cell 布局和单片叶 SDF，再做多 bloom 组合；路径追踪、bokeh 和后期调色可以后置。

**做法拆解**

代码结构是 SDF succulent model + path tracing accumulation + final color grading，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。 - GLSL 行数：674 - GLSL 字节数：18128 - 主要函数名：Luma, aces, basisMatrix, bokeh, calcCellData, calcNormal, calcPhyllotaxis, fbm, getConeSample, getSampleBiased, hash, hash12, hash22, hash31, hash33, mainImage, noise31, ortho, pR, rangec, shade, smax, smin, voronoi3 - bufferRe…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；phyllotaxis 不必显式生成 mesh，角坐标 cell + 邻域遍历就能在 SDF 中排布叶片。；把“叶片几何参数”和“植物整体布局参数”分成 leaf 与 BloomSpec，便于生成多个品种。；Voronoi + fbm 适合做多肉叶片的斑点、粉霜、边缘染色。；用独立 buffer 累积路径追踪样本，再由 image pass 做摄影调色，是静态高质量 shader 的通用结构。；bokeh jitter 直接扰动相机原点，可以低成本制造景深。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#642 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#368 Whack-A-Mole Pistons / CC0 的程序化活塞阵列、#744 Flying Centipede / 单 pass 程序生物 shader

**边界与注意**

- 依赖逐帧累积，低帧数会噪声明显；预览截图需要等待足够样本。
- SDF 叶片是视觉拟合，不是植物学精确建模；叶片交叠和遮挡靠局部参数调出来。
- Common 只放预览宏，真正逻辑集中在 buffer_a.glsl；前端不要误导用户去看 common。

### #696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

- 原站：https://www.shadertoy.com/view/XssczX
- 深读：[doc](../../../deep-generated/shaders/XssczX-Moebius_Ants.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、2D SDF 图形、鼠标、抗锯齿
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Moebius Ants 是纯程序 SDF 场景，核心是把蚂蚁建模和莫比乌斯带坐标变换写进同一个 de 距离函数。它适合学习“复杂对象如何用小 SDF 原语组合”以及“如何用拓扑坐标变换把对象排布到循环曲面上”。

**做法拆解**

代码结构为单 Image pass，复杂度为 medium。没有外部 texture/buffer，所有蚂蚁、莫比乌斯带、材质和光照都在一个片元着色器中生成。 主要技术归类为：SDF character/insect modeling、Moebius strip coordinate transform、raymarching、IK-like leg construction、toon/sketch lighting、soft shadow cone tracing、mouse camera orbit、no external media。 - GLSL 行数：485 - GLSL 字节数：16475 - 主要函数名：computeColor, computeNormal, computeSoftShadows, de, deAnt, deAntLeg, hash33, intersect, mainImage, rot, sdBox, sdCapsule, sdEllipsoid, smax, smin - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 6 - raymarchMentions: 0 - sdfMentions: 17 - lightingMentions: 13 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl |…

**独特亮点**

把昆虫拆成腹部、胸部、头、触角、腿这些局部 SDF 模块，复杂度比一次写整体模型低很多。；两圆/两段长度求交可作为腿部 IK 的轻量替代，用 capsule 连接即可形成可信腿部。；莫比乌斯带不需要显式网格，可在距离函数里用 cylindrical coordinate + 半扭转局部坐标描述。；黑色边线可以通过 raymarch 过程中的边界累积近似，不必做后处理边缘检测。；鼠标只控制相机，不影响几何状态，适合做可交互但状态简单的预览样本。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#639 Bacterium / 显微镜风格 SDF 细菌场景、#783 GCLH [Commented] / 以程序几何为核心的三维 shader、#145 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...、#138 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面

**边界与注意**

- 单 pass 内 SDF、动画、材质、描边全部耦合；改写时应先拆 deAnt、Moebius 坐标、lighting 三块。
- 抗锯齿注释中提到更好的方案太贵，当前边缘仍有 sketch/toon 风格下的颗粒和硬边。
- 蚂蚁是程序模型，不是可替换 mesh；想换成其他昆虫需要重写大量 SDF 局部结构。

### #702 ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader

- 原站：https://www.shadertoy.com/view/wtf3RM
- 深读：[doc](../../../deep-generated/shaders/wtf3RM-_s_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_escherwave_feedback）
- 技术标签：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、音乐 FFT、法线_阴影_AO、反射_折射_Fresnel、体积渲染
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个重建模量的 SDF 人物/雕塑 shader。它的重点不是通用 raymarch 框架，而是如何用大量基础隐式体和 smooth boolean 雕出复杂头像，再用螺旋距离场做形式化切割，最后通过自反馈缓存降低静态高成本画面的运行压力。

**做法拆解**

这是 Buffer A 自反馈加 Image 输出的结构。Image pass 只读取 Buffer A 并输出，主要渲染逻辑在 buffer_a.glsl。 Buffer A 里保留了 HG_SDF 风格的建模工具函数：fBox、fDisc、fHalfCapsule、sdRoundCone、ellip、smin/smax 等。主体建模由 mHead() 完成，里面用大量椭球、圆锥、半胶囊、平面裁剪和 smooth boolean 拼出头骨、脸颊、下颌、鼻子、嘴唇、眼睑、眼球等局部结构。helix() 根据极角和 z 方向生成螺旋距离场，mce() 把头部距离场与螺旋结构相交/裁剪，形成被螺旋切开的 Escher-wave 主体。 mBg() 生成重复背景球/点阵，map() 在背景、远平面和主体之间选择最近距离并附带材质 id。march() 用最多 300 步的 sphere tracing；碰到背景外壳时可折射并翻转 inside，最终用 IQ cosine palette spectrum() 按高度/normal 生成彩色材质。mainImage() 使用 Buffer A 的上一帧作为缓存：如果上一帧 alpha 非 0 且 iFrame > 2，直接返回上一帧，避免持续重算这个昂贵模型。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4dfGRr | | Bu…

**独特亮点**

复杂角色 SDF 可以拆成脸部器官级函数，逐段用 smin/smax 调整局部体积。；用 helix() 一类数学距离场裁剪具象模型，可以快速得到强风格化结构。；对静态或近静态昂贵画面，可以用自反馈 buffer 缓存第一批帧的结果。；cosine palette 适合把 normal、高度或材质 id 转成 vaporwave 色带。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#690 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#566 Splitting DNA / 原子级 DNA 双螺旋 SDF shader、#484 tardigrade / 多 pass 的程序化水熊虫模型

**边界与注意**

- 建模参数高度手调，不适合作为可泛化角色系统直接复用。
- 自反馈缓存对时间变化不友好，若改成动态镜头或动态模型，需要重做失效策略。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### #825 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader

- 原站：https://www.shadertoy.com/view/XlccWH
- 深读：[doc](../../../deep-generated/shaders/XlccWH-_SH18_Rabbit_Character.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_sdf_rabbit_character）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照、SDF_Raymarching、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 平滑布尔组合搭出来的卡通角色 shader。它展示了如何从基础球/胶囊/圆柱形状拼出有表情、有轻微动作的兔子，而不依赖模型资源。

**做法拆解**

单 Image pass。rabdist(p) 是主体 SDF：用多次 smin() 平滑并集组合头、身体、耳朵、脖子、腿、肚子、尾巴、眼睛、鼻子、嘴、牙齿和手臂。很多部位先做 abs(p.x) 获得左右对称，再通过 rotmat(cos(time)*...) 给耳朵、腿、身体和手臂加轻微动画。 眼睛和嘴部有状态变化：pupdist 保存瞳孔距离，后续用于把瞳孔渲染成深色；嘴巴在两种 SDF 形态间用时间 gg 混合。floordist() 加入地面，f() 取兔子和地面的最小距离。 主函数进行最多 100 步 sphere tracing。命中后用有限差分 sceneNorm() 求法线，ambientOcclusion() 做 18 步沿法线采样。光照很轻量：方向光差分、环境/反弹色、地面 AO、兔身 Fresnel 高光和橙色背景混合。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

角色 SDF 可以用左右对称和 smin 大幅减少形体函数数量。；对耳朵、腿、嘴巴这类部位做局部坐标旋转，比整体骨骼系统轻很多。；用全局变量记录特殊部位距离，例如 pupdist，可在命中后决定材质颜色。；AO + 反弹环境色足以让白色卡通角色不显得扁平。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#340 Bender / 教育用途的 SDF 卡通角色建模示例、#533 Echeveria / SDF 多肉植物生成器、#247 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader

**边界与注意**

- 角色构造高度手写，扩展到复杂角色需要大量局部坐标和 SDF 调参。
- 没有纹理、骨骼或物理动画，动作只是周期性形变。
- 版权许可没有在源码中明确列出，复用前应按原作者/页面信息再次确认。

### #866 Abandoned Construction / 程序化 herringbone 建筑场景 shader

- 原站：https://www.shadertoy.com/view/wdVGD3
- 深读：[doc](../../../deep-generated/shaders/wdVGD3-Abandoned_Construction.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_procedural_grid）
- 技术标签：2D 形状函数、mask 与抗锯齿、地形、山谷、沙漠与自然场景、云、雾、烟与体积积分、高度场追踪、SDF_Raymarching、2D SDF 图形、纹理采样、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

程序化 herringbone 建筑场景 shader。它先在二维 skewed grid 中构造 3x2 砖块人字纹，再用高度图挤出成三维砌块，并结合路径挖空、砂石材质、软阴影、AO、天空云层和体积尘雾，形成穿越废弃建筑的动态镜头。

**做法拆解**

这是 single image pass。看起来像建筑场景，本质是程序图案 + 高度场 + SDF raymarch。 关键路径： - path(z) 给相机和通道中心提供随 z 变化的横向偏移，hm(p) 生成高度图时会用它把相机路径区域压低，确保镜头能穿过结构。 - herringbone3D(q3) 是主算法：先定义 3x2 砖块比例，用 skewXY() / unskewXY() 在 skewed grid 中定位四个候选砖块，再对每个砖块用 sBoxS() 得到 2D rounded box 距离。 - opExtrusion(di2D, q3.y - h, h) 把 2D 砖块距离挤出成三维块，块高来自 hm(idi) 并量化到 24 档，较高块还会挖空中间形成混凝土砌块感。 - map(p) 把沙地 terrain 与 herringbone 砖块用 smin() 混合，同时保存 bID 和 objID，便于后续区分沙地、砖块和材质混合边界。 - trace() 是 128 步 sphere tracing；softShadow()、calcAO()、doBumpMap()、bumpSurf3D() 负责阴影、环境遮蔽和砂石表面细节。 - getSky() 渐变天空、太阳和远处云层；getMist() 沿相机 ray 做 24 次噪声采样，制造烟尘和深度层次。 - mainImage() 中相机沿 z 轴前进，ro.xy += path(ro.z) 和 lk.xy += path(lk.z) 让镜头跟随通道；最终把场景、天空、雾尘和太阳散射混合。 Pass 结构如下： | Pass | Type | …

**独特亮点**

非正交图案可以通过 skew / unskew 转回规则网格求最近候选，减少采样数量。；图案类 2D SDF 可先做 opExtrusion，再叠加高度场和挖空逻辑，快速变成三维建筑模块。；用全局 objID 保存最近对象距离，后续材质可以在对象交界处做平滑混合。；低成本体积尘雾可以只沿主 ray 采样噪声，并按距离光源的衰减做简单加权。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#647 Entangled Vines / Log-bisection 藤蔓穿行 shader、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#370 Insect / 固定输入纹理驱动的程序化昆虫动画

**边界与注意**

- 单 pass 很长，很多工具函数来自作者其它示例，学习时需要先抓住 herringbone3D -> map -> trace -> shade 主线。
- 几何全部程序生成，没有可导出的真实模型拓扑。
- 视觉高度依赖输入纹理和作者手调参数，直接换纹理可能会破坏砂石质感。

### #962 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验

- 原站：https://www.shadertoy.com/view/MlSXzG
- 深读：[doc](../../../deep-generated/shaders/MlSXzG-Are_Gee_Be.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_blobby_sdf_reflections）
- 技术标签：PBR、BRDF、粗糙度与金属度、空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、SDF_Raymarching、抗锯齿、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个软融合 RGB SDF 球体的 raymarch 光照实验。它在重复 cell 中放置三颗随时间振荡的彩色球，用 soft-min 融合成 blobby 形体，并叠加 GGX/Fresnel、cone trace AO、雾和多次镜面反射。

**做法拆解**

单 Image pass，无外部输入。源码开头提供一组功能开关：primary ray 数、specular importance sampling、DOF、motion blur、bounce 数、soft-min 算法、调色方案、AO/阴影 debug 等。默认 RAY_COUNT=1、g_cBounce=3，importance sampling、DOF 和 motion blur 关闭。 几何由 SdfBlobby 生成：三颗随时间振荡的 sphere 通过 SdfSoftMin 软融合，材质分别偏绿、蓝、红。PosWrap 把 xy 空间按 g_sRepeat=800 重复，并对非中心 cell 做 hash 偏移；DSCellEdge 估计到 cell 边界的距离，FIntersectScene 用 min(sdf.m_s, dSEdge+sEdgeSlop) 前进，减少跨 cell 漏检。地面和高度上限通过额外距离惩罚约束。 光照部分包括 GGX specular、Fresnel、soft shadow / cone trace AO、天空雾和多 bounce 镜面反射。RgbIntersectScene 对每条光线最多追踪 3 次反弹；mainImage 生成 AA/IS/DOF/MB 随机数，设置固定相机，调用 RgbIntersectScene，最后做 tonemap、vignette 和少量噪声抑制 banding。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | imag…

**独特亮点**

Soft-min 不只融合距离，也可以同步插值材质，适合做多色 metaball。；重复 cell 场景 raymarch 时，用 cell edge distance 限制步长可以降低穿过边界的风险。；即使不开完整路径追踪，少量镜面 bounce + fog 也能显著提高空间感。；开关式配置区适合作为实验 shader 模板，便于比较 DOF、motion blur、IS、debug display。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#172 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#690 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

**边界与注意**

- 默认每像素只有 1 条 primary ray，复杂反射和高光会有噪声/闪点风险。
- 很多高级开关默认关闭，缩略图只能代表当前配置，不代表所有源码能力。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...

- 原站：https://www.shadertoy.com/view/7lsGRf
- 深读：[doc](../../../deep-generated/shaders/7lsGRf-Pistons_with_Motion_Blur.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_audio_motion_blur）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、音频、鼠标、键盘与交互控制、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、Sound Pass 合成声音、纹理采样
- Pass/Input：pass common 1，image 1，sound 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个程序机械 SDF + 真实时间采样运动模糊 + sound pass 的 shader。它把活塞机构建成可反射的距离场，在 temporalSample() 中按快门时间多次渲染同一像素，从而得到可从不同视角观察的 3D motion blur，同时用 Sound pass 生成同步机械噪声。

**做法拆解**

这是 Common + Image + Sound 的 shader。Image pass 负责机械 SDF 和时间采样运动模糊，Sound pass 负责同步机械冲击/噪声。 关键路径： - Common pass 提供 getCamAngle()、旋转 erot()、smooth CSG、box/cylinder/round cone/segment 距离函数、cubemap tone mapping 等基础工具。 - partDistance(point, initialAngle, worldTime) 构造单个 piston/cam assembly：凸轮、外壳、支柱、关节、连杆、活塞头和切割孔洞都用 SDF/CSG 写出。 - sceneDistance(point, worldTime) 沿 z 方向重复 piston 部件，并把它限制在一个容器盒里。 - intersect() 先用 boxIntersect() 做包围盒裁剪，再 sphere trace 机械距离场；sceneNormal() 用 tetrahedral 采样求法线。 - sceneColor(uv, worldTime) 根据鼠标旋转相机，做最多 maximumBounces = 2 次反射/命中着色，背景取 cubemap，材质用 occlusion、法线和反射组合。 - temporalSample(coord, worldTime) 是运动模糊核心：temporalSamples = 16，每个像素在 iTimeDelta 快门区间内多次调用 sceneColor()，并结合 MSAA offsets 和 bluenois…

**独特亮点**

真实运动模糊可以用“多次重渲染同一像素的不同时间点”实现，适合强调几何在快门期间的位置变化。；机械结构适合用 SDF smooth union / subtraction / intersection 组合，能快速得到圆角、关节和杆件。；视觉动画与声音可以共用一个时间函数，如这里的 getCamAngle()，保证节奏一致。；把 MSAA offsets 合并进 temporal sampling，可以在已有多时间采样成本上顺带抗锯齿。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#708 Mike / 高质量的 SDF 角色建模案例

**边界与注意**

- 16 次 temporal samples 成本较高，低端设备或高分辨率下压力明显。
- Sound pass 只生成简单冲击/噪声，不是完整机械声学模拟。
- 本地视觉预览如果不启用 sound pass，只能验证图像和运动模糊，不能验证声音输出。

### #397 Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿

- 原站：https://www.shadertoy.com/view/llXGR4
- 深读：[doc](../../../deep-generated/shaders/llXGR4-Raymarching_Antialiasing.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、抗锯齿、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 raymarched 软管场景，用来展示距离场抗锯齿。它把射线近似为随距离扩大的 cone，在 march 中估计像素覆盖，减少细长 SDF 物体边缘和远景重复物的闪烁。

**做法拆解**

单 Image pass。map 用分格 id 构造大量 sdSegment 线段状距离场，返回距离和材质 id；calcNormal、calcOcc 和 shade 负责基础 SDF 着色。 mainImage 的 raymarch 循环不是只判断射线是否命中，而是把像素看成有宽度的 cone。源码注释明确提到把 ray 变成 cone 并检测它与像素覆盖的重叠程度；因此边缘可得到连续覆盖率，而不是单点命中/未命中的二值结果。

**独特亮点**

SDF 抗锯齿可从“像素覆盖范围”入手，而不是只靠超采样。；cone tracing 对远处细线、管线、重复小物体尤其有价值。；map 返回材质 id，方便在同一距离场中做多色线段。；适合作为 SDF AA 与传统 MSAA/SSAA 对比的教学条目。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#519 Maze Lattice / 迷宫 lattice 的表面化版本、#976 Oldschool Tube / 以程序几何为核心的三维 shader

**边界与注意**

- 抗锯齿是近似覆盖，不等于完整几何过滤。
- 场景本身仍要 128 步 march，性能收益主要体现在减少额外采样。
- 权利标记含训练/再分发限制，知识库中应保留用途过滤信息。

### #451 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader

- 原站：https://www.shadertoy.com/view/DlyyWR
- 深读：[doc](../../../deep-generated/shaders/DlyyWR-DULL_SKULL_-_Prometheus.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 92
- 整理质量：生成记录，待确认深度（reviewed_code_preview_limited）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、反射、折射、Fresnel 与玻璃/水/晶体、法线、阴影、AO 与基础光照、SDF_Raymarching、Cubemap、法线_阴影_AO、反射_折射_Fresnel、体积渲染
- Pass/Input：pass common 1，image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个以人体骨骼和骷髅为主题的 SDF 雕刻 shader。它用经典 CSG primitive 拼出复杂骨骼形体，再通过时间驱动的旋转和 soft boolean 制造有机形变，最后用 AO、软阴影、fresnel、cubemap 反射和 fog 做电影感材质。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

Common 收集基础 SDF：smooth min/max、sphere、ellipsoid、rounded box、capsule、hollow sphere、capped torus、polar repetition 和旋转工具。Image 的 map 是主体，手工雕刻上半身、手臂、手指、颅骨、颧骨、眼窝、鼻孔、上下颌、牙齿等结构。它大量使用 sMin/sMax 做 CSG 软融合/切割，用 RotSin 随时间给颈部、手臂、手指和下颌加入微动画。 渲染部分是常规 sphere tracing：March 最多 64 步，CalcNormal 用四面体采样减少 map 内联压力，CalcAO 与 CalcSoftshadow 来自 iq 风格。SHADE 宏提供多个风格；当前 SHADE == 4 是 golden reflection，命中后用 cubemap 反射、specular、AO、fresnel 和 fog 组合出金属骷髅材质。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/渲染与材质/法线_阴影_AO 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

复杂 SDF 角色可以先用 capsule/ellipsoid/rounded box 定大形，再用 smooth subtraction 切洞。；手指、牙齿等重复细节适合写成小函数并配合 polar repetition。；四面体法线采样能减少复杂 map 的调用次数。；多风格 shader 可用 SHADE 宏保留材质实验路径，文档里记录当前启用分支。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#708 Mike / 高质量的 SDF 角色建模案例、#848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#367 Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示

**边界与注意**

- 历史本地截图不可用，无法验证最终金色反射外观；当前需要重跑 cubemap 路径。
- map 几百行手工雕刻，参数与角色强绑定，复用需要先拆模块。
- 复杂 CSG 加动画会让 normal、AO 和 soft shadow 对小参数变化很敏感。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/渲染与材质/法线_阴影_AO 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #484 tardigrade / 多 pass 的程序化水熊虫模型

- 原站：https://www.shadertoy.com/view/ldcyW4
- 深读：[doc](../../../deep-generated/shaders/ldcyW4-tardigrade.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 92
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、麦克风_摄像头、鼠标、纹理采样、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 4，texture 2；预览 完整可预览

**为什么读它**

一个多 pass 的程序化水熊虫模型。主体在 Buffer A 中用多组椭球 SDF 和 smooth CSG 建模，后续 buffer 做模糊，Image pass 再进行噪声扭曲和色调强化。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

六 pass：Common 提供 BlurPass；Buffer A 渲染主体；Buffer B/C/D 逐级 blur；Image 读最终 buffer 做噪声扰动和色调。Buffer A 的 Tardigrade 是建模核心：用 sdEllipsoid、sdSphere、smin/smax 组合身体、头、嘴、牙齿和四组对称腿。Leg 调用 Claws，每个爪子由三根细长 ellipsoid 旋转组合。TransformPosition 随时间扭动坐标，给水熊虫轻微蠕动。 表面细节通过 ZCylindricalDisplace 和 textureLod 在身体上做环状位移。RayMarch 最多 128 步，NorCurv 用四点法线同时估计曲率，Lighting 输出 diffuse/specular/rim 三项。TriplanarTexture 用纹理按法线权重采样，BackGround 用噪声和 sun 方向生成背景亮度。Image pass 对最终 buffer 做 SinusNoise 轻微扭曲，再把颜色、深度/迭代信息混成高对比结果。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/麦克风_摄像头、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

生物建模可以从 ellipsoid 组合开始，先做好躯体、头、肢体和重复爪子的层次。；对称肢体用 symPos = vec3(-abs(pos.x),...) 能把左右建模成本减半。；曲率项配合 triplanar texture 能给软体表面增加褶皱感。；多级 blur buffer 适合给微距/柔焦类画面补后期质感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#847 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景、#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#690 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...

**边界与注意**

- 历史本地 renderer 下多 buffer 链未正常出图，预览为黑屏；当前静态能力已覆盖 buffer/texture，需重新验证运行结果。
- Common 里的 blur 双循环疑似有 j 循环条件写成 i <= 2.0 的问题，依赖 Shadertoy 编译/展开行为时需要复查。
- 模型由大量手调椭球和旋转构成，修改姿态或比例需要逐项调参。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/麦克风_摄像头、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #490 Metaballs - Quintic / 演示 quintic falloff 的 metaballs...

- 原站：https://www.shadertoy.com/view/ld2GRz
- 深读：[doc](../../../deep-generated/shaders/ld2GRz-Metaballs_-_Quintic.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、Cubemap、纹理采样、Blur_Gaussian_Bokeh、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个演示 quintic falloff 的 metaballs shader。它用有界影响半径加速 raymarch，用五次多项式保证 field 和法线平滑，并用解析梯度给融合软球提供稳定表面法线。

**做法拆解**

单 Image pass，输入 cubemap 环境。代码重点是 bounded metaballs 的距离估计。sdMetaBalls 对 8 个 blob 遍历：如果采样点在某个 blob 影响半径内，用 quintic polynomial 6x^5 - 15x^4 + 10x^3 的补函数累积 field；如果在影响半径外，则更新到 bounding sphere 的距离。由于 quintic 的一阶/二阶导在端点为零，法线比 cubic smoothstep 更平滑。 当至少一个 blob 有贡献时，距离近似为 h*(threshold - field)，其中 h 跟踪 Lipschitz 下界；否则用最近 bounding sphere 距离快速推进。norMetaBalls 解析计算 field 梯度，避免差分噪声。主函数每帧用 hash 和 sin 移动 8 个 blob，raymarch 75 步，命中后按各 blob 对当前点的贡献混合材质颜色，并用 cubemap 反射和 Fresnel 加光。

**独特亮点**

metaballs 的 field 函数要关注导数连续性，quintic 比 cubic 更适合平滑法线。；对每个 blob 设置 bounding sphere，可在影响范围外直接返回保守距离。；材质颜色可以按各 blob 的 field 贡献加权，融合处自然过渡。；解析 normals 对 implicit field 很有价值，能减少高光抖动。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#451 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader、#909 Page Curl Effect on Ball / 图像后处理或屏幕滤镜效果、#756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#783 GCLH [Commented] / 以程序几何为核心的三维 shader

**边界与注意**

- 距离估计依赖 Lipschitz 近似和 threshold，参数改动过大可能破坏安全 marching。
- 场景只展示 metaballs，不含碰撞、流体或拓扑控制。
- 环境贴图对最终观感影响很大，缺失时会显得平。

### #642 Random Subdivision Traversal / 随机细分透光方块 traversal shader

- 原站：https://www.shadertoy.com/view/W3VXWc
- 深读：[doc](../../../deep-generated/shaders/W3VXWc-Random_Subdivision_Traversal.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：PBR、BRDF、粗糙度与金属度、半透明、次表面散射与有机材质、Hash、随机、噪声与 fBM、SDF_Raymarching、麦克风_摄像头、Hash_随机、法线_阴影_AO、路径追踪
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

随机细分透光方块 traversal shader。它把 offset grid 中的随机 subdivision cell 挤出成圆角方块，并在 raymarch 时记录 cell 边界、局部尺寸和 id，再叠加 GGX 风格 BRDF、软阴影、AO、假次表面散射和软反射，形成糖果色程序街区。

**做法拆解**

这是 image + common 双 pass。common.glsl 放 BRDF 辅助函数，image.glsl 放随机细分 traversal、SDF、raymarch 和 shading。 关键路径： - common.glsl 的 GGX_Schlick()、G_Smith()、getSpec()、getDiff() 实现简化 microfacet BRDF，用 Fresnel-Schlick、GGX NDF 和 Smith geometry term 组织高光。 - map(vec3 p) 是核心：先把 p.xz 放进 offset grid，然后在每个 grid cell 内做多轮随机 split，维护 left/right/dim/idd，求出当前点对应的 subdivision cell。 - sBox()、opExtrusion() 把当前 subdivision cell 变成挤出的 rounded box，并支持 DISPLAY_HOLES 在顶部挖槽。 - trace() 不是只用普通 sphere tracing；它保存 gDir/gCD/gP/gDim/gVal 等全局状态，把 ray 到 cell wall 的距离纳入步进，减少穿越大量 cell 时的浪费。 - softShadow()、cao()、subsurface() 通过二次采样距离场估算阴影、环境遮蔽和假次表面散射。 - mainImage() 沿路径移动相机，命中后用 cell id 生成颜色，再组合 sky、sun diffuse、soft reflection、BRDF specular、bounce 和 SSS。…

**独特亮点**

对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。；把 BRDF 函数放在 common.glsl，能让主图像 pass 更集中在几何 traversal。；顶部挖槽不需要布尔网格，直接在当前 cell 局部坐标里叠加另一个 sBox() 差集即可。；假 SSS 可以通过沿光线/法线/视线方向采样少量距离场获得“半透明”错觉。；与 Cubic Dispersal 一起看，能学习同一类 subdivision idea 在形态生成和材质表现上的两种侧重点。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#744 Flying Centipede / 单 pass 程序生物 shader、#690 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#368 Whack-A-Mole Pistons / CC0 的程序化活塞阵列、#924 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...

**边界与注意**

- 代码体量大，含多套 hash、SSS 和反射开关，直接复用前需要先固定宏配置。
- 假 SSS 只是视觉近似，不能代表真实体积散射。
- 当前预览完整，但没有对宏 DISPLAY_HOLES、SOFT_RELECTIONS、SUB 的不同组合做截图对比。

### #648 Meditation for dummies / SDF 人头角色建模 shader

- 原站：https://www.shadertoy.com/view/Md3GR4
- 深读：[doc](../../../deep-generated/shaders/Md3GR4-Meditation_for_dummies.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_sdf_character）
- 技术标签：半透明、次表面散射与有机材质、大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、纹理采样、抗锯齿、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

SDF 人头角色建模 shader。它用椭球、胶囊、圆角盒和平滑布尔组合出头骨、眼眶、鼻子、嘴、耳朵、颈部和衣服，再用材质 id、虹膜 fbm、双光源、AO、Fresnel 与近似 SSS 做出柔和皮肤观感。

**做法拆解**

这是 single image pass 的 SDF 角色建模 shader，输入没有声明为外部媒体，但 noise(vec3) 会从 iChannel0 的默认噪声纹理采样。核心价值是把脸部、眼睛、耳朵、颈部和衣服全部用距离场 primitive 组合出来，再用偏角色渲染的 lighting/shading 做出皮肤观感。 关键路径： - dSkinPart() 是头部建模主体，用 sdEllipsoid 塑造头骨和脸部体积，用 udRoundBox 做下颌/肩部，用 sdCapsule 做嘴部、脸颊和颈部，再用 smin 平滑合并、smax 做眼眶和额头裁切。 - dEye() 单独定义眼球，iris() 用 2D fbm 生成虹膜纹理；colorField() 根据距离场命中的部件返回材质 id，让皮肤、眼睛、衣服分开上色。 - map() 在距离场评估前应用头部旋转矩阵 g_headRot / g_headRotH，因此动画不是移动 mesh，而是让采样空间本身变换。 - Trace() 先用头部和身体 bounding sphere 做裁剪，再在 g_traceLimit=48 内 sphere tracing，命中后由 Normal() 做四点梯度法线。 - Shade() 包含双光源、AO、阴影、镜面、Fresnel、sky reflection 和粗略 subsurface transmission，是皮肤蜡感的主要来源。 - mainImage() 是一个时间轴状态机，控制 blink、nose animation、点光源靠近鼻子、环境色切换、抗锯齿采样、桶形畸变和暗角。 这个样本适合学习“复杂 …

**独特亮点**

复杂有机角色可以拆成 dSkinPart、dEye、dEar、dToga 这类局部距离场函数，再由 map() 统一组合。；对称结构先 abs(p.x)，再给眼睛、耳朵、鼻孔等局部特征做偏移，能减少一半建模量。；用 colorField() 这种伴随距离场的材质 id 查询，可以避免把材质判断散落在 shading 里。；SDF 角色动画可以通过变换采样空间实现，头部转动、眨眼、鼻部动作都不需要 mesh rig。；皮肤观感主要来自 AO 减弱、透射光、低强度反射和高光压缩，几何本体只是第一步。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#744 Flying Centipede / 单 pass 程序生物 shader、#13 Happy Jumping / 用 SDF 搭出的软体卡通角色动画、#848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#708 Mike / 高质量的 SDF 角色建模案例

**边界与注意**

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到产品或素材库时要按限制处理。
- 角色是固定构型的程序雕刻，不是通用人脸生成器；改脸型需要直接调大量 magic numbers。
- 当前截图只验证默认时间线中的一个视角，没有逐段抽检睁眼、夜间、彩色光和消失动画。

### #185 Dolphin / 无模型的程序化海豚 shader

- 原站：https://www.shadertoy.com/view/4sS3zG
- 深读：[doc](../../../deep-generated/shaders/4sS3zG-Dolphin.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：水体与海面、半透明、次表面散射与有机材质、解析几何求交、曲线_线段距离、SDF_Raymarching、纹理采样、fBM_多层噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个无模型的程序化海豚 shader。它用骨架驱动的 SDF 生成海豚身体和鳍，用动画函数控制游动与跃起，并让海豚距离场反过来扰动水面，形成泡沫、折射和水下光感。

**做法拆解**

源码没有模型数据。海豚完全由 SDF 生成：sdDolphin 用一条 11 段左右的骨架曲线控制身体中心线，再沿身体参数改变半径，叠加胸鳍、背鳍、尾鳍等局部 SDF，通过 smooth min 拼成整体。anima 和 anima2 把游动、跳跃和身体弯曲混合在一起。 水面也不是独立模拟，而是 sdWater 里的 fBM 波形加上来自海豚距离场的扰动；当海豚接近或跃出水面时，abs(sdDolphinCheap(p)) 一类近似距离会参与制造水花。渲染阶段分开求 intersectDolphin 与 intersectWater，再用水面法线、天空反射、折射、次表面光和 specular 组合画面。

**独特亮点**

有机动物可以用“中心骨架曲线 + 半径曲线 + 局部附件 SDF”构造。；用 cheap SDF 参与水面扰动，可以把角色和流体视觉联系起来。；水体真实感很大程度来自法线、反射、折射和泡沫的配合。；动物动画可以先做骨架参数，再让 SDF 跟随骨架变形。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#170 Fish swimming / 用骨架式 SDF 建模的游鱼 shader、#744 Flying Centipede / 单 pass 程序生物 shader、#84 CineShader Lava / 简洁的 CineShader raymarch 模板、#642 Random Subdivision Traversal / 随机细分透光方块 traversal shader

**边界与注意**

- 源码头部明确写有禁止 AI 训练/再分发等限制；本地理解记录可以保留，后续数据集训练或公开发布必须排除。
- 作者在注释中也说明几何、UV 和水面法线存在取舍，不是严谨生物模型。
- 构图围绕单只海豚设计，复用到多角色场景需要重写动画和遮挡。

### #195 ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader

- 原站：https://www.shadertoy.com/view/wsGczG
- 深读：[doc](../../../deep-generated/shaders/wsGczG-ED-209.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照、SDF_Raymarching、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 手工建模的 ED-209 机器人 shader。它由圆角盒、胶囊、圆柱和局部旋转拼出头罩、枪臂、腰部、腿和脚掌，并用简单步行动画、开火冲击、阴影和金属高光还原《机械战警》里的机甲形象。

**做法拆解**

这是单 Image pass 的 SDF 角色建模。源码定义了大量 primitive：圆角盒、三棱柱、圆柱、胶囊、圆锥、八边形等。headSphere、headVisor、gunPod、toe、foot、waist 等函数分别构造机器人头罩、枪舱、脚趾、脚掌和躯干，最后通过 map 合成整体距离场和材质信息。 动画参数集中在 edWalk、edShoot、legWalkAngle、edZ 和 fireShock。腿部角度、机器人前后位置和开火冲击都由这些时间函数控制。getSceneColor 做 120 步 raymarch，命中后用法线、AO、软阴影、Fresnel、specular 和雾化合成金属感。它不是导入模型，而是把一个知名机甲逐零件用 SDF 搭出来。

**独特亮点**

硬表面角色可以按部件函数拆分，每个函数返回距离和材质。；圆角盒、胶囊和 capped cylinder 是机械关节/炮管的基础组合。；复杂角色建模时，先稳定 silhouette，再用小凹槽和面板补机械细节。；MarchData 这类结构可同时携带距离、颜色和 specular 参数。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#451 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader、#460 DULL SKULL - Prologue / SDF 骷髅头解剖练习、#345 [SH18] Woman / 固定视角的程序人体雕塑 shader、#708 Mike / 高质量的 SDF 角色建模案例

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0；同时题材是电影角色同人，公开再利用要谨慎。
- 它是固定角色的手写 SDF，不是通用机器人生成器。
- 暗场景让部分背面和腿部细节在截图中不明显。

### #261 Danger Noodle / 纯 SDF 建模的近景蛇头 shader

- 原站：https://www.shadertoy.com/view/wlVSDK
- 深读：[doc](../../../deep-generated/shaders/wlVSDK-Danger_Noodle.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、鼠标、音乐 FFT、纹理采样、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input cubemap 2，musicstream 2；预览 媒体缺失

**为什么读它**

一个纯 SDF 建模的近景蛇头 shader。它用平滑距离场组合身体、头部、眼睛和舌头，用程序化鳞片纹理改变表面细节，再通过曲率法线、环境反射和绿色材质渐变渲染出湿润的爬行动物皮肤。

**做法拆解**

这是 SDF 生物建模。sdBody 负责弯曲身体和颈部过渡，sdHead 通过拉伸球体、平滑并集/差集塑造头部体块，sdTongue 也作为距离场参与但截图里不突出。GetDist 把舌头、头、身体合并，RayMarch 做标准距离场步进，GetNormalAndCurvature 通过四点采样同时估算法线和曲率。 鳞片是重要部分。Scales/ScaleTex 在 UV 空间生成重叠鳞片图案，身体和头部根据不同区域把鳞片高度加入距离/材质。GetMat/Material 再根据最近部位区分舌头、头、身体、眼睛等材质，并用曲率、环境 cubemap 和颜色渐变完成湿润表皮。鼠标控制视角，音频通道主要用于增强全屏观看时的氛围。

**独特亮点**

生物头部可由拉伸球体和平滑布尔组合建立基础体块。；鳞片可以在局部 UV 中生成，再反馈到距离/材质，而不是依赖贴图模型。；曲率估计能帮助鳞片和头部边缘获得更自然的高光。；鼠标视角适合近景 SDF 生物展示，能突出建模连续性。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#639 Bacterium / 显微镜风格 SDF 细菌场景、#783 GCLH [Commented] / 以程序几何为核心的三维 shader、#390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#408 Steel Lattice / raymarched 钢铁晶格通道

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 该 shader 使用了明确的生物题材，后续分类应标记 reptile / creature close-up / SDF scales。
- 本地截图没有覆盖舌头和动态视角，完整效果仍需交互复看。

### #340 Bender / 教育用途的 SDF 卡通角色建模示例

- 原站：https://www.shadertoy.com/view/4slSWf
- 深读：[doc](../../../deep-generated/shaders/4slSWf-Bender.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照、曲线_线段距离、SDF_Raymarching、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个教育用途的 SDF 卡通角色建模示例。它用圆柱、圆锥、球、圆角盒和 Bezier tube 拼出 Bender 的可见部分，再通过材质 id、软阴影和邻像素 raycast 差分生成 cel-shading 黑色轮廓。

**做法拆解**

这是单 Image pass 的 SDF 角色建模。源码用 sdSegment、sdCone、sdCylinder、sdSphere、udRoundBox 和 quadratic Bezier distance 拼出头身、底座、眼睛/嘴、手臂和手指。map 返回距离、材质 id 和局部参数；因为作者只建了当前相机能看到的部分，所以它不是完整可旋转模型。 渲染阶段先 raymarch，再按材质 id 着色。牙齿、眼睛边缘和身体缝隙不是单独模型，而是在材质阶段用额外的 box/cylinder mask 乘出来。光照很简洁：定向光、软阴影、Fresnel 边缘光。卡通轮廓通过对相邻几个像素重新发射 ray，比对材质/部件 id 差异，把边界处颜色压暗。

**独特亮点**

卡通角色不一定要完整建模，固定镜头作品可只做可见区域。；SDF 返回材质 id/局部参数，后续可画牙齿、缝线、眼眶等细节 mask。；邻像素 raycast 比对 id 是生成 shader 卡通描边的直接方法。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#825 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader、#247 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader、#334 Worms / 程序化 SDF 蠕虫/软管场景

**边界与注意**

- 源码明确说明仅供教育用途，禁止把作品或修改版用于商业/非商业产品、网站或项目，不能作为可训练语料。
- 角色来自现有 IP，本文档仅作为本地个人理解和技术索引。

### #345 [SH18] Woman / 固定视角的程序人体雕塑 shader

- 原站：https://www.shadertoy.com/view/4tdcWS
- 深读：[doc](../../../deep-generated/shaders/4tdcWS-_SH18_Woman.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个固定视角的程序人体雕塑 shader。它用 capsule、圆角盒、smooth min 和大量局部姿态矩阵拼出坐姿女性、手指、脚趾和头发，再用 AO、软阴影、背光、发丝噪声高光与胶片噪点做成黑白摄影质感。

**做法拆解**

这是单 pass、固定视角优化的人体 SDF。作者明确说明目标是在一个完全程序化 fragment shader 里做有机 SDF 场景，并且模型是为特定 camera 和 lighting setup 调整的。mapHand 用圆角盒和多段 capsule 组合手指；map 用 sdCapsuleF、sdCapsule、udRoundBox 和 smooth min 拼出双臂、躯干、腿、脚趾和头发。大量硬编码矩阵用于把局部手/身体块旋到正确姿态。 渲染时先用 boxIntersect 限定人物包围盒，再 sphere trace 到人体或地面。身体是灰白材质，头发单独返回 HAIR，并用噪声和反射方向做假发丝高光。光照由主光、背光、AO、softshadow 和最终噪点构成；输出接近单色，只保留一点暖色调。

**独特亮点**

有机 SDF 可用 tapered capsule 与 smooth min 做柔和肢体过渡。；固定镜头作品可以大量手调局部矩阵，不必追求通用骨骼系统。；头发不一定逐根建模，可用整体体积 + 高频噪声高光表达发丝。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#708 Mike / 高质量的 SDF 角色建模案例、#195 ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader、#451 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader、#460 DULL SKULL - Prologue / SDF 骷髅头解剖练习

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International。
- 场景针对单一视角建模，换角度可能露出未建全的结构。

### #351 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫

- 原站：https://www.shadertoy.com/view/4l2cD3
- 深读：[doc](../../../deep-generated/shaders/4l2cD3-Dual_3D_Truchet_Tiles.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、纹理采样、Bloom_Glow、Hash_随机、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个高密度 3D Truchet 管道迷宫。它把空间切成随机旋转的立方体 tile，并混合两种连接块来生成看似无穷延伸的科幻管线，再用八边形管体、内发光管、装饰 band、假焦散、雾和 glow 做出机械隧道质感。

**做法拆解**

这个 shader 的核心是 3D Truchet tile。map 先把空间切成单位立方体，然后用每个 cell 的随机值对局部坐标做轴向重排，使每块 tile 的朝向随机。它不只使用经典的“三个四分之一圆环连接六个面”的 Truchet 块，还混入了另一种“两个圆环加一根直管”的块，所以管线既有弯折也有直穿。 性能上的关键是先用 torTubeTest/straightTubeTest 找最近的主 tube，再只对最近 tube 调用带装饰的 torTube 或 straightTube。这样不用每次都计算所有管道外壳、内管、护套和孔洞。命中后再根据 vObjID 判断主外壳、内发光管还是彩色 band，使用三平面纹理、阴影、AO、边缘项、假 caustic 和全局 glow 做材质。

**独特亮点**

3D Truchet 可以通过随机轴重排快速获得方向变化，不需要存储实际网格。；复杂装饰 tube 先做粗距离筛选，再只细算最近分支，是高密度 SDF 场景的重要优化。；同一距离场可同时返回多个对象距离，用外部排序获得材质 ID。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#138 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面、#172 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#566 Splitting DNA / 原子级 DNA 双螺旋 SDF shader

**边界与注意**

- 视觉强依赖作者调好的 tube 装饰和相机路径，直接改参数容易变成噪乱管线。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #367 Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示

- 原站：https://www.shadertoy.com/view/wdGXzK
- 深读：[doc](../../../deep-generated/shaders/wdGXzK-Wait.._what_CyberTruck_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、大型场景组织、材质 ID、模块化与镜头、曲线_线段距离、SDF_Raymarching、音乐 FFT、色调映射、Value_Perlin_Simplex 噪声
- Pass/Input：pass common 1，image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个手工 SDF 建模的 Cybertruck 霓虹展示。车身由大量平面裁切和材质 ID 组成，轮胎与内饰单独建模，玻璃命中后再追踪车舱；音乐驱动的霓虹线段作为移动光源和反射源，在粉紫色地面与车身上制造赛博舞台效果。

**做法拆解**

代码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并带一个 SoundCloud musicstream。Common 放基础 SDF、噪声、线段距离、ACES tone mapping 等工具。Image 是主要内容：sdCar 用大量平面半空间和 smooth boolean 手工切出 Cybertruck 的楔形车身、玻璃、车斗百叶、灯、门缝、把手和轮拱；sdWheel 单独建模轮胎、胎纹和 7 辐轮毂。 GetDist 在车身、轮子和地面之间取最近距离，并可用多层 smooth noise 给地面做位移。玻璃材质比较特殊：命中玻璃后 RenderCab 会再次 raymarch 车舱内部，包含座椅、中控、屏幕等简化 SDF。霓虹光束由 beamStart/beamEnd 两点线段构成，颜色和位置按时间/音乐节奏跳变；材质里通过 TubeInfo 计算表面对光束和反射光束的距离，得到霓虹高光。最后加头灯、尾灯、体积线束、ACES 和暗角。

**独特亮点**

低多边形硬表面物体适合用半空间平面组合，尤其是 Cybertruck 这种棱角车身。；对玻璃/窗口可以二次 raymarch 内部空间，比一次性把内外全部合并更容易调。；移动霓虹线段可同时作为可见光束、表面高光和反射源。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#451 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader、#273 Neon World / 重复 SDF 构建的霓虹通道 shader、#172 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...

**边界与注意**

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 手工半空间参数很多，形体复用成本高，但作为复杂 SDF 建模案例很有价值。

### #460 DULL SKULL - Prologue / SDF 骷髅头解剖练习

- 原站：https://www.shadertoy.com/view/4XsfDs
- 深读：[doc](../../../deep-generated/shaders/4XsfDs-DULL_SKULL_-_Prologue.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 教程，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照、SDF_Raymarching、鼠标、色调映射、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF 骷髅头解剖练习。它把头骨拆成 ellipsoid、capsule、hollow sphere 和 smooth boolean 切割，重点展示如何用简单线性代数和布尔操作塑造眼窝、颧骨、鼻腔、下颌和牙齿，再用 fresnel/雾突出形体。

**做法拆解**

Image + Common。Common 提供 iq 风格 SDF primitive：sphere、ellipsoid、rounded box、capsule、hollow sphere、smooth min/max、polar repetition 和 GetRayDir。Image 的 map 只聚焦骷髅头：Transform 随时间摆动头骨，随后用 ellipsoid 建头部大形，用 smooth subtraction/union 切出底部、额头、太阳穴、上颌、颧骨、鼻孔、下颌、眼窝和牙齿。 牙齿用 pModPolar(..., 32.0) 做环向重复，眼球作为单独 material id。RM 最多 32 步，calcNormal 用四面体采样减少 map 调用。最终 shading 非常克制：命中后主要是 pow(1.0 + dot(rd,n), 2.0) 的 fresnel，眼睛加亮，远处混白雾并做 gamma。

**独特亮点**

角色头骨这种复杂形体可以先按解剖部位拆分，再用 smooth min/max 逐块组合。；牙齿等环形重复结构适合 polar repetition，不需要逐个建模。；先做单色 fresnel 版本有利于检查 SDF 形体，不被材质掩盖。；四面体法线适合这种 map 很重的雕刻 shader。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#451 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader、#708 Mike / 高质量的 SDF 角色建模案例、#195 ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

**边界与注意**

- 这是特定骷髅雕刻，不是通用人体骨骼库。
- 视觉很依赖手调参数和固定相机，移动过大容易暴露简化。
- 只有简单 fresnel/雾，没有完整 AO、阴影或材质层。

### #519 Maze Lattice / 迷宫 lattice 的表面化版本

- 原站：https://www.shadertoy.com/view/llGGzh
- 深读：[doc](../../../deep-generated/shaders/llGGzh-Maze_Lattice.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期、Hash、随机、噪声与 fBM、SDF_Raymarching、色调映射、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个迷宫 lattice 的表面化版本。它用极简随机方管 distance field 生成三维迷宫，再用边缘检测、hex Truchet 贴面、bump 和反射把结构包装成复杂纹理空间。

**做法拆解**

单 Image pass。map 来自 Fizzer 的 maze-like lattice 思路：空间按 cube 分块，使用最近 cube face 推导对应 octahedron 的唯一 ID，再把这个 ID hash 成随机数，决定每个 cell 中方形管道沿 x/y/z 哪个方向摆放。距离函数只需 max(p.x,p.y)-.2 一类表达式，就能得到无限迷宫格结构。 trace 做 72 步 raymarch，refTrace 用更少步数给反射使用。normal 同时做边缘检测：先用较大 epsilon 在六个方向测 distance 与中心 distance 的二阶差异，得到 sharp edge；再计算曲率，把内凹边去掉；最后用较小 epsilon 重新求精确法线。 表面纹理由 hexTruchet 生成。texFaces 根据主法线轴选择 2D 投影面，把 hex Truchet、2D noise 和蓝红配色贴到平面；texEdges 给边缘使用更亮更硬的材质。bumpMap 和 bumpMap2 分别给面和边做函数式 bump。主函数再叠加软阴影、AO、镜面、一次低成本反射、雾化背景和 vignette。

**独特亮点**

重复 cell 的随机朝向可以只由 cell ID hash 决定，不需要存储拓扑。；法线采样时顺便算二阶差异，是 shader 中做几何边缘描边的实用方法。；对 cuboid/管状结构，用主法线轴选择 2D 投影面可以稳定贴程序纹理。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#976 Oldschool Tube / 以程序几何为核心的三维 shader、#392 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#982 Decorated Christmas Spiral / 以程序几何为核心的三维 shader

**边界与注意**

- 边缘检测和 bump 都要额外 distance/function tap，成本不低。
- 反射是短步近似，主要增加质感，不是严格几何可见性。

### #533 Echeveria / SDF 多肉植物生成器

- 原站：https://www.shadertoy.com/view/wlVGRz
- 深读：[doc](../../../deep-generated/shaders/wlVGRz-Echeveria.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、鼠标、抗锯齿、Bloom_Glow、色调映射、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF 多肉植物生成器。它先定义单片弯曲叶子的距离场，再用极坐标螺旋 cell 把叶片复制成莲座，并通过 AO、软阴影和 Fresnel 塑造肉质叶片。

**做法拆解**

单 Image pass，主体是 raymarch 的程序化植物模型。leaf(p, uv) 描述单片叶子：先按角度旋转 p.xz，再按半径参数调节宽度；叶片由两个相对平面、弧形轮廓和 smax 平滑组合得到，颜色在深绿和紫色之间按局部形状变化。 bloom(p) 负责把单片叶子排成莲座。它先用包围球和顶部平面做早退出；默认使用 cc=vec2(5,8) 作为分布参数，鼠标按下时可以从鼠标位置取整修改。aa=atan(cc.x/cc.y) 和 r=2π/sqrt(cc.x^2+cc.y^2) 定义螺旋角步长，随后把空间转成极坐标 cell，并检查邻近 cell 的叶片距离，取最小值作为整株植物距离场。 Raymarch 最多 100 步，相机位于 (0.5,7.4,-8.7)*.9，看向 (0,-1.4,0)。源码里有一个 lightingPass 标记：普通 march 时可以用包围体快速返回，计算 normal/AO/shadow 时则强制完整 map，避免阴影和法线被 early-out 破坏。 光照使用四面体法线、IQ soft shadow、5 次采样 AO、环境光、漫反射、背光、Fresnel 和高光，最后 gamma 校正。这个组合让叶片虽然是 SDF 几何，却能呈现柔软植物的体积感。

**独特亮点**

植物叶序可以用极坐标 cell 和角步长控制，而不必逐片手写位置。；lightingPass 这类标记适合区分主 raymarch 的快速包围体和法线/阴影阶段的精确距离。；单片叶子的颜色可由局部距离场参数驱动，几何和材质同步变化。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#825 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader、#340 Bender / 教育用途的 SDF 卡通角色建模示例、#247 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader

**边界与注意**

- 叶片数量和排列由少数经验参数控制，不是植物学精确模拟。
- 鼠标交互参数在本地截图中没有系统验证。

### #549 Puffy / SDF 河豚角色 shader

- 原站：https://www.shadertoy.com/view/ltdyDl
- 深读：[doc](../../../deep-generated/shaders/ltdyDl-Puffy.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：水体与海面、大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制、SDF_Raymarching、鼠标、音乐 FFT、Bloom_Glow、分形_空间折叠
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个 SDF 河豚角色 shader。它用平滑布尔组合身体、刺、眼睛、嘴、鳍和尾巴，并用全局命中标志驱动局部配色，最后混合水下分形雾和反射 glow。

**做法拆解**

单 Image pass，是一套完整 SDF 角色建模和水下背景。代码使用大量全局变量保存眼睛、嘴、鳍、尾巴、膨胀程度、光照方向和动画状态。 建模由多个函数组成。body 是变形椭球主体，会随 puff 膨胀；thorns 在身体上生成刺状 displacement；skin 用分形迭代给表皮细小起伏。finn、finns、tail 分别用扇形/薄片距离函数和时间旋转做鱼鳍和尾巴摆动。 眼睛和嘴是局部 SDF。mouth(p) 用 dir_mouth 对齐到嘴方向，再用椭圆距离和 max(-p.x, mo) 切出嘴部凹陷。eye 是小球，color_eyes 再在眼睛局部坐标中画瞳孔和高光。 de(p) 是总距离函数。它先做身体摆动旋转，再计算各部件距离，用 smin/smax 平滑合并身体、眼睛、鳍、尾和嘴。函数还设置 heye/hmouth/hfinns/htail 等命中标志，供颜色函数按部位切换材质。 背景 fractal(p) 是水下分形雾。march 最多 80 步，命中后求 normal、阴影、反射方向和部位颜色；未命中或反射部分混合水色 glow、分形背景和沿路近表面积累 v。相机默认围绕鱼缓慢运动，鼠标可控制观察方向。

**独特亮点**

角色 SDF 可以在距离函数里同时记录“哪个部件命中”，让材质函数不用重新判断所有形状。；smin/smax 组合适合把生物部件柔和接入主体，避免硬拼接。；水下氛围可通过命中前的近表面积累和背景分形共同营造。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#170 Fish swimming / 用骨架式 SDF 建模的游鱼 shader、#566 Splitting DNA / 原子级 DNA 双螺旋 SDF shader、#847 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景、#185 Dolphin / 无模型的程序化海豚 shader

**边界与注意**

- 角色细节大量依赖经验形变和全局变量，拆改成本较高。
- 本地截图中主体偏小，细节需要较大窗口或不同时间点更容易观察。

### #641 Cubic Dispersal / 动态递归细分立方阵列 shader

- 原站：https://www.shadertoy.com/view/fldXWS
- 深读：[doc](../../../deep-generated/shaders/fldXWS-Cubic_Dispersal.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_interactive_note）
- 技术标签：体素、网格遍历与离散空间、半透明、次表面散射与有机材质、Hash、随机、噪声与 fBM、SDF_Raymarching、体素_网格遍历、鼠标、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

动态递归细分立方阵列 shader。它在片元中用 subdiv() 递归切分平面区域，再把每个 cell 挤出成不同高度和颜色的 box SDF，用 raymarch、AO、specular 与简化次表面散射渲染出彩色积木地表。

**做法拆解**

这是 single image pass。核心不是传统网格细分，而是在 shader 内递归切分 2D 区域，然后把切分结果挤出成 3D box SDF 进行 raymarch。 关键路径： - subdiv(vec2 p, float seed) 从一个大矩形范围开始，按时间变化的 hash/sin 分割线递归切分区域，返回当前点所在 cell 的 center、dim、id 和面积。 - ebox() 是 IQ 风格 box SDF，用于圆角立方块距离。 - map(vec3 p) 调用 subdiv(p.xz, seed) 找到当前横截面 cell，再把 cell 的尺寸、id、时间扰动转成一组 box 距离和材质 id。 - dibox() 根据 ray direction 估计当前 box cell 的可跳步距离，是减少细分阵列 marching 成本的关键。 - norm() 对 map() 做中心差分获取法线。 - mainImage() 建相机、处理 iMouse 交互旋转、执行最多 STEPS = 164 次 raymarch，然后用 palette、diffuse、specular、AO 和简化 SSS 进行上色。 这个 shader 的学习重点是“对每个查询点动态算它属于哪个递归 cell”，而不是保存 subdivision 结果。它非常适合作为 procedural city / voxel field / recursive layout 的形态参考。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|--…

**独特亮点**

不需要保存 subdivision 树；对每个采样点重新遍历 split 规则，就能得到稳定 cell id 和尺寸。；用 cell 体积、id 或 hash 控制颜色和高度，可以快速生成程序城市、方块地形或抽象数据地貌。；对规则 box 阵列可加入 dibox() 这类 ray-to-cell-boundary 跳步估计，减少无效小步 raymarch。；鼠标交互只控制相机，不影响核心生成逻辑，便于把效果改成固定视角展示。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#642 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#392 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例、#185 Dolphin / 无模型的程序化海豚 shader、#368 Whack-A-Mole Pistons / CC0 的程序化活塞阵列

**边界与注意**

- 代码注释中说明优化不多，STEPS = 164 对较弱设备可能偏重。
- 交互视角依赖 iMouse，本批只验证默认视角截图。
- 递归切分靠时间驱动，若用于静态设计资产，需要固定 iTime 或抽出 seed。

### #170 Fish swimming / 用骨架式 SDF 建模的游鱼 shader

- 原站：https://www.shadertoy.com/view/ldj3Dm
- 深读：[doc](../../../deep-generated/shaders/ldj3Dm-Fish_swimming.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：水体与海面、大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、反射_折射_Fresnel、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个用骨架式 SDF 建模的游鱼 shader。鱼身由随时间摆动的分段中心线和半径函数生成，鳍、尾、嘴和纹理再作为局部 SDF 与材质层叠加；场景同时包含纹理海底、水面焦散、雾和水下镜头扰动，形成完整的水下游动效果。

**做法拆解**

单 Image pass。sdFish 是核心：它把鱼看成一条由 7 段骨架组成的弯曲中心线。每段根据 fishTime 计算摆动角度，点到骨架段的最近距离决定身体主干半径；半径沿身体参数 h 改变，头部、腹部和尾部自然收缩。 鳍和尾巴不是贴图，而是额外的薄 SDF：代码根据第二段骨架方向构造局部坐标，做两个侧鳍，再用 smooth min 融合到身体。鱼嘴用负形状切出，背鳍用 smoothstep 和高频正弦控制轮廓。sdSeaBed 用多张噪声/纹理高度生成海底，map 在鱼和海底之间取最近距离，并把材质 id、身体参数传给着色。 相机跟随 fishPos，鱼位置沿 z 前进；屏幕射线还有水下扰动。着色部分针对鱼体、海底、水面泡沫/焦散和雾分别处理。

**独特亮点**

生物体可以先建一条动态骨架，再用“点到骨架段距离 + 半径函数”生成主体。；身体参数 h 可以同时驱动半径、纹理、颜色和局部附属结构。；鱼鳍这类薄片结构适合在局部坐标中用 box/ellipsoid SDF 近似。；相机跟随目标位置，加一点屏幕扰动，就能强化水下运动感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#549 Puffy / SDF 河豚角色 shader、#185 Dolphin / 无模型的程序化海豚 shader、#370 Insect / 固定输入纹理驱动的程序化昆虫动画、#848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景

**边界与注意**

- 源码声明了严格限制，包括不能分发、商用、再托管或用于训练 AI 模型；这里仅作为本地理解笔记记录。
- 鱼的拓扑和参数是手工定制的，不是通用鱼类生成器。
- 纹理、水下焦散和材质依赖多通道资源，迁移需要保留资源映射。

### #222 Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景

- 原站：https://www.shadertoy.com/view/4tl3RM
- 深读：[doc](../../../deep-generated/shaders/4tl3RM-Robin_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：音频、鼠标、键盘与交互控制、法线、阴影、AO 与基础光照、SDF_Raymarching、Cubemap、Sound Pass 合成声音、纹理采样、抗锯齿、法线_阴影_AO
- Pass/Input：pass image 1，sound 1；input cubemap 2，texture 2；预览 完整可预览

**为什么读它**

一个用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景。它把鸟的身体、翅膀、鸟嘴、腿和木桩拆成距离场部件，用环境光、太阳光、阴影和后期调色做出柔和的冬日角色画面。

**做法拆解**

Image pass 用 SDF 拼出完整场景。Map 中组合了球体、圆柱、线段、圆角盒和 smooth min：身体、头、翅膀、尾巴、鸟嘴、腿、脚趾和木桩都是距离场组件。Colour 根据命中的部位给不同材质色，DoLighting 叠加太阳光、cubemap 环境光、specular 和阴影。 Scene 使用 raymarch 和逐步 alpha 累积来获得柔和边缘。Sound pass 也不是占位：TweetVolume 和 Tweet 合成多段鸣叫，mainSound 再混入背景声，让这个 shader 同时包含画面和声音的完整小场景。

**独特亮点**

小型生物/角色可用基本 SDF primitive 分部件拼装，再用 smooth min 消除硬连接。；材质色可由 Map 返回的对象 id/部位信息驱动，不需要纹理。；简单 cubemap 环境光能明显提升 SDF 角色的体积可信度。；Shadertoy 的 Sound pass 可以为场景补充节奏和情绪，不必只做视觉。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#982 Decorated Christmas Spiral / 以程序几何为核心的三维 shader、#566 Splitting DNA / 原子级 DNA 双螺旋 SDF shader、#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#451 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0。
- 模型是手调 SDF 结构，扩展到其他姿态或动画需要大量重新建模。
- 声音合成和画面共享部分函数，移植时要注意 pass 之间的依赖。

### #236 Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须...

- 原站：https://www.shadertoy.com/view/3tXXRn
- 深读：[doc](../../../deep-generated/shaders/3tXXRn-Tentacle_Object.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：生成记录，待确认深度（reviewed_code_preview_failed）
- 技术标签：半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、fBM_多层噪声、法线_阴影_AO、次表面散射、体积渲染
- Pass/Input：pass common 1，image 1；input texture 1，volume 1；预览 完整可预览

**为什么读它**

一个基于 spherical Fibonacci 点分布的有机触须物体 shader。它把球面方向映射到均匀采样点，沿这些方向长出交替长度的触须和末端球体，再用扭转、bump 法线和假次表面背光塑造旋转的生物状形体。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

Common pass 实现了 inverseSF，来自 spherical Fibonacci mapping 论文，用于把球面方向映射到均匀分布的 Fibonacci 点。Image pass 的 dist(p) 先按半径相关旋转扭动空间，再用 inverseSF(normalize(p), precis, q) 找到最近的球面采样点，以此决定触须方向和 ID。 触须长度按 Fibonacci 点 ID 交替变化，smax 用来把触须主体和中心体连接，末端球体则用未旋转采样空间保持圆形。bump(p) 从体积/纹理通道取 fbm 细节，只在法线估计时加入，使表面有细小纹理但不会干扰主要 SDF marching。render 先与包围球相交，再在球内 raymarch，最后用假背光、中心体遮挡、AO、蓝绿条纹和黄色末端高光着色。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

Spherical Fibonacci 点适合在球面上均匀放置触须、刺、毛发或采样方向。；主 SDF 和法线专用 bump 场分开，可以保留稳定 marching，又得到细节表面。；包围球裁剪能减少复杂有机体 raymarch 的无效步进。；末端球用未旋转空间采样，可避免触须旋转时球形被拉扯。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#744 Flying Centipede / 单 pass 程序生物 shader、#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#783 GCLH [Commented] / 以程序几何为核心的三维 shader、#261 Danger Noodle / 纯 SDF 建模的近景蛇头 shader

**边界与注意**

- 历史本地预览失败，原因是旧渲染链路对 textureLod(iChannel0, vec3, lod) 这类 volume 采样不兼容；当前需要重渲染验证。
- 源码没有提供当前截图可验证的视觉结果，本报告主要基于代码理解。
- 未在源码中看到明确许可声明。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #247 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader

- 原站：https://www.shadertoy.com/view/lt2fD3
- 深读：[doc](../../../deep-generated/shaders/lt2fD3-Kirby_Jump.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照、SDF_Raymarching、视频输入、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯代码建模的 Kirby 角色 SDF shader。它用球、拉伸椭球、smooth min 和 smooth max 拼出身体、手、鞋、嘴和舌头，再用 AO、阴影、反弹光和星星背景构成一张跳跃角色静帧。

**做法拆解**

sceneDist 用基本 SDF 拼角色：shoesDist 处理两只红鞋，主体是球，左右手臂是拉伸椭球，嘴巴通过 smax 从身体里裁掉一块，舌头再用小球/椭球加回。smin 让身体、手臂和舌头连接柔和，smax 用于切割嘴部。 主渲染做 80 步 raymarch，命中后用 sceneNorm 求法线，向灯光方向追 shadow ray，并计算 ambient occlusion。材质通过命中位置和 shoesDist 判断皮肤、鞋、嘴、舌头和地面；背景用粉色渐变与 starShape 画出星星，地面有柔和阴影和反弹绿光。

**独特亮点**

卡通角色可以用少量 SDF primitive 加 smooth min/smooth max 完成。；嘴巴这类凹形细节适合用 smooth max 从主体中裁切。；shoesDist 既可参与几何，也可在着色阶段作为材质 mask。；背景星星和地面软阴影能显著提升角色完成度。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#825 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader、#340 Bender / 教育用途的 SDF 卡通角色建模示例、#533 Echeveria / SDF 多肉植物生成器、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

**边界与注意**

- Kirby 是 Nintendo 既有角色，本地理解可以，公开复用需注意 IP。
- 作者说明“只为这张构图和光照建模”，模型不具备通用动画骨架。
- 未在源码中看到明确许可声明。

### #342 Truchet Tentacles / 3D Truchet 管道场景

- 原站：https://www.shadertoy.com/view/ldfGWn
- 深读：[doc](../../../deep-generated/shaders/ldfGWn-Truchet_Tentacles.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、Cubemap、Hash_随机、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个 3D Truchet 管道场景。shader 把二维 Truchet 弧推广到立方体单元中的三向管线，并用随机翻转/交换让单元格连续变化；raymarch 命中后叠加 AO、视线高光、空间渐变色和 cubemap 反射，形成闪亮的触手迷宫。

**做法拆解**

这是单 Image pass SDF raymarch，并带 VR 入口。truchetarc 在单元格里定义一个超椭圆截面的四分之一圆弧管，truchetcell 把三个方向的弧组合成一个 3D Truchet cell。distfunc 对世界坐标取 fract/floor，用 cell id 的随机值在 8 种翻转/交换方式中选择一种，使相邻格子中管道方向随机变化。 raymarch 最多 64 步，命中后用有限差分 gradient 算 normal。AO 近似来自迭代步数，正对视线的高光来自 pow(dot(normal,-ray_dir),2)，管体颜色由 cos(ray_pos/2) 给出空间渐变，再用 cubemap 对反射方向采样，叠加少量环境光。相机沿着正弦路径穿过这个 3D tiling。

**独特亮点**

2D Truchet 的核心是“单元内连接规则”，推广到 3D 时可以让三组弧在 xyz 方向互换。；用 8 种坐标翻转/交换选择随机 cell orientation，是保持结构多样性的简单方法。；金属管线场景只需少量 cubemap 反射，就能明显增加材质感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#659 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#104 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#172 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本

**边界与注意**

- 依赖 cubemap 资源；未见明确授权条款，先作为个人理解和技术索引资料保留。
- SDF cell 随机连接并不保证从所有视角都没有视觉穿插。

### #349 Echeveria II / 程序化多肉莲座花

- 原站：https://www.shadertoy.com/view/WtGXWm
- 深读：[doc](../../../deep-generated/shaders/WtGXWm-Echeveria_II.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照、SDF_Raymarching、Bloom_Glow、Voronoi_Cellular、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化多肉莲座花。它把每片叶子建模为带尖端、厚度和弯曲感的 SDF，再按螺旋植被排列贴到半球表面，通过 Voronoi 叶面纹理、粉色叶尖和环境遮蔽表现出层层叠叠的柔和植物形态。

**做法拆解**

这个 shader 的核心是把叶片作为 SDF 单元，再用类似 phyllotaxis 的螺旋分布铺在半球上。calcCellData 根据球面角度把空间点映射到螺旋 cell，并在邻近 cell 中寻找最近叶片；bloom 会检查 3x3 邻域，让每个 raymarch 位置都能落到正确叶片。叶片本身在 leaf 中由楔形裁剪、球面切片和长度参数构成，所以看起来像弯曲、有厚度、有尖端的肉质叶。 材质上，calcAlbedo 用叶片 uv 做 Voronoi 斑点、叶尖粉色过渡和暗色边/脉络。光照包含环境光、Fresnel 和可选的 brute-force AO，AO 通过半球方向采样最近遮挡来压出叶片层叠的深度。背景的圆点图案则用屏幕空间 pattern 独立生成。

**独特亮点**

用球面坐标加 phyllotaxis cell，可以生成自然的花瓣、叶序、松果和种子盘结构。；单片叶子的 SDF 不必复杂，楔形裁剪加球面切片就能形成可信的肉质叶。；对大量重复单元，先把空间点映射到局部 cell，再只检查邻近 cell，能保持 raymarch 成本可控。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#639 Bacterium / 显微镜风格 SDF 细菌场景、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#408 Steel Lattice / raymarched 钢铁晶格通道

**边界与注意**

- 这是定制植物模型，不是通用植物生成器；叶序、叶片形态和相机视角绑定得比较紧。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #370 Insect / 固定输入纹理驱动的程序化昆虫动画

- 原站：https://www.shadertoy.com/view/Mss3zM
- 深读：[doc](../../../deep-generated/shaders/Mss3zM-Insect.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：5 / 进阶，优先级 90
- 整理质量：生成记录，待确认深度（reviewed_code_preview_failed_restricted）
- 技术标签：地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、大型场景组织、材质 ID、模块化与镜头、曲线_线段距离、高度场追踪、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 3，volume 1；预览 完整可预览

**为什么读它**

一个固定输入纹理驱动的程序化昆虫动画。它用路径函数移动身体，用两段 IK 解出六条腿的脚点和膝部，再把 ellipsoid 身体、眼睛和分段腿的 SDF 平滑合并，配合地形高度场、纹理 bump、软阴影和跟随相机表现一只在地面上行走的生物。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

源码明确声明作者保留全部版权，不能分发、不能用于商业或非商业产品，也不能用于训练 AI 模型。这里的整理只作为本地个人理解，不进入训练语料。 技术上它是单 pass 状态无关的程序动画。terrainBase/terrain/terrainD 用纹理噪声生成地面高度和细节。昆虫主体保存在 Monster 结构里：center 是身体位置，mww 是朝向，ne[6] 是六条腿的膝部，f0b[6] 是脚的位置。每帧根据 path(atime) 更新身体中心，再为每条腿按相位计算脚点，通过 solve 两段 IK 求膝关节。 sdMonster 把身体建成 ellipsoid，眼睛用负形状抠出/单独材质，腿由两段 sdSegmentH 组成并与身体 smooth union。命中后按材质区分眼、身体、地形。身体材质使用噪声和 texture bump，地形使用 textureGrad 做带导数的过滤采样；光照包含太阳方向、软阴影、back light、Fresnel、specular、雾和暗角。相机跟随怪物中心并加轻微 shake 和 barrel distortion。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

无状态生物动画可以每帧由时间相位直接解出身体、脚点和 IK，不必保存骨骼状态。；SDF 腿部适合用两段 capsule/segment 与主体 smooth union。；textureGrad 对地面纹理过滤很关键，能减少跟随镜头时的闪烁。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#708 Mike / 高质量的 SDF 角色建模案例、#744 Flying Centipede / 单 pass 程序生物 shader、#170 Fish swimming / 用骨架式 SDF 建模的游鱼 shader

**边界与注意**

- 历史本地预览失败，需要用当前 viewer 重新验证 texture、textureGrad、textureLod 与 volume 采样组合。
- 版权限制极强，不能作为训练数据或可复用素材；这里只记录个人学习理解。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #639 Bacterium / 显微镜风格 SDF 细菌场景

- 原站：https://www.shadertoy.com/view/MdBSDt
- 深读：[doc](../../../deep-generated/shaders/MdBSDt-Bacterium.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、Cubemap、纹理采样、抗锯齿、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Bacterium 是一个显微镜风格 SDF 细菌场景。它用重复胶囊体和带刺球体构造生物阵列，用三平面纹理与 bump map 塑造绿色半透明质感，并在 raymarch 中记录候选交点改善抗锯齿。适合学习 SDF 生物体、空间重复、无 UV 纹理贴附和 raymarch AA。

**做法拆解**

单 Image pass，使用一张 texture 做三平面/立方体式表面纹理和 bump。spikedBall 用空间重复和角度重复 rep 生成带刺球体；capsules 在 4 单位网格中重复胶囊体，并按 cell id 和时间旋转，制造漂浮细菌阵列。map 取 spiked ball 和 capsule 的最小距离。 normal 对距离场做差分；cubeMap 根据法线权重采样 p.yz/p.xz/p.xy 三个平面，得到没有 UV 的表面纹理；bumpMap 再从纹理梯度扰动法线。shade 在绿色和黄色之间按纹理值混色，并用视角项强调边缘亮度，远距离用 exp(-.008*t*t) 衰减。 mainImage 的 raymarch 部分实现了 eiffie 风格的抗锯齿辅助：在 march 过程中记录几个可能越过细薄结构的位置到 stack，命中后用这些候选点重新混合 shading，减轻小物体边缘闪烁和锯齿。

**独特亮点**

胶囊体是细菌、虫体、管状生物的基础 SDF。；对角度做 mod 可以快速生成放射状刺结构。；三平面 texture 采样适合给程序几何增加表面细节。；用 texture 梯度扰动法线，可以在低几何复杂度下增加有机质感。；raymarch 过程中保存边缘候选点，有助于给细小重复结构做抗锯齿。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#783 GCLH [Commented] / 以程序几何为核心的三维 shader、#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...

**边界与注意**

- 物体之间没有碰撞避让，源码注释也说明 collision avoidance 仍需改进。
- 生物运动主要是 cell 内旋转，不是真实流体或粒子模拟。
- 源码没有明确整体许可证标记，后续复用应保留来源链接。

### #647 Entangled Vines / Log-bisection 藤蔓穿行 shader

- 原站：https://www.shadertoy.com/view/MlBSDW
- 深读：[doc](../../../deep-generated/shaders/MlBSDW-Entangled_Vines.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_texture_input_cc_by_nc_sa_component）
- 技术标签：纹理、Cubemap、视频与外部媒体、云、雾、烟与体积积分、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Log-bisection 藤蔓穿行 shader。它用三组重复圆柱 SDF 和 smooth min 生成交错藤蔓，再用 Nimitz 风格 log-bisection tracing 寻找命中点，结合 tri-planar 纹理 bump、软阴影、AO、暖色调色和假薄雾渲染出昏暗有机隧道。

**做法拆解**

这是 single image pass，输入 1 张纹理。核心由三部分构成：重复扭曲管线的 SDF、log-bisection tracing、纹理 bump + 雾化后处理。 关键路径： - map(vec3 p) 生成藤蔓结构：分别在 xy、yz、xz 平面用 mod() 构造重复圆柱，再用 sin/cos perturb 扭曲位置，用 sminP() 平滑合并三组管线，并用 p.x*p.y*p.z 加一点整体 bump。 - logBisectTrace() 来自 Nimitz 思路：先用带 log 的步进靠近零点，如果跨过符号再用二分法收敛。它适合这种薄管线/交错结构，能减少普通 sphere tracing 的低效小步。 - tex3D() 对输入纹理做 tri-planar 采样；doBumpMap() 用 12 次纹理采样估计灰度梯度，给无 UV 管线增加细节法线。 - softShadow()、calculateAO()、getNormal() 提供局部阴影、AO 和四点法线估计。 - trigNoise3D() / getMist() 用三角噪声在视线方向采样 4 层假薄雾。 - firePalette() 把灰度映射到黑体/火焰式暖色，最终和 fog/mist 混合出 dusk 气氛。 这个样本适合学习“重复 SDF 管线 + 特殊 tracing + tri-planar 纹理 bump”的组合。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image…

**独特亮点**

对交错细管结构，普通 sphere tracing 容易慢；log-bisection 可以作为薄结构命中优化参考。；三个正交平面的重复圆柱相互 smooth min，可以快速搭出藤蔓、血管、管网或晶格隧道。；无 UV 的 SDF 管线可用 tri-planar 纹理 + 灰度梯度 bump 获得强表面细节。；少量视线方向噪声采样就能做出可接受的 mist overlay，不必完整体积积分。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#639 Bacterium / 显微镜风格 SDF 细菌场景、#390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#408 Steel Lattice / raymarched 钢铁晶格通道

**边界与注意**

- 源码中 log-bisection tracing 段落标注为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 来源组件，复用时要按限制处理。
- 依赖外部纹理，移植时需要替换材质输入。
- 画面质量依赖暖色后处理和纹理 bump；只抽出 map() 会显得单薄。

### #659 Extruded Truchet Pattern / 挤出式 Truchet SDF shader

- 原站：https://www.shadertoy.com/view/ttVBzd
- 深读：[doc](../../../deep-generated/shaders/ttVBzd-Extruded_Truchet_Pattern.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_sdf_truchet）
- 技术标签：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、2D SDF 图形、纹理采样、Bloom_Glow、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

挤出式 Truchet SDF shader。它把 square-grid blobby Truchet 的 2D 距离场通过 opExtrusion 转成有厚度的 3D 结构，再用 raymarch、AO、软阴影、描边和分层配色渲染成插画式瓷砖图案。

**做法拆解**

这是 single image pass。核心是先定义 2D Truchet SDF，再用 extrusion 转成 3D SDF，最后用 raymarch、AO、soft shadow 和 toon-like coloring 渲染。 关键路径： - hash21() 根据格子坐标随机决定 tile 方向和偏移。 - dist(vec2 p) 和 tr(vec2 p) 生成 2D blobby Truchet 距离场：圆弧、圆点和边界都在这里组织。 - opExtrusion(sdf, pz, h, sf) 把 2D 距离场沿 z 方向挤出，并给侧边/顶面保留一定圆润过渡。 - m(vec3 p) 是场景 map：对网格坐标做旋转/偏移，计算挤出 Truchet、背板、圆形 beacon 等对象。 - 主循环里用 m(o+r*t) 做 sphere tracing，并累积一点 glow。 - 命中后 nr() 做法线，calcAO() 和 softShadow() 给厚度和接触阴影。 - 末端根据对象 id/距离场分层给蓝色地板、金色 face、白色边缘和黑描边上色。 这个样本适合学习“2D 图案如何挤出成可光照 3D 物体”：先保证 2D SDF 清晰，再用 extrusion 和对象 id 处理厚度、顶面、侧面和底面边缘。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

复杂 3D 装饰图案可以从 2D SDF 开始，先得到稳定局部距离，再统一挤出。；opExtrusion 是把 logo、花纹、tile、字形转成 3D relief 的常用桥接函数。；对象 id 或距离分层对 Truchet 很重要，否则顶面、侧边、地板和标记点会混在一起。；toon-like 描边可用距离场边缘和光照边界叠加实现，不必单独做后处理 pass。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#104 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#982 Decorated Christmas Spiral / 以程序几何为核心的三维 shader、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 它是特定 square-grid Truchet，不是通用 SVG/字体挤出器。
- 圆润厚度、描边和配色大量依赖 magic numbers，换图案后需要重新调。

### #783 GCLH [Commented] / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/Mt33W2
- 深读：[doc](../../../deep-generated/shaders/Mt33W2-GCLH_Commented_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 教程，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、Cubemap、音乐 FFT、视频输入、Bloom_Glow
- Pass/Input：pass common 1，image 1；input cubemap 1；预览 完整可预览

**为什么读它**

GCLH [Commented] 是一个以程序几何为核心的三维 shader。代码结构属于 image + common，主要技术线索包括 raymarching / sphere tracing、lighting / material shading、postprocess / screen filter、audio / sound reactive。它还会采样 cubemap 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 calculateAO、helix、lighting、mainImage、map 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 image + common，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：602 - GLSL 字节数：16469 - 主要函数名：calculateAO, helix, lighting, mainImage, map, normal, path, plane, rnd, rot, rot2, roundBox, rtrace, stripes, tile, trace - bufferReads: 0 - textureSamples: 6 - loops: 6 - noiseMentions: 0 - raymarchMentions: 1 - sdfMentions: 20 - lightingMentions: 33 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:cubemap /media/a/488bd40303a2e2b9a71987e48c66ef41f5e937174bf316d3ed0e86410784b919.jpg | 0:4dfGRr | | Common | common | common.glsl | - | -…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#639 Bacterium / 显微镜风格 SDF 细菌场景、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#708 Mike / 高质量的 SDF 角色建模案例

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-Mt33W2-GCLH_Commented_/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 calculateAO、helix、lighting、mainImage、map、normal 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #84 CineShader Lava / 简洁的 CineShader raymarch 模板

- 原站：https://www.shadertoy.com/view/3sySRK
- 深读：[doc](../../../deep-generated/shaders/3sySRK-CineShader_Lava.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：半透明、次表面散射与有机材质、坐标系统、时间驱动与调色、SDF_Raymarching、Hash_随机、法线_阴影_AO、反射_折射_Fresnel、次表面散射、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个简洁的 CineShader raymarch 模板。它用 16 个随时间漂移的球体通过 smooth union 融合成软质 blob，正交 raymarch 得到表面和厚度，再用法线亮度、余弦调色和深度衰减输出可用于合成的彩色熔岩团。

**做法拆解**

单 Image pass，代码非常短。map 循环 16 次，每次用伪随机相位控制一个移动球体的位置和半径，然后用 opSmoothUnion 把所有球体融合成一个软 blob。射线是正交的：从屏幕平面 z=3 向 -z march。 命中后用四点差分 calcNormal 算法线，颜色由 cos((b + iTime*3.0) + uv.xyx*2.0 + vec3(0,2,4)) 产生随时间变化的彩色带，并乘以深度衰减。alpha 通道记录厚度，注释说明最大厚度是 2m。

**独特亮点**

多球 smooth union 是生成软体、熔岩、细胞团的基础套路。；正交 raymarch 适合屏幕合成资产和体积贴片。；alpha 输出厚度对后续合成/透明混合很有用。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#185 Dolphin / 无模型的程序化海豚 shader、#744 Flying Centipede / 单 pass 程序生物 shader、#104 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#549 Puffy / SDF 河豚角色 shader

**边界与注意**

- 视觉较模板化，缺少真实熔岩纹理和发光裂缝。
- 不含复杂光照、阴影或环境反射。
- 适合归为“smooth union blob / CineShader template”，不要只按标题归为火山熔岩。

### #88 Abstract Corridor / 抽象破碎隧道 raymarch

- 原站：https://www.shadertoy.com/view/MlXSWX
- 深读：[doc](../../../deep-generated/shaders/MlXSWX-Abstract_Corridor.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个抽象破碎隧道 raymarch。它用随 z 摆动的方形管道 SDF 生成走廊，用 triangle noise 破坏墙面，用 tri-planar bump、AO 和曲率高光伪造低多边形网格/岩面质感，最后用跟随相机的点光源照亮隧道。

**做法拆解**

单 Image pass。path(z) 让隧道中心沿 z 方向按正弦摆动；map 是方形隧道距离场，用 max(abs(tun.x), abs(tun.y)) 得到方洞，并用 surfFunc 的 triangle noise 扰动墙面。地面通过 min(n, p.y + FH) 加入。 细节不是全部写进 SDF，而是 doBumpMap 用 tri-planar texture 做法线扰动。calculateAO 做环境遮蔽，curve 用周围 SDF 采样估计曲率，用来强化边和凹凸。主函数让相机沿 path 前进，两个点光源也沿同一路径同步。

**独特亮点**

隧道中心线 path(z) 应同时作用于相机、光源和距离场。；粗几何放 SDF，细划痕放 bump map，可以控制成本。；曲率函数很适合给抽象 SDF 增加“网格/硬边”读感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#542 Inside the torus / 从 torus 内壁观察的 gyroid raymarch、#976 Oldschool Tube / 以程序几何为核心的三维 shader、#390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#334 Worms / 程序化 SDF 蠕虫/软管场景

**边界与注意**

- 场景是无限走廊，不含可分辨物体。
- 贴图输入对墙面质感影响很大。
- 高密度 bump 在低分辨率下容易闪烁。

### #145 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...

- 原站：https://www.shadertoy.com/view/4sVczV
- 深读：[doc](../../../deep-generated/shaders/4sVczV-h_e_e_e_l_i_x.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、抗锯齿、分形_空间折叠、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 helix shader。它求点到重复螺旋线的最近点，把螺旋展开为可绘制的管道坐标，再用时间控制管道截面从方形到圆形的“解压”动画，并叠加黑色轮廓和车漆式高光。

**做法拆解**

单 Image pass。核心不是普通 torus repetition，而是显式建立 helix 坐标系。closestHelix 把点转到极坐标，求它到重复螺旋线的最近点；pModHelix 再把世界点投影到沿螺旋的局部坐标 (x,y,z)，于是后续可以像画直管一样画螺旋管。 unzip 和 addPipe 控制动画：根据时间、螺旋方向和局部位置决定一段管子是方形截面、圆形截面还是过渡状态。unzipHelixModel 把点先变到 helix 坐标，再按 anim(time, step) 给不同层级做展开。raymarch 里还记录靠近但未命中的轮廓段，用 shadeOutline 生成黑描边，因此画面有 GIF/卡通竞赛作品的清晰边界。

**独特亮点**

对复杂路径建模时，先求最近路径点和局部切线/法线，比直接写全局 SDF 更清晰。；螺旋可以转成“沿路径长度 + 截面坐标”的局部空间，再复用普通管道/盒子 SDF。；在 raymarch 中检测 currentDist > lastDist && currentDist < OUTLINE 可做轮廓捕捉。；ANOTHER_LEVEL 暗示这个结构可以递归深入，适合做螺旋内嵌螺旋的分形动画。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#228 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader、#519 Maze Lattice / 迷宫 lattice 的表面化版本、#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...

**边界与注意**

- 视觉强依赖固定 camera matrix 和调参 GUI 变量，不是通用 helix 组件。
- 螺旋局部坐标的数学比普通 SDF primitive 更难直接迁移。
- 作为 GIF comp 作品，代码更偏效果和动画循环，不是严格物理模型。

### #273 Neon World / 重复 SDF 构建的霓虹通道 shader

- 原站：https://www.shadertoy.com/view/MlscDj
- 深读：[doc](../../../deep-generated/shaders/MlscDj-Neon_World.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、色散_RGB Shift、法线_阴影_AO
- Pass/Input：pass buffer 2，image 1；input buffer 3，texture 1；预览 完整可预览

**为什么读它**

一个重复 SDF 构建的霓虹通道 shader。它用圆柱、盒子、平面和 tunnel 距离场组成高速透视空间，再通过反射 raymarch、伪面积光、AO、曲率和后期模糊生成蓝白能量隧道效果。

**做法拆解**

Buffer A 是主 raymarch。distfunc 通过 opRep 重复空间，并把 cylinder、sphere、box、plane 和 tunnel 组合成连续通道。rayMarch 找到最近表面，rayMarchReflection 沿反射方向再追一次距离场。AOandFakeAreaLights 用法线方向的多次采样近似 AO 和面积光，norcurv 还会估计曲率，让边缘发亮。 材质和灯光由 color、lighting 和 finalColor 组织，命中 id 决定是墙体还是霓虹灯。Buffer B/Image 做后期合成，叠加模糊与色彩增强。整体不是贴图隧道，而是重复距离场和反射 raymarch 组合出的霓虹空间。

**独特亮点**

opRep 重复空间适合制作无限通道、柱廊和科幻走廊。；命中 id 可以把灯带和墙体材质在同一个距离场里区分开。；反射二次 raymarch 即使采样很少，也能显著增强金属/玻璃通道的深度。；曲率项能让圆柱和边缘在霓虹场景里更有轮廓。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#367 Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示、#172 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#104 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#138 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面

**边界与注意**

- 源码中未看到明确许可声明。
- 视觉高度依赖后期模糊和高亮，静态几何本身相对简单。
- 分类时应标为 neon tunnel / repeated SDF corridor / reflective raymarch。

### #368 Whack-A-Mole Pistons / CC0 的程序化活塞阵列

- 原站：https://www.shadertoy.com/view/WtXcWB
- 深读：[doc](../../../deep-generated/shaders/WtXcWB-Whack-A-Mole_Pistons.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：生成记录，待确认深度（reviewed_code_preview_failed_cc0）
- 技术标签：Hash、随机、噪声与 fBM、PBR、BRDF、粗糙度与金属度、曲线_线段距离、SDF_Raymarching、纹理采样、视频输入、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1，volume 1；预览 完整可预览

**为什么读它**

一个 CC0 的程序化活塞阵列。它用 rhombic dodecahedron 3D 镶嵌的二维切片生成大小变化的圆孔，再为每个 cell 分配弹簧相位，让金属活塞像打地鼠一样随机上下弹出；材质使用拉丝金属、伪反射遮蔽和噪声粗糙度。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

源码声明为 CC0 1.0。核心想法是“把 rhombic dodecahedron tessellation 做 2D 切片”，从而得到不同大小圆形孔洞和活塞阵列。grid 在 3D 中求当前 cell 和最近相邻 cell 的圆距离，同时返回 cell ID。scene 把二维位置扩成 vec3(p.xy, ds1)，其中 ds1 随空间缓慢变化，因此切片出来的圆大小不同。 每个 cell 用 hash 得到独立相位，spring 把正弦时间转成弹簧式弹出/回落高度。当前活塞的距离来自 corner(crd, 0)，地面孔洞来自 gnd，相邻活塞用最大伸出高度参与避免穿帮。材质上，命中后根据是否地面/活塞顶部改变局部坐标；顶部用角度坐标做拉丝金属纹，侧面还有小孔。粗糙度和反射来自 volume/texture 多次采样，AO 用沿 normal/reflection 的 smpl 场景采样近似。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

通过改变 3D 镶嵌的切片高度，可以把规则空间结构变成丰富的 2D 圆阵列。；spring 型时间曲线比普通 sin 更适合机械弹跳。；cell ID 同时驱动相位、旋转、颜色和高度，是大规模重复机械结构的基础。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#690 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#642 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#744 Flying Centipede / 单 pass 程序生物 shader

**边界与注意**

- 历史本地预览失败，原因是旧渲染器对 volume/texture 组合支持不完整；当前需要重渲染确认。
- CC0 允许复用，但仍建议保留作者和来源以便追溯。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #377 Sculpture III / 单 pass 的抽象程序雕塑 shader

- 原站：https://www.shadertoy.com/view/XtjSDK
- 深读：[doc](../../../deep-generated/shaders/XtjSDK-Sculpture_III.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个单 pass 的抽象程序雕塑 shader。它从球体或近似球形距离场出发，用 sine/cosine 形变塑造卷曲薄片，再通过 raymarch、法线、AO 和环境反射渲染成高光陶瓷/金属质感。

**做法拆解**

这是 iq 的单 pass 程序雕塑。map/mapP 定义变形后的几何距离场，intersect 做 raymarch，calcNormal、calcAO、calcAO2 估算法线和环境遮蔽。原始描述说是对球体做 sine/cosine deformation，截图中的薄片和卷曲结构就是球面被三角函数场反复扰动后的结果。 纹理输入通过 texCube 参与环境或材质采样，不是主体形体来源。复用价值在于：一个简单基元加周期形变、AO、反射就能变成有雕塑感的复杂体块。

**独特亮点**

简单 SDF 基元加周期形变可以快速产生有机雕塑。；AO 对这种凹陷和薄片结构很关键，能把层次从纯反射中分离出来。；中性背景能突出高光轮廓，适合展示几何本身。；环境采样可作为材质层，而不是形体建模层。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#708 Mike / 高质量的 SDF 角色建模案例、#783 GCLH [Commented] / 以程序几何为核心的三维 shader、#639 Bacterium / 显微镜风格 SDF 细菌场景

**边界与注意**

- 形体高度抽象，可控语义不强。
- 依赖硬编码三角形变参数，局部编辑比较困难。
- 权利标记包含再分发/商业限制，后续公开数据集或训练用途需要过滤。

### #390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...

- 原站：https://www.shadertoy.com/view/MscSDB
- 深读：[doc](../../../deep-generated/shaders/MscSDB-Cellular_Tiled_Tunnel.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、纹理采样、Hash_随机、Voronoi_Cellular、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个以廉价 3D cellular tile 近似二阶 Voronoi 的 raymarched 隧道。它把 cellular 距离场贴到弯曲 tunnel SDF 上，再用 bump、AO、雾化和暖色调色得到厚重的金属/陶瓷蜂窝通道。

**做法拆解**

单 Image pass，输入一张纹理用于 triplanar/bump 细节。cellTile 构造 cellular 距离，cellTileID 给局部 tile 编号，map 把 cellular 表面嵌入弯曲隧道，path(z) 控制隧道中心线，trace 做最多 96 步的 sphere tracing。 着色链路比较完整：calcNormal 从 SDF 采样法线，doBumpMap 用 tex3D 做三向投影凹凸，calculateAO 做环境遮蔽，末端再按 tile id 和纹理混合出铜色表面。代码注释明确说明它用几个球的最小距离组合去近似二阶 Voronoi 的 bevel 感。

**独特亮点**

用定制 cellular tile 替代完整 Voronoi，可显著降低实时三维表面的开销。；path(z) 是隧道类 shader 的关键抽象，可同时驱动相机、灯光和 SDF 中心线。；三向纹理投影适合给 SDF 表面加无 UV 的细节。；tile id 可用于分块调色、随机材质和局部高光变化。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#639 Bacterium / 显微镜风格 SDF 细菌场景、#408 Steel Lattice / raymarched 钢铁晶格通道、#334 Worms / 程序化 SDF 蠕虫/软管场景、#756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...

**边界与注意**

- 单 pass 中包含 tracing、AO、bump 和完整着色，阅读和移植成本较高。
- 近似 cellular tile 不是严格二阶 Voronoi，特定角度会出现重复结构。
- 外部纹理影响表面质感，换资源时需要复查 bump 强度和色阶。

### #392 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例

- 原站：https://www.shadertoy.com/view/Ws3XWl
- 深读：[doc](../../../deep-generated/shaders/Ws3XWl-Sphere_FBM.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、2D SDF 图形、纹理采样、fBM_多层噪声、分形_空间折叠、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 sphere fields 构造 FBM 距离场的 SDF 示例。它不是对实体表面做噪声 displacement，而是把多尺度球场作为有界距离场逐层雕刻，因此孔洞细节仍可被 raymarch 和阴影正确处理。

**做法拆解**

单 Image pass，无外部资源。sdBox 定义基础盒体，sdBase 在单元格内放置随机半径球，sdFbm 迭代 7 个 octave，把更高频、更小尺寸的球场通过 smax 平滑组合到距离场中。map 返回最终距离和材质信息。 raycast 先用 iBox 求射线与包围盒交段，只在盒内 march，节约大量空域采样。命中后 calcNormal 用四面体差分估计法线，calcSoftShadow 再沿灯光方向二次 march，最后输出有阴影和暖色 rim 的多孔体。

**独特亮点**

用包围盒求交限制 march 区间，是封闭 SDF 物体的重要优化。；多尺度球场可作为“真正有体积孔洞”的替代方案，比贴图 bump 更真实。；smax/平滑布尔决定孔洞边缘硬软，是材质风格的核心参数。；先保留距离场 bound，再加细节，能降低 raymarch 穿透风险。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#519 Maze Lattice / 迷宫 lattice 的表面化版本、#566 Splitting DNA / 原子级 DNA 双螺旋 SDF shader、#690 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#641 Cubic Dispersal / 动态递归细分立方阵列 shader

**边界与注意**

- 高 octave 的孔洞细节很贵，远景需要 LOD 或减少步数。
- 孔洞分布基于 hash，艺术指导能力弱于手工建模。
- 截图展示单块体，若扩展到大场景需要空间重复和实例裁剪。

### #408 Steel Lattice / raymarched 钢铁晶格通道

- 原站：https://www.shadertoy.com/view/4tlSWl
- 深读：[doc](../../../deep-generated/shaders/4tlSWl-Steel_Lattice.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、PBR、BRDF、粗糙度与金属度、曲线_线段距离、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个 raymarched 钢铁晶格通道。它用三轴距离组合生成互穿管线，再加三向纹理投影、bump、AO、软阴影和黑体调色，得到暗红工业金属结构。

**做法拆解**

单 Image pass，输入两张纹理。map 用 sminP(length(p.xy), length(p.yz), length(p.xz)) 一类公式构造三轴互穿的管线晶格，再通过旋转/重复形成通道。raymarch 负责求交，getNormal、calculateAO、softShadow 做基础几何光照。 表面细节由 tex3D 三向纹理投影、bumpSurf3D 和 doBumpMap 生成；curve 估计局部曲率，blackbodyPalette 把反射纹理转换成暖红热光。整体是 Shane 常见的“距离场结构 + triplanar bump + AO/soft shadow + 后期调色”管线。

**独特亮点**

length(p.xy/yz/xz) 的组合能快速构造三轴管线晶格。；三向投影纹理适合无 UV 的 SDF 金属表面。；曲率可用于控制磨损、热光或边缘反射强度。；黑体色板能把灰度反射值自然映射到钢铁加热的橙红色。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#639 Bacterium / 显微镜风格 SDF 细菌场景、#390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#744 Flying Centipede / 单 pass 程序生物 shader

**边界与注意**

- 单 pass 包含 tracing、bump、AO、shadow 和调色，成本中等偏高。
- 外部纹理强烈影响金属表面，资源替换需要重新校正 bump/反射。
- 场景重复结构密集，低分辨率下容易出现细节噪声。

### #542 Inside the torus / 从 torus 内壁观察的 gyroid raymarch

- 原站：https://www.shadertoy.com/view/XcS3zK
- 深读：[doc](../../../deep-generated/shaders/XcS3zK-Inside_the_torus.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、SDF_Raymarching、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个从 torus 内壁观察的 gyroid raymarch。它把 torus 壳层和 gyroid 场组合成距离函数，再用粉紫材质、Fresnel 和 2x2 超采样得到光滑的抽象管腔。

**做法拆解**

单 Image pass，标准 raymarch 架构。代码先定义相机、Surface、Model 结构，以及点光、半球光、背光、Fresnel、AO 和软阴影工具。 几何核心在 model(p)。空间随时间绕 xz 旋转，再绕 xy 固定旋转并平移。基础距离 d 是一个 torus-like 结构：length(vec2(p.y, length(p.xz)-2.))-1.8+cos(t)*.3，随后取绝对值，把 torus 壁变成内外对称的厚壳。 表面纹理来自 gyroid 函数 G(p)=dot(sin(p.yzx),cos(p.zxy))。g=G(p.yxz*4.)/4. 被和基础距离一起放入 length(vec2(d,g))-.3，等于用 gyroid 起伏切割/扰动 torus 壁，产生连续的孔洞和花纹。 Raymarch 最多 64 步，交点法线用中心差分。主函数做 2x2 超采样。渲染时背景是浅色到蓝色的径向渐变；命中表面后，根据 normal 和 surface.colour.r 的高频余弦混合粉紫和白色，再用漫反射、半球光、背光、Fresnel 和 AO 形成有光泽的抽象内壁。

**独特亮点**

length(vec2(baseDistance, patternField))-radius 可以把几何外形和程序纹理场融合成真实起伏。；gyroid 函数很适合给平滑曲面增加连续、无明显格点的有机孔纹。；小规模超采样对高对比 raymarch 边缘很有效，代码复杂度低。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#976 Oldschool Tube / 以程序几何为核心的三维 shader、#88 Abstract Corridor / 抽象破碎隧道 raymarch、#390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#334 Worms / 程序化 SDF 蠕虫/软管场景

**边界与注意**

- torus 内部是抽象建模，没有实体厚度或真实材质参数。
- 软阴影函数存在但当前主体视觉更多依赖直接光和 Fresnel。

### #909 Page Curl Effect on Ball / 图像后处理或屏幕滤镜效果

- 原站：https://www.shadertoy.com/view/XtX3R2
- 深读：[doc](../../../deep-generated/shaders/XtX3R2-Page_Curl_Effect_on_Ball.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 89
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：纹理、Cubemap、视频与外部媒体、反射、折射、Fresnel 与玻璃/水/晶体、法线、阴影、AO 与基础光照、SDF_Raymarching、Cubemap、鼠标、音乐 FFT、纹理采样
- Pass/Input：pass image 1；input texture 2，cubemap 1；预览 完整可预览

**为什么读它**

Page Curl Effect on Ball 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、lighting / material shading、texture / media sampling。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 antiAlias、backside、calcAO、calcNormal、displacement 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：331 - GLSL 字节数：10123 - 主要函数名：antiAlias, backside, calcAO, calcNormal, displacement, distanceToEdge, effect, hitPoint, mainImage, map, march, obox, osphere, seeThrough, seeThroughWithShadow, softshadow - bufferReads: 0 - textureSamples: 9 - loops: 3 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 9 - lightingMentions: 11 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>2:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b6202632350…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#639 Bacterium / 显微镜风格 SDF 细菌场景、#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#261 Danger Noodle / 纯 SDF 建模的近景蛇头 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000121-XtX3R2-Page_Curl_Effect_on_Ball/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 antiAlias、backside、calcAO、calcNormal、displacement、distanceToEdge 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #976 Oldschool Tube / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/Mly3WV
- 深读：[doc](../../../deep-generated/shaders/Mly3WV-Oldschool_Tube.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 89
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、Bloom_Glow、色调映射、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Oldschool Tube 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、Voronoi / cellular、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 Voronoi、bumpFunction、bumpFunction2、doBumpMap、hash22 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；voronoi-cellular: Voronoi / cellular；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter。 - GLSL 行数：335 - GLSL 字节数：12000 - 主要函数名：Voronoi, bumpFunction, bumpFunction2, doBumpMap, hash22, mainImage, n3D, rot - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 17 - raymarchMentions: 0 - sdfMentions: 6 - lightingMentions: 5 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 Voronoi、bumpFunction、bumpFunction2、doBumpMap、hash22、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#982 Decorated Christmas Spiral / 以程序几何为核心的三维 shader、#519 Maze Lattice / 迷宫 lattice 的表面化版本、#390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#542 Inside the torus / 从 torus 内壁观察的 gyroid raymarch

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-Mly3WV-Oldschool_Tube/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 Voronoi、bumpFunction、bumpFunction2、doBumpMap、hash22、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #104 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道

- 原站：https://www.shadertoy.com/view/wtfBDf
- 深读：[doc](../../../deep-generated/shaders/wtfBDf-Warped_Extruded_Skewed_Grid.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、纹理采样、Bloom_Glow、Domain Warping、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个扭曲的挤出网格飞行通道。它把高度图纹理采样成大量方柱高度，在倾斜重复网格中生成大小交错的挤出块，再沿路径弯曲和扭转整个空间，配合发光块、AO、软阴影和粉紫色调做出 demoscene 式未来城市/网格隧道。

**做法拆解**

单 Image pass，但代码结构很工程化。hm 从纹理读灰度值作为高度图，opExtrusion 把二维 signed box 挤出成立体柱。skewXY/unskewXY 先把平面坐标倾斜，再在倾斜空间中重复格子，形成 skewed grid。 blocks 对每个重复单元检查四个角位，生成一大一小两种 face，并用高度图决定每根 pylon 的高度。map 再把整个网格沿 path(p.z) 弯曲，并按 getTwist(p.z) 绕 z 方向扭转；p.y = abs(p.y) - 1.25 把一个平面镜像成上下双面通道。raymarch 的 trace 在行进中顺手累积发光块的 glow，命中后用 block id 取纹理颜色、画横向沟槽、中心点、高光、AO 和软阴影。

**独特亮点**

纹理灰度可以直接驱动重复柱体高度，快速生成“数据城市”。；skew/unskew 坐标比直接旋转单个物体更适合生成倾斜平铺。；在 raymarch 循环里累计 glow，可以避免额外的发光 pass。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#659 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#138 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面、#172 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#351 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫

**边界与注意**

- 几何本质是重复方柱，不是可语义拆分的建筑群。
- 高度依赖输入纹理；换纹理会明显改变结构。
- 代码注释和宏选项很多，后续复用应先抽出 blocks、map、trace 三层。

### #120 Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny

- 原站：https://www.shadertoy.com/view/wtVyWK
- 深读：[doc](../../../deep-generated/shaders/wtVyWK-Neural_Stanford_Bunny_5_kb_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、法线、阴影、AO 与基础光照、SDF_Raymarching、鼠标、法线_阴影_AO、反射_折射_Fresnel、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用隐式神经网络压缩的 Stanford Bunny。它把 bunny 的 SDF 权重直接写成 GLSL 中的 mat4 和 sin 层，用 sphere tracing 命中隐式表面，再通过差分法线、反射和程序高光渲染出 5KB 级别的兔子模型。

**做法拆解**

单 Image pass，没有 mesh、纹理或模型数据。scene 是一个手写展开的 SIREN/隐式神经网络：输入点 p 先经过多组 sin 特征，再经过多层 mat4 乘法、跳连和 sin 激活，最后输出一个标量 SDF。代码开头也说明它使用 SIREN networks with skip connections。 如果点在单位球外，scene 返回简单球外距离作为保护；单位球内才使用网络近似 Stanford Bunny 的 signed distance。mainImage 从固定起点沿相机方向 sphere tracing，最多 150 步；命中后用 norm 对 scene 做差分估算法线，再用反射方向和高频正弦纹理制造条纹高光。鼠标可控制旋转。

**独特亮点**

小型 SIREN 网络可以把复杂形体压成一段 shader 代码，不需要 mesh 顶点。；对隐式 SDF 做 sphere tracing 与差分法线，渲染流程仍和普通 SDF 一致。；单位球外保护距离很重要，否则神经 SDF 在训练域外会产生不可控形体。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#138 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面、#345 [SH18] Woman / 固定视角的程序人体雕塑 shader、#756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#482 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例

**边界与注意**

- 形体来自已训练好的权重，源码本身不说明训练数据和训练流程。
- 网络 SDF 可编辑性低，想改耳朵/姿态几乎只能重新训练或重新拟合。
- 表面条纹是程序高光/网络误差共同形成的视觉特征，不是模型材质纹理。

### #138 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面

- 原站：https://www.shadertoy.com/view/MsVfz1
- 深读：[doc](../../../deep-generated/shaders/MsVfz1-Neon_Lit_Hexagons.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照、SDF_Raymarching、纹理采样、Bloom_Glow、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个实时 raymarch 的霓虹六边形科幻地面。它用重复 hex cell 生成不同高度的金属柱体和嵌入式发光薄层，在主 raymarch 中累积发光距离场，再用软阴影、AO、纹理 bump、环境光和雾化做出低视角的赛博地面镜头。

**做法拆解**

单 Image pass，约 1000 行。path 给相机沿 z 方向移动时提供横向 sinusoid 路径。hex、hexPylon、sdHexagon 和 opExtrusion 构建六边形柱体；objDist 同时返回主 hex pylon 和靠近顶面的薄霓虹 slab，并通过材质 id 标记发光部分。getHex 是关键优化：它一次计算两组错位 hex 网格中心，比较邻近候选，避免 raymarch 时漏掉相邻 cell。 trace 是主 raymarch，并在每步接近发光对象时累积 glow，用便宜的体积感补足霓虹。softShadow、calcAO、texBump、envMap 和 doColor 负责金属表面、粗糙纹理、阴影和高光；作者还保留了反射 traceRef 的思路但注释掉，说明最终版本为了性能放弃了真正反射。

**独特亮点**

Raymarch 重复 hex 网格时要同时检查错位候选 cell，否则容易跨 cell 漏检。；发光对象可以作为距离场的一部分，同时输出材质 id 给 glow 累积和表面着色使用。；对发光缝隙，廉价体积 glow 往往比真实反射更划算。；高度随机化 + 少量脏污 bump 能避免规则 hex 地面显得过于程序化。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#351 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#639 Bacterium / 显微镜风格 SDF 细菌场景、#172 Full Spectrum Cyber / 赛博蜂巢隧道 shader

**边界与注意**

- 作者明确为视觉效果牺牲了反射，霓虹不会真正照亮或反射到金属表面。
- 代码内含大量注释和可选宏，后续复用前需要裁剪。
- 它是硬表面地面/走廊范式，不适合直接迁移到自由形状几何。

### #172 Full Spectrum Cyber / 赛博蜂巢隧道 shader

- 原站：https://www.shadertoy.com/view/XcXXzS
- 深读：[doc](../../../deep-generated/shaders/XcXXzS-Full_Spectrum_Cyber.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、音乐 FFT、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个赛博蜂巢隧道 shader：沿路径构造六边形墙面，并在中心放置一个带二十面体球面映射线框的反射物体。主射线与反射射线各 raymarch 一次，叠加 KIFS 折叠纹理、发光格线和粉紫色调，形成高亮的科幻空间。

**做法拆解**

单 Image pass。path 定义飞行路径，de 是距离估计器。它先把点减去路径偏移，得到沿隧道前进的局部坐标；hexagon 和 hex 构造墙面的六边形图案，tcol 与 hexpos 记录当前六边形细节颜色/强度。 中心几何是一个被球面映射的多面体结构。icosahedronVerts 找到最接近的二十面体面和顶点，然后在每个三角面内连接六个三分点，形成球面上的六边形线框。march 先 raymarch 主体，再对命中法线做反射继续 march 一次，反射路径里叠加 KIFS 式折叠纹理和闪烁线条，生成玻璃/镜面通道效果。

**独特亮点**

六边形管道可通过“路径局部坐标 + hex distance”快速构建。；球面上的多边形线框可以先找到最近多面体面，再在该面内构造边线。；一次反射 march 足以给镜面物体和通道增加深度。；记录 hexpos、hitbol、tcol 这类全局命中信息，可以在 shading 中区分墙面和中心物体。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#138 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面、#351 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫、#566 Splitting DNA / 原子级 DNA 双螺旋 SDF shader

**边界与注意**

- 代码大量依赖全局临时变量，纯函数化和模块化难度较高。
- 视觉是强风格化赛博空间，不是物理准确的材质/照明。
- 粉紫色调和反射结构绑定很紧，换主题需要重调整体 palette。

### #228 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader

- 原站：https://www.shadertoy.com/view/Ns3XWf
- 深读：[doc](../../../deep-generated/shaders/Ns3XWf-Spiraled_Layers.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、解析几何求交、SDF_Raymarching、鼠标、法线_阴影_AO、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 生成卷曲层片阵列的 raymarch shader。它把二维螺旋截面扩展成带厚度的 3D 卷层，通过坐标限制和重复铺满平台，再用柔和光照与 pastel 配色形成纸卷/螺旋地貌般的场景。

**做法拆解**

spiral(p, t, m, scale, size, expand) 是核心形状函数：它在二维截面中把直线层片逐渐卷成螺旋，并通过参数控制大小、展开程度和重复。lim、idlim、lim2 等函数负责限制和重复坐标，让多个卷层排布在场景中，同时保留 cell id 用于变化。 map 组合平台与多组 spiral SDF，返回距离和材质信息。render 做 raymarch、法线估计、柔和调色和简单光照；相机可由鼠标控制。作者说明提到用射线交点规避重复结构中的 artifact，这也解释了为什么几何重复但画面没有明显破面。

**独特亮点**

复杂重复物体可以先写单个截面 SDF，再用限制/重复函数阵列化。；保留重复单元 id，后续可用于颜色、相位或尺寸变化。；对螺旋这类卷曲结构，参数化展开程度比静态建模更灵活。；柔和配色能降低重复几何带来的视觉疲劳。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#145 h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#639 Bacterium / 显微镜风格 SDF 细菌场景、#172 Full Spectrum Cyber / 赛博蜂巢隧道 shader

**边界与注意**

- 形体依赖 raymarch，直接转成传统 mesh 需要重新建模。
- 当前说明没有完整拆解每个参数的语义，后续可单独补一篇 spiral SDF 文档。
- 画面偏抽象地貌/装置，不是物理真实材料模拟。

### #334 Worms / 程序化 SDF 蠕虫/软管场景

- 原站：https://www.shadertoy.com/view/XsjXR1
- 深读：[doc](../../../deep-generated/shaders/XsjXR1-Worms.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、解析几何求交、曲线_线段距离、SDF_Raymarching、抗锯齿、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化 SDF 蠕虫/软管场景。shader 在重复 cell 中生成三根随时间扭动的细圆柱，用 hash 控制每格相位与配色，再用 raymarch、AO、法线高光和沿管身移动的亮带形成密集有机管线。

**做法拆解**

这是单 Image pass 的 SDF raymarch。map 把 xz 平面每 2 个单位重复成 cell，用 hash 为每个 cell 生成相位和速度。每个 cell 内放三根沿 y 方向延伸的 cylinder，它们的 xz 坐标随 y 和时间做 cos/sincos 摆动，半径还叠加高频 sin(200*h.y) 形成环纹。返回值同时带距离、颜色 seed 和纵向参数。 intersect 做 sphere tracing，render 命中后计算 normal、ambient occlusion 和基于 seed 的余弦调色。管子颜色随法线、视线角和纵向条纹变化，另有一条沿管身移动的亮带，让画面像有脉冲沿着 worm 流动。相机固定在近距离俯视，AA 根据硬件性能开关，源码还包含 VR 入口。

**独特亮点**

对长条有机物，沿 y 方向的 cylinder 加 xz 随 y/time 摆动，比建复杂曲线更便宜。；返回距离的同时返回 seed 和纵向坐标，可把几何命中信息直接用于颜色条纹。；细管密集场景的读图性依赖 AO、法线朝向增亮和雾化衰减。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#390 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#976 Oldschool Tube / 以程序几何为核心的三维 shader、#542 Inside the torus / 从 torus 内壁观察的 gyroid raymarch、#368 Whack-A-Mole Pistons / CC0 的程序化活塞阵列

**边界与注意**

- 源码明确标注 Inigo Quilez 保留版权，禁止托管/分发/商用/非商用项目使用，并明确不能用于训练 AI 模型。
- 本文档仅作为本地个人理解和技术索引，不把该作品归入可训练语料。

### #439 MetaHexaBalls / 早期 metaball/hexa-ball raymarch...

- 原站：https://www.shadertoy.com/view/Mss3WN
- 深读：[doc](../../../deep-generated/shaders/Mss3WN-MetaHexaBalls.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、相机射线与解析几何求交、SDF_Raymarching、鼠标、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。

**做法拆解**

单 Image pass。代码声明 object_count = 9，每帧用不同频率的 sin 把 9 个 metaball 位置写入 bpos。dist 对每个位置同时计算近似 box 形和 sphere 形，使用 smoothstep(-1, 1, d-nd) 在候选距离之间平滑混合，得到介于 hexa/cube 和 ball 之间的 MetaHexaBalls。 渲染是 33 步 raymarch。命中后 normal 差分法线，object_material 计算环境、漫反射和反射：occlusion 沿法线、光线和反射方向各走几步估计可见度，背景函数提供蓝色条带反射。鼠标可旋转相机。

**独特亮点**

metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。；低步数 AO 可以分别用于 ambient、diffuse shadow 和 reflection occlusion。；背景色函数参与反射，能让简单物体看起来更有环境。；鼠标旋转相机是检查隐式体三维结构的低成本交互。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#804 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#693 SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目、#756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#639 Bacterium / 显微镜风格 SDF 细菌场景

**边界与注意**

- License 是 CC BY-NC-SA 3.0，后续商用/再分发要过滤。
- dist 的混合方式是视觉近似，不是严格物理 metaball field。
- 固定 9 个对象和 33 步 marching，扩展性有限。

### #473 Saturday weirdness / 极简的旋转 superquadric raymarch 练习

- 原站：https://www.shadertoy.com/view/43jXWt
- 深读：[doc](../../../deep-generated/shaders/43jXWt-Saturday_weirdness.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、抗锯齿、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个极简的旋转 superquadric raymarch 练习。Buffer A 渲染一个圆角立方体及其反射光，Image pass 再套 FXAA，让几何很简单的场景看起来像发光玻璃块。

**做法拆解**

三 pass：Common 提供时间、分辨率和旋转宏；Buffer A 渲染主体；Image 对 Buffer A 做 FXAA。主体 SDF 是 sphere4，先 p *= p 再 pow(dot(p,p), 0.25) - r，本质上是 superquadric / rounded cube。g_rot 每帧由两组正弦向量构造，给物体一个不断变化的 3D 旋转。 rayMarch 最多 80 步，并带 BACKSTEP：如果没正式命中，会回退到距离最小的位置，保证轮廓仍有可用法线。render0 负责背景平面、顶部盒光和两个点光，render1 命中物体后计算法线、反射方向、Fresnel、两盏彩色灯和纹理驱动的内部色带。最终 Image pass 使用 XorDev FXAA，按 luma 梯度沿边缘方向混合，减少 superquadric 边缘锯齿。

**独特亮点**

pow(dot(p*p,p*p), 0.25) 是快速得到圆角方块感的超二次体写法。；raymarch 没命中时保留最小距离位置，可作为抽象物体的轮廓 fallback。；把背景光场拆成 render0，物体反射直接复用背景函数，结构很干净。；对高反差 SDF 边缘，单独 Image pass 做 FXAA 比在主体 pass 里堆采样更清楚。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#847 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景

**边界与注意**

- 几何只有一个超二次体，知识点集中但场景扩展性有限。
- 视觉依赖黑底和高饱和灯光，换环境后材质可信度需要重调。
- FXAA 是后处理近似，不能替代真实多采样对细线结构的稳定性。

### #507 Structures / 极简 SDF 结构实验

- 原站：https://www.shadertoy.com/view/Ms2SDc
- 深读：[doc](../../../deep-generated/shaders/Ms2SDc-Structures.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 SDF 结构实验。它用重复坐标、球状 lattice、扣洞和管状约束，在很短代码里生成有机建筑通道。

**做法拆解**

单 Image pass，代码很短，核心集中在 scene1。它先加入 ground plane，再用 mod(p,2)-1 形成重复单元。t1 是主结构体，来自重复点到中心的长度并叠加 cos/sin 扰动；t3 做切片或隔板；t5 是重复球状 lattice；bubble、hole、tube 分别控制鼓包、孔洞和管状边界。 最终距离返回式是多个 min/max 的组合：用 min 取并集，用 max 做扣洞和裁切，再叠加 tube 约束。这样少量标量项就能产生像洞穴、管道和重复结构混合的空间。 相机随 iTime*.5 前进并旋转。raymarch 最多 96 步，步长用 k*.5 缩放；命中后用邻域采样估算法线，颜色主要来自法线方向和距离参数，形成低成本的橙色结构可视化。

**独特亮点**

mod(p, cell)-cell/2 是快速生成重复空间结构的基础，适合洞穴、晶格、管廊。；用 min/max 组合正负距离可以快速表达布尔并集、交集和差集。；对学习阶段来说，这类短 shader 很适合拆解 SDF 布尔表达式和视觉结果的对应关系。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#834 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#639 Bacterium / 显微镜风格 SDF 细菌场景、#228 Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader

**边界与注意**

- 材质和光照非常简化，视觉辨识主要依赖形体轮廓。
- 布尔表达式压缩较狠，可读性需要通过逐项可视化才能完全掌握。

### #603 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner

- 原站：https://www.shadertoy.com/view/MfVfz3
- 深读：[doc](../../../deep-generated/shaders/MfVfz3-_-_Tunnel_Cable.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个分段随机路径隧道 runner。它用菱形截面做洞壁，用多层三角/三角函数噪声破坏表面，再在旋转局部坐标中插入闪烁 cable，形成穿行洞穴的效果。

**做法拆解**

单 Image pass。stepNoise 是分段平滑随机函数，path(p) 用 z 坐标生成隧道中心线偏移，x/y 会分段移动。相机 ro 和目标 rt 都随时间沿 z 前进并加上同一个 path，从而沿弯曲隧道飞行。 raymarch 中先把当前点减去 path(p)，进入隧道局部坐标。洞壁距离 h 来自 diam2(p.xy,7.) 的菱形截面，再叠加一个四层循环生成的噪声扰动 r。同时把点绕 z 旋转后，t = length(abs(p.xy)-.5)-.1 生成沿隧道扭转的 cable/rail 结构，最终取 min(t,h)。 累积颜色时，如果命中 cable，就用棕色并叠加随 fract(p.z*.25+iTime) 衰减的闪烁亮度和棋盘式间隔；洞壁则累积较暗颜色。远处按 g 混入淡蓝白雾。

**独特亮点**

相机和场景同时减去同一个 path，可快速构造弯曲隧道。；stepNoise 比连续噪声更像分段轨道转向，适合 runner 镜头。；用 t==h 判断最近结构，在小型 shader 中可直接区分材质。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#507 Structures / 极简 SDF 结构实验、#349 Echeveria II / 程序化多肉莲座花、#225 Just another cube / 极简但完整的发光圆角立方体 raymarch shader、#370 Insect / 固定输入纹理驱动的程序化昆虫动画

**边界与注意**

- 几何主要靠经验公式，SDF 保守性不强，画面依赖固定步数。
- 材质和照明都在累积项里混合，没有独立光照模型。
- 标题含“Cable”，但 cable 是风格化条带，不是物理线缆建模。

### #870 Crypt Roots / Crypt Roots 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/wdXSWn
- 深读：[doc](../../../deep-generated/shaders/wdXSWn-Crypt_Roots.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、云、雾、烟与体积积分、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Crypt Roots 是一个Crypt Roots 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 fbm、getNormal、hash、look、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading。 - GLSL 行数：131 - GLSL 字节数：4353 - 主要函数名：fbm, getNormal, hash, look, mainImage, map, moda, noise, random, rot, smoothmin - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 15 - raymarchMentions: 0 - sdfMentions: 2 - lightingMentions: 6 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、getNormal、hash、look、mainImage、map 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/fBM_多层噪声

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#519 Maze Lattice / 迷宫 lattice 的表面化版本、#368 Whack-A-Mole Pistons / CC0 的程序化活塞阵列、#542 Inside the torus / 从 torus 内壁观察的 gyroid raymarch、#976 Oldschool Tube / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-wdXSWn-Crypt_Roots/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、getNormal、hash、look、mainImage、map 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #914 yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个以程序几何为核心的三维...

- 原站：https://www.shadertoy.com/view/X3GGW3
- 深读：[doc](../../../deep-generated/shaders/X3GGW3-yoke_-_mouse.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：空间重复、镜像、折叠与分形距离估计、法线、阴影、AO 与基础光照、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、鼠标、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

yoke 枷锁 - mouse 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 SDF / distance field、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 bk、braid、braid3、braidx、dlian 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading。 - GLSL 行数：277 - GLSL 字节数：8600 - 主要函数名：bk, braid, braid3, braidx, dlian, drawms, mainImage, map, sd12, softshadow, txb - bufferReads: 0 - textureSamples: 0 - loops: 6 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 6 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 bk、braid、braid3、braidx、dlian、drawms 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。；技术实现/几何生成/SDF_Raymarching；技术实现/音视频与输入/鼠标

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#639 Bacterium / 显微镜风格 SDF 细菌场景、#138 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#783 GCLH [Commented] / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000121-X3GGW3-yoke_-_mouse/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 bk、braid、braid3、braidx、dlian、drawms 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #982 Decorated Christmas Spiral / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/3dVfDc
- 深读：[doc](../../../deep-generated/shaders/3dVfDc-Decorated_Christmas_Spiral.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、2D SDF 图形、Bloom_Glow、色调映射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Decorated Christmas Spiral 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 GetDist、GetMat、GetNormal、GetRayDir、Hash21 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。 - GLSL 行数：411 - GLSL 字节数：12665 - 主要函数名：GetDist, GetMat, GetNormal, GetRayDir, Hash21, RayMarch, arclength, balls, braids, calcOcclusion, calcSoftshadow, carvings, decoratedStick, mainImage, rot, sdBox, sdHexagram, sdSegment, sdVerticalCapsule, smax, spiralLength, spiralUV2 - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 11 - lightingMentions: 0 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。；技术实现/几何生成/曲线_线段距离

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#976 Oldschool Tube / 以程序几何为核心的三维 shader、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#783 GCLH [Commented] / 以程序几何为核心的三维 shader、#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-3dVfDc-Decorated_Christmas_Spiral/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 GetDist、GetMat、GetNormal、GetRayDir、Hash21、RayMarch 的职责；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/2D SDF 图形 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #171 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr...

- 原站：https://www.shadertoy.com/view/fslcDS
- 深读：[doc](../../../deep-generated/shaders/fslcDS-Trippy_Triangle.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、Hash、随机、噪声与 fBM、SDF_Raymarching、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO、次表面散射、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 box SDF 和旋转坐标拼出的彩色 Penrose triangle。主体由三条长方体梁构成，通过切割和视角制造不可能三角错觉，局部再用 Voronoi 裂纹和旋转小方块做破碎动画，配合强烈渐变和后处理形成迷幻几何效果。

**做法拆解**

单 Image pass。map 用多个 box SDF 拼出三条互相连接的长条，再通过旋转、切割和 tip 结构制造三角错觉。代码里还加入了随时间旋转的小 blocks，它们围绕主体出现，提供截图中漂浮和破碎的块。 一个特殊点是 Voronoi 破碎：vorMap 用在已经命中过一次之后的表面区域，把局部位置变换后作为噪声/裂纹遮罩，形成碎裂边。作者注释也说尝试过让 Voronoi 内部法线更准确，最后保留了较混乱但有效的结构。render 中正常 raymarch 主体，再用 normal、软阴影/SSS 近似和强色彩后处理塑造“trippy”观感。

**独特亮点**

不可能物体可以不追求真实拓扑，而是为固定相机视角拼接局部 SDF。；box 梁、tip 切割和相机角度共同决定错觉是否成立。；Voronoi 纹理可作为局部破碎遮罩，不一定要完整改变几何拓扑。；强色彩渐变适合掩盖 SDF 拼接处的小瑕疵，同时增强海报感。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#690 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#659 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#368 Whack-A-Mole Pistons / CC0 的程序化活塞阵列

**边界与注意**

- 视觉高度依赖固定视角，开启自由相机后错觉会被破坏。
- map 中历史尝试痕迹较多，可读性不算干净。
- 破碎效果更偏装饰遮罩，不是物理碎裂模拟。

### #225 Just another cube / 极简但完整的发光圆角立方体 raymarch shader

- 原站：https://www.shadertoy.com/view/3XdXRr
- 深读：[doc](../../../deep-generated/shaders/3XdXRr-Just_another_cube.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 核心，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、Bloom_Glow、色调映射、法线_阴影_AO、反射_折射_Fresnel、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简但完整的发光圆角立方体 raymarch shader。它用高阶幂距离场塑造近似立方体，用正弦细节和距离累积制造蓝色霓虹纹路，再配合法线、反射和 glow 得到暗场中的科幻几何体。

**做法拆解**

核心距离函数 D(p) 非常压缩：先旋转坐标，再通过高阶幂构造接近圆角立方体/超椭球的形状，并叠加高频正弦细节。函数还维护一个全局 glow 累积量 G，让射线靠近表面但未命中时也能贡献蓝色光晕。 mainImage 是紧凑 raymarcher：从相机发射射线，迭代表面距离；命中后用中心差分估算法线，计算反射、菲涅耳、天空/地面颜色和 glow，最后用平方根做近似 gamma。代码行数很少，但把距离场、法线、反射和发光都压进一个完整效果里。

**独特亮点**

Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。；Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 glow。；中心差分法线足够支撑小型 SDF demo 的反射和高光。；压缩 shader 也值得拆解，因为很多技巧被塞在短表达式里。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#104 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#507 Structures / 极简 SDF 结构实验、#803 The road to Hell / 以程序几何为核心的三维 shader、#603 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner

**边界与注意**

- 源码标注 CC0。
- 代码高度压缩，可读性不如教学版本。
- 场景只有一个主体，复用时需要重新组织相机、材质和背景。

### #350 Hologram Boxes / 全息沙盘式 raymarch 场景

- 原站：https://www.shadertoy.com/view/3tX3R4
- 深读：[doc](../../../deep-generated/shaders/3tX3R4-Hologram_Boxes.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM、高度场追踪、SDF_Raymarching、音乐 FFT、色调映射、fBM_多层噪声、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个全息沙盘式 raymarch 场景。它在圆形区域内重复生成大量细小竖直方块，用噪声动画控制高度，再沿视线累积蓝色体积光，形成像投影灯束扫过微型建筑群的科幻效果。

**做法拆解**

场景是单 pass raymarch。map 把 xz 平面重复成 0.2 的网格，每个格子里放一个很窄的竖直 box，高度由 animHeight 控制。animHeight 使用 fbm、时间相位和 7 秒左右的循环，把每个格子的高度做成不完全同步的起伏。 渲染分成两层：第一层 raymarch 到 box 表面，根据高度和圆形边界给蓝色发光材质；第二层沿相机射线做 60 次体积采样，把采样点投影到上方光源平面，使用该位置的 animHeight 累积光锥亮度。最后用 ACES/gamma 类处理压住高光，让中心区域非常亮但仍然有层次。

**独特亮点**

低成本“全息城市”可以用平面网格中的窄 box 阵列实现，复杂度主要来自高度函数。；体积光不必真的散射，可沿视线采样并查询同一个高度场来制造光柱存在感。；圆形边界和高度四次方亮度可以把简单几何变成更强的舞台式视觉。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#519 Maze Lattice / 迷宫 lattice 的表面化版本、#976 Oldschool Tube / 以程序几何为核心的三维 shader、#641 Cubic Dispersal / 动态递归细分立方阵列 shader、#88 Abstract Corridor / 抽象破碎隧道 raymarch

**边界与注意**

- 几何本身很抽象，主要依赖光效成立。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #49 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader

- 原站：https://www.shadertoy.com/view/cs2GWD
- 深读：[doc](../../../deep-generated/shaders/cs2GWD-20221105_inercia_intended_one.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：4 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、Hash、随机、噪声与 fBM、SDF_Raymarching、2D SDF 图形、音乐 FFT、Hash_随机、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF 资产生成和程序控制台美术。

**做法拆解**

单 Image pass。pcg3d/pcg3df 为网格单元生成稳定随机；lofi/lofir 把坐标量化到低精度格点；sdbox 是大量面板、槽位、按钮的基础。map(p, grid) 根据随机哈希选择当前 cell 的模块类型：小旋钮、大旋钮、点阵屏、滑条、插孔、长条设备等，并返回距离与材质颜色。主函数做 raymarch、差分法线 nmap、LED 发光叠加和斜向光照。 它的核心不是“单个物体建模”，而是一个模块化设备生成器：每个格子用随机种子决定组件组合，因此大面积重复但不单调。

**独特亮点**

网格 cell 加稳定 hash，适合生成大量相似但不重复的部件。；lofi/lofir 坐标量化可以快速做像素屏、滑轨刻度和工业面板。；SDF 设备组件可按材质色和发光项分开返回。；音乐输入可以作为氛围标签，即使视觉主体不强依赖音频。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#368 Whack-A-Mole Pistons / CC0 的程序化活塞阵列、#690 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#171 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr...、#642 Random Subdivision Traversal / 随机细分透光方块 traversal shader

**边界与注意**

- 场景是面板集合，没有真实电子逻辑或交互。
- 组件类型高度定制，扩展需要继续补模块。
- 远景密度高，局部细节依赖固定视角。

### #320 sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader

- 原站：https://www.shadertoy.com/view/XfXGz4
- 深读：[doc](../../../deep-generated/shaders/XfXGz4-sincos_3d.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、2D 形状函数、mask 与抗锯齿、曲线_线段距离、SDF_Raymarching、鼠标、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 3D sine/cosine 霓虹曲线 shader。它用宏定义两条参数曲线和端点球的距离场，通过短 raymarch 得到空间线管，再用距离振荡和通道混合生成青粉发光。

**做法拆解**

代码很短，主要靠三个宏。A(v) 根据鼠标或时间构造旋转矩阵，W(v) 计算当前点到 sine/cosine 空间曲线的距离，P(v) 计算端点球。主循环最多 raymarch 50 步，把相机点变换到旋转后的空间，使用 min(max(p.x+lt, W(sin)), P(sin)) 和同样的 cos 距离场合成两条曲线。 颜色来自 march 距离和两条曲线的距离 k，把蓝/粉通道交错相加，形成发光轮廓。它没有复杂照明，价值在“用三角函数直接写曲线距离场”的简洁表达。

**独特亮点**

参数曲线可以直接转成距离函数，适合教学“函数图像到 SDF”的转换。；宏虽然压缩，但这里清楚表达了 rotate、wave、point 三层结构。；对数学可视化类 shader，保留公式比保留风格标签更重要。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#84 CineShader Lava / 简洁的 CineShader raymarch 模板、#104 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#982 Decorated Christmas Spiral / 以程序几何为核心的三维 shader、#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 视觉依赖动画和鼠标旋转，静帧只能看到一个角度。

### #788 Endless living creature / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/tljXWy
- 深读：[doc](../../../deep-generated/shaders/tljXWy-Endless_living_creature.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 86
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Endless living creature 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 camera、geometry、look、mainImage、random 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading。 - GLSL 行数：94 - GLSL 字节数：3054 - 主要函数名：camera, geometry, look, mainImage, random, raymarch, rot, sdSphere, smoothmin - bufferReads: 0 - textureSamples: 0 - loops: 3 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 2 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 camera、geometry、look、mainImage、random、raymarch 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Hash_随机

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#744 Flying Centipede / 单 pass 程序生物 shader、#566 Splitting DNA / 原子级 DNA 双螺旋 SDF shader、#451 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-tljXWy-Endless_living_creature/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 camera、geometry、look、mainImage、random、raymarch 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #897 Neon Tunnel / 火焰、能量或发光体效果

- 原站：https://www.shadertoy.com/view/wl2SRK
- 深读：[doc](../../../deep-generated/shaders/wl2SRK-Neon_Tunnel.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 86
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：火焰、极光、闪电、等离子与能量线、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、SDF_Raymarching、2D SDF 图形、音乐 FFT、纹理采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Neon Tunnel 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 displacement、intersect、mainImage、map、opSmoothUnion 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：143 - GLSL 字节数：3814 - 主要函数名：displacement, intersect, mainImage, map, opSmoothUnion, rotationX, rotationY, rotationZ, sdBox, sdTorus, sdTube, sdTube2 - bufferReads: 0 - textureSamples: 1 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 11 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 displacement、intersect、mainImage、map、opSmoothUnion、rota…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。；技术实现/几何生成/解析几何求交

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#774 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#980 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#978 Torus Hive / 火焰、能量或发光体效果、#104 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-wl2SRK-Neon_Tunnel/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 displacement、intersect、mainImage、map、opSmoothUnion、rotationX 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/2D SDF 图形 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #919 Ray Marching Experiment 43 / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/lstXRl
- 深读：[doc](../../../deep-generated/shaders/lstXRl-Ray_Marching_Experiment_43.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 86
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、鼠标、音乐 FFT、纹理采样、视频输入
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

Ray Marching Experiment 43 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、lighting / material shading、texture / media sampling。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 calcAO、calcNormal、displ、mainImage、map 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：183 - GLSL 字节数：5511 - 主要函数名：calcAO, calcNormal, displ, mainImage, map, march, softshadow - bufferReads: 0 - textureSamples: 4 - loops: 3 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 9 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:cubemap /media/a/793a105653fbdadabdc1325ca08675e1ce48ae5f12e37973829c87bea4be3232.png<br>1:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 calcAO、calcNormal、displ、mainImage、map、march 的职责；确认 技术实现/几何生成/SDF_R…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#909 Page Curl Effect on Ball / 图像后处理或屏幕滤镜效果、#261 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#756 Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym...、#708 Mike / 高质量的 SDF 角色建模案例

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000120-lstXRl-Ray_Marching_Experiment_43/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 calcAO、calcNormal、displ、mainImage、map、march 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #978 Torus Hive / 火焰、能量或发光体效果

- 原站：https://www.shadertoy.com/view/NsdXzf
- 深读：[doc](../../../deep-generated/shaders/NsdXzf-Torus_Hive.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 86
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照、SDF_Raymarching、Bloom_Glow、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Torus Hive 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 AO、SDF、getnorm、hexa、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading。 - GLSL 行数：107 - GLSL 字节数：2407 - 主要函数名：AO, SDF, getnorm, hexa, mainImage, spec, torus - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 7 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 AO、SDF、getnorm、hexa、mainImage、spec 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。；技术实现/几何生成/SDF_Raymarching；技术实现/后处理/Bloom_Glow

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#138 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面、#104 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#897 Neon Tunnel / 火焰、能量或发光体效果、#984 cables2 / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-NsdXzf-Torus_Hive/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 AO、SDF、getnorm、hexa、mainImage、spec 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #803 The road to Hell / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/Mds3Rn
- 深读：[doc](../../../deep-generated/shaders/Mds3Rn-The_road_to_Hell.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 85
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

The road to Hell 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 draw_scene、mainImage、rotate 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；lighting-materials: lighting / material shading。 - GLSL 行数：66 - GLSL 字节数：2445 - 主要函数名：draw_scene, mainImage, rotate - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 draw_scene、mainImage、rotate 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Value_Perlin_Simplex 噪声

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#225 Just another cube / 极简但完整的发光圆角立方体 raymarch shader、#104 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#897 Neon Tunnel / 火焰、能量或发光体效果、#978 Torus Hive / 火焰、能量或发光体效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000131-Mds3Rn-The_road_to_Hell/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 draw_scene、mainImage、rotate 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #984 cables2 / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/wlKXWc
- 深读：[doc](../../../deep-generated/shaders/wlKXWc-cables2.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：2 / 案例，优先级 85
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：空间重复、镜像、折叠与分形距离估计、法线、阴影、AO 与基础光照、SDF_Raymarching、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

cables2 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 de、mainImage、rotate2D、trace 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；lighting-materials: lighting / material shading。 - GLSL 行数：101 - GLSL 字节数：2468 - 主要函数名：de, mainImage, rotate2D, trace - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 de、mainImage、rotate2D、trace 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；SDF 基元、布尔组合与 Raymarching：理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Value_Perlin_Simplex 噪声

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#914 yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个以程序几何为核心的三维...、#696 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#639 Bacterium / 显微镜风格 SDF 细菌场景、#783 GCLH [Commented] / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000114-wlKXWc-cables2/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 de、mainImage、rotate2D、trace 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #13 Happy Jumping / 用 SDF 搭出的软体卡通角色动画

- 原站：https://www.shadertoy.com/view/3lsSzf
- 深读：[doc](../../../deep-generated/shaders/3lsSzf-Happy_Jumping.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching
- 难度与角色：3 / 案例，优先级 82
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、半透明、次表面散射与有机材质、曲线_线段距离、SDF_Raymarching、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 搭出的软体卡通角色动画。它把椭球、球和变半径 stick 平滑融合成身体、四肢、眼睛和耳朵，再用时间曲线驱动跳跃、眨眼和姿态变化。背景树和地形同样是程序化软形体，整体形成一个可爱的低多边形/黏土感小场景。

**做法拆解**

单 Image pass，无外部输入。角色、地面、树木都由 SDF 组成。map 接收动画时间，把球、椭球、stick 等距离函数组合成身体、头、眼睛、耳朵、手脚。smin / smax 用于把身体部件平滑融合。raycast 做求交，calcNormal、calcSoftshadow、calcOcclusion 给角色加体积感。 角色“跳”和“看”的感觉来自对时间参数的曲线化处理，而不是骨骼动画。

**独特亮点**

SDF 不只适合硬表面，也适合软体角色。；smin 是把身体部件融合成“有机整体”的关键。；动画可以先设计少数 phase，再把各部件映射到这些 phase。；卡通角色要优先保证轮廓和表情读得清楚。

**学习动作**

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

**对照阅读**

#744 Flying Centipede / 单 pass 程序生物 shader、#648 Meditation for dummies / SDF 人头角色建模 shader、#848 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#924 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...

**边界与注意**

- 作者注释说角色经常 off-model，说明这种程序角色对参数很敏感。
- 固定构图和角色比例强绑定，扩展成通用角色系统不容易。
