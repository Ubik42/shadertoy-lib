# 4.10 模块化 SDF 场景、材质 ID 与镜头组织

[返回教学手册目录](../说明.md)

所属阶段：04 距离场建模与 Raymarching

阅读多物体、多材质、大型 map/shade 管线和完整场景模块。

## 学习定位

### 要掌握的概念

- 模块化 SDF 场景、材质 ID 与镜头组织
- 阅读多物体、多材质、大型 map/shade 管线和完整场景模块。

### 练习目标

- 在源码中定位“模块化 SDF 场景、材质 ID 与镜头组织”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 完整场景组织分层读法

大型作品不是把很多函数堆一起，而是有清晰的模块边界、预算分配和镜头叙事：

| 类型 | 代表案例 | 学习重点 |
|---|---|---|
| 自然大场景 | #6 Rainforest、#811 Space Glider 2020 VR | 地形、植被、雾、天空、路径和后处理如何在一个镜头里分层。 |
| SDF 角色/微距 | #595 Elephant、#155 Ladybug、#830 Wonderland | 角色/道具拆模块、材质 ID、包围体裁剪和局部细节。 |
| 城市/车辆 | #619 Shuto Highway 83、#992 Mach 1 | 程序道路、建筑重复、速度线、音画节奏和镜头路径。 |
| 非欧/传送空间 | #871 Non-Euclidean world | face traversal、portal transform、空间重映射和可理解性。 |
| 人物/插画工程 | #498 Ishigami Kouko | 大量手工程序形体如何由层级、遮罩、材质和固定构图维持可读性。 |
| 行星级场景 | #63 Planet Shadertoy | 多尺度地形、大气、云层、轨道镜头和曝光控制。 |

### 47 个条目的人工子路线

大型场景不要先按题材读。先找复杂度来源：状态时间轴、空间索引、语义对象、材质协议、镜头路径、portal 拓扑还是 pass 后期：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| 场景状态、时间轴与 pass 工程 | #992 Mach 1、#256 Turn n Burn | #257 Homeward、#95 Meta CRT、#83 Enscape Cube | 画面、相机、声音、后期或 TAA 由同一份状态/时间轴驱动。 |
| 自然大场景、路径与远景代理 | #6 Rainforest、#726 ValleyRace | #119 English Lane、#230 Abstract Terrain Objects、#101 Tree in the wind、#496 Imposter Syndrome | 重点是高度场、路径骨架、远景代理、天气/雾和重投影稳定性。 |
| 城市、道路与 grid traversal | #619 Shuto Highway 83、#500 Venice | #85 Skyline、#596 Infinite City、#852 Glow City、#878 Morning city、#865 Rainy London、#208 Tokyo | 城市规模来自 grid/Voronoi/DDA/建筑索引，而不是在全局 SDF 里硬塞所有楼。 |
| SDF 角色、生物与局部材质 | #595 Elephant、#155 Ladybug | #498 Ishigami Kouko、#883 Eve Arrives、#665 On the salt lake、#545 M-O、#524 The Popular Shader | 重点是解剖模块、局部 UV、材质 ID、遮挡层和镜头取舍。 |
| Diorama、建筑和语义对象集合 | #830 Wonderland、#436 Green Field Diorama | #115 Greek Temple、#678 Piano、#673 Matroshka、#332 Columns and Lights | 多对象场景要看 `map -> id -> shade` 协议、对象函数和 bounding/bitmask 裁剪。 |
| 飞行、行星、太空与大尺度环境 | #811 Space Glider 2020 VR、#63 Planet Shadertoy | #879 Space Race、#128 Orbital Megastructure、#960 I've seen | 重点是状态结构、尺度切换、大气/地形缓存、座舱或路径飞行控制。 |
| Portal、非欧拓扑与空间连接 | #871 Non-Euclidean world、#830 Wonderland | #128 Orbital Megastructure、#63 Planet Shadertoy | 如果空间通过 face graph、portal plane 或坐标跳转连接，应先画拓扑图。 |
| 室内、走廊、工业与重复模块 | #358 Alien corridor、#537 Industrial Complex | #332 Columns and Lights、#960 I've seen、#115 Greek Temple、#327 Morning Commute | 复杂度来自重复模块、局部灯光、材质 bump、雾和构图，不是物体数量本身。 |
| 固定镜头叙事与 painted-to-camera | #327 Morning Commute、#353 Surfer Boy | #19 Tribute - Journey!、#182 Red Crash、#29 Selfie Girl | 如果只服务某个镜头，应重点读层级、遮挡、姿态和摄影线索，而不是任意视角泛化。 |
| 材质 ID、调试层与可改写协议 | #436 Green Field Diorama、#678 Piano | #230 Abstract Terrain Objects、#545 M-O、#673 Matroshka、#757 Alien Space Jockey | 适合抽象成可迁移模板：distance + material/object id + local info + shade dispatch。 |

边界判断：如果主问题是单个角色建模，转到 SDF/角色；如果主问题是城市 grid traversal，和体素/网格遍历交叉读；如果主问题是时间轴短片，转到固定镜头/CineShader；如果只是风格化构图而非可游走场景，应转到风格化插画。

读完整作品时要写一张“模块表”：相机、几何、材质、光照、体积、后期、输入/状态。然后再看作者如何用材质 ID、包围体和 pass 拆分控制复杂度。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #868 Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3） | Shuto Highway 83 是一个单 pass 程序化城市/高速道路 shader。它把城市拆成规则网格 DDA、建筑包围盒 raytrace、建筑内部 SDF、全局高速路 SDF、手写天空和多机位调度，最终在一个 Image pa… | [doc](../../../01-深读源文档/逐篇分析/XdyyDV-Shuto_Highway_83.md) |
| #785 Selfie Girl / 复杂的程序化角色 SDF shader | 已深读，已有二次复查记录（reviewed_visual_and_code_sdf_character_portrait_restricted_quality_audited） | 一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前… | [doc](../../../01-深读源文档/逐篇分析/WsSBzh-Selfie_Girl.md) |
| #888 Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用 SDF 构造的黑白建筑悖论 shader。它把空间弯成环形墙体，再用重复、角向折叠和窗框 SDF 生成密集楼层和窗口，最终以高对比黑白渲染出 Marc-Antoine Mathieu 式的空间迷宫。 | [doc](../../../01-深读源文档/逐篇分析/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md) |

### 横向比较顺序

- 混合场景查询与代理加速：2 个。先读 #868 Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader、#785 Selfie Girl / 复杂的程序化角色 SDF shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- SDF 表面查询与光线步进：1 个。先读 #888 Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

本章学习目标：阅读多物体、多材质、大型 map/shade 管线和完整场景模块。

## 本章技术分布

- Shader 数量：3
- 难度范围：4-5
- 角色结构：封顶 2，进阶 1
- 预览能力：完整可预览 3
- 整理质量：初次深读 3，二次复查 3，二次审计候选 3

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 包围代理、分层查询与混合加速 | 2 |
| 材质载荷、对象装配与复杂 Map 查询 | 2 |
| 规则网格 DDA、体素与单元内求交 | 1 |
| 景深、CoC、Bokeh 与镜头采样 | 1 |
| 距离场重复、格元实例化与局部坐标 | 1 |
| 扭曲、弯曲、位移与非严格距离场 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |
| 随机采样、跨帧累积与历史有效性 | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |
| CSG、Smooth Blend 与距离布尔 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 混合场景查询与代理加速（2）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 包围代理、分层查询与混合加速、材质载荷、对象装配与复杂 Map 查询、规则网格 DDA、体素与单元内求交。 本章目标仍然是：阅读多物体、多材质、大型 map/shade 管线和完整场景模块。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #868 Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader | 5 | 封顶 | 大型城市不适合全场景蛮力 raymarch，可以先用 DDA 定位 cell，再对局部包围盒和局部 SDF 求交。；道路中心线最近点距离可以同时服务道路几何、标线、桥墩、灯具和建… |
| #785 Selfie Girl / 复杂的程序化角色 SDF shader | 5 | 封顶 | 复杂角色可以拆成 Common 几何库、背景 pass、景深 pass、前景角色 pass。；用 Bezier/segment SDF 做头发、嘴唇、眉眼和衣物边缘，比纯球/盒更… |

## 案例详解

### #868 Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader

- 原站：https://www.shadertoy.com/view/XdyyDV
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdyyDV-Shuto_Highway_83.md)
- 学习位置：04 距离场建模与 Raymarching / 模块化 SDF 场景、材质 ID 与镜头组织
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：规则网格 DDA、体素与单元内求交、包围代理、分层查询与混合加速、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Shuto Highway 83 是一个单 pass 程序化城市/高速道路 shader。它把城市拆成规则网格 DDA、建筑包围盒 raytrace、建筑内部 SDF、全局高速路 SDF、手写天空和多机位调度，最终在一个 Image pass 里形成可持续飞行的日本都市 cine shader。适合学习大型 shader 的空间加速、场景分层和程序化道路/建筑材质。

**做法拆解**

### 当前代码阅读 这是一个 2686 行的超大型单 Image pass，源码开头已经说明核心是 DDA、raytrace 和 raymarch 的组合。它先用平面求交关闭地面和高速路的远处破洞，再用 traceBuildings 在规则城市网格里做 3D DDA 遍历。每个 cell 会随机切分成 4 个建筑包围盒，先 raytrace 包围盒，再进入 rayMarchParametricBuilding 对具体建筑/屋顶形体做 SDF march。 高速路和路灯、LCD 牌、桥墩、地面边缘等不走建筑 DDA，而是在 sd_RayMarchedCityBits 里作为全局 SDF 组件独立 march。evalHighway 通过曲线最近点计算道路中心线距离，后续道路宽度、斑马线、导流线、桥墩和建筑裁切都复用这个距离。 surfaceColor 负责把几何命中类型转为材质细节：高速路标线、道路编号、常规街道路标、斑马线、LCD 面板里的飞机/爱心/星星/乌贼小图案都在这里程序生成。shadeCity 使用手写 sky probe 近似 Hosek 天空、GGX/Fresnel 函数、AO、阴影射线和少量“建筑反弹光”来统一城市光照。 相机系统也很完整。getCamera 在 7 个 camera 段之间循环，包括路面驾驶、螺旋飞行、屋顶咖啡视角、桥下街景、直线飞行、LCD 近景和等距飞行。mainImage 组装 view ray，调用 traceCity 做主命中和阴影，再叠加远处 airliner silhouette，最后交给 shadeCity 出图。 ### 教学拆解建议 - 为手册补一张 DDA …

**独特亮点**

大型城市不适合全场景蛮力 raymarch，可以先用 DDA 定位 cell，再对局部包围盒和局部 SDF 求交。；道路中心线最近点距离可以同时服务道路几何、标线、桥墩、灯具和建筑裁切。；复杂材质可按命中类型集中在 surfaceColor 中生成，避免几何函数混入太多上色逻辑。；多 camera 时间段能把同一程序场景包装成 cine shader，方便展示尺度和细节。；手写天空探针拟合比完整大气散射便宜，适合城市远景照明。

**学习动作**

- 在源码中定位“模块化 SDF 场景、材质 ID 与镜头组织”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#785 Selfie Girl / 复杂的程序化角色 SDF shader、#888 Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader

**边界与注意**

- 源码明确提到没有 AA，远处线条和细小几何会闪烁。
- WebGL 编译和运行都很重，首帧需要更长等待；本地截图用 9 秒 settle 才稳定出图。
- 单文件规模很大，二次改写需要先按 trace、camera、material、city bits 拆模块理解。

### #785 Selfie Girl / 复杂的程序化角色 SDF shader

- 原站：https://www.shadertoy.com/view/WsSBzh
- 深读：[doc](../../../01-深读源文档/逐篇分析/WsSBzh-Selfie_Girl.md)
- 学习位置：04 距离场建模与 Raymarching / 模块化 SDF 场景、材质 ID 与镜头组织
- 难度与角色：5 / 封顶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sdf_character_portrait_restricted_quality_audited）
- 技术标签：景深、CoC、Bokeh 与镜头采样、线段、Bezier、曲线距离与描边、随机采样、跨帧累积与历史有效性、材质载荷、对象装配与复杂 Map 查询、包围代理、分层查询与混合加速
- Pass/Input：pass buffer 2，common 1，image 1；input texture 4，buffer 3，volume 2；预览 完整可预览

**为什么读它**

一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动画、多 pass 景深合成，以及“复杂角色为什么需要把背景和人物拆开渲染”。当前本地预览器需要修复 volume/sampler3D 兼容性后才能可靠截图。

**做法拆解**

### 当前代码阅读 这是一个大型多 pass SDF 作品： - Common 是几何/噪声库，包含 smooth min/max、球、椭球、盒、torus、Bezier、segment、cone、rhombus、3D/2D texture noise、fbm 和相机函数。 - Buffer A 渲染背景环境：sdGround 用大盒体和正弦扰动做雪地/河岸，sdBridge 用重复盒体和轻微变形做木桥，sdForest 用分块随机和少量近邻树构建松林。renderBackground 做 raymarch、材质、软阴影、AO、雾和深度输出，还用上一帧相机矩阵做廉价 TAA。 - Buffer B 对 Buffer A 做景深 gather。它根据背景深度计算 circle of confusion，在邻域内按圆形范围收集颜色，并用 1/(coc*coc) 近似保持能量。背景树非常简化，但 DOF 让人脑把它补成真实森林。 - Image pass 渲染人物本体：sdHair 用 Bezier 曲线 + domain repetition 做辫子，sdHoodie 用变形椭球、torus section、segment 和 sphere 做帽衫，map 组合头部、下颌、眼窝、眼球、睫毛、鼻子、嘴唇、牙齿、脖子、肩膀、头发和衣物。animTurn、animBlink、animHead 控制转头、眨眼、嘴部和头部姿态；最后与已模糊的背景合成。 这个作品的重点不是某个单一 SDF primitive，而是“角色建模 + 表情动画 + 背景环境 + 景深合成”的完整程序片。它的源码带有严格作者限制，只适合作为教学分析和原…

**独特亮点**

复杂角色可以拆成 Common 几何库、背景 pass、景深 pass、前景角色 pass。；用 Bezier/segment SDF 做头发、嘴唇、眉眼和衣物边缘，比纯球/盒更自然。；角色动画可以只改坐标变换和局部参数，不必改整体拓扑。；背景先输出深度，再用 gather blur 做可控景深。；远景可以低复杂度建模，用景深和构图把预算集中在脸部。

**学习动作**

- 在源码中定位“模块化 SDF 场景、材质 ID 与镜头组织”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#868 Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader、#888 Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader

**边界与注意**

- 代码体量大，依赖 3D volume 纹理 和精确 pass 输入，本地复现成本高。
- 单个作品的结构高度定制，不适合直接当通用角色引擎。
- 当前没有可信本地截图，需要后续渲染链路修好后补视觉复核。

### #888 Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader

- 原站：https://www.shadertoy.com/view/XlfBR7
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md)
- 学习位置：04 距离场建模与 Raymarching / 模块化 SDF 场景、材质 ID 与镜头组织
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：距离场重复、格元实例化与局部坐标、扭曲、弯曲、位移与非严格距离场、平铺、极坐标、对称与重复图案、CSG、Smooth Blend 与距离布尔
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 构造的黑白建筑悖论 shader。它把空间弯成环形墙体，再用重复、角向折叠和窗框 SDF 生成密集楼层和窗口，最终以高对比黑白渲染出 Marc-Antoine Mathieu 式的空间迷宫。

**做法拆解**

### 当前代码阅读 单 Image pass。map 是整个建筑空间的 SDF。它先把坐标通过 displaceLoop 变成环形/甜甜圈空间，再用 sdCylinder 做地面和墙体。amod、repeat 和 indexY 把墙面分割成楼层和径向单元，形成规则建筑网格。 窗户由 windowCross 和 window 构成：先在局部平面内重复十字窗框，再用外框/内框差集形成窗户边界。boxes 生成格子内的小立方体房间或窗内物件。整体通过黑白材质、阴影和高对比后处理变成漫画版建筑空间。 ### 教学拆解建议 - 教学书中和 Trippy Triangle、Tribute 类空间错觉作品形成“固定视角/风格化建筑”小节。 - 可补“直线网格 -> 环形楼体”的坐标变形示意。 - 前端标签建议增加 architectural-illusion、looped-space、monochrome-comic。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：风格化插画、海报、笔触与非真实感渲染、SDF 基元、布尔组合与 Raymarching。难度 4，定位：进阶样本。 学习说明： 一个用 SDF 构造的黑白建筑悖论 shader。它把空间弯成环形墙体，再用重复、角向折叠和窗框 SDF 生成密集楼层和窗口，最终以高对比黑白渲染出 Marc-Antoine Mathieu 式的空间迷宫。 学习要点： - displaceLoop 是空间层核心，它把直线展开的建筑网格弯成环形/管状空间，形成不可能建筑感。 - amod 按角向切分立面，…

**独特亮点**

displaceLoop 可把直线建筑网格弯成环形/管状建筑空间。；角向重复 amod 适合做圆柱、拱廊、环形楼层等结构。；窗户可以由十字框和外框差集构成，再在网格里重复。；黑白高对比材质能把复杂 SDF 建筑变成漫画/版画风格。

**学习动作**

- 在源码中定位“模块化 SDF 场景、材质 ID 与镜头组织”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#868 Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader、#785 Selfie Girl / 复杂的程序化角色 SDF shader

**边界与注意**

- 主要服务固定的漫画式空间错觉，不是物理建筑结构。
- 高对比会牺牲部分细节层次，但这是风格的一部分。
- 作品名是致敬特定漫画家风格，整理时应保留来源语境。
