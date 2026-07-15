# 4.3 材质载荷、对象装配与复杂 Map 查询

[返回教学手册目录](../说明.md)

所属阶段：04 距离场建模与 Raymarching

让距离、材质 ID、局部参数和对象身份在组合查询中保持同步。

## 学习定位

### 要掌握的概念

- 材质载荷、对象装配与复杂 Map 查询
- 让距离、材质 ID、局部参数和对象身份在组合查询中保持同步。

### 练习目标

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #63 Elephant / 复杂的 procedural SDF 象群场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_elephant_sdf_restricted_runtime_issue） | 一个复杂的 procedural SDF 象群场景。它把作品拆成背景/重投影、前景大象细节和景深 gather 三层，用大量 ellipsoid/Bezier/segment 组合动物形体，再用材质 id、ray differential… | [doc](../../../01-深读源文档/逐篇分析/4dKGWm-Elephant.md) |
| #786 Non-Euclidean world / 以 face traversal 和 portal trans... | 已深读，已有二次复查记录（reviewed_visual_and_code_non_euclidean_keyboard_feedback） | Non-Euclidean world 是一个以 face traversal 和 portal transition 构建的非欧几里得走廊场景。Buffer A 在多个 face 之间追踪射线和相机路径，生成柱体、拱门、地形、水面、激光… | [doc](../../../01-深读源文档/逐篇分析/WsXcWn-Non-Euclidean_world.md) |
| #723 Wonderland / 单 pass SDF 童话 diorama | 已深读，已有二次复查记录（reviewed_visual_and_code_wonderland_sdf_diorama） | 一个单 pass SDF 童话 diorama。它用大量对象级 SDF 函数搭建 Alice/Wonderland 场景，通过 portal plane 在前景世界和传送门世界之间切换，并用 bounding-box bitmask、材质… | [doc](../../../01-深读源文档/逐篇分析/W3fBR7-Wonderland.md) |
| #209 Green Field Diorama / 多 pass 的 stylized SDF diorama | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个多 pass 的 stylized SDF diorama。它把树、草、土块、水坑和石头都写成距离场，并通过独立水体 marching、材质 id 着色、bloom 与 ACES tonemap 得到玩具模型感的绿色小场景。 | [doc](../../../01-深读源文档/逐篇分析/7dSGW1-Green_Field_Diorama.md) |
| #282 On the salt lake / 单 pass SDF 人物步行动画 | 已深读，已有二次复查记录（reviewed_visual_and_code_sdf_character_walk） | On the salt lake 是一个单 pass SDF 人物步行动画。它把关键帧骨架、胶囊肢体、椭球头身、背包道具和程序盐湖地面全部写在 GLSL 中，通过关节点插值和局部坐标系完成步态与装备随动。适合学习 SDF 角色如何用少量骨… | [doc](../../../01-深读源文档/逐篇分析/fsXcR8-On_the_salt_lake.md) |
| #363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_eve_sdf_scene） | 一个把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader。它用椭球、球、胶囊和圆角盒组合机器人身体、头部面罩和远处残骸，用两套 raymarch 分别处理角色与地形，再通过暖雾、遮幅、闪烁和相机运动把场景统一成带叙事感的画… | [doc](../../../01-深读源文档/逐篇分析/llsXRX-_SIG15_Eve_Arrives.md) |
| #558 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_chameleon_cc_by_nc_sa） | 一个很完整的 SDF 角色小场景。它同时展示了程序角色建模、材质 id 管理、Mandelbrot 屏幕、包围球优化和边缘自适应抗锯齿，适合归入“程序角色 + 工程优化”专题。 | [doc](../../../01-深读源文档/逐篇分析/Msc3z8-Shadering_Chameleon_V2.0.md) |
| #610 Mike / 高质量的 SDF 角色建模案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_mike_iq_restricted） | 一个高质量的 SDF 角色建模案例。它展示了如何从简单 ellipsoid、capsule、segment、smooth boolean 和局部坐标变换搭出可识别角色，并通过材质 id 把建模和 shading 解耦。 | [doc](../../../01-深读源文档/逐篇分析/MsXGWr-Mike.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：24 个。先读 #764 cables2 / 极坐标多股线束 raymarch、#280 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr...、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 混合场景查询与代理加速：4 个。先读 #282 On the salt lake / 单 pass SDF 人物步行动画、#723 Wonderland / 单 pass SDF 童话 diorama、#320 Tribute - Journey! / Journey 风格的程序化沙漠场景，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 完整场景与异构模块组织：2 个。先读 #284 The Exorcist / 电影海报复刻 shader、#515 Venice / 夜间运河城市 SDF 场景，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 空间折叠与分形距离估计：1 个。先读 #722 tm gyroid 2 / 双 gyroid 周期曲面 raymarch shader，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #284 The Exorcist / 电影海报复刻 shader | 已深读，建议二次审计（reviewed_visual_and_code_cineshader_poster_sdf_spotlight_silhouette_deep） | 一个电影海报复刻 shader。它用 3D SDF/raymarch 搭出街景、房屋、窗户、围栏、路灯和湿地面，用材质 ID 做局部条纹、砖缝、shadow、AO 与水坑反射；体积光束单独 march 并在命中距离前累积雾光；前景人物则用… | [doc](../../../01-深读源文档/逐篇分析/ftGSDV-The_Exorcist.md) |

本章学习目标：让距离、材质 ID、局部参数和对象身份在组合查询中保持同步。

## 本章技术分布

- Shader 数量：31
- 难度范围：2-5
- 角色结构：参考 11，核心 7，封顶 6，案例 4，进阶 3
- 预览能力：完整可预览 30，视觉可预览 1
- 整理质量：初次深读 31，二次复查 29，二次审计候选 24

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 模块化 SDF 场景、材质 ID 与镜头组织 | 6 |
| SDF 基元与距离函数语义 | 6 |
| 包围代理、分层查询与混合加速 | 5 |
| 距离场重复、格元实例化与局部坐标 | 5 |
| 扭曲、弯曲、位移与非严格距离场 | 5 |
| 程序地形、LOD 与大尺度景观 | 4 |
| Sphere Tracing、命中条件与法线估计 | 4 |
| 镜面反射、环境贴图与二次射线 | 3 |
| 闪电、极光、霓虹与发光能量线 | 3 |
| 显式图层、插画构图与 NPR 合成 | 3 |
| Shaping、阈值、Mask 与图层混合 | 3 |
| Soft Shadow 与方向可见度步进 | 3 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（24）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 SDF 基元与距离函数语义、距离场重复、格元实例化与局部坐标、扭曲、弯曲、位移与非严格距离场。 本章目标仍然是：让距离、材质 ID、局部参数和对象身份在组合查询中保持同步。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #764 cables2 / 极坐标多股线束 raymarch | 2 | 案例 | 多股线束可以先做截面分布，再沿环形空间展开。；距离场返回 id 能在没有材质系统时实现条纹配色。；局部空间形变可用 exp(-distance) 做软影响半径。；线束类 shad… |
| #280 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr... | 3 | 案例 | 不可能物体可以不追求真实拓扑，而是为固定相机视角拼接局部 SDF。；box 梁、tip 切割和相机角度共同决定错觉是否成立。；Voronoi 纹理可作为局部破碎遮罩，不一定要完整… |
| #12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader | 3 | 核心 | 复杂路径装饰可先转换到 (arcLength, crossSection) 局部坐标。；阿基米德螺旋的弧长可用于让装饰沿路径均匀分布。；材质 ID 可以用整数部分表示类别、小数部… |
| #17 Happy Jumping / 用 SDF 搭出的软体卡通角色动画 | 3 | 案例 | SDF 不只适合硬表面，也适合软体角色。；smin 是把身体部件融合成“有机整体”的关键。；动画可以先设计少数 phase，再把各部件映射到这些 phase。；卡通角色要优先保证… |
| #152 Bender / 教育用途的 SDF 卡通角色建模示例 | 4 | 核心 | 卡通角色不一定要完整建模，固定镜头作品可只做可见区域。；SDF 返回材质 id/局部参数，后续可画牙齿、缝线、眼眶等细节 mask。；邻像素 raycast 比对 id 是生成 … |
| #812 Whack-A-Mole Pistons / CC0 的程序化活塞阵列 | 4 | 核心 | 通过改变 3D 镶嵌的切片高度，可以把规则空间结构变成丰富的 2D 圆阵列。；spring 型时间曲线比普通 sin 更适合机械弹跳。；cell ID 同时驱动相位、旋转、颜色和… |

### 混合场景查询与代理加速（4）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 包围代理、分层查询与混合加速、模块化 SDF 场景、材质 ID 与镜头组织、差分凹凸、Triplanar 与无 UV 纹理投影。 本章目标仍然是：让距离、材质 ID、局部参数和对象身份在组合查询中保持同步。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #282 On the salt lake / 单 pass SDF 人物步行动画 | 5 | 参考 | 角色 SDF 可用关键帧关节点驱动，不必在 shader 内实现完整骨骼蒙皮。；对手脚、背包这类随身体局部运动的部件，先构建局部 basis，再在局部空间建模。；复杂角色距离场可… |
| #723 Wonderland / 单 pass SDF 童话 diorama | 5 | 封顶 | 大型 SDF 场景应该按对象拆分 sdObject() 和 paintObject()，否则难以维护。；ray 级 bounding box bitmask 是降低复杂 SDF … |
| #320 Tribute - Journey! / Journey 风格的程序化沙漠场景 | 5 | 封顶 | 复杂场景要建立材质 ID，而不是只返回距离。；角色、地形、云、道具分模块写，最后在 map 统一组合。；风格化场景可以用 rim light、雾、bloom 和固定色彩方案撑起氛… |
| #63 Elephant / 复杂的 procedural SDF 象群场景 | 5 | 封顶 | 复杂角色 SDF 可以按解剖部件拆成 ellipsoid、Bezier 管、segment limb 和 thin shell，再用 smooth boolean 统一。；mat… |

### 完整场景与异构模块组织（2）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 模块化 SDF 场景、材质 ID 与镜头组织、距离场重复、格元实例化与局部坐标、扭曲、弯曲、位移与非严格距离场。 本章目标仍然是：让距离、材质 ID、局部参数和对象身份在组合查询中保持同步。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #284 The Exorcist / 电影海报复刻 shader | 4 | 参考 | 固定镜头复刻可以大胆使用专用 SDF 和 folding，不必做通用建模系统。；Hit(d,id,p) 比单纯距离更适合复杂场景，因为材质需要局部坐标和 ID。；体积光束单独 m… |
| #515 Venice / 夜间运河城市 SDF 场景 | 5 | 参考 | 用 building index -> hash params 能快速生成重复但不完全相同的城市街景。；几何 material id 随距离一起返回，方便命中后分材质着色。；水面… |

## 案例详解

### #63 Elephant / 复杂的 procedural SDF 象群场景

- 原站：https://www.shadertoy.com/view/4dKGWm
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dKGWm-Elephant.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_elephant_sdf_restricted_runtime_issue）
- 技术标签：景深、CoC、Bokeh 与镜头采样、线段、Bezier、曲线距离与描边、运动模糊、重投影与时域屏幕效果、包围代理、分层查询与混合加速、模块化 SDF 场景、材质 ID 与镜头组织
- Pass/Input：pass buffer 2，common 1，image 1；input texture 6，buffer 3；预览 完整可预览

**为什么读它**

一个复杂的 procedural SDF 象群场景。它把作品拆成背景/重投影、前景大象细节和景深 gather 三层，用大量 ellipsoid/Bezier/segment 组合动物形体，再用材质 id、ray differentials 和多种光照项完成写实渲染。

**做法拆解**

### 当前代码阅读 这是四 pass 作品。Common 提供 IQ 常见 SDF 工具：smooth min/max、segment、ellipsoid、Bezier 距离、三平面采样、hash、球面采样、camera basis 等。Common 顶部是 MIT 工具代码，但 Buffer A、Buffer B 和 Image 顶部都有更严格的教育展示/不可分发限制，Image 还明确禁止用于训练 AI 模型。 Buffer A 是背景和预累积 pass。它用简化大象 SDF 参与阴影/AO，同时渲染地面、灌木、树、远山和天空。USE_REPROJECTION 开启后，Buffer A 在左下角几个像素写入上一帧相机矩阵，再把当前帧世界点重投影到上一帧做 temporal averaging。 Image pass 负责高细节前景象。mapElephant 和 mapSmallElephant 用 ellipsoid、Bezier trunk/tusk、segment legs、ear cut、eye cut 和 smooth union 组合象体。matInfo 同时记录鼻子位置、耳朵位置和材质局部参数。着色时按材质 id 分 body、teeth、eyeball，用三平面纹理、ray differentials、AO、软阴影、树叶 dapples、Fresnel/SSS/specular 做近景材质。 Buffer B 是景深 gather。它从 Buffer A/Image 合成结果读取颜色和深度，围绕当前像素采样 11x11 邻域，根据与 focus=7.0 的深度差计算 circle of conf…

**独特亮点**

复杂角色 SDF 可以按解剖部件拆成 ellipsoid、Bezier 管、segment limb 和 thin shell，再用 smooth boolean 统一。；matInfo 在 distance 函数中顺手输出局部坐标，可用于鼻纹、耳朵渐变、牙齿渐变等材质。；前景高细节和背景简化体分 pass 渲染，能控制编译压力和局部质量。；在 buffer 角落写相机矩阵是 Shadertoy 中做重投影累积的实用技巧。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#325 Greek Temple / 程序希腊神庙场景、#320 Tribute - Journey! / Journey 风格的程序化沙漠场景、#723 Wonderland / 单 pass SDF 童话 diorama、#282 On the salt lake / 单 pass SDF 人物步行动画

**边界与注意**

- 本地 renderer 对这个受限多 pass/纹理/景深链路的预览不完整，当前截图不能反映原始作品。
- 源码授权限制很强，只适合作为教育阅读和链接引用，不能纳入训练素材或复用代码。
- 场景是按固定相机构图优化的，换视角会暴露简化 bounding 和层级拆分假设。

### #786 Non-Euclidean world / 以 face traversal 和 portal trans...

- 原站：https://www.shadertoy.com/view/WsXcWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/WsXcWn-Non-Euclidean_world.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_non_euclidean_keyboard_feedback）
- 技术标签：波面、海洋、水滴与水面光学
- Pass/Input：pass buffer 1，common 1，image 1；input keyboard 2，buffer 1，texture 1；预览 视觉可预览

**为什么读它**

Non-Euclidean world 是一个以 face traversal 和 portal transition 构建的非欧几里得走廊场景。Buffer A 在多个 face 之间追踪射线和相机路径，生成柱体、拱门、地形、水面、激光和光照；Image pass 再加 SSAO、outline、glow 与键盘调试层。适合作为“非欧空间”“传送门拓扑”“SDF 建筑交互”的高价值样本。

**做法拆解**

### 当前代码阅读 代码分 Common、Buffer A、Image。Common 定义键盘码、RGB565 打包/解包、SDF 基元、hit interval、距离函数和若干几何辅助。Buffer A 是主要渲染层，Image 做 SSAO、outline、叠加显示和 vignette。 Buffer A 的核心不是传统 raymarch 一个连续场，而是 castRay() 在多个 face 之间追踪。场景被拆成 face 0..3，每个 face 有自己的柱、拱、地形和水面。射线前进时遇到边界会通过 portal/face transition 进入另一个面，从而形成非欧几里得连接。navigate() 用同样规则推进摄像机和测地线路径，使相机运动也遵守空间拓扑。 几何上，sdPillar()、sdArchA()、sdArchB()、sdFace0() 到 sdFace3() 负责柱体、拱门和面内结构；floorH() 使用纹理生成地形/水面高度。命中后会做 POM 式地面细节、二次 cast 计算阴影/光照，并把颜色通过 packColor() 压进 buffer，同时把 glow 和 depth 写到额外通道。 Image pass 读取 Buffer A，解包颜色、深度和 glow。ssao() 使用 16 个邻域采样做屏幕空间遮蔽，outline() 生成轮廓增强。键盘 S 会切换叠加/灰度显示，D 和 F 分别影响 glow/light 的显示状态。鼠标可用来沿测地线路径 scrub。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---…

**独特亮点**

非欧几里得效果可以通过 face graph 和 portal transition 实现，不必真的构建三维曲面。；castRay() 和 navigate() 共享空间跳转规则，保证渲染和相机路径一致。；Buffer 中打包颜色、depth、glow，再在 Image pass 做 SSAO/outline，是复杂场景的实用拆法。；键盘输入可以作为调试开关，控制 glow、light、overlay 等可视化层。；闭合测地线适合生成循环镜头，方便展示空间拓扑。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#661 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#884 Matroshka! / 复杂程序化俄罗斯套娃 SDF 角色/物件 shader、#325 Greek Temple / 程序希腊神庙场景

**边界与注意**

- 代码量大，几何、拓扑和后处理耦合较深，初学者不适合从这里入门 raymarch。
- 本地预览若没有键盘/鼠标输入，只能看到默认自动路径，不能完整验证所有交互状态。
- 非欧效果来自离散 face 跳转，和物理意义上的连续曲率空间不是同一层级。

### #723 Wonderland / 单 pass SDF 童话 diorama

- 原站：https://www.shadertoy.com/view/W3fBR7
- 深读：[doc](../../../01-深读源文档/逐篇分析/W3fBR7-Wonderland.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_wonderland_sdf_diorama）
- 技术标签：包围代理、分层查询与混合加速、光学界面、折射、Fresnel 与全反射、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个单 pass SDF 童话 diorama。它用大量对象级 SDF 函数搭建 Alice/Wonderland 场景，通过 portal plane 在前景世界和传送门世界之间切换，并用 bounding-box bitmask、材质分支、soft shadow、AO、fresnel 和 glow 维持复杂画面。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的超大型 SDF 场景，核心是把很多语义对象拆成独立 SDF 和 paint 函数。前半部分提供 hash、近似 sin/cos、SDF primitive、repeat、smooth min/max、extrusion、polar repetition 等工具。主体对象包括： - sdBifrost()：彩虹桥/传送门路径。 - sdCastle() / sdCastleTower() / sdMainBuilding()：远处城堡、塔楼、女儿墙。 - sdCloudLayer()、sdGrassyMountain()：传送门内世界的云层和山。 - sdAlice()、sdBunny()、sdMushroom()、sdTalkingFlowerPlant()、sdFlowerBed()：角色和小物件。 mainWorld() 负责前景 diorama，portalWorld() 负责传送门后的世界，map(p, inside, riFlags) 根据 ray 是否穿过 portal 切换世界。为了控制性能，getRayIntersectionFlags() 先用一组 object bounding boxes 判断这条 ray 可能碰到哪些对象，再用 bitmask 控制 map() 里只评估相关对象。 castRay() 最多 256 步 raymarch；当 ray 穿过 portal_intersect() 的圆盘平面时切换 inside，并额外累积 portal torus 的 glow。render() 命中后做 normal、AO、soft shad…

**独特亮点**

大型 SDF 场景应该按对象拆分 sdObject() 和 paintObject()，否则难以维护。；ray 级 bounding box bitmask 是降低复杂 SDF map 成本的实用办法。；传送门可用“穿过圆盘后切换 inside/world”的状态实现，不必真的递归渲染。；卡通 diorama 需要几何、材质、轮廓尺度和调色共同设计。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#63 Elephant / 复杂的 procedural SDF 象群场景、#284 The Exorcist / 电影海报复刻 shader、#325 Greek Temple / 程序希腊神庙场景、#661 Red Crash - Procedural GFX / 程序化科幻坠毁场景

**边界与注意**

- 单文件 1700 多行，编译和维护成本都高。
- 作者也在注释中提到性能和编译时间仍需优化。
- 场景语义很强，局部函数复用价值高于整体直接复用。

### #209 Green Field Diorama / 多 pass 的 stylized SDF diorama

- 原站：https://www.shadertoy.com/view/7dSGW1
- 深读：[doc](../../../01-深读源文档/逐篇分析/7dSGW1-Green_Field_Diorama.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：卷积、模糊、Bloom 与邻域核、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个多 pass 的 stylized SDF diorama。它把树、草、土块、水坑和石头都写成距离场，并通过独立水体 marching、材质 id 着色、bloom 与 ACES tonemap 得到玩具模型感的绿色小场景。

**做法拆解**

### 当前代码阅读 三类 pass：Common 放 SDF、材质、raymarch 与水体逻辑；Buffer A 是主渲染；Buffer B 生成金字塔 bloom；Image pass 读取主图和 bloom 后做 ACES tonemap。 Common 中 map 用材质 id 组合地块、挖出的水坑、草层、树干、树叶、石头等。树干由 cone、ellipsoid root 和噪声位移构成；树叶用 polar repetition 生成三个圆冠；地块和水坑用 rounded boolean 操作。mapWaterVolume 单独描述可动画水体，applyWaterVolume 沿视线检查水体并混入蓝色吸收、高光和 fresnel。主 shading 由 calcAO、calcSoftshadow、calcColor 和 sky color 组成。 ### 教学拆解建议 - 标签建议：multi-pass、SDF diorama、材质 ID、stylized clay、水体体积层、bloom、ACES。 - 手册中应画 pass graph：Common -> Buffer A 主渲染 -> Buffer B bloom -> Image tonemap。 - 可单独提炼“水体后混合”模式，与不透明 SDF boolean 区分。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与…

**独特亮点**

小型场景可以用材质 id 贯穿 map -> shade，避免每个物体单独渲染。；Diorama 地块适合用 box 减去 ellipsoid 水坑，再用 rounded difference 做软边。；水体可独立于主 SDF marching，作为体积/透明层后混合。；Bloom 单独放 Buffer B，Image pass 只负责合成和 tonemap，结构清晰。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#786 Non-Euclidean world / 以 face traversal 和 portal trans...、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#661 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader

**边界与注意**

- 代码量较大，树、草、水和后期强耦合在同一 Common 文件里。
- stylized 材质依赖手调颜色，不是可复用 PBR 材质库。
- 自动截图只覆盖一个相机时刻，不能展示水面动画和鼠标视角控制。

### #282 On the salt lake / 单 pass SDF 人物步行动画

- 原站：https://www.shadertoy.com/view/fsXcR8
- 深读：[doc](../../../01-深读源文档/逐篇分析/fsXcR8-On_the_salt_lake.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sdf_character_walk）
- 技术标签：包围代理、分层查询与混合加速、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

On the salt lake 是一个单 pass SDF 人物步行动画。它把关键帧骨架、胶囊肢体、椭球头身、背包道具和程序盐湖地面全部写在 GLSL 中，通过关节点插值和局部坐标系完成步态与装备随动。适合学习 SDF 角色如何用少量骨骼点和基础形体搭出可读的人物动画。

**做法拆解**

### 当前代码阅读 代码结构为单 Image pass，无外部输入，复杂度 high。它通过一组关键帧骨骼点驱动 SDF 人物：头、肩、肘、腕、髋、膝、踝、脚等数组存 8 个步态关键姿势，getPos 按时间插值并把人物沿 x 方向持续推进。角色、背包、帽子、茶壶、骨头和地面石块都在同一个 map 里组合。 主要技术归类为：SDF character modeling、keyframed walking animation、capsule/ellipsoid body parts、procedural backpack props、Bezier teapot SDF、bone SDF、salt flat noise material、AO/SSS-like shading。 - GLSL 行数：610 - GLSL 字节数：21697 - 主要函数名：getPos, sdMan, sdBone, sdTeapot, sdBezier, sdCap, sdCap2, map, Trace, doColor, doBumpMap, normal, calcAO, setCamera - bufferReads: 0 - textureSamples: 0 - loops: 4 - noiseMentions: 8 - raymarchMentions: 0 - sdfMentions: 61 - lightingMentions: 4 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|--…

**独特亮点**

角色 SDF 可用关键帧关节点驱动，不必在 shader 内实现完整骨骼蒙皮。；对手脚、背包这类随身体局部运动的部件，先构建局部 basis，再在局部空间建模。；复杂角色距离场可以按包围距离裁剪，只在角色附近计算完整细节。；Bezier 距离适合做茶壶把手、背包绳、曲线饰件等小道具。；材质 id 与距离同时返回，方便统一 raymarch 后按部件上色。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#63 Elephant / 复杂的 procedural SDF 象群场景、#723 Wonderland / 单 pass SDF 童话 diorama、#325 Greek Temple / 程序希腊神庙场景、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0，公开复用和再分发要遵守非商业和相同方式共享限制。
- 步行动画是手工关键帧插值，不是物理步态或 IK 系统。
- 人物比例、装备和相机强绑定；换角色姿态需要重写大量数组和局部 basis。

### #363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader

- 原站：https://www.shadertoy.com/view/llsXRX
- 深读：[doc](../../../01-深读源文档/逐篇分析/llsXRX-_SIG15_Eve_Arrives.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_eve_sdf_scene）
- 技术标签：程序地形、LOD 与大尺度景观、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader。它用椭球、球、胶囊和圆角盒组合机器人身体、头部面罩和远处残骸，用两套 raymarch 分别处理角色与地形，再通过暖雾、遮幅、闪烁和相机运动把场景统一成带叙事感的画面。适合学习 SDF 角色塑形、局部空间动画和 shader 镜头包装。

**做法拆解**

### 当前代码阅读 这是单 Image pass。源码把场景拆成两套距离场：近景 Eve 角色用 map，远景荒地和残骸用 mapTerrain。渲染时先求地形，再求角色；角色命中会覆盖地形颜色，最后用 fog、太阳眩光、vignette、letterbox 和 flicker 做统一镜头处理。 - 角色建模由 sdEllipsoid、sdSphere、sdCapsule 和 udRoundBox 组成。躯干是椭球减去球形成的白色壳体，头部是两个球的交/并关系再挖出面罩凹槽，手臂用对称后的椭球构成。 - mtxHead 是头部局部空间的关键。mainImage 根据时间生成头部旋转和平移，再把世界点乘进头部逆矩阵；这样脸部凹槽、眼睛纹理和头壳几何都能跟着头部姿态移动。 - map 返回 vec2(distance, materialId)。materialId 区分白色机身和黑色面罩，shade 再根据 id 选择材质。 - 面罩细节没有贴图模型，而是在头部局部 uv 上程序生成蓝色眼睛、横向扫描线和眨眼。sin(512.0*st.x + sin(512.0*st.y)) 给眼睛增加高频电子纹理。 - calcAO 和 calcSoftshadow 都直接采样角色 SDF。角色光照包含太阳漫反射、天空环境、背光、Fresnel 边缘反射和高光，使简单白色外壳不至于平。 - mapTerrain 用正弦大尺度起伏加一张噪声纹理形成地面高度，再在远处网格中按 hash 随机旋转 udRoundBox 作为残骸条块。 - 地形用 intersectTerrain 做最多 256 步 marching，角色用 inter…

**独特亮点**

角色类 SDF 不一定需要很多 primitive；比例、局部空间和材质 id 往往比 primitive 数量更重要。；头、脸、眼睛这类局部细节适合用逆矩阵转到局部空间，避免在世界坐标里硬凑动画。；地形和主角可以使用两套 SDF/marcher，再在 render 层按命中距离和优先级合成。；远景残骸、石块、草丛可以用 hash grid 放置，配合雾隐藏重复感。；电影化后处理要和场景主题绑定：遮幅、暖雾、镜头闪烁在这里服务于荒地短片感，而不是单纯滤镜。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#325 Greek Temple / 程序希腊神庙场景、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#187 Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景、#232 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader

**边界与注意**

- 原描述也说明作品未完成；手臂、动画、镜头和声音仍有可扩展空间。
- 角色不是骨骼模型或 mesh，没有真实拓扑、绑定和复杂姿态，只适合学习 SDF 角色造型思路。
- 地形高度非常简化，残骸也是低成本圆角盒实例；近看不会有完整环境资产的细节量。

### #558 Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景

- 原站：https://www.shadertoy.com/view/Msc3z8
- 深读：[doc](../../../01-深读源文档/逐篇分析/Msc3z8-Shadering_Chameleon_V2.0.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_chameleon_cc_by_nc_sa）
- 技术标签：复平面迭代、Mandelbrot 与 Julia 集、模块化 SDF 场景、材质 ID 与镜头组织
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个很完整的 SDF 角色小场景。它同时展示了程序角色建模、材质 id 管理、Mandelbrot 屏幕、包围球优化和边缘自适应抗锯齿，适合归入“程序角色 + 工程优化”专题。

**做法拆解**

### 当前代码阅读 这是单 Image pass，没有外部输入。源码开头声明 CC BY-NC-SA 3.0。 建模部分由 spiralTail()、body()、head()、support() 和 map() 组成。尾巴和身体使用极坐标/对数螺旋形状，头部用多个隐式体组合出眼睛和头型，四肢用改造过的 sdCapsule()。support() 同时生成显示器支架、背板和地面相关几何，材质 id 用负值区分屏幕、背面、地面、支架等。 性能优化很明确：intersectSphere() 先检测射线是否可能碰到变色龙，只有命中包围球时才在 map() 中计算高成本角色 SDF；否则只计算地面和显示器。castRay() 最多 RAY_STEP=48 步，并用 EDGE_WIDTH 和 hmin 做边缘检测。calcNormal() 里额外计算 Edge，用于判断是否需要多次 AA。 屏幕内容由 mandelbrot() 和 screen() 生成，带 RGB shift、水平线和亮度脉冲。render() 按材质 id 分支 shading，包含 AO、soft shadow、rim light、glow 和距离雾。mainImage() 设置轨道相机，ANTIALIASING=5 时只在检测到边缘时继续多采样，避免整屏都做高成本 AA。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 做截图标注：…

**独特亮点**

复杂角色可以先做包围球测试，减少未命中射线的高成本 map() 计算。；calcNormal() 同时估算 edge metric，可以驱动自适应 AA。；场景材质 id 用正负区间划分，能把角色、地面、屏幕、支架等材质写在同一 pass。；屏幕内容可以完全程序化生成，不一定需要外部纹理。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#284 The Exorcist / 电影海报复刻 shader、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#610 Mike / 高质量的 SDF 角色建模案例、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

**边界与注意**

- 模型参数非常手调，不适合直接泛化到任意角色。
- 默认 ANTIALIASING=5，尽管有边缘优化，移动端或低端 GPU 仍可能吃紧。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

### #610 Mike / 高质量的 SDF 角色建模案例

- 原站：https://www.shadertoy.com/view/MsXGWr
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsXGWr-Mike.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mike_iq_restricted）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个高质量的 SDF 角色建模案例。它展示了如何从简单 ellipsoid、capsule、segment、smooth boolean 和局部坐标变换搭出可识别角色，并通过材质 id 把建模和 shading 解耦。

**做法拆解**

### 当前代码阅读 这是单 Image pass，使用一个外部 texture 做材质噪声/纹理。源码包含 hash/noise/fbm、texturize()、sdSegment()、sdEllipsoid()、smin()、opS()、map()、intersect()、softshadow()、calcNormal() 等典型 iq SDF 工具链。 map() 是核心建模函数。主体使用 ellipsoid 和局部形变生成身体；手臂、手指、腿和脚大量使用 segment capsule；角、眼睛、虹膜、嘴、牙齿通过局部坐标变换、减法和 smooth union 叠加。map() 同时返回材质 id，用于区分绿色身体、眼球、角、嘴腔等区域。 intersect() 负责地面和 SDF 角色的 raymarch，最多 128 步；calcNormal() 用四点 tetrahedral 差分求 normal；softshadow() 做阴影追踪。mainImage() 里是绕角色的轨道相机和材质系统：身体使用 triplanar 纹理/噪声扰动，眼睛用 fbm 做虹膜细节，地面和角色共同接受漫反射、环境光、shadow、gamma/postprocess。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094f…

**独特亮点**

角色身体可以先用少数大 ellipsoid 建体块，再用 segment capsule 补四肢和手指。；map() 返回距离和材质 id，可以让单 pass 内部完成复杂材质分区。；眼睛、牙齿、嘴腔这类高识别度部件，比全身几何精度更影响角色辨识。；triplanar 纹理加 fbm 可以在没有 UV 的 SDF 模型上做皮肤/地面细节。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#884 Matroshka! / 复杂程序化俄罗斯套娃 SDF 角色/物件 shader、#284 The Exorcist / 电影海报复刻 shader

**边界与注意**

- 源码声明为 iq 严格限制授权：只适合教育材料链接、归档和学习分析，不能复制用于产品、网站、项目、衍生分发或 AI 训练。
- 角色 IP 也有额外风险，知识库里应把它作为“程序建模方法”参考，而不是可复用角色资产。
- 单 pass 手工建模参数很多，后续维护和风格迁移成本高。

### #515 Venice / 夜间运河城市 SDF 场景

- 原站：https://www.shadertoy.com/view/MdXGW2
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdXGW2-Venice.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：模块化 SDF 场景、材质 ID 与镜头组织、距离场重复、格元实例化与局部坐标、完整 Demo 的模块、镜头与叙事组织、Hash、伪随机与采样序列、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个夜间运河城市 SDF 场景。它以 z 轴重复建筑块、桥和路灯，用 hash 参数化每栋楼，再用平面反射水面把城市灯光和天空混到运河里。

**做法拆解**

### 当前代码阅读 单 Image pass，四个纹理输入分别用于 noise、墙面/地面材质、云/月噪声和 gallery 材质。path(time) 让相机沿运河前进，getXoffset(z) 让街道左右摆动。getBuildingInfo 依据 pos.z/BUILDINGSPACING 取得当前建筑 index 和 z 中心，并用左右符号区分河岸；getBuildingParams 通过 hash 给每栋楼高度、内缩、是否有廊道/阳台。 几何由 SDF/CSG 组成：baseBuilding 是带窗洞和窗格的盒体，baseGallery 做拱廊和三角屋檐，baseBridge 做桥。mapTerrain 把地面、桥、路灯球/柱、建筑和 gallery 合并，并用 material id 标记不同表面。水面先用 intersectPlane 命中 y=0 平面，再用 waterHeightMap 的 fbm 波纹扰动法线，把视线 reflect 后再 raymarch 城市场景。intersect 对 mapTerrain sphere tracing 140 步，命中后用 triplanar texcube 采样材质、AO、路灯点光和随机房间灯光着色。天空通过 getSkyColor 生成深蓝背景、月亮和云。 ### 教学拆解建议 - 标签建议：程序城市、建筑索引、SDF 运河、水面反射、窗灯 hash、Venice。 - 手册中应画出 building index -> params -> SDF modules -> water reflection ray。 - 可与自然水体区分：本条水面服务城市…

**独特亮点**

用 building index -> hash params 能快速生成重复但不完全相同的城市街景。；几何 material id 随距离一起返回，方便命中后分材质着色。；水面可先解析求平面交点，再扰动法线反射到主场景，避免把水作为复杂 SDF。；房间灯用楼层/窗格坐标 hash 决定亮灭，成本低且城市感强。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#884 Matroshka! / 复杂程序化俄罗斯套娃 SDF 角色/物件 shader、#232 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader、#325 Greek Temple / 程序希腊神庙场景、#284 The Exorcist / 电影海报复刻 shader

**边界与注意**

- 反射只追一次，水体没有折射或真实深度。
- 建筑块沿运河重复，远处会有模式感。
- 纹理资源参与材质和云/月效果，缺资源时真实感会明显下降。

### #943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

- 原站：https://www.shadertoy.com/view/XssczX
- 深读：[doc](../../../01-深读源文档/逐篇分析/XssczX-Moebius_Ants.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Moebius Ants 是纯程序 SDF 场景，核心是把蚂蚁建模和莫比乌斯带坐标变换写进同一个 de 距离函数。它适合学习“复杂对象如何用小 SDF 原语组合”以及“如何用拓扑坐标变换把对象排布到循环曲面上”。

**做法拆解**

### 当前代码阅读 代码结构为单 Image pass，复杂度为 medium。没有外部 texture/buffer，所有蚂蚁、莫比乌斯带、材质和光照都在一个片元着色器中生成。 主要技术归类为：SDF character/insect modeling、Moebius strip coordinate transform、raymarching、IK-like leg construction、toon/sketch lighting、soft shadow cone tracing、mouse camera orbit、no external media。 - GLSL 行数：485 - GLSL 字节数：16475 - 主要函数名：computeColor, computeNormal, computeSoftShadows, de, deAnt, deAntLeg, hash33, intersect, mainImage, rot, sdBox, sdCapsule, sdEllipsoid, smax, smin - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 6 - raymarchMentions: 0 - sdfMentions: 17 - lightingMentions: 13 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | i…

**独特亮点**

把昆虫拆成腹部、胸部、头、触角、腿这些局部 SDF 模块，复杂度比一次写整体模型低很多。；两圆/两段长度求交可作为腿部 IK 的轻量替代，用 capsule 连接即可形成可信腿部。；莫比乌斯带不需要显式网格，可在距离函数里用 cylindrical coordinate + 半扭转局部坐标描述。；黑色边线可以通过 raymarch 过程中的边界累积近似，不必做后处理边缘检测。；鼠标只控制相机，不影响几何状态，适合做可交互但状态简单的预览样本。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#280 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr...、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#661 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader

**边界与注意**

- 单 pass 内 SDF、动画、材质、描边全部耦合；改写时应先拆 deAnt、Moebius 坐标、lighting 三块。
- 抗锯齿注释中提到更好的方案太贵，当前边缘仍有 sketch/toon 风格下的颗粒和硬边。
- 蚂蚁是程序模型，不是可替换 mesh；想换成其他昆虫需要重写大量 SDF 局部结构。

### #325 Greek Temple / 程序希腊神庙场景

- 原站：https://www.shadertoy.com/view/ldScDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldScDh-Greek_Temple.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_sdf_temple_false_perspective_scene_quality）
- 技术标签：距离场重复、格元实例化与局部坐标、程序地形、LOD 与大尺度景观、运动模糊、重投影与时域屏幕效果、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 2；预览 完整可预览

**为什么读它**

一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。

**做法拆解**

### 当前代码阅读 多 pass：Buffer A 渲染主场景，Image pass 主要读取 Buffer A 并加 vignette。terrain 从纹理采样生成远处地形，并有 false perspective 的处理。temple 是核心 SDF 建筑函数：柱子用重复盒/圆柱类距离场排列成 9x5 阵列，柱身有正弦凹槽和高度扰动，地板、台阶、屋顶、石块通过多个 sdBox/rhombus/重复操作组合。 map 在地形和神庙之间取最近距离并返回材质 id，intersect 做 256 步 raymarch。光照不是通用 PBR：源码头部明确说没有 GI，前景和背景用了不同太阳方向，AO 与 bounce lighting 大量手工绘制。calcShadow 和 calcOcclusion 提供基础阴影/遮蔽，skyColor 负责夕阳天空和远雾。它是一个“为固定镜头优化的程序插画场景”。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照。难度 5，定位：综合案例。 学习说明： 一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。 学习要点： - 这是为固定镜头服务的程序建筑插画，不是可自由漫游的通用神庙场景。 - temple() 用重复柱廊、台阶、屋顶、石块、倒角盒体…

**独特亮点**

建筑类 SDF 可以用重复柱、盒体、倒角和局部扰动快速搭出可信结构。；为固定构图手工调 AO/bounce light，是 shader 插画常见且有效的做法。；主渲染放在 Buffer A，Image pass 只做最终后处理，便于分离场景和出片。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#63 Elephant / 复杂的 procedural SDF 象群场景、#884 Matroshka! / 复杂程序化俄罗斯套娃 SDF 角色/物件 shader、#232 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader

**边界与注意**

- 源码头部明确禁止用于训练 AI 模型，也限制再发布和二次使用；本文档仅作本地理解。
- 光照和远景大量面向当前镜头调参，泛化成自由相机需要重做。
- 地形是 false perspective，不是真实可漫游的大地形系统。

### #466 Meditation for dummies / SDF 人头角色建模 shader

- 原站：https://www.shadertoy.com/view/Md3GR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/Md3GR4-Meditation_for_dummies.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_sdf_character）
- 技术标签：fBM、Ridged 与多频分形信号、CSG、Smooth Blend 与距离布尔、厚度、背光与次表面散射近似
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

SDF 人头角色建模 shader。它用椭球、胶囊、圆角盒和平滑布尔组合出头骨、眼眶、鼻子、嘴、耳朵、颈部和衣服，再用材质 id、虹膜 fbm、双光源、AO、Fresnel 与近似 SSS 做出柔和皮肤观感。

**做法拆解**

### 当前代码阅读 这是 single image pass 的 SDF 角色建模 shader，输入没有声明为外部媒体，但 noise(vec3) 会从 iChannel0 的默认噪声纹理采样。核心价值是把脸部、眼睛、耳朵、颈部和衣服全部用距离场 primitive 组合出来，再用偏角色渲染的 lighting/shading 做出皮肤观感。 关键路径： - dSkinPart() 是头部建模主体，用 sdEllipsoid 塑造头骨和脸部体积，用 udRoundBox 做下颌/肩部，用 sdCapsule 做嘴部、脸颊和颈部，再用 smin 平滑合并、smax 做眼眶和额头裁切。 - dEye() 单独定义眼球，iris() 用 2D fbm 生成虹膜纹理；colorField() 根据距离场命中的部件返回材质 id，让皮肤、眼睛、衣服分开上色。 - map() 在距离场评估前应用头部旋转矩阵 g_headRot / g_headRotH，因此动画不是移动 mesh，而是让采样空间本身变换。 - Trace() 先用头部和身体 bounding sphere 做裁剪，再在 g_traceLimit=48 内 sphere tracing，命中后由 Normal() 做四点梯度法线。 - Shade() 包含双光源、AO、阴影、镜面、Fresnel、sky reflection 和粗略 subsurface transmission，是皮肤蜡感的主要来源。 - mainImage() 是一个时间轴状态机，控制 blink、nose animation、点光源靠近鼻子、环境色切换、抗锯齿采样、桶形畸变和暗角。 这…

**独特亮点**

复杂有机角色可以拆成 dSkinPart、dEye、dEar、dToga 这类局部距离场函数，再由 map() 统一组合。；对称结构先 abs(p.x)，再给眼睛、耳朵、鼻孔等局部特征做偏移，能减少一半建模量。；用 colorField() 这种伴随距离场的材质 id 查询，可以避免把材质判断散落在 shading 里。；SDF 角色动画可以通过变换采样空间实现，头部转动、眨眼、鼻部动作都不需要 mesh rig。；皮肤观感主要来自 AO 减弱、透射光、低强度反射和高光压缩，几何本体只是第一步。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#884 Matroshka! / 复杂程序化俄罗斯套娃 SDF 角色/物件 shader、#590 Insect / 固定输入纹理驱动的程序化昆虫动画、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#610 Mike / 高质量的 SDF 角色建模案例

**边界与注意**

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到产品或素材库时要按限制处理。
- 角色是固定构型的程序雕刻，不是通用人脸生成器；改脸型需要直接调大量 magic numbers。
- 当前截图只验证默认时间线中的一个视角，没有逐段抽检睁眼、夜间、彩色光和消失动画。

### #743 M-O (from Wall-E) / 无贴图 SDF 角色场景

- 原站：https://www.shadertoy.com/view/WdVfRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdVfRc-M-O_from_Wall-E_.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：MIS、显式光源采样与光谱传输
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无贴图 SDF 角色场景。它用圆角盒、球、圆柱和 taper 形状拼出 M-O 机器人，再通过地面程序纹理、墙灯 glow、阴影、AO 和一次反射完成 Pixar 风格的小场景。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部纹理，注释说明经过 GLSL Shader Shrinker 处理，并启用默认 AA。 map(p) 用 SDF 组合场景。地面是 length(p.y)，墙面用两个平面约束，墙灯是随 z 方向 mod(p.z-time*8.,40.) 重复的长盒，并把距离累积到全局 glow g。机器人主体由球、圆角盒、taper arm、圆柱刷头、伸缩臂、头部盒体和顶部灯构成。 动画主要由 time 和 arms 驱动。地面清洁轨迹 trk(z)=sin(z*.2-time) 会影响机器人位置、头部轻微转动和地板脏迹。手臂用 sdArm 和旋转矩阵摆动，刷头圆柱半径叠加高频 sin 变化。 材质函数 mat 按 hit id 返回地面、黑色部件、白色机身、墙灯、红灯和面部颜色。地面会用 flrN 添加程序化法线，并在局部绘制一条清洁/污渍轨迹；面部用 uv 和 step 画黄色眼光。 光照包含主光、反向 bounce light、软阴影、快速 AO 和高光。若命中地面，代码还会做一次反射 raymarch，把机器人弱混到地面反射里。主函数 2x2 AA 后做 gamma 和 vignette。 ### 教学拆解建议 - 标签建议：SDF character、robot model、material id、floor reflection、procedural track、CC BY-NC-SA。 - 手册中建议拆出 map -> material id -> mat/shading -> reflection march 的角色场景管线。 - 可提示代码经过 shrink，…

**独特亮点**

角色类 SDF 可以用材质 id 和局部 uv 同时服务建模与细节绘制。；简单地面反射可在命中地面后再 march 一次反射 ray，低成本增强空间感。；重复墙灯的距离可以累积到全局 glow，为走廊提供不参与真实光照的氛围光。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#661 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#736 Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示、#187 Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader

**边界与注意**

- 代码经过 shrink，变量紧凑，可读性比原始工程式写法低。
- 授权为 CC BY-NC-SA，复用时需要注意非商业和相同方式共享限制。

### #970 Tokyo / 雨夜东京街景 shader

- 原站：https://www.shadertoy.com/view/Xtf3zn
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xtf3zn-Tokyo.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个雨夜东京街景 shader。它用 SDF 生成街道、建筑、灯牌和汽车，用二次反射 marching 表现湿润地面反光，再结合窗光、车灯、雨线、雾和宽屏构图形成电影式城市夜雨镜头。

**做法拆解**

### 当前代码阅读 场景由 SDF/raymarch 生成。mapCar 来自 Eiffie 的 Shiny Toy，用圆角盒、球和 smooth min 构造车体；map 组织街道、建筑、路灯、窗、车和灯光距离，并用全局 dL 记录离最近发光物的距离。intersect 第一次 marching 找主命中点，同时记录最近灯点；命中后还会沿反射方向再做 MARCHSTEPSREFLECTION 次，得到湿地面/车身反射里的第二命中。 shade 根据地面、建筑、窗户和高度给材质底色，并用距离雾把远处混进蓝灰背景。getLightColor 根据车、灯牌和楼窗位置给不同颜色的发光源。雨感来自斜向雨线、湿地反射、bump map 法线扰动和远处雾化共同形成，而不是单独的雨粒模拟。 ### 教学拆解建议 - 教学书中和 The Drive Home、Rainy London、Meta CRT 对照，整理雨夜/城市/电影构图专题。 - 可补“first hit / reflected second hit / nearest light distance”的渲染链路图。 - 前端标签建议增加 noncommercial-license、rainy-city、wet-reflection、cinematic-framing。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、云、雾、烟与体积积分。难度 5，定位：综合案例。 学习说明： 一个雨夜东京街景…

**独特亮点**

城市夜景可通过“黑暗体块 + 小面积高亮窗/灯牌”建立密度。；湿地面真实感很依赖反射二次命中，而不是只加高光。；记录最近灯源距离可以在 raymarch 中顺手生成路灯/霓虹贡献。；宽屏裁切和低对比雾化能显著加强电影感。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#736 Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示、#284 The Exorcist / 电影海报复刻 shader、#661 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#723 Wonderland / 单 pass SDF 童话 diorama

**边界与注意**

- 源码标注 CC BY-NC-SA 4.0，且汽车模型来自 Eiffie，需要保留来源。
- 场景是固定镜头的程序街道，不是真实东京数据。
- 反射和雨效果是艺术近似，复杂遮挡下不一定物理正确。

### #152 Bender / 教育用途的 SDF 卡通角色建模示例

- 原站：https://www.shadertoy.com/view/4slSWf
- 深读：[doc](../../../01-深读源文档/逐篇分析/4slSWf-Bender.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：线段、Bezier、曲线距离与描边、扭曲、弯曲、位移与非严格距离场、显式图层、插画构图与 NPR 合成
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个教育用途的 SDF 卡通角色建模示例。它用圆柱、圆锥、球、圆角盒和 Bezier tube 拼出 Bender 的可见部分，再通过材质 id、软阴影和邻像素 raycast 差分生成 cel-shading 黑色轮廓。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的 SDF 角色建模。源码用 sdSegment、sdCone、sdCylinder、sdSphere、udRoundBox 和 quadratic Bezier distance 拼出头身、底座、眼睛/嘴、手臂和手指。map 返回距离、材质 id 和局部参数；因为作者只建了当前相机能看到的部分，所以它不是完整可旋转模型。 渲染阶段先 raymarch，再按材质 id 着色。牙齿、眼睛边缘和身体缝隙不是单独模型，而是在材质阶段用额外的 box/cylinder mask 乘出来。光照很简洁：定向光、软阴影、Fresnel 边缘光。卡通轮廓通过对相邻几个像素重新发射 ray，比对材质/部件 id 差异，把边界处颜色压暗。 ### 教学拆解建议 - 标签建议：受限源码、现有 IP、SDF 角色、固定镜头建模、材质 id、cel shading、邻像素描边。 - 授权处理：只做文字学习与来源链接；不要复用角色、源码或生成训练数据。 - 教学中可把它和“完整模型资产”区分，强调固定视角作品的工程取舍。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个教育用途的 SDF 卡通角色建模示例。它用圆柱、圆锥、球、圆角盒和 Bezier tube 拼出 Bender 的可见部分，再通过材质 id、软阴影和邻像素 raycast 差分生成 cel-shading 黑色轮廓。…

**独特亮点**

卡通角色不一定要完整建模，固定镜头作品可只做可见区域。；SDF 返回材质 id/局部参数，后续可画牙齿、缝线、眼眶等细节 mask。；邻像素 raycast 比对 id 是生成 shader 卡通描边的直接方法。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#284 The Exorcist / 电影海报复刻 shader、#17 Happy Jumping / 用 SDF 搭出的软体卡通角色动画、#515 Venice / 夜间运河城市 SDF 场景、#590 Insect / 固定输入纹理驱动的程序化昆虫动画

**边界与注意**

- 源码明确说明仅供教育用途，禁止把作品或修改版用于商业/非商业产品、网站或项目，不能作为可训练语料。
- 角色来自现有 IP，本文档仅作为本地个人理解和技术索引。

### #320 Tribute - Journey! / Journey 风格的程序化沙漠场景

- 原站：https://www.shadertoy.com/view/ldlcRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldlcRf-Tribute_-_Journey_.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_tribute_large_scene_musicstream_not_sampled_quality）
- 技术标签：模块化 SDF 场景、材质 ID 与镜头组织、程序地形、LOD 与大尺度景观、包围代理、分层查询与混合加速、云、烟、雾的多尺度密度场
- Pass/Input：pass image 1；input texture 2，musicstream 1；预览 完整可预览

**为什么读它**

一个 Journey 风格的程序化沙漠场景。它用大量 SDF 模块分别构造旅人、披风、长围巾、沙丘、云层、远山、墓碑和飞行风筝，再通过材质 ID、阴影、rim light、沙面高光和雾化组合出强烈的金色逆光画面。适合学习大型单 pass 场景如何组织对象、材质和风格化构图。

**做法拆解**

### 当前代码阅读 单 Image pass，但代码巨大。它不是简单地形，而是由许多 SDF 子模块组合成完整场景： - sdCharacter、sdMainCloak、sdScarf、sdHead 等构造旅人。 - sdTerrain、sdLargeWaves、sdSmallWaves 构造沙丘。 - sdClouds、sdCloud 构造前后云层。 - sdFlyingHelpers 构造飞行风筝。 - sdBigMountain 和 tomb 相关函数构造远景地标。 - 材质 ID 系统控制地形、云、角色、披风、风筝等着色。 它是完整场景级 shader，比一般 SDF demo 更接近“程序化短片镜头”。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照。难度 5，定位：综合案例。 学习说明： 一个 Journey 风格的程序化沙漠场景。它用大量 SDF 模块分别构造旅人、披风、长围巾、沙丘、云层、远山、墓碑和飞行风筝，再通过材质 ID、阴影、rim light、沙面高光和雾化组合出强烈的金色逆光画面。适合学习大型单 pass 场景如何组织对象、材质和风格化构图。 学习要点： - 这篇是大型单 pass 叙事场景，不是单一沙漠地形；旅人、披风、沙丘、云、风筝和远山共同服务一个镜头。 - 复杂 SDF 场景必须返回距离和材质 ID，否则后续无法分别给角色、地形、云和道具着色。 - 角色、披风、围巾、沙丘、远山、墓碑、飞行风筝应按模块写，再在 map 中统一组合和编号。 - …

**独特亮点**

复杂场景要建立材质 ID，而不是只返回距离。；角色、地形、云、道具分模块写，最后在 map 统一组合。；风格化场景可以用 rim light、雾、bloom 和固定色彩方案撑起氛围。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#63 Elephant / 复杂的 procedural SDF 象群场景、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#325 Greek Temple / 程序希腊神庙场景、#661 Red Crash - Procedural GFX / 程序化科幻坠毁场景

**边界与注意**

- 代码规模大，局部参数多，难以自动复用。
- 有音乐和纹理输入，也有明确游戏致敬元素，后续数据用途要保守标注。

### #661 Red Crash - Procedural GFX / 程序化科幻坠毁场景

- 原站：https://www.shadertoy.com/view/ssBGRG
- 深读：[doc](../../../01-深读源文档/逐篇分析/ssBGRG-Red_Crash_-_Procedural_GFX.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_stochastic_crash_scene）
- 技术标签：火焰、等离子与燃烧密度场、镜面反射、环境贴图与二次射线、云、烟、雾的多尺度密度场
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个程序化科幻坠毁场景。它用噪声地形、SDF 飞船残骸、烟尘和红色夕阳组合出“飞船坠落后燃烧”的画面，核心价值在于用极少资产生成完整叙事图像，而不是依赖模型或贴图。

**做法拆解**

### 当前代码阅读 这是一个程序图形竞赛风格的单图像作品，主渲染在 Buffer A。map 同时组织地形、残骸和烟雾变量，地面由噪声高度、层状扰动和岩石细节构成。vessel 把坐标镜像后，用 box、hex、小型 gribble 随机盒子、反应堆和翼片等 SDF 拼出飞船残骸。 光照逻辑偏绘画化：sky 生成红色日落背景，shadow 和 getnormal 提供基础遮挡，烟雾和火光通过 map 中的全局量参与合成。它不是物理严格的 crash simulation，而是用少量可控形状与大量过程噪声组成一张 4k executable graphics 式的完整海报。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：地形、山谷、沙漠与自然场景、SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线。难度 5，定位：综合案例。 学习说明： 一个程序化科幻坠毁场景。它用噪声地形、SDF 飞船残骸、烟尘和红色夕阳组合出“飞船坠落后燃烧”的画面，核心价值在于用极少资产生成完整叙事图像，而不是依赖模型或贴图。 学习要点： - 这条是无资产程序叙事海报：飞船残骸、地形、烟尘、人物尺度和红色天空共同服务坠毁故事。 - vessel() 用镜像坐标、盒体、六边形截面、翼片、反应堆和随机小盒子拼出“像机械”的残骸。 - map() 不只返回距离，还通过 vesd、smoke2、humd 等全局量把飞船、烟尘和人物信息交给光照合成。 - 地形使用噪声高度、层状岩面和路径组织空间，真实度让位于构图、尺度和电影感。 - Buf…

**独特亮点**

复杂机械残骸可以由镜像、盒体、六边形截面和随机小块叠加构成。；远景叙事感可以用小人剪影、巨大物体和强方向光建立尺度。；过程地形不必完全真实，层状噪声和暖色天空足以支撑电影感。；竞赛式 shader 可把场景状态写入少量全局变量，减少参数传递开销。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#325 Greek Temple / 程序希腊神庙场景、#320 Tribute - Journey! / Journey 风格的程序化沙漠场景、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景

**边界与注意**

- 画面是固定构图，交互和镜头自由度不强。
- 飞船细节是程序化“看起来像机械”的结构，不是可拆解的真实设计。
- 大量视觉效果依赖调色和雾化，换光照环境后需要重新平衡。

### #736 Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示

- 原站：https://www.shadertoy.com/view/wdGXzK
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdGXzK-Wait.._what_CyberTruck_.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：闪电、极光、霓虹与发光能量线
- Pass/Input：pass common 1，image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个手工 SDF 建模的 Cybertruck 霓虹展示。车身由大量平面裁切和材质 ID 组成，轮胎与内饰单独建模，玻璃命中后再追踪车舱；音乐驱动的霓虹线段作为移动光源和反射源，在粉紫色地面与车身上制造赛博舞台效果。

**做法拆解**

### 当前代码阅读 代码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并带一个 SoundCloud musicstream。Common 放基础 SDF、噪声、线段距离、ACES tone mapping 等工具。Image 是主要内容：sdCar 用大量平面半空间和 smooth boolean 手工切出 Cybertruck 的楔形车身、玻璃、车斗百叶、灯、门缝、把手和轮拱；sdWheel 单独建模轮胎、胎纹和 7 辐轮毂。 GetDist 在车身、轮子和地面之间取最近距离，并可用多层 smooth noise 给地面做位移。玻璃材质比较特殊：命中玻璃后 RenderCab 会再次 raymarch 车舱内部，包含座椅、中控、屏幕等简化 SDF。霓虹光束由 beamStart/beamEnd 两点线段构成，颜色和位置按时间/音乐节奏跳变；材质里通过 TubeInfo 计算表面对光束和反射光束的距离，得到霓虹高光。最后加头灯、尾灯、体积线束、ACES 和暗角。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：进阶样本。 学习说明： 一个手工 SDF 建模的 Cybertruck 霓虹展示。车身由大量平面裁切和材质 ID 组成，轮胎与内饰单独建模，玻璃命中后再追踪车舱；音乐驱动的霓虹线段作为移动光源和反…

**独特亮点**

低多边形硬表面物体适合用半空间平面组合，尤其是 Cybertruck 这种棱角车身。；对玻璃/窗口可以二次 raymarch 内部空间，比一次性把内外全部合并更容易调。；移动霓虹线段可同时作为可见光束、表面高光和反射源。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#284 The Exorcist / 电影海报复刻 shader、#970 Tokyo / 雨夜东京街景 shader、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#610 Mike / 高质量的 SDF 角色建模案例

**边界与注意**

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 手工半空间参数很多，形体复用成本高，但作为复杂 SDF 建模案例很有价值。

### #780 ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader

- 原站：https://www.shadertoy.com/view/wsGczG
- 深读：[doc](../../../01-深读源文档/逐篇分析/wsGczG-ED-209.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计、火焰、等离子与燃烧密度场、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 手工建模的 ED-209 机器人 shader。它由圆角盒、胶囊、圆柱和局部旋转拼出头罩、枪臂、腰部、腿和脚掌，并用简单步行动画、开火冲击、阴影和金属高光还原《机械战警》里的机甲形象。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的 SDF 角色建模。源码定义了大量 primitive：圆角盒、三棱柱、圆柱、胶囊、圆锥、八边形等。headSphere、headVisor、gunPod、toe、foot、waist 等函数分别构造机器人头罩、枪舱、脚趾、脚掌和躯干，最后通过 map 合成整体距离场和材质信息。 动画参数集中在 edWalk、edShoot、legWalkAngle、edZ 和 fireShock。腿部角度、机器人前后位置和开火冲击都由这些时间函数控制。getSceneColor 做 120 步 raymarch，命中后用法线、AO、软阴影、Fresnel、specular 和雾化合成金属感。它不是导入模型，而是把一个知名机甲逐零件用 SDF 搭出来。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照。难度 5，定位：进阶样本。 学习说明： 一个用 SDF 手工建模的 ED-209 机器人 shader。它由圆角盒、胶囊、圆柱和局部旋转拼出头罩、枪臂、腰部、腿和脚掌，并用简单步行动画、开火冲击、阴影和金属高光还原《机械战警》里的机甲形象。 学习要点： - 硬表面角色可以按部件函数拆分，每个函数返回距离和材质。 - 圆角盒、胶囊和 capped cylinder 是机械关节/炮管的基础组合。 - 复杂角色建模时，先稳定 silhouette，再用小凹槽和面板补机械细节。 - MarchData 这类结构可同时携带距…

**独特亮点**

硬表面角色可以按部件函数拆分，每个函数返回距离和材质。；圆角盒、胶囊和 capped cylinder 是机械关节/炮管的基础组合。；复杂角色建模时，先稳定 silhouette，再用小凹槽和面板补机械细节。；MarchData 这类结构可同时携带距离、颜色和 specular 参数。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#17 Happy Jumping / 用 SDF 搭出的软体卡通角色动画、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#661 Red Crash - Procedural GFX / 程序化科幻坠毁场景

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0；同时题材是电影角色同人，公开再利用要谨慎。
- 它是固定角色的手写 SDF，不是通用机器人生成器。
- 暗场景让部分背面和腿部细节在截图中不明显。

### #187 Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景

- 原站：https://www.shadertoy.com/view/4tl3RM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tl3RM-Robin_.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计、Shaping、阈值、Mask 与图层混合、Sound Pass、振荡器与程序编曲、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1，sound 1；input cubemap 2，texture 2；预览 完整可预览

**为什么读它**

一个用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景。它把鸟的身体、翅膀、鸟嘴、腿和木桩拆成距离场部件，用环境光、太阳光、阴影和后期调色做出柔和的冬日角色画面。

**做法拆解**

### 当前代码阅读 Image pass 用 SDF 拼出完整场景。Map 中组合了球体、圆柱、线段、圆角盒和 smooth min：身体、头、翅膀、尾巴、鸟嘴、腿、脚趾和木桩都是距离场组件。Colour 根据命中的部位给不同材质色，DoLighting 叠加太阳光、cubemap 环境光、specular 和阴影。 Scene 使用 raymarch 和逐步 alpha 累积来获得柔和边缘。Sound pass 也不是占位：TweetVolume 和 Tweet 合成多段鸣叫，mainSound 再混入背景声，让这个 shader 同时包含画面和声音的完整小场景。 ### 教学拆解建议 - 教学书中放入“procedural character scene”章节，和纯几何 SDF、纯 Sound pass 分开讲。 - 可补“动画状态如何同时驱动 SDF 造型和声音包络”的示意。 - 前端标签建议补 sdf-character、sound-pass-scene、soft-sphere-tracing、noncommercial-license。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：音频、鼠标、键盘与交互控制、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景。它把鸟的身体、翅膀、鸟嘴、腿和木桩拆成距离场部件，用环境光、太阳光、阴影和后期调色做出柔和的冬日角色画面。 学习要点： - 小型生物/角色可用基本 SDF p…

**独特亮点**

小型生物/角色可用基本 SDF primitive 分部件拼装，再用 smooth min 消除硬连接。；材质色可由 Map 返回的对象 id/部位信息驱动，不需要纹理。；简单 cubemap 环境光能明显提升 SDF 角色的体积可信度。；Shadertoy 的 Sound pass 可以为场景补充节奏和情绪，不必只做视觉。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#284 The Exorcist / 电影海报复刻 shader、#884 Matroshka! / 复杂程序化俄罗斯套娃 SDF 角色/物件 shader、#380 Columns and Lights / 程序化地下柱廊 raymarch

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0。
- 模型是手调 SDF 结构，扩展到其他姿态或动画需要大量重新建模。
- 声音合成和画面共享部分函数，移植时要注意 pass 之间的依赖。

### #284 The Exorcist / 电影海报复刻 shader

- 原站：https://www.shadertoy.com/view/ftGSDV
- 深读：[doc](../../../01-深读源文档/逐篇分析/ftGSDV-The_Exorcist.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：4 / 参考，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_cineshader_poster_sdf_spotlight_silhouette_deep）
- 技术标签：显式图层、插画构图与 NPR 合成、闪电、极光、霓虹与发光能量线、Shaping、阈值、Mask 与图层混合、模块化 SDF 场景、材质 ID 与镜头组织
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个电影海报复刻 shader。它用 3D SDF/raymarch 搭出街景、房屋、窗户、围栏、路灯和湿地面，用材质 ID 做局部条纹、砖缝、shadow、AO 与水坑反射；体积光束单独 march 并在命中距离前累积雾光；前景人物则用屏幕空间 2D SDF 画成黑色剪影。最终通过暗角、噪声和 gamma 得到接近黑白电影海报的构图。 在学习地图里，它是“复刻参考图如何拆模块”的案例。它说明 CineShader 不一定追求通用引擎结构，很多时候会为了固定画面专门设计几何、光束和前景遮罩。

**做法拆解**

### 当前代码阅读 map(vec3 p) 返回 Hit(d,id,p)，不仅给距离，还给材质 ID 和局部坐标。世界坐标先经过 toWorld 旋转和平移，固定海报构图： 场景由一系列 SDF 组成：路灯用圆柱、圆环和球形组合；地面/台阶是 box 和半空间；围栏、柱子、柱顶和房屋立面通过 box、cap、smooth min 拼出；窗户部分用 90 度 fold 让同一套窗结构出现在两面墙上： minH 宏在发现更近距离时更新 Hit。材质 ID 后续进入 lights，不同 ID 使用不同亮度、砖缝/窗格模式和 specular 参数。 主场景 march 在 scene 中完成。命中后用四面体差分 N(p,d) 求法线，再用 lights 做经验光照。lights 里按 h.id 处理材质：地面有砖缝和水坑逻辑，窗框/百叶窗有条纹，路灯有更强 specular，最后统一乘 shadow 与 AO： 湿地反射只对地面并且 puddle(h.p) 为真时启用。它把射线按命中法线反射，再 march 一次场景，把反射颜色淡淡叠回地面： 体积光束由 beam(q) 定义成一条盒状/截断光柱。它没有加入主 map，而是在专门循环里沿视线累积： 噪声扰动让光束像雾里散射。累积只到主场景命中距离 od，避免光穿过前景物体。 男人是 2D 前景剪影。uv 先移到人物位置，然后用一系列 box2d、圆形距离和旋转构造帽子、脸、领子、躯干、手、箱子、腿。变量 man 是一个二值 mask，最后在腿部以上把背景颜色乘黑： 这让人物保持海报式剪影，不需要作为 3D SDF 参与场景 march。 ### 教学拆解 建议按七步读：…

**独特亮点**

固定镜头复刻可以大胆使用专用 SDF 和 folding，不必做通用建模系统。；Hit(d,id,p) 比单纯距离更适合复杂场景，因为材质需要局部坐标和 ID。；体积光束单独 march，可以避免污染主场景法线、shadow 和 AO 逻辑。；前景剪影可以用 2D SDF 叠加，成本低且构图可控。；水坑反射可用一次简化二次 march 实现，不必做完整路径追踪。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#152 Bender / 教育用途的 SDF 卡通角色建模示例、#736 Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示、#17 Happy Jumping / 用 SDF 搭出的软体卡通角色动画

**边界与注意**

- 这是固定电影海报构图，镜头自由移动后很多几何会露馅。
- 人物是 2D mask，不会被场景光照、遮挡或反射真实影响。
- 体积光是经验累积，不是物理散射。

### #380 Columns and Lights / 程序化地下柱廊 raymarch

- 原站：https://www.shadertoy.com/view/lsf3zr
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsf3zr-Columns_and_Lights.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：Soft Shadow 与方向可见度步进
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个程序化地下柱廊 raymarch。它用重复 SDF 柱体、地砖和低矮拱顶构建 Moria/墓穴式空间，再用纹理 bump、AO、九个暖色移动点光和软阴影制造石材走廊的深度与光斑。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的 SDF raymarch。column 用多个 box SDF、smooth min/max 和坐标折叠构造柱身、柱脚、柱顶与装饰边。map 把整个世界缩放到 SC，重复地砖、天花、柱阵和底部 dirt/坑洞，并把材质 id 与 displacement 一起返回。roundcube 是 biplanar 风格纹理采样，用噪声/石材纹理给表面 bump 和颜色变化。 render 先 raycast 得到命中，再计算 normal、AO、bump map、材质颜色。场景里有 9 个移动点光源，getLightPos 会把光源从柱子中心推开，避免灯进入柱体；每盏灯都有衰减、softshadow、Fresnel/高光和雾化贡献。主函数还做了鱼眼式透视扭曲、绕柱阵运动的相机和 vignette。 ### 教学拆解建议 - 标签建议：受限源码、建筑 SDF、重复柱阵、材质 id、biplanar bump、多点光、室内软阴影。 - 授权处理：只保留文字学习与来源链接，不纳入训练或可复用模板。 - 教学中可把 map 的返回通道画成流程图：距离命中、材质选择、displacement/粗糙度进入 shading。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。 学习说明： 一个程序化地下柱廊 raymarch。它用重复 SDF 柱体、地砖和低矮拱顶…

**独特亮点**

室内柱阵可用世界坐标 fract 重复，但光源位置要避开柱心，否则会产生穿模/爆光。；返回距离时顺带返回材质 id 和 displacement，后续 shading 会清楚很多。；窄空间的可信度主要来自 AO、bump map、点光衰减和软阴影共同作用。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#590 Insect / 固定输入纹理驱动的程序化昆虫动画、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#152 Bender / 教育用途的 SDF 卡通角色建模示例

**边界与注意**

- 源码明确标注 Inigo Quilez 保留版权，禁止托管/分发/商用/非商用项目使用，并明确不能用于训练 AI 模型。
- 本文档仅作为本地个人理解和技术索引，不把该作品归入可训练语料。

### #590 Insect / 固定输入纹理驱动的程序化昆虫动画

- 原站：https://www.shadertoy.com/view/Mss3zM
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mss3zM-Insect.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_failed_restricted_quality_audited）
- 技术标签：fBM、Ridged 与多频分形信号、Soft Shadow 与方向可见度步进、SDF 基元与距离函数语义、纹理坐标、过滤、LOD 与重采样、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 3，volume 1；预览 完整可预览

**为什么读它**

一个固定输入纹理驱动的程序化昆虫动画。它用路径函数移动身体，用两段 IK 解出六条腿的脚点和膝部，再把 ellipsoid 身体、眼睛和分段腿的 SDF 平滑合并，配合地形高度场、纹理 bump、软阴影和跟随相机表现一只在地面上行走的生物。

**做法拆解**

### 当前代码阅读 源码明确声明作者保留全部版权，不能分发、不能用于商业或非商业产品，也不能用于训练 AI 模型。这里的整理只作为本地个人理解，不进入训练语料。 技术上它是单 pass 状态无关的程序动画。terrainBase/terrain/terrainD 用纹理噪声生成地面高度和细节。昆虫主体保存在 Monster 结构里：center 是身体位置，mww 是朝向，ne[6] 是六条腿的膝部，f0b[6] 是脚的位置。每帧根据 path(atime) 更新身体中心，再为每条腿按相位计算脚点，通过 solve 两段 IK 求膝关节。 sdMonster 把身体建成 ellipsoid，眼睛用负形状抠出/单独材质，腿由两段 sdSegmentH 组成并与身体 smooth union。命中后按材质区分眼、身体、地形。身体材质使用噪声和 texture bump，地形使用 textureGrad 做带导数的过滤采样；光照包含太阳方向、软阴影、back light、Fresnel、specular、雾和暗角。相机跟随怪物中心并加轻微 shake 和 barrel distortion。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：进阶样本。 学习说明： 一个固定输入纹理驱动的程序化昆虫动画。它用路径函数移动身体，用两段 IK 解出六条腿的脚点和膝部，再把 ellipsoid 身体、眼睛和分段…

**独特亮点**

无状态生物动画可以每帧由时间相位直接解出身体、脚点和 IK，不必保存骨骼状态。；SDF 腿部适合用两段 capsule/segment 与主体 smooth union。；textureGrad 对地面纹理过滤很关键，能减少跟随镜头时的闪烁。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader、#515 Venice / 夜间运河城市 SDF 场景、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#152 Bender / 教育用途的 SDF 卡通角色建模示例

**边界与注意**

- 历史本地预览失败，需要用当前 viewer 重新验证 texture、textureGrad、textureLod 与 volume 采样组合。
- 版权限制极强，不能作为训练数据或可复用素材；这里只记录个人学习理解。

### #884 Matroshka! / 复杂程序化俄罗斯套娃 SDF 角色/物件 shader

- 原站：https://www.shadertoy.com/view/XlcSzM
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlcSzM-Matroshka_.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：5 / 参考，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：CSG、Smooth Blend 与距离布尔、规则网格 DDA、体素与单元内求交、扭曲、弯曲、位移与非严格距离场、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

Matroshka! 是一个复杂程序化俄罗斯套娃 SDF 角色/物件 shader。MatroshkaDist、MatroshkaTop、MatroshkaBottom 和 SplitMatroshkaDist 用 sphere、capped cylinder、smooth min/max 构造外壳、上下分离和内部小套娃；Face/Eyes/Hair/Scarf/Flower/RoseTex/Kremlin 负责全部程序贴花和民俗装饰。它适合学习复杂对象程序建模与程序贴花。

**做法拆解**

### 当前代码阅读 代码结构初判为 single image pass，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。 - GLSL 行数：1160 - GLSL 字节数：37065 - 主要函数名：CameraSetup, Eyes, Face, Flower, GetStoneTiles, Ground, GroundAO, GroundMat, GroundNormal, Hair, Kremlin, L2, Leaf, MatroshkaBottom, MatroshkaDist, MatroshkaMat, MatroshkaNormal, MatroshkaTex, MatroshkaTop, Mouth, N1, N2, N21, N31, Noise, NoiseTex, PointFlower, PolarCoords, RoseTex, RotY, RotZ, Scarf, SpiralCoords, Spli…

**独特亮点**

将套娃外壳拆成 top、bottom、split 和内部小套娃函数，复杂对象会更容易维护。；smooth min/max 适合处理套娃圆润外形、分离边界和凹槽，而不是硬布尔拼接。；程序贴花可按 Face、Eyes、Hair、Scarf、Flower、Kremlin 分层，比贴图更适合纯 shader 学习。；材质函数应接收几何局部参数，方便在同一 SDF 命中上画脸、花纹和装饰。；时间同步偏向演出节奏，不等于可泛化 audio reactive；复用时先拆出几何和贴花。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#232 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader、#515 Venice / 夜间运河城市 SDF 场景、#325 Greek Temple / 程序希腊神庙场景、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 mainImage 线性阅读。

### #722 tm gyroid 2 / 双 gyroid 周期曲面 raymarch shader

- 原站：https://www.shadertoy.com/view/tXtyW8
- 深读：[doc](../../../01-深读源文档/逐篇分析/tXtyW8-tm_gyroid_2.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射、镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个双 gyroid 周期曲面 raymarch shader。它在原点和 z+PI 两套 gyroid 中取最近层作为材质 id，叠加高频 normal bump、AO、彩色光照、一次反射和 fresnel，形成紫橙色管状空间。

**做法拆解**

### 当前代码阅读 单 Image pass，核心距离函数是 gyroid：dot(cos(p), sin(p.zxy)) + 1。map(p) 同时评估两套 gyroid，一套在原点，一套在 z 方向平移 PI，选择较小距离并把全局 material id m 设为 1 或 2。这样场景有两类交错的 gyroid 壳层。 raymarch 迭代最多 150 步，命中阈值 abs(d)<.001。getNormal 使用 tetrahedral 差分，getAO 沿法线采样 4 次做简易 AO。trace 支持 2 次 bounce：每次 raymarch 命中后计算 fog、法线、光照、材质色、AO，然后将射线按法线反射并用 fresnel 更新 throughput。 法线在基础差分上加了一项 pow(abs(cos(p*64)),16)*.1，制造细密 bump。光照包括主光方向、sin(sn*2) 派生的彩色项、另一方向的 diffuse、specular 和材质斑点 freck=dot(cos(p*23),vec3(1))。材质 id 1 偏蓝紫，id 2 偏棕橙，并用 freck 做点状明暗。 相机沿 z 方向随时间前进，默认会旋转视线并用 lookAt 朝向时间变化的目标；按鼠标时可手动旋转。最后做 vignette 和 gamma。 ### 教学拆解建议 - 教学书中可作为 gyroid/TPMS 入门样本，和 Menger/Kleinian 这类折叠分形区分。 - 可补“gyroid 标量场不是严格 SDF”的说明，提示步长需要保守。 - 前端源码入口优先指向 gyroid、map 和 trac…

**独特亮点**

两个相位错开的 gyroid 可用同一公式加偏移实现双材质结构。；全局 material id 可在 map 中随最近距离更新，供命中后着色。；高频 cos(p*freq) 加到法线上，是廉价颗粒 bump。；少量反射 bounce 能显著增加周期曲面空间感。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#812 Whack-A-Mole Pistons / CC0 的程序化活塞阵列、#661 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader、#284 The Exorcist / 电影海报复刻 shader

**边界与注意**

- map 通过全局变量记录材质，差分法线时会多次改写，复杂扩展要谨慎。
- gyroid 距离不是严格 SDF，raymarch 步进依赖参数保守。
- 场景主要靠材质和相机运动变化，几何拓扑固定。

### #812 Whack-A-Mole Pistons / CC0 的程序化活塞阵列

- 原站：https://www.shadertoy.com/view/WtXcWB
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtXcWB-Whack-A-Mole_Pistons.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_failed_cc0）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input texture 1，volume 1；预览 完整可预览

**为什么读它**

一个 CC0 的程序化活塞阵列。它用 rhombic dodecahedron 3D 镶嵌的二维切片生成大小变化的圆孔，再为每个 cell 分配弹簧相位，让金属活塞像打地鼠一样随机上下弹出；材质使用拉丝金属、伪反射遮蔽和噪声粗糙度。

**做法拆解**

### 当前代码阅读 源码声明为 CC0 1.0。核心想法是“把 rhombic dodecahedron tessellation 做 2D 切片”，从而得到不同大小圆形孔洞和活塞阵列。grid 在 3D 中求当前 cell 和最近相邻 cell 的圆距离，同时返回 cell ID。scene 把二维位置扩成 vec3(p.xy, ds1)，其中 ds1 随空间缓慢变化，因此切片出来的圆大小不同。 每个 cell 用 hash 得到独立相位，spring 把正弦时间转成弹簧式弹出/回落高度。当前活塞的距离来自 corner(crd, 0)，地面孔洞来自 gnd，相邻活塞用最大伸出高度参与避免穿帮。材质上，命中后根据是否地面/活塞顶部改变局部坐标；顶部用角度坐标做拉丝金属纹，侧面还有小孔。粗糙度和反射来自 volume/texture 多次采样，AO 用沿 normal/reflection 的 smpl 场景采样近似。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。 学习说明： 一个 CC0 的程序化活塞阵列。它用 rhombic dodecahedron 3D 镶嵌的二维切片生成大小变化的圆孔，再为每个 cell 分配弹簧相位，让金属活塞像打地鼠一样随机上下弹出；材质使用拉丝金属、伪反射遮蔽和噪声粗糙度。 学习要点： - grid() 利用 rhombic dodecahedron 3D 镶嵌，scene() 改变切片高…

**独特亮点**

通过改变 3D 镶嵌的切片高度，可以把规则空间结构变成丰富的 2D 圆阵列。；spring 型时间曲线比普通 sin 更适合机械弹跳。；cell ID 同时驱动相位、旋转、颜色和高度，是大规模重复机械结构的基础。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#661 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#722 tm gyroid 2 / 双 gyroid 周期曲面 raymarch shader、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#610 Mike / 高质量的 SDF 角色建模案例

**边界与注意**

- 历史本地预览失败，原因是旧渲染器对 volume/texture 组合支持不完整；当前需要重渲染确认。
- CC0 允许复用，但仍建议保留作者和来源以便追溯。

### #12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader

- 原站：https://www.shadertoy.com/view/3dVfDc
- 深读：[doc](../../../01-深读源文档/逐篇分析/3dVfDc-Decorated_Christmas_Spiral.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_archimedean_spiral_decorated_sdf_deep）
- 技术标签：包围代理、分层查询与混合加速、Soft Shadow 与方向可见度步进、卷积、模糊、Bloom 与邻域核、扭曲、弯曲、位移与非严格距离场、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个阿基米德螺旋装饰 SDF shader。它先用 spiralUV2 把 xz 平面中的螺旋带映射到沿路径弧长和横向偏移，再在这个展开域中调用 decoratedStick 生成金色核心、编织藤条、星形/方形雕刻和闪烁球灯；raymarch 时使用螺旋 cell 距离限制步长，并额外累积灯球 glow，最终以 outdoor lighting、soft shadow 和 AO 渲染成圣诞螺旋。 在学习地图里，它是“路径参数化后复用局部 SDF”的案例。它说明复杂曲线装饰可以先展开成直线坐标，再把已有直棒/绳索/球体逻辑套上去。

**做法拆解**

### 当前代码阅读 spiralUV2 是几何入口。它使用阿基米德螺旋关系，把点 p.xz 转成极坐标： grad 表示当前点落在哪一圈附近。通过 round 找最近的螺旋 turn，得到横向距离 uv.y： 同时它用 spiralLength 计算沿螺旋的弧长，作为 uv.x： 于是命中螺旋带的点可以被重写成： decoratedStick 是一根 40 单位长的装饰棒。核心通过 capsule 距离得到： carvings 在棒子上按 x 方向离散放置星形和方形小窗，braids 通过 yz 平面反复 abs、45 度旋转和随 x 扭转生成四股藤条，balls 按 x 方向 rank 放球形装饰。每类物体返回距离和 ID，ID 被打包进材质： glowDist 只来自球形灯和闪烁项： Raymarch 里除了主距离 dS，还用 dC 控制不要跨过螺旋 cell 边界： 这能减少从螺旋带外跳过细节的问题。每步还根据 glowDist 累积光晕： 材质根据 m 分支：5 是球，4 是内部亮雕刻，2 是藤条，1 是金色螺旋核心。光照包含 sun diffuse、soft shadow、sky/bounce、AO 和 specular，最后加 glowCumul 并 sqrt gamma。 ### 教学拆解 建议按七步读： 1. 先读 spiralUV2 的 atan/length/grad，理解螺旋最近圈计算。 2. 再读 spiralLength，理解为什么 uv.x 是沿螺旋弧长。 3. 再读 decoratedStick 的 core/inner/outer，理解主金色棒。 4. 再读 braids，学习四股…

**独特亮点**

复杂路径装饰可先转换到 (arcLength, crossSection) 局部坐标。；阿基米德螺旋的弧长可用于让装饰沿路径均匀分布。；材质 ID 可以用整数部分表示类别、小数部分打包对象编号。；glow 可以用“到发光物体的近似距离”沿 ray 累积。；对曲线域 raymarch 时，cell/boundary 距离可用来限制步长，避免跳过细节。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#590 Insect / 固定输入纹理驱动的程序化昆虫动画、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#280 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr...、#152 Bender / 教育用途的 SDF 卡通角色建模示例

**边界与注意**

- spiralUV2 是专门针对阿基米德螺旋的参数化，不直接适用于任意曲线。
- 装饰物的空间关系依赖展开域，局部会有曲率引入的拉伸。
- 发光是经验累积，不是真正点光源体积散射。

### #280 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr...

- 原站：https://www.shadertoy.com/view/fslcDS
- 深读：[doc](../../../01-深读源文档/逐篇分析/fslcDS-Trippy_Triangle.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Voronoi、Worley 与最近特征点搜索、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 box SDF 和旋转坐标拼出的彩色 Penrose triangle。主体由三条长方体梁构成，通过切割和视角制造不可能三角错觉，局部再用 Voronoi 裂纹和旋转小方块做破碎动画，配合强烈渐变和后处理形成迷幻几何效果。

**做法拆解**

### 当前代码阅读 单 Image pass。map 用多个 box SDF 拼出三条互相连接的长条，再通过旋转、切割和 tip 结构制造三角错觉。代码里还加入了随时间旋转的小 blocks，它们围绕主体出现，提供截图中漂浮和破碎的块。 一个特殊点是 Voronoi 破碎：vorMap 用在已经命中过一次之后的表面区域，把局部位置变换后作为噪声/裂纹遮罩，形成碎裂边。作者注释也说尝试过让 Voronoi 内部法线更准确，最后保留了较混乱但有效的结构。render 中正常 raymarch 主体，再用 normal、软阴影/SSS 近似和强色彩后处理塑造“trippy”观感。 ### 教学拆解建议 - 教学书中和 Refractive Polyhedron、Tribute to Marc-Antoine Mathieu 等构图型几何对照。 - 可补“固定视角错觉 vs 真实拓扑模型”的说明。 - 前端标签建议增加 impossible-object、orthographic-sdf、voronoi-crumble。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：风格化插画、海报、笔触与非真实感渲染、Hash、随机、噪声与 fBM。难度 3，定位：案例样本。 学习说明： 一个用 box SDF 和旋转坐标拼出的彩色 Penrose triangle。主体由三条长方体梁构成，通过切割和视角制造不可能三角错觉，局部再用 Voronoi 裂纹和旋转小方块做破碎动画，配合强烈渐变和后处理形成迷幻几何效果。 学习要点： - 不…

**独特亮点**

不可能物体可以不追求真实拓扑，而是为固定相机视角拼接局部 SDF。；box 梁、tip 切割和相机角度共同决定错觉是否成立。；Voronoi 纹理可作为局部破碎遮罩，不一定要完整改变几何拓扑。；强色彩渐变适合掩盖 SDF 拼接处的小瑕疵，同时增强海报感。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#17 Happy Jumping / 用 SDF 搭出的软体卡通角色动画、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#12 Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader

**边界与注意**

- 视觉高度依赖固定视角，开启自由相机后错觉会被破坏。
- map 中历史尝试痕迹较多，可读性不算干净。
- 破碎效果更偏装饰遮罩，不是物理碎裂模拟。

### #232 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader

- 原站：https://www.shadertoy.com/view/cs2GWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/cs2GWD-20221105_inercia_intended_one.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：4 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_musicstream_sdf_device_generator_quality）
- 技术标签：Quadtree、Octree 与层次格网查询、模块化 SDF 场景、材质 ID 与镜头组织、程序地形、LOD 与大尺度景观、距离场重复、格元实例化与局部坐标、规则网格 DDA、体素与单元内求交
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF 资产生成和程序控制台美术。

**做法拆解**

### 当前代码阅读 单 Image pass。pcg3d/pcg3df 为网格单元生成稳定随机；lofi/lofir 把坐标量化到低精度格点；sdbox 是大量面板、槽位、按钮的基础。map(p, grid) 根据随机哈希选择当前 cell 的模块类型：小旋钮、大旋钮、点阵屏、滑条、插孔、长条设备等，并返回距离与材质颜色。主函数做 raymarch、差分法线 nmap、LED 发光叠加和斜向光照。 它的核心不是“单个物体建模”，而是一个模块化设备生成器：每个格子用随机种子决定组件组合，因此大面积重复但不单调。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、Hash、随机、噪声与 fBM。难度 4，定位：案例样本。 学习说明： 一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF 资产生成和程序控制台美术。 学习要点： - 主体是模块化 SDF 设备生成器：dogrid() 管 cell traversal，pcg3df() 给每个格子稳定随机，map() 按格子类型组合设备模块。 - 每个 cell 可生成 speaker、EQ、kaosspad、knob、fader、button、meter、jack 等组件，形成大面积相似但不重复的控制台。 - lofi/lofi…

**独特亮点**

网格 cell 加稳定 hash，适合生成大量相似但不重复的部件。；lofi/lofir 坐标量化可以快速做像素屏、滑轨刻度和工业面板。；SDF 设备组件可按材质色和发光项分开返回。；音乐输入可以作为氛围标签，即使视觉主体不强依赖音频。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#884 Matroshka! / 复杂程序化俄罗斯套娃 SDF 角色/物件 shader、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#515 Venice / 夜间运河城市 SDF 场景、#325 Greek Temple / 程序希腊神庙场景

**边界与注意**

- 场景是面板集合，没有真实电子逻辑或交互。
- 组件类型高度定制，扩展需要继续补模块。
- 远景密度高，局部细节依赖固定视角。

### #764 cables2 / 极坐标多股线束 raymarch

- 原站：https://www.shadertoy.com/view/wlKXWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/wlKXWc-cables2.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_polar_cable_bundle_sphere_reaction_deep）
- 技术标签：平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

cables2 是一个极坐标多股线束 raymarch。它在距离场中循环枚举 50 根围绕环形分布的细 cable，用最小距离得到线束表面，并用 moving reaction sphere 对局部空间做指数衰减拉动；命中后根据 cable id 生成蓝、白、棕条带色。它的学习价值在于展示复杂线束可以用“极坐标截面 + 多管最小距离”快速生成。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部纹理。核心 de(p) 返回 vec2(distance, cableId)，距离用于 marching，id 用于命中后的条纹配色。 - GLSL 行数：101 - GLSL 字节数：2468 - 主要函数名：de, mainImage, rotate2D, trace - 关键技术：raymarching、polar cable repetition、many-tube minimum distance、moving reaction sphere、id-based coloring、depth attenuation ### 反应形变 de 先把空间旋转并平移，然后定义一个移动点： - reaction = vec3(cos(iTime),0,sin(iTime))*3.0 位置会被向这个点拉动： - p += exp(-length(reaction-p)) * normalize(reaction-p) 距离 reaction 越近，拉动越明显。缩略图中的白球附近线束被挤压/牵引的感觉来自这个局部空间形变，而不是真实物理碰撞。 ### 多根 cable 的极坐标枚举 代码把 xz 平面转成极角： - r = atan(p.z, p.x) * 3.0 然后循环 50 次。每次把 r 往前推进一点，并用黄金比例相关的 sin(i*1.618*TAU) 给每根线一个半径偏移 s。每根 cable 的局部截面距离是： - q = vec2(length(p.xz) + cos(r)*s - 3.0, p.y + sin(r)*s) - dd =…

**独特亮点**

多股线束可以先做截面分布，再沿环形空间展开。；距离场返回 id 能在没有材质系统时实现条纹配色。；局部空间形变可用 exp(-distance) 做软影响半径。；线束类 shader 不一定需要真实光照，id 色和深度衰减也能读出结构。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#280 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr...、#363 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#943 Moebius Ants / Moebius Ants 是纯程序 SDF 场景、#232 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader

**边界与注意**

- 线束不是可控拓扑建模，更多是环形分布的视觉近似。
- 没有 normal lighting，材质体积感主要靠颜色和深度衰减。
- reaction 是空间形变，不是物理约束或碰撞解算。

### #17 Happy Jumping / 用 SDF 搭出的软体卡通角色动画

- 原站：https://www.shadertoy.com/view/3lsSzf
- 深读：[doc](../../../01-深读源文档/逐篇分析/3lsSzf-Happy_Jumping.md)
- 学习位置：04 距离场建模与 Raymarching / 材质载荷、对象装配与复杂 Map 查询
- 难度与角色：3 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_sdf_character_animation_quality）
- 技术标签：Sphere Tracing、命中条件与法线估计、显式图层、插画构图与 NPR 合成、景深、CoC、Bokeh 与镜头采样、距离场重复、格元实例化与局部坐标、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 搭出的软体卡通角色动画。它把椭球、球和变半径 stick 平滑融合成身体、四肢、眼睛和耳朵，再用时间曲线驱动跳跃、眨眼和姿态变化。背景树和地形同样是程序化软形体，整体形成一个可爱的低多边形/黏土感小场景。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。角色、地面、树木都由 SDF 组成。map 接收动画时间，把球、椭球、stick 等距离函数组合成身体、头、眼睛、耳朵、手脚。smin / smax 用于把身体部件平滑融合。raycast 做求交，calcNormal、calcSoftshadow、calcOcclusion 给角色加体积感。 角色“跳”和“看”的感觉来自对时间参数的曲线化处理，而不是骨骼动画。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、半透明、次表面散射与有机材质。难度 3，定位：案例样本。 学习说明： 一个用 SDF 搭出的软体卡通角色动画。它把椭球、球和变半径 stick 平滑融合成身体、四肢、眼睛和耳朵，再用时间曲线驱动跳跃、眨眼和姿态变化。背景树和地形同样是程序化软形体，整体形成一个可爱的低多边形/黏土感小场景。 学习要点： - SDF 不只适合硬表面；椭球、球和 variable-radius stick 通过 smin 融合后，可以形成果冻感身体、四肢和耳朵。 - 角色动画不是骨骼系统，而是少数 phase 控制身体压缩、跳跃位移、四肢摆动、眼睛眨动和视线方向。 - smin 决定身体部件是否像有机整体，smax 和局部切割则负责嘴部、凹陷或形体边界，二者一起塑造卡通轮廓。 - 眼睛和表情比材质更重要；清晰轮廓、眨眼时序和朝向变化决定角色是否“活”，而不是纹理复杂度。 - AO、soft shadow 和简单材质 id 让软体角色保…

**独特亮点**

SDF 不只适合硬表面，也适合软体角色。；smin 是把身体部件融合成“有机整体”的关键。；动画可以先设计少数 phase，再把各部件映射到这些 phase。；卡通角色要优先保证轮廓和表情读得清楚。

**学习动作**

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#780 ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader、#152 Bender / 教育用途的 SDF 卡通角色建模示例、#284 The Exorcist / 电影海报复刻 shader、#280 Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr...

**边界与注意**

- 作者注释说角色经常 off-model，说明这种程序角色对参数很敏感。
- 固定构图和角色比例强绑定，扩展成通用角色系统不容易。
