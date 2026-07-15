# 6.4 光学界面、折射、Fresnel 与全反射

[返回教学手册目录](../说明.md)

所属阶段：06 光照、材质与透明介质

掌握 IOR、反射/折射分流、内外法线和全反射。

## 学习定位

### 要掌握的概念

- 光学界面、折射、Fresnel 与全反射
- 掌握 IOR、反射/折射分流、内外法线和全反射。

### 练习目标

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

### 透明材质分层读法

透明材质不要一上来就追完整 path tracer。先按“视觉成立需要哪些路径”分层学习：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 单次环境折反射 | #975 DragonBall、#16 Playing marble | 最小球体 SDF、cubemap reflection/refraction、rim/Fresnel 近似和主题化 decal；适合先建立透明物体观感。 |
| Fresnel/TIR 教学 | #963 Reflect Refract TIR Fresnel RayT、#492 a study of glass | #963 用解析球/盒、cubemap/checkerboard、Schlick、TIR、内部 bounce 和 Beer 吸收建立最小透明光路；#492 再把同一主链路迁移到 SDF inside marching，`distanceField` 同时返回材质参数并用 `dmod=-1` 找出射面。 |
| 多层透明 | #607 Multiple Transparency、#454 Liquid in glass | ray stack、air/glass/water 状态机、多介质边界和吸收累积；适合理解玻璃容器、液体和多物体穿透。 |
| 体积晶体 | #892 Creation Stone、#833 CURIOUS CRYSTAL、#663 Cloudy crystal | 外壳折射进入内部密度场，结合 cubemap、Beer-Lambert、体积散射和后处理。 |
| 光谱/路径追踪 | #656 Path Tracing (Disney BSDF)、#515 Spectral Path Tracer Test | Disney BSDF 先用 `specTrans/ior/absorption`、State、Beer 吸收和渐进累积建立 RGB 透明 path tracing；Spectral 再把路径颜色改成单波长标量能量，用 CIE/XYZ/sRGB 显示转换、Cauchy/Sellmeier IOR 和 Buffer B 的 sum+alpha 累积解释光谱色散。 |

#975 DragonBall 适合当“透明材质起步练习”，但要明确星形和 glow 是屏幕空间伪装；#963 则适合当“真正讨论折射路径”的入门。两者放在一起读，能帮助区分“视觉看起来像玻璃”和“光路结构真的成立”。

### 41 个条目的人工子路线

这一章按“光线到底走到哪里”来排课：一次环境贴图、真实出入射、SDF 出口、状态机、屏幕水膜、内部体积、光谱色散和反射边界，学习价值完全不同。

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| 环境贴图透明起步 | #975 DragonBall、#16 Playing marble | #285 Ray Marching Experiment n°35、#39 Perspex Web Lattice | 固定几何 + cubemap 反射/折射 + Fresnel/rim 就能成立，但不讨论真实厚度和多次内部反射。 |
| Fresnel、TIR 与 Beer 基础光路 | #963 Reflect Refract TIR Fresnel RayT、#492 a study of glass | #936 simple refraction test、#704 Refractive Index、#932 A lonely diamond... | #963 是解析求交锚点，负责 Schlick/TIR/Beer/内部 bounce；#492 是 SDF 迁移版，负责 `inside`、`dmod=-1`、distance+材质参数和阶段化 glass study。 |
| SDF 透明体出口追踪 | #290 IcePrimitives、#512 Refraction + post proc | #149 Spout、#239 prism liquid、#189 Refractive Polyhedron | #290 是可调冰材质实验台，#512 是紧凑 inside/outside 状态机 + bloom，#149 是抛物线水柱高阶应用；共同点是命中外表面后还要在介质内部继续 march 到出射面。 |
| 多层透明、液体容器与 ray tree | #454 Liquid in glass、#607 Multiple Transparency | #668 Crystal Drops、#609 2015/12/12、#676 Cosmic Marble | #454 先讲 air/glass/water 介质事件和反馈 texel 交互状态，#607 再讲固定数组 ray stack、child index、能量权重和反向合成；透明对象互相穿透时不能靠简单 alpha 排序。 |
| 屏幕水膜、高度场与反馈折射 | #8 Heartfelt、#686 Rain Screen | #905 Water、#224 Displacement with Dispersion | 透明感来自 2D height/normal 对背景 UV 的扰动，或 feedback 位移场；没有真实三维水滴体积。 |
| 体积晶体与内部密度 | #892 Creation Stone、#833 CURIOUS CRYSTAL | #663 Cloudy crystal、#402 marble | 外壳负责入射/出射和 Fresnel，内部密度场负责真正可看的内容；要分开读壳体、厚度和 volume march。 |
| 光谱、薄膜与色散路径 | #321 Fast Thin-Film Interference、#459 Shuffle box | #269 Bidirectional Laser Tracer、#197 Fractured Orb | 颜色差异来自波长、膜厚、IOR 或路径采样，不应和普通 RGB shift 后期混为一谈。 |
| 生物湿表面与解剖透明层 | #307 [SH18] The Eye | 可对照 #492 a study of glass、#16 Playing marble | 透明层服务于眼球结构：角膜折射、虹膜深度、湿润反射、眼睑遮挡和皮肤/血丝共同成立。 |
| 反射边界、镜面空间与非透射案例 | #366 Raymarched Reflections、#193 Traced Tunnel | #207 Corridor Travel、#254 Protophore、#70 Let's self reflect、#856 Bubble Buckey Balls | 这组重点是反射射线、粗糙镜面、封闭反射空间或产品式镜面，不应误当成完整透明折射教材。 |
| 抽象液态玻璃与薄壳幻觉 | #114 Abstract Glassy Field、#23 Rhodium liquid carbon | #464 Desire Crystal | 主要靠薄壳、接近度发光、强后期和镜头运动制造液态/玻璃联想；适合学风格化材质幻觉。 |

边界判断：看起来像玻璃不等于真的追踪了透明光路；Fresnel 不是边缘高光；RGB 色偏不是光谱色散；屏幕水膜不是三维液体；反射-only 案例要作为镜面边界课而不是折射课来读。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_refraction_fresnel） | 透明玻璃材质的反射折射与菲涅耳教学案例。它用 cubemap 作为环境、checkerboard 作为参照平面，主物体默认是玻璃球；相机光线命中玻璃后按 Fresnel 权重混合外部反射和内部折射路径，内部路径会多次反射并按距离累积吸收。… | [doc](../../../01-深读源文档/逐篇分析/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md) |
| #220 Mountains & Lakes / “可看见边界的水文模拟 diorama” | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3_simulation） | Mountains & Lakes 是一个“可看见边界的水文模拟 diorama”。它把水流模型压缩在 256x256 高度图上，通过四方向 outflow 做湖泊和河流传播，再把模拟结果作为 heightfield 渲染。对知识库来说，… | [doc](../../../01-深读源文档/逐篇分析/7tSSDD-Mountains_Lakes.md) |
| #234 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_anisotropic_sph_surface_reconstruct） | SPH 粒子各向异性液体重建 shader。它用多 buffer 保存粒子、密度、力和协方差，把每个粒子重建成沿局部协方差拉伸的椭球，再通过密度法线、折射、吸收和 cubemap 反射得到透明液体表面。 | [doc](../../../01-深读源文档/逐篇分析/csdfD2-Anisotropic_surface_reconstruct.md) |
| #679 Ray Tracing - Primitives / ray-primitive intersection 函数库加... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示这些… | [doc](../../../01-深读源文档/逐篇分析/tl23Rm-Ray_Tracing_-_Primitives.md) |
| #839 Creation Stone / 透明蓝色宝石/水晶 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_creation_stone_density_feedback） | Creation Stone 是一个透明蓝色宝石/水晶 shader。它先在 Buffer A raymarch 多面体外壳并缓存法线与距离，再在 Image pass 中折射进入内部密度场，混合 cubemap 反射、Fresnel、蓝… | [doc](../../../01-深读源文档/逐篇分析/XdcyDM-Creation_Stone.md) |
| #769 Moana Water Shader / 可交互的体积水体 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_moana_volumetric_water） | Moana Water Shader 是一个可交互的体积水体 shader。它用 SDF 水面入口、折射路径、Beer-Lambert 吸收、白浪泡沫、湿沙反射和云层天空组合出浅海泻湖效果，适合学习透明水体的完整渲染链路。 | [doc](../../../01-深读源文档/逐篇分析/wlsyzH-Moana_Water_Shader.md) |
| #790 Castaway / 海滩与浅海完整场景 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_castaway_coastal_scene） | Castaway 是一个海滩与浅海完整场景 shader。它把相机状态、程序地形、岸线波、透明海水、泡沫、湿沙、云层天空和景深后处理拆到多个 pass 中，形成可游走的海岸线演示。适合学习自然场景组织、海水折射和互动相机 buffer 状… | [doc](../../../01-深读源文档/逐篇分析/wt3XDj-Castaway.md) |
| #27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、… | [doc](../../../01-深读源文档/逐篇分析/3tfcRS-Liquid_in_glass.md) |

### 横向比较顺序

- 反射、折射与透明介质：15 个。先读 #148 Water / 2D 水波折射 shader、#271 simple refraction test / SDF 透明折射路径测试、#267 Cloudy crystal / CC0 云晶体 shader，比较 Fresnel 权重、反射源、折射路径、吸收/厚度、高光和环境贴图在不同复杂度下的取舍。
- SDF 表面查询与光线步进：8 个。先读 #831 Transparent Lattice / 透明晶格体积累积 shader、#822 Inside the torus / 从 torus 内壁观察的 gyroid raymarch、#171 Ray Marching Experiment n°35 / 贴图位移球体 raymarch 实验，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 反馈纹理与状态生命周期：4 个。先读 #277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass...、#430 Outrun The Rain / 雨中 synthwave 驾驶场景、#27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 解析射线求交：1 个。先读 #679 Ray Tracing - Primitives / ray-primitive intersection 函数库加...，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- 粒子状态、邻域与屏幕贡献：1 个。先读 #234 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader，比较状态变量打包、更新方程、边界条件、稳定性控制和可视化 pass 如何分离。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #271 simple refraction test / SDF 透明折射路径测试 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_refraction_internal_march_deep） | 一个 SDF 透明折射路径测试。它先 raymarch 到圆角盒外表面，用 refract 进入物体；进入后通过反向距离步进找到出口，再折射或全反射出去；路径还可能继续命中内部彩色结构、反射球/地面或 cubemap 环境。固定 6 段路… | [doc](../../../01-深读源文档/逐篇分析/flcSW2-simple_refraction_test.md) |

本章学习目标：掌握 IOR、反射/折射分流、内外法线和全反射。

## 本章技术分布

- Shader 数量：33
- 难度范围：2-5
- 角色结构：核心 13，参考 9，封顶 3，教程 3，进阶 3，案例 2
- 预览能力：完整可预览 29，视觉可预览 4
- 整理质量：初次深读 33，二次复查 31，二次审计候选 28

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 实体玻璃、内部追踪、Beer 吸收与色散 | 16 |
| 镜面反射、环境贴图与二次射线 | 11 |
| Buffer 管线、反馈初始化与状态生命周期 | 7 |
| 景深、CoC、Bokeh 与镜头采样 | 5 |
| 波面、海洋、水滴与水面光学 | 4 |
| 材质载荷、对象装配与复杂 Map 查询 | 4 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 4 |
| 多层透明、Alpha 顺序与薄表面合成 | 3 |
| 厚度、背光与次表面散射近似 | 3 |
| 扭曲、弯曲、位移与非严格距离场 | 3 |
| 屏幕空间扭曲、折射与法线偏移 | 3 |
| 球、平面、盒与解析最近命中 | 3 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 反射、折射与透明介质（15）

合并读法：这一组要把视角相关项放在首位：先看 Fresnel 权重，再看反射源、折射路径、吸收色和高光如何共同决定材质。 共享技术主要是 实体玻璃、内部追踪、Beer 吸收与色散、镜面反射、环境贴图与二次射线、多层透明、Alpha 顺序与薄表面合成。 本章目标仍然是：掌握 IOR、反射/折射分流、内外法线和全反射。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #148 Water / 2D 水波折射 shader | 2 | 教程 | 多方向 cosine 叠加是低成本水波高度场，参数少、速度快。；对程序高度函数做有限差分，可以不存 normal map 也获得折射方向。；折射效果的本质是“根据梯度偏移纹理坐标… |
| #271 simple refraction test / SDF 透明折射路径测试 | 3 | 教程 | SDF 透明体可以通过“外部 march + 内部反向 march”找到出射点。；refract 返回零向量时需要全反射 fallback，否则路径会断掉。；对透明物体，入口和出… |
| #267 Cloudy crystal / CC0 云晶体 shader | 4 | 核心 | 四次球体/超椭球能快速得到“圆角立方玻璃”外形，比 SDF marching 外壳更便宜。；外壳解析求交和内部体积 marching 可以分开写，结构清楚且易于替换内部内容。；透… |
| #944 marble / 玻璃弹珠 raymarch shader | 4 | 核心 | 透明材质要同时处理外壳命中、内部步进、反射和折射。；内部程序纹理可以用 warp 坐标控制，避免只贴在表面。；背景图案越明确，玻璃折射效果越容易被看出来。；cubemap 环境能… |
| #417 Spout / 折射水柱 raymarch 实验 | 4 | 核心 | 水流路径可以先用简单运动学定义，再在路径局部坐标里构造圆柱 SDF。；透明 SDF 需要双面追踪：进入表面、内部传播、离开表面，再采样背景。；Fresnel + Schlick … |
| #357 Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader | 4 | 案例 | 主体形状可以很简单，材质和噪声能承担大量视觉复杂度；薄盒、薄带、薄壳都适合做这种抽象材料。；使用折射方向的二次 march，可以用较低成本暗示材质厚度和内部吸收。；发光雾不一定要… |

### SDF 表面查询与光线步进（8）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 镜面反射、环境贴图与二次射线、距离场重复、格元实例化与局部坐标、扭曲、弯曲、位移与非严格距离场。 本章目标仍然是：掌握 IOR、反射/折射分流、内外法线和全反射。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #831 Transparent Lattice / 透明晶格体积累积 shader | 4 | 核心 | 透明结构可以用“阈值附近多层累积”代替复杂排序。；距离场重复和两套距离组合能快速构造复杂 lattice。；点光距离衰减、Fresnel 和镜面项叠加，可以让假透明更有体积感。；… |
| #822 Inside the torus / 从 torus 内壁观察的 gyroid raymarch | 3 | 核心 | length(vec2(baseDistance, patternField))-radius 可以把几何外形和程序纹理场融合成真实起伏。；gyroid 函数很适合给平滑曲面增加… |
| #171 Ray Marching Experiment n°35 / 贴图位移球体 raymarch 实验 | 3 | 核心 | 先用 2D shader 生成位移图，再把它反馈到 3D SDF，是快速升级旧效果的方法。；球体半径位移比完整复杂建模更简单，但仍能得到强烈体积感。；同时采样 reflectio… |
| #43 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射... | 4 | 核心 | 外层透明物和内层实体可分两个 SDF/map，先命中外层，再用 refract ray 查询内部。；多面体距离可用若干法向点积最大值快速构造。；发光网格背景与折射物体搭配，能清楚… |
| #319 Möbius balls / 结合 Möbius 带造型、环形球重复和 IBL 材质的 ra... | 3 | 核心 | Möbius 带可以通过“环形截面 + 半角旋转”构造。；atan + mod 的角度折叠适合绕轴复制球、柱、花瓣等结构。；SDF 场景里可以把距离和纹理坐标打包到 vec3(d… |
| #193 Abstract Glassy Field / 发热玻璃 blob 通道 | 4 | 进阶 | 三维正弦场取长度可以快速生成连续 blob 结构。；raymarch 中的接近度累积能廉价模拟内部发光。；相机路径与距离场共用同一 camPath，能避免穿模并引导镜头穿过结构。 |

### 反馈纹理与状态生命周期（4）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 Buffer 管线、反馈初始化与状态生命周期、闪电、极光、霓虹与发光能量线、实体玻璃、内部追踪、Beer 吸收与色散。 本章目标仍然是：掌握 IOR、反射/折射分流、内外法线和全反射。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass... | 4 | 核心 | 把激光路径的碰撞点存到数组，再把相邻点变成 capsule SDF，可以把 ray path 可视化到场景里。；每像素轻微扰动 IOR 并映射到 RGB，是低成本 chromat… |
| #430 Outrun The Rain / 雨中 synthwave 驾驶场景 | 4 | 核心 | 粒子状态可以塞进 buffer 第一行，屏幕其他区域保存 trail 场。；“经过旧水痕时寿命更长”能让雨滴自然并流，不需要复杂流体。；折射雨滴不必真正模拟水体，只要把屏幕法线反… |
| #27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 5 | 参考 | 交互物理状态可以和渲染结果共用一个 buffer，只要固定保留前几个 texel。；折射 marcher 要显式维护当前介质，不能只看最近 SDF。；refractFix 用全反… |
| #790 Castaway / 海滩与浅海完整场景 shader | 5 | 参考 | 状态 buffer 只写少量像素即可保存相机、自动漫游和交互控制。；岸线泡沫可以由水面高度和地形高度差驱动，比单纯噪声更稳定。；水下颜色可以拆成海床漫反射、caustics、ex… |

## 案例详解

### #202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例

- 原站：https://www.shadertoy.com/view/4tyXDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_refraction_fresnel）
- 技术标签：镜面反射、环境贴图与二次射线、实体玻璃、内部追踪、Beer 吸收与色散、球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

透明玻璃材质的反射折射与菲涅耳教学案例。它用 cubemap 作为环境、checkerboard 作为参照平面，主物体默认是玻璃球；相机光线命中玻璃后按 Fresnel 权重混合外部反射和内部折射路径，内部路径会多次反射并按距离累积吸收。适合作为透明材质光线追踪的入门范例。

**做法拆解**

### Pass 与数据流 这是单 Image pass 的解析几何 ray tracer。唯一外部输入是 iChannel0 cubemap，用来给玻璃的反射和折射提供高频环境参照；没有 feedback buffer，也没有随机路径累积。mainImage() 只负责 orbit camera、鼠标控制、4x4 jittered SSAA 和 gamma correction，透明材质光路全部发生在 RayTracePixelColor() 与 GetObjectInternalRayColor() 中。 | 阶段 | 输入 | 输出 | 教学重点 | |---|---|---|---| | Camera / SSAA | iMouse、iTime、fragCoord | 16 条 jittered camera rays | 相机和采样只是画面稳定性层，和玻璃光路可以分开读。 | | 外部场景求交 | camera ray、解析球/盒/平面 | 最近命中对象和法线 | 平台 checkerboard 与 cubemap 是折射调试背景，主物体由 OBJECT_TYPE 切换球、盒、宝石。 | | 表面第一次命中 | 外部 IOR、内部 IOR、表面法线 | 外部反射色 + 内部折射入口 | RayTracePixelColor() 先用 Fresnel 分配反射/透射，再把折射光线送进物体内部。 | | 内部 bounce | 内部 ray、MAX_RAY_BOUNCES、吸收系数 | 折射出射贡献 + 内部反射续传 | GetObjectInternalRayColor() 累计内部距离，按 Beer 吸收…

**独特亮点**

透明材质调试需要一个有高频参照的背景，checkerboard 和 cubemap 都能让折射扭曲变得可见。；Fresnel 应同时影响反射和透射权重；边缘视角反射更强，正视角透射更强。；全内反射可以自然来自折射率和入射角判断，不需要手工画亮边。；Beer absorption 应按光线在介质内走过的距离累积，不能只乘一个固定颜色。；单 Image pass 也可以做教育向 ray tracer，只要对象数量少、求交解析、反弹次数有限。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#839 Creation Stone / 透明蓝色宝石/水晶 shader、#271 simple refraction test / SDF 透明折射路径测试、#944 marble / 玻璃弹珠 raymarch shader、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader

**边界与注意**

- 这不是完整物理路径追踪；没有 rough refraction、色散、能量严格守恒、多光源重要性采样或真实 caustics。
- 主物体和棋盘都是解析几何，没有模型资源；真实复杂玻璃模型需要另外的 mesh/ray intersection 或 SDF 表达。
- 透明效果依赖 cubemap，缺少环境贴图时折射/反射会失去大量可读信息。

### #220 Mountains & Lakes / “可看见边界的水文模拟 diorama”

- 原站：https://www.shadertoy.com/view/7tSSDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/7tSSDD-Mountains_Lakes.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3_simulation）
- 技术标签：流体压力、散度、旋度与固定子步、Buffer 管线、反馈初始化与状态生命周期、波面、海洋、水滴与水面光学
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 9，texture 1；预览 完整可预览

**为什么读它**

Mountains & Lakes 是一个“可看见边界的水文模拟 diorama”。它把水流模型压缩在 256x256 高度图上，通过四方向 outflow 做湖泊和河流传播，再把模拟结果作为 heightfield 渲染。对知识库来说，它比普通山水图更适合作为“格点水流模拟 + 高度场渲染”的案例。

**做法拆解**

### 当前代码阅读 代码结构为 Common + 四个 buffer 模拟 + Image 渲染，复杂度为 high。Buffer A/C 存 terrain height + water depth，Buffer B/D 存四方向 outflow；Image 读取水位高度场并做盒体内的 terrain/water height tracing。 主要技术归类为：heightfield terrain、grid water simulation、outflow hydraulic model、ping-pong buffers、diorama rendering、box intersection、heightfield raymarching、mouse orbit camera、CC BY-NC-SA 3.0。 - GLSL 行数：502 - GLSL 字节数：13230 - 主要函数名：Render, Terrain, applyFog, boxIntersection, boxNoise, computeOutFlowDir, getHeight, getNormal, hash12, hash13, mainImage, readHeight, readOutFlow, rot, setCamera, terrainColor, undergroundColor, vignette - bufferReads: 12 - textureSamples: 2 - loops: 4 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 0 - ligh…

**独特亮点**

用 RGBA 存四方向 outflow，下一步用邻格反向通道累计 inflow，是网格水流模拟的直观结构。；terrain height 和 water depth 分开存，渲染时再组合成 terrain+water，便于分别算地面和水面。；在低分辨率模拟上每帧跑两轮 update，可以用较低成本获得更快的水流反馈。；把模拟结果限制在一个 box diorama 中，能避免无限地形渲染成本，同时更容易展示水位剖面。；鼠标 orbit camera 对教学很有用，可以从不同角度观察地形、水面和切面。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#790 Castaway / 海滩与浅海完整场景 shader、#234 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader、#769 Moana Water Shader / 可交互的体积水体 shader、#27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用时要保留非商业和相同方式共享限制。
- 模拟分辨率固定 256，水流是简化 outflow 模型，不含真实侵蚀、蒸发或复杂边界条件。
- 地形每 5 秒在 noise seed 间转场，会改变水流基础地貌；适合 demo，不是稳定地图。

### #234 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader

- 原站：https://www.shadertoy.com/view/csdfD2
- 深读：[doc](../../../01-深读源文档/逐篇分析/csdfD2-Anisotropic_surface_reconstruct.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_anisotropic_sph_surface_reconstruct）
- 技术标签：镜面反射、环境贴图与二次射线、状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 8，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

SPH 粒子各向异性液体重建 shader。它用多 buffer 保存粒子、密度、力和协方差，把每个粒子重建成沿局部协方差拉伸的椭球，再通过密度法线、折射、吸收和 cubemap 反射得到透明液体表面。

**做法拆解**

### 当前代码阅读 Common 里把 3D 体素网格切片编码到 2D buffer，定义 Particle、pack/unpack、密度核、压力、黏性、边界力和协方差结构。每个体素最多存两个聚类粒子，粒子位置、速度、质量被压进浮点 buffer，后续 pass 反复读写。 Buffer A 负责 advect 和 clusterize。它读取邻域粒子，按速度推进后落入当前 cell 的粒子会聚合进本 cell；如果只剩一个粒子还会 split 成两个，避免单点重建太稀。Buffer B 计算 SPH 密度，同时写一个体素中心密度用于表面采样。Buffer C 根据邻域密度施加压力、黏性和 spike force，再积分速度，并提供键盘控制的 emitter/void/旋转扰动。Buffer D 对粒子邻域做协方差矩阵，使用 SVD/polar 分解得到各向异性椭球的旋转和尺度。 Image pass 先在包围盒里步进 cell，TraceCell 把粒子协方差椭球当作可求交 ellipsoid。命中后再用密度场差分法线平滑表面法线，并用 GGX/Fresnel、反射、折射、Beer-Lambert 吸收和 cubemap 背景完成透明液体着色。TraceDensityMedium 还会在穿过密度等值面时改变折射方向，模拟介质内部折射。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、体素、网格遍历与离散空间。难度 5，定位：参考样本…

**独特亮点**

3D 模拟可以切片存进 2D buffer，用坐标映射函数统一读写。；每个 cell 存少量聚类粒子，比每像素只存一个粒子更适合维持密度。；先算协方差再把粒子渲染成椭球，是重建流体表面的有效近似。；密度场法线可以混合几何椭球法线，减少粒子感。；透明液体材质需要把反射、折射和 Beer-Lambert 吸收一起考虑。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...、#220 Mountains & Lakes / “可看见边界的水文模拟 diorama”、#790 Castaway / 海滩与浅海完整场景 shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例

**边界与注意**

- 作者原始描述也说明实现偏慢，当前本地预览属于视觉可看但性能压力较大的样本。
- 体素分辨率由屏幕分辨率推导，画面尺寸变化会改变模拟规模。
- 键盘交互会影响 emitter 和 void，但本批只做默认状态截图。

### #679 Ray Tracing - Primitives / ray-primitive intersection 函数库加...

- 原站：https://www.shadertoy.com/view/tl23Rm
- 深读：[doc](../../../01-深读源文档/逐篇分析/tl23Rm-Ray_Tracing_-_Primitives.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：景深、CoC、Bokeh 与镜头采样、球、平面、盒与解析最近命中、曲线、多项式与特殊隐式面求交、固定反弹路径追踪与材质散射
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示这些函数在真实 ray tracing 流程中的用法。

**做法拆解**

### 当前代码阅读 Common tab 是核心资产，收集了 ray-primitive intersection 例程：plane、sphere、box、capped cylinder、torus、capsule、capped cone、ellipsoid、rounded cone、triangle、sphere4、Goursat、rounded box 等。每个函数接收 ray origin/direction、距离范围和 normal 输出，返回区间内最近命中距离，未命中返回 MAX_DIST。 Buffer A 用这些函数搭场景。worldhit 逐个调用 intersection 并用 opU 保留最近物体，同时写 material id。render 最多追踪 12 段路径，按 Lambertian、metal、dielectric 三类材质选择漫反射、粗糙反射或折射，并使用随机采样、Fresnel、DOF 和逐帧累积。Image pass 只是把 buffer 的累计颜色除以样本数并做 tone mapping。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。 学习说明： 一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示…

**独特亮点**

这种条目应当归为“几何相交参考库”，训练价值在函数签名和边界处理。；解析相交和 SDF march 是两条不同路线，前者能给出精确距离和法线。；用 path tracer 可视化基础函数，比单独画法线/距离更容易暴露错误。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#267 Cloudy crystal / CC0 云晶体 shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#790 Castaway / 海滩与浅海完整场景 shader、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader

**边界与注意**

- 源码标注 MIT License，并注明大量例程来自 Inigo Quilez 的 intersectors 文章。
- 截图只是一帧累计结果，长时间运行会更干净。

### #839 Creation Stone / 透明蓝色宝石/水晶 shader

- 原站：https://www.shadertoy.com/view/XdcyDM
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdcyDM-Creation_Stone.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_creation_stone_density_feedback）
- 技术标签：镜面反射、环境贴图与二次射线、实体玻璃、内部追踪、Beer 吸收与色散、多层透明、Alpha 顺序与薄表面合成
- Pass/Input：pass buffer 1，image 1；input texture 2，buffer 1，cubemap 1；预览 完整可预览

**为什么读它**

Creation Stone 是一个透明蓝色宝石/水晶 shader。它先在 Buffer A raymarch 多面体外壳并缓存法线与距离，再在 Image pass 中折射进入内部密度场，混合 cubemap 反射、Fresnel、蓝色体积沉积和雪山式纹理。适合作为“宝石折射”“液态玻璃”“内部体积材质”的参考。

**做法拆解**

### 当前代码阅读 代码分成 Buffer A 和 Image 两层。Buffer A 负责容器形体 raymarching：用 hg_sdf 风格的 GDFVectors[19] 定义多面体/宝石切面，sdf(p) 对多组平面距离取最大值形成切割轮廓。Raymarch(Camera) 找到外表面，sdfNormal() 求法线，curv() 和 triplanar() 叠加微扰，最后把扰动后的法线放在 rgb，把命中距离放在 alpha。 Image pass 读取 Buffer A 的法线和距离后，执行透明介质渲染。FinalizeRaymarch(camera, bufA) 用 MEDIUM_ETA=.5757575 把视线折射进宝石内部，在固定步数里采样 density(p) 和 terrain(p)。这些函数通过 Worley、纹理噪声和 sine shaping 构建内部晶体沉积，近似出山体、雪线和浑浊层。Render() 再用 Fresnel 混合 cubemap 反射、折射体积色和内部沉积色。 这个实现的关键是把“外壳表面”和“内部介质”拆开。Buffer A 不直接给最终颜色，而是提供外壳交点、法线和厚度入口；Image 根据这份几何缓存做二次折射和内部采样。这样的结构比单 pass 玻璃球更适合做复杂宝石。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: cubemap 0681...785.png 系列<br>1: textur…

**独特亮点**

用 Buffer A 缓存外壳法线和距离，让 Image pass 专注折射和体积采样。；用多平面 GDF 组合快速得到宝石切割形体。；外部反射使用 cubemap，内部颜色用密度场积分，二者通过 Fresnel 权重合成。；在内部密度里混合 Worley、纹理噪声和分层高度函数，能做出“水晶里包着景观”的感觉。；法线可以带微扰后写入 buffer，使硬切面有更自然的局部纹理。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#944 marble / 玻璃弹珠 raymarch shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader、#790 Castaway / 海滩与浅海完整场景 shader

**边界与注意**

- 本地记录里没有看到明确许可字段；复用前仍应回看原 shader 页面和源码注释。
- 内部景观是 shader 密度场，不是可独立编辑的真实地形模型。
- 固定步数折射积分适合静态宝石，放到大场景或大量实例里成本会明显上升。

### #769 Moana Water Shader / 可交互的体积水体 shader

- 原站：https://www.shadertoy.com/view/wlsyzH
- 深读：[doc](../../../01-深读源文档/逐篇分析/wlsyzH-Moana_Water_Shader.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_moana_volumetric_water）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散、波面、海洋、水滴与水面光学、Diffuse、Specular、Rim 与经验补光、云、烟、雾的多尺度密度场
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

Moana Water Shader 是一个可交互的体积水体 shader。它用 SDF 水面入口、折射路径、Beer-Lambert 吸收、白浪泡沫、湿沙反射和云层天空组合出浅海泻湖效果，适合学习透明水体的完整渲染链路。

**做法拆解**

### 当前代码阅读 结构是 Buffer A 渲染整幅画面，Image pass 只把 Buffer A 拷贝到屏幕。Buffer A 里同时保存可交互水体参数：折射率 WaterIor、湍流 WaterTurbulence、吸收 WaterAbsorption 和 WaterColor。第 0 行前几个像素用来持久化这些参数，键盘可实时调节并编码/解码水色。 水面不是单纯高度图，而是 SDF 体积。QueryOceanDistanceField 把正弦大波、fbm 湍流和平面水位相加；QueryVolumetricDistanceField 再用球形体积和地面平面做平滑差集/并集，形成大片透明水体。IntersectVolumetric 先 sphere trace 找入口，再用二分细化边界。 Render 先求不透明场景的沙地、岩石和水面近似上界，再处理进入水体后的路径。第一次进入时计算水面法线、Fresnel、反射和折射；靠近地面时用 Voronoi/noise 生成 white water。水中 march 时使用 Beer-Lambert 吸收，根据步长累积水色、太阳光和近似阴影；离开水体时再处理内部反射或再次折射。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。 学习说明： Moana Water Shader 是一个可交互的体积水体 shader。它用 SDF 水面入口、…

**独特亮点**

把水体参数写进 buffer 像素，可以在纯 shader 环境里做持久化交互。；水面入口用 sphere trace，命中后用二分细化，能减少水面边缘跳动。；水体颜色主要来自路径长度上的吸收和散射，不只是表面贴色。；靠近岸边的 white water 可以由高度差、Voronoi 和噪声共同驱动。；湿沙可用低 roughness + Fresnel 天空反射增强真实感。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#790 Castaway / 海滩与浅海完整场景 shader、#220 Mountains & Lakes / “可看见边界的水文模拟 diorama”、#640 OCEAN ELEMENTAL / MIT 许可的水元素实体 shader、#357 Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader

**边界与注意**

- 主要逻辑集中在一个很长的 Buffer A，阅读和改写成本较高。
- keyboard 输入在本地 viewer 中属于 visual-only 支持，默认截图没有覆盖参数调节流程。
- SDF 水体是视觉近似，不是真实流体模拟。

### #790 Castaway / 海滩与浅海完整场景 shader

- 原站：https://www.shadertoy.com/view/wt3XDj
- 深读：[doc](../../../01-深读源文档/逐篇分析/wt3XDj-Castaway.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_castaway_coastal_scene）
- 技术标签：景深、CoC、Bokeh 与镜头采样、实体玻璃、内部追踪、Beer 吸收与色散、模块化 SDF 场景、材质 ID 与镜头组织、程序地形、LOD 与大尺度景观、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，texture 2，keyboard 1，musicstream 1；预览 视觉可预览

**为什么读它**

Castaway 是一个海滩与浅海完整场景 shader。它把相机状态、程序地形、岸线波、透明海水、泡沫、湿沙、云层天空和景深后处理拆到多个 pass 中，形成可游走的海岸线演示。适合学习自然场景组织、海水折射和互动相机 buffer 状态。

**做法拆解**

### 当前代码阅读 Common 提供相机、hash/noise、天空、地形高度和岩石/沙地采样。Buffer A 是状态 pass，只写 buffer 第一行：保存 CameraState、FlyCamState 和 WanderCamState。默认 WanderCam 会沿岸边游走、坐下/起身、轻微抖动镜头；按空格可切换 FlyCam，并用 WASD、鼠标和 Shift 控制移动。 Buffer C 是主渲染 pass。水面高度由 Water_GetWaves 多 octave 波形、GetShorelineWaves 岸线波和 terrain 高度共同决定。Map_Trace 在高度场中找地面或水面命中，Map_GetNormal 用高度差分求法线。天空来自 TraceSky 的天空渐变和云层采样，地形来自岩石纹理和程序细节。 命中水面时，代码计算水深相关的 extinction、折射到海床的位置、caustics、inscatter、foam map 和 Fresnel 反射。靠岸处泡沫会提高 roughness、降低透明度并扰动法线；命中沙地时根据水位历史和高度生成湿沙区域。Image pass 读取 Buffer C 的颜色和深度，按相机焦平面做圆形景深采样、暗角、曝光和 gamma。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。 学习说明： Castaway 是一个海滩与浅海完整场景 …

**独特亮点**

状态 buffer 只写少量像素即可保存相机、自动漫游和交互控制。；岸线泡沫可以由水面高度和地形高度差驱动，比单纯噪声更稳定。；水下颜色可以拆成海床漫反射、caustics、extinction 和 inscatter。；湿沙反射可由上一时刻水位高度估算，做出浪退后的高光。；主渲染 pass 输出深度，最终 pass 就能做景深和镜头后处理。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#357 Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader、#220 Mountains & Lakes / “可看见边界的水文模拟 diorama”、#769 Moana Water Shader / 可交互的体积水体 shader、#275 Refraction + post proc / 实时 SDF 折射和后处理示例

**边界与注意**

- SoundCloud 海浪声输入没有本地可解码镜像，但源码未采样该通道；当前预览的画面不依赖海浪声。
- 默认截图只覆盖 WanderCam，不覆盖 FlyCam 的键盘/鼠标交互。
- 水面是高度场加折射近似，不处理真正浪花粒子或飞溅。

### #27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...

- 原站：https://www.shadertoy.com/view/3tfcRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tfcRS-Liquid_in_glass.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：小游戏、规则系统与状态机、镜面反射、环境贴图与二次射线、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，image 1；input buffer 2，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、透明度和调试视图。

**做法拆解**

### Pass 与数据流 这篇是“玻璃容器与液体状态机”的最小核心案例。它和 Multiple Transparency 的区别很明确：这里没有保留反射/折射子树，也没有固定 ray stack；它沿一条 ray 前进，并维护当前 ray 正处在 air、glass 还是 water。教学重点是“介质状态和界面事件”，不是多透明对象的分支合成。 | Pass | 输入 | 输出 | 教学作用 | |---|---|---|---| | Buffer A | iChannel0 = Buffer A 上一帧、iChannel1 cubemap、iChannel2 keyboard、iMouse | 画面颜色，同时在前 5 个 texel 保存状态 | 读取/更新交互物理状态，构建容器/玻璃/水体 SDF，并在 march() 中维护 air/glass/water 介质状态。 | | Image | iChannel0 = Buffer A | 最终颜色 | 只复制 Buffer A，说明主体算法全部在 Buffer A。 | Buffer A 的数据流分两条线： 1. 状态线：readState() 从上一帧前 5 个 texel 读取容器位置 p、鼠标目标 q、液面法线/摆锤向量 v、角动量 L 和容器旋转四元数 pr；updateState() 用鼠标投影、简化 torque 和 slerp 更新它们；writeState() 把新状态写回同一批 texel。 2. 渲染线：相机 ray 进入 march()，先被变换到容器局部空间，再同时查询 sdfGlass() 和 sdfWater()；每遇到界面就根据…

**独特亮点**

交互物理状态可以和渲染结果共用一个 buffer，只要固定保留前几个 texel。；折射 marcher 要显式维护当前介质，不能只看最近 SDF。；refractFix 用全反射替代 GLSL refract 的零向量，能避免黑斑。；容器 SDF 和液体平面分离后，替换瓶子形状很容易。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#234 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader、#220 Mountains & Lakes / “可看见边界的水文模拟 diorama”、#790 Castaway / 海滩与浅海完整场景 shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例

**边界与注意**

- 液体只是 pendulum-like 平面晃动，不是真正流体模拟。
- 透明折射依赖 cubemap 背景，缺少真实场景物体的多次折射。
- 所有状态写在同一个 buffer，改分辨率、清空或采样器设置错误都会影响交互连续性。

### #562 IcePrimitives / 可调参数的 SDF 冰材质基元展示

- 原站：https://www.shadertoy.com/view/MscXzn
- 深读：[doc](../../../01-深读源文档/逐篇分析/MscXzn-IcePrimitives.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散、差分凹凸、Triplanar 与无 UV 纹理投影、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

一个可调参数的 SDF 冰材质基元展示。它把多种 raymarched primitives 组合在同一场景里，通过内部 sphere tracing、折射出口追踪、反射、三平面噪声法线和 slider UI 演示半透明冰块的近似渲染。

**做法拆解**

### Pass 与数据流 这篇是“透明 SDF 出口追踪”的锚点案例。它不像 DragonBall 那类一次 cubemap 折射，也不是完整路径追踪，而是把普通 SDF 表面命中继续扩展成一条介质内路径：先从外部 hit 冰表面，再折射进入物体内部，用同一个 SDF 反向解释距离找出射面，最后从出口折射/反射去采样地面或天空。 | Pass | 输入 | 输出 | 教学作用 | |---|---|---|---| | Buffer A | iChannel0 = Buffer A 自反馈、iMouse | iChannel2 里的 slider 状态和右上 UI | 在像素 (0,0) 保存四个交互参数：粗糙法线、等值面厚度、冰色/调试、折射率。 | | Image | iChannel0 噪声纹理、iChannel1 地面纹理、iChannel2 Buffer A | 最终冰基元展示 | 读取 slider，raymarch 多个 SDF 基元，命中外层冰后执行反射、入射折射、内部出口追踪、二次折射和近似吸收/散射合成。 | Image pass 的数据流可以按 6 步读： 1. processSliders() 从 Buffer A 的 (0,0) 读 sliderVal，映射为 ROUGHNESS、ISOVALUE、ICE_COLOR、REFRACTION_IDX。 2. TRACE_geometry() 调 sphereTracing(..., false)，在外部距离场中找第一个冰表面或地面。 3. renderIce() 在入口点叠加三平面噪声法线，得到粗糙冰面 normal。 4. 同一个入口点分…

**独特亮点**

对透明 SDF 物体，命中外表面后还需要向内部继续 march 找出口。；折射、反射和内部旅行距离混合，是冰材质可信度的关键。；slider buffer 很适合材质实验，能直接调 roughness、厚度、色彩和折射率。；三平面噪声法线可以让冰表面粗糙而不需要 UV。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#640 OCEAN ELEMENTAL / MIT 许可的水元素实体 shader、#839 Creation Stone / 透明蓝色宝石/水晶 shader、#769 Moana Water Shader / 可交互的体积水体 shader、#790 Castaway / 海滩与浅海完整场景 shader

**边界与注意**

- 源码标注 Creative Commons Non-commercial (NC) license。
- 作者也说明散射/消光是粗略近似，不是严格物理模型。
- UI slider 状态会影响外观，本地截图只是默认参数。

### #579 [SH18] The Eye / 程序化眼部特写

- 原站：https://www.shadertoy.com/view/MsKBDG
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsKBDG-_SH18_The_Eye.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：镜面反射、环境贴图与二次射线
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 1，cubemap 1；预览 完整可预览

**为什么读它**

一个程序化眼部特写。它用 SDF 拼出脸部和眼球结构，用折射 raymarch 找虹膜位置，再叠加虹膜噪声、血丝、皮肤 bump、环境反射、眨眼动画和后期色差，形成接近写实的单眼近景。

**做法拆解**

### 当前代码阅读 Buffer A 是完整主体渲染。Scene 用 Sphere、Box、UnionSoft、SubstractRound 拼出脸部、眼眶、眼睑、眉骨、面颊和眼球；EyelidCutSDF 控制眼睑开口，EyeballSDF 加眼球和角膜隆起，IrisScene 专门用于虹膜折射后的二次 march。CastRay march 外部形体，命中眼球后如果落在虹膜区域，会用 refract 得到折射方向并用 CastIrisRay 找到虹膜 UV。 材质层也很细：IrisTexture 用噪声做放射状虹膜纹理，VeinTexture 多次旋转线段制造血丝，SkinHeight 把皮肤和石化纹理混合成 bump，EnvBRDFApprox 加移动端 PBR 近似和 cubemap 反射。时间轴里有眼球转动、眨眼、镜头推进、石化 fade。Image pass 只做色差、vignette 和 gamma。 ### 教学拆解建议 - 标签建议：程序眼睛、解剖式 SDF、角膜折射、虹膜二次 march、皮肤材质 mask、多 pass 后期。 - 教学中应拆成三层图：几何 SDF 层、眼球折射层、材质/后期层。 - 资源依赖需要保留：噪声纹理、皮肤/石化纹理、cubemap 对最终质感影响很大。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：综合案例。 学习说明： 一个程序…

**独特亮点**

写实眼睛要分清几何层：眼白/角膜、虹膜凹面、眼睑切口、眼角和皮肤。；虹膜不只是贴色，折射后的二次 raymarch 能显著提升湿润深度。；表情动画可以由少量全局参数驱动 SDF 组合，而不是逐点手调。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#944 marble / 玻璃弹珠 raymarch shader、#234 Anisotropic surface reconstruct / SPH 粒子各向异性液体重建 shader、#839 Creation Stone / 透明蓝色宝石/水晶 shader

**边界与注意**

- 依赖噪声纹理、石材/皮肤纹理和 cubemap。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #640 OCEAN ELEMENTAL / MIT 许可的水元素实体 shader

- 原站：https://www.shadertoy.com/view/NdS3zK
- 深读：[doc](../../../01-深读源文档/逐篇分析/NdS3zK-OCEAN_ELEMENTAL.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_limited_water_elemental）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，cubemap 1；预览 完整可预览

**为什么读它**

一个 MIT 许可的水元素实体 shader。它用 SDF 圆锥和球体拼出人形水体轮廓，再叠加波浪位移、三平面细节法线、PBR 反射、折射吸收和 Henyey-Greenstein 体散射，表现半透明水构成的角色。

**做法拆解**

### 当前代码阅读 源码实际是一个高复杂度水体角色/实体 shader。getSDF 用 sphere、round cone、smooth min/subtraction 拼出上背、头、胸肩、下身、底部、手臂和拳头，再根据高度加入波浪位移，形成由水构成的“elemental”轮廓。Buffer A 负责追踪鼠标、分辨率变化和相机位置；Buffer B 生成 Perlin fBM 高度与 Worley 控制纹理，供水面细节和三平面纹理使用。 Image pass 的渲染不只是透明水壳。它有 getDetailNormal、Pixar ONB、GGX/Smith/Fresnel 组成的 PBR 反射模型，还用折射、参与介质密度、水色吸收和 HenyeyGreenstein 相函数估计水内部散射。HQ_LIGHT 可开启额外的光路深度 march 来改善光照贡献。也就是说，它的核心价值是 SDF 水体角色、折射/吸收、表面波纹和体散射的组合。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、半透明、次表面散射与有机材质、PBR、BRDF、粗糙度与金属度。难度 5，定位：综合案例。 学习说明： 一个 MIT 许可的水元素实体 shader。它用 SDF 圆锥和球体拼出人形水体轮廓，再叠加波浪位移、三平面细节法线、PBR 反射、折射吸收和 Henyey-Greenstein 体散射，表现半透明水构成的角色。 学习要点： - 角色轮廓可以由少量 round cone 与 sphere 平滑并集构成，再靠材质补充复杂度；这里的…

**独特亮点**

角色轮廓可以由少量 round cone 与 sphere 平滑并集构成，再靠材质补充复杂度。；水体材质需要同时处理表面 PBR、折射路径、吸收颜色和参与介质散射。；AABB 测试可提前跳过身体各部位的 SDF 计算，降低复杂角色成本。；细节噪声通过三平面采样附着到 SDF 表面，能避免明显 UV 接缝。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#790 Castaway / 海滩与浅海完整场景 shader、#769 Moana Water Shader / 可交互的体积水体 shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#839 Creation Stone / 透明蓝色宝石/水晶 shader

**边界与注意**

- 本地历史预览白屏，需在当前 cubemap/buffer 支持下重新导出有效截图。
- 源码是 MIT 类许可，使用时需要保留版权和许可声明。
- 这份记录的视觉结论主要来自代码结构，不来自可靠本地截图。

### #267 Cloudy crystal / CC0 云晶体 shader

- 原站：https://www.shadertoy.com/view/fdlSDl
- 深读：[doc](../../../01-深读源文档/逐篇分析/fdlSDl-Cloudy_crystal.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_crystal）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散、球、平面、盒与解析最近命中、多层透明、Alpha 顺序与薄表面合成、曲线、多项式与特殊隐式面求交
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

CC0 云晶体 shader。它用四次球体解析求交生成圆角玻璃晶体外壳，用折射 ray 在内部 marble fractal 密度场中 marching 出青蓝/洋红云团，再叠加 sky reflection、Fresnel、高光和后处理。

**做法拆解**

### 当前代码阅读 这是 single image pass。核心是一个四次超球体/rounded crystal 的解析求交，加上内部 marble fractal 的体积 marching。 关键路径： - raySphere4() 解析求四次球体外表面交点；iraySphere4() 通过反向外交点求内部离开点。 - sphere4Normal(pos) 用 pos^3 得到四次球体法线，使外形呈圆角立方而非普通球。 - skyColor() 提供天空、太阳高光、地面网格和假软阴影，是反射/折射的环境来源。 - marble_df(p) 来自 marble fractal 思路：反复做 scale*abs(p)/dot(p,p)-scale、复数平方和轴轮换，积累内部密度。 - marble_march(ro,rd,tminmax) 在晶体内部区间积分 marble_df，把密度转成青蓝/洋红/亮点颜色。 - render() 先求外壳交点，计算法线、折射 ray 和反射 ray；内部颜色来自 render1(pos,refr)，外壳高光来自 Fresnel、sky reflection 和 specular。 - postProcess() 做 gamma、对比度、轻微去饱和反向混合和暗角。 这个样本适合学习“解析壳体 + 内部体积/分形”的组合：外表面负责玻璃形状和 Fresnel，内部 marching 负责云状内容。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image |…

**独特亮点**

四次球体/超椭球能快速得到“圆角立方玻璃”外形，比 SDF marching 外壳更便宜。；外壳解析求交和内部体积 marching 可以分开写，结构清楚且易于替换内部内容。；透明晶体的观感来自 Fresnel reflection、内部发光密度、地面/天空环境三者叠加。；CC0 样本适合提炼成内部知识库的基础代码参考。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#944 marble / 玻璃弹珠 raymarch shader、#839 Creation Stone / 透明蓝色宝石/水晶 shader、#790 Castaway / 海滩与浅海完整场景 shader、#357 Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader

**边界与注意**

- 虽然源码声明 CC0，内部 marble fractal 灵感来自另一个 shader，复用时仍建议保留来源说明。
- 这是风格化折射，refrIndex 小于 1 的设定服务视觉，不是物理玻璃参数。
- 内部体积没有真实光传输或阴影，只是沿折射 ray 累积彩色密度。

### #275 Refraction + post proc / 实时 SDF 折射和后处理示例

- 原站：https://www.shadertoy.com/view/flGyDd
- 深读：[doc](../../../01-深读源文档/逐篇分析/flGyDd-Refraction_post_proc.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散、Buffer 管线、反馈初始化与状态生命周期、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass buffer 2，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个实时 SDF 折射和后处理示例。它用有限 bounce、内外侧 marching、Fresnel、Beer 吸收和 bloom，把简单 torus/球体做成玻璃感强的画面。

**做法拆解**

### Pass 与数据流 这篇是 IcePrimitives 之后的紧凑变体：它没有 slider，也不展示很多基元，而是用很少的代码把“透明 SDF 内外状态机 + 后处理 glow”拆成三个 pass。学习时要把玻璃主体和 bloom 分开看，主体的折射来自 Buffer A，画面高级感很大一部分来自 Buffer B 的模糊扩散和 Image pass 的 ACES/sRGB。 | Pass | 输入 | 输出 | 教学作用 | |---|---|---|---| | Buffer A | 无外部纹理 | 透明 torus/球体的 raw HDR color | df() 组合几何并写 g_mat/g_beer，render() 用最多 6 次 bounce 维护 inside/outside、反射、折射和 Beer 吸收。 | | Buffer B | iChannel0 = Buffer A、iChannel1 = Buffer B | bloom/blur 后的 HDR color | dblur() 用 30 次旋转采样扩散高亮，形成折射体周围的光晕。 | | Image | iChannel0 = Buffer B | 最终 LDR color | aces_approx() 压缩 HDR，再做 sRGB 输出。 | Buffer A 的数据流是：相机 ray -> render() -> 当前是否在介质内 -> 带 dfactor 的 raymarch -> 命中点材质副作用 g_mat/g_beer -> Fresnel/反射/折射 -> 如果在内部就按行进距离 Beer 衰减 -> 更新 r…

**独特亮点**

折射 SDF 需要显式记录光线是否在物体内部，并反转 distance marching 方向。；Beer 吸收可以只按内部行进距离指数衰减，成本低但能明显增加玻璃厚度感。；主渲染和 bloom 分 pass 写，Image pass 只做 tonemap，结构清晰且便于调试。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#790 Castaway / 海滩与浅海完整场景 shader、#277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass...、#417 Spout / 折射水柱 raymarch 实验、#807 prism liquid / 透明棱镜与液滴的 raymarch 小品

**边界与注意**

- 反射/折射选择是实时近似，不是能量严格守恒的路径追踪。
- 场景几何少，主要价值在折射流程和后处理，而不是复杂建模。

### #277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass...

- 原站：https://www.shadertoy.com/view/fljGWV
- 深读：[doc](../../../01-深读源文档/逐篇分析/fljGWV-Refractive_Index.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_feedback_refraction）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散、Buffer 管线、反馈初始化与状态生命周期、闪电、极光、霓虹与发光能量线
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Refractive Index 是一个“先追激光路径，再从相机看折射场”的小型 multipass 折射样本。它用随机 IOR 近似色散，用 capsule SDF 表示激光线段，用上一帧反馈稳定噪声。适合作为折射、色散、体积光和 feedback denoise 的学习条目。

**做法拆解**

### 当前代码阅读 代码结构为 self-feedback Buffer A + Image，复杂度为 medium。Buffer A 先追踪激光在折射几何中的碰撞点和方向，再把激光线段加入场景 SDF 并从摄像机 raymarch，最后混合上一帧；Image 做 smoothstep 和 gamma。 主要技术归类为：SDF raymarching、refraction/reflection fallback、chromatic aberration by per-pixel IOR、laser path accumulation、capsule SDF light beams、temporal feedback denoising。 - GLSL 行数：208 - GLSL 字节数：5269 - 主要函数名：box, caps, map, map2, rnd, rot, mainImage - bufferReads: 0 - textureSamples: 2 - loops: 4 - noiseMentions: 3 - raymarchMentions: 1 - sdfMentions: 15 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buffe…

**独特亮点**

把激光路径的碰撞点存到数组，再把相邻点变成 capsule SDF，可以把 ray path 可视化到场景里。；每像素轻微扰动 IOR 并映射到 RGB，是低成本 chromatic aberration / dispersion 方法。；refract 失败时 fallback 到 reflect，能避免全反射导致路径中断。；对 noisy raymarch 结果与上一帧混合，是 live coding 场景中很实用的稳定办法。；将重计算留在 Buffer A，Image pass 只做 tone/gamma，结构简单清晰。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#275 Refraction + post proc / 实时 SDF 折射和后处理示例、#790 Castaway / 海滩与浅海完整场景 shader、#807 prism liquid / 透明棱镜与液滴的 raymarch 小品、#430 Outrun The Rain / 雨中 synthwave 驾驶场景

**边界与注意**

- IOR 按像素随机，不是物理准确的材料色散；视觉上有效但不是严格光学模型。
- 激光最多记录 10 个点，复杂几何内的多次反射/折射会被截断。
- 反馈混合会造成拖影，适合风格化画面，不适合精准瞬态模拟。

### #343 Kelp Forest / 程序化水下生态 raymarch 场景

- 原站：https://www.shadertoy.com/view/llcSz8
- 深读：[doc](../../../01-深读源文档/逐篇分析/llcSz8-Kelp_Forest.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：厚度、背光与次表面散射近似、扭曲、弯曲、位移与非严格距离场、Hash、伪随机与采样序列、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个程序化水下生态 raymarch 场景。它用重复 cell 随机放置鱼、海带和气泡，并通过 SkipCell 跳过空 cell 降低成本，再用水下背景、caustics、SSS/fresnel 和 fog 塑造海带森林的蓝色体积感。

**做法拆解**

### 当前代码阅读 单 Image pass，带 musicstream 输入但本地截图仍能渲染画面。代码可开关 FISH_ONLY、KELP、BUBBLES。场景对象用 SDF/距离估计组合：Fish 用 scale sphere、round box、fin/tail/eye 等局部距离塑形；Kelp 用重复 cell 和 twist/sway 做海带；SmallBubbles 用重复格和带噪球体生成气泡。 map(p, rd) 是重点：对鱼、海带、气泡分别用 Repeat 空间分块，并根据 hash 决定当前 cell 是否真正有对象；如果没有对象，用 SkipCell 直接跳到下一个 cell，避免在空格中细 march。castRay 最多 MAX_STEPS，render 根据 material id 选择 FishMaterial、BubbleMaterial、KelpMaterial。背景由 background 给出水下渐变和 god rays，WaterSurface 做水面扰动，Caustics 给鱼和海带补光，最后加 fog 混向蓝色水体。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、音频、鼠标、键盘与交互控制。难度 5，定位：参考样本。 学习说明： 一个程序化水下生态 raymarch 场景。它用重复 cell 随机放置鱼、海带和气泡，并通过 SkipCell 跳过空 cell 降低成本，再用水下背景、caustics、SSS/fresnel 和 fog 塑造…

**独特亮点**

大量重复对象不要逐步 march 空区域，cell 为空时直接 SkipCell。；水下场景的可信度很大程度来自背景梯度、god rays、caustics 和 fog。；鱼类材质可以把 body/fin/eye 的距离辅助量保存在自定义 de 结构里。；用宏开关拆鱼、海带、气泡，方便性能调试和素材学习。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#790 Castaway / 海滩与浅海完整场景 shader、#357 Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader、#430 Outrun The Rain / 雨中 synthwave 驾驶场景、#220 Mountains & Lakes / “可看见边界的水文模拟 diorama”

**边界与注意**

- 作者说明完整效果很重，全屏会压垮高端老显卡。
- musicstream 输入没有成为当前截图重点，本地预览可能缺少原始音频响应。
- 角色和海带建模参数多，改造成通用海洋生态系统需要模块化重写。

### #831 Transparent Lattice / 透明晶格体积累积 shader

- 原站：https://www.shadertoy.com/view/Xd3SDs
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xd3SDs-Transparent_Lattice.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_transparent_lattice）
- 技术标签：Shaping、阈值、Mask 与图层混合、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个透明晶格体积累积 shader。它用重复 SDF 生成方管 lattice，但渲染时不只取最近命中，而是在沿 ray 靠近表面的多个层次上累积点光、Fresnel 和高光，形成玻璃迷宫般的半透明厚度。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的透明体积累积。map(p) 构造重复 lattice：先把空间按 3 单位重复，使用 min(max(...)) 得到三向方管状结构；再按 4/3 尺度重复第二组细小对象，最后把两组距离用 max(abs(c.x), abs(c.y)) 与 length(c) 混合成透明晶格的距离场。 渲染不是传统“命中一次表面后着色”，而是在 raymarch 中靠近表面阈值时累积颜色。循环最多 64 步，达到 31 层、亮度足够或距离过远时退出。每次 abs(d) 小于阈值附近，就计算近似法线、点光方向、漫反射、镜面、Fresnel 和距离衰减，并把这层透明表面的贡献加到 col。步进使用 max(abs(d)*.75, thD*.25)，不会严格收敛到表面，而是保持穿透式采样。 最后根据距离做雾化，再混入偏暖 vignette 和方向相关的颜色扰动，输出 sqrt(clamp(col))。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | ### 教学拆解建议 - 把 map() 的两层重复结构画成示意图。 - 做一版显示 layer count 的调试输出，解释透明厚度来自哪里。 - 与透明 cube field、玻璃材质、体积 fog 类条目建立对比。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：空间重复、镜像…

**独特亮点**

透明结构可以用“阈值附近多层累积”代替复杂排序。；距离场重复和两套距离组合能快速构造复杂 lattice。；点光距离衰减、Fresnel 和镜面项叠加，可以让假透明更有体积感。；对 ray 起点加入少量 jitter 可缓解层状 banding。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#343 Kelp Forest / 程序化水下生态 raymarch 场景、#839 Creation Stone / 透明蓝色宝石/水晶 shader、#769 Moana Water Shader / 可交互的体积水体 shader、#562 IcePrimitives / 可调参数的 SDF 冰材质基元展示

**边界与注意**

- 作者已说明物理性不强，透明度、光照和深度排序都是视觉近似。
- 没有真实折射或多重反射，只有表面累积高光。
- 阈值、步长和层数互相耦合，改参数容易出 banding 或过曝。

### #905 Frozen Barrens / 多 pass 科幻冰原 shader

- 原站：https://www.shadertoy.com/view/XltGRX
- 深读：[doc](../../../01-深读源文档/逐篇分析/XltGRX-Frozen_Barrens.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：卷积、模糊、Bloom 与邻域核、差分凹凸、Triplanar 与无 UV 纹理投影、星空、星云、行星与弯曲射线路径
- Pass/Input：pass buffer 4，image 1；input buffer 5，texture 4；预览 完整可预览

**为什么读它**

一个多 pass 科幻冰原 shader。它用高度场生成雪地，用重复 SDF 冰板构成外星荒原结构，再结合 PBR 反射折射、体积雾、星空天体和 bloom 后期渲染出寒冷的异星地表。

**做法拆解**

### 当前代码阅读 Buffer A 是主场景。Terrain 生成起伏雪地高度，Scene 把地形距离与重复布置的冰柱/冰板几何合并。CastRay 做地形和冰结构的距离场求交，命中后根据位置、法线、反射方向和 PBR helper 计算雪、冰、环境反射与折射。Sky 绘制大天体、星空、太阳和远景颜色，VolumetricFog 沿视线叠加低空雾，让冰原远处融入天光。 后期由 Bloom downsample、水平/垂直 blur 和 Image pass 的 ACES/vignette 完成。源码还提供 FREE_CAMERA，默认镜头是作者预设路径，取消注释后可用鼠标自由看场景。 ### 教学拆解建议 - 教学书中拆到“冰雪材质”“外星地形”“多通道后期”三个索引入口。 - 可补 Buffer A/B/C/D/Image 的数据流图，说明 bloom 在四分之一分辨率上的代价控制。 - 前端标签建议补 icy-terrain、sdf-crystals、triplanar-ice-material、volumetric-fog、multi-pass-bloom。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。 学习说明： 一个多 pass 科幻冰原 shader。它用高度场生成雪地，用重复 SDF 冰板构成外星荒原结构，再结合 PBR 反射折射、体积雾、星空天体和 bloom 后期渲染出寒冷的…

**独特亮点**

冰雪场景可以把地形高度场和重复 SDF 晶体组合起来，快速建立尺度感。；冰材质需要同时考虑反射、折射和法线扰动，单纯蓝色 diffuse 不够。；低空体积雾能隐藏地形远端的简化，并增强寒冷氛围。；Bloom 与 ACES tone mapping 让高亮冰缘和太阳更自然。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#790 Castaway / 海滩与浅海完整场景 shader、#640 OCEAN ELEMENTAL / MIT 许可的水元素实体 shader、#562 IcePrimitives / 可调参数的 SDF 冰材质基元展示、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 本地截图只验证默认相机，未测试 FREE_CAMERA。
- 分类时应同时标注 icy terrain、alien planet、SDF crystals、multi-pass bloom。

### #43 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射...

- 原站：https://www.shadertoy.com/view/4d3GW7
- 深读：[doc](../../../01-深读源文档/逐篇分析/4d3GW7-2015_12_12.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个折射实验：透明 icosahedron 外壳先折射视线，折射 ray 再命中内部旋转球/盒。背景是发光网格和调色天空，外壳与内部实体都用镜面高光增强玻璃感。

**做法拆解**

### Pass 与数据流 单 Image pass，源码像 glslify 打包结果，函数名带 hash 后缀。它拆了两个距离场：mapRefract 是一个透明 icosahedral 外壳，mapSolid 是内部随时间旋转的球/盒混合体。两个对象分别有 ray intersection 和 normal 函数。 mapRefract 用 10 个方向向量的最大绝对点积构造 icosahedron 距离。主函数先用 orbit camera 追踪外壳命中点，算外壳 normal 后用 refract(rd,nor,0.97) 得到折射光线，再沿折射光线 raymarch 内部 mapSolid。如果击中内部实体，就用两盏灯、Cook-Torrance specular 和 diffuse 着色；否则采样 bg。 背景 bg 用 palette 和随机噪声做天空色，并与地面平面交点生成发光网格。最终还把外壳表面本身的 Cook-Torrance 高光叠加到颜色上，再做 vignette 和 RGB smoothstep 分级。 ### 核心函数与带注释代码 - 画出外壳命中点、法线、入射 ray、折射 ray、内部命中的流程图。 - 和真实玻璃/多次折射案例对比，标注它省略了出射和全反射。 - 把 glslify hash 名称还原成语义伪代码，降低阅读门槛。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。…

**独特亮点**

外层透明物和内层实体可分两个 SDF/map，先命中外层，再用 refract ray 查询内部。；多面体距离可用若干法向点积最大值快速构造。；发光网格背景与折射物体搭配，能清楚显示折射方向变化。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#944 marble / 玻璃弹珠 raymarch shader、#769 Moana Water Shader / 可交互的体积水体 shader、#277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass...、#807 prism liquid / 透明棱镜与液滴的 raymarch 小品

**边界与注意**

- 只做单次折射，没有真正处理出射点、全反射和多层介质。
- glslify 展开后的 hash 函数名可读性差，手工维护不友好。
- 作者描述也说明准确性/美学仍有改进空间。

### #106 Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现

- 原站：https://www.shadertoy.com/view/4ljXDy
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ljXDy-Rain_Screen.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：2 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：屏幕空间扭曲、折射与法线偏移、差分凹凸、Triplanar 与无 UV 纹理投影、波面、海洋、水滴与水面光学
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Rain Screen 可作为“背景纹理折射类雨窗”的最小实现。复刻时只需要一张背景图、droplet height function 和法线差分；无需 buffer、物理水流或真实粒子系统。

**做法拆解**

### 当前代码阅读 代码结构是单 image pass 的程序化雨滴法线折射，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：109 - GLSL 字节数：3095 - 主要函数名：blob_noise, blob_noise_normal, blob_noises, blob_noises_normal, drop, grid_noise, hash, mainImage - bufferReads: 0 - textureSamples: 3 - loops: 4 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/8de3a3924cb95bd0e95a443fff0326c869f9d4979cd1d5b6e94e2a01f5be53e9.jpg | 0:4dfGRr | 核心链路： - grid_noise 把空间分格，遍历当前…

**独特亮点**

用邻格 hash 生成 droplet center，比显式维护大量水滴粒子便宜很多。；blob_noise 把距离转为圆滑高度凸起，适合做湿玻璃上的局部水滴。；多层不同尺度和下落速度的 blob noise 能模拟大小水滴叠加和下滑感。；高度场中心差分得到法线后偏移背景 UV，是雨窗折射最直接的做法。；单 pass 纹理折射适合做前端背景滤镜或 post effect 原型。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#148 Water / 2D 水波折射 shader、#220 Mountains & Lakes / “可看见边界的水文模拟 diorama”、#769 Moana Water Shader / 可交互的体积水体 shader、#562 IcePrimitives / 可调参数的 SDF 冰材质基元展示

**边界与注意**

- 依赖外部背景 texture；没有背景图时只剩折射采样逻辑，视觉信息会很弱。
- 水滴没有真实合并、拖尾和表面张力，只是噪声高度场近似。
- 只有折射，没有玻璃反射、焦散或景深；要做高级雨窗还需增加 streak、blur 和高光。

### #271 simple refraction test / SDF 透明折射路径测试

- 原站：https://www.shadertoy.com/view/flcSW2
- 深读：[doc](../../../01-深读源文档/逐篇分析/flcSW2-simple_refraction_test.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sdf_refraction_internal_march_deep）
- 技术标签：镜面反射、环境贴图与二次射线、实体玻璃、内部追踪、Beer 吸收与色散
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个 SDF 透明折射路径测试。它先 raymarch 到圆角盒外表面，用 refract 进入物体；进入后通过反向距离步进找到出口，再折射或全反射出去；路径还可能继续命中内部彩色结构、反射球/地面或 cubemap 环境。固定 6 段路径让画面呈现玻璃、镜面和内部折射混合的效果。 在学习地图里，它是“玻璃不是只算一个法线高光”的案例。它展示了 SDF 透明材质最基本的路径组织：外部 march、内部 march、出口法线、IOR、全反射、环境采样。

**做法拆解**

### 当前代码阅读 基础 SDF 包括圆角盒 sdRoundBox、普通盒 sdBox 和 opSmoothUnion。GetDist 返回一个 Hit 结构： d 是距离，obj 是对象类型，id 是重复单元标识。对象 id 的使用很重要：obj==0 代表主透明圆角盒壳体，obj==1 代表盒体内部/附近的彩色重复小结构，obj==3 代表反射球、边界和地面一类环境几何。 主圆角盒会随时间在 xz、xy、yz 三个平面旋转。随后代码在盒体附近构造 repeated cell： 这些重复单元生成球/盒之间 morph 的小结构，并通过 max(d+.01, s2)、d=max(d,-s2+.08) 等布尔操作在透明盒和内部结构之间制造孔洞、切割和壳层感。id 后面用于给内部物体上动态颜色。 RayMarch 有一个很特别的参数 direction： 普通外部 raymarch 用 direction=1.；当射线进入透明体内部后，代码用 direction=-1.，相当于沿负距离场方向 march，寻找从内部走到另一侧表面的出口。这个技巧是本 shader 最值得学习的部分。 主循环最多允许 6 次路径段： 命中 obj==0 时，代码执行折射进入透明体： 这段完整表达了透明 SDF 的基本路径：表面法线 n 折射入射线；从稍微向内偏移的位置开始，在体内反向 march 到出口；出口法线取反；再按 IOR 折射出去；如果发生全内反射，refract 返回零向量，就用 reflect 兜底。 命中 obj==1 时，代码给内部小结构上色并结束路径。颜色由 sin((vec3(.54,.3,.7)+h.id)*T)…

**独特亮点**

SDF 透明体可以通过“外部 march + 内部反向 march”找到出射点。；refract 返回零向量时需要全反射 fallback，否则路径会断掉。；对透明物体，入口和出口法线方向必须分别处理，出口通常要取反。；固定小次数路径循环可以在实时 shader 里近似多次反射/折射。；Cubemap 是透明材质最直接的环境来源，资源绑定质量会显著影响观感。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#944 marble / 玻璃弹珠 raymarch shader、#839 Creation Stone / 透明蓝色宝石/水晶 shader、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader

**边界与注意**

- 这不是物理路径追踪；没有 Beer-Lambert 吸收、色散、真实能量守恒或随机采样。
- 对象 id 和布尔结构较实验化，可读性不如教学最小例子。
- 固定 6 次路径可能仍然漏掉复杂内部反射，也可能在某些角度出现数值瑕疵。

### #417 Spout / 折射水柱 raymarch 实验

- 原站：https://www.shadertoy.com/view/lsXGzH
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsXGzH-Spout.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_transparent_sdf_spout_refraction_quality）
- 技术标签：扭曲、弯曲、位移与非严格距离场、实体玻璃、内部追踪、Beer 吸收与色散、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个折射水柱 raymarch 实验。它用 SDF 建出砖墙、管口、地面水槽和由运动学抛物线变形的透明水流，再用反射、双面折射、Fresnel、吸收、阴影和 AO 让水柱扭曲并反射周围环境。

**做法拆解**

### Pass 与数据流 Spout 是透明 SDF 出口追踪路线里的高阶应用案例。它只有一个 Image pass，但这个 pass 同时完成场景建模、透明水柱求交、反射/折射、局部光照、阴影、AO 和雾。教学时要先把它从“喷泉/粒子”误解中拿出来：源码没有粒子系统，水柱是一个沿抛物线运动学路径变形的连续 SDF 管状体。 | Pass | 输入 | 输出 | 教学作用 | |---|---|---|---| | Image | iChannel0 砖墙/地面纹理 | 最终水柱场景 | GetDistanceScene() 构建墙、地面、水槽、管口和水体；主 ray 先用 kTransparency 命中水面，再在 GetTransmission() 里用 kInverseTransparency 找背面出口。 | 核心数据流： 1. GetDistanceScene(vPos, fTransparentScale) 同时返回场景距离和材质 ID。砖墙、管口、地面是普通不透明 SDF，水柱和沟槽水面是透明 SDF。 2. 水柱先把世界点移动到管口局部空间，再用 t = x / velocity 和 s = 0.5 * a * t * t 把局部圆柱弯成下落水流。 3. 主 ray 用 Raymarch(..., kTransparency) 命中透明前表面；GetObjectMaterial() 发现 kMaterialIdWater 后启用透射。 4. GetTransmission() 先用 refract() 进入水体，再用 Raymarch(..., kInverseTransparency) 找背面出…

**独特亮点**

水流路径可以先用简单运动学定义，再在路径局部坐标里构造圆柱 SDF。；透明 SDF 需要双面追踪：进入表面、内部传播、离开表面，再采样背景。；Fresnel + Schlick + 吸收距离是做水/玻璃质感的核心组合。；GetSceneColourPrimary/Secondary 分层很适合递归反射/折射结构。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#275 Refraction + post proc / 实时 SDF 折射和后处理示例、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#790 Castaway / 海滩与浅海完整场景 shader、#944 marble / 玻璃弹珠 raymarch shader

**边界与注意**

- 水柱不是流体模拟，形状主要来自抛物线轨迹和噪声扰动。
- 透明折射成本较高，低质量宏会明显影响结果。
- 砖墙和水槽是专用 SDF 场景，不是通用材质库。

### #430 Outrun The Rain / 雨中 synthwave 驾驶场景

- 原站：https://www.shadertoy.com/view/ltccRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltccRl-Outrun_The_Rain.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线、Buffer 管线、反馈初始化与状态生命周期、屏幕空间扭曲、折射与法线偏移、厚度、背光与次表面散射近似
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个雨中 synthwave 驾驶场景。Buffer A 用少量 texel 维护 64 个风吹雨滴和屏幕水痕反馈，Image pass 渲染霓虹网格地面与条纹太阳，再用水痕法线折射画面，得到挡风玻璃上雨线拖曳的效果。

**做法拆解**

### 当前代码阅读 Buffer A 是低成本粒子和水痕模拟。前 64 个 texel 保存雨滴状态，额外 texel 保存鼠标交互惯性。雨滴位置受风向、视线方向和 iTimeDelta 推动，寿命在经过已有 trail 时衰减得更慢，于是水滴会沿旧水路滑动。buffer 的其他像素保存 trail 法线和高度，旧值逐帧模糊、衰减，并把粒子写入成可折射的水膜。 Image pass 渲染 outrun 场景：floorHeight 做起伏地面，相机以 iTime*80.0 向前飞行，render 画太阳、网格、云带和远景颜色。最后从 Buffer A 读取水痕的 mask、高度和法线，用它偏折 ray direction，形成挡风玻璃上的雨滴折射。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、风格化插画、海报、笔触与非真实感渲染、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个雨中 synthwave 驾驶场景。Buffer A 用少量 texel 维护 64 个风吹雨滴和屏幕水痕反馈，Image pass 渲染霓虹网格地面与条纹太阳，再用水痕法线折射画面，得到挡风玻璃上雨线拖曳的效果。 学习要点： - 这篇的核心是屏幕空间挡风玻璃水痕，不是真实薄膜流体；背景 outrun 场景和前景水痕可独立替换。 - Buffer 可以同时存两类状态：底部少量 texel 存粒子，屏幕主体存 trail 高度/法线/mask。 - 让雨滴经过旧水痕时衰老变慢，会自然产生并流…

**独特亮点**

粒子状态可以塞进 buffer 第一行，屏幕其他区域保存 trail 场。；“经过旧水痕时寿命更长”能让雨滴自然并流，不需要复杂流体。；折射雨滴不必真正模拟水体，只要把屏幕法线反推到视线方向。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#790 Castaway / 海滩与浅海完整场景 shader、#220 Mountains & Lakes / “可看见边界的水文模拟 diorama”、#357 Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader、#277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass...

**边界与注意**

- 源码标注 MIT License。
- 完整效果依赖动画和鼠标拖拽；静态截图只能看到其中一帧的风格。

### #944 marble / 玻璃弹珠 raymarch shader

- 原站：https://www.shadertoy.com/view/XsSGDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsSGDh-marble.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多层透明、Alpha 顺序与薄表面合成、镜面反射、环境贴图与二次射线、实体玻璃、内部追踪、Beer 吸收与色散
- Pass/Input：pass image 1；input cubemap 2，texture 1；预览 完整可预览

**为什么读它**

一个玻璃弹珠 raymarch shader。它用球体距离场定义透明外壳，通过折射进入球内，在内部使用 warp 噪声和纹理采样生成棕橙色羽状花纹，再用 cubemap 反射折射完成玻璃质感。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理和两个 cubemap。map 给出球体/边界距离，trace 处理进入/离开玻璃、反射折射和内部采样，warp 生成球内的扭曲花纹。nor 用差分估计法线，noise 与纹理采样给内部纹路增加细节。 代码在玻璃内部按步进采样纹理和 warp 坐标，同时用 cubemap 给反射/折射提供环境色。最后加入少量 hash 噪声，模拟采样颗粒。 ### 教学拆解建议 - 标签建议：透明球体、折射、Fresnel、内部体积纹理、指数吸收、cubemap 环境、silhouette AA。 - 可与普通 alpha blending 对比，说明这种 marble 是沿折射路径积累内部颜色。 - 后续复查输入资源时，应记录 iChannel0/1/3 分别承担噪声、内部纹理和环境反射。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching。难度 4，定位：核心样本。 学习说明： 一个玻璃弹珠 raymarch shader。它用球体距离场定义透明外壳，通过折射进入球内，在内部使用 warp 噪声和纹理采样生成棕橙色羽状花纹，再用 cubemap 反射折射完成玻璃质感。 学习要点： - 这篇是透明弹珠内部体积采样，不是表面 marble 贴图；射线需要先处理玻璃外壳事件，再进入内部步进。 - inside 状态决定当前 ray 在玻璃外还是玻璃内，球面事件处同时计…

**独特亮点**

透明材质要同时处理外壳命中、内部步进、反射和折射。；内部程序纹理可以用 warp 坐标控制，避免只贴在表面。；背景图案越明确，玻璃折射效果越容易被看出来。；cubemap 环境能以较低成本提升透明物体可信度。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#839 Creation Stone / 透明蓝色宝石/水晶 shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#271 simple refraction test / SDF 透明折射路径测试、#267 Cloudy crystal / CC0 云晶体 shader

**边界与注意**

- 依赖外部纹理/cubemap，换资源会显著改变视觉。
- 折射和内部散射是近似实现，不是物理准确 glass renderer。
- 本地截图已经可用，但单帧难以判断动态旋转时的内部结构连续性。

### #257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader

- 原站：https://www.shadertoy.com/view/DtjSWh
- 深读：[doc](../../../01-深读源文档/逐篇分析/DtjSWh-Refractive_Polyhedron.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_refractive_polyhedron_preview_failed）
- 技术标签：景深、CoC、Bokeh 与镜头采样、镜面反射、环境贴图与二次射线、实体玻璃、内部追踪、Beer 吸收与色散、卷积、模糊、Bloom 与邻域核
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个以折射多面体为主体的玻璃感 shader。它在 Buffer A 中用 SDF/raymarch 构造多面体和环境反射，再在 Image pass 做景深、bokeh 和 bloom，形成暗场摄影式的折射物体。当前本地预览失败，视觉结论需结合缩略图与源码。

**做法拆解**

### 当前代码阅读 Buffer A 是主要三维渲染 pass，包含 opIcosahedron、map、trace、softShadow、calcAO、getNormal、texBump 等函数。几何核心是多面体 SDF，map 里叠加表面扰动、纹理 bump 和环境结构，trace 负责 raymarch 命中。 Image pass 更偏后期摄影效果，包含 DpthFld、bloomBlur、bokeh 等流程，把 Buffer A 的深度/颜色再加工为景深散景和泛光。也就是说它的目标不是普通硬边 polyhedron，而是“暗环境里被镜面和折射材质包裹的多面体摄影”。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。 学习说明： 一个以折射多面体为主体的玻璃感 shader。它在 Buffer A 中用 SDF/raymarch 构造多面体和环境反射，再在 Image pass 做景深、bokeh 和 bloom，形成暗场摄影式的折射物体。当前本地预览失败，视觉结论需结合缩略图与源码。 学习要点： - 折射/镜面物体适合把主渲染和摄影后期拆成两个 pass。 - 多面体可由解析 SDF 构造，再用 bump/环境采样增加表面复杂度。 - bokeh 和景深能显著提升玻璃物体的摄影感。 - 预览失败时仍可从 pass 分工和函数命名判断作…

**独特亮点**

折射/镜面物体适合把主渲染和摄影后期拆成两个 pass。；多面体可由解析 SDF 构造，再用 bump/环境采样增加表面复杂度。；bokeh 和景深能显著提升玻璃物体的摄影感。；预览失败时仍可从 pass 分工和函数命名判断作品意图，但应显式标注风险。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#807 prism liquid / 透明棱镜与液滴的 raymarch 小品、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#839 Creation Stone / 透明蓝色宝石/水晶 shader、#790 Castaway / 海滩与浅海完整场景 shader

**边界与注意**

- 本地截图未成功显示主体，后续需要重新尝试不同时间、分辨率或缓冲初始化策略。
- 文档当前对视觉效果依赖缩略图和源码推断。
- 玻璃/折射效果通常对采样和后期参数敏感，迁移时容易变黑或过曝。

### #807 prism liquid / 透明棱镜与液滴的 raymarch 小品

- 原站：https://www.shadertoy.com/view/WtSBzh
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtSBzh-prism_liquid.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散、平铺、极坐标、对称与重复图案、CSG、Smooth Blend 与距离布尔、景深、CoC、Bokeh 与镜头采样、Sound Pass、振荡器与程序编曲
- Pass/Input：pass buffer 1，image 1，sound 1；input buffer 1；预览 完整可预览

**为什么读它**

一个透明棱镜与液滴的 raymarch 小品。它用角向重复、球/胶囊 smooth min 生成液态玻璃形体，再在命中时翻转内外侧并折射射线，配合天空反射、景深感和声音 pass，形成柔和的 prism liquid 画面。

**做法拆解**

### 当前代码阅读 Buffer A 是主渲染。map(p) 先用 moda 对 xz 做角向重复，生成棱镜/中心形体，再用 18 组随机胶囊和球体通过 smin 融合出漂浮液滴。vt 和 t2 这类全局值记录液体距离/纹理状态，后续用于透明度和折射。 主循环先与包围球相交，只在球内最多 marching 48 步。命中表面后根据当前在内侧还是外侧翻转 side，用法线和 refract(r,n,1.+0.1*side) 改变射线方向，模拟穿过透明液体/棱镜的多次折射。最终把反射天空、折射背景、overlay 混合和屏幕噪声合成。Sound pass 还用相似噪声函数生成同步的实验声音。 ### 教学拆解建议 - 前端分类中应标为“透明折射/液态玻璃近似”，不要标成真实流体模拟。 - 教学书可把它和 a study of glass、Realistic Eye 的折射层进行对照。 - 后续本地预览应同时验证 Sound pass，记录音频是否真正与视觉节奏一致。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、半透明、次表面散射与有机材质。难度 4，定位：核心样本。 学习说明： 一个透明棱镜与液滴的 raymarch 小品。它用角向重复、球/胶囊 smooth min 生成液态玻璃形体，再在命中时翻转内外侧并折射射线，配合天空反射、景深感和声音 pass，形成柔和的 prism liquid 画面。 学习要点： - 这条是透明折射/液态玻璃小…

**独特亮点**

透明体 raymarch 可用 side 跟踪内外，命中后翻转并继续折射射线。；moda 角向重复适合快速生成棱镜/放射结构。；多个随机胶囊和球用 smin 融合，是做液滴团块的轻量办法。；视觉噪声函数和 sound pass 共用节奏，能让小品更统一。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#790 Castaway / 海滩与浅海完整场景 shader、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader、#357 Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader、#275 Refraction + post proc / 实时 SDF 折射和后处理示例

**边界与注意**

- 代码变量名很短且实验性强，维护成本较高。
- 折射是艺术近似，不是精确多介质光线追踪。
- 未在源码中看到明确许可声明。

### #171 Ray Marching Experiment n°35 / 贴图位移球体 raymarch 实验

- 原站：https://www.shadertoy.com/view/4t2SWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/4t2SWW-Ray_Marching_Experiment_n_35.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：镜面反射、环境贴图与二次射线、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个贴图位移球体 raymarch 实验。它把二维噪声/图案转成球面半径位移，用差分法线、AO、cubemap 反射和折射渲染出 glossy 半透明的分层球状物。

**做法拆解**

### 当前代码阅读 effect 从 2D texture 生成动态图案，displacement(p) 把这个图案映射到 3D 点的 xz 平面，并输出位移强度和颜色。map 本质上仍是球体 SDF：dist = osphere(p, 5.-y)，其中 y 由 displacement 控制，所以球面半径被纹理凹凸改变。 命中后 calcNormal 用差分法线，calcAO 做简单环境遮蔽。材质部分同时采样 cubemap 的 reflect(rd,n) 与 refract(ray,n,refr_a)，再混入 displacement 颜色和 BRDF 光照，因此画面像半透明、折射、表面带纹理浮雕的球体。 ### 教学拆解建议 - 教学书中与 IcePrimitives 对照：一个是位移球的表面折射，一个是透明 SDF 内部出口追踪。 - 可补“平面投影位移 vs 球面 UV 位移”的局限示意。 - 前端标签建议补 displaced-sdf-sphere、cubemap-refraction、texture-driven-geometry、cc-by-nc-sa。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。 学习说明： 一个贴图位移球体 raymarch 实验。它把二维噪声/图案转成球面半径位移，用差分法线、AO、cubemap 反射和折射渲染出 glossy 半透明的分层球状物。 学习要点： …

**独特亮点**

先用 2D shader 生成位移图，再把它反馈到 3D SDF，是快速升级旧效果的方法。；球体半径位移比完整复杂建模更简单，但仍能得到强烈体积感。；同时采样 reflection 和 refraction cubemap 可以模拟玻璃/凝胶材质。；map 返回距离和颜色信息，后续材质能与几何位移保持一致。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#944 marble / 玻璃弹珠 raymarch shader、#319 Möbius balls / 结合 Möbius 带造型、环形球重复和 IBL 材质的 ra...、#417 Spout / 折射水柱 raymarch 实验、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 位移基于 p.xz，不是严格无缝球面 UV，特定角度可能有拉伸。
- 分类时应标为 displaced SDF sphere / reflective refractive material。

### #319 Möbius balls / 结合 Möbius 带造型、环形球重复和 IBL 材质的 ra...

- 原站：https://www.shadertoy.com/view/ldl3zr
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldl3zr-M_bius_balls.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_moebius_sdf_ibl_reflection_deep）
- 技术标签：GGX 微表面、PBR 与环境光照、镜面反射、环境贴图与二次射线、平铺、极坐标、对称与重复图案、材质载荷、对象装配与复杂 Map 查询、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个结合 Möbius 带造型、环形球重复和 IBL 材质的 raymarch shader。几何上，它用极坐标截面半扭转构造 Möbius 带，用角度重复生成 12 个小球，再和中心球做距离场并集；材质上，它用 cubemap 模糊采样做环境光，用纹理调制颜色和粗糙度，用 Fresnel 和最多 3 次反射增强真实感，最后用距离场 AO 压出接触关系。 在学习地图里，它是从“会写 SDF primitive”走向“能做完整程序雕塑”的案例。它展示了坐标变换、domain repetition、集合运算、IBL、Fresnel、反射和 AO 如何结合。

**做法拆解**

### 当前代码阅读 基础旋转函数是： 后面几乎所有造型都靠它完成。rp(inout vec3 p, float n) 是绕 y 轴的角度重复：把 p.xz 转成极坐标，按 2*pi/n 折回一个扇区，再转回笛卡尔坐标。spheres(vec3 p) 先 rp(p,12.0)，再把 x 偏移到半径 5 附近，最后画一个半径 0.75 的球，因此得到环绕 Möbius 带的一圈小球。 Möbius 带的核心在 moebius(vec3 p, vec3 q)： a 是绕 y 轴角度，p2 是当前点在“环的半径-高度”截面上的坐标。关键是 p2 = r(p2, a*0.5)：截面随绕环角度旋转一半角度，走完整一圈后截面只转半圈，这就是 Möbius 带的一次扭转。后面的 max 把截面裁成矩形带状距离。 dualmoebius 使用外带和内带的组合： 这里 sinv 翻转距离符号，smax 做集合裁剪，得到有厚度和内外边界的带状结构。 场景函数 f(vec3 p) 组合三类形体： sphere(p,3.0) 是中心大球，spheres(q) 是 12 重重复小球，dualmoebius(q) 是扭带。q 随时间旋转，让小球和 Möbius 带产生缓慢运动。 raymarch 主循环最多 80 步，每步取 d=f(p+q*t)，用 t += d.x*0.95 前进。命中后用三轴有限差分估算法线。然后 getcolor 负责材质。 材质端先用 cubemap 作为背景： 如果命中物体，就从 iChannel1 取颜色调制，从 iChannel2 取粗糙度相关变化。textureBlured(iChannel0, normal…

**独特亮点**

Möbius 带可以通过“环形截面 + 半角旋转”构造。；atan + mod 的角度折叠适合绕轴复制球、柱、花瓣等结构。；SDF 场景里可以把距离和纹理坐标打包到 vec3(d, u, v)。；模糊 cubemap 采样能快速提供近似 IBL。；Fresnel 和少量反射 bounce 能显著提升 raymarch 材质可信度。；沿法线采样距离场是实现 AO 的通用技巧。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#417 Spout / 折射水柱 raymarch 实验、#944 marble / 玻璃弹珠 raymarch shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#839 Creation Stone / 透明蓝色宝石/水晶 shader

**边界与注意**

- textureBlured 是手工近似，不等同于真正预积分环境贴图。
- 多次反射、80 步 raymarch 和 AO 采样叠加后成本较高。
- smin/smax 这里是硬选择，没有平滑混合半径，局部过渡可能偏硬。

### #822 Inside the torus / 从 torus 内壁观察的 gyroid raymarch

- 原站：https://www.shadertoy.com/view/XcS3zK
- 深读：[doc](../../../01-深读源文档/逐篇分析/XcS3zK-Inside_the_torus.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个从 torus 内壁观察的 gyroid raymarch。它把 torus 壳层和 gyroid 场组合成距离函数，再用粉紫材质、Fresnel 和 2x2 超采样得到光滑的抽象管腔。

**做法拆解**

### 当前代码阅读 单 Image pass，标准 raymarch 架构。代码先定义相机、Surface、Model 结构，以及点光、半球光、背光、Fresnel、AO 和软阴影工具。 几何核心在 model(p)。空间随时间绕 xz 旋转，再绕 xy 固定旋转并平移。基础距离 d 是一个 torus-like 结构：length(vec2(p.y, length(p.xz)-2.))-1.8+cos(t)*.3，随后取绝对值，把 torus 壁变成内外对称的厚壳。 表面纹理来自 gyroid 函数 G(p)=dot(sin(p.yzx),cos(p.zxy))。g=G(p.yxz*4.)/4. 被和基础距离一起放入 length(vec2(d,g))-.3，等于用 gyroid 起伏切割/扰动 torus 壁，产生连续的孔洞和花纹。 Raymarch 最多 64 步，交点法线用中心差分。主函数做 2x2 超采样。渲染时背景是浅色到蓝色的径向渐变；命中表面后，根据 normal 和 surface.colour.r 的高频余弦混合粉紫和白色，再用漫反射、半球光、背光、Fresnel 和 AO 形成有光泽的抽象内壁。 ### 教学拆解建议 - 标签建议：torus interior、gyroid field、distance-field fusion、Fresnel material、2x2 supersampling、abstract tube。 - 手册中建议解释 length(vec2(baseDistance, patternField))-r 这种融合写法。 - 可和纯颜色 gyroid 贴图区分：本条…

**独特亮点**

length(vec2(baseDistance, patternField))-radius 可以把几何外形和程序纹理场融合成真实起伏。；gyroid 函数很适合给平滑曲面增加连续、无明显格点的有机孔纹。；小规模超采样对高对比 raymarch 边缘很有效，代码复杂度低。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#562 IcePrimitives / 可调参数的 SDF 冰材质基元展示、#43 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射...、#944 marble / 玻璃弹珠 raymarch shader、#171 Ray Marching Experiment n°35 / 贴图位移球体 raymarch 实验

**边界与注意**

- torus 内部是抽象建模，没有实体厚度或真实材质参数。
- 软阴影函数存在但当前主体视觉更多依赖直接光和 Fresnel。

### #148 Water / 2D 水波折射 shader

- 原站：https://www.shadertoy.com/view/4slGRM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4slGRM-Water.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cosine_refraction_texture_water_deep）
- 技术标签：屏幕空间扭曲、折射与法线偏移、波面、海洋、水滴与水面光学、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 水波折射 shader。它用多方向 cosine 波叠加得到动态高度场，对高度场做 x/y 有限差分得到近似法线，再用这个法线偏移底图纹理坐标形成折射；局部梯度超过阈值时指数放大亮度，形成水面高光。整体没有真实水面几何，却能快速覆盖任意底图生成“水膜流动”效果。 在学习地图里，它是“纹理折射与程序高度场”的入门案例。重点不是画水的形状，而是理解高度场梯度如何变成采样偏移。

**做法拆解**

### 当前代码阅读 核心函数是 col(vec2 coord, float time)。它不是颜色函数，而是一个程序高度场或波形场。函数在 steps=8 个方向上叠加 cosine： angle=7 是质数，steps=8，两者不完全整除，所以波向不会显得过于规整。speed/speed_x/speed_y 给每个方向加入时间位移，形成水波流动。 主函数先在当前点取一次高度： 然后在 x 和 y 方向取相邻点，对高度差做有限差分： 这里 dx/dy 可以理解为水面高度场的屏幕空间梯度。它不是真正的三维 normal，但足够指导底图折射。随后纹理坐标被偏移并翻转 y： 最后采样底图： alpha 负责高光。它先用 1. + dot(dx, dy) * gain 放大梯度关联，再在 dx/dy 同时超过阈值时做指数增强： 这个公式不物理，但非常直接：当波面局部变化足够强，就把底图乘亮，得到水面闪烁亮斑。 ### 教学拆解 建议按六步读： 1. 先把 col 当成高度场函数，不要被变量名误导。 2. 再看 steps/angle/frequency 如何控制波方向、密度和重复感。 3. 再看 x/y 两次偏移采样，理解有限差分如何近似梯度。 4. 再看 c1.x += dx*2 和 c1.y = -(...)，理解折射本质就是重采样底图。 5. 再看 reflectionCutOff，理解高光只在局部梯度足够大时出现。 6. 最后换一张 iChannel0 底图，观察同一水波算法如何改变材质观感。 练习时可以把 texture(iChannel0, c1) 改为 vec4(vec3(cc1),1)，直接观察高度场；再…

**独特亮点**

多方向 cosine 叠加是低成本水波高度场，参数少、速度快。；对程序高度函数做有限差分，可以不存 normal map 也获得折射方向。；折射效果的本质是“根据梯度偏移纹理坐标后重新采样”。；高光可以先用阈值和指数近似，后续再替换成更物理的 Fresnel 或 specular。；这类 filter 可以套在石板、玻璃、UI 背景、热浪等不同底图上。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#106 Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现、#220 Mountains & Lakes / “可看见边界的水文模拟 diorama”、#769 Moana Water Shader / 可交互的体积水体 shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例

**边界与注意**

- 没有真实反射、Fresnel、吸收、深度或水体厚度。
- 高光公式是经验增强，容易因参数过大而爆白。
- c2.x += iResolution.x / delta 这种偏移以归一化坐标使用屏幕尺寸，移植时应重新检查差分尺度。

### #193 Abstract Glassy Field / 发热玻璃 blob 通道

- 原站：https://www.shadertoy.com/view/4ttGDH
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ttGDH-Abstract_Glassy_Field.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fake_glassy_field）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影、镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个发热玻璃 blob 通道。它用路径引导的三维正弦场构造有机团块，用 raymarch 命中表面并在接近表面时累积 glow，再以伪环境映射、反射折射、高光和红紫配色做出热熔玻璃般的抽象空间。

**做法拆解**

### 当前代码阅读 单 Image pass。camPath 生成随 z 前进的弯曲相机路径，map 把空间点相对路径平移后，使用 cos 和 sin 的三维组合变形，再取长度形成“球化”的 blob 距离场。作者也在注释里说明这是廉价的假场，不是真实材料模型。 trace 是基础 raymarch，同时在接近表面时积累 accum 作为 glow。命中后通过法线、AO、阴影、环境贴图和反射/折射近似生成玻璃质感；envMap 从纹理三平面采样做伪环境映射。相机沿路径前进，光源跟随相机前方，镜头还有轻微畸变。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：火焰、极光、闪电、等离子与能量线、SDF 基元、布尔组合与 Raymarching。难度 4，定位：进阶样本。 学习说明： 一个发热玻璃 blob 通道。它用路径引导的三维正弦场构造有机团块，用 raymarch 命中表面并在接近表面时累积 glow，再以伪环境映射、反射折射、高光和红紫配色做出热熔玻璃般的抽象空间。 学习要点： - 三维正弦场取长度可以快速生成连续 blob 结构。 - raymarch 中的接近度累积能廉价模拟内部发光。 - 相机路径与距离场共用同一 camPath，能避免穿模并引导镜头穿过结构。 - 反射/折射方向查环境纹理、Fresnel 混合和 bump normal 可以组合成实时假玻璃。 练习方向： - 第一阶段只做抽象场。写三维正弦场并取长度生成连续 blob，输出距离值、命中点、步数和法线，确认它是抽象数值场，不是明确物体建模。 -…

**独特亮点**

三维正弦场取长度可以快速生成连续 blob 结构。；raymarch 中的接近度累积能廉价模拟内部发光。；相机路径与距离场共用同一 camPath，能避免穿模并引导镜头穿过结构。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...、#562 IcePrimitives / 可调参数的 SDF 冰材质基元展示、#905 Frozen Barrens / 多 pass 科幻冰原 shader

**边界与注意**

- 玻璃和折射是视觉近似，不是物理光线多次折射。
- 形体语义抽象，不能拆成明确对象。
- 高度依赖纹理环境映射和强后处理，换输入纹理会明显改变质感。

### #871 Let's self reflect / 多面体镜盒 shader

- 原站：https://www.shadertoy.com/view/XfyXRV
- 深读：[doc](../../../01-深读源文档/逐篇分析/XfyXRV-Let_s_self_reflect.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：5 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_polyhedral_refraction_self_reflection_quality）
- 技术标签：曝光、Tone Mapping、Gamma 与调色、实体玻璃、内部追踪、Beer 吸收与色散
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。

**做法拆解**

### 当前代码阅读 单 Image pass，SDF raymarch。poly_fold 使用 knighty 的多面体折叠方法，把空间折到柏拉图立体的基本域；shape 返回面、边、角三个距离。代码分两套距离函数：df3 用来命中外部多面体面/边/角，df2 用来处理内部反射壳和内球。 render3 先 raymarch 外壳，计算反射和折射方向；如果折射成功，就调用 render2 在内部做多次 bounce。render2 会反复反射光线，并叠加 Beer-like 衰减、边缘 glow 和背景采样。最后用 ACES 和 sqrt 做 tone mapping。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：进阶样本。 学习说明： 一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。 学习要点： - poly_fold 把空间折进柏拉图立体基本域，外壳复杂度首先来自对称域折叠，而不是大量手写面片。 - shape 同时返回面、边、角距离，df3 与 df2 分别服务外部命中/glow 和内部封闭反射空间。 - render3 先命中外壳并计算反射/折射，折射成功后交给 render2 做内部多次 deterministic bounce。 - 封闭 SDF 内…

**独特亮点**

shape 同时返回面、边、角距离，便于分别控制外壳、发光边和角点。；多次 bounce 不一定要全局路径追踪，在封闭 SDF 内部局部反射就能制造复杂空间。；ACES tone mapping 对高亮玻璃和 glow 很重要。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass...、#944 marble / 玻璃弹珠 raymarch shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#640 OCEAN ELEMENTAL / MIT 许可的水元素实体 shader

**边界与注意**

- 作者注释里也提到内部反射抗锯齿困难，低分辨率会有 alias。
- 视觉强依赖固定相机和参数，改多面体类型需要重新调边厚和 glow。
- 对 AI 理解很有价值，但不适合直接简化成“玻璃球”标签。

### #775 [twitch] Ink & Silver / livecoded 黑墨球体与银色 cage 的反射 raym...

- 原站：https://www.shadertoy.com/view/wsB3Rz
- 深读：[doc](../../../01-深读源文档/逐篇分析/wsB3Rz-_twitch_Ink_Silver.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_reflective_ink_silver_cage_deep）
- 技术标签：材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

[twitch] Ink & Silver 是一个 livecoded 黑墨球体与银色 cage 的反射 raymarch。它用两个周期性 sphere field 平滑融合并裁进大球，生成黑色墨滴体；再用球壳与条纹约束生成银色笼架。渲染时通过材质 id 区分 ink 和 cage，最多追踪 5 次反射，用 Fresnel 式衰减和灰度金属衰减形成黑银对比。它的学习价值在于展示不依赖贴图和灯光，也能用多次反射组织出强烈材质风格。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部纹理。全局 mat 记录当前命中的材质：0 为 ink，1 为 silver cage。trace 会最多反射 5 次，每次 raymarch 到下一个表面，并把反射衰减累乘到 accum。 - GLSL 行数：179 - GLSL 字节数：3702 - 主要函数名：cage, field, field2, outershape, scene, smin, tick, trace - 关键技术：SDF CSG、periodic sphere fields、spherical clipping、thin cage shell、material id via global state、iterative reflection、Fresnel attenuation、livecoding composition ### ink 体积外形 field(p) 和 field2(p) 都生成周期性球场： - y 方向加入时间和 x/z 的 cos 扰动。 - 半径 r 随 sin(y*.5) 变化。 - p 被 mod 到小 cell 中。 - 返回 length(p)-r。 field 使用 0.4 cell 和较小半径，field2 使用 1.0 cell 和较大半径。两者用 smin(field, field2, .1) 平滑融合，再和 outershape(p)=length(p)-3 做 max，把墨滴限制在半径 3 的球体内部。 ### silver cage cage(p) 先根据 tick(iTime*.25) 和 sign(p.y) 旋转 …

**独特亮点**

直播/即兴 shader 可用全局 mat 简化材质选择，但文档中要说明副作用。；周期性 sphere field 很适合墨滴、泡泡、珠粒堆积。；max(outershape, innerField) 是把内容裁进容器的常见写法。；多次反射可以作为风格化材质主引擎，不必总是写完整 BRDF。；后续 bounce 减少 max steps 是控制反射成本的有效手段。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#417 Spout / 折射水柱 raymarch 实验、#319 Möbius balls / 结合 Möbius 带造型、环形球重复和 IBL 材质的 ra...、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#275 Refraction + post proc / 实时 SDF 折射和后处理示例

**边界与注意**

- 没有真实环境光，miss 返回常量导致反射更像抽象材质。
- mat 全局状态依赖最后一次 scene 调用，复杂 normal/阴影扩展时容易踩坑。
- ink 不是流体模拟，只是周期性球场随时间变形。

### #357 Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader

- 原站：https://www.shadertoy.com/view/llK3Dy
- 深读：[doc](../../../01-深读源文档/逐篇分析/llK3Dy-Rhodium_liquid_carbon.md)
- 学习位置：06 光照、材质与透明介质 / 光学界面、折射、Fresnel 与全反射
- 难度与角色：4 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_liquid_carbon_demoscene_dof）
- 技术标签：景深、CoC、Bokeh 与镜头采样、性能预算、压缩表达与 Demoscene、Soft Shadow 与方向可见度步进、实体玻璃、内部追踪、Beer 吸收与色散、厚度、背光与次表面散射近似
- Pass/Input：pass buffer 1，image 1；input buffer 1，musicstream 1；预览 完整可预览

**为什么读它**

一个 demoscene 风格的液态碳/熔融金属 shader。它把主体压缩成一条被扭转、被噪声撕裂的薄片 SDF，再用折射 march、软阴影、橙色内部发光、程序雾光和 80 tap 景深把它塑造成黑壳裂开、内部炽热流动的材料特写。它的学习价值在于说明：材质幻觉可以由“极简几何 + 多层光学暗示 + 镜头后处理”共同完成，而不是依赖真实液体模拟。 在学习地图里，它适合作为“抽象材质和镜头感”的代表案例。读它时不要先问“这是不是物理正确的液体”，而要观察作者怎样把薄盒、噪声、折射、glow、DOF 分别承担轮廓、颗粒、厚度、热量和摄影感。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的两 pass 结构。Buffer A 负责主体 raymarch、材质、内部 glow 和景深半径输出；Image pass 读取 Buffer A 的颜色和 alpha，用 80 次旋转采样做最终 DOF。换句话说，第一层先把“熔融碳带”画出来，第二层再把它变成像镜头拍到的微距/intro 画面。 主体形状比画面看起来简单得多。map 里核心是一个非常薄、非常长的 sdBox，它在 yz 平面按时间和 x 位置扭转，再叠加高频 noise 位移。这个薄盒提供了带状轮廓，扭转提供流动姿态，噪声则把光滑表面打碎成颗粒、裂纹和碳壳感。这里的关键经验是：抽象材质 shader 不一定需要复杂建模，简单 SDF 只要能给材质一个稳定的承载表面，就足够撑起视觉主体。 castRayx 是主体 sphere tracing。它会先判断相机是否在物体内部，用 function_sign 处理内外侧行进方向；这样后续折射和内部 march 更容易工作。命中后通过 calcNormal 得到法线，再叠加漫反射、镜面高光和 softshadow。这些表面光照本身并不夸张，真正让它像“液态碳”的是后面的折射和内部光。 refr 是本 shader 的材质核心。它从表面点沿折射方向继续行进，寻找穿过薄片后的出口或内部距离变化，并返回第二段距离和出口法线。主渲染再用这段信息模拟光在半透明/折射材质中被吸收、被重新高亮的感觉。因为物体非常薄，折射路径不会变成真实玻璃体积，但正好适合表达黑色外壳下透出的橙色热光。 内部 glow 不是物理体积散射，而是一个沿视线累计的程序发光雾。代…

**独特亮点**

主体形状可以很简单，材质和噪声能承担大量视觉复杂度；薄盒、薄带、薄壳都适合做这种抽象材料。；使用折射方向的二次 march，可以用较低成本暗示材质厚度和内部吸收。；发光雾不一定要覆盖整个空间，围绕距离场局部累积就能让材质边缘有热量外溢。；把景深半径或深度信息写入 alpha，再在 Image pass 做 DOF，是 Shadertoy 多 pass 后处理的实用结构。；黑灰外壳、橙色内部光、高频裂纹和强 DOF 组合在一起，会稳定触发“熔融碳/金属渣/高温材料”的视觉联想。

**学习动作**

- 在源码中定位“光学界面、折射、Fresnel 与全反射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#790 Castaway / 海滩与浅海完整场景 shader、#807 prism liquid / 透明棱镜与液滴的 raymarch 小品、#769 Moana Water Shader / 可交互的体积水体 shader、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader

**边界与注意**

- 它不是液体模拟，也没有真实黏性、流体速度场或表面张力；“液态”主要来自扭动、噪声和发光。
- 形体过于抽象，适合 intro 特写，不适合需要明确结构的游戏道具或物理材质验证。
- Glow 和 DOF 对观感贡献很大，移植时如果只拿 map 和表面 shading，会丢掉原作的镜头味。
