# 3.2 反射、折射、Fresnel 与玻璃/水/晶体

[返回教学手册目录](../说明.md)

所属阶段：材质与画面可信度：光照、透明、PBR 与后处理

学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

## 学习定位

### 要掌握的概念

- reflect
- refract
- Fresnel
- IOR
- chromatic dispersion
- environment map

### 练习目标

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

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
| #839 Creation Stone / 透明蓝色宝石/水晶 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_creation_stone_density_feedback） | Creation Stone 是一个透明蓝色宝石/水晶 shader。它先在 Buffer A raymarch 多面体外壳并缓存法线与距离，再在 Image pass 中折射进入内部密度场，混合 cubemap 反射、Fresnel、蓝… | [doc](../../../01-深读源文档/逐篇分析/XdcyDM-Creation_Stone.md) |
| #655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 已深读，建议二次审计（reviewed_visual_and_code_refractive_crystal_volume） | 一个透明晶体里的体积散射案例。它用 SDF 平面切割生成 gem 外形，用 cubemap 做反射/折射环境，用 3D Perlin atlas 填充内部彩色密度，并通过近/远表面折射、Fresnel 和内部 Beer-Lambert 积… | [doc](../../../01-深读源文档/逐篇分析/slccDX-CURIOUS_CRYSTAL.md) |
| #992 Multiple Transparency / 手动 ray stack 的多透明物体实验 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。 | [doc](../../../01-深读源文档/逐篇分析/XtyGWD-Multiple_Transparency.md) |
| #27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、… | [doc](../../../01-深读源文档/逐篇分析/3tfcRS-Liquid_in_glass.md) |
| #450 a study of glass / 多阶段玻璃折射研究 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个多阶段玻璃折射研究 shader。它把不同 SDF impulse 作为周期性实验对象，在 raymarch 循环中追踪反射、折射、Fresnel、透射和 Beer-Lambert 吸收，展示透明物体内部结构与环境折射。 | [doc](../../../01-深读源文档/逐篇分析/lttBzN-a_study_of_glass.md) |
| #562 IcePrimitives / 可调参数的 SDF 冰材质基元展示 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个可调参数的 SDF 冰材质基元展示。它把多种 raymarched primitives 组合在同一场景里，通过内部 sphere tracing、折射出口追踪、反射、三平面噪声法线和 slider UI 演示半透明冰块的近似渲染。 | [doc](../../../01-深读源文档/逐篇分析/MscXzn-IcePrimitives.md) |
| #579 [SH18] The Eye / 程序化眼部特写 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个程序化眼部特写。它用 SDF 拼出脸部和眼球结构，用折射 raymarch 找虹膜位置，再叠加虹膜噪声、血丝、皮肤 bump、环境反射、眨眼动画和后期色差，形成接近写实的单眼近景。 | [doc](../../../01-深读源文档/逐篇分析/MsKBDG-_SH18_The_Eye.md) |

### 横向比较顺序

- SDF 基元、布尔组合与 Raymarching：15 个。先读 #450 a study of glass / 多阶段玻璃折射研究 shader、#562 IcePrimitives / 可调参数的 SDF 冰材质基元展示、#579 [SH18] The Eye / 程序化眼部特写，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 水体与海面：5 个。先读 #27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...、#435 Heartfelt / 屏幕空间雨窗 shader、#106 Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现，比较高度来源、求交方式、法线差分、远近 LOD、雾和水色/地表材质如何共同成立。
- 多 Pass 管线、反馈 Buffer 与时间累积：4 个。先读 #992 Multiple Transparency / 手动 ray stack 的多透明物体实验、#218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader、#275 Refraction + post proc / 实时 SDF 折射和后处理示例，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 相机射线与解析几何求交：3 个。先读 #202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#672 Traced Tunnel / 粗糙反射方形隧道 shader，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- 云、雾、烟与体积积分：3 个。先读 #655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#267 Cloudy crystal / CC0 云晶体 shader、#632 Playing marble / 玻璃弹珠/大理石球 shader，比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 已深读，建议二次审计（reviewed_visual_and_code_refractive_crystal_volume） | 一个透明晶体里的体积散射案例。它用 SDF 平面切割生成 gem 外形，用 cubemap 做反射/折射环境，用 3D Perlin atlas 填充内部彩色密度，并通过近/远表面折射、Fresnel 和内部 Beer-Lambert 积… | [doc](../../../01-深读源文档/逐篇分析/slccDX-CURIOUS_CRYSTAL.md) |
| #271 simple refraction test / SDF 透明折射路径测试 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_refraction_internal_march_deep） | 一个 SDF 透明折射路径测试。它先 raymarch 到圆角盒外表面，用 refract 进入物体；进入后通过反向距离步进找到出口，再折射或全反射出去；路径还可能继续命中内部彩色结构、反射球/地面或 cubemap 环境。固定 6 段路… | [doc](../../../01-深读源文档/逐篇分析/flcSW2-simple_refraction_test.md) |

本章学习目标：学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

## 本章技术分布

- Shader 数量：41
- 难度范围：2-5
- 角色结构：核心 16，进阶 9，参考 7，案例 4，教程 4，封顶 1
- 预览能力：完整可预览 38，视觉可预览 3
- 整理质量：初次深读 41，二次复查 37，二次审计候选 31

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/渲染与材质/反射_折射_Fresnel | 41 |
| 技术实现/几何生成/SDF_Raymarching | 39 |
| 技术实现/运行能力/可完整预览 | 38 |
| 技术实现/渲染与材质/法线_阴影_AO | 35 |
| 技术实现/运行能力/依赖外部媒体 | 30 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 20 |
| 技术实现/渲染与材质/体积渲染 | 20 |
| 技术实现/音视频与输入/纹理采样 | 20 |
| 技术实现/音视频与输入/Cubemap | 20 |
| 技术实现/状态与模拟/多 Pass 管线 | 17 |
| 技术实现/程序信号/Hash_随机 | 14 |
| 技术实现/后处理/色散_RGB Shift | 14 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 基元、布尔组合与 Raymarching（15）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/反射_折射_Fresnel、技术实现/运行能力/可完整预览。 本章目标仍然是：学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #450 a study of glass / 多阶段玻璃折射研究 shader | 5 | 进阶 | 距离函数可以同时返回材质参数，方便折射 raymarch 在命中点直接获取透射/吸收。；inside 状态配合 dmod=-1 是处理透明物体内部 marching 的关键。；B… |
| #562 IcePrimitives / 可调参数的 SDF 冰材质基元展示 | 5 | 参考 | 对透明 SDF 物体，命中外表面后还需要向内部继续 march 找出口。；折射、反射和内部旅行距离混合，是冰材质可信度的关键。；slider buffer 很适合材质实验，能直接… |
| #579 [SH18] The Eye / 程序化眼部特写 | 5 | 封顶 | 写实眼睛要分清几何层：眼白/角膜、虹膜凹面、眼睑切口、眼角和皮肤。；虹膜不只是贴色，折射后的二次 raymarch 能显著提升湿润深度。；表情动画可以由少量全局参数驱动 SDF … |
| #217 Shuffle box / 透明盒体色散实验 | 5 | 进阶 | 色散可以用外层 wavelength loop 近似，每个波长使用不同 IOR 和 spectrum 权重。；对薄壳/玻璃体 raymarch 时，进入物体后可通过距离符号反转追… |
| #81 Raymarched Reflections / 清晰的 raymarch 反射教学场景 | 3 | 教程 | 反射射线可以使用更少步数和更松阈值，把成本控制住。；从命中点发反射 ray 时必须沿 normal 轻微偏移，避免再次命中自身。；教学 shader 适合把成本取舍写得直白，后续… |
| #391 Bubble Buckey Balls / 重复 buckyball SDF 场景 | 4 | 核心 | 对称结构优先用 abs(p) 折到一个象限，减少代码量。；复杂 SDF 场景应尽早引入 material ID。；分子、网格、骨架类形体可由 sphere + segment 组… |

### 水体与海面（5）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/渲染与材质/反射_折射_Fresnel。 本章目标仍然是：学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 5 | 参考 | 交互物理状态可以和渲染结果共用一个 buffer，只要固定保留前几个 texel。；折射 marcher 要显式维护当前介质，不能只看最近 SDF。；refractFix 用全反… |
| #435 Heartfelt / 屏幕空间雨窗 shader | 3 | 核心 | 水滴可以作为 2D height field，而不需要真的建模。；多层不同速度/尺度的 drops 能同时表现水珠和滑落痕迹。；用 mip/focus 控制背景模糊，再用法线偏移… |
| #106 Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现 | 2 | 教程 | 用邻格 hash 生成 droplet center，比显式维护大量水滴粒子便宜很多。；blob_noise 把距离转为圆滑高度凸起，适合做湿玻璃上的局部水滴。；多层不同尺度和下… |
| #417 Spout / 折射水柱 raymarch 实验 | 4 | 核心 | 水流路径可以先用简单运动学定义，再在路径局部坐标里构造圆柱 SDF。；透明 SDF 需要双面追踪：进入表面、内部传播、离开表面，再采样背景。；Fresnel + Schlick … |
| #148 Water / 2D 水波折射 shader | 2 | 教程 | 多方向 cosine 叠加是低成本水波高度场，参数少、速度快。；对程序高度函数做有限差分，可以不存 normal map 也获得折射方向。；折射效果的本质是“根据梯度偏移纹理坐标… |

### 多 Pass 管线、反馈 Buffer 与时间累积（4）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/后处理/色调映射、技术实现/渲染与材质/反射_折射_Fresnel、技术实现/状态与模拟/多 Pass 管线。 本章目标仍然是：学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #992 Multiple Transparency / 手动 ray stack 的多透明物体实验 | 5 | 参考 | GLSL 中无法递归时，可以用固定数组模拟 ray tree，再反向合成子 ray。；透明材质需要同时记录当前 inside object 和 refractive index，… |
| #218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader | 5 | 参考 | 对细激光这类低概率光源，缓存光源路径比盲目从相机路径采样更有效。；路径段重要性可结合段长度和到相机路径的距离来估算。；光谱转 RGB 能让折射/色散在路径追踪里自然出现。；控制器… |
| #275 Refraction + post proc / 实时 SDF 折射和后处理示例 | 4 | 核心 | 折射 SDF 需要显式记录光线是否在物体内部，并反转 distance marching 方向。；Beer 吸收可以只按内部行进距离指数衰减，成本低但能明显增加玻璃厚度感。；主渲… |
| #277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass... | 4 | 核心 | 把激光路径的碰撞点存到数组，再把相邻点变成 capsule SDF，可以把 ray path 可视化到场景里。；每像素轻微扰动 IOR 并映射到 RGB，是低成本 chromat… |

### 相机射线与解析几何求交（3）

合并读法：这一组先把相机射线和解析命中公式读清楚。解析求交通常没有步进误差，适合球、盒、平面、圆柱和简单二次曲面。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/反射_折射_Fresnel、技术实现/渲染与材质/路径追踪。 本章目标仍然是：学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例 | 4 | 进阶 | 透明材质调试需要一个有高频参照的背景，checkerboard 和 cubemap 都能让折射扭曲变得可见。；Fresnel 应同时影响反射和透射权重；边缘视角反射更强，正视角透… |
| #23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader | 4 | 案例 | 无限走廊可以只求 x/y 墙面交点，不必完整建模。；发光图案可由墙面 UV 的整数格 ID 哈希生成。；Fresnel 适合控制每次反射后的能量留存。；少量路径采样加 motio… |
| #672 Traced Tunnel / 粗糙反射方形隧道 shader | 4 | 进阶 | 对规则方形隧道，四个平面交点比通用盒体 SDF 更直接。；粗糙反射可以从 reflect 方向混入随机半球方向开始。；每像素少量时间采样可以同时承担抗锯齿、DOF 和 motio… |

### 云、雾、烟与体积积分（3）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/反射_折射_Fresnel。 本章目标仍然是：学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 5 | 参考 | 宝石外形可用球体减去多组旋转平面得到，参数比 mesh 更易程序化。；用正/负 SDF 两次 marching 可以找入射点和出射点，估算介质厚度。；3D 噪声 atlas + … |
| #267 Cloudy crystal / CC0 云晶体 shader | 4 | 核心 | 四次球体/超椭球能快速得到“圆角立方玻璃”外形，比 SDF marching 外壳更便宜。；外壳解析求交和内部体积 marching 可以分开写，结构清楚且易于替换内部内容。；透… |
| #632 Playing marble / 玻璃弹珠/大理石球 shader | 3 | 核心 | 把“几何外壳”和“内部体积纹理”分开处理，能做出玻璃/宝石/弹珠。；cubemap 对透明球体很重要，能快速提供环境反射可信度。；体内 march 不需要完整场景，只要纹理层次足… |

### 空间重复、镜像、折叠与分形距离估计（3）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #274 Desire Crystal / 短代码透明晶体 raymarcher | 4 | 案例 | abs(sd)-thickness 是把实体 SDF 变成薄壳玻璃的快捷方法。；简单晶体可用空间折叠 lattice 生成，不必手工摆多个晶面。；多界面透明材质要把折射/全反射和… |
| #892 Protophore / 摄影棚布光的反射分形物体 | 4 | 核心 | 用包围球提前裁剪分形 raymarch，可以显著减少无效步进。；程序化环境光足以产生产品摄影式反射，不一定需要 HDR 贴图。；多尺度 AO 能让分形内部缝隙保持深度。；反射再 … |
| #871 Let's self reflect / 多面体镜盒 shader | 5 | 进阶 | shape 同时返回面、边、角距离，便于分别控制外壳、发光边和角点。；多次 bounce 不一定要全局路径追踪，在封闭 SDF 内部局部反射就能制造复杂空间。；ACES tone… |

### 半透明、次表面散射与有机材质（2）

合并读法：这一组先判断是屏幕近似、厚度近似还是真正体积路径。半透明成立通常靠背光、吸收色、厚度和柔化法线共同完成。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #839 Creation Stone / 透明蓝色宝石/水晶 shader | 4 | 参考 | 用 Buffer A 缓存外壳法线和距离，让 Image pass 专注折射和体积采样。；用多平面 GDF 组合快速得到宝石切割形体。；外部反射使用 cubemap，内部颜色用密… |
| #944 marble / 玻璃弹珠 raymarch shader | 4 | 核心 | 透明材质要同时处理外壳命中、内部步进、反射和折射。；内部程序纹理可以用 warp 坐标控制，避免只贴在表面。；背景图案越明确，玻璃折射效果越容易被看出来。；cubemap 环境能… |

### 火焰、极光、闪电、等离子与能量线（2）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/后处理/Bloom_Glow、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #193 Abstract Glassy Field / 发热玻璃 blob 通道 | 4 | 进阶 | 三维正弦场取长度可以快速生成连续 blob 结构。；raymarch 中的接近度累积能廉价模拟内部发光。；相机路径与距离场共用同一 camPath，能避免穿模并引导镜头穿过结构。 |
| #357 Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader | 4 | 案例 | 主体形状可以很简单，材质和噪声能承担大量视觉复杂度；薄盒、薄带、薄壳都适合做这种抽象材料。；使用折射方向的二次 march，可以用较低成本暗示材质厚度和内部吸收。；发光雾不一定要… |

## 案例详解

### #202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例

- 原站：https://www.shadertoy.com/view/4tyXDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_refraction_fresnel）
- 技术标签：相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、Cubemap、鼠标、抗锯齿
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

透明玻璃材质的反射折射与菲涅耳教学案例。它用 cubemap 作为环境、checkerboard 作为参照平面，主物体默认是玻璃球；相机光线命中玻璃后按 Fresnel 权重混合外部反射和内部折射路径，内部路径会多次反射并按距离累积吸收。适合作为透明材质光线追踪的入门范例。

**做法拆解**

### Pass 与数据流 这是单 Image pass 的解析几何 ray tracer。唯一外部输入是 iChannel0 cubemap，用来给玻璃的反射和折射提供高频环境参照；没有 feedback buffer，也没有随机路径累积。mainImage() 只负责 orbit camera、鼠标控制、4x4 jittered SSAA 和 gamma correction，透明材质光路全部发生在 RayTracePixelColor() 与 GetObjectInternalRayColor() 中。 | 阶段 | 输入 | 输出 | 教学重点 | |---|---|---|---| | Camera / SSAA | iMouse、iTime、fragCoord | 16 条 jittered camera rays | 相机和采样只是画面稳定性层，和玻璃光路可以分开读。 | | 外部场景求交 | camera ray、解析球/盒/平面 | 最近命中对象和法线 | 平台 checkerboard 与 cubemap 是折射调试背景，主物体由 OBJECT_TYPE 切换球、盒、宝石。 | | 表面第一次命中 | 外部 IOR、内部 IOR、表面法线 | 外部反射色 + 内部折射入口 | RayTracePixelColor() 先用 Fresnel 分配反射/透射，再把折射光线送进物体内部。 | | 内部 bounce | 内部 ray、MAX_RAY_BOUNCES、吸收系数 | 折射出射贡献 + 内部反射续传 | GetObjectInternalRayColor() 累计内部距离，按 Beer 吸收…

**独特亮点**

透明材质调试需要一个有高频参照的背景，checkerboard 和 cubemap 都能让折射扭曲变得可见。；Fresnel 应同时影响反射和透射权重；边缘视角反射更强，正视角透射更强。；全内反射可以自然来自折射率和入射角判断，不需要手工画亮边。；Beer absorption 应按光线在介质内走过的距离累积，不能只乘一个固定颜色。；单 Image pass 也可以做教育向 ray tracer，只要对象数量少、求交解析、反弹次数有限。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#217 Shuffle box / 透明盒体色散实验、#672 Traced Tunnel / 粗糙反射方形隧道 shader、#297 Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader、#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例

**边界与注意**

- 这不是完整物理路径追踪；没有 rough refraction、色散、能量严格守恒、多光源重要性采样或真实 caustics。
- 主物体和棋盘都是解析几何，没有模型资源；真实复杂玻璃模型需要另外的 mesh/ray intersection 或 SDF 表达。
- 透明效果依赖 cubemap，缺少环境贴图时折射/反射会失去大量可读信息。

### #839 Creation Stone / 透明蓝色宝石/水晶 shader

- 原站：https://www.shadertoy.com/view/XdcyDM
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdcyDM-Creation_Stone.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_creation_stone_density_feedback）
- 技术标签：半透明、次表面散射与有机材质、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、纹理采样、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，image 1；input texture 2，buffer 1，cubemap 1；预览 完整可预览

**为什么读它**

Creation Stone 是一个透明蓝色宝石/水晶 shader。它先在 Buffer A raymarch 多面体外壳并缓存法线与距离，再在 Image pass 中折射进入内部密度场，混合 cubemap 反射、Fresnel、蓝色体积沉积和雪山式纹理。适合作为“宝石折射”“液态玻璃”“内部体积材质”的参考。

**做法拆解**

### 当前代码阅读 代码分成 Buffer A 和 Image 两层。Buffer A 负责容器形体 raymarching：用 hg_sdf 风格的 GDFVectors[19] 定义多面体/宝石切面，sdf(p) 对多组平面距离取最大值形成切割轮廓。Raymarch(Camera) 找到外表面，sdfNormal() 求法线，curv() 和 triplanar() 叠加微扰，最后把扰动后的法线放在 rgb，把命中距离放在 alpha。 Image pass 读取 Buffer A 的法线和距离后，执行透明介质渲染。FinalizeRaymarch(camera, bufA) 用 MEDIUM_ETA=.5757575 把视线折射进宝石内部，在固定步数里采样 density(p) 和 terrain(p)。这些函数通过 Worley、纹理噪声和 sine shaping 构建内部晶体沉积，近似出山体、雪线和浑浊层。Render() 再用 Fresnel 混合 cubemap 反射、折射体积色和内部沉积色。 这个实现的关键是把“外壳表面”和“内部介质”拆开。Buffer A 不直接给最终颜色，而是提供外壳交点、法线和厚度入口；Image 根据这份几何缓存做二次折射和内部采样。这样的结构比单 pass 玻璃球更适合做复杂宝石。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: cubemap 0681...785.png 系列<br>1: textur…

**独特亮点**

用 Buffer A 缓存外壳法线和距离，让 Image pass 专注折射和体积采样。；用多平面 GDF 组合快速得到宝石切割形体。；外部反射使用 cubemap，内部颜色用密度场积分，二者通过 Fresnel 权重合成。；在内部密度里混合 Worley、纹理噪声和分层高度函数，能做出“水晶里包着景观”的感觉。；法线可以带微扰后写入 buffer，使硬切面有更自然的局部纹理。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#944 marble / 玻璃弹珠 raymarch shader、#562 IcePrimitives / 可调参数的 SDF 冰材质基元展示、#899 Crystal Drops / 多 pass 透明液滴光学 shader

**边界与注意**

- 本地记录里没有看到明确许可字段；复用前仍应回看原 shader 页面和源码注释。
- 内部景观是 shader 密度场，不是可独立编辑的真实地形模型。
- 固定步数折射积分适合静态宝石，放到大场景或大量实例里成本会明显上升。

### #655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例

- 原站：https://www.shadertoy.com/view/slccDX
- 深读：[doc](../../../01-深读源文档/逐篇分析/slccDX-CURIOUS_CRYSTAL.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_refractive_crystal_volume）
- 技术标签：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、半透明、次表面散射与有机材质、SDF_Raymarching、Cubemap、纹理采样、抗锯齿
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个透明晶体里的体积散射案例。它用 SDF 平面切割生成 gem 外形，用 cubemap 做反射/折射环境，用 3D Perlin atlas 填充内部彩色密度，并通过近/远表面折射、Fresnel 和内部 Beer-Lambert 积分形成玻璃宝石效果。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Buffer B + Image 的折射晶体 shader。Buffer A 在前几个像素存相机极角、上一帧鼠标、相机位置、分辨率变化和鼠标按下状态，用于鼠标旋转观察。Buffer B 在第一帧或分辨率变化时生成噪声 atlas：R/G 通道存相邻 z layer 的 3D Perlin 噪声，B 通道存 2D 噪声 normal map。 Image pass 的外形是一个多面切割晶体。getSDF() 从大球开始，用 7 组旋转平面通过 opSmoothSub() 切出侧面、顶部和底部切面。distanceToScene() 先用正 SDF 找近表面，再在晶体内部用负 SDF 找远表面。getNormal() 算几何法线，getDetailNormal() 用 Buffer B 的 B 通道做 triplanar normal detail。 材质核心在 getEnvironment()：进入晶体时根据 IOR=2.0 折射 ray，在远表面再次折射到 cubemap；如果发生全反射则改用 reflect。同时 getInterior() 沿晶体内部做 20 步体积采样，getInternalDensity() 读取 3D Perlin atlas 并结合中心/顶部 mask 形成内部彩色密度，lightRay() 做短程光线衰减。最终 shading() 用 Fresnel 在内部透射颜色和表面反射 cubemap 之间混合，最后 ACES 和 gamma 输出。 Pass 结构如下： | Pass | Type | File | Input…

**独特亮点**

宝石外形可用球体减去多组旋转平面得到，参数比 mesh 更易程序化。；用正/负 SDF 两次 marching 可以找入射点和出射点，估算介质厚度。；3D 噪声 atlas + triplanar normal map 能同时服务内部体积和表面细节。；Fresnel 混合环境反射和内部透射，是透明材质的基本结构。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#839 Creation Stone / 透明蓝色宝石/水晶 shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#632 Playing marble / 玻璃弹珠/大理石球 shader、#992 Multiple Transparency / 手动 ray stack 的多透明物体实验

**边界与注意**

- 依赖 cubemap 和外部噪声纹理，资源缺失时效果退化明显。
- 内部体积只有 20 步，复杂细节靠噪声和调色补足。
- IOR 和全反射处理是视觉近似，没有完整多次折射路径。

### #992 Multiple Transparency / 手动 ray stack 的多透明物体实验

- 原站：https://www.shadertoy.com/view/XtyGWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtyGWD-Multiple_Transparency.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、Cubemap、纹理采样、Blur_Gaussian_Bokeh、色调映射、分形_空间折叠
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。

**做法拆解**

### Pass 与数据流 这篇是“多层透明 ray tree”的标准案例。它解决的是 Liquid in glass 没有解决的问题：一次命中透明物体时，反射和折射两条贡献都应该保留，而 GLSL 没有递归函数可用。作者用固定长度数组 RayInfo rayStack[12] 先前向展开反射/折射子光线，再从栈尾反向合成颜色。 | Pass | 输入 | 输出 | 教学作用 | |---|---|---|---| | Buffer A | channel 1 cubemap、channel 2/3 纹理、可读上一帧 buffer | HDR 颜色 + alpha 中的 CoC | SDF 场景、材质、光照、RayInfo rayStack[12]、透明 ray tree 展开与反向合成。 | | Image | iChannel0 = Buffer A | 最终颜色 | 读取 Buffer A 的 RGB 和 CoC，用黄金角 32 taps 做景深，再做 exposure、ColorGrade 和 Tonemap。 | Buffer A 可以分成三层数据流： 1. 场景层：Scene_GetDistance() 组织地面、gloss paint 球、玻璃球/碗、酒杯和酒液。iInsideObject 控制当前 ray 在某个透明物体内时该物体距离取反，从而找出射面。 2. 材质层：Scene_GetSurfaceInfo() 按 material id 输出 vR0、fSmoothness、fTransparency、fRefractiveIndex。玻璃 IOR 为 1.5，酒液 IOR 为 1.3，透明度和…

**独特亮点**

GLSL 中无法递归时，可以用固定数组模拟 ray tree，再反向合成子 ray。；透明材质需要同时记录当前 inside object 和 refractive index，才能判断出入介质。；子 ray 的能量阈值可用于早停，防止反射/折射栈爆满。；CoC 写入 alpha 后再做单独景深 pass，是 Shadertoy 多 pass 中常见结构。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#94 Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader

**边界与注意**

- RAY_STACK_SIZE 固定为 12，多层复杂透明会被截断。
- 折射、吸收和景深均为演示级近似，不是完整 path tracing。
- 代码把材质、场景和 stack 调度放在一个大 Buffer 中，后续维护成本高。

### #27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...

- 原站：https://www.shadertoy.com/view/3tfcRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tfcRS-Liquid_in_glass.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、流体、粒子、反应扩散与元胞自动机、SDF_Raymarching、Cubemap、键盘、鼠标、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 2，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、透明度和调试视图。

**做法拆解**

### Pass 与数据流 这篇是“玻璃容器与液体状态机”的最小核心案例。它和 Multiple Transparency 的区别很明确：这里没有保留反射/折射子树，也没有固定 ray stack；它沿一条 ray 前进，并维护当前 ray 正处在 air、glass 还是 water。教学重点是“介质状态和界面事件”，不是多透明对象的分支合成。 | Pass | 输入 | 输出 | 教学作用 | |---|---|---|---| | Buffer A | iChannel0 = Buffer A 上一帧、iChannel1 cubemap、iChannel2 keyboard、iMouse | 画面颜色，同时在前 5 个 texel 保存状态 | 读取/更新交互物理状态，构建容器/玻璃/水体 SDF，并在 march() 中维护 air/glass/water 介质状态。 | | Image | iChannel0 = Buffer A | 最终颜色 | 只复制 Buffer A，说明主体算法全部在 Buffer A。 | Buffer A 的数据流分两条线： 1. 状态线：readState() 从上一帧前 5 个 texel 读取容器位置 p、鼠标目标 q、液面法线/摆锤向量 v、角动量 L 和容器旋转四元数 pr；updateState() 用鼠标投影、简化 torque 和 slerp 更新它们；writeState() 把新状态写回同一批 texel。 2. 渲染线：相机 ray 进入 march()，先被变换到容器局部空间，再同时查询 sdfGlass() 和 sdfWater()；每遇到界面就根据…

**独特亮点**

交互物理状态可以和渲染结果共用一个 buffer，只要固定保留前几个 texel。；折射 marcher 要显式维护当前介质，不能只看最近 SDF。；refractFix 用全反射替代 GLSL refract 的零向量，能避免黑斑。；容器 SDF 和液体平面分离后，替换瓶子形状很容易。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#94 Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader、#562 IcePrimitives / 可调参数的 SDF 冰材质基元展示、#435 Heartfelt / 屏幕空间雨窗 shader、#417 Spout / 折射水柱 raymarch 实验

**边界与注意**

- 液体只是 pendulum-like 平面晃动，不是真正流体模拟。
- 透明折射依赖 cubemap 背景，缺少真实场景物体的多次折射。
- 所有状态写在同一个 buffer，改分辨率、清空或采样器设置错误都会影响交互连续性。

### #450 a study of glass / 多阶段玻璃折射研究 shader

- 原站：https://www.shadertoy.com/view/lttBzN
- 深读：[doc](../../../01-深读源文档/逐篇分析/lttBzN-a_study_of_glass.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、SDF_Raymarching、分形_空间折叠、反射_折射_Fresnel、体积渲染、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个多阶段玻璃折射研究 shader。它把不同 SDF impulse 作为周期性实验对象，在 raymarch 循环中追踪反射、折射、Fresnel、透射和 Beer-Lambert 吸收，展示透明物体内部结构与环境折射。

**做法拆解**

### Pass 与数据流 这篇也是单 Image pass，但它和 Reflect Refract TIR Fresnel RayT 的解析求交不同：这里用 SDF raymarching 处理透明物体。shader.json 声明了 SoundCloud musicstream 输入，但图像源码没有采样 iChannel0；视觉主体由程序 SDF、程序天空和 iTime 驱动。单帧接近白色时通常是 FADETIME=4 秒的阶段切换，不代表 shader 空白。 | 阶段 | 输入 | 输出 | 教学重点 | |---|---|---|---| | 时间阶段选择 | iTime、PERIODTIME=25、PERIOD mod 9 | 当前 impulse 形体 | 9 个玻璃实验轮播，前后 4 秒 fade-to-white。 | | SDF + 材质返回 | distanceField(p, out col, out ref, out trans, out absorb) | 距离、颜色、反射率、透射率、吸收 | 距离场不只给几何，还把透明材质参数随命中点一起传回。 | | 外部/内部 raymarch | inside、dmod = inside ? -1 : 1 | 命中距离和材质参数 | 从外部找入口用正距离，从内部找出射表面要反转距离语义。 | | 折反射循环 | MAX_BOUNCES=8、ragg、refraction | 多次反射/折射贡献 | 每次命中计算 Fresnel、reflect/refract、Beer 吸收并更新 inside 状态。 | | 后处理显示 | postProces…

**独特亮点**

距离函数可以同时返回材质参数，方便折射 raymarch 在命中点直接获取透射/吸收。；inside 状态配合 dmod=-1 是处理透明物体内部 marching 的关键。；Beer 吸收 exp(-absorb*t) 能让玻璃厚度和颜色相关联。；用周期切换多个 impulse，是整理材质实验合集的简单框架。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#839 Creation Stone / 透明蓝色宝石/水晶 shader、#944 marble / 玻璃弹珠 raymarch shader、#807 prism liquid / 透明棱镜与液滴的 raymarch 小品

**边界与注意**

- 当前本地截图接近白色，单帧不易观察所有玻璃阶段。
- 折射边界处作者也标注仍有 artifact，mint/minstep 需要谨慎调。
- 代码是学习型 glass study，物理正确性和视觉稳定性仍有折中。

### #562 IcePrimitives / 可调参数的 SDF 冰材质基元展示

- 原站：https://www.shadertoy.com/view/MscXzn
- 深读：[doc](../../../01-深读源文档/逐篇分析/MscXzn-IcePrimitives.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、PBR_BRDF
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

一个可调参数的 SDF 冰材质基元展示。它把多种 raymarched primitives 组合在同一场景里，通过内部 sphere tracing、折射出口追踪、反射、三平面噪声法线和 slider UI 演示半透明冰块的近似渲染。

**做法拆解**

### Pass 与数据流 这篇是“透明 SDF 出口追踪”的锚点案例。它不像 DragonBall 那类一次 cubemap 折射，也不是完整路径追踪，而是把普通 SDF 表面命中继续扩展成一条介质内路径：先从外部 hit 冰表面，再折射进入物体内部，用同一个 SDF 反向解释距离找出射面，最后从出口折射/反射去采样地面或天空。 | Pass | 输入 | 输出 | 教学作用 | |---|---|---|---| | Buffer A | iChannel0 = Buffer A 自反馈、iMouse | iChannel2 里的 slider 状态和右上 UI | 在像素 (0,0) 保存四个交互参数：粗糙法线、等值面厚度、冰色/调试、折射率。 | | Image | iChannel0 噪声纹理、iChannel1 地面纹理、iChannel2 Buffer A | 最终冰基元展示 | 读取 slider，raymarch 多个 SDF 基元，命中外层冰后执行反射、入射折射、内部出口追踪、二次折射和近似吸收/散射合成。 | Image pass 的数据流可以按 6 步读： 1. processSliders() 从 Buffer A 的 (0,0) 读 sliderVal，映射为 ROUGHNESS、ISOVALUE、ICE_COLOR、REFRACTION_IDX。 2. TRACE_geometry() 调 sphereTracing(..., false)，在外部距离场中找第一个冰表面或地面。 3. renderIce() 在入口点叠加三平面噪声法线，得到粗糙冰面 normal。 4. 同一个入口点分…

**独特亮点**

对透明 SDF 物体，命中外表面后还需要向内部继续 march 找出口。；折射、反射和内部旅行距离混合，是冰材质可信度的关键。；slider buffer 很适合材质实验，能直接调 roughness、厚度、色彩和折射率。；三平面噪声法线可以让冰表面粗糙而不需要 UV。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#839 Creation Stone / 透明蓝色宝石/水晶 shader、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader、#27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...、#275 Refraction + post proc / 实时 SDF 折射和后处理示例

**边界与注意**

- 源码标注 Creative Commons Non-commercial (NC) license。
- 作者也说明散射/消光是粗略近似，不是严格物理模型。
- UI slider 状态会影响外观，本地截图只是默认参数。

### #579 [SH18] The Eye / 程序化眼部特写

- 原站：https://www.shadertoy.com/view/MsKBDG
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsKBDG-_SH18_The_Eye.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、Cubemap、纹理采样、色散_RGB Shift、色调映射
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 1，cubemap 1；预览 完整可预览

**为什么读它**

一个程序化眼部特写。它用 SDF 拼出脸部和眼球结构，用折射 raymarch 找虹膜位置，再叠加虹膜噪声、血丝、皮肤 bump、环境反射、眨眼动画和后期色差，形成接近写实的单眼近景。

**做法拆解**

### 当前代码阅读 Buffer A 是完整主体渲染。Scene 用 Sphere、Box、UnionSoft、SubstractRound 拼出脸部、眼眶、眼睑、眉骨、面颊和眼球；EyelidCutSDF 控制眼睑开口，EyeballSDF 加眼球和角膜隆起，IrisScene 专门用于虹膜折射后的二次 march。CastRay march 外部形体，命中眼球后如果落在虹膜区域，会用 refract 得到折射方向并用 CastIrisRay 找到虹膜 UV。 材质层也很细：IrisTexture 用噪声做放射状虹膜纹理，VeinTexture 多次旋转线段制造血丝，SkinHeight 把皮肤和石化纹理混合成 bump，EnvBRDFApprox 加移动端 PBR 近似和 cubemap 反射。时间轴里有眼球转动、眨眼、镜头推进、石化 fade。Image pass 只做色差、vignette 和 gamma。 ### 教学拆解建议 - 标签建议：程序眼睛、解剖式 SDF、角膜折射、虹膜二次 march、皮肤材质 mask、多 pass 后期。 - 教学中应拆成三层图：几何 SDF 层、眼球折射层、材质/后期层。 - 资源依赖需要保留：噪声纹理、皮肤/石化纹理、cubemap 对最终质感影响很大。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：综合案例。 学习说明： 一个程序…

**独特亮点**

写实眼睛要分清几何层：眼白/角膜、虹膜凹面、眼睑切口、眼角和皮肤。；虹膜不只是贴色，折射后的二次 raymarch 能显著提升湿润深度。；表情动画可以由少量全局参数驱动 SDF 组合，而不是逐点手调。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#217 Shuffle box / 透明盒体色散实验、#43 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射...、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#720 Fractured Orb / 碎裂透明球体 shader

**边界与注意**

- 依赖噪声纹理、石材/皮肤纹理和 cubemap。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #899 Crystal Drops / 多 pass 透明液滴光学 shader

- 原站：https://www.shadertoy.com/view/XlSBRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlSBRW-Crystal_Drops.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、鼠标、Blur_Gaussian_Bokeh、色散_RGB Shift
- Pass/Input：pass buffer 2，image 1；input buffer 2，cubemap 1；预览 完整可预览

**为什么读它**

Crystal Drops 是一个多 pass 透明液滴光学 shader。它用 metaball SDF raymarch 出晶体水滴，通过 cubemap 做环境折射/反射，再把深度交给后处理 pass 生成锐化、景深、bokeh、色差、畸变和胶片颗粒。知识库中适合作为“液态玻璃/透明液滴”“DOF bokeh 后处理”“cinematic optical shader”的参考。

**做法拆解**

### 当前代码阅读 代码结构为 Buffer A + Buffer B + Image，复杂度为 medium。A 负责 raymarch 透明液滴并输出颜色+深度，B 根据深度做锐化和 bokeh DOF，Image 做桶形畸变、色差、胶片颗粒、gamma 和暗角。 主要技术归类应收敛为：metaball droplets、refractive raymarching、cubemap environment refraction、depth output for DOF、bokeh blur、sharpen filter、barrel distortion、chromatic aberration、film grain、cinematic letterbox。 - GLSL 行数：412 - GLSL 字节数：11718 - 主要函数名：Hash22, PrintInt, SampleDigit, barrelDistortion, bokeh, calcNormal, calcTime, depthToMask, env, filmGrainColor, hash41, mainImage, map, nrand, setCamera, sharpen, smin, spline, tonemapping - bufferReads: 0 - textureSamples: 13 - loops: 5 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 7 - lightingMentions: 0 - derivativeMentions: 0 P…

**独特亮点**

主形体和多个小球用 smooth min 组合，可以快速生成液滴聚合/晶体泡泡质感。；透明材质不一定要完整路径追踪；用环境 cubemap + 反射/折射混合 + 内部吸收 mask 就能得到强烈光学感。；第一 pass 输出 depth，第二 pass 用 depth mask 做 DOF，是 Shadertoy 多 pass 后处理的清晰模板。；Golden angle spiral bokeh 适合有限采样下做柔和散景。；色差、桶形畸变、胶片颗粒和 letterbox 对“电影镜头”观感贡献很大，应作为整体设计的一部分。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#720 Fractured Orb / 碎裂透明球体 shader、#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#275 Refraction + post proc / 实时 SDF 折射和后处理示例、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader

**边界与注意**

- 环境折射依赖 cubemap 输入，换环境会显著改变液滴视觉。
- DOF pass 有 80 次 bokeh 采样，分辨率高时成本不低。
- 光学是近似方案，没有真实多次折射、焦散或厚玻璃能量守恒。

### #217 Shuffle box / 透明盒体色散实验

- 原站：https://www.shadertoy.com/view/7t3SW8
- 深读：[doc](../../../01-深读源文档/逐篇分析/7t3SW8-Shuffle_box.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、PBR、BRDF、粗糙度与金属度、SDF_Raymarching、纹理采样、色散_RGB Shift、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个透明盒体色散实验。它用 SDF 生成动态扰动的 box/line 结构，并把渲染写成多波长、多 bounce 的折射循环，通过每个波长不同 IOR、环境光和全反射分支制造出 shuffle box 的玻璃色散效果。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张噪声/蓝噪纹理用于抖动波长。map 构造一个被正弦扰动的 box SDF，并附带不同 material id：主壳体、内外壁/线结构、背景辅助元素。march 最多 800 步，支持 invertg 在内外折射时反转距离符号，法线用四面体采样。 主渲染先做一次 firstHit，然后外层 MAX_DISPERSE 遍历波长，内层 MAX_BOUNCE 处理多次反射/折射。每个 wavelength 用 ior = mix(1.2, 1.8, wavelength)，并用纹理随机扰动，产生 RGB 分离。命中表面后加 light、fresnel、env；遇到全反射则用 reflect，否则 refract，并在内外之间切换 invert。最后按 spectrum 给不同波长上色。 ### 教学拆解建议 - 标签建议：玻璃折射、光谱色散、多 bounce、内部界面追踪、SDF 符号反转、全反射。 - 手册中应画出 first hit -> wavelength loop -> bounce loop -> invert sign -> spectrum accumulate。 - 需要注明它是视觉近似，不适合作为物理准确的玻璃路径追踪模板。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、PBR、BRDF、粗糙度与金属度。难度 5，定位：进阶样本。 学习说明： 一个透明盒体色散实验。…

**独特亮点**

色散可以用外层 wavelength loop 近似，每个波长使用不同 IOR 和 spectrum 权重。；对薄壳/玻璃体 raymarch 时，进入物体后可通过距离符号反转追踪内部界面。；用噪声纹理抖动 wavelength 能缓和色散采样带状纹。；背景线框/hex pattern 对折射材质很重要，能提供可见的扭曲参照。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#579 [SH18] The Eye / 程序化眼部特写、#438 A lonely diamond... / raymarch 透明钻石 shader、#297 Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader

**边界与注意**

- 800 步 marching 加多波长多 bounce 成本高。
- invert *= -1 是作者也承认不完全物理正确的视觉取舍。
- SDF 几何和材质 id 交织在一起，扩展成通用玻璃 renderer 需要重构。

### #297 Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader

- 原站：https://www.shadertoy.com/view/ld3SDl
- 深读：[doc](../../../01-深读源文档/逐篇分析/ld3SDl-Fast_Thin-Film_Interference.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体、曲线_线段距离、SDF_Raymarching、Cubemap、纹理采样、色散_RGB Shift、Domain Warping
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个快速薄膜干涉和色散模拟 shader。它 raymarch 一个透明泡状体，用膜厚纹理、波长相关 IOR、Fresnel、反射/折射 cubemap 采样和重采样，把肥皂泡式彩虹干涉做在实时 fragment shader 中。

**做法拆解**

### 当前代码阅读 shader 用 sdf raymarch 一个被噪声扰动的泡状体，calcNormal 求法线。光学部分把可见光分成两组 wavelength sample，iorCurve 用波长变化模拟 chromatic dispersion，attenuation 用膜厚和入射角的 cosine 计算薄膜干涉强弱。膜厚来自 fancyCube(iChannel1, normal, THICKNESS_CUBEMAP_SCALE, 0.0)，所以表面色彩随法线和纹理变化。 命中后先计算 fresnel 反射，sampleCubeMap 对反射方向采样；再分别对 RGB 的折射方向 refract(rd, normal, ior) 采样背景，resampleColor 把不同波长/方向重采样回 RGB。最后用 contrast 增强颜色。注释里还保留 REFLECTANCE_ONLY 用于只看反射分量。 ### 教学拆解建议 - 标签建议：薄膜干涉、色散、Fresnel、cubemap 反射折射、多波长采样、膜厚纹理。 - 教学中应注明这是 fast approximation，适合实时 shader，不是完整光学模拟。 - 可与普通玻璃、彩虹油膜、soap bubble、chromatic aberration 案例互相索引。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体。难度 5，定位：进阶样本。 学习说明： 一个快速薄膜干涉和色散…

**独特亮点**

彩虹泡泡不要只调 hue，应显式建模膜厚、波长、入射角和 Fresnel。；按不同波长算折射方向，再重采样 RGB，可以得到比简单色偏更可信的色散。；REFLECTANCE_ONLY 这种调试开关适合复杂光学 shader。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#217 Shuffle box / 透明盒体色散实验、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#579 [SH18] The Eye / 程序化眼部特写、#899 Crystal Drops / 多 pass 透明液滴光学 shader

**边界与注意**

- 依赖 cubemap 和膜厚纹理。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #435 Heartfelt / 屏幕空间雨窗 shader

- 原站：https://www.shadertoy.com/view/ltffzl
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltffzl-Heartfelt.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：3 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_heartfelt_rain_window_deep）
- 技术标签：水体与海面、Bloom、景深、运动模糊、色调映射与风格化后期、高度场追踪、SDF_Raymarching、鼠标、纹理采样、色调映射、Hash_随机
- Pass/Input：pass image 1；input musicstream 2，texture 1；预览 完整可预览

**为什么读它**

一个屏幕空间雨窗 shader。它用 hash 网格生成静态小水珠，用带随机相位和竖向形波的 DropLayer2 生成滑落大水滴和拖尾，再把合成出的水滴高度场转成法线，扰动背景纹理采样坐标，并用 textureLod 控制雾化玻璃的焦距。HAS_HEART 分支进一步用程序心形场控制雨量、模糊和时间节奏，让技术性的雨滴折射变成带叙事感的“悲伤雨窗”。 在学习地图里，它是学习程序水滴最好的入口之一：代码规模不大，层次清楚，效果直接，而且它把“水滴形状”“水滴轨迹”“折射法线”“背景焦距”“情绪后处理”拆成了容易单独观察的模块。

**做法拆解**

### 当前代码阅读 这是一个单 Image pass 的程序雨窗。输入里有一张背景 texture，以及两路 SoundCloud 音乐/雨声资源；不过当前 GLSL 实际只采样 iChannel0 背景图，musicstream 更像 ShaderToy 页面上的氛围资源，不是画面生成的必要输入。也就是说，视觉算法可以在本地预览里成立，缺音频主要损失情绪包装。 代码的核心是把雨滴拆成三个层次： 1. StaticDrops 生成固定在玻璃上的小水珠。它把 UV 放大到高频网格里，用 hash 给每个格子分配随机位置和淡入淡出时间，再用距离场形成圆形小滴。 2. DropLayer2 生成向下滑落的大水滴和拖尾。它把画面切成较宽的竖向 cell，让每列水滴有不同的随机相位；水滴的横向位置会随 sin(y+sin(y)) 轻微摆动，纵向位置由 Saw 形波推进。主水滴后面还有 trail 和 trailFront，用来模拟玻璃被水划开后的湿痕。 3. Drops 把静态小滴、一层正常尺度滑落滴和一层更大尺度滑落滴合并，返回两个关键信息：水滴 mask 和拖尾强度。 主函数并不直接把水滴画成白色圆点。它先从 Drops 得到一个屏幕空间高度/遮罩场，再用相邻采样估算水滴法线：正常路径会用偏移 e=.001 重新采样 Drops，由 cx-c.x、cy-c.x 得到法线方向；廉价路径则可以用 dFdx/dFdy。这个法线 n 被加到背景采样坐标上，形成玻璃折射。 模糊来自 textureLod(iChannel0, UV+n, focus)。focus 会在最大模糊和最小模糊之间变化：拖尾区域让背景像被雨水擦开，主水滴…

**独特亮点**

水滴可以作为 2D height field，而不需要真的建模。；多层不同速度/尺度的 drops 能同时表现水珠和滑落痕迹。；用 mip/focus 控制背景模糊，再用法线偏移制造折射。；拖尾不只是透明度痕迹，也可以参与降低背景模糊，表现雨水擦开雾化玻璃。；程序心形、时间 remap 和后处理配合，可以把一个材质效果扩展成叙事性 shader。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#417 Spout / 折射水柱 raymarch 实验、#106 Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现、#672 Traced Tunnel / 粗糙反射方形隧道 shader、#27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...

**边界与注意**

- 当前 GLSL 没有采样 musicstream，完整页面里的音乐/雨声是氛围资源，本地截图只能验证视觉部分。
- 背景来自 2D texture，复用时要替换成自己的背景图或程序背景。
- CC BY-NC-SA，后续用途需过滤。

### #81 Raymarched Reflections / 清晰的 raymarch 反射教学场景

- 原站：https://www.shadertoy.com/view/4dt3zn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dt3zn-Raymarched_Reflections.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、Hash_随机、法线_阴影_AO、路径追踪、PBR_BRDF、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个清晰的 raymarch 反射教学场景。它在重复空间中生成随机偏移的圆角盒子，先追踪主射线并计算阴影，再从命中点发出一次反射射线，用较低精度得到二次命中颜色并混入主材质，展示 SDF 场景中镜面反射的基本流程。

**做法拆解**

### 当前代码阅读 这是一个专门教学 raymarched reflection 的单 pass。map 把空间重复到单位 cell，每个 cell 里放一个圆角球形 box，并用 cell ID 生成微小随机偏移，避免排列太死。主 trace 用 96 步较高精度 marching；反射用 traceRef，步数降到 48 且阈值放宽，因为反射细节可以稍微粗糙。 渲染流程很清楚：第一束 ray 命中后计算 normal、对象颜色、点光照和软阴影；随后把 ray 按 normal reflect，从命中点稍微偏移后继续第二次 marching，得到反射命中的颜色，再按 35% 加回主颜色。阴影只算第一跳，作者有意保留这种成本权衡。对象颜色由 3D cell 的 checker/随机调色得到。 ### 教学拆解建议 - 标签建议：SDF 反射、二次 raymarch、圆角盒重复、反射成本控制、soft shadow、教学示例。 - 教学中应明确 normal 偏移防止自相交，这是反射 ray 的关键细节。 - 可与 PBR 反射、屏幕空间反射、path tracing 反射章节互相连接。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching。难度 3，定位：教程样本。 学习说明： 一个清晰的 raymarch 反射教学场景。它在重复空间中生成随机偏移的圆角盒子，先追踪主射线并计算阴影，再从命中点发出一次反射射线，用较低精度得到二次命中颜色并混入主材质，展示 SDF 场景中镜面反…

**独特亮点**

反射射线可以使用更少步数和更松阈值，把成本控制住。；从命中点发反射 ray 时必须沿 normal 轻微偏移，避免再次命中自身。；教学 shader 适合把成本取舍写得直白，后续归档时很有解释价值。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#944 marble / 玻璃弹珠 raymarch shader、#271 simple refraction test / SDF 透明折射路径测试、#43 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射...、#362 Cosmic Marble / 透明 marble blob 的 raymarch 示例

**边界与注意**

- 只做一次反射，而且反射点不再计算阴影，物理准确性有限。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader

- 原站：https://www.shadertoy.com/view/7tjSDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/7tjSDh-Bidirectional_Laser_Tracer.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_bidirectional_laser_path_tracer）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期、Cubemap、键盘、色散_RGB Shift、色调映射、Hash_随机
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，keyboard 2，cubemap 1；预览 视觉可预览

**为什么读它**

一个带相机控制的双向激光路径追踪 shader。它先追踪并缓存激光路径，再在相机路径的表面或体积散射点上重要性采样这些光路段做 next event estimation，从而渲染折射体、散射介质和光谱分离的彩色激光实验。

**做法拆解**

### 当前代码阅读 结构分三层。Buffer A 是控制器，保存相机位置和姿态，支持 WASD、QR、R、N 等按键。Common 很大，包含相机、四元数、随机数、谱色转换、材质和几何相交等底层工具。Buffer B 是核心 path tracer，Image pass 只把累积 buffer 除以样本数并 tone map。 关键不是普通单向 path tracing，而是“先存一条激光路径，再用它做 next event estimation”。traceLaser 生成并保存光源路径；importanceSamplePath 按路径段长度以及与相机路径段的距离给激光路径段加权；connectPath 在相机路径命中或体积散射时，重要性采样一段激光路径并尝试连接。processHit 处理表面散射/折射，iVolume 为介质散射提供随机事件。这样激光穿过透镜和体积时，采样更容易打到真正有贡献的光路。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。 学习说明： 一个带相机控制的双向激光路径追踪 shader。它先追踪并缓存激光路径，再在相机路径的表面或体积散射点上重要性采样这些光路段做 next event estimation，从而渲染折射体、散射介质和光谱分离的彩色激光实验。 学习要点： - 对细激光这类低概率光源，缓存光源路径比盲目从相机路径采样更有效。 - …

**独特亮点**

对细激光这类低概率光源，缓存光源路径比盲目从相机路径采样更有效。；路径段重要性可结合段长度和到相机路径的距离来估算。；光谱转 RGB 能让折射/色散在路径追踪里自然出现。；控制器 buffer 与累积 buffer 分离，适合长期采样和交互相机。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#992 Multiple Transparency / 手动 ray stack 的多透明物体实验、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#94 Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 结果依赖多帧累积，单张截图仍有明显噪声。
- 分类时应优先标为 bidirectional path tracing / laser caustics / volumetric scattering，而不是普通光束效果。

### #267 Cloudy crystal / CC0 云晶体 shader

- 原站：https://www.shadertoy.com/view/fdlSDl
- 深读：[doc](../../../01-深读源文档/逐篇分析/fdlSDl-Cloudy_crystal.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_crystal）
- 技术标签：云、雾、烟与体积积分、相机射线与解析几何求交、空间重复、镜像、折叠与分形距离估计、解析几何求交、SDF_Raymarching、色调映射、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

CC0 云晶体 shader。它用四次球体解析求交生成圆角玻璃晶体外壳，用折射 ray 在内部 marble fractal 密度场中 marching 出青蓝/洋红云团，再叠加 sky reflection、Fresnel、高光和后处理。

**做法拆解**

### 当前代码阅读 这是 single image pass。核心是一个四次超球体/rounded crystal 的解析求交，加上内部 marble fractal 的体积 marching。 关键路径： - raySphere4() 解析求四次球体外表面交点；iraySphere4() 通过反向外交点求内部离开点。 - sphere4Normal(pos) 用 pos^3 得到四次球体法线，使外形呈圆角立方而非普通球。 - skyColor() 提供天空、太阳高光、地面网格和假软阴影，是反射/折射的环境来源。 - marble_df(p) 来自 marble fractal 思路：反复做 scale*abs(p)/dot(p,p)-scale、复数平方和轴轮换，积累内部密度。 - marble_march(ro,rd,tminmax) 在晶体内部区间积分 marble_df，把密度转成青蓝/洋红/亮点颜色。 - render() 先求外壳交点，计算法线、折射 ray 和反射 ray；内部颜色来自 render1(pos,refr)，外壳高光来自 Fresnel、sky reflection 和 specular。 - postProcess() 做 gamma、对比度、轻微去饱和反向混合和暗角。 这个样本适合学习“解析壳体 + 内部体积/分形”的组合：外表面负责玻璃形状和 Fresnel，内部 marching 负责云状内容。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image |…

**独特亮点**

四次球体/超椭球能快速得到“圆角立方玻璃”外形，比 SDF marching 外壳更便宜。；外壳解析求交和内部体积 marching 可以分开写，结构清楚且易于替换内部内容。；透明晶体的观感来自 Fresnel reflection、内部发光密度、地面/天空环境三者叠加。；CC0 样本适合提炼成内部知识库的基础代码参考。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#632 Playing marble / 玻璃弹珠/大理石球 shader、#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#892 Protophore / 摄影棚布光的反射分形物体、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader

**边界与注意**

- 虽然源码声明 CC0，内部 marble fractal 灵感来自另一个 shader，复用时仍建议保留来源说明。
- 这是风格化折射，refrIndex 小于 1 的设定服务视觉，不是物理玻璃参数。
- 内部体积没有真实光传输或阴影，只是沿折射 ray 累积彩色密度。

### #275 Refraction + post proc / 实时 SDF 折射和后处理示例

- 原站：https://www.shadertoy.com/view/flGyDd
- 深读：[doc](../../../01-深读源文档/逐篇分析/flGyDd-Refraction_post_proc.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、Bloom_Glow、色散_RGB Shift、色调映射、法线_阴影_AO
- Pass/Input：pass buffer 2，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个实时 SDF 折射和后处理示例。它用有限 bounce、内外侧 marching、Fresnel、Beer 吸收和 bloom，把简单 torus/球体做成玻璃感强的画面。

**做法拆解**

### Pass 与数据流 这篇是 IcePrimitives 之后的紧凑变体：它没有 slider，也不展示很多基元，而是用很少的代码把“透明 SDF 内外状态机 + 后处理 glow”拆成三个 pass。学习时要把玻璃主体和 bloom 分开看，主体的折射来自 Buffer A，画面高级感很大一部分来自 Buffer B 的模糊扩散和 Image pass 的 ACES/sRGB。 | Pass | 输入 | 输出 | 教学作用 | |---|---|---|---| | Buffer A | 无外部纹理 | 透明 torus/球体的 raw HDR color | df() 组合几何并写 g_mat/g_beer，render() 用最多 6 次 bounce 维护 inside/outside、反射、折射和 Beer 吸收。 | | Buffer B | iChannel0 = Buffer A、iChannel1 = Buffer B | bloom/blur 后的 HDR color | dblur() 用 30 次旋转采样扩散高亮，形成折射体周围的光晕。 | | Image | iChannel0 = Buffer B | 最终 LDR color | aces_approx() 压缩 HDR，再做 sRGB 输出。 | Buffer A 的数据流是：相机 ray -> render() -> 当前是否在介质内 -> 带 dfactor 的 raymarch -> 命中点材质副作用 g_mat/g_beer -> Fresnel/反射/折射 -> 如果在内部就按行进距离 Beer 衰减 -> 更新 r…

**独特亮点**

折射 SDF 需要显式记录光线是否在物体内部，并反转 distance marching 方向。；Beer 吸收可以只按内部行进距离指数衰减，成本低但能明显增加玻璃厚度感。；主渲染和 bloom 分 pass 写，Image pass 只做 tonemap，结构清晰且便于调试。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#720 Fractured Orb / 碎裂透明球体 shader、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass...

**边界与注意**

- 反射/折射选择是实时近似，不是能量严格守恒的路径追踪。
- 场景几何少，主要价值在折射流程和后处理，而不是复杂建模。

### #277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass...

- 原站：https://www.shadertoy.com/view/fljGWV
- 深读：[doc](../../../01-深读源文档/逐篇分析/fljGWV-Refractive_Index.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_feedback_refraction）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、火焰、极光、闪电、等离子与能量线、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、Bloom_Glow、色散_RGB Shift、色调映射、分形_空间折叠
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Refractive Index 是一个“先追激光路径，再从相机看折射场”的小型 multipass 折射样本。它用随机 IOR 近似色散，用 capsule SDF 表示激光线段，用上一帧反馈稳定噪声。适合作为折射、色散、体积光和 feedback denoise 的学习条目。

**做法拆解**

### 当前代码阅读 代码结构为 self-feedback Buffer A + Image，复杂度为 medium。Buffer A 先追踪激光在折射几何中的碰撞点和方向，再把激光线段加入场景 SDF 并从摄像机 raymarch，最后混合上一帧；Image 做 smoothstep 和 gamma。 主要技术归类为：SDF raymarching、refraction/reflection fallback、chromatic aberration by per-pixel IOR、laser path accumulation、capsule SDF light beams、temporal feedback denoising。 - GLSL 行数：208 - GLSL 字节数：5269 - 主要函数名：box, caps, map, map2, rnd, rot, mainImage - bufferReads: 0 - textureSamples: 2 - loops: 4 - noiseMentions: 3 - raymarchMentions: 1 - sdfMentions: 15 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buffe…

**独特亮点**

把激光路径的碰撞点存到数组，再把相邻点变成 capsule SDF，可以把 ray path 可视化到场景里。；每像素轻微扰动 IOR 并映射到 RGB，是低成本 chromatic aberration / dispersion 方法。；refract 失败时 fallback 到 reflect，能避免全反射导致路径中断。；对 noisy raymarch 结果与上一帧混合，是 live coding 场景中很实用的稳定办法。；将重计算留在 Buffer A，Image pass 只做 tone/gamma，结构简单清晰。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#275 Refraction + post proc / 实时 SDF 折射和后处理示例、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader、#839 Creation Stone / 透明蓝色宝石/水晶 shader、#562 IcePrimitives / 可调参数的 SDF 冰材质基元展示

**边界与注意**

- IOR 按像素随机，不是物理准确的材料色散；视觉上有效但不是严格光学模型。
- 激光最多记录 10 个点，复杂几何内的多次反射/折射会被截断。
- 反馈混合会造成拖影，适合风格化画面，不适合精准瞬态模拟。

### #391 Bubble Buckey Balls / 重复 buckyball SDF 场景

- 原站：https://www.shadertoy.com/view/lslSRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/lslSRf-Bubble_Buckey_Balls.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_buckyball_sdf_plausible_shading_deep）
- 技术标签：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体、曲线_线段距离、SDF_Raymarching、Cubemap、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass image 1；input cubemap 2；预览 完整可预览

**为什么读它**

Bubble Buckey Balls 是一个重复 buckyball SDF 场景，亮点在“几何对称构造 + 相对完整的材质光照”。它用黄金比例坐标、球 SDF 和线段 SDF 生成球/杆笼状结构，再通过空间重复制造大量泡泡团；材质层使用 roughness、metallic、Fresnel、GGX-like specular、cubemap 环境采样、AO 和软阴影，让粉紫泡泡具有反射和软糖感。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖两套 cubemap，用于环境反射和不同粗糙度的环境光。代码不是简单 Lambert，而写了较完整的 BRDF 近似。 - GLSL 行数：609 - GLSL 字节数：18389 - 主要函数名：buckeyballsobj, segmentdf, spheredf, chamberobj, scenedf, distmarch, calcNormal, calcAO, calcSoftShadow, material, integrateDirLight, integrateEnvLight, shadeSurface - 关键技术：SDF sphere/segment、golden ratio buckyball 坐标、空间重复、材质 ID、GGX-like specular、Fresnel、environment lighting、AO/soft shadow ### buckyball 几何 buckeyballsobj(p, mr) 用黄金比例相关坐标手写出一组顶点。代码先对位置取 abs(p)，利用八象限对称减少显式点数量。球体由 spheredf(ap - point, mr) 生成；杆件由 segmentdf(ap, a, b, br) 生成。 返回值是 vec2(distance, materialId)，球和杆使用不同材质 ID。这样场景不是只知道“离表面多远”，还知道命中的是泡泡球还是连接杆。 ### 重复空间和动画半径 scenedf 把空间平移后按 6 单位重复：mod(mp, vec3(6)) - vec3(3)。每个…

**独特亮点**

对称结构优先用 abs(p) 折到一个象限，减少代码量。；复杂 SDF 场景应尽早引入 material ID。；分子、网格、骨架类形体可由 sphere + segment 组合。；fantasy 材质也可以借用 PBR 的 roughness/metallic/Fresnel 组织方式。；重复空间加每格轻微半径变化，能快速制造群体动画。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#944 marble / 玻璃弹珠 raymarch shader、#807 prism liquid / 透明棱镜与液滴的 raymarch 小品、#839 Creation Stone / 透明蓝色宝石/水晶 shader、#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例

**边界与注意**

- 作者也指出需要优化；几何和光照都偏重，移动端压力较大。
- buckyball 点和杆是手写坐标，换拓扑不方便。
- 透明泡泡感主要来自颜色和环境反射，不是真正多层折射。

### #43 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射...

- 原站：https://www.shadertoy.com/view/4d3GW7
- 深读：[doc](../../../01-深读源文档/逐篇分析/4d3GW7-2015_12_12.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、解析几何求交、SDF_Raymarching、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个折射实验：透明 icosahedron 外壳先折射视线，折射 ray 再命中内部旋转球/盒。背景是发光网格和调色天空，外壳与内部实体都用镜面高光增强玻璃感。

**做法拆解**

### 当前代码阅读 单 Image pass，源码像 glslify 打包结果，函数名带 hash 后缀。它拆了两个距离场：mapRefract 是一个透明 icosahedral 外壳，mapSolid 是内部随时间旋转的球/盒混合体。两个对象分别有 ray intersection 和 normal 函数。 mapRefract 用 10 个方向向量的最大绝对点积构造 icosahedron 距离。主函数先用 orbit camera 追踪外壳命中点，算外壳 normal 后用 refract(rd,nor,0.97) 得到折射光线，再沿折射光线 raymarch 内部 mapSolid。如果击中内部实体，就用两盏灯、Cook-Torrance specular 和 diffuse 着色；否则采样 bg。 背景 bg 用 palette 和随机噪声做天空色，并与地面平面交点生成发光网格。最终还把外壳表面本身的 Cook-Torrance 高光叠加到颜色上，再做 vignette 和 RGB smoothstep 分级。 ### 教学拆解建议 - 画出外壳命中点、法线、入射 ray、折射 ray、内部命中的流程图。 - 和真实玻璃/多次折射案例对比，标注它省略了出射和全反射。 - 把 glslify hash 名称还原成语义伪代码，降低阅读门槛。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。 学习说明： …

**独特亮点**

外层透明物和内层实体可分两个 SDF/map，先命中外层，再用 refract ray 查询内部。；多面体距离可用若干法向点积最大值快速构造。；发光网格背景与折射物体搭配，能清楚显示折射方向变化。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#579 [SH18] The Eye / 程序化眼部特写、#944 marble / 玻璃弹珠 raymarch shader、#217 Shuffle box / 透明盒体色散实验、#277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass...

**边界与注意**

- 只做单次折射，没有真正处理出射点、全反射和多层介质。
- glslify 展开后的 hash 函数名可读性差，手工维护不友好。
- 作者描述也说明准确性/美学仍有改进空间。

### #94 Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader

- 原站：https://www.shadertoy.com/view/4ldGDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ldGDB-Displacement_with_Dispersion.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：流体、粒子、反应扩散与元胞自动机、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、键盘、纹理采样、色散_RGB Shift、Domain Warping、法线_阴影_AO
- Pass/Input：pass buffer 2，image 1；input buffer 3，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个由反馈动力系统驱动的色散位移 shader。它先在 buffer 中生成流动向量场，再在最终 pass 里沿位移方向进行多波长采样，把图像扭成带红绿蓝分离的液态玻璃效果。

**做法拆解**

### 当前代码阅读 Buffer A 和 Buffer B 都在生成随时间演化的向量/状态场。Buffer A 中有非线性函数、Gaussian 邻域、对角方向采样和 advection，像一个会断裂、聚合的动力系统；Buffer B 再做类似流体的反馈推进。鼠标可以向系统注入扰动。 Image pass 读取这些 buffer 得到位移方向和局部导数，再做色散采样。sampleWeights(wl) 给不同波长分配 RGB 权重，sampleDisp 沿位移方向做 64 次带波长偏移的采样并加权合成，于是红绿蓝分量不会落在同一点，产生玻璃折射/色散感。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：流体、粒子、反应扩散与元胞自动机、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：进阶样本。 学习说明： 一个由反馈动力系统驱动的色散位移 shader。它先在 buffer 中生成流动向量场，再在最终 pass 里沿位移方向进行多波长采样，把图像扭成带红绿蓝分离的液态玻璃效果。 学习要点： - 把“生成位移场”和“用位移场做折射/色散”拆成不同 pass，能获得更复杂的时间演化。 - 用多次采样模拟不同波长偏移，是做 chromatic dispersion 的直接办法。 - 鼠标向反馈系统注入扰动，比单纯修改最终图像更有生命感。 - 局部导数可用来决定采样方向和法线感，使位移不只是平移纹理。 练习方向： - 第一阶段只看反馈状态，不看最终图片。把 …

**独特亮点**

把“生成位移场”和“用位移场做折射/色散”拆成不同 pass，能获得更复杂的时间演化。；用多次采样模拟不同波长偏移，是做 chromatic dispersion 的直接办法。；鼠标向反馈系统注入扰动，比单纯修改最终图像更有生命感。；局部导数可用来决定采样方向和法线感，使位移不只是平移纹理。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...、#992 Multiple Transparency / 手动 ray stack 的多透明物体实验、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#275 Refraction + post proc / 实时 SDF 折射和后处理示例

**边界与注意**

- 多 buffer 反馈和 64 次色散采样成本都不低。
- 效果依赖历史帧，截图只能代表某一时刻的系统状态。
- 这种算法更像动态滤镜/介质，不直接生成具名物体。

### #106 Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现

- 原站：https://www.shadertoy.com/view/4ljXDy
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ljXDy-Rain_Screen.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：2 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：水体与海面、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、高度场追踪、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、fBM_多层噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Rain Screen 可作为“背景纹理折射类雨窗”的最小实现。复刻时只需要一张背景图、droplet height function 和法线差分；无需 buffer、物理水流或真实粒子系统。

**做法拆解**

### 当前代码阅读 代码结构是单 image pass 的程序化雨滴法线折射，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：109 - GLSL 字节数：3095 - 主要函数名：blob_noise, blob_noise_normal, blob_noises, blob_noises_normal, drop, grid_noise, hash, mainImage - bufferReads: 0 - textureSamples: 3 - loops: 4 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/8de3a3924cb95bd0e95a443fff0326c869f9d4979cd1d5b6e94e2a01f5be53e9.jpg | 0:4dfGRr | 核心链路： - grid_noise 把空间分格，遍历当前…

**独特亮点**

用邻格 hash 生成 droplet center，比显式维护大量水滴粒子便宜很多。；blob_noise 把距离转为圆滑高度凸起，适合做湿玻璃上的局部水滴。；多层不同尺度和下落速度的 blob noise 能模拟大小水滴叠加和下滑感。；高度场中心差分得到法线后偏移背景 UV，是雨窗折射最直接的做法。；单 pass 纹理折射适合做前端背景滤镜或 post effect 原型。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#148 Water / 2D 水波折射 shader、#435 Heartfelt / 屏幕空间雨窗 shader、#621 DragonBall / 极简透明橙色球 SDF shader、#27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...

**边界与注意**

- 依赖外部背景 texture；没有背景图时只剩折射采样逻辑，视觉信息会很弱。
- 水滴没有真实合并、拖尾和表面张力，只是噪声高度场近似。
- 只有折射，没有玻璃反射、焦散或景深；要做高级雨窗还需增加 streak、blur 和高光。

### #271 simple refraction test / SDF 透明折射路径测试

- 原站：https://www.shadertoy.com/view/flcSW2
- 深读：[doc](../../../01-深读源文档/逐篇分析/flcSW2-simple_refraction_test.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sdf_refraction_internal_march_deep）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、2D SDF 图形、Cubemap、色散_RGB Shift、色调映射
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个 SDF 透明折射路径测试。它先 raymarch 到圆角盒外表面，用 refract 进入物体；进入后通过反向距离步进找到出口，再折射或全反射出去；路径还可能继续命中内部彩色结构、反射球/地面或 cubemap 环境。固定 6 段路径让画面呈现玻璃、镜面和内部折射混合的效果。 在学习地图里，它是“玻璃不是只算一个法线高光”的案例。它展示了 SDF 透明材质最基本的路径组织：外部 march、内部 march、出口法线、IOR、全反射、环境采样。

**做法拆解**

### 当前代码阅读 基础 SDF 包括圆角盒 sdRoundBox、普通盒 sdBox 和 opSmoothUnion。GetDist 返回一个 Hit 结构： d 是距离，obj 是对象类型，id 是重复单元标识。对象 id 的使用很重要：obj==0 代表主透明圆角盒壳体，obj==1 代表盒体内部/附近的彩色重复小结构，obj==3 代表反射球、边界和地面一类环境几何。 主圆角盒会随时间在 xz、xy、yz 三个平面旋转。随后代码在盒体附近构造 repeated cell： 这些重复单元生成球/盒之间 morph 的小结构，并通过 max(d+.01, s2)、d=max(d,-s2+.08) 等布尔操作在透明盒和内部结构之间制造孔洞、切割和壳层感。id 后面用于给内部物体上动态颜色。 RayMarch 有一个很特别的参数 direction： 普通外部 raymarch 用 direction=1.；当射线进入透明体内部后，代码用 direction=-1.，相当于沿负距离场方向 march，寻找从内部走到另一侧表面的出口。这个技巧是本 shader 最值得学习的部分。 主循环最多允许 6 次路径段： 命中 obj==0 时，代码执行折射进入透明体： 这段完整表达了透明 SDF 的基本路径：表面法线 n 折射入射线；从稍微向内偏移的位置开始，在体内反向 march 到出口；出口法线取反；再按 IOR 折射出去；如果发生全内反射，refract 返回零向量，就用 reflect 兜底。 命中 obj==1 时，代码给内部小结构上色并结束路径。颜色由 sin((vec3(.54,.3,.7)+h.id)*T)…

**独特亮点**

SDF 透明体可以通过“外部 march + 内部反向 march”找到出射点。；refract 返回零向量时需要全反射 fallback，否则路径会断掉。；对透明物体，入口和出口法线方向必须分别处理，出口通常要取反。；固定小次数路径循环可以在实时 shader 里近似多次反射/折射。；Cubemap 是透明材质最直接的环境来源，资源绑定质量会显著影响观感。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#944 marble / 玻璃弹珠 raymarch shader、#672 Traced Tunnel / 粗糙反射方形隧道 shader、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#621 DragonBall / 极简透明橙色球 SDF shader

**边界与注意**

- 这不是物理路径追踪；没有 Beer-Lambert 吸收、色散、真实能量守恒或随机采样。
- 对象 id 和布尔结构较实验化，可读性不如教学最小例子。
- 固定 6 次路径可能仍然漏掉复杂内部反射，也可能在某些角度出现数值瑕疵。

### #362 Cosmic Marble / 透明 marble blob 的 raymarch 示例

- 原站：https://www.shadertoy.com/view/llSSWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/llSSWW-Cosmic_Marble.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_refraction_raymarch）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、SDF_Raymarching、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel、可完整预览、多 Pass 管线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个透明 marble blob 的 raymarch 示例。外层 SDF 用噪声和 smooth union 生成柔软球体，命中后发出折射射线，在内部 SDF 小球上再次求交，并用 rim、AO、软阴影和暗角强化玻璃弹珠观感。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的 SDF raymarch。map() 定义外层主体：半径约 1.75 的球体叠加随时间变化的 3D value noise，并用 smin() 软并入两个小球凸起，使外壳像流动的 marble blob。map2() 定义内部小球和细小附着物，供折射射线进入后再次 raymarch。 相机由 doCamera() 绕原点旋转，calcLookAtMatrix() 生成视线。主 renderRayMarch() 命中外层后进入 renderColor()：差分法线、扰动法线、rim 项、软阴影和 ambient occlusion 一起决定外壳质感。关键效果是命中外壳后用 refract(rd, normal, 0.85) 发出二次射线，再调用 renderRayMarch2() 查找内部 map2() 结构；内部颜色用折射方向和法线混合，形成彩色玻璃珠感。未命中时只给地面平面做简化阴影。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | ### 教学拆解建议 - 画一张外层 map() 与内部 map2() 的射线路径图。 - 尝试加入 Beer-Lambert 吸收，让厚处更深色。 - 与 Liquid in glass、quartic refractive surface 等透明材质条目建立交叉引用。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处…

**独特亮点**

外壳和内部物体分成 map() / map2() 两套 SDF，能清楚表达折射后的二次命中。；smin() 适合把球体融合成有机形体，避免硬边拼接。；扰动法线不必改变真实几何，也能增加 marble 表面流动感。；简单 refract() 加二次 raymarch 就能做出“透明外壳包裹内部物”的效果。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#275 Refraction + post proc / 实时 SDF 折射和后处理示例、#277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass...、#807 prism liquid / 透明棱镜与液滴的 raymarch 小品、#579 [SH18] The Eye / 程序化眼部特写

**边界与注意**

- 折射只做一次，没有完整多次内部反弹或介质吸收。
- 噪声直接加在距离值上，形体会有艺术化抖动，不是物理精确玻璃。
- 地面阴影和 AO 都是近似，适合学习，不适合直接当真实渲染基准。

### #417 Spout / 折射水柱 raymarch 实验

- 原站：https://www.shadertoy.com/view/lsXGzH
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsXGzH-Spout.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_transparent_sdf_spout_refraction_quality）
- 技术标签：水体与海面、SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、SDF_Raymarching、鼠标、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个折射水柱 raymarch 实验。它用 SDF 建出砖墙、管口、地面水槽和由运动学抛物线变形的透明水流，再用反射、双面折射、Fresnel、吸收、阴影和 AO 让水柱扭曲并反射周围环境。

**做法拆解**

### Pass 与数据流 Spout 是透明 SDF 出口追踪路线里的高阶应用案例。它只有一个 Image pass，但这个 pass 同时完成场景建模、透明水柱求交、反射/折射、局部光照、阴影、AO 和雾。教学时要先把它从“喷泉/粒子”误解中拿出来：源码没有粒子系统，水柱是一个沿抛物线运动学路径变形的连续 SDF 管状体。 | Pass | 输入 | 输出 | 教学作用 | |---|---|---|---| | Image | iChannel0 砖墙/地面纹理 | 最终水柱场景 | GetDistanceScene() 构建墙、地面、水槽、管口和水体；主 ray 先用 kTransparency 命中水面，再在 GetTransmission() 里用 kInverseTransparency 找背面出口。 | 核心数据流： 1. GetDistanceScene(vPos, fTransparentScale) 同时返回场景距离和材质 ID。砖墙、管口、地面是普通不透明 SDF，水柱和沟槽水面是透明 SDF。 2. 水柱先把世界点移动到管口局部空间，再用 t = x / velocity 和 s = 0.5 * a * t * t 把局部圆柱弯成下落水流。 3. 主 ray 用 Raymarch(..., kTransparency) 命中透明前表面；GetObjectMaterial() 发现 kMaterialIdWater 后启用透射。 4. GetTransmission() 先用 refract() 进入水体，再用 Raymarch(..., kInverseTransparency) 找背面出…

**独特亮点**

水流路径可以先用简单运动学定义，再在路径局部坐标里构造圆柱 SDF。；透明 SDF 需要双面追踪：进入表面、内部传播、离开表面，再采样背景。；Fresnel + Schlick + 吸收距离是做水/玻璃质感的核心组合。；GetSceneColourPrimary/Secondary 分层很适合递归反射/折射结构。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#435 Heartfelt / 屏幕空间雨窗 shader、#27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#944 marble / 玻璃弹珠 raymarch shader

**边界与注意**

- 水柱不是流体模拟，形状主要来自抛物线轨迹和噪声扰动。
- 透明折射成本较高，低质量宏会明显影响结果。
- 砖墙和水槽是专用 SDF 场景，不是通用材质库。

### #720 Fractured Orb / 碎裂透明球体 shader

- 原站：https://www.shadertoy.com/view/ttycWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttycWW-Fractured_Orb.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、色散_RGB Shift、色调映射
- Pass/Input：pass buffer 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。

**做法拆解**

### 当前代码阅读 Buffer A 负责主渲染。map 先把空间缩放和旋转，再用 icosahedronVertex 与 dodecahedronVertex 找到最近的多面体顶点/面片关系，构造类似 buckyball 的碎片壳。循环中会对最近的几个 fragment 做偏移和动画，使球面看起来裂开、错位或爆散。 渲染部分先 march 命中外层，再对不同波长做 MAX_DISPERSE 次采样；每个波长在多次 bounce 中交替反射和折射，IOR 随 wavelength 变化，产生色散边缘。Image pass 再执行 golden-angle depth of field、曝光和 filmic tonemap，让玻璃碎片看起来更像摄影作品。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：进阶样本。 学习说明： 一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。 学习要点： - 这条结合了多面体碎片壳、透明 bounce、波长色散和后期景深，不是通用破碎仿真。 - icosahedronVertex 与 dodecahedronVertex 的最近顶点/面关系生成 buckyball 式碎片壳，避免手写碎片列表。…

**独特亮点**

多面体碎片可从“最近顶点/最近面”的几何关系推导，而不是手写碎片列表。；色散可以用多次不同 IOR 的波长采样近似。；折射体适合把主 raymarch 和 DOF 后期拆成两个 pass。；golden-angle blur 是实现单 pass 景深的好办法。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#275 Refraction + post proc / 实时 SDF 折射和后处理示例、#257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#94 Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader

**边界与注意**

- 折射/色散采样成本高，且画面噪点明显。
- 几何围绕球形多面体设计，不是通用破碎系统。
- 透明效果依赖启发式 bounce 和色散权重，不是严格物理玻璃。

### #944 marble / 玻璃弹珠 raymarch shader

- 原站：https://www.shadertoy.com/view/XsSGDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsSGDh-marble.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、Cubemap、纹理采样、抗锯齿、Domain Warping
- Pass/Input：pass image 1；input cubemap 2，texture 1；预览 完整可预览

**为什么读它**

一个玻璃弹珠 raymarch shader。它用球体距离场定义透明外壳，通过折射进入球内，在内部使用 warp 噪声和纹理采样生成棕橙色羽状花纹，再用 cubemap 反射折射完成玻璃质感。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理和两个 cubemap。map 给出球体/边界距离，trace 处理进入/离开玻璃、反射折射和内部采样，warp 生成球内的扭曲花纹。nor 用差分估计法线，noise 与纹理采样给内部纹路增加细节。 代码在玻璃内部按步进采样纹理和 warp 坐标，同时用 cubemap 给反射/折射提供环境色。最后加入少量 hash 噪声，模拟采样颗粒。 ### 教学拆解建议 - 标签建议：透明球体、折射、Fresnel、内部体积纹理、指数吸收、cubemap 环境、silhouette AA。 - 可与普通 alpha blending 对比，说明这种 marble 是沿折射路径积累内部颜色。 - 后续复查输入资源时，应记录 iChannel0/1/3 分别承担噪声、内部纹理和环境反射。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching。难度 4，定位：核心样本。 学习说明： 一个玻璃弹珠 raymarch shader。它用球体距离场定义透明外壳，通过折射进入球内，在内部使用 warp 噪声和纹理采样生成棕橙色羽状花纹，再用 cubemap 反射折射完成玻璃质感。 学习要点： - 这篇是透明弹珠内部体积采样，不是表面 marble 贴图；射线需要先处理玻璃外壳事件，再进入内部步进。 - inside 状态决定当前 ray 在玻璃外还是玻璃内，球面事件处同时计…

**独特亮点**

透明材质要同时处理外壳命中、内部步进、反射和折射。；内部程序纹理可以用 warp 坐标控制，避免只贴在表面。；背景图案越明确，玻璃折射效果越容易被看出来。；cubemap 环境能以较低成本提升透明物体可信度。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#839 Creation Stone / 透明蓝色宝石/水晶 shader、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#171 Ray Marching Experiment n°35 / 贴图位移球体 raymarch 实验、#672 Traced Tunnel / 粗糙反射方形隧道 shader

**边界与注意**

- 依赖外部纹理/cubemap，换资源会显著改变视觉。
- 折射和内部散射是近似实现，不是物理准确 glass renderer。
- 本地截图已经可用，但单帧难以判断动态旋转时的内部结构连续性。

### #23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader

- 原站：https://www.shadertoy.com/view/3sXyRN
- 深读：[doc](../../../01-深读源文档/逐篇分析/3sXyRN-Corridor_Travel.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 案例，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期、性能、压缩表达、Code Golf 与 Demoscene 技巧、曲线_线段距离、SDF_Raymarching、Blur_Gaussian_Bokeh、Hash_随机、路径追踪
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个低采样路径追踪风格的赛博走廊 shader。它用盒形墙面交点构造无限隧道，用哈希网格生成发光块，再通过三次粗糙反射 bounce、DOF 和 motion blur 制造高速穿梭的反射空间。

**做法拆解**

### 当前代码阅读 这是一个短小的 corridor path tracing 风格 shader。cam 让相机方向随时间摆动，camtime 和 tick 制造有节奏的推进；每帧有 steps 次采样，用随机 DOF offset 和时间偏移做景深与 motion blur。 内部 bounce 循环只处理盒形走廊的 x/y 墙面交点。命中后根据 cuv 网格 ID 生成发光块和线条，curve 与 hash2 决定哪些格子亮起。之后用 Fresnel 衰减更新 alpha，并把反射方向和随机方向按 rough 混合，形成粗糙反射的多次散射。它是后来许多反射隧道 shader 的简洁原型之一。 ### 教学拆解建议 - 教学书中和 Path Tracer MIS、Bidirectional Laser Tracer 区分：本条是艺术化低采样反射，不是完整路径追踪教程。 - 可补“throughput alpha / Fresnel energy”的简化解释。 - 前端标签建议增加 corridor-raybox、rough-reflection、pathtracing-inspired。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：案例样本。 学习说明： 一个低采样路径追踪风格的赛博走廊 shader。它用盒形墙面交点构造无限隧道，用哈希网格生成发光块，再通…

**独特亮点**

无限走廊可以只求 x/y 墙面交点，不必完整建模。；发光图案可由墙面 UV 的整数格 ID 哈希生成。；Fresnel 适合控制每次反射后的能量留存。；少量路径采样加 motion blur 能把噪点转化为速度感。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#672 Traced Tunnel / 粗糙反射方形隧道 shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#871 Let's self reflect / 多面体镜盒 shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例

**边界与注意**

- 视觉噪点明显，属于低采样风格的一部分。
- 场景结构固定为盒形走廊。
- 光照是启发式累积，不是严格物理路径追踪。

### #257 Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader

- 原站：https://www.shadertoy.com/view/DtjSWh
- 深读：[doc](../../../01-深读源文档/逐篇分析/DtjSWh-Refractive_Polyhedron.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_refractive_polyhedron_preview_failed）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、Cubemap、纹理采样、抗锯齿、Bloom_Glow
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个以折射多面体为主体的玻璃感 shader。它在 Buffer A 中用 SDF/raymarch 构造多面体和环境反射，再在 Image pass 做景深、bokeh 和 bloom，形成暗场摄影式的折射物体。当前本地预览失败，视觉结论需结合缩略图与源码。

**做法拆解**

### 当前代码阅读 Buffer A 是主要三维渲染 pass，包含 opIcosahedron、map、trace、softShadow、calcAO、getNormal、texBump 等函数。几何核心是多面体 SDF，map 里叠加表面扰动、纹理 bump 和环境结构，trace 负责 raymarch 命中。 Image pass 更偏后期摄影效果，包含 DpthFld、bloomBlur、bokeh 等流程，把 Buffer A 的深度/颜色再加工为景深散景和泛光。也就是说它的目标不是普通硬边 polyhedron，而是“暗环境里被镜面和折射材质包裹的多面体摄影”。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。 学习说明： 一个以折射多面体为主体的玻璃感 shader。它在 Buffer A 中用 SDF/raymarch 构造多面体和环境反射，再在 Image pass 做景深、bokeh 和 bloom，形成暗场摄影式的折射物体。当前本地预览失败，视觉结论需结合缩略图与源码。 学习要点： - 折射/镜面物体适合把主渲染和摄影后期拆成两个 pass。 - 多面体可由解析 SDF 构造，再用 bump/环境采样增加表面复杂度。 - bokeh 和景深能显著提升玻璃物体的摄影感。 - 预览失败时仍可从 pass 分工和函数命名判断作…

**独特亮点**

折射/镜面物体适合把主渲染和摄影后期拆成两个 pass。；多面体可由解析 SDF 构造，再用 bump/环境采样增加表面复杂度。；bokeh 和景深能显著提升玻璃物体的摄影感。；预览失败时仍可从 pass 分工和函数命名判断作品意图，但应显式标注风险。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#720 Fractured Orb / 碎裂透明球体 shader、#275 Refraction + post proc / 实时 SDF 折射和后处理示例、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#839 Creation Stone / 透明蓝色宝石/水晶 shader

**边界与注意**

- 本地截图未成功显示主体，后续需要重新尝试不同时间、分辨率或缓冲初始化策略。
- 文档当前对视觉效果依赖缩略图和源码推断。
- 玻璃/折射效果通常对采样和后期参数敏感，迁移时容易变黑或过曝。

### #274 Desire Crystal / 短代码透明晶体 raymarcher

- 原站：https://www.shadertoy.com/view/flfyRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/flfyRS-Desire_Crystal.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 案例，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、半透明、次表面散射与有机材质、SDF_Raymarching、Cubemap、Bloom_Glow、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短代码透明晶体 raymarcher。它用折叠 lattice 和薄壳 SDF 生成碎裂晶体形体，通过多次折射/全反射和 alpha 叠加，把简单几何渲染成粉紫色玻璃水晶团。

**做法拆解**

### 当前代码阅读 单 Image pass，但变量压缩得很强。lattice 反复旋转、取绝对值和偏移，把空间折成重复晶格；mp 里把 lattice 后的点组合成 cylinder、box 和 shatter plane，sd = abs(sd)-0.001 变成薄壳。命中薄壳时设置 object color oc、折射率 io=1.1、opacity oa 和雾/体积参数 vb。 render 从相机 ro=(0,0,-15) 发 ray，最多 20 次界面交互。每次 tr 做最多 512 步 tracing，nm 求法线，随后在折射和反射之间切换：refract(rd, cn, i%2==0 ? 1/io : io)，全反射时改用 reflect。px 根据法线、ray、fresnel、AO 近似和背景 glow 算颜色，最后用前向 alpha compositing 累积。 ### 教学拆解建议 - 标签建议：晶体薄壳、空间折叠、透明前向合成、多界面折射、全反射、短代码 shader。 - 手册中可将 abs(sd)-thickness 作为独立技巧讲，并对比实体 SDF。 - 需要保留“可读性差但结构清晰”的说明，避免把压缩变量当作学习范式。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：空间重复、镜像、折叠与分形距离估计、半透明、次表面散射与有机材质。难度 4，定位：案例样本。 学习说明： 一个短代码透明晶体 raymarcher。它用折叠 lattice 和薄壳 SDF 生成碎裂晶体形体，通过多次折射…

**独特亮点**

abs(sd)-thickness 是把实体 SDF 变成薄壳玻璃的快捷方法。；简单晶体可用空间折叠 lattice 生成，不必手工摆多个晶面。；多界面透明材质要把折射/全反射和前向 alpha 合成写成循环。；用长度/位置混合颜色可让透明对象内部出现渐变层次。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#871 Let's self reflect / 多面体镜盒 shader、#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#944 marble / 玻璃弹珠 raymarch shader

**边界与注意**

- 变量名高度压缩，可读性较差。
- 折射率、opacity 和形体都硬编码，物理准确性有限。
- 没有真实环境贴图，背景 glow 和颜色主要是程序近似。

### #438 A lonely diamond... / raymarch 透明钻石 shader

- 原站：https://www.shadertoy.com/view/ltfXDM
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltfXDM-A_lonely_diamond.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_transparent_diamond_refraction_deep）
- 技术标签：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、Cubemap、色散_RGB Shift、法线_阴影_AO
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个 raymarch 透明钻石 shader。几何上，它用多组平面半空间交集构造可变切面数的钻石形体；材质上，它在命中表面后对 R/G/B 通道分别进行多次折射和反射，使用不同折射率模拟色散，并在射线逃出时采样 cubemap 环境。最终形成中心多面宝石、内部反射碎片和轻微彩色折射边。 在学习地图里，它是“折射材质从玻璃球走向宝石”的案例。它说明透明效果不只是调 alpha，而是要处理界面法线、折射率、内部/外部状态、全反射、多次 bounce 和环境采样。

**做法拆解**

### 当前代码阅读 几何由 getDistance(vec3 p) 定义。它先随时间旋转点 p，再通过一组平面裁剪构造钻石： max 组合多个平面距离，相当于求多个半空间的交集，得到一个凸多面体。切面围绕 y 轴重复。angleStep 控制每圈有多少切面，鼠标 x 轴可以改变这个值；没有鼠标输入时默认是 8 等分。代码通过 atan(p.x,p.z) 找到当前点的角度，再旋转到相应扇区内，用同一组法线反复生成环绕切面。 法线使用四点 tetrahedral 采样： 初始 raymarch 从相机出发，最多 40 步。如果没有命中钻石，就直接采样 cubemap 背景；如果命中，则先计算一次基础漫反射和高光，然后对 R/G/B 三个通道分别调用 raycast。 raycast 是透明材质的核心。每个颜色通道有不同折射率： 这接近真实钻石的红绿蓝折射率差异。红、绿、蓝分别走自己的折射路径，最后合成时就会出现色散边缘。 每次 bounce 先尝试折射： distanceFactor 用来标记射线在物体外部还是内部。进入材质时使用 1/n，离开材质时使用 n。如果 refract 返回接近零向量，说明发生全反射，于是改用 reflect。然后继续沿新方向 raymarch，命中下一个界面后更新法线和亮度。 透明叠加由 ALPHA、intensity 和 color 控制。每次穿过界面，当前颜色只贡献一部分，剩余能量继续向后传播。最后如果射线逃出钻石，就用当前方向采样 cubemap： 这就是为什么背景图会被钻石内部切面扭曲、重复和染色。 ### 教学拆解 建议按七步读： 1. 先读 getDistance。理解钻石是…

**独特亮点**

凸多面体可以用多个平面距离取 max 构造。；透明物体要区分射线在外部还是内部，折射率比例相反。；RGB 分通道 raycast 是实现简化色散的有效方法。；cubemap 环境贴图能快速提供折射/反射所需的丰富细节。；全反射可以用 refract 失败后回退到 reflect 处理。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#217 Shuffle box / 透明盒体色散实验、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#944 marble / 玻璃弹珠 raymarch shader

**边界与注意**

- 没有真实焦散、体积吸收或能量严格守恒。
- 每个像素最多 10 次 bounce、每次最多 40 步，成本不低。
- 几何是程序化钻石近似，不是根据真实宝石切割标准建模。

### #672 Traced Tunnel / 粗糙反射方形隧道 shader

- 原站：https://www.shadertoy.com/view/tdjfDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/tdjfDR-Traced_Tunnel.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、纹理采样、抗锯齿、Blur_Gaussian_Bokeh
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个粗糙反射方形隧道 shader。它用四个平面构成无限方管，给墙面做方形极坐标纹理和发光格子，再用多次反射 bounce、随机散射、运动模糊和景深制造出类似 path tracing 的玻璃砖隧道。

**做法拆解**

### 当前代码阅读 这是一个反射射线散射演示。作者注释里明确把它放在 W23 的 Path Racer 和 NuSan 的 Corridor Travel 语境下，但实现是自己写的。rayPlane 分别求射线与方形隧道四个平面的交点，避免用复杂盒体公式；uvShape 把墙面坐标做方形极坐标映射，用纹理生成一圈圈小方块和网格。 mainImage 先做 8 次时间/像素采样，用于抗锯齿、运动模糊和 DOF。每个样本内部再做 3 次反射 bounce：命中墙面后计算纹理颜色、specular、Fresnel 和雾化，然后把射线按 reflect 得到镜面方向，再混入随机向量模拟粗糙表面的反射散射。画面里的“透明深隧道”感正是多次右角墙面反射叠加出来的。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。 学习说明： 一个粗糙反射方形隧道 shader。它用四个平面构成无限方管，给墙面做方形极坐标纹理和发光格子，再用多次反射 bounce、随机散射、运动模糊和景深制造出类似 path tracing 的玻璃砖隧道。 学习要点： - 对规则方形隧道，四个平面交点比通用盒体 SDF 更直接；限制场景后，代码可以把重点放到反射和材质上。 - 墙面 tile id、方形极坐标 UV 和局部 box 图案共同形成“沿隧道环绕”的玻璃砖纹理。 - 粗糙反射可以从 reflect 方向混入随机半球方向…

**独特亮点**

对规则方形隧道，四个平面交点比通用盒体 SDF 更直接。；粗糙反射可以从 reflect 方向混入随机半球方向开始。；每像素少量时间采样可以同时承担抗锯齿、DOF 和 motion blur。；方形极坐标 UV 适合做“沿隧道环绕”的墙面图案。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#944 marble / 玻璃弹珠 raymarch shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader

**边界与注意**

- 随机散射采样数很少，噪点是风格和性能折中。
- 场景结构固定为方形隧道，不是通用 path tracer。
- 反射是启发式近似，不具备严格能量守恒。

### #807 prism liquid / 透明棱镜与液滴的 raymarch 小品

- 原站：https://www.shadertoy.com/view/WtSBzh
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtSBzh-prism_liquid.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、半透明、次表面散射与有机材质、SDF_Raymarching、Sound Pass 合成声音、Blur_Gaussian_Bokeh、色散_RGB Shift、Hash_随机
- Pass/Input：pass buffer 1，image 1，sound 1；input buffer 1；预览 完整可预览

**为什么读它**

一个透明棱镜与液滴的 raymarch 小品。它用角向重复、球/胶囊 smooth min 生成液态玻璃形体，再在命中时翻转内外侧并折射射线，配合天空反射、景深感和声音 pass，形成柔和的 prism liquid 画面。

**做法拆解**

### 当前代码阅读 Buffer A 是主渲染。map(p) 先用 moda 对 xz 做角向重复，生成棱镜/中心形体，再用 18 组随机胶囊和球体通过 smin 融合出漂浮液滴。vt 和 t2 这类全局值记录液体距离/纹理状态，后续用于透明度和折射。 主循环先与包围球相交，只在球内最多 marching 48 步。命中表面后根据当前在内侧还是外侧翻转 side，用法线和 refract(r,n,1.+0.1*side) 改变射线方向，模拟穿过透明液体/棱镜的多次折射。最终把反射天空、折射背景、overlay 混合和屏幕噪声合成。Sound pass 还用相似噪声函数生成同步的实验声音。 ### 教学拆解建议 - 前端分类中应标为“透明折射/液态玻璃近似”，不要标成真实流体模拟。 - 教学书可把它和 a study of glass、Realistic Eye 的折射层进行对照。 - 后续本地预览应同时验证 Sound pass，记录音频是否真正与视觉节奏一致。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、半透明、次表面散射与有机材质。难度 4，定位：核心样本。 学习说明： 一个透明棱镜与液滴的 raymarch 小品。它用角向重复、球/胶囊 smooth min 生成液态玻璃形体，再在命中时翻转内外侧并折射射线，配合天空反射、景深感和声音 pass，形成柔和的 prism liquid 画面。 学习要点： - 这条是透明折射/液态玻璃小…

**独特亮点**

透明体 raymarch 可用 side 跟踪内外，命中后翻转并继续折射射线。；moda 角向重复适合快速生成棱镜/放射结构。；多个随机胶囊和球用 smin 融合，是做液滴团块的轻量办法。；视觉噪声函数和 sound pass 共用节奏，能让小品更统一。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#944 marble / 玻璃弹珠 raymarch shader、#275 Refraction + post proc / 实时 SDF 折射和后处理示例、#839 Creation Stone / 透明蓝色宝石/水晶 shader

**边界与注意**

- 代码变量名很短且实验性强，维护成本较高。
- 折射是艺术近似，不是精确多介质光线追踪。
- 未在源码中看到明确许可声明。

### #892 Protophore / 摄影棚布光的反射分形物体

- 原站：https://www.shadertoy.com/view/XljGDz
- 深读：[doc](../../../01-深读源文档/逐篇分析/XljGDz-Protophore.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、Cubemap、分形_空间折叠、法线_阴影_AO、PBR_BRDF
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个摄影棚布光的反射分形物体。shader 用球形折叠距离场生成多层嵌套外壳，再用程序化 softbox、侧向彩色灯和一次反射 raymarch 把它渲染成黑白高光强烈的概念产品模型。

**做法拆解**

### 当前代码阅读 几何由 sphereIter 生成，它反复用球形/半径参数折叠空间，DistanceToObject 只需调用这个分形距离函数就能得到主体。渲染前先用 SphereIntersect 与包围球相交，命中包围球后才开始最多 290 步的 raymarch，减少空射线成本。 真正决定观感的是布光。源码明确把 GetEnvColor2 当作程序化环境贴图：顶部是巨大的矩形 softbox，侧面有紫色和黄色条形光，底部还有从上到下的渐变来模拟地面反弹光。命中表面后计算法线、多层 ambient occlusion，并沿反射方向再追踪一小段，用 GetEnvColor2(ref, sunDir) 给 glossy 反射上色。因此它不是“分形本身很亮”，而是用摄影棚反射塑造出运动汽车广告那种硬壳质感。 ### 教学拆解建议 - 教学书中和 Flux Core、Reflective fractal、lighting/material 章节交叉引用。 - 可补“程序 softbox 环境贴图如何塑造反射材质”的示意。 - 前端标签建议补 reflective-fractal-object、studio-lighting-envmap、cc0-template。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：空间重复、镜像、折叠与分形距离估计、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个摄影棚布光的反射分形物体。shader 用球形折叠距离场生成多层嵌套外壳，再用程序化 softbox…

**独特亮点**

用包围球提前裁剪分形 raymarch，可以显著减少无效步进。；程序化环境光足以产生产品摄影式反射，不一定需要 HDR 贴图。；多尺度 AO 能让分形内部缝隙保持深度。；反射再 march 一次可以让自遮挡和内部结构出现在高光里。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#274 Desire Crystal / 短代码透明晶体 raymarcher、#267 Cloudy crystal / CC0 云晶体 shader、#417 Spout / 折射水柱 raymarch 实验、#871 Let's self reflect / 多面体镜盒 shader

**边界与注意**

- 源码标注 CC0，可自由复用但仍应保留作者信息以便追踪来源。
- 主要价值在几何和布光，不适合训练为真实物理材质范例。
- 分形结构语义抽象，分类时应标为 reflective fractal object / studio lighting。

### #171 Ray Marching Experiment n°35 / 贴图位移球体 raymarch 实验

- 原站：https://www.shadertoy.com/view/4t2SWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/4t2SWW-Ray_Marching_Experiment_n_35.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、PBR_BRDF
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个贴图位移球体 raymarch 实验。它把二维噪声/图案转成球面半径位移，用差分法线、AO、cubemap 反射和折射渲染出 glossy 半透明的分层球状物。

**做法拆解**

### 当前代码阅读 effect 从 2D texture 生成动态图案，displacement(p) 把这个图案映射到 3D 点的 xz 平面，并输出位移强度和颜色。map 本质上仍是球体 SDF：dist = osphere(p, 5.-y)，其中 y 由 displacement 控制，所以球面半径被纹理凹凸改变。 命中后 calcNormal 用差分法线，calcAO 做简单环境遮蔽。材质部分同时采样 cubemap 的 reflect(rd,n) 与 refract(ray,n,refr_a)，再混入 displacement 颜色和 BRDF 光照，因此画面像半透明、折射、表面带纹理浮雕的球体。 ### 教学拆解建议 - 教学书中与 IcePrimitives 对照：一个是位移球的表面折射，一个是透明 SDF 内部出口追踪。 - 可补“平面投影位移 vs 球面 UV 位移”的局限示意。 - 前端标签建议补 displaced-sdf-sphere、cubemap-refraction、texture-driven-geometry、cc-by-nc-sa。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。 学习说明： 一个贴图位移球体 raymarch 实验。它把二维噪声/图案转成球面半径位移，用差分法线、AO、cubemap 反射和折射渲染出 glossy 半透明的分层球状物。 学习要点： …

**独特亮点**

先用 2D shader 生成位移图，再把它反馈到 3D SDF，是快速升级旧效果的方法。；球体半径位移比完整复杂建模更简单，但仍能得到强烈体积感。；同时采样 reflection 和 refraction cubemap 可以模拟玻璃/凝胶材质。；map 返回距离和颜色信息，后续材质能与几何位移保持一致。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#944 marble / 玻璃弹珠 raymarch shader、#621 DragonBall / 极简透明橙色球 SDF shader、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#217 Shuffle box / 透明盒体色散实验

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 位移基于 p.xz，不是严格无缝球面 UV，特定角度可能有拉伸。
- 分类时应标为 displaced SDF sphere / reflective refractive material。

### #148 Water / 2D 水波折射 shader

- 原站：https://www.shadertoy.com/view/4slGRM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4slGRM-Water.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cosine_refraction_texture_water_deep）
- 技术标签：水体与海面、纹理、Cubemap、视频与外部媒体、高度场追踪：海面、地形与单值表面、高度场追踪、SDF_Raymarching、纹理采样、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 水波折射 shader。它用多方向 cosine 波叠加得到动态高度场，对高度场做 x/y 有限差分得到近似法线，再用这个法线偏移底图纹理坐标形成折射；局部梯度超过阈值时指数放大亮度，形成水面高光。整体没有真实水面几何，却能快速覆盖任意底图生成“水膜流动”效果。 在学习地图里，它是“纹理折射与程序高度场”的入门案例。重点不是画水的形状，而是理解高度场梯度如何变成采样偏移。

**做法拆解**

### 当前代码阅读 核心函数是 col(vec2 coord, float time)。它不是颜色函数，而是一个程序高度场或波形场。函数在 steps=8 个方向上叠加 cosine： angle=7 是质数，steps=8，两者不完全整除，所以波向不会显得过于规整。speed/speed_x/speed_y 给每个方向加入时间位移，形成水波流动。 主函数先在当前点取一次高度： 然后在 x 和 y 方向取相邻点，对高度差做有限差分： 这里 dx/dy 可以理解为水面高度场的屏幕空间梯度。它不是真正的三维 normal，但足够指导底图折射。随后纹理坐标被偏移并翻转 y： 最后采样底图： alpha 负责高光。它先用 1. + dot(dx, dy) * gain 放大梯度关联，再在 dx/dy 同时超过阈值时做指数增强： 这个公式不物理，但非常直接：当波面局部变化足够强，就把底图乘亮，得到水面闪烁亮斑。 ### 教学拆解 建议按六步读： 1. 先把 col 当成高度场函数，不要被变量名误导。 2. 再看 steps/angle/frequency 如何控制波方向、密度和重复感。 3. 再看 x/y 两次偏移采样，理解有限差分如何近似梯度。 4. 再看 c1.x += dx*2 和 c1.y = -(...)，理解折射本质就是重采样底图。 5. 再看 reflectionCutOff，理解高光只在局部梯度足够大时出现。 6. 最后换一张 iChannel0 底图，观察同一水波算法如何改变材质观感。 练习时可以把 texture(iChannel0, c1) 改为 vec4(vec3(cc1),1)，直接观察高度场；再…

**独特亮点**

多方向 cosine 叠加是低成本水波高度场，参数少、速度快。；对程序高度函数做有限差分，可以不存 normal map 也获得折射方向。；折射效果的本质是“根据梯度偏移纹理坐标后重新采样”。；高光可以先用阈值和指数近似，后续再替换成更物理的 Fresnel 或 specular。；这类 filter 可以套在石板、玻璃、UI 背景、热浪等不同底图上。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#106 Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现、#435 Heartfelt / 屏幕空间雨窗 shader、#202 Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例、#27 Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...

**边界与注意**

- 没有真实反射、Fresnel、吸收、深度或水体厚度。
- 高光公式是经验增强，容易因参数过大而爆白。
- c2.x += iResolution.x / delta 这种偏移以归一化坐标使用屏幕尺寸，移植时应重新检查差分尺度。

### #193 Abstract Glassy Field / 发热玻璃 blob 通道

- 原站：https://www.shadertoy.com/view/4ttGDH
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ttGDH-Abstract_Glassy_Field.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fake_glassy_field）
- 技术标签：火焰、极光、闪电、等离子与能量线、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、Cubemap、纹理采样、Bloom_Glow、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个发热玻璃 blob 通道。它用路径引导的三维正弦场构造有机团块，用 raymarch 命中表面并在接近表面时累积 glow，再以伪环境映射、反射折射、高光和红紫配色做出热熔玻璃般的抽象空间。

**做法拆解**

### 当前代码阅读 单 Image pass。camPath 生成随 z 前进的弯曲相机路径，map 把空间点相对路径平移后，使用 cos 和 sin 的三维组合变形，再取长度形成“球化”的 blob 距离场。作者也在注释里说明这是廉价的假场，不是真实材料模型。 trace 是基础 raymarch，同时在接近表面时积累 accum 作为 glow。命中后通过法线、AO、阴影、环境贴图和反射/折射近似生成玻璃质感；envMap 从纹理三平面采样做伪环境映射。相机沿路径前进，光源跟随相机前方，镜头还有轻微畸变。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：火焰、极光、闪电、等离子与能量线、SDF 基元、布尔组合与 Raymarching。难度 4，定位：进阶样本。 学习说明： 一个发热玻璃 blob 通道。它用路径引导的三维正弦场构造有机团块，用 raymarch 命中表面并在接近表面时累积 glow，再以伪环境映射、反射折射、高光和红紫配色做出热熔玻璃般的抽象空间。 学习要点： - 三维正弦场取长度可以快速生成连续 blob 结构。 - raymarch 中的接近度累积能廉价模拟内部发光。 - 相机路径与距离场共用同一 camPath，能避免穿模并引导镜头穿过结构。 - 反射/折射方向查环境纹理、Fresnel 混合和 bump normal 可以组合成实时假玻璃。 练习方向： - 第一阶段只做抽象场。写三维正弦场并取长度生成连续 blob，输出距离值、命中点、步数和法线，确认它是抽象数值场，不是明确物体建模。 -…

**独特亮点**

三维正弦场取长度可以快速生成连续 blob 结构。；raymarch 中的接近度累积能廉价模拟内部发光。；相机路径与距离场共用同一 camPath，能避免穿模并引导镜头穿过结构。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#217 Shuffle box / 透明盒体色散实验、#720 Fractured Orb / 碎裂透明球体 shader、#277 Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass...、#562 IcePrimitives / 可调参数的 SDF 冰材质基元展示

**边界与注意**

- 玻璃和折射是视觉近似，不是物理光线多次折射。
- 形体语义抽象，不能拆成明确对象。
- 高度依赖纹理环境映射和强后处理，换输入纹理会明显改变质感。

### #871 Let's self reflect / 多面体镜盒 shader

- 原站：https://www.shadertoy.com/view/XfyXRV
- 深读：[doc](../../../01-深读源文档/逐篇分析/XfyXRV-Let_s_self_reflect.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：5 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_polyhedral_refraction_self_reflection_quality）
- 技术标签：空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、抗锯齿、Bloom_Glow、色调映射、分形_空间折叠、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。

**做法拆解**

### 当前代码阅读 单 Image pass，SDF raymarch。poly_fold 使用 knighty 的多面体折叠方法，把空间折到柏拉图立体的基本域；shape 返回面、边、角三个距离。代码分两套距离函数：df3 用来命中外部多面体面/边/角，df2 用来处理内部反射壳和内球。 render3 先 raymarch 外壳，计算反射和折射方向；如果折射成功，就调用 render2 在内部做多次 bounce。render2 会反复反射光线，并叠加 Beer-like 衰减、边缘 glow 和背景采样。最后用 ACES 和 sqrt 做 tone mapping。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：进阶样本。 学习说明： 一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。 学习要点： - poly_fold 把空间折进柏拉图立体基本域，外壳复杂度首先来自对称域折叠，而不是大量手写面片。 - shape 同时返回面、边、角距离，df3 与 df2 分别服务外部命中/glow 和内部封闭反射空间。 - render3 先命中外壳并计算反射/折射，折射成功后交给 render2 做内部多次 deterministic bounce。 - 封闭 SDF 内…

**独特亮点**

shape 同时返回面、边、角距离，便于分别控制外壳、发光边和角点。；多次 bounce 不一定要全局路径追踪，在封闭 SDF 内部局部反射就能制造复杂空间。；ACES tone mapping 对高亮玻璃和 glow 很重要。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#274 Desire Crystal / 短代码透明晶体 raymarcher、#672 Traced Tunnel / 粗糙反射方形隧道 shader、#992 Multiple Transparency / 手动 ray stack 的多透明物体实验

**边界与注意**

- 作者注释里也提到内部反射抗锯齿困难，低分辨率会有 alias。
- 视觉强依赖固定相机和参数，改多面体类型需要重新调边厚和 glow。
- 对 AI 理解很有价值，但不适合直接简化成“玻璃球”标签。

### #527 Perspex Web Lattice / 二阶 Voronoi 高度场晶格 shader

- 原站：https://www.shadertoy.com/view/Mld3Rn
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mld3Rn-Perspex_Web_Lattice.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voronoi_heightfield_perspex_quality）
- 技术标签：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM、高度场追踪、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个二阶 Voronoi 高度场晶格 shader。它把 Voronoi 变形为起伏的网状 web lattice，通过 raymarch 命中高度表面，再用差分法线、边缘遮蔽、三平面纹理和假环境映射做出红蓝透明塑料/玻璃质感。适合学习 Voronoi 图案立体化、height-map raymarch 和程序材质组合。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张 texture 作为表面纹理/环境素材。作者注释说明核心是 raymarched second-order Voronoi。Voronoi 计算二阶 Voronoi 值；heightMap 对 Voronoi 值做变形，得到黑色 web lattice 和内部彩色面。m 是高度场距离，nr 从高度场差分出法线和 edge 信息，cAO 做简易环境遮蔽。 材质上，tex3D 根据法线做三平面纹理采样，eMap 用噪声和反射方向伪造环境映射，rotHue 可旋转色相。最终在命中点混合高度图值、纹理、边缘、反射和 specular，让格子像半透明 perspex。 ### 教学拆解建议 - 可抽取一页“Voronoi 从 2D 图案到 height map 的路线”。 - 源码跳转重点为 Voronoi()、heightMap()、nr()、eMap()。 - 授权和外部纹理依赖需在复用说明中保留。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个二阶 Voronoi 高度场晶格 shader。它把 Voronoi 变形为起伏的网状 web lattice，通过 raymarch 命中高度表面，再用差分法线、边缘遮蔽、三平面纹理和假环境映射做出红蓝透明塑料/玻璃质感。适合学习 Voronoi 图案立体化、height-map raymarch 和程序材质组合。 …

**独特亮点**

二阶 Voronoi 的边界差值很适合做网格、裂纹、蜂窝和晶格。；高度场加 edge 参数可以同时控制几何和材质边缘。；假环境映射能显著提升透明/反射材质的立体感。；三平面采样可避免简单平面贴图在斜面上拉伸。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#106 Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现、#632 Playing marble / 玻璃弹珠/大理石球 shader、#362 Cosmic Marble / 透明 marble blob 的 raymarch 示例、#621 DragonBall / 极简透明橙色球 SDF shader

**边界与注意**

- 结构是高度场近似，不是真正可穿透的 3D 网格。
- perspex 透明感主要靠反射/颜色欺骗，不是物理折射追踪。
- 视角和尺度固定时效果最好。

### #621 DragonBall / 极简透明橙色球 SDF shader

- 原站：https://www.shadertoy.com/view/Mtd3DB
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mtd3DB-DragonBall_.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cubemap_refractive_dragonball_deep）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、Cubemap、纹理采样、Bloom_Glow、法线_阴影_AO
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

DragonBall 是一个极简透明橙色球 SDF shader。它用 32 步 sphere tracing 命中半径 0.3 的球，采样 cubemap 做折射与反射，再用屏幕空间五角星 mask、中心 glow 和 rim lighting 伪装成 Dragon Ball 风格物体。它的学习价值在于展示一个很小的 SDF 场景如何靠环境贴图和屏幕空间图案快速获得可识别主题。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖一个 cubemap。场景 SDF 只有一个半径 0.3 的球；画面复杂度主要来自 cubemap 反射/折射、径向 glow、rim 和星形 mask。 - GLSL 行数：75 - GLSL 字节数：2434 - 主要函数名：calcLookAtMatrix, getNormal, mainImage, raymarch, scene - 关键技术：sphere SDF、raymarching、orbit camera、cubemap background、reflection/refraction、screen-space star mask、rim lighting ### 最小球体 SDF scene(position) 只有一行： - return length(position) - 0.3 raymarch 最多 32 步，如果距离小于 0.005 就认为命中，否则返回 -1。这个 shader 的几何部分非常适合入门：它展示了 sphere tracing 的最小闭环，包括 SDF、normal 差分和 hit/miss 分支。 ### 环绕相机 相机原点沿圆周缓慢绕球： - origin = vec3(sin(iTime*0.1)*2.5, 0, cos(iTime*0.1)*2.5) calcLookAtMatrix(origin, vec3(0), 0) 让相机始终看向球心。背景 miss 时直接采样 cubemap texture(iChannel1, direction)。 ### 玻璃感近似 命中球体后，代码计算： -…

**独特亮点**

单球材质实验可以先从 cubemap reflection/refraction 开始。；屏幕空间 decal 对固定居中物体很省事，适合 shaderaday 快速表达主题。；Orbit camera 是检查透明材质和环境反射的低成本镜头。；Rim/Fresnel 类项能让透明物体边界更清楚。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#944 marble / 玻璃弹珠 raymarch shader、#171 Ray Marching Experiment n°35 / 贴图位移球体 raymarch 实验、#839 Creation Stone / 透明蓝色宝石/水晶 shader、#271 simple refraction test / SDF 透明折射路径测试

**边界与注意**

- 星形没有绑定球面 UV，球体大幅移动或旋转时会露馅。
- 折射只是一次 cubemap 采样，没有厚度、吸收、焦散或内部多次反射。
- 场景只有一个球，缺少遮挡、投影和真实光源。

### #632 Playing marble / 玻璃弹珠/大理石球 shader

- 原站：https://www.shadertoy.com/view/MtX3Ws
- 深读：[doc](../../../01-深读源文档/逐篇分析/MtX3Ws-Playing_marble.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：3 / 核心，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_internal_volume_marble_quality）
- 技术标签：云、雾、烟与体积积分、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个玻璃弹珠/大理石球 shader。它先做球体相交，再在球体内部 raymarch 三维纹理场，形成绿色半透明的云状矿物纹；外层用 cubemap 做环境反射和背景，配合 Fresnel 让球体像真实玻璃。适合学习体内纹理、球体折射/反射和 cubemap 环境材质。

**做法拆解**

### 当前代码阅读 单 Image pass，输入是 cubemap。iSphere 做球体求交，map 生成球体内部的三维 marble/fractal 纹理，raymarch 在球体内部前进采样。未命中球体时采样 cubemap 做背景；命中时用法线/反射方向采样 cubemap，并叠加 Fresnel 反射。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：云、雾、烟与体积积分、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。 学习说明： 一个玻璃弹珠/大理石球 shader。它先做球体相交，再在球体内部 raymarch 三维纹理场，形成绿色半透明的云状矿物纹；外层用 cubemap 做环境反射和背景，配合 Fresnel 让球体像真实玻璃。适合学习体内纹理、球体折射/反射和 cubemap 环境材质。 学习要点： - 这篇的结构是透明外壳加内部体积纹理：球体负责边界和 Fresnel，内部 raymarch 负责弹珠的白绿纤维。 - 球体求交给出进入/退出区间，体内 march 只在这个区间采样，不需要构建完整场景。 - 内部纹理通过反演、复数平方和轴置换生成高频亮丝，视觉上像矿物纹或玻璃内部气泡。 - Cubemap 同时提供背景和外壳反射，是透明球体可信度的重要捷径。 - 它没有完整入射/出射折射和 Beer-Lambert 吸收，所以应理解为玻璃弹珠视觉近似，而不是物理光学解。 练习方向： - 第一阶段写球体求交。输出进入距离、退出距离、命中法线和 Fresnel 权重，并用普通 Fre…

**独特亮点**

把“几何外壳”和“内部体积纹理”分开处理，能做出玻璃/宝石/弹珠。；cubemap 对透明球体很重要，能快速提供环境反射可信度。；体内 march 不需要完整场景，只要纹理层次足够丰富。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#621 DragonBall / 极简透明橙色球 SDF shader、#267 Cloudy crystal / CC0 云晶体 shader、#944 marble / 玻璃弹珠 raymarch shader

**边界与注意**

- 依赖 cubemap 环境，换环境后观感会大变。
- 只适用于球体，复杂透明形体需要更完整折射路径。

### #357 Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader

- 原站：https://www.shadertoy.com/view/llK3Dy
- 深读：[doc](../../../01-深读源文档/逐篇分析/llK3Dy-Rhodium_liquid_carbon.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体
- 难度与角色：4 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_liquid_carbon_demoscene_dof）
- 技术标签：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、2D SDF 图形、Bloom_Glow、Blur_Gaussian_Bokeh、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 1，musicstream 1；预览 完整可预览

**为什么读它**

一个 demoscene 风格的液态碳/熔融金属 shader。它把主体压缩成一条被扭转、被噪声撕裂的薄片 SDF，再用折射 march、软阴影、橙色内部发光、程序雾光和 80 tap 景深把它塑造成黑壳裂开、内部炽热流动的材料特写。它的学习价值在于说明：材质幻觉可以由“极简几何 + 多层光学暗示 + 镜头后处理”共同完成，而不是依赖真实液体模拟。 在学习地图里，它适合作为“抽象材质和镜头感”的代表案例。读它时不要先问“这是不是物理正确的液体”，而要观察作者怎样把薄盒、噪声、折射、glow、DOF 分别承担轮廓、颗粒、厚度、热量和摄影感。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的两 pass 结构。Buffer A 负责主体 raymarch、材质、内部 glow 和景深半径输出；Image pass 读取 Buffer A 的颜色和 alpha，用 80 次旋转采样做最终 DOF。换句话说，第一层先把“熔融碳带”画出来，第二层再把它变成像镜头拍到的微距/intro 画面。 主体形状比画面看起来简单得多。map 里核心是一个非常薄、非常长的 sdBox，它在 yz 平面按时间和 x 位置扭转，再叠加高频 noise 位移。这个薄盒提供了带状轮廓，扭转提供流动姿态，噪声则把光滑表面打碎成颗粒、裂纹和碳壳感。这里的关键经验是：抽象材质 shader 不一定需要复杂建模，简单 SDF 只要能给材质一个稳定的承载表面，就足够撑起视觉主体。 castRayx 是主体 sphere tracing。它会先判断相机是否在物体内部，用 function_sign 处理内外侧行进方向；这样后续折射和内部 march 更容易工作。命中后通过 calcNormal 得到法线，再叠加漫反射、镜面高光和 softshadow。这些表面光照本身并不夸张，真正让它像“液态碳”的是后面的折射和内部光。 refr 是本 shader 的材质核心。它从表面点沿折射方向继续行进，寻找穿过薄片后的出口或内部距离变化，并返回第二段距离和出口法线。主渲染再用这段信息模拟光在半透明/折射材质中被吸收、被重新高亮的感觉。因为物体非常薄，折射路径不会变成真实玻璃体积，但正好适合表达黑色外壳下透出的橙色热光。 内部 glow 不是物理体积散射，而是一个沿视线累计的程序发光雾。代…

**独特亮点**

主体形状可以很简单，材质和噪声能承担大量视觉复杂度；薄盒、薄带、薄壳都适合做这种抽象材料。；使用折射方向的二次 march，可以用较低成本暗示材质厚度和内部吸收。；发光雾不一定要覆盖整个空间，围绕距离场局部累积就能让材质边缘有热量外溢。；把景深半径或深度信息写入 alpha，再在 Image pass 做 DOF，是 Shadertoy 多 pass 后处理的实用结构。；黑灰外壳、橙色内部光、高频裂纹和强 DOF 组合在一起，会稳定触发“熔融碳/金属渣/高温材料”的视觉联想。

**学习动作**

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

**对照阅读**

#899 Crystal Drops / 多 pass 透明液滴光学 shader、#435 Heartfelt / 屏幕空间雨窗 shader、#275 Refraction + post proc / 实时 SDF 折射和后处理示例、#94 Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader

**边界与注意**

- 它不是液体模拟，也没有真实黏性、流体速度场或表面张力；“液态”主要来自扭动、噪声和发光。
- 形体过于抽象，适合 intro 特写，不适合需要明确结构的游戏道具或物理材质验证。
- Glow 和 DOF 对观感贡献很大，移植时如果只拿 map 和表面 shading，会丢掉原作的镜头味。
