# 7.5 火焰、等离子与燃烧密度场

[返回教学手册目录](../说明.md)

所属阶段：07 体积场与自然现象

用密度、温度、黑体色和沿程累积组织火焰、爆炸、太阳表面与等离子体。

## 学习定位

### 要掌握的概念

- 火焰、等离子与燃烧密度场
- 用密度、温度、黑体色和沿程累积组织火焰、爆炸、太阳表面与等离子体。

### 练习目标

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先分清主体来自表面、噪声还是体积积分，再看光照、消光和步长如何形成自然现象；相机、曝光和调色通常也是算法的一部分。

### 火焰与能量分层读法

火焰、极光、雷电和爆炸都可以看成“场 + 累积 + 调色”的不同组合：

| 类型 | 代表案例 | 学习重点 |
|---|---|---|
| 2D 火焰 | #97 Fires | 噪声、y 方向衰减、颜色 ramp 和形状扰动的最小火焰模型。 |
| 体积火/太阳 | #176 Sun surface、#271 Flames | 体积 raymarch、密度扰动、发光累积和高动态范围压缩。 |
| 雷电/极光 | #538 LIGHTNING、#24 Auroras | 折线路径、噪声场、视线积分和大气色彩。 |
| 爆炸/重返大气 | #971 Anatomy of an explosion、#904 Re-entry | 球壳、冲击波、烟尘、温度色和速度感。 |
| 反馈火焰 | #420 Fire!Fire! | buffer 中保存热量/速度/残影，火焰从单帧函数变成状态系统。 |
| 完整能量场景 | #181 Campfire at night、#331 Lightsaber Duel | 能量体本身、环境照明、角色/道具和镜头叙事一起组织。 |

读能量类案例时要问：它是真的体积密度、屏幕空间 glow，还是距离场附近的亮度累积。三者视觉相似，但改法和成本完全不同。

### 40 个条目的人工子路线

本章按“屏幕中存的是什么、ray/feedback 如何使用它”分类，而不是按火、太阳、电、爆炸这些视觉名字分类：

| 子路线 | 先读 | 再读 | 代码判断标准 |
|---|---|---|---|
| 二维火舌与强度场 | #97 Fires、#14 Flame | #330 Ball Of Fire、#768 Flame in the wind、#384 301's Fire Shader - Remix 3、#69 Sparks drifting | 单 Image pass 或局部二维场；y 向衰减、噪声位移、mask/极坐标与颜色 ramp 直接决定火形，没有状态纹理或三维密度积分。 |
| 火星、爆点与 VFX 素材 | #437 Sparks from fire、#876 Bim Boom Bam | #503 Rainbow Laser Beam、#719 Electric Eel Universe | 主体是 2D cell、曲线、sprite/atlas 感的发光元素；学习可控发射、glow 核心/外晕与多尺度分层，而不是体积介质。 |
| 体积火焰、烟尘与爆炸 | #181 Campfire at night、#271 Flames | #46 Volumetric explosion、#57 Hell、#882 Promethean、#971 Anatomy of an explosion、#864 pyroclastic explosion、#904 Re-entry | 沿 view ray 对密度、透射率和发光累积；差异在 SDF 是否约束密度、是否有环境实体、爆炸是径向包围体还是尾迹。 |
| 太阳、等离子球与球内密度 | #176 Sun surface、#61 Main Sequence Star | #361 electron、#21 Plasma Globe、#136 Hot Shower | 画面围绕球/环/行星核组织；重点是极坐标、球壳/内部密度、黑体/能量色与音频或公式驱动，不等于普通火焰。 |
| 闪电、电弧与体积线 | #538 LIGHTNING、#632 Electro | #579 AI not included、#90 Demo - Volumetric Lines、#517 Plasma Waves | 主体是到曲线/capsule 的距离或屏幕曲线 mask；读 progress、端点、噪声扭曲、近核/远晕与事件时序，必要时再看体积云承接。 |
| 极光、flare 与远景光幕 | #24 Auroras、#450 Flaring |  | 极光是低 alpha 的长距离薄层累计，flare 是屏幕/径向信号；两者都可发光，却没有厚云的遮挡模型或火焰的局部包围体。 |
| SDF 能量道具与场景叙事 | #331 Lightsaber Duel、#299 Chain Spell | #601 Blue Red Shiny 2、#231 Alien Core、#394 Torus_Thingy_8 | SDF/Capsule/Torus 等几何先建立可命中形体，再在表面附近或 march 中加 emissive/glow；能量效果服务角色、道具或空间镜头。 |
| 公式密度、隧道与短式 glow | #288 3D Fire [340]、#798 Disco Sun Vortex | #433 Topologica | 主要是公式迭代、距离倒数或短循环累加；应拆开坐标变换、累积量和 tone map，不能把视觉强度误当成完整物理体积。 |
| 反馈火焰与可控场更新 | #420 Fire!Fire!、#266 Combustible Voronoi |  | Buffer 存 force、source、热度或演化场，下一帧再回采/平滑/衰减；先画 pass 图，再决定它是工程近似、反应式效果还是纯时间噪声。 |

边界判断：`Campfire at night` 是 SDF 场景与参与介质共 march，`Fire!Fire!` 是 force-field feedback，`LIGHTNING` 是事件型曲线 SDF 加雷云局部光，`Auroras` 是无状态的薄层远景光幕。四者都发光，但其数据、空间关系和可改写入口完全不同。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #793 Campfire at night / 高完成度的夜间篝火 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_campfire_taa_bloom） | 一个高完成度的夜间篝火 shader。它用 SDF 生成木柴、火坑石块和煤炭，用重复空间与噪声扰动塑造火焰体积，再在 raymarch 中同时积分实体表面和发光介质，配合 TAA、bloom 和区域光形成真实的夜间火光。 | [doc](../../../01-深读源文档/逐篇分析/Wtc3W2-Campfire_at_night.md) |
| #954 Fires / 二维程序火焰对照实验 | 已深读，已有二次复查记录（reviewed_visual_and_code_2d_fire_fbm_tutorial_quality） | 一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。 | [doc](../../../01-深读源文档/逐篇分析/XsXSWS-Fires.md) |
| #538 Turn n' Burn / 多 pass 飞行演示 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个多 pass 飞行演示 shader。数据 buffer 管理飞机、键盘和导弹状态，地形 buffer 渲染森林湖泊、云、烟迹和爆炸，飞机 buffer 用 SDF 构建高细节机体，最终由后期合成成带眩光和色散的黄昏低空飞行画面。 | [doc](../../../01-深读源文档/逐篇分析/MlscWX-Turn_n_Burn.md) |
| #57 Re-entry / 单 pass 的重返大气体积火球 | 已深读，已有二次复查记录（reviewed_visual_and_code_reentry_volume_cc_by_nc_sa） | 一个单 pass 的重返大气体积火球。它把可 raymarch 的燃烧核心、主尾焰体积、粒子体积和星空背景叠在同一条射线路径上，适合学习“几何命中距离如何限制体积合成”的写法。 | [doc](../../../01-深读源文档/逐篇分析/4dGyRh-Re-entry.md) |
| #652 Fire!Fire! / 三 buffer 假流体火焰 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_fake_fluid_fire_preview_issue） | 一个三 buffer 假流体火焰 shader。它不解 Navier-Stokes，而是用噪声、mask、邻域平均、回采样 advection 和力场旋转制造火焰运动；最终以 force magnitude 和 glow mask 生成火… | [doc](../../../01-深读源文档/逐篇分析/sdGBzt-Fire_Fire_.md) |
| #421 Type 2 Supernova / 单 pass 超新星残骸体积渲染 | 已深读，已有二次复查记录（reviewed_visual_and_code_type2_supernova_volumetric_remnant） | Type 2 Supernova 是一个单 pass 超新星残骸体积渲染。它用球形边界限制 raymarch 范围，在包围球内部用噪声、fBM 和 spiral noise 生成爆炸密度，再沿射线累积发光、吸收、尘埃边缘和 filmic … | [doc](../../../01-深读源文档/逐篇分析/lsyXDK-Type_2_Supernova.md) |
| #609 Flames / 空间反演和体积噪声结合的火焰 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted_source） | 一个空间反演和体积噪声结合的火焰 shader。它把采样空间反演、扭转并用多层上升噪声扰动，再通过固定步长体积积分累积暖白、橙色和暗紫的火焰云纹。 | [doc](../../../01-深读源文档/逐篇分析/MsXGRf-Flames.md) |
| #901 Sun surface / 太阳表面体积 raymarch shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个太阳表面体积 raymarch shader。它用噪声高度场和周期 torus 结构构造喷发起伏，再在射线接近表面时按密度累积颜色，最后用火焰/黑体色板把密度映射为高亮等离子体。 | [doc](../../../01-深读源文档/逐篇分析/XlSSzK-Sun_surface.md) |

### 横向比较顺序

- 密度场采样与体积积分：11 个。先读 #575 Ether / 极简体积距离场练习、#942 Anatomy of an explosion / 体积爆炸入门 shader、#585 electron / 球体内的电子云/等离子体体积效果，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- 发光场、黑体色与能量线：7 个。先读 #954 Fires / 二维程序火焰对照实验、#513 Flame / 简洁的距离场火焰 shader、#451 Plasma Waves / 纯 2D 的发光曲线壁纸 shader，比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。
- Hash、噪声与多频程序信号：4 个。先读 #74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#200 Flame in the wind / 低成本程序火焰 shader、#289 Bim Boom Bam / 程序爆炸 atlas generator，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 交互状态、GUI 与 Shader 应用：1 个。先读 #538 Turn n' Burn / 多 pass 飞行演示 shader，比较输入纹理语义、FFT/waveform 采样、交互状态保存，以及输入是改颜色、改几何还是改时间结构。
- 反馈纹理与状态生命周期：1 个。先读 #652 Fire!Fire! / 三 buffer 假流体火焰 shader，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #942 Anatomy of an explosion / 体积爆炸入门 shader | 已深读，建议二次审计（reviewed_visual_and_code_volume_explosion_bounding_sphere_deep） | 一个体积爆炸入门 shader。它先用包围球裁剪射线，只在爆炸体内部采样；密度函数由径向衰减加多层 3D 噪声组成，并在球边界羽化；颜色根据密度和半径在白热、橙红和灰烟之间变化；raymarch 使用噪声起点抖动、前向 alpha 合成，… | [doc](../../../01-深读源文档/逐篇分析/Xss3DS-Anatomy_of_an_explosion.md) |
| #289 Bim Boom Bam / 程序爆炸 atlas generator | 已深读，建议二次审计（reviewed_visual_and_code_explosion_atlas_gyroid_sprite_deep） | Bim Boom Bam 是一个程序爆炸 atlas generator。它把屏幕分成多个 cell，每个 cell 用 hash 得到独立时间偏移和随机种子；格子内部把 2D 坐标嵌入 3D gyroid fbm，按生命周期控制生长、燃… | [doc](../../../01-深读源文档/逐篇分析/lcKGRc-Bim_Boom_Bam.md) |

本章学习目标：用密度、温度、黑体色和沿程累积组织火焰、爆炸、太阳表面与等离子体。

## 本章技术分布

- Shader 数量：25
- 难度范围：2-5
- 角色结构：核心 13，案例 6，封顶 2，教程 2，进阶 2
- 预览能力：完整可预览 21，视觉可预览 4
- 整理质量：初次深读 25，二次复查 23，二次审计候选 25

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 扭曲、弯曲、位移与非严格距离场 | 4 |
| fBM、Ridged 与多频分形信号 | 4 |
| 曝光、Tone Mapping、Gamma 与调色 | 3 |
| 闪电、极光、霓虹与发光能量线 | 3 |
| 体积受光、阴影密度与发光载荷 | 3 |
| 星空、星云、行星与弯曲射线路径 | 3 |
| 距离倒数、Glow 与二维发光轮廓 | 2 |
| 云、烟、雾的多尺度密度场 | 2 |
| Domain Warp、湍流与嵌套噪声 | 2 |
| Hash、伪随机与采样序列 | 2 |
| 材质载荷、对象装配与复杂 Map 查询 | 1 |
| 反向平流、反馈拖尾与自平流场 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 密度场采样与体积积分（11）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 曝光、Tone Mapping、Gamma 与调色、星空、星云、行星与弯曲射线路径、体积受光、阴影密度与发光载荷。 本章目标仍然是：用密度、温度、黑体色和沿程累积组织火焰、爆炸、太阳表面与等离子体。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #575 Ether / 极简体积距离场练习 | 3 | 案例 | 非严格 SDF 也可以用于短步数体积视觉，只要把距离/密度解释为亮度。；用 map(p)；map(p + offset) 可以快速得到边缘高光。；极少循环配合高对比调色，适合实时… |
| #942 Anatomy of an explosion / 体积爆炸入门 shader | 3 | 核心 | 体积效果应先用包围体限制采样范围。；密度函数可以由“径向 ramp + fbm”构成。；体积边界要羽化，避免包围体轮廓露馅。；起点 dithering 能减少固定步长造成的层状条… |
| #585 electron / 球体内的电子云/等离子体体积效果 | 3 | 核心 | 简单球体体积可以先做解析球相交，只在球内采样，避免全屏无效 marching。；1/abs(noise) 类密度能快速生成电弧、等离子丝和高能粒子云。；用球心距离驱动颜色梯度，比… |
| #175 Promethean / 无状态体积火焰/粒子感 shader | 3 | 核心 | 无状态粒子感可以由空间反演噪声生成。；体积火焰不一定需要物理模拟，关键是密度场和颜色累积。；高密度区域减小步长，可以把采样集中在有效结构上。；用密度差估计局部梯度，能给体积内部增… |
| #609 Flames / 空间反演和体积噪声结合的火焰 shader | 4 | 核心 | 空间反演能让普通噪声体积产生强烈漩涡和近大远小的结构。；固定步长体积积分配合 alpha early exit，适合这种没有明确表面的火焰。；噪声沿一个方向持续平移，可以快速表现… |
| #482 Hell / 体积地狱/火焰云 shader | 4 | 进阶 | 空间反演能把普通噪声场变成向中心坠落的深度结构。；den 与高度绑定，可以给体积一个明确方向感。；前向 alpha 累积适合烟、云、火等半透明介质。；ray 起点抖动能减轻固定步… |

### 发光场、黑体色与能量线（7）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 扭曲、弯曲、位移与非严格距离场、距离场重复、格元实例化与局部坐标、距离倒数、Glow 与二维发光轮廓。 本章目标仍然是：用密度、温度、黑体色和沿程累积组织火焰、爆炸、太阳表面与等离子体。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #954 Fires / 二维程序火焰对照实验 | 2 | 教程 | 把同一公式横向分栏展示，是调参和教学型 shader 的好方法。；火焰可以先做单通道强度场，再用不同幂次映射成红橙黄层次。；噪声时间轴向上偏移即可形成火焰上升感，不一定需要反馈 … |
| #513 Flame / 简洁的距离场火焰 shader | 2 | 核心 | 火焰可以先用一个简单 SDF 限定轮廓，再用噪声破坏边缘。；颜色沿高度和密度变化，底部冷色、上部暖色会增加可信度。；黑底能隐藏低成本体积采样的缺陷。 |
| #451 Plasma Waves / 纯 2D 的发光曲线壁纸 shader | 2 | 核心 | 用少量余弦叠加可以得到连续、可动画的伪随机控制量，适合线条和波形。；线束效果可以拆成柔和宽线加中心锐线，比单一 smoothstep 更有发光层次。；边缘 fade 先乘背景再乘… |
| #190 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader | 3 | 核心 | Voronoi 不只适合做晶格，也能通过多层时间错动表现燃烧细胞。；火焰 palette 可以用温度和 RGB 波长公式近似，少量代码得到可信热色。；对方向向量做噪声采样可生成全… |
| #424 Torus_Thingy_8 / raymarched 发光 torus/knot 小品 | 3 | 案例 | vec2(length(p.xy)-R, p.z) 是 torus 类 SDF 的核心截面变换。；对截面坐标做旋转和 fract，可以把普通环面变成缠绕线束。；黑体色函数适合给能… |
| #901 Sun surface / 太阳表面体积 raymarch shader | 4 | 核心 | 炽热表面适合用“距离阈值内密度累积”而不是普通 diffuse shading。；低频高度 + 高频 fBM 能产生太阳表面的翻滚颗粒感。；torus 与高度场 smooth m… |

### Hash、噪声与多频程序信号（4）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 fBM、Ridged 与多频分形信号、Hash、伪随机与采样序列、距离倒数、Glow 与二维发光轮廓。 本章目标仍然是：用密度、温度、黑体色和沿程累积组织火焰、爆炸、太阳表面与等离子体。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader | 2 | 教程 | 极坐标映射可以快速把 2D 噪声变成环形边缘效果。；两套不同相位的噪声图案混合，能避免 glow 看起来太静态。；颜色 ramp 比直接乘单色更容易做出电浆感。；鼠标调节参数适合… |
| #200 Flame in the wind / 低成本程序火焰 shader | 2 | 案例 | 用纹理噪声快速搭建 fbm，可以把学习重点放在形状设计上。；用噪声控制坐标旋转，比直接水平偏移更容易得到卷动、扭动的火舌轮廓。；火焰轮廓可以先从一维横向距离开始，再用高度 mas… |
| #289 Bim Boom Bam / 程序爆炸 atlas generator | 2 | 案例 | 制作 VFX 图集时，per-cell id 比单个时间轴更适合同时预览多个阶段。；gyroid fbm 很适合爆炸、烟雾、火焰这类卷曲结构。；爆炸生命周期不要只靠线性时间，应拆… |
| #35 3D Fire [340] / 340 字符级 3D 火焰 raymarch | 3 | 案例 | 高度相关的 xz 旋转能让火焰自然扭转。；多频 cosine turbulence 是短代码里替代噪声纹理的有效办法。；按距离倒数累积发光适合短小火焰和能量柱。；与 2D flo… |

## 案例详解

### #793 Campfire at night / 高完成度的夜间篝火 shader

- 原站：https://www.shadertoy.com/view/Wtc3W2
- 深读：[doc](../../../01-深读源文档/逐篇分析/Wtc3W2-Campfire_at_night.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_campfire_taa_bloom）
- 技术标签：卷积、模糊、Bloom 与邻域核、距离场重复、格元实例化与局部坐标
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个高完成度的夜间篝火 shader。它用 SDF 生成木柴、火坑石块和煤炭，用重复空间与噪声扰动塑造火焰体积，再在 raymarch 中同时积分实体表面和发光介质，配合 TAA、bloom 和区域光形成真实的夜间火光。

**做法拆解**

### Pass 与数据流 这不是“一个 Image pass 画出篝火”的作品，而是一条两段式渲染管线： | 阶段 | 源码文件 | 写入的主要信息 | 下一阶段怎样使用 | |---|---|---|---| | 共享层 | common.glsl | 相机、SDF、材质、噪声和颜色工具 | 让 Buffer A 与 Image 使用同一套场景语义。 | | 主渲染与历史累积 | buffer_a.glsl | SDF 表面颜色、火焰体积的入射光/透射率、命中距离，以及 TAA 历史 | 自身上一帧用于 TAA；当前颜色交给 Image 做显示后期。 | | 显示后期 | image.glsl | 最终 LDR 颜色 | 从 Buffer A 的低 mip 取样做 bloom，再加暗角、tone map、gamma 与抖动。 | 阅读顺序应是 mainImage(Buffer A) -> march -> fSDF -> 木柴/石块/煤炭/火焰 -> computeVolumetricLighting -> TAA -> mainImage(Image)。先把“光线沿场景走一遍时发生了什么”读清，再看每个自然物如何造型；反过来先盯某根木柴的 SDF，会丢掉火焰为什么能遮挡和投光的主线。 ### 核心函数与带注释代码 fCampfireLogs()、fCampfireRocks() 与 fCoals() 是实体场景的三个局部建模器，fSDF() 比较它们的距离并输出材质。木柴/石块/煤炭和火焰共享同一个 raymarch，因此 fire 不是覆盖在画面上的半透明层。 火焰形状来自对距离场的重复雕刻。displac…

**独特亮点**

火焰可以看成有密度的发光体积，而不是屏幕空间粒子。；木柴、石块这类自然物体适合用少量 SDF primitive 加随机局部变换生成。；体积光照和实体 SDF 共用 march 流程，可以让火焰自然投光和被遮挡。；对长时间动画可以在材质或火焰强度中加入生命期参数，例如这个作品里的火会随时间燃尽。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#538 Turn n' Burn / 多 pass 飞行演示 shader、#289 Bim Boom Bam / 程序爆炸 atlas generator、#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#482 Hell / 体积地狱/火焰云 shader

**边界与注意**

- 体积积分和多次 SDF 查询成本较高，适合作为离线/展示型 shader。
- 场景围绕固定火坑构图，不是通用火焰模拟器。
- 真实感主要来自手调的 SDF、噪声和光照参数，迁移到其他尺度需要重新调参。

### #954 Fires / 二维程序火焰对照实验

- 原站：https://www.shadertoy.com/view/XsXSWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsXSWS-Fires.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：2 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_fire_fbm_tutorial_quality）
- 技术标签：扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。

**做法拆解**

### 当前代码阅读 单 Image pass。核心是一个二维火焰形状函数，而不是真实燃烧模拟。hash/noise/fbm 生成向上滚动的噪声，mainImage 把屏幕横向切成五个栏目，并用 strength = floor(q.x + 1.0) 给每个栏目不同扰动尺度。 每个火焰先用 q.y、pow(q.x, 2.0) 和一个 fbm 位移得到火舌轮廓，再用 c/c1 两个强度量控制透明衰减和内部亮芯。颜色不是调色板采样，而是把火焰强度做幂次映射：红色覆盖更宽，绿色/黄色集中在内核，蓝色基本为零。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、读 ShaderToy 工程、拆函数与调试。难度 2，定位：教程样本。 学习说明： 一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。 学习要点： - 这是二维火焰公式教程，不是体积燃烧或粒子火焰；每团火都是单通道强度场再调色。 - 横向五栏展示同一公式的不同扰动强度，非常适合训练参数对比和火焰形态判断。 - 基础火焰轮廓由上窄下宽的距离场控制，向上滚动的 fbm 主要破坏上部火舌。 - 强度到颜色的映射靠幂次分层：红色范围最大，黄白集中在内核，蓝色基本只在极高强度处出现。 - 不需要 feedback pass 也能做上升感；把噪声采样坐标随时间向上平移即可。 练习方向： - 先写一个椭圆/泪滴形强度场，只用灰度显示火焰外轮廓，并单独调底…

**独特亮点**

把同一公式横向分栏展示，是调参和教学型 shader 的好方法。；火焰可以先做单通道强度场，再用不同幂次映射成红橙黄层次。；噪声时间轴向上偏移即可形成火焰上升感，不一定需要反馈 pass。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch、#289 Bim Boom Bam / 程序爆炸 atlas generator、#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#451 Plasma Waves / 纯 2D 的发光曲线壁纸 shader

**边界与注意**

- 没有烟、热扰动、光照或粒子，属于二维形状近似。
- 火焰没有与物体或空气场交互，不能表达真实燃烧动力学。
- 五组火焰共享同一公式，变化主要来自扰动强度。

### #538 Turn n' Burn / 多 pass 飞行演示 shader

- 原站：https://www.shadertoy.com/view/MlscWX
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlscWX-Turn_n_Burn.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：5 / 封顶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、状态纹理布局、寻址与紧凑数据结构、实体玻璃、内部追踪、Beer 吸收与色散、鼠标、键盘与交互状态
- Pass/Input：pass buffer 3，image 1；input texture 8，buffer 6，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

一个多 pass 飞行演示 shader。数据 buffer 管理飞机、键盘和导弹状态，地形 buffer 渲染森林湖泊、云、烟迹和爆炸，飞机 buffer 用 SDF 构建高细节机体，最终由后期合成成带眩光和色散的黄昏低空飞行画面。

**做法拆解**

### 当前代码阅读 这是多 buffer 组合出的飞行场景。Buffer A 是数据 buffer，维护飞机运动、键盘控制、导弹发射/更新和效果开关。Buffer B 是 TERRAIN BUFFER，负责高度地形、森林/湖面/云、烟迹、导弹和爆炸等环境内容。Buffer C 是 PLANE BUFFER，用大量 SDF/距离函数拼出飞机、挂载舱、导弹和灯光。Image pass 再把飞机、地形和后期效果合成，加入 sun flare、爆炸 flare、色差和最终调色。 所以画面里“飞机在地景上空飞行”的关系并不是贴图叠加，而是状态 buffer 驱动相机和对象位置，地形 pass 与飞机 pass 各自渲染，再由 Image pass 做电影感合成。源码注释还说明了控制方式和优化开关，说明作者把它当作一个实时演示系统来组织。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。 学习说明： 一个多 pass 飞行演示 shader。数据 buffer 管理飞机、键盘和导弹状态，地形 buffer 渲染森林湖泊、云、烟迹和爆炸，飞机 buffer 用 SDF 构建高细节机体，最终由后期合成成带眩光和色散的黄昏低空飞行画面。 学习要点： - 这是 multi-pass game-like flight demo：Buffer A 状态表、Buffer B 环境、Buffer C 飞机主体…

**独特亮点**

复杂场景可以按“状态、环境、主体、后期”拆成多个 pass。；车辆/飞机类主体适合单独 buffer 渲染，便于和地形分辨率、采样策略分开优化。；导弹、爆炸、烟迹这类短生命周期对象可由数据 buffer 统一调度。；后期色差和 flare 能把不同 pass 的内容融合成更像镜头拍摄的画面。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#793 Campfire at night / 高完成度的夜间篝火 shader、#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#901 Sun surface / 太阳表面体积 raymarch shader、#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，需要保留非商用/相同方式共享限制。
- 本地截图没有测试键盘和鼠标控制，只验证了默认飞行画面。
- 场景高度工程化，后续分类应同时标为 flight demo、terrain rendering、SDF vehicle、multi-pass game-like scene。

### #57 Re-entry / 单 pass 的重返大气体积火球

- 原站：https://www.shadertoy.com/view/4dGyRh
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dGyRh-Re-entry.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_reentry_volume_cc_by_nc_sa）
- 技术标签：星空、星云、行星与弯曲射线路径
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个单 pass 的重返大气体积火球。它把可 raymarch 的燃烧核心、主尾焰体积、粒子体积和星空背景叠在同一条射线路径上，适合学习“几何命中距离如何限制体积合成”的写法。

**做法拆解**

### 当前代码阅读 这是单 Image pass。源码声明 CC BY-NC-SA 3.0，内部使用了 Dave Hoskins 的 MIT hash。 实体核心由 map() 定义：把点送入 objmov() 做随时间旋转，再以球体距离 length(p)-1 为基础，叠加 trids(p*1.2)*.7 的三角格噪声凹凸，形成燃烧核心表面。march() 对这个几何体做最多 ITR=35 步的 raymarch，normal() 和 curv() 用距离场差分求法线与曲率，用于强调发热边缘。 体积层有两套。mapVol() 是主火球/尾焰体积，使用 triNoise3d()、gradm() 和 y/xz 的形状窗口控制密度；marchVol() 沿射线 25 步前向合成，颜色在橙红和蓝白之间根据局部梯度变化，并用几何 hit distance mt 做遮挡。mapVol2()/marchVol2() 是粒子/碎屑层，密度更尖、更短，增强尾部颗粒感。 stars() 用多尺度 hash 在远处生成星点。mainImage() 固定鼠标视角，先 march 几何，再按几何距离决定体积最大步进范围；如果击中核心，会用 normal、curvature、friction-like dot 和 triNoise 给核心着色，再叠加主火焰与粒子体积。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 与火焰…

**独特亮点**

几何核心和体积尾焰可以共享同一射线，先求几何距离，再限定体积 marching 的终点。；三角噪声 triNoise3d() 比普通 value noise 更锐利，适合火焰、等离子、碎屑尾迹。；用曲率 curv() 调亮几何边缘，可以强化炽热外壳。；多层体积可拆成主火焰和粒子层，颜色、密度和步长分别控制。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#490 Supernova remnant / 超新星残骸体积云渲染器、#190 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader、#585 electron / 球体内的电子云/等离子体体积效果

**边界与注意**

- 单 pass 中体积和几何都较重，低端设备可能无法稳定 60fps。
- 视角在源码里基本固定，鼠标输入被常量覆盖，交互性有限。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

### #652 Fire!Fire! / 三 buffer 假流体火焰 shader

- 原站：https://www.shadertoy.com/view/sdGBzt
- 深读：[doc](../../../01-深读源文档/逐篇分析/sdGBzt-Fire_Fire_.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：4 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fake_fluid_fire_preview_issue）
- 技术标签：Shaping、阈值、Mask 与图层混合、反向平流、反馈拖尾与自平流场
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 6，volume 3；预览 完整可预览

**为什么读它**

一个三 buffer 假流体火焰 shader。它不解 Navier-Stokes，而是用噪声、mask、邻域平均、回采样 advection 和力场旋转制造火焰运动；最终以 force magnitude 和 glow mask 生成火焰颜色。

**做法拆解**

### Pass 与数据流 | 阶段 | 源码文件 | 写入内容 | 它在火焰中的语义 | |---|---|---|---| | 力场编码工具 | common.glsl | EncodeForce / DecodeForce | 把有正负方向的二维向量塞进普通 0-1 RG 纹理。 | | 发射器 | buffer_a.glsl | RG 为新注入的 force，BA 为圆形 source/glow mask | 定义火从哪里出现，以及一开始向哪里吹。 | | 平流 | buffer_b.glsl | 移动后的 force | 从上一帧 force 反向采样，把已有流场搬到新位置。 | | 平滑与湍流 | buffer_c.glsl | 阻尼、邻域平均、旋转后的 force | 让流场卷曲、扩散、衰减。 | | 着色 | image.glsl | 最终颜色 | 把 force 大小和 source mask 翻译成火焰渐变、辉光和伪法线光照。 | 这个图比最终画面更值得先看：Buffer A/B/C 传递的是“可视化运动的控制向量”，不是物理温度、密度、压力和速度的完整流体状态。因此它归入“反馈力场火焰”，并作为流体章节的工程近似边界案例，而不是 Navier-Stokes 教程。 ### 核心函数与带注释代码 Common 的编码对是整条管线的第一个关键： 只要忘掉 DecodeForce()，看起来平静的 0.5 就会被误当成有正方向的力，后面的平流和光照都会出错。教学时应先把 decoded RG 显示为箭头或方向色，再看最终火焰。 Buffer A 将 source mask、噪声和浮力合成一个新注入：…

**独特亮点**

对视觉火焰，force field 可以比真实速度/密度方程更容易控制。；Encode/Decode force 能把有符号向量安全塞进普通 RG 通道。；初始化、移动、更新、显示拆成独立 pass，便于替换某一阶段。；用 force 当伪 normal 可以给 2D 火焰增加局部光照起伏。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#175 Promethean / 无状态体积火焰/粒子感 shader、#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch、#482 Hell / 体积地狱/火焰云 shader、#954 Fires / 二维程序火焰对照实验

**边界与注意**

- 当前本地预览黑屏，需修复 volume 纹理 适配后再补视觉截图。
- 这是 fake fluid，缺少压力投影、不可压缩约束和真实密度传输。
- 效果依赖 Shadertoy volume noise 输入，离线运行要先补齐相同资源。

### #421 Type 2 Supernova / 单 pass 超新星残骸体积渲染

- 原站：https://www.shadertoy.com/view/lsyXDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsyXDK-Type_2_Supernova.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_type2_supernova_volumetric_remnant）
- 技术标签：曝光、Tone Mapping、Gamma 与调色、星空、星云、行星与弯曲射线路径、Domain Warp、湍流与嵌套噪声
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

Type 2 Supernova 是一个单 pass 超新星残骸体积渲染。它用球形边界限制 raymarch 范围，在包围球内部用噪声、fBM 和 spiral noise 生成爆炸密度，再沿射线累积发光、吸收、尘埃边缘和 filmic tone mapping，形成橙红色超新星/星云 remnant。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的体积爆炸 shader。RaySphereIntersect 先求相机射线与爆炸包围球的 near/far，让主循环只在球体内部采样，避免无效步进。VolumetricExplosion 把球形距离、纹理噪声、fbm 和 SpiralNoiseC 混合成带丝状涡旋的密度场，map() 再随时间缩放爆炸结构。 主循环沿射线累积密度、发光和吸收。computeColor() 根据密度与半径把内核、外壳和尘埃层染成黄白到橙红的渐变；iChannel0 参与基础噪声，iChannel2 扰动碎片/尘埃边缘。末尾叠加星空噪声，用 ToneMapFilmicALU 做 filmic tone mapping。iChannel1 是 keyboard，1/2/3 会改变视角/状态强度。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 2:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png<br>0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>1:keyboard /presets/tex00.jpg | 0:4dfGRr | ### 教学拆解建议 - 第一层只看边界…

**独特亮点**

先用包围球裁剪 raymarch 范围，是体积爆炸/星云类 shader 的基础优化。；Spiral noise 适合制造丝状、卷曲、放射性的星云尘埃结构。；半径与密度一起调色，可以让中心白热、外层橙红、暗部尘埃同时成立。；单 pass 体积效果也能保留键盘预设，用少量状态切换不同镜头/强度。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#490 Supernova remnant / 超新星残骸体积云渲染器、#420 Volumetric explosion / 球形体积爆炸 shader、#451 Plasma Waves / 纯 2D 的发光曲线壁纸 shader、#289 Bim Boom Bam / 程序爆炸 atlas generator

**边界与注意**

- 当前缺本地样张，视觉证据来自缩略图和源码；后续应补默认帧和键盘状态样张。
- 这是经验式体积爆炸，不是物理超新星模拟；密度、颜色和发光都以视觉控制为主。
- 依赖两张噪声/扰动纹理，移植时需要替换对应随机纹理输入。

### #609 Flames / 空间反演和体积噪声结合的火焰 shader

- 原站：https://www.shadertoy.com/view/MsXGRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsXGRf-Flames.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_source）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个空间反演和体积噪声结合的火焰 shader。它把采样空间反演、扭转并用多层上升噪声扰动，再通过固定步长体积积分累积暖白、橙色和暗紫的火焰云纹。

**做法拆解**

### 当前代码阅读 map(p) 先保存原始位置 r，再把空间做反演 p = -4.0*p/dot(p,p)，这会把远近和曲率大幅扭曲。接着根据时间、半径和高度对 p.xz 做旋转扭曲，并加入 3D noise 位移。主体密度来自多 octave 噪声 f，这些噪声沿 y 方向随时间上移，形成火焰上涌的纹理。 密度 den 由原始高度和噪声共同决定，颜色先在暖白和暗紫之间按密度混合，再叠加三维条纹和局部热点，底部/低处额外混入红橙色。主循环不是 SDF 命中，而是固定 128 步体积积分，每步读取 map 的颜色和 alpha，用前向 alpha compositing 累积，并用 dithering 减轻步进条纹。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、空间重复、镜像、折叠与分形距离估计。难度 4，定位：核心样本。 学习说明： 一个空间反演和体积噪声结合的火焰 shader。它把采样空间反演、扭转并用多层上升噪声扰动，再通过固定步长体积积分累积暖白、橙色和暗紫的火焰云纹。 学习要点： - 空间反演能让普通噪声体积产生强烈漩涡和近大远小的结构，是这篇区别于普通竖直火苗的核心。 - 固定步长体积积分配合 alpha early exit，适合这种没有明确表面的火焰/云纹体积。 - 噪声沿 y 方向持续平移，可以快速表现火焰/烟雾上涌；在进入 fBM 前做扭转会让上涌更有旋涡感。 - 颜色同时按密度、高度、条纹和局部热点调制，能避免单调渐变，形成暖白、橙色和暗紫的层次。 - 这…

**独特亮点**

空间反演能让普通噪声体积产生强烈漩涡和近大远小的结构。；固定步长体积积分配合 alpha early exit，适合这种没有明确表面的火焰。；噪声沿一个方向持续平移，可以快速表现火焰/烟雾上涌。；颜色同时按密度、高度和条纹热点调制，能避免单调渐变。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#482 Hell / 体积地狱/火焰云 shader、#175 Promethean / 无状态体积火焰/粒子感 shader、#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#901 Sun surface / 太阳表面体积 raymarch shader

**边界与注意**

- 源码明确声明：不能托管、展示、分发、商用或非商用使用，不能 mint NFT，不能用于训练 AI 模型；只能作为教育材料链接 URL、注明归属并使用未修改截图。
- 本地整理只用于理解记录，不应把代码或派生结果纳入可训练/可再分发素材。
- 分类时应标记 受限源码 / educational reference only。

### #901 Sun surface / 太阳表面体积 raymarch shader

- 原站：https://www.shadertoy.com/view/XlSSzK
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlSSzK-Sun_surface.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个太阳表面体积 raymarch shader。它用噪声高度场和周期 torus 结构构造喷发起伏，再在射线接近表面时按密度累积颜色，最后用火焰/黑体色板把密度映射为高亮等离子体。

**做法拆解**

### 当前代码阅读 单 Image pass。SunSurface 先用多层 cosNoise 生成高度 h，把 pos.y - h 当作基础表面距离。随后构造周期性 torus/ring 结构，让表面出现喷发或磁环形状，再用 smooth min 把平面高度和环结构融合。 map 对坐标做旋转，并把高频 fBM 加到距离场上，形成抖动的炽热表面。主循环不是传统硬表面 shading，而是体积式累积：当距离 d 小于阈值 h 时，把局部密度 ld=(h-d) 累积到总密度 td 和颜色 tc，同时用随机扰动减少 banding。最后 firePalette 用黑体辐射近似把累积强度映射到红黄白火焰色。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：星空、星云、行星与宇宙尺度、云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。 学习说明： 一个太阳表面体积 raymarch shader。它用噪声高度场和周期 torus 结构构造喷发起伏，再在射线接近表面时按密度累积颜色，最后用火焰/黑体色板把密度映射为高亮等离子体。 学习要点： - 这条是发光表面/密度阈值累积案例，不是物理太阳模拟或标准体积散射公式课。 - SunSurface 用多层 cosNoise 生成低频高度，再用 torus/ring 与高度场 smooth min 做日珥/磁环结构。 - map 继续加入旋转和高频 fBM 扰动，让太阳表面有翻滚颗粒和等离子体抖动。 - 主循环不等精确表面命中，而是在距离阈值内累积 local densit…

**独特亮点**

炽热表面适合用“距离阈值内密度累积”而不是普通 diffuse shading。；低频高度 + 高频 fBM 能产生太阳表面的翻滚颗粒感。；torus 与高度场 smooth min，可以做日珥或磁环形喷发。；黑体/火焰 palette 比手调 RGB 更容易得到红黄白高温层次。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#482 Hell / 体积地狱/火焰云 shader、#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#609 Flames / 空间反演和体积噪声结合的火焰 shader、#289 Bim Boom Bam / 程序爆炸 atlas generator

**边界与注意**

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 不是物理太阳模拟，主要是视觉上的等离子体表面。
- 曝光强，细节容易在亮部丢失，作为训练资料需要配合源码理解。

### #942 Anatomy of an explosion / 体积爆炸入门 shader

- 原站：https://www.shadertoy.com/view/Xss3DS
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xss3DS-Anatomy_of_an_explosion.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_volume_explosion_bounding_sphere_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个体积爆炸入门 shader。它先用包围球裁剪射线，只在爆炸体内部采样；密度函数由径向衰减加多层 3D 噪声组成，并在球边界羽化；颜色根据密度和半径在白热、橙红和灰烟之间变化；raymarch 使用噪声起点抖动、前向 alpha 合成，并在负密度空处加大步长。结果是一团柔软的半透明爆炸云。 在学习地图里，它是理解体积爆炸结构的基础案例。它的写法比高复杂度火焰更直白，适合作为体积章节的第一批阅读材料。

**做法拆解**

### 当前代码阅读 爆炸体被限制在一个包围球中： 只有射线命中包围球时才进入 raymarch。这很重要：体积渲染如果从相机一路采样，会浪费大量空空间；包围球让采样直接从爆炸前表面开始。 noise(vec3 x) 使用纹理 LUT 实现 3D noise。densityFn 是核心密度函数。它先根据半径和鼠标 y 构造一个径向 ramp： 半径越大，基础密度越低。然后叠加 5 层 noise： rawDens 是未截断密度，既用于判断哪里是空处，也用于最终 clamp。den=clamp(rawDens,0,1) 后，再乘一个边界羽化： 这避免体积在包围球边界处被硬切掉。 颜色在 computeColour(density,radius) 中计算。先根据 density 在亮白烟和暗红烟之间混合，再根据 radius 在火焰底色和烟灰顶色之间混合： 因此中心/低半径区域更像热爆炸，外部更像烟雾。 raymarch 固定基础步长 0.075，但起点加了噪声抖动： 这能打散采样层状条纹。每步计算密度、颜色和 alpha，然后前向合成： 如果当前位置是负密度/空处，步长会变大： 这相当于用密度函数做粗略距离场，在空处快速穿过，在有烟火的地方正常采样。最后输出前做 smoothstep 曲线，增加对比。 ### 教学拆解 建议按六步读： 1. 先读 iSphere。包围球决定哪些像素需要体积采样。 2. 再读 densityFn 的径向 ramp。爆炸体先由半径控制大形。 3. 再读多层 noise。噪声让球体变成云状密度。 4. 再读边界羽化。避免包围球把体积硬切开。 5. 再读 computeColour。密度和半…

**独特亮点**

体积效果应先用包围体限制采样范围。；密度函数可以由“径向 ramp + fbm”构成。；体积边界要羽化，避免包围体轮廓露馅。；起点 dithering 能减少固定步长造成的层状条纹。；空处加大步长是体积 raymarch 的实用优化。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#652 Fire!Fire! / 三 buffer 假流体火焰 shader、#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch、#289 Bim Boom Bam / 程序爆炸 atlas generator

**边界与注意**

- 没有真实光照散射、自阴影或多重散射。
- 密度动画主要通过噪声 seed/鼠标控制，不是物理爆炸发展。
- 固定 25 步体积采样较粗，近看可能偏糊。

### #175 Promethean / 无状态体积火焰/粒子感 shader

- 原站：https://www.shadertoy.com/view/4tB3zV
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tB3zV-Promethean.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_inverted_volume_flame_particle_deep）
- 技术标签：无状态粒子场、视差层与程序星点、预计算缓存、昂贵查询复用与加速层、粒子状态更新、邻域与屏幕贡献
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个无状态体积火焰/粒子感 shader。它用纹理 LUT 生成 3D fbm，再以变形球面距离为基础对空间做多次反演和旋转，得到放射状火焰丝密度；vmarch 从相机出发进行前向体积积分，按 alpha 累积颜色，并在高密度区域减小步长。最终呈现出像粒子爆裂但不依赖粒子状态的火焰能量体。 在学习地图里，它是“空间变换 + 噪声 + 体积合成”的代表案例。它比普通噪声球更复杂，也比真实流体更轻量，适合学习如何用静态函数制造动态粒子感。

**做法拆解**

### 当前代码阅读 质量档由宏控制。高质量下： vmarch 会最多走 90 步，每步把 map(pos) 返回的颜色/alpha 前向合成。低质量版本减半步数、加大步长。 噪声函数 noise(vec3 p) 使用纹理 LUT 模拟 3D noise。它把 z slice 编进二维纹理坐标： fbm 叠加 4 层 noise。特别的是每层 noise 先经过 sin(n*4.3)-.45，让普通平滑噪声变成更尖锐、更颗粒的密度变化： dsph(vec3 p) 是变形球面基底。它用 dot(p,p) 得到半径平方，再根据球面角度加入正弦扰动： 这个 dtp 后面不是直接作为 SDF，而是用于空间反演。map 的核心是： 多次 p/(dtp + c) 或 p/(dtp - c) 会把空间折叠/反演到复杂区域，制造像粒子喷流和火焰细丝的结构。exp2(dtp*0.7-2.75) 则根据变形半径削弱外侧密度，控制火焰边界。 颜色和密度耦合。r 作为 alpha 和亮度基础，grd 用当前密度与偏移位置的 fbm 差值估计局部梯度： 这给火焰内部增加亮暗变化。vmarch 前向合成时根据密度自适应步长： 密度越高，步子越小，能多采样火焰内部细节；密度低处步子较大。最后 rz.rgb += PALETTE*rz.w 用累计 alpha 给整体加暖色或火花色调。 ### 教学拆解 建议按六步读： 1. 先读质量宏。理解步数、alpha 权重和步长如何影响体积质量。 2. 再读 LUT noise 和 fbm。火焰细节来自多层纹理噪声。 3. 再读 dsph。它不是普通球 SDF，而是反演基底。 4. 再读 map 的多次 p…

**独特亮点**

无状态粒子感可以由空间反演噪声生成。；体积火焰不一定需要物理模拟，关键是密度场和颜色累积。；高密度区域减小步长，可以把采样集中在有效结构上。；用密度差估计局部梯度，能给体积内部增加高光变化。；通过宏切换 palette 和步数，是 shader demo 中常见的质量/风格控制。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#609 Flames / 空间反演和体积噪声结合的火焰 shader、#954 Fires / 二维程序火焰对照实验、#652 Fire!Fire! / 三 buffer 假流体火焰 shader

**边界与注意**

- 不是物理火焰或流体模拟，没有速度场和燃烧模型。
- 多次空间反演参数高度手调，可解释性弱于简单 SDF。
- 体积积分成本较高，高质量 90 步对低端设备压力明显。

### #190 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader

- 原站：https://www.shadertoy.com/view/4tlSzl
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tlSzl-Combustible_Voronoi.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Voronoi、Worley 与最近特征点搜索
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用多层 3D Voronoi 噪声生成的燃烧烟云 shader。它把不同频率和时间偏移的 Voronoi 层叠成细胞状湍流，再用近似黑体温度的火焰调色板映射出橙黄火芯、暗红烟团和灰紫外缘。

**做法拆解**

### 当前代码阅读 作者在描述里说效果本身是 moving 3D Voronoi layering，真正可复用的是火焰调色。voronoi 是 3D Voronoi 距离函数，noiseLayers 以 fBm 的方式叠加多层 Voronoi，但每层的空间频率和时间频率变化不同，所以细胞结构不会只是同步缩放，而会产生燃烧烟雾那种内外错动。 firePalette 用温度范围和 RGB 波长近似黑体火焰颜色，来自 Hugo Elias 火焰文章的思路。主函数把屏幕射线方向送入 noiseLayers 得到标量场，再加一点 hash dust，最后用火焰 palette 与 vignette 做成中心燃烧、外圈冷烟的色彩。 ### 教学拆解建议 - 教学书中和 cloud/noise/fbm 章节联动，强调 Voronoi 也能做烟火而不只是蜂窝。 - 可补火焰 palette 与普通线性渐变的效果对比。 - 前端标签建议补 voronoi-fire、blackbody-fire-palette、procedural-smoke-texture。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、云、雾、烟与体积积分。难度 3，定位：核心样本。 学习说明： 一个用多层 3D Voronoi 噪声生成的燃烧烟云 shader。它把不同频率和时间偏移的 Voronoi 层叠成细胞状湍流，再用近似黑体温度的火焰调色板映射出橙黄火芯、暗红烟团和灰紫外缘。 学习要点： - 这条是程序燃烧纹理，不是物理火焰、流体模拟或体积…

**独特亮点**

Voronoi 不只适合做晶格，也能通过多层时间错动表现燃烧细胞。；火焰 palette 可以用温度和 RGB 波长公式近似，少量代码得到可信热色。；对方向向量做噪声采样可生成全屏空间感纹理，无需真正体积 march。；轻微随机 dust 能打散过于干净的噪声层。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#954 Fires / 二维程序火焰对照实验、#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch、#289 Bim Boom Bam / 程序爆炸 atlas generator、#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染

**边界与注意**

- 源码中未看到明确许可声明。
- 这是视觉化燃烧纹理，不是物理火焰模拟。
- 分类时应标为 Voronoi fire palette / procedural smoke，而不是一般云雾。

### #490 Supernova remnant / 超新星残骸体积云渲染器

- 原站：https://www.shadertoy.com/view/MdKXzc
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdKXzc-Supernova_remnant.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_sphere_nebula_supernova_remnant_quality）
- 技术标签：曝光、Tone Mapping、Gamma 与调色、星空、星云、行星与弯曲射线路径、云、烟、雾的多尺度密度场、体积受光、阴影密度与发光载荷
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个超新星残骸体积云渲染器。它在球形体积内叠加盘状密度、fbm 和螺旋噪声，沿射线累积橙红色发光尘埃与亮核，再通过半径调色和 filmic tone mapping 表现爆炸后残留的丝状星云。

**做法拆解**

### 当前代码阅读 单 Image pass 的球形体积云。RaySphereIntersect 先把采样限制在一个大球体内，避免全空间无效 march。密度由 NebulaNoise 产生：它把一个盘状衰减项、fbm 纹理噪声和 SpiralNoiseC 螺旋噪声叠加，形成残骸的丝状、卷曲、放射结构。 主循环沿射线在球内步进，采样 map 得到密度，并用 computeColor 按密度和半径给介质上色：中心偏亮白，外缘偏橙红/暗尘。代码还从键盘输入读取几个键值调整相机距离，并在末尾做 filmic tonemapping。描述中提到它基于 Dusty nebula 4，并额外给 filaments 加 emission light。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。 学习说明： 一个超新星残骸体积云渲染器。它在球形体积内叠加盘状密度、fbm 和螺旋噪声，沿射线累积橙红色发光尘埃与亮核，再通过半径调色和 filmic tone mapping 表现爆炸后残留的丝状星云。 学习要点： - 超新星残骸在这里是艺术化球形体积云，不是冲击波物理模拟；学习目标是球形边界、丝状密度和发光调色。 - RaySphereIntersect 先限定有效 march 区间，避免在球外浪费步数，是星云/云团类 shader 的基础优化。 - NebulaNoise 把盘状衰减、fbm 和螺旋噪声叠加，让残骸出现丝状、旋卷和放射形态。 - 密度和半径应共同决定颜色：中心…

**独特亮点**

用球相交限定体积 march 范围，是星云/云团类 shader 的基础优化。；螺旋噪声适合制造丝状、旋卷、放射的 nebula 结构。；密度和半径双变量调色能区分核心、外缘和暗尘。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#420 Volumetric explosion / 球形体积爆炸 shader、#57 Re-entry / 单 pass 的重返大气体积火球、#585 electron / 球体内的电子云/等离子体体积效果

**边界与注意**

- 不是物理超新星残骸模拟，缺少真实冲击波和光谱模型。
- 基于其他 nebula shader 改造，后续应在数据库里标注衍生来源。
- 动画较弱，作者描述也提到还在思考如何 animate。

### #35 3D Fire [340] / 340 字符级 3D 火焰 raymarch

- 原站：https://www.shadertoy.com/view/3XXSWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/3XXSWS-3D_Fire_340_.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 340 字符级 3D 火焰 raymarch。它在射线采样点上做高度相关旋转、向上扩展和多频 cosine turbulence，再按距离倒数累积暖色 glow，生成一束卷曲的金色火柱。

**做法拆解**

### 当前代码阅读 这是 Xor 的短代码 3D turbulence fire。主循环 raymarch 50 次，每次根据当前深度 z 得到采样点 p，先让 p.xz 随 p.y 旋转并按高度向上扩展。随后内部 turbulence loop 从频率 d=2 到 15，不断加上 cos((p.yzx - vec3(t/.1,t,d))*d)/d，用多频波扰动采样点。 距离/密度最终用于 O += (sin(z/3.+vec4(7,2,3,0))+1.1)/d 的发光累积。颜色随深度相位变化，形成黄、橙、红的火焰层次。短短几十行里同时完成了射线步进、3D 扭曲湍流、上升扩展和 glow 累积。 ### 教学拆解建议 - 教学书中与 Combustible Voronoi、Noise animation Lava/Flow 对照，区分 2D texture fire、3D raymarched fire、Voronoi smoke fire。 - 可补“cosine turbulence 替代噪声”的短代码技巧。 - 前端标签建议补 compact-3d-fire、cosine-turbulence、distance-glow-accumulation、tanh-tonemap。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、Hash、随机、噪声与 fBM。难度 3，定位：案例样本。 学习说明： 一个 340 字符级 3D 火焰 raymarch。它在射线采样点上做高度…

**独特亮点**

高度相关的 xz 旋转能让火焰自然扭转。；多频 cosine turbulence 是短代码里替代噪声纹理的有效办法。；按距离倒数累积发光适合短小火焰和能量柱。；与 2D flow noise 火焰对照时，它展示了同类视觉如何迁移到 3D raymarch。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#289 Bim Boom Bam / 程序爆炸 atlas generator、#585 electron / 球体内的电子云/等离子体体积效果、#954 Fires / 二维程序火焰对照实验、#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染

**边界与注意**

- 源码中未看到明确许可声明。
- 短代码重可读性较低，不适合作为工程模板直接复用。
- 没有物理燃烧、温度或烟雾模拟，重点是视觉近似。

### #200 Flame in the wind / 低成本程序火焰 shader

- 原站：https://www.shadertoy.com/view/4tXXRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tXXRn-Flame_in_the_wind.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_wind_flame_texture_fbm_deep）
- 技术标签：fBM、Ridged 与多频分形信号、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个低成本程序火焰 shader。它用噪声纹理构造三层 fbm，让火焰高度和火舌轮廓随时间变化；再用基于噪声的坐标旋转制造风吹弯曲；火焰主体由横向距离场、smoothstep 高度裁切和幂函数亮度曲线组成。颜色上用白黄核心、红橙外焰、底部蓝焰和背景光晕共同塑造热感。 在学习地图里，它是“先做对轮廓和透明度，再补扰动和发光”的好例子。它没有真实流体，但把火焰最重要的视觉线索拆成了几个清楚模块：形状、摆动、颜色、alpha、halo、grain。

**做法拆解**

### 当前代码阅读 源码只有 90 行，结构非常直接。fbm 并没有自己实现 hash noise，而是对 iChannel1 的噪声纹理做三次采样： 这相当于一个低成本多频噪声：第一层给大形扰动，后两层给细节。因为噪声来自纹理，视觉稳定性和速度都很好，缺点是必须带着这张 noise texture。 mainImage 先把屏幕坐标转到中心坐标，并用宽高比校正 y 轴。_uv 保留原始屏幕空间坐标，uv 则会被后续形变。火焰高度由： 随时间缓慢变化。这里把时间作为噪声坐标，让火焰顶端的截断高度不断抖动，所以火焰不会像静态水滴形。 真正制造风吹火焰的是这一段： 它先从缓慢向上移动的噪声场里取一个扰动值 f，再把当前坐标绕原点旋转。(f - 0.5) 决定旋转方向，1/l 让中心附近的扰动更强，smoothstep(-0.2, .4, _uv.y) 让扰动主要发生在火焰中上段。注意这里不是 uv = rot(...) * uv，而是 uv += rot(...) * uv，所以它像是在原坐标上叠加一份旋转后的坐标，轮廓会被更明显地挤压和弯曲。 火焰轮廓本身非常简单： 这其实只根据横向距离定义宽度，再用高度方向的 smoothstep 裁掉上部。经过 pow(flame, 3.) 后，中心更亮、边缘更暗，形成火焰透明度和亮度一起衰减的效果。底部蓝焰来自 blueflame = pow(flame * .9, 15.0)，高指数让蓝色只留在很窄的高亮底部区域。 颜色层从黄白核心、红色外焰、蓝色底焰依次混合。最后用 fragColor *= flame 和 fragColor.a = flame 把火焰轮廓当作 alph…

**独特亮点**

用纹理噪声快速搭建 fbm，可以把学习重点放在形状设计上。；用噪声控制坐标旋转，比直接水平偏移更容易得到卷动、扭动的火舌轮廓。；火焰轮廓可以先从一维横向距离开始，再用高度 mask 裁切，而不必一开始写复杂 2D SDF。；alpha、颜色和亮度共用同一个火焰标量场，可以自然保证边缘透明、中心高亮。；独立的 halo 层能显著增强发光体存在感，尤其适合火焰、魔法能量、等离子体等效果。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#289 Bim Boom Bam / 程序爆炸 atlas generator、#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch、#954 Fires / 二维程序火焰对照实验、#451 Plasma Waves / 纯 2D 的发光曲线壁纸 shader

**边界与注意**

- 依赖一张噪声纹理，本地渲染和知识库迁移时必须保留 iChannel1 资源。
- 它是视觉火焰小品，不模拟烟、热扰动、燃料、浮力或真实流体。
- 火焰轮廓主要由横向距离生成，形体变化范围有限，适合单束火苗，不适合大面积火海。

### #204 Disco Sun Vortex / 暖色抽象太阳涡旋

- 原站：https://www.shadertoy.com/view/7cfGzn
- 深读：[doc](../../../01-深读源文档/逐篇分析/7cfGzn-Disco_Sun_Vortex.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_abstract_vortex_restricted）
- 技术标签：闪电、极光、霓虹与发光能量线、体积受光、阴影密度与发光载荷
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个暖色抽象太阳涡旋。它用短步数 raymarch 在旋转圆柱场中累积 glow，再用 cosine palette、点阵干涉、中心光晕、暗角和 tanh 压缩做出 demo 风格的 disco sun tunnel。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的抽象 raymarch。源码用 R(a) 宏构造近似旋转矩阵，palette() 使用 IQ 连续 cosine palette 生成暖色循环调色。 mainImage() 先构造屏幕 ray direction，p.z = t 提供随时间推进的深度。循环 20 步中，p.xy 根据深度和时间持续旋转，形成 corkscrew tunnel；步长 s 先设为 0.6，再用 max(s, 4*(-length(p.xy)+10)) 形成圆柱约束，又叠加 sin(t - p.x*.5) 的有机变形。每步按 1/(s*.2) 累积 glow，步长小的区域更亮。循环后根据 length(p) 选择 palette。 后处理部分用 smoothstep() 和 sin(uv*200) 叠加 time-gated 点阵/干涉层，再做亮度归一、暗角、中心 glow palette mix 和 tanh() 高光压缩。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | ### 教学拆解建议 - 做一版去掉点阵层的预览，单独观察 vortex raymarch。 - 记录 palette 参数对视觉的影响，适合作为调色学习样本。 - 与 abstract tunnel、volumetric glow 和 audio-reactive 可视化条目建立联系。 ### 学习拆解与改写 主学习章节：自然与能量现象…

**独特亮点**

抽象 tunnel 不一定需要精确 SDF；步长场和 glow 累积即可形成强烈空间感。；深度相关旋转是 corkscrew/vortex 效果的核心。；连续 cosine palette 很适合随距离或时间做周期色彩。；tanh() 是简单有效的高光压缩，适合霓虹/太阳类抽象效果。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#424 Torus_Thingy_8 / raymarched 发光 torus/knot 小品、#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch、#575 Ether / 极简体积距离场练习、#289 Bim Boom Bam / 程序爆炸 atlas generator

**边界与注意**

- 许可为 CC BY-NC-SA-4.0，复用时要注意非商业与相同方式共享。
- 几何含义较弱，主要是视觉公式，不适合当精确 raymarch 教学基础。
- 高频点阵层在低分辨率或截图压缩下可能产生摩尔纹。

### #420 Volumetric explosion / 球形体积爆炸 shader

- 原站：https://www.shadertoy.com/view/lsySzd
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsySzd-Volumetric_explosion.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：4 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_bounded_volumetric_explosion）
- 技术标签：曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个球形体积爆炸 shader。它在包围球内 raymarch，用球体距离、fbm 和 spiral noise 生成翻滚的烟火密度，再按密度和半径映射到黑烟、红焰和黄白高温区。适合学习体积爆炸、包围体求交、spiral noise 和高动态范围 tone mapping。

**做法拆解**

### 当前代码阅读 单 Image pass，输入噪声纹理和 keyboard。VolumetricExplosion 从 Sphere(p,4.) 开始，把球体距离与多层 noise、fbm 和 SpiralNoiseC 叠加，形成凹凸、旋涡和破碎的云团密度。RaySphereIntersect 先求射线与包围球的进入/退出距离，避免对整个空间积分。 主循环沿球内射线步进，采样 map 得到密度，再用 computeColor(density, radius) 将高密度/半径映射成黑烟、红色和黄色高温。代码有 DITHERING、可切换质量和键盘 1/2/3 缩放。最后用 Filmic tone mapping 控制高亮。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。 学习说明： 一个球形体积爆炸 shader。它在包围球内 raymarch，用球体距离、fbm 和 spiral noise 生成翻滚的烟火密度，再按密度和半径映射到黑烟、红焰和黄白高温区。适合学习体积爆炸、包围体求交、spiral noise 和高动态范围 tone mapping。 学习要点： - RaySphereIntersect 先求包围球进入/退出距离，主循环只在球内积分，避免全空间体积步进。 - VolumetricExplosion 从球体距离出发，把 fBM 和 SpiralNoiseC 加入密度场，塑造翻滚破碎的烟火边缘。 - computeColor(density…

**独特亮点**

先与包围球求交，可以显著减少体积步进范围。；Spiral noise 很适合模拟翻滚、卷曲的爆炸边缘。；颜色按 density 和 radius 双变量映射，比单纯按密度更有层次。；dithering 能减少体积步进条带。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#490 Supernova remnant / 超新星残骸体积云渲染器、#289 Bim Boom Bam / 程序爆炸 atlas generator、#901 Sun surface / 太阳表面体积 raymarch shader

**边界与注意**

- 爆炸不是物理流体模拟，没有压力波或真实燃烧化学。
- 形状主要受噪声函数控制，难以精确导演烟团位置。
- 键盘缩放在自动截图中没有覆盖。

### #451 Plasma Waves / 纯 2D 的发光曲线壁纸 shader

- 原站：https://www.shadertoy.com/view/ltXczj
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltXczj-Plasma_Waves.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、线段、Bezier、曲线距离与描边、Domain Warp、湍流与嵌套噪声、距离倒数、Glow 与二维发光轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯 2D 的发光曲线壁纸 shader。它用余弦叠加当平滑随机源，驱动多条不同宽度的曲线、空间扭曲和移动亮点，得到流动的 plasma wave 效果。

**做法拆解**

### 当前代码阅读 单 Image pass。代码先把屏幕转成 space 坐标，并用 horizontalFade、verticalFade 控制边缘淡出。random(t) 不是随机表，而是三个余弦频率叠加，作为平滑的 Fourier 风格伪随机函数。 space 先经过两次非线性扰动：y 方向按 x 和时间扭曲，x 方向再按 y 和时间扭曲，形成风/湍流感。随后循环 linesPerGroup=16 条线，每条线用不同的 offset、宽度和 getPlasmaY 曲线位置。drawSmoothLine 负责宽的柔和能量带，drawCrispLine 负责中心亮线，小圆点沿曲线移动增加粒子感。 背景是两种蓝色横向渐变再乘以垂直淡出，最后把所有线按随机强度叠加到背景上。注释中保留了网格调试函数，但最终没有启用。 ### 教学拆解建议 - 标签建议：screen-space line、cosine random、coordinate warp、soft line、crisp line、animated wallpaper。 - 手册中建议列出单条线的三层构成：宽线、中心线、移动亮点。 - 前端可标注“非物理流体”，避免和体积云、流体模拟混在一起。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：2D 形状函数、mask 与抗锯齿、坐标系统、时间驱动与调色。难度 2，定位：核心样本。 学习说明： 一个纯 2D 的发光曲线壁纸 shader。它用余弦叠加当平滑随机源，驱动多条不同宽度的曲线、空间扭曲和移动亮点，得到流动的 plasma w…

**独特亮点**

用少量余弦叠加可以得到连续、可动画的伪随机控制量，适合线条和波形。；线束效果可以拆成柔和宽线加中心锐线，比单一 smoothstep 更有发光层次。；边缘 fade 先乘背景再乘曲线强度，能让壁纸类画面自然收进暗部。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#954 Fires / 二维程序火焰对照实验、#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#200 Flame in the wind / 低成本程序火焰 shader

**边界与注意**

- 这是屏幕空间曲线合成，不适合表达真实流体或三维能量场。
- 颜色和构图比较单一，主要价值在低成本动态线束的实现。

### #482 Hell / 体积地狱/火焰云 shader

- 原站：https://www.shadertoy.com/view/MdfGRX
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdfGRX-Hell.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_inverted_volume_fire_smoke_quality）
- 技术标签：Dithering、量化与抗色带噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个体积地狱/火焰云 shader。它通过空间反演、扭转和多层 3D 噪声构造不断翻卷的橙红烟云，再用前向 alpha 累积 raymarch 出下坠般的体积深度。适合学习空间变换体积、固定步长 raymarch、dithering 和火焰云配色。

**做法拆解**

### 当前代码阅读 单 Image pass，输入噪声纹理。map 先用 den = 0.2 - p.y 形成垂直密度趋势，然后做一次空间反演 p = -7*p/dot(p,p)，再按 den 和时间扭转 xz 平面。随后多层 texture noise 沿 y 方向随时间上移，累积成烟云密度。 raymarch 固定 150 步，从抖动起点开始前进，若 col.w > 0 就按 front-to-back alpha compositing 累积颜色。颜色从白热、橙红到灰色烟雾混合，最后用 color grade 和 vignette 强化深处感。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：云、雾、烟与体积积分、空间重复、镜像、折叠与分形距离估计。难度 4，定位：进阶样本。 学习说明： 一个体积地狱/火焰云 shader。它通过空间反演、扭转和多层 3D 噪声构造不断翻卷的橙红烟云，再用前向 alpha 累积 raymarch 出下坠般的体积深度。适合学习空间变换体积、固定步长 raymarch、dithering 和火焰云配色。 学习要点： - map 先用 den = 0.2 - p.y 建立垂直密度趋势，再做 p = -7*p/dot(p,p) 空间反演，普通噪声因此被拉成向中心坠落的体积结构。 - 反演后的 xz 扭转与沿 y 移动的多层 3D noise 让烟云像上涌、翻卷，而不是静止贴图。 - 固定 150 步 front-to-back alpha compositing 是本篇体积感的骨架，颜色和透明度在 ray…

**独特亮点**

空间反演能把普通噪声场变成向中心坠落的深度结构。；den 与高度绑定，可以给体积一个明确方向感。；前向 alpha 累积适合烟、云、火等半透明介质。；ray 起点抖动能减轻固定步长 banding。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#609 Flames / 空间反演和体积噪声结合的火焰 shader、#289 Bim Boom Bam / 程序爆炸 atlas generator、#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#901 Sun surface / 太阳表面体积 raymarch shader

**边界与注意**

- 作者有严格版权限制注释，文档仅做本地理解。
- 没有物理燃烧或流体状态。
- 体积颜色高度风格化，换主题需要重调密度和调色。

### #585 electron / 球体内的电子云/等离子体体积效果

- 原站：https://www.shadertoy.com/view/MslGRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/MslGRn-electron.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：云、烟、雾的多尺度密度场、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个球体内的电子云/等离子体体积效果。它先计算射线穿过球体的区间，再在球内分层采样 fbm 密度，用距离中心的 falloff 决定蓝到青的颜色梯度，累加出发光、丝状、粒子化的能量团。

**做法拆解**

### 当前代码阅读 这是单 pass 体积效果。代码先用 intersectSphere 求相机射线与半径 0.5 球体的进入/离开距离，然后沿球内走 SLICES 次采样。每个采样点用到中心距离算一个球形 falloff s，再叠三层 fbm：每层把 fbm(5.0*curpos*b + time/b) 映射到接近奇异的 1/abs(...) 形式，制造细亮丝状密度。 颜色由 gradient(s) 决定，中心偏蓝，外缘偏青绿；采样结果直接累加到 col.rgb，没有透明排序或吸收模型，所以画面更像 additive particle cloud。鼠标 x 旋转相机，鼠标 y 控制缩放。 ### 教学拆解建议 - 标签建议：解析球相交、加性体积、电子云、等离子丝、奇异噪声、鼠标旋转缩放。 - 教学中应强调包围体裁剪采样区间的价值。 - 可与 Ball Of Fire、Cloudy Shapes、星云体积效果对比不同体积累积方式。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个球体内的电子云/等离子体体积效果。它先计算射线穿过球体的区间，再在球内分层采样 fbm 密度，用距离中心的 falloff 决定蓝到青的颜色梯度，累加出发光、丝状、粒子化的能量团。 学习要点： - 解析球相交先得到 tmin/tmax，体积采样只发生在球内，这比全屏固定步长 marching 更适合能量球效果。 - SLICES 次分层采样配合加性累积，形成的是视觉…

**独特亮点**

简单球体体积可以先做解析球相交，只在球内采样，避免全屏无效 marching。；1/abs(noise) 类密度能快速生成电弧、等离子丝和高能粒子云。；用球心距离驱动颜色梯度，比固定颜色更容易表现中心和外壳层次。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch、#289 Bim Boom Bam / 程序爆炸 atlas generator、#490 Supernova remnant / 超新星残骸体积云渲染器、#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染

**边界与注意**

- 不是物理电子轨道模拟，而是视觉化噪声体积。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #513 Flame / 简洁的距离场火焰 shader

- 原站：https://www.shadertoy.com/view/MdX3zr
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdX3zr-Flame.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：2 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_sdf_volume_flame_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个简洁的距离场火焰 shader。它用球/柱状包围体定义火焰范围，用随时间上升的三维噪声扰动距离场，再在 raymarch 中按命中/密度累积蓝色底焰、暗烟和橙色高光。适合学习低代码体积火焰的基础结构。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。代码很短：noise 生成三维扰动，flame 定义一个随高度变化的距离/密度场，scene 把火焰场和包围体结合，raymarch 沿视线采样并累积颜色。 它用距离场形式控制火焰大形，再用噪声随时间向上滚动，形成火焰运动。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 2，定位：核心样本。 学习说明： 一个简洁的距离场火焰 shader。它用球/柱状包围体定义火焰范围，用随时间上升的三维噪声扰动距离场，再在 raymarch 中按命中/密度累积蓝色底焰、暗烟和橙色高光。适合学习低代码体积火焰的基础结构。 学习要点： - 入门火焰可以先当作“会发光的距离场体积”：用球/柱状 SDF 定大形，再用时变三维噪声撕裂边缘。 - 噪声沿时间向上滚动能制造火舌上窜的错觉，但它不是流体模拟；学习时要区分视觉扰动和真实速度场。 - 射线进入火焰内部后，用穿透长度或迭代比例近似发光，是低成本体积火焰常见的偷懒方法。 - 颜色 ramp 要同时服务温度和层次：底部蓝焰、中心橙黄高亮、上方暗烟，比单一橙色更容易读成火焰。 - 黑底、中心高亮和柔边能遮住采样不足；迁移到真实场景照明时，需要额外处理背景混合、烟雾 alpha 和发光投射。 练习方向： - 先写一个竖直椭球或水滴形 SDF，只渲染轮廓、透明度和高度衰减，确认火焰大形是上窄下宽、柱状还是团状。大形成立后再加噪声，否则容易把“边缘破碎”误当成结构设计。 - 加入随 iTime 向上…

**独特亮点**

火焰可以先用一个简单 SDF 限定轮廓，再用噪声破坏边缘。；颜色沿高度和密度变化，底部冷色、上部暖色会增加可信度。；黑底能隐藏低成本体积采样的缺陷。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#190 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader、#609 Flames / 空间反演和体积噪声结合的火焰 shader、#954 Fires / 二维程序火焰对照实验、#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch

**边界与注意**

- 没有真实流体、燃料或烟雾模拟。
- 单个火焰柱效果好，扩展到场景照明需要额外光照模型。

### #74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader

- 原站：https://www.shadertoy.com/view/4dSfDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dSfDK-glow_shader_test_2.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：2 / 教程，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、距离倒数、Glow 与二维发光轮廓、Value、Gradient、Perlin 与 Simplex Noise、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标噪声驱动的发光环测试 shader。它把屏幕空间映射成环形坐标，用火焰噪声生成边缘扰动，再用紫蓝色 ramp 着色，适合学习选中轮廓、能量护盾或圆形 UI glow 的基础做法。

**做法拆解**

### 当前代码阅读 polarMap 把屏幕 uv 转成以中心为轴的极坐标，并用鼠标控制内径/强度。fire 和 shade 用多层噪声扰动产生火焰状梯度，ramp/color 将标量梯度映射成紫、蓝、白的高亮色。 mainImage 生成两套不同 shift 的极坐标图案，再按 ff 混合，得到环形 glow 的流动纹理。它没有真实 SDF 物体，只是把极坐标噪声当成边缘发光测试。 ### 教学拆解建议 - 教学书中和 lens flare、bokeh、neon glow 区分：这是 2D procedural ring glow。 - 可补“cartesian uv -> polar band -> noise fire ramp”的流程图。 - 前端标签建议补 polar-glow-ring、fire-noise-ramp、ui-energy-shield。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：教程样本。 学习说明： 一个极坐标噪声驱动的发光环测试 shader。它把屏幕空间映射成环形坐标，用火焰噪声生成边缘扰动，再用紫蓝色 ramp 着色，适合学习选中轮廓、能量护盾或圆形 UI glow 的基础做法。 学习要点： - polarMap 把笛卡尔 uv 转成角度和半径，inner 再把半径压成环形带宽；这是所有圆环 glow、传送门和护盾 mask 的基础。 - 火焰…

**独特亮点**

极坐标映射可以快速把 2D 噪声变成环形边缘效果。；两套不同相位的噪声图案混合，能避免 glow 看起来太静态。；颜色 ramp 比直接乘单色更容易做出电浆感。；鼠标调节参数适合这类视觉实验。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#289 Bim Boom Bam / 程序爆炸 atlas generator、#954 Fires / 二维程序火焰对照实验、#451 Plasma Waves / 纯 2D 的发光曲线壁纸 shader、#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch

**边界与注意**

- 这是测试 shader，不包含真实几何或对象选择逻辑。
- 中心结构很简单，复用时通常要叠到具体物体轮廓上。
- 未在源码中看到明确许可声明。

### #289 Bim Boom Bam / 程序爆炸 atlas generator

- 原站：https://www.shadertoy.com/view/lcKGRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/lcKGRc-Bim_Boom_Bam.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_explosion_atlas_gyroid_sprite_deep）
- 技术标签：fBM、Ridged 与多频分形信号、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Bim Boom Bam 是一个程序爆炸 atlas generator。它把屏幕分成多个 cell，每个 cell 用 hash 得到独立时间偏移和随机种子；格子内部把 2D 坐标嵌入 3D gyroid fbm，按生命周期控制生长、燃烧、烟化和消散，最后输出火焰/烟尘贴片。它的学习价值在于展示 shader 不只做实时画面，也能作为 VFX 资产生成器使用。

**做法拆解**

### 当前代码阅读 这是 single image pass，采样一张外部纹理作为蓝噪声/调制输入。整体结构很清楚：全屏坐标先分格，每个格子得到独立 id 和时间阶段，再在格子内部生成一朵程序爆炸。 - GLSL 行数：84 - GLSL 字节数：2141 - 主要函数名：fbm, gyroid, hash12, mainImage - 关键技术：atlas 分格、per-cell random id、gyroid fbm、sprite impostor、阶段化生长/燃烧/消散、噪声法线、火焰烟雾混色 ### atlas 分格与 per-cell 时间 代码先用屏幕空间 uv 建立坐标，然后： - float id = hash12(floor(uv)); - uv = fract(uv)-.5; floor(uv) 给每个格子一个稳定 cell id，fract(uv)-.5 把坐标折回每个格子的中心。这样同一段代码可以在一个屏幕上并排生成多个爆炸样本，天然适合做图集预览。 时间不是全局统一播放，而是： - timeline = iTime/3. + id - anim = vec2(fract(timeline), floor(timeline)) 每个 cell 由于 id 偏移，处在不同生命周期阶段。缩略图中不同烟团/火团的差异就是由这个时间错位产生的。 ### gyroid fbm 爆炸核心 gyroid(p) 返回 dot(cos(p), sin(p.yzx))，fbm 叠加 8 层 abs(gyroid(p/a)*a)。这种噪声比普通 value noise 更容易生成卷曲、花瓣状、火焰状的体积纹理…

**独特亮点**

制作 VFX 图集时，per-cell id 比单个时间轴更适合同时预览多个阶段。；gyroid fbm 很适合爆炸、烟雾、火焰这类卷曲结构。；爆炸生命周期不要只靠线性时间，应拆成增长、燃烧、消散等独立曲线。；2D sprite 可以借 3D 噪声坐标获得“体积感”，不一定要真正 raymarch。；用外部蓝噪声/纹理调边缘，可减少程序图案过于干净的问题。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch、#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#421 Type 2 Supernova / 单 pass 超新星残骸体积渲染、#585 electron / 球体内的电子云/等离子体体积效果

**边界与注意**

- 输出是贴片 impostor，不是真正 3D 爆炸体积；视角变化能力有限。
- atlas cell 的边界和分辨率会影响资产可用性，实际导出仍需要 alpha/packing 流程。
- 火焰与烟雾混合是艺术近似，没有热力、流体或光照模拟。

### #424 Torus_Thingy_8 / raymarched 发光 torus/knot 小品

- 原站：https://www.shadertoy.com/view/lt2fDz
- 深读：[doc](../../../01-深读源文档/逐篇分析/lt2fDz-Torus_Thingy_8.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：3 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 raymarched 发光 torus/knot 小品。它从标准 torus 截面距离出发，通过时间旋转和周期坐标扰动制造多条缠绕亮带，再用黑体色函数给近距离区域上色。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。scene 先旋转三维点，再用 vec2 q = vec2(length(p.xy)-6., p.z) 得到 torus 截面坐标；随后对 q 做多次旋转和 fract 周期扰动，得到扭曲的 knot/stripe 距离。march 沿相机射线推进并累积命中信息。 blackbody 函数把温度映射到暖色发光，camera 构造视线，最终颜色由 march 过程中的距离接近程度和 ret_col 累积出来。代码规模不大，但通过旋转截面坐标制造了复杂曲线感。 ### 教学拆解建议 - 标签建议：发光 SDF、torus 截面、周期折叠、非保守 march、近距离 glow、NC-SA。 - 可与严格 SDF torus 对比，说明“看起来像实体”与“距离场可保守追踪”不是一回事。 - 手册中建议把 length(p.xy)-R 到 fract(q) 的变形过程画成截面示意。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：SDF 基元、布尔组合与 Raymarching、坐标系统、时间驱动与调色。难度 3，定位：案例样本。 学习说明： 一个 raymarched 发光 torus/knot 小品。它从标准 torus 截面距离出发，通过时间旋转和周期坐标扰动制造多条缠绕亮带，再用黑体色函数给近距离区域上色。 学习要点： - 这条是发光 torus/knot 场案例，不是严格实体 torus 或标准保守 sphere tracing。 - vec2(length(p.xy)-R, p…

**独特亮点**

vec2(length(p.xy)-R, p.z) 是 torus 类 SDF 的核心截面变换。；对截面坐标做旋转和 fract，可以把普通环面变成缠绕线束。；黑体色函数适合给能量、火焰、热金属类距离场做自然暖色。；近距离累积比硬命中更适合表现 glow/volumetric trail。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#204 Disco Sun Vortex / 暖色抽象太阳涡旋、#482 Hell / 体积地狱/火焰云 shader、#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch、#289 Bim Boom Bam / 程序爆炸 atlas generator

**边界与注意**

- 几何语义不清，参数调节更像探索式试错。
- 过曝区域较大，换背景或分辨率时需要重新调曝光。
- 单 pass 没有后处理 bloom，亮边主要靠内部累积模拟。

### #938 Plasma Globe / 程序化等离子球 shader

- 原站：https://www.shadertoy.com/view/XsjXRm
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsjXRm-Plasma_Globe.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：3 / 核心，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_curve_volume_plasma_globe_quality）
- 技术标签：闪电、极光、霓虹与发光能量线、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个程序化等离子球 shader。它在透明球体内部生成多条从中心伸向球壳的随机弯曲路径，通过体积 march 累积蓝白电弧和粉色端点发光，再加上球壳暗紫边界。适合学习曲线路径体积发光、球体裁剪和电弧类效果。

**做法拆解**

### 当前代码阅读 单 Image pass，采样一张噪声纹理。核心是两套 march： - march 找到电弧路径附近的距离。 - vmarch 做体积发光累积。 - path 为每条电弧生成从中心到球壳的弯曲路径。 - iSphere2 求射线穿过单位球的进入/退出距离。 NUM_RAYS 控制电弧数量，VOLUMETRIC_STEPS 控制体积采样。它不是真实电场模拟，而是多条程序曲线的体积发光。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、相机射线与解析几何求交。难度 3，定位：核心样本。 学习说明： 一个程序化等离子球 shader。它在透明球体内部生成多条从中心伸向球壳的随机弯曲路径，通过体积 march 累积蓝白电弧和粉色端点发光，再加上球壳暗紫边界。适合学习曲线路径体积发光、球体裁剪和电弧类效果。 学习要点： - 等离子球的核心抽象是“球体内部的多条发光曲线”，不是电磁模拟；每条电弧都可以由中心到球壳的一条动态曲线路径定义。 - path/segm/map 组合提供曲线距离场：先生成弯曲端点方向，再计算采样点到曲线的近似距离，把距离转成发光密度。 - 球体求交负责裁剪体积采样范围，让体积 march 只发生在玻璃球内部，同时给外壳边界和暗紫边缘提供依据。 - 中心核、曲线主体和球壳端点亮斑需要不同颜色和衰减；端点亮斑是“电弧打到玻璃壳”的重要语义。 - 曲线数量、扰动频率和体积步数是主要成本旋钮，过高会从清晰电弧变成噪声云团。 练习方向： - 第一阶段实现单条曲线路径。…

**独特亮点**

电弧可以建模为“到动态曲线的距离”，不必模拟电磁。；先用球体求交限制体积，再在球内 march，能节省计算。；端点亮斑能显著增强“电弧打到玻璃壳”的感觉。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#954 Fires / 二维程序火焰对照实验、#200 Flame in the wind / 低成本程序火焰 shader、#451 Plasma Waves / 纯 2D 的发光曲线壁纸 shader、#289 Bim Boom Bam / 程序爆炸 atlas generator

**边界与注意**

- 真实物理性弱，主要是视觉拟态。
- 电弧数量增加很快变贵。

### #575 Ether / 极简体积距离场练习

- 原站：https://www.shadertoy.com/view/MsjSW3
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsjSW3-Ether.md)
- 学习位置：07 体积场与自然现象 / 火焰、等离子与燃烧密度场
- 难度与角色：3 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_minimal_implicit_ether_quality）
- 技术标签：体积受光、阴影密度与发光载荷
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简体积距离场练习。它用旋转的三维正弦场生成软质隐式形体，再用少量 raymarch 步数沿视线累积梯度亮度，做出像以太、等离子或透明能量块一样的蓝紫发光效果。

**做法拆解**

### 当前代码阅读 单 Image pass，27 行。map(vec3 p) 先对空间做两个平面旋转，再把点位、时间和嵌套 sin 组合成一个距离近似。它不是严格 SDF，更像可被步进采样的密度函数。 mainImage 只走 6 次循环。每一步沿视线推进 d，调用 map 得到 rz，再用 rz - map(p + .1) 估算局部变化，把变化值转成青紫色光。颜色用 cl = cl*l + smoothstep(...) 累积，所以越靠近隐式体边缘越亮。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。 学习说明： 一个极简体积距离场练习。它用旋转的三维正弦场生成软质隐式形体，再用少量 raymarch 步数沿视线累积梯度亮度，做出像以太、等离子或透明能量块一样的蓝紫发光效果。 学习要点： - map(p) 不是严格 SDF，而是可步进的隐式密度/距离近似；这类公式适合做轻量视觉体积，不适合碰撞或精确几何。 - 主循环只有 6 步，靠 d += min(rz,1.) 自适应前进，并用靠近隐式体的位置累积亮度，展示极低步数体积错觉。 - map(p) - map(p + offset) 是廉价梯度/边缘响应，用来把隐式体边界染成青紫色高光。 - smoothstep(2.5,.0,rz) 与高对比调色让边界亮、内部雾化、外部黑，形成“以太团块”而非硬表面。 - 它是短代码特效案例，学习价值在公式、步进和调色的压缩表达，而不是物理体积散射。 练习方向： - …

**独特亮点**

非严格 SDF 也可以用于短步数体积视觉，只要把距离/密度解释为亮度。；用 map(p)；map(p + offset) 可以快速得到边缘高光。；极少循环配合高对比调色，适合实时背景或小型特效。

**学习动作**

- 在源码中定位“火焰、等离子与燃烧密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#204 Disco Sun Vortex / 暖色抽象太阳涡旋、#490 Supernova remnant / 超新星残骸体积云渲染器、#35 3D Fire [340] / 340 字符级 3D 火焰 raymarch、#289 Bim Boom Bam / 程序爆炸 atlas generator

**边界与注意**

- 几何不可控，形状主要由公式偶然生成。
- 步数很少，局部细节会闪烁或过糊。
- 源码许可证为 CC BY-NC-SA，本地理解没有问题，后续公开复用要单独过滤。
