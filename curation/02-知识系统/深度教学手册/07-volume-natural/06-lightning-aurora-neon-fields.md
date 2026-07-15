# 7.6 闪电、极光、霓虹与发光能量线

[返回教学手册目录](../说明.md)

所属阶段：07 体积场与自然现象

用曲线邻近度、程序电弧、分层光带和 glow 载荷制造细长自发光现象。

## 学习定位

### 要掌握的概念

- 闪电、极光、霓虹与发光能量线
- 用曲线邻近度、程序电弧、分层光带和 glow 载荷制造细长自发光现象。

### 练习目标

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先分清主体来自表面、噪声还是体积积分，再看光照、消光和步长如何形成自然现象；相机、曝光和调色通常也是算法的一部分。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #777 LIGHTNING / 雷暴体积云 shader | 已深读，已有二次复查记录（reviewed_code_local_preview_issue_lightning_cloud） | 一个雷暴体积云 shader。它用噪声扭曲的 capped cylinder 表示闪电主干，用 glow raymarch 累积电光，再在 anvil cloud 体积 raymarch 中加入雷击出口点和内部闪光照明。 | [doc](../../../01-深读源文档/逐篇分析/WscyWB-LIGHTNING.md) |
| #832 The Popular Shader / demoscene 风格的机器人舞台 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 demoscene 风格的机器人舞台 shader。它把 IK 行走机器人 SDF、解析 disco 房间、彩色方格纹理和反射组合在单 pass 中，生成高速霓虹走廊。 | [doc](../../../01-深读源文档/逐篇分析/XdB3Dw-The_Popular_Shader.md) |
| #83 Aurora Explorer [re] / 交互式体积分形探索 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_interactive_volumetric_fractal_camera） | Aurora Explorer [re] 是一个交互式体积分形探索 shader。Buffer A 保存相机位置、速度、旋转和鼠标状态；Image pass 读取这些状态后，对 map / ROSA 定义的彩色体积场做 raymarch，… | [doc](../../../01-深读源文档/逐篇分析/4dtSzX-Aurora_Explorer_re_.md) |
| #128 Electro / 横向电弧 glow shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3） | Electro 是一个横向电弧 glow shader。它用 3D simplex fBM 生成随时间变化的线条扰动，把像素到噪声中心线的距离转成 glow falloff，再用高次颜色压缩得到紫色电流高光。适合学习闪电、电流、能量束和 … | [doc](../../../01-深读源文档/逐篇分析/4scGWj-Electro.md) |
| #237 AI not included / CC0 的霓虹心形 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc0） | 一个 CC0 的霓虹心形 shader。它把 2D heart SDF 转为高度场做伪 3D 法线照明，并用沿 SDF 边缘的 fbm 倒数场生成彩色闪电，最后用 ACES 近似压高光。 | [doc](../../../01-深读源文档/逐篇分析/ctd3Rl-AI_not_included.md) |
| #240 For the neon style enjoyers / 程序化 synthwave 霓虹场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc0） | 一个程序化 synthwave 霓虹场景。它用 ray-plane/ray-sphere/SDF 组合三角框、玻璃球、网格地面、分形行星和远山，并通过地面反射把霓虹元素串成完整画面。 | [doc](../../../01-深读源文档/逐篇分析/ddcGW8-For_the_neon_style_enjoyers.md) |
| #355 Light rays / 非常干净的 2D light rays 函数样本 | 已深读，建议二次审计（reviewed_visual_and_code_light_rays_2d） | 一个非常干净的 2D light rays 函数样本。它适合用作后处理层或背景层：给定光源位置、主方向、seed 和速度，就能产生可动画的斜向光束。 | [doc](../../../01-深读源文档/逐篇分析/lljGDt-Light_rays.md) |
| #975 Auroras / 全程序极光 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_thin_aurora_volume_quality） | 一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。 | [doc](../../../01-深读源文档/逐篇分析/XtGGRt-Auroras.md) |

### 横向比较顺序

- 发光场、黑体色与能量线：5 个。先读 #128 Electro / 横向电弧 glow shader、#225 Electric Eel Universe / 圆柱坐标电弧光轨 shader、#205 Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader，比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。
- SDF 表面查询与光线步进：5 个。先读 #870 sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader、#34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader、#102 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 密度场采样与体积积分：2 个。先读 #975 Auroras / 全程序极光 shader、#900 jetstream / 圆柱壳体积云隧道 shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- 空间折叠与分形距离估计：2 个。先读 #684 Liberation of the True Self / 反射式分形结构 raymarch shader、#729 Bubble rings / 用 stereographic projection 渲染 4...，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- Hash、噪声与多频程序信号：2 个。先读 #726 Waveform [315] / 极短的霓虹波形 raymarch、#706 Storm in a teacup / 单 pass 微缩 SDF 场景，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #355 Light rays / 非常干净的 2D light rays 函数样本 | 已深读，建议二次审计（reviewed_visual_and_code_light_rays_2d） | 一个非常干净的 2D light rays 函数样本。它适合用作后处理层或背景层：给定光源位置、主方向、seed 和速度，就能产生可动画的斜向光束。 | [doc](../../../01-深读源文档/逐篇分析/lljGDt-Light_rays.md) |
| #706 Storm in a teacup / 单 pass 微缩 SDF 场景 | 已深读，建议二次审计（reviewed_visual_and_code_teacup_sdf_cloud_sea_micro_scene_deep） | Storm in a teacup 是一个单 pass 微缩 SDF 场景：茶杯/碟子、杯中程序海面、小飞机、体积云和闪电 glow 都在同一个 map 中组织。它的亮点不是某一个公式，而是场景工程取舍：硬物体直接 raymarch，云命… | [doc](../../../01-深读源文档/逐篇分析/tsVcWt-Storm_in_a_teacup.md) |

本章学习目标：用曲线邻近度、程序电弧、分层光带和 glow 载荷制造细长自发光现象。

## 本章技术分布

- Shader 数量：23
- 难度范围：1-5
- 角色结构：核心 10，案例 6，进阶 3，参考 2，教程 2
- 预览能力：完整可预览 22，视觉可预览 1
- 整理质量：初次深读 23，二次复查 21，二次审计候选 19

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 扭曲、弯曲、位移与非严格距离场 | 6 |
| Sphere Tracing、命中条件与法线估计 | 4 |
| 波面、海洋、水滴与水面光学 | 3 |
| 距离倒数、Glow 与二维发光轮廓 | 3 |
| 曝光、Tone Mapping、Gamma 与调色 | 3 |
| 性能预算、压缩表达与 Demoscene | 3 |
| 火焰、等离子与燃烧密度场 | 2 |
| 平铺、极坐标、对称与重复图案 | 2 |
| 体积受光、阴影密度与发光载荷 | 2 |
| 线段、Bezier、曲线距离与描边 | 2 |
| 星空、星云、行星与弯曲射线路径 | 2 |
| 云、烟、雾的多尺度密度场 | 2 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 发光场、黑体色与能量线（5）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 扭曲、弯曲、位移与非严格距离场、曝光、Tone Mapping、Gamma 与调色、距离倒数、Glow 与二维发光轮廓。 本章目标仍然是：用曲线邻近度、程序电弧、分层光带和 glow 载荷制造细长自发光现象。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #128 Electro / 横向电弧 glow shader | 2 | 教程 | 先定义一条基准线，再用噪声扰动线的位置，比直接画整屏噪声更可控。；abs(noiseOffset + uv.y) 可以快速得到到曲线的距离。；横向 envelope 控制扰动强度… |
| #225 Electric Eel Universe / 圆柱坐标电弧光轨 shader | 2 | 案例 | 光轨可以画在解析圆柱表面，而不必用粒子。；atan 展开圆柱角度后，可以像 2D 纹理一样画曲线。；mod1 角度重复适合生成大量径向/环绕结构。；反平方距离亮度能快速得到细线强… |
| #205 Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader | 3 | 核心 | 沿 z 定义路径函数 P(z)，相机和场景中心可共享同一轨迹。；在 SDF 中根据到发光物的距离累加全局 light，可以快速做 volumetric glow。；反射方向再 m… |
| #237 AI not included / CC0 的霓虹心形 shader | 3 | 核心 | 2D SDF 可以转换成 height field，再用差分法线做立体徽章。；将距离场作为 lightning offset，可让电弧自然贴合轮廓。；tanh 近似能把距离到高度… |
| #777 LIGHTNING / 雷暴体积云 shader | 5 | 参考 | 闪电可以用沿高度变化的 1D fbm 偏移 cylinder，比直接画折线更容易参与 SDF march。；体积云内部光源不必真实求全局照明，按 bolt 落点和随机源位置加入局… |

### SDF 表面查询与光线步进（5）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 Sphere Tracing、命中条件与法线估计、SDF 基元与距离函数语义、材质载荷、对象装配与复杂 Map 查询。 本章目标仍然是：用曲线邻近度、程序电弧、分层光带和 glow 载荷制造细长自发光现象。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #870 sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader | 2 | 案例 | 参数曲线可以直接转成距离函数，适合教学“函数图像到 SDF”的转换。；宏虽然压缩，但这里清楚表达了 rotate、wave、point 三层结构。；对数学可视化类 shader，… |
| #34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader | 2 | 核心 | Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。；Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 glow。；中心差分法线足够支撑小型 SDF demo… |
| #102 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体 | 4 | 核心 | 多面体 folding 可以同时提供形体对称性和稳定的 face ID 调色。；在 raymarch 过程中累积接近表面的 glow，可把硬表面变成半透明霓虹壳。；pTwistI… |
| #603 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面 | 4 | 核心 | Raymarch 重复 hex 网格时要同时检查错位候选 cell，否则容易跨 cell 漏检。；发光对象可以作为距离场的一部分，同时输出材质 id 给 glow 累积和表面着色… |
| #446 Flux Core / CC0 的科幻能量核心 raymarch shader | 4 | 核心 | 对数螺旋空间重映射能把普通环壳变成强烈的旋涡/能源核心结构。；在 SDF 中同时累积多组 glow，可把几何接近程度转成发光层。；三轴圆柱挖空加重复缩放，是制造机械分形孔洞的有效… |

### 密度场采样与体积积分（2）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 波面、海洋、水滴与水面光学、火焰、等离子与燃烧密度场、体积受光、阴影密度与发光载荷。 本章目标仍然是：用曲线邻近度、程序电弧、分层光带和 glow 载荷制造细长自发光现象。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #975 Auroras / 全程序极光 shader | 3 | 核心 | 极光要保持薄帘幕感，不能按普通烟云团处理。；大范围 volume 可以先用低频结构确定形状，再叠细节。；水面反射和星空能显著强化场景完整度。 |
| #900 jetstream / 圆柱壳体积云隧道 shader | 4 | 核心 | 管状/喷流类体积效果可以在圆柱壳上采样密度，而不是在完整 3D 空间均匀步进。；多层半径采样能用较少步数给出厚云带的纵深。；屏幕空间 drop 可作为廉价镜头水滴或折射扰动层。；… |

### 空间折叠与分形距离估计（2）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 光学界面、折射、Fresnel 与全反射、火焰、等离子与燃烧密度场、曝光、Tone Mapping、Gamma 与调色。 本章目标仍然是：用曲线邻近度、程序电弧、分层光带和 glow 载荷制造细长自发光现象。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #684 Liberation of the True Self / 反射式分形结构 raymarch shader | 4 | 进阶 | 折叠分形核可与显式 SDF 基元混合，得到既有有机细节又有机械结构的形体。；march 时对负距离命中做反射，可以制造类似多次反弹/内部折射的视觉。；随机抖动距离步长能产生颗粒感… |
| #729 Bubble rings / 用 stereographic projection 渲染 4... | 4 | 进阶 | 4D 几何可以通过 inverse stereographic projection 映射到 3D raymarch 空间。；投影后的距离要用投影缩放因子修正，否则步长和厚度会失… |

### Hash、噪声与多频程序信号（2）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 波面、海洋、水滴与水面光学、镜像、极坐标折叠与万花筒对称、音频纹理、频谱分析与音画映射。 本章目标仍然是：用曲线邻近度、程序电弧、分层光带和 glow 载荷制造细长自发光现象。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #726 Waveform [315] / 极短的霓虹波形 raymarch | 2 | 案例 | 用倍频正弦叠加快速生成音频波形或电流线感的曲线。；镜像折叠坐标后改变步长权重，可以用很少代码做出倒影柔化。；cos(vec4 phase) 调色适合生成连续循环的多色霓虹。；若要… |
| #706 Storm in a teacup / 单 pass 微缩 SDF 场景 | 3 | 核心 | 混合硬表面和体积物时，isCloud 这类命中类型标志很有用。；容器内水面可用 max(surface, containerInner) 裁切。；体积云可以先用 SDF 外壳定位… |

### 坐标、时间与直接着色（2）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 字形寻址、位图数据与 Shader 排版、距离倒数、Glow 与二维发光轮廓、扭曲、弯曲、位移与非严格距离场。 本章目标仍然是：用曲线邻近度、程序电弧、分层光带和 glow 载荷制造细长自发光现象。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #578 Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader | 1 | 案例 | 同心环可用 abs(length(coord)*scale；index) 做便宜衰减。；角度余弦裁剪能把完整 ring 变成分段 arc。；矩阵预变换比复杂相机更适合短码制造倾斜… |
| #1000 Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader | 4 | 案例 | 亮线不一定要显式画线，可以来自距离/三角函数分母的尖峰。；累积颜色参与下一步坐标扰动，会让画面更有反馈感。；最后做亮度压缩，能让强高光和雾化背景同时存在。；短 shader 的变… |

## 案例详解

### #777 LIGHTNING / 雷暴体积云 shader

- 原站：https://www.shadertoy.com/view/WscyWB
- 深读：[doc](../../../01-深读源文档/逐篇分析/WscyWB-LIGHTNING.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue_lightning_cloud）
- 技术标签：云、烟、雾的多尺度密度场、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个雷暴体积云 shader。它用噪声扭曲的 capped cylinder 表示闪电主干，用 glow raymarch 累积电光，再在 anvil cloud 体积 raymarch 中加入雷击出口点和内部闪光照明。

**做法拆解**

### Pass 与数据流 | 阶段 | 源码文件 | 作用 | 这里真正保存的状态 | |---|---|---|---| | 相机状态表 | buffer_a.glsl | 只写前四个 texel，记录鼠标方向、相机位置、分辨率变化和按下状态 | 这是一张跨帧小型状态表，不是把上一帧画面拿来做视觉反馈。 | | 雷暴主渲染 | image.glsl | 生成闪电 SDF/glow、雷云密度、云内闪光、天空与 tone map | 从 Buffer A 取稳定相机；从蓝噪声纹理获得体积采样起点偏移。 | 这条案例的阅读入口是 Buffer A 的 4 个状态 texel -> Image.mainImage -> getSDF / distanceToScene -> mainRay -> clouds / lightRay。它属于火焰/闪电分类，是因为“随时间生成并在三维空间传播的发光电弧”是核心；云是让电弧有尺度、遮挡和云内照明的承接介质，而不是分类主体。 ### 核心函数与带注释代码 getSDF(p) 把每一条闪电当作一根由 fBM 扭曲的 capped cylinder。每条 bolt 先由时间窗口和 hash 决定是否出现，再计算从云底向下的 progress，最后用随高度变化的 x/z 偏移弯折圆柱。这里没有把随机折线直接画在屏幕上，所以它能进入 raymarch，也能和云层建立前后关系。 distanceToScene() 刻意把 SDF 步长减半，因为扭曲后的圆柱不再是严格距离场： 这段同时产出两种信息：depth 是几何命中距离，glow 是沿视线累积的电光。后者没有深度，因此 mainIma…

**独特亮点**

闪电可以用沿高度变化的 1D fbm 偏移 cylinder，比直接画折线更容易参与 SDF march。；体积云内部光源不必真实求全局照明，按 bolt 落点和随机源位置加入局部衰减即可产生闪光感。；蓝噪声加时间 golden-ratio offset 能降低低步数体积采样的条带。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#900 jetstream / 圆柱壳体积云隧道 shader、#102 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体、#231 Shield [284] / 极短的科幻 hex shield shader、#1000 Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader

**边界与注意**

- 本地预览过曝/白屏，当前样本不能证明最终视觉。
- 雷击是强时间窗口事件，截图时刻和 buffer 初始化都会显著影响能否看到主体。

### #832 The Popular Shader / demoscene 风格的机器人舞台 shader

- 原站：https://www.shadertoy.com/view/XdB3Dw
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdB3Dw-The_Popular_Shader.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：性能预算、压缩表达与 Demoscene、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 demoscene 风格的机器人舞台 shader。它把 IK 行走机器人 SDF、解析 disco 房间、彩色方格纹理和反射组合在单 pass 中，生成高速霓虹走廊。

**做法拆解**

### 当前代码阅读 单 Image pass。机器人是 SDF 组合：capsuleDist 画腿和手臂，boxDist 画躯干，sphereDist 画头，smin 做软连接。solve 是二维两段骨骼 IK，给定脚/手目标和两段长度求膝/肘位置。pyramid、circ 和 time*wc_scale 驱动行走周期，生成两条腿和两只手臂的摆动。 robot(ro,rd) 设置骨骼点后做 15 步 sphere tracing，返回机器人命中距离。房间不是 SDF，而是解析 ray/box/slab 和 ray/circle 交。room 计算当前 ray 命中的墙面、地面或柱体，并用 squaresTex、squaresColours 生成彩色方格灯墙；还会给反射方向再次采样 room，用于墙面/机器人反光。 scene 构建旋转相机和向前滚动的走廊，先求机器人命中，再求房间命中。如果机器人在房间前方，就用机器人法线和反射房间颜色着色；否则直接用房间颜色加二次反射。最后叠加随屏幕位置和时间变化的霓虹光带。主函数设置 bob、scroll、uv，调用 scene 后加 vignette。 ### 教学拆解建议 - 标签建议：SDF character、two-bone IK、hybrid intersection、disco room、procedural reflection、demoscene robot。 - 手册中建议对比 robot SDF 管线和 room analytic intersection 管线。 - 可补充说明反射是二次房间采样近似，不是完整递归路径追踪。 ### 学习拆解与改写 主学习…

**独特亮点**

两段 IK 可以很低成本地给 SDF 角色做周期步行动画。；场景不必全部 raymarch：角色用 SDF，房间用解析交点，能显著省步数。；反射可通过二次调用房间采样近似实现，尤其适合高亮图案环境。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#231 Shield [284] / 极短的科幻 hex shield shader、#1000 Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader、#777 LIGHTNING / 雷暴体积云 shader、#102 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体

**边界与注意**

- 机器人结构绑定当前骨骼和比例，不是通用角色系统。
- 注释提到 mosaic/faceted 效果因编译成本被禁用，最终版本少了一层原计划细节。

### #83 Aurora Explorer [re] / 交互式体积分形探索 shader

- 原站：https://www.shadertoy.com/view/4dtSzX
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dtSzX-Aurora_Explorer_re_.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_interactive_volumetric_fractal_camera）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期、鼠标、键盘与交互状态
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

Aurora Explorer [re] 是一个交互式体积分形探索 shader。Buffer A 保存相机位置、速度、旋转和鼠标状态；Image pass 读取这些状态后，对 map / ROSA 定义的彩色体积场做 raymarch，并在地面、反射球体和远景中混合高饱和辉光。

**做法拆解**

### 当前代码阅读 代码结构初判为 self-feedback buffer + image，复杂度为 medium。 主要技术归类为：raymarching: volumetric raymarching；sdf-distance-field: scene collision / ground hit；fractal-iteration: map / ROSA field；volumetric-rendering: additive aurora/plasma accumulation；temporal-feedback: camera state buffer；interaction: keyboard/mouse flight controls；texture-sampling: ground/detail textures。 - GLSL 行数：336 - GLSL 字节数：11053 - 主要函数名：ROSA, csqr, getAcceleration, getValue, linearAngle, mainImage, map, raymarch, rotateXY, traceScene, vRotateY - bufferReads: 0 - textureSamples: 12 - loops: 2 - noiseMentions: 1 - raymarchMentions: 2 - sdfMentions: 5 - lightingMentions: 10 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | O…

**独特亮点**

用上一帧 buffer 保存相机位置、速度、旋转和鼠标状态，搭出 shader 内飞行控制器。；用固定 texel 作为状态槽位，比把相机状态散落在全屏像素里更容易调试。；用体积 raymarch 叠加彩色密度场，再用地面与反射球体提供尺度参照。；将键盘加速度、最大速度和摩擦分开，可以让 shader 内自由飞行更稳定。；高饱和抽象体积需要实体参照物，否则画面容易失去空间尺度。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#603 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面、#777 LIGHTNING / 雷暴体积云 shader、#729 Bubble rings / 用 stereographic projection 渲染 4...、#237 AI not included / CC0 的霓虹心形 shader

**边界与注意**

- 默认静帧不能代表完整效果，作者也提示至少观察约 1 分钟；教学预览应录制键鼠移动后的体积场变化。
- Buffer A 是相机状态机，不是流体、粒子或物理反馈；不要把 self-feedback 结构误读成模拟系统。
- raytrace 原始标签更接近碰撞/反射求交描述，不代表随机路径追踪或多 bounce path tracer。

### #128 Electro / 横向电弧 glow shader

- 原站：https://www.shadertoy.com/view/4scGWj
- 深读：[doc](../../../01-深读源文档/逐篇分析/4scGWj-Electro.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、线段、Bezier、曲线距离与描边、距离倒数、Glow 与二维发光轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Electro 是一个横向电弧 glow shader。它用 3D simplex fBM 生成随时间变化的线条扰动，把像素到噪声中心线的距离转成 glow falloff，再用高次颜色压缩得到紫色电流高光。适合学习闪电、电流、能量束和 UI 能量线的低成本做法。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。源码包含 3D simplex noise 实现和一个四层加权 noise(vec3)，第三维使用 iTime*0.4 让电弧沿时间变化。 mainImage 先把屏幕坐标归一化到 uv 和 p。p3 = vec3(p, iTime*0.4) 进入噪声，intensity = noise(p3*12.0+12.0) 作为电弧位移。t = clamp((uv.x * -uv.x * 0.16) + 0.15, 0., 1.) 给画面中心附近一个横向 envelope，y = abs(intensity * -t + uv.y) 计算当前像素到被噪声扰动后的电弧中心线距离。 g = pow(y, 0.2) 把距离压成很宽的 falloff，随后用紫白色 col 做 col = col * -g + col，再连续平方两次。这会让中心线变得非常亮，远处快速变暗，同时保留柔和辉光。 ### 教学拆解建议 - 做一张“基准线 -> 噪声偏移 -> 距离 -> glow”的流程示意。 - 和 GLOW TUTORIAL 对比点光源 glow，与 Buffer pass bloom 对比后处理 bloom。 - 后续可记录如何添加分叉和端点交互，让它从单线电弧扩展为闪电系统。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。 学习说明： Electro 是一个横向电弧 glow shad…

**独特亮点**

先定义一条基准线，再用噪声扰动线的位置，比直接画整屏噪声更可控。；abs(noiseOffset + uv.y) 可以快速得到到曲线的距离。；横向 envelope 控制扰动强度，能让电弧中心更活跃、两端更平稳。；对颜色连续平方能制造强中心高光和柔和 glow，但要注意过曝。；旧 fixed-function/ARB fragment demo 可以翻译成现代 GLSL，保留“turbulence + glow falloff”的结构。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#578 Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader、#446 Flux Core / CC0 的科幻能量核心 raymarch shader、#237 AI not included / CC0 的霓虹心形 shader、#225 Electric Eel Universe / 圆柱坐标电弧光轨 shader

**边界与注意**

- 电弧只有一条主线，没有分叉、打击点或场景交互。
- 使用的 simplex noise 片段带 CC BY-NC-SA 3.0 限制，后续复用要保留 attribution 并注意非商业/同协议要求。
- 亮度控制偏经验化，不是物理发光或 bloom pipeline。

### #237 AI not included / CC0 的霓虹心形 shader

- 原站：https://www.shadertoy.com/view/ctd3Rl
- 深读：[doc](../../../01-深读源文档/逐篇分析/ctd3Rl-AI_not_included.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0）
- 技术标签：曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的霓虹心形 shader。它把 2D heart SDF 转为高度场做伪 3D 法线照明，并用沿 SDF 边缘的 fbm 倒数场生成彩色闪电，最后用 ACES 近似压高光。

**做法拆解**

### 当前代码阅读 单 Image pass，源码标注 CC0。主体心形来自 IQ 的 2D heart SDF，df(p) 把坐标缩放和平移后调用 heart，hf(p) 则把距离转换成高度：h=tanh_approx(-20*d)，再按中心距离压低并用 pmin(h,0) 做平滑截断。nf(p) 对 height field 做差分，得到用于 2.5D 心形照明的法线。 effect(p,pp) 是最终合成。它计算心形距离、height、normal、固定 light position 和 eye ray，得到漫反射色 dbcol、specular sbcol。心形内部用 smoothstep(0,-aa,d) 从背景电弧混入实体心形材质，边缘用 abs(d+0.01)-0.01 混入更亮的 fbcol，形成描边发光。 电弧由 lightning(pos, pp, offset) 生成。函数用 simplex noise/fbm 构造两套随时间移动的标量场，然后通过 offset*glow/divf(...) 的倒数距离形式产生亮线。offset 来自心形 SDF 距离，因此电弧会贴近心形边缘。三次循环叠加不同相位颜色，形成彩色闪电。 最后通过 aces_approx tone mapping 和 sqrt gamma 输出，防止电弧过曝完全裁白。 ### 教学拆解建议 - 标签建议：2D SDF logo、height field normal、neon lightning、ACES tone mapping、CC0。 - 手册中建议画出 heart SDF -> height -> normal -> m…

**独特亮点**

2D SDF 可以转换成 height field，再用差分法线做立体徽章。；将距离场作为 lightning offset，可让电弧自然贴合轮廓。；tanh 近似能把距离到高度的映射压在稳定范围。；强发光图案建议加 tone mapping，再做 gamma。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#225 Electric Eel Universe / 圆柱坐标电弧光轨 shader、#446 Flux Core / CC0 的科幻能量核心 raymarch shader、#900 jetstream / 圆柱壳体积云隧道 shader、#231 Shield [284] / 极短的科幻 hex shield shader

**边界与注意**

- 心形只是 2.5D height field，不是真正可旋转 3D 模型。
- 闪电来自噪声等值线，缺少真实分叉拓扑控制。
- 作者自嘲式标题不是功能标记，分类时应按 2D SDF / neon lightning 处理。

### #240 For the neon style enjoyers / 程序化 synthwave 霓虹场景

- 原站：https://www.shadertoy.com/view/ddcGW8
- 深读：[doc](../../../01-深读源文档/逐篇分析/ddcGW8-For_the_neon_style_enjoyers.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0）
- 技术标签：星空、星云、行星与弯曲射线路径、二维 SDF 基元、布尔组合与轮廓、镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个程序化 synthwave 霓虹场景。它用 ray-plane/ray-sphere/SDF 组合三角框、玻璃球、网格地面、分形行星和远山，并通过地面反射把霓虹元素串成完整画面。

**做法拆解**

### 当前代码阅读 单 Image pass。虽然 metadata 有 musicstream 输入，当前源码没有实际采样音频通道，画面主要由程序化 SDF、噪声和反射组合出来。 基础工具很完整：包含 HSV/RGB、ACES、sRGB、mod1/mod2、ray-plane、ray-sphere、三角形/盒子/线段 2D SDF、hash 和 value noise。skyRender 负责背景渐变、太阳方向 glow 和远景平面光晕。 远处的行星由 outerSkyRender 生成。它先对大球求交，再用 cityOfKali 在球面坐标上做 Kali fractal 风格的 2D 迭代，得到类似霓虹城市纹理的表面；环带则通过另一个平面求交补充。 中间的三角框来自 triRender：射线与 z=2 的平面相交后，用等边三角形 SDF 判断边缘距离。三角内部调用 sphereEffect，球体材质带 Fresnel、反射和双光源高光，边缘再叠加强烈的霓虹 glow。 地面由 groundRender 处理，mod2 生成网格单元，随后沿反射方向重新采样天空、山脉和三角区域，形成湿润或镜面地面的 synthwave 效果。mountainRender 用低频和高频 fbm 组合山脊线，再用线段距离做粉色边光。 ### 教学拆解建议 - 与 Hexagone 对照：两者都用 neon，但一个是图案网格，一个是分层场景。 - 前端能力提示应标记 musicstream 未采样，默认视觉不依赖音频。 - 前端源码重点跳转 cityOfKali()、triRender()、groundRender()、render(…

**独特亮点**

霓虹风格可以先用几何 SDF 定义轮廓，再用距离场反向生成 glow。；平面反射不一定要物理准确，重复调用远景渲染函数就能得到足够可信的镜面地面。；Kali fractal 适合做“远看像城市灯光”的高密度发光纹理。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#975 Auroras / 全程序极光 shader、#237 AI not included / CC0 的霓虹心形 shader、#446 Flux Core / CC0 的科幻能量核心 raymarch shader、#706 Storm in a teacup / 单 pass 微缩 SDF 场景

**边界与注意**

- 音频输入没有在当前代码路径中使用，实际不是音频响应 shader。
- 场景由多个 2D/解析求交拼接，缺少统一的真实 3D 遮挡体系。

### #355 Light rays / 非常干净的 2D light rays 函数样本

- 原站：https://www.shadertoy.com/view/lljGDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/lljGDt-Light_rays.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_light_rays_2d）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个非常干净的 2D light rays 函数样本。它适合用作后处理层或背景层：给定光源位置、主方向、seed 和速度，就能产生可动画的斜向光束。

**做法拆解**

### 当前代码阅读 这是单 Image pass，无外部输入。核心函数 rayStrength(raySource, rayRefDirection, coord, seedA, seedB, speed) 只基于屏幕坐标计算光束强度。 函数先计算片元相对光源的方向 sourceToCoord，再取该方向与参考方向的夹角余弦 cosAngle。两组 sin() 和 cos() 使用不同 seed 与时间速度，生成沿角度变化的亮暗条纹。最后乘以距离衰减，让离光源较远处光束变弱。 mainImage() 设置两组屏幕外光源：一个在右下方偏外，另一个更低更远。两组光束分别乘以 0.5 和 0.4 合成，再根据 coord.y 做自上而下的亮度衰减，并将 RGB 调成蓝绿色，模拟水深或雾气吸收。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | ### 教学拆解建议 - 前端主题补充 2d-godray, screen-space-light-rays, water-light。 - 与 volumetric cloud 和后处理条目建立交叉引用。 - 可把 rayStrength() 抽成可复用代码片段。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：云、雾、烟与体积积分、2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。 学习说明…

**独特亮点**

用方向夹角的正弦/余弦调制可以快速生成光束条纹。；两组不同 seed 的光束叠加，比单组更自然。；只按屏幕 y 做蓝绿色衰减，就能获得水下或雾中深度感。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#237 AI not included / CC0 的霓虹心形 shader、#706 Storm in a teacup / 单 pass 微缩 SDF 场景、#128 Electro / 横向电弧 glow shader、#975 Auroras / 全程序极光 shader

**边界与注意**

- 没有遮挡采样，因此光束不会被物体切断。
- 只适合背景或后处理，不能替代真实 volumetric lighting。
- 光源和方向都是硬编码，需要外部场景时应参数化。

### #975 Auroras / 全程序极光 shader

- 原站：https://www.shadertoy.com/view/XtGGRt
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtGGRt-Auroras.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_thin_aurora_volume_quality）
- 技术标签：波面、海洋、水滴与水面光学、火焰、等离子与燃烧密度场、星空、星云、行星与弯曲射线路径
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。

**做法拆解**

### Pass 与数据流 这条是单 Image pass，没有外部纹理、buffer 或模型输入。数据流很短，但每一步承担明确的画面职责： fragCoord -> 相机 ray -> triNoise2d 生成薄帘密度 -> aurora 沿 ray 叠加颜色/alpha -> bg + stars 承接天空 -> 下半屏镜像 ray 生成水面倒影 -> fragColor。 它被放进“极光与能量线”而不是普通云雾，是因为密度并不描述一个厚云团。aurora() 用大量低 alpha 层形成远景光幕，核心假设是“长、薄、竖向拉伸、可透视”，这和火焰的局部包围体以及雷云的高遮挡密度是三种不同的自然能量表示。 ### 核心函数与带注释代码 条带的基础不是 Perlin fBM，而是三角波。tri() 把连续坐标折成锯齿状亮暗带，tri2() 让 x/y 相互影响；triNoise2d() 则在五层循环里不断扭转、缩放、反馈坐标： rz 越大，最后倒数越小，因此它把多层三角波的高频累积压成稀疏而断裂的亮丝；clamp(..., .55) 直接限制密度上限，防止极光变成实心云。这里应把它理解为“为特定视觉形态设计的信号发生器”，而不是通用噪声函数。 aurora(ro, rd) 每次沿 ray 取 50 个位置。采样位置不是固定等距，pow(i, 1.4) 让远处步幅更大，of 用像素 hash 加微小抖动，避免条带在低采样下齐步出现： avgCol = mix(avgCol, col2, .5) 先把相邻层颜色平滑，再以指数权重累积。因此画面中的透明感不是一次 alpha blend 的结果，而是多个稀薄发光层的累计…

**独特亮点**

极光要保持薄帘幕感，不能按普通烟云团处理。；大范围 volume 可以先用低频结构确定形状，再叠细节。；水面反射和星空能显著强化场景完整度。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#706 Storm in a teacup / 单 pass 微缩 SDF 场景、#240 For the neon style enjoyers / 程序化 synthwave 霓虹场景、#900 jetstream / 圆柱壳体积云隧道 shader、#729 Bubble rings / 用 stereographic projection 渲染 4...

**边界与注意**

- 非物理模拟，颜色和形态主要靠风格化参数。
- 适合远景天空，不适合近距离体积穿行。

### #102 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体

- 原站：https://www.shadertoy.com/view/4lGyW1
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lGyW1-Shaderdough_fairy.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个二十面体折叠和扭曲生成的霓虹抽象体。它把空间折叠到 inflated icosahedron 的对称域，按最近 face/vertex 分配光谱颜色，再围绕顶点扭曲并做循环重复，raymarch 时累积接近表面的发光颜色，形成像透明彩色橡皮泥的精灵形态。

**做法拆解**

### 当前代码阅读 这是单 pass raymarch/glow 作品，变体来自作者自己的 Shaderdough 系列。它使用 HG_SDF 的空间折叠工具、IQ palette、knighty 的 icosahedron folding 思路。核心几何是一个 inflated icosahedron：initIcosahedron 设置折叠平面，icosahedronIndex/icosahedronVertex 用二十面体区域决定最近顶点和 face index，pTwistIcosahedron 围绕最近顶点对空间做扭曲。 model 先旋转坐标、设定 twist center，再对二十面体做 twist 和无缝循环的 polar repetition。fInflatedIcosahedron 返回距离和由 face index 映射出的 spectrum 颜色。主循环不做传统表面命中材质，而是 raymarch 时每步根据 h 与阈值的接近程度累积 m.colour * pow(max(0, .02-h), 10)，因此产生彩色半透明壳层和霓虹 glow。 ### 教学拆解建议 - 标签建议：二十面体折叠、face ID 调色、顶点扭曲、透明壳层、glow accumulation、Shaderdough。 - 教学中应把 face index -> color 和 distance -> glow density 两条线分开讲。 - 可与 orbit trap 材质、folding fractal、near-surface accumulation 互相索引。 ### 学习拆解与改写 主学习章节：程序…

**独特亮点**

多面体 folding 可以同时提供形体对称性和稳定的 face ID 调色。；在 raymarch 过程中累积接近表面的 glow，可把硬表面变成半透明霓虹壳。；pTwistIcosahedron 这类“按最近顶点轴扭曲”很适合做有机化的几何对称体。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#1000 Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader、#777 LIGHTNING / 雷暴体积云 shader、#205 Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader、#34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader

**边界与注意**

- 它是抽象形体，语义分类要落在“折叠对称、neon/glow、透明橡皮泥”而非具体物体。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #446 Flux Core / CC0 的科幻能量核心 raymarch shader

- 原站：https://www.shadertoy.com/view/ltlSWf
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltlSWf-Flux_Core.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：卷积、模糊、Bloom 与邻域核、平铺、极坐标、对称与重复图案、Sphere Tracing、命中条件与法线估计、SDF 基元与距离函数语义、距离倒数、Glow 与二维发光轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的科幻能量核心 raymarch shader。它通过螺旋空间重映射、网格切片、三轴圆柱挖空、旋转 torus 和中心 glow 生成复杂机械结构，再用 AO、阴影、锈蚀噪声和多色补光渲染成高速穿越的能源隧道。

**做法拆解**

### 当前代码阅读 核心是 DistanceToObject(p)。它先用 mapSpiralMirror 把 yz 空间改造成对数螺旋/镜像空间，并用 animStructure 在原空间和螺旋空间之间混合。之后通过外半径和内半径切出环壳，再用 fract(p)-0.5 做 3D 网格切片和三轴圆柱挖空，形成分形/机械孔洞。 距离场中还加入了伸向中心的 radial struts、随时间脉冲的 spiral glow、旋转 wobble torus 和中心发光柱。全局 glow、glow2、glow3 在距离函数中按接近程度累积，RayTrace 命中后再估算法线、环境遮蔽、太阳阴影、锈蚀噪声纹理和红蓝补光。代码还包含非实时高质量 block renderer 选项，用于截图。 ### 教学拆解建议 - 教学书中和 Alien Core、Dynamism、Hex marching 组成“能量核心/隧道”对照。 - 可补“distance function 中累积 glow 的利弊”说明。 - 前端标签建议补 spiral-space-remap、mechanical-sdf-core、distance-glow-accumulation、cc0-template。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：核心样本。 学习说明： 一个 CC0 的科幻能量核心 raymarch …

**独特亮点**

对数螺旋空间重映射能把普通环壳变成强烈的旋涡/能源核心结构。；在 SDF 中同时累积多组 glow，可把几何接近程度转成发光层。；三轴圆柱挖空加重复缩放，是制造机械分形孔洞的有效套路。；非实时 block renderer 适合为复杂 shader 生成高质量静帧。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader、#870 sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader、#578 Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader、#237 AI not included / CC0 的霓虹心形 shader

**边界与注意**

- 源码标注 CC0。
- 距离函数有许多经验参数和全局 glow 副作用，拆解复用需要耐心整理。
- 图像高度抽象，适合作为“能量核心/隧道”素材，不适合直接表达真实机械结构。

### #706 Storm in a teacup / 单 pass 微缩 SDF 场景

- 原站：https://www.shadertoy.com/view/tsVcWt
- 深读：[doc](../../../01-深读源文档/逐篇分析/tsVcWt-Storm_in_a_teacup.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_teacup_sdf_cloud_sea_micro_scene_deep）
- 技术标签：波面、海洋、水滴与水面光学
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Storm in a teacup 是一个单 pass 微缩 SDF 场景：茶杯/碟子、杯中程序海面、小飞机、体积云和闪电 glow 都在同一个 map 中组织。它的亮点不是某一个公式，而是场景工程取舍：硬物体直接 raymarch，云命中后继续穿透并做二次密度采样，海面被杯体裁切，小飞机用低成本 box SDF 保持可读性。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部媒体依赖。源码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。 - GLSL 行数：278 - GLSL 字节数：7559 - 主要函数名：sdCup, sdSea, sdSaucer, sdCloud, sdPlane, map, getSceneColor, calcNormal, cloudNormal, calcShadow, applyLighting, cloudLighting - 关键技术：SDF scene composition、smooth min cup、procedural sea height、cloud SDF density、second pass cloud integration、small plane SDF、lightning/glow ### MarchData：距离、材质和云标志 代码用 MarchData 同时返回距离、材质颜色和 isCloud 标志。这很重要：普通物体命中就可以停止 raymarch，但云是半透明体积，需要特殊处理。 map(p) 会综合杯子、碟子、海面、飞机、地面、闪电和云，返回最近对象。 ### 茶杯和海面 sdCup 用球/碗形距离和 smooth min 构造杯壁，同时调用 sdSea 把海面限制在杯内。sdSea 用多轮正弦波和旋转坐标制造低面感波浪，最后用 max(p.y + 1 - wave * .3, bowlInner) 把水面和杯内边界结合。 这种写法把容器和内容物耦合起来：海面不会无限…

**独特亮点**

混合硬表面和体积物时，isCloud 这类命中类型标志很有用。；容器内水面可用 max(surface, containerInner) 裁切。；体积云可以先用 SDF 外壳定位，再做少量内部采样。；小型道具不必高精度，低面风格可以成为视觉选择。；微缩场景要优先保清楚轮廓和构图，不必每个系统都物理正确。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#975 Auroras / 全程序极光 shader、#900 jetstream / 圆柱壳体积云隧道 shader、#237 AI not included / CC0 的霓虹心形 shader、#355 Light rays / 非常干净的 2D light rays 函数样本

**边界与注意**

- 云是简化二次采样，不是真实体积散射。
- 海面刻意低面，不能当作真实水体参考。
- 全场景塞进一个 pass，功能边界比较紧。

### #900 jetstream / 圆柱壳体积云隧道 shader

- 原站：https://www.shadertoy.com/view/XlsGRs
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlsGRs-jetstream.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cylindrical_cloud_tunnel_raindrop_arc_quality）
- 技术标签：波面、海洋、水滴与水面光学、云、烟、雾的多尺度密度场、体积受光、阴影密度与发光载荷
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个圆柱壳体积云隧道 shader。它把射线与多层圆柱截面相交，在每层采样 fBM 云密度并累积体积光，再叠加屏幕空间水滴扰动和随机电弧，形成向旋涡核心飞行的紫蓝色 jetstream。

**做法拆解**

### 当前代码阅读 单 Image pass。主体不是普通球体云，而是一个沿 z 方向延伸的圆柱/管状密度场。densityHQ 把点转成极坐标，用高质量 fBM 生成云密度，再用到半径的距离限制在特定环带上。mainImage 中相机沿 z 方向前进，射线与多层圆柱壳相交，循环采样不同半径上的密度，累积 dacc 和一个近似光照项 lacc。 drop 是屏幕空间水滴/镜头扰动：它在 uv 上用随机小圆计算高度和高光，并把 uv 偏移一点，因此画面不是纯云，还带类似镜头上的液滴。后半段还有 arc 逻辑，在随机平面上生成短暂电弧或亮纹，让 jetstream 内部偶尔有发光裂纹。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。 学习说明： 一个圆柱壳体积云隧道 shader。它把射线与多层圆柱截面相交，在每层采样 fBM 云密度并累积体积光，再叠加屏幕空间水滴扰动和随机电弧，形成向旋涡核心飞行的紫蓝色 jetstream。 学习要点： - 主体是沿 z 方向延伸的圆柱壳云带，raycylh 先求 ray 与不同半径壳层的交点。 - density/densityHQ 把点转成极坐标，用半径到目标环带的距离约束云体，再乘 fBM 生成紫蓝云纹。 - 主循环采样约 15 个半径层，避免在完整 3D 空间均匀步进，适合喷流/管道/旋涡类体积。 - 光照用差分近似：在交点和朝移动光源偏移的位置各采一次密度，用 m…

**独特亮点**

管状/喷流类体积效果可以在圆柱壳上采样密度，而不是在完整 3D 空间均匀步进。；多层半径采样能用较少步数给出厚云带的纵深。；屏幕空间 drop 可作为廉价镜头水滴或折射扰动层。；随机平面电弧适合给体积云增加瞬时能量感。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#706 Storm in a teacup / 单 pass 微缩 SDF 场景、#777 LIGHTNING / 雷暴体积云 shader、#975 Auroras / 全程序极光 shader、#237 AI not included / CC0 的霓虹心形 shader

**边界与注意**

- 视觉是风格化 jetstream，不是严格流体模拟。
- 云密度、光照和相机运动都集中在单个 mainImage，参数解耦度较低。
- 本地截图只是一帧，无法体现电弧和镜头水滴的时间变化。

### #205 Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader

- 原站：https://www.shadertoy.com/view/7cjGRR
- 深读：[doc](../../../01-深读源文档/逐篇分析/7cjGRR-Blue_Red_Shiny_2.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简霓虹隧道 raymarch shader。它沿弯曲路径飞行，在周期盒状隧道中放置两条发光曲线，用全局光累积和一次反射 march 生成强烈红蓝高光。

**做法拆解**

### 当前代码阅读 单 Image pass。P(z) 定义沿 z 方向前进的相机路径和隧道中心线，x/y 由多组 cos 组成。map 同时评估三类结构：boxen 生成周期盒状背景，tun 限制出隧道墙面，两条 sin(p.z) 变化的红/蓝曲线作为发光电缆。全局 lights 在距离红蓝线很近时累加强光。 主循环 march 100 步，按 map(p)*.8 前进，并把 lights + 1/max(s,.01) 加到输出中，形成强烈体积发光感。命中后用四面体差分算 normal，再按 dot(n,-D) 做视线方向漫反射。随后再沿反射方向 march 50 步，把第二轮发光叠回原色，制造高反射金属隧道效果。 最终用 tanh 和随距离增长的指数颜色权重压缩超高亮度，红通道和蓝通道被拉开，形成标题里的 blue/red shiny。 ### 教学拆解建议 - 拆一个无副作用版本，把 distance 和 glow contribution 分开讲。 - 和 Tunnel Cable 对照：两者都是路径隧道，但一个重霓虹反射，一个重噪声洞壁和条带。 - 记录 tanh 曝光压缩和红蓝通道权重如何决定最终色彩。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体。难度 3，定位：核心样本。 学习说明： 一个极简霓虹隧道 raymarch shader。它沿弯曲路径飞行，在周期盒状隧道中放置两条发光曲线，用全局光累积和一次反射 march 生成…

**独特亮点**

沿 z 定义路径函数 P(z)，相机和场景中心可共享同一轨迹。；在 SDF 中根据到发光物的距离累加全局 light，可以快速做 volumetric glow。；反射方向再 march 一次，能用很少代码增加金属隧道质感。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#102 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体、#777 LIGHTNING / 雷暴体积云 shader、#231 Shield [284] / 极短的科幻 hex shield shader、#1000 Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader

**边界与注意**

- lights 是全局副作用，法线采样和反射 march 会重复改写，扩展时要小心。
- 亮度主要靠经验公式和 tanh，不具备物理能量守恒。
- 隧道结构是视觉幻觉式的重复场，几何尺度和曝光绑定很紧。

### #603 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面

- 原站：https://www.shadertoy.com/view/MsVfz1
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsVfz1-Neon_Lit_Hexagons.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：4 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hex_sdf_neon_glow_hardsurface_quality）
- 技术标签：Soft Shadow 与方向可见度步进、材质载荷、对象装配与复杂 Map 查询、差分凹凸、Triplanar 与无 UV 纹理投影、Truchet、六边形与结构化格网
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个实时 raymarch 的霓虹六边形科幻地面。它用重复 hex cell 生成不同高度的金属柱体和嵌入式发光薄层，在主 raymarch 中累积发光距离场，再用软阴影、AO、纹理 bump、环境光和雾化做出低视角的赛博地面镜头。

**做法拆解**

### 当前代码阅读 单 Image pass，约 1000 行。path 给相机沿 z 方向移动时提供横向 sinusoid 路径。hex、hexPylon、sdHexagon 和 opExtrusion 构建六边形柱体；objDist 同时返回主 hex pylon 和靠近顶面的薄霓虹 slab，并通过材质 id 标记发光部分。getHex 是关键优化：它一次计算两组错位 hex 网格中心，比较邻近候选，避免 raymarch 时漏掉相邻 cell。 trace 是主 raymarch，并在每步接近发光对象时累积 glow，用便宜的体积感补足霓虹。softShadow、calcAO、texBump、envMap 和 doColor 负责金属表面、粗糙纹理、阴影和高光；作者还保留了反射 traceRef 的思路但注释掉，说明最终版本为了性能放弃了真正反射。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个实时 raymarch 的霓虹六边形科幻地面。它用重复 hex cell 生成不同高度的金属柱体和嵌入式发光薄层，在主 raymarch 中累积发光距离场，再用软阴影、AO、纹理 bump、环境光和雾化做出低视角的赛博地面镜头。 学习要点： - Raymarch 重复 hex 网格时要同时检查错位候选 cell，否则容易跨 cell 漏检。 - 发光对象可以作为距离场的一部…

**独特亮点**

Raymarch 重复 hex 网格时要同时检查错位候选 cell，否则容易跨 cell 漏检。；发光对象可以作为距离场的一部分，同时输出材质 id 给 glow 累积和表面着色使用。；对发光缝隙，廉价体积 glow 往往比真实反射更划算。；高度随机化 + 少量脏污 bump 能避免规则 hex 地面显得过于程序化。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#446 Flux Core / CC0 的科幻能量核心 raymarch shader、#83 Aurora Explorer [re] / 交互式体积分形探索 shader、#237 AI not included / CC0 的霓虹心形 shader、#900 jetstream / 圆柱壳体积云隧道 shader

**边界与注意**

- 作者明确为视觉效果牺牲了反射，霓虹不会真正照亮或反射到金属表面。
- 代码内含大量注释和可选宏，后续复用前需要裁剪。
- 它是硬表面地面/走廊范式，不适合直接迁移到自由形状几何。

### #684 Liberation of the True Self / 反射式分形结构 raymarch shader

- 原站：https://www.shadertoy.com/view/tlGfzd
- 深读：[doc](../../../01-深读源文档/逐篇分析/tlGfzd-Liberation_of_the_True_Self.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：IFS、KIFS 与固定轮数仿射折叠、Mandelbox、Mandelbulb 与分形距离估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个反射式分形结构 raymarch shader。它把多轮折叠分形核与球体、轴向管线和连杆 SDF 组合起来，射线进入负距离区域时反射继续前进，从而生成带霓虹边缘和发光核心的抽象自我释放装置。

**做法拆解**

### 当前代码阅读 de 是距离估计函数。它先随时间旋转空间，然后对 p 做多轮 abs(p)*1.3-.5 折叠和 45 度旋转，得到中心分形核 fra。随后又用一组沿 x/y/z 方向的 tube、sphere 和杆状距离构造外部结构，并把 fra 与这些结构取 min。objcol 会根据命中位置或是否命中分形核改变颜色依据。 march 不只是普通步进。每步用 de(p) 估计距离，并加入 hash 抖动；当距离变成负值时，代码计算法线并反射射线，让光线在结构内部/表面发生反弹。颜色在 march 中按距离、反射和对象颜色累积，因此截图会出现霓虹球、杆件和中心核心一起发光的复杂体积感。 ### 教学拆解建议 - 教学书中和 The Inversion Machine、Kali fractal 类条目对照，讲空间折叠和反射 march 的差异。 - 可补“负距离触发反射”作为非物理但有效的视觉技巧。 - 前端标签建议补 reflective-fractal-sdf、folded-core-assembly、negative-distance-reflection、neon-abstract-object。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线。难度 4，定位：进阶样本。 学习说明： 一个反射式分形结构 raymarch shader。它把多轮折叠分形核与球体、轴向管线和连杆 SDF 组合起来，射线进入负距离区域时反射继续前进，从而生成…

**独特亮点**

折叠分形核可与显式 SDF 基元混合，得到既有有机细节又有机械结构的形体。；march 时对负距离命中做反射，可以制造类似多次反弹/内部折射的视觉。；随机抖动距离步长能产生颗粒感，也能打散硬边。；objcol 这种全局材质标记在短代码里很实用，但后续维护性较弱。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#240 For the neon style enjoyers / 程序化 synthwave 霓虹场景、#446 Flux Core / CC0 的科幻能量核心 raymarch shader、#603 Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面、#83 Aurora Explorer [re] / 交互式体积分形探索 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 画面语义抽象，应归为 reflective fractal object / neon SDF assembly。
- 本地截图噪声较多，若要做视觉库缩略图可另取更长时间累积或更稳定帧。

### #34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader

- 原站：https://www.shadertoy.com/view/3XdXRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/3XdXRr-Just_another_cube.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：2 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计、曲线、多项式与特殊隐式面求交
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简但完整的发光圆角立方体 raymarch shader。它用高阶幂距离场塑造近似立方体，用正弦细节和距离累积制造蓝色霓虹纹路，再配合法线、反射和 glow 得到暗场中的科幻几何体。

**做法拆解**

### 当前代码阅读 核心距离函数 D(p) 非常压缩：先旋转坐标，再通过高阶幂构造接近圆角立方体/超椭球的形状，并叠加高频正弦细节。函数还维护一个全局 glow 累积量 G，让射线靠近表面但未命中时也能贡献蓝色光晕。 mainImage 是紧凑 raymarcher：从相机发射射线，迭代表面距离；命中后用中心差分估算法线，计算反射、菲涅耳、天空/地面颜色和 glow，最后用平方根做近似 gamma。代码行数很少，但把距离场、法线、反射和发光都压进一个完整效果里。 ### 教学拆解建议 - 教学书中和 glow tracer、superquadric SDF、compact shader 三类交叉引用。 - 可补“Lp norm 从球到盒”的形状示意。 - 前端标签建议补 superquadric-cube、compact-raymarcher、distance-glow、cc0-template。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：核心样本。 学习说明： 一个极简但完整的发光圆角立方体 raymarch shader。它用高阶幂距离场塑造近似立方体，用正弦细节和距离累积制造蓝色霓虹纹路，再配合法线、反射和 glow 得到暗场中的科幻几何体。 学习要点： - Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。 - Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 gl…

**独特亮点**

Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。；Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 glow。；中心差分法线足够支撑小型 SDF demo 的反射和高光。；压缩 shader 也值得拆解，因为很多技巧被塞在短表达式里。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#446 Flux Core / CC0 的科幻能量核心 raymarch shader、#729 Bubble rings / 用 stereographic projection 渲染 4...、#870 sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader、#102 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体

**边界与注意**

- 源码标注 CC0。
- 代码高度压缩，可读性不如教学版本。
- 场景只有一个主体，复用时需要重新组织相机、材质和背景。

### #225 Electric Eel Universe / 圆柱坐标电弧光轨 shader

- 原站：https://www.shadertoy.com/view/cdV3DW
- 深读：[doc](../../../01-深读源文档/逐篇分析/cdV3DW-Electric_Eel_Universe.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：2 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cylindrical_electric_light_trails_deep）
- 技术标签：曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个圆柱坐标电弧光轨 shader。它让相机沿 z 方向飞行，对每条射线和多层随机半径圆柱求交；把交点展开成 (z, angle) 坐标后，用角度重复和周期 cosine 距离场画出细长电弧；距离电弧越近亮度越高，并用随机 hue、断续门控、距离衰减和 tone mapping 叠加成高速电光宇宙。 在学习地图里，它是“程序线光源/电弧”的案例。它说明许多 sci-fi 光轨效果不一定要粒子或后处理拖尾，可以在解析几何表面上直接画距离场线条。

**做法拆解**

### 当前代码阅读 相机在 effect 中沿 z 前进： dro 再做缓慢旋转，形成偏斜飞行方向。ww/uu/vv 构成相机坐标系，color 根据屏幕点生成射线。 背景 skyColor 是一个朝向 -z 的深色渐变： 真正的电弧在 color 的循环里。循环 mm=4 层，每层使用不同的角度重复数量： mod1 把角度折叠到一个切片内，同时返回切片编号。切片编号进入 hash，得到每条电弧的半径、颜色、速度等随机参数。 每层先与一个以相机位置为底、沿 z 轴的圆柱求交： tcp2.x 是沿圆柱的 z 坐标，tcp2.y 是角度。之后再次对角度做切片重复，并按半径缩放： 这把圆柱表面展开成一个二维纹理空间。 电弧形状来自 dfcos(vec2 p,float freq)。它是一个周期 cosine 风格的距离场，会在展开坐标里生成上下摆动的曲线。主循环里： d 越小，说明射线靠近某条电弧线。颜色强度使用反平方： 离电弧越近越亮，离相机交点越远越暗。smoothstep 和 sin(...) 控制电弧沿 z 方向的断续出现，fo 控制切片边缘淡出。四层循环叠加后，形成多半径、多颜色、多速度的电光轨迹。 最后经过 ACES tone mapping 和 sRGB 转换： 这让极高亮电线不会直接爆白，保留蓝紫橙等颜色。 ### 教学拆解 建议按六步读： 1. 先读相机。ro.z 随时间前进，决定穿越感。 2. 再读 rayCylinder。电弧其实画在多个圆柱壳上。 3. 再读 mod1。角度重复把圆柱表面切成许多电弧槽。 4. 再读 dfcos。周期曲线距离场负责电线弯曲形状。 5. 再读亮度公式。1/d^2 和…

**独特亮点**

光轨可以画在解析圆柱表面，而不必用粒子。；atan 展开圆柱角度后，可以像 2D 纹理一样画曲线。；mod1 角度重复适合生成大量径向/环绕结构。；反平方距离亮度能快速得到细线强光。；Tone mapping 对高亮霓虹和电弧非常关键。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#237 AI not included / CC0 的霓虹心形 shader、#729 Bubble rings / 用 stereographic projection 渲染 4...、#128 Electro / 横向电弧 glow shader、#578 Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader

**边界与注意**

- 电弧是解析距离场线条，不是真实等离子或放电模拟。
- 没有遮挡、体积散射或真实 bloom，只靠高亮和 tone mapping。
- 圆柱几何以相机为参照，结构更像视觉特效空间而不是世界物体。

### #729 Bubble rings / 用 stereographic projection 渲染 4...

- 原站：https://www.shadertoy.com/view/WdB3Dw
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdB3Dw-Bubble_rings.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：4 / 进阶，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_4d_clifford_torus_projection）
- 技术标签：体积受光、阴影密度与发光载荷、火焰、等离子与燃烧密度场、光学界面、折射、Fresnel 与全反射、Sphere Tracing、命中条件与法线估计、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 stereographic projection 渲染 4D Clifford torus 的泡泡环 shader。它把 3D raymarch 点反投影到 4D，旋转后计算 Clifford torus 距离，再与球形边界平滑相交，配合光谱调色和 glow 形成彩虹透明环面。

**做法拆解**

### 当前代码阅读 单 Image pass，核心是“Clifford torus intersected with a sphere”。inverseStereographic 把 3D 点映射到 4D 超球坐标，并返回缩放因子 k。fTorus 在 4D 中比较 xy 与 zw 两组长度，得到 Clifford torus 的距离感；fixDistance 用 stereographic 缩放因子修正距离，使 4D 投影后的 raymarch 步长更可用。 map 先把 3D 点投影到 4D，随时间旋转 p4.zy 与 p4.xw 两个 4D 平面，再对 torus 距离取绝对值变成厚壁结构，最后用 smooth max 与 3D 球相交/裁切。主循环故意用较低步数穿过模型并累积 glow，形成透明、雾化、泡泡般的视觉。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、火焰、极光、闪电、等离子与能量线。难度 4，定位：进阶样本。 学习说明： 一个用 stereographic projection 渲染 4D Clifford torus 的泡泡环 shader。它把 3D raymarch 点反投影到 4D，旋转后计算 Clifford torus 距离，再与球形边界平滑相交，配合光谱调色和 glow 形成彩虹透明环面。 学习要点： - 这篇是 4D Clifford torus 反立体投影 + 半透明 glow 积累，不是真实液体泡环。 - …

**独特亮点**

4D 几何可以通过 inverse stereographic projection 映射到 3D raymarch 空间。；投影后的距离要用投影缩放因子修正，否则步长和厚度会失真。；厚壁 torus + 球形裁切能做出非常“泡泡”的拓扑形状。；低步数累积雾/光晕有时比精确命中更适合透明抽象物体。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader、#975 Auroras / 全程序极光 shader、#446 Flux Core / CC0 的科幻能量核心 raymarch shader、#900 jetstream / 圆柱壳体积云隧道 shader

**边界与注意**

- 数学结构比较强，普通 SDF 学习者需要先理解 stereographic projection 和 4D torus。
- 视觉是抽象拓扑泡泡，不对应真实液体泡环模拟。
- 代码没有多 pass 降噪，边缘和内部 glow 的平衡依赖固定参数。

### #231 Shield [284] / 极短的科幻 hex shield shader

- 原站：https://www.shadertoy.com/view/cltfRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/cltfRf-Shield_284_.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、性能预算、压缩表达与 Demoscene
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短的科幻 hex shield shader。它用球面坐标扭曲和错行 hex 距离场，在 100 层中累积蓝色亮度，再用 tanh tonemap 得到发散的能量盾光效。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入，主体是 284 字符左右的 code-golf 写法。循环 i 从 0 到 1，步长 .01，相当于 100 层累积。屏幕坐标 p 先按层级 i 缩放，再用 sqrt(max(1-dot(p,p),0)) 近似球面深度 z，并用它对 p 做球面扭曲。 随后 p.x = p.x/.9 + t，p.y += fract(ceil(p.x)*.5)+t*.2 让行错位，v=abs(fract(p)-.5) 得到重复 cell 局部坐标。亮度分母 abs(max(v.x*1.5+v, v+v).y-1.)+.1-i*.09 是六边形边界距离的紧凑近似。每层把 vec4(2,3,5,1)/2e3*z/d 累加，最后 tanh(O*O) 做压缩和发光。 ### 教学拆解建议 - 标签建议：code-golf、hex shield、球面 warp、多层累积、tanh tonemap、科幻护盾。 - 手册中应提供展开版伪代码，帮助读者从短表达式恢复结构。 - 可与正式 VFX shield 区分：本条是极短视觉技巧，不是可维护特效系统。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 2，定位：案例样本。 学习说明： 一个极短的科幻 hex shield shader。它用球面坐标扭曲和错行 hex 距离场，在 100 层中累积蓝色亮度，再用 tanh tonemap 得到发散的能量盾光效。 …

**独特亮点**

code-golf 光效常用多层累积替代显式体积 raymarch。；sqrt(1-dot(p,p)) 可快速给 2D 屏幕图案加球面感。；六边形网格可以通过 staggered rows 加 max 距离近似压到很短。；tanh(col*col) 是短代码里常见的高光压缩和饱和处理。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#1000 Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader、#832 The Popular Shader / demoscene 风格的机器人舞台 shader、#777 LIGHTNING / 雷暴体积云 shader、#237 AI not included / CC0 的霓虹心形 shader

**边界与注意**

- 可读性低，很多表达式同时承担坐标、距离和亮度功能。
- 没有独立的材质、相机和几何层，扩展到复杂盾牌交互需要重写。
- 字符数优化牺牲了抗锯齿和参数命名。

### #726 Waveform [315] / 极短的霓虹波形 raymarch

- 原站：https://www.shadertoy.com/view/Wcc3z2
- 深读：[doc](../../../01-深读源文档/逐篇分析/Wcc3z2-Waveform_315_.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_waveform）
- 技术标签：fBM、Ridged 与多频分形信号、音频纹理、频谱分析与音画映射、镜像、极坐标折叠与万花筒对称
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短的霓虹波形 raymarch。它不读取真实音频，而是用多频正弦在三维采样点上扰动 y 坐标，再通过镜像折叠和调色衰减做出发光声波与倒影。

**做法拆解**

### 当前代码阅读 这是一个单 Image pass 的代码高尔夫式 raymarch shader。mainImage 用 90 步循环沿视线前进，p = z * normalize(...) 构造当前采样点，随后把 p.y 做镜像折叠来得到倒影区域。 核心形状来自内部正弦倍频循环：d 从 1 开始不断翻倍，累加 cos(p*d + 2.*iTime*cos(d) + z).x / d 到 p.y 上，形成多层横向波纹。步进距离由波线附近距离、倒影柔化项和深度裁剪共同决定；颜色使用 cos(z*.5 + iTime + vec4(...)) 生成相位错开的霓虹调色，并按 1/d/z 衰减。最后 tanh(O/9e2) 做高光压缩。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 做一个音频输入版本，对比程序波形和真实频谱驱动差异。 - 拆出“波形函数、倒影距离、霓虹调色”三个独立片段，便于前端效果库调用。 - 记录它与其他 audio visualizer 条目的差异：本条是 audio-like，不是 audio-reactive。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 2，定位：案例样本。 学习说明： …

**独特亮点**

用倍频正弦叠加快速生成音频波形或电流线感的曲线。；镜像折叠坐标后改变步长权重，可以用很少代码做出倒影柔化。；cos(vec4 phase) 调色适合生成连续循环的多色霓虹。；若要改成真音频响应，可把源码中注释的 texture(iChannel0, ...) 思路接到 music/musicstream 输入。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#231 Shield [284] / 极短的科幻 hex shield shader、#237 AI not included / CC0 的霓虹心形 shader、#34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader、#870 sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader

**边界与注意**

- 当前没有实际音频输入，不能随音乐变化。
- 代码高尔夫写法变量复用很重，可读性差，适合拆解后再复用。
- 视觉主体只有一组波线，扩展成完整 UI 需要额外叠加网格、刻度或频谱层。

### #870 sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader

- 原站：https://www.shadertoy.com/view/XfXGz4
- 深读：[doc](../../../01-深读源文档/逐篇分析/XfXGz4-sincos_3d.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计、SDF 基元与距离函数语义、线段、Bezier、曲线距离与描边
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 3D sine/cosine 霓虹曲线 shader。它用宏定义两条参数曲线和端点球的距离场，通过短 raymarch 得到空间线管，再用距离振荡和通道混合生成青粉发光。

**做法拆解**

### 当前代码阅读 代码很短，主要靠三个宏。A(v) 根据鼠标或时间构造旋转矩阵，W(v) 计算当前点到 sine/cosine 空间曲线的距离，P(v) 计算端点球。主循环最多 raymarch 50 步，把相机点变换到旋转后的空间，使用 min(max(p.x+lt, W(sin)), P(sin)) 和同样的 cos 距离场合成两条曲线。 颜色来自 march 距离和两条曲线的距离 k，把蓝/粉通道交错相加，形成发光轮廓。它没有复杂照明，价值在“用三角函数直接写曲线距离场”的简洁表达。 ### 教学拆解建议 - 标签建议：参数曲线、函数可视化、曲线 SDF、霓虹发光、鼠标旋转、极简 raymarch。 - 教学练习：把 sin/cos 换成 Lissajous 或音频函数，观察距离场结构是否仍稳定。 - 需要说明：这里没有真实 bloom，发光来自颜色函数和高对比距离叠加。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：坐标系统、时间驱动与调色、2D 形状函数、mask 与抗锯齿。难度 2，定位：案例样本。 学习说明： 一个极简 3D sine/cosine 霓虹曲线 shader。它用宏定义两条参数曲线和端点球的距离场，通过短 raymarch 得到空间线管，再用距离振荡和通道混合生成青粉发光。 学习要点： - 参数曲线可以直接转成距离函数：把 p.x 当曲线参数，比较 p.yz 与 sin/cos 函数值，就得到到曲线管的近似距离。 - A 负责鼠标/时间旋转，W 负责波形管距离，P 负责端点球；三个宏…

**独特亮点**

参数曲线可以直接转成距离函数，适合教学“函数图像到 SDF”的转换。；宏虽然压缩，但这里清楚表达了 rotate、wave、point 三层结构。；对数学可视化类 shader，保留公式比保留风格标签更重要。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#446 Flux Core / CC0 的科幻能量核心 raymarch shader、#34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader、#729 Bubble rings / 用 stereographic projection 渲染 4...、#128 Electro / 横向电弧 glow shader

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 视觉依赖动画和鼠标旋转，静帧只能看到一个角度。

### #578 Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader

- 原站：https://www.shadertoy.com/view/msjXRK
- 深读：[doc](../../../01-深读源文档/逐篇分析/msjXRK-Cosmic_256_Chars_.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：字形寻址、位图数据与 Shader 排版、Shaping、阈值、Mask 与图层混合、平铺、极坐标、对称与重复图案、距离倒数、Glow 与二维发光轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 256 字符级别的彩色宇宙轨道 shader。它用坐标矩阵变换和 30 层 ring attenuation 构造倾斜圆盘，再用角度余弦截断成发光弧段，并用相位错开的 cos 生成霓虹色。

**做法拆解**

### 当前代码阅读 这个 shader 是 Xor 的短码发光圆盘实验。它把像素坐标先中心化，再乘一个 mat2(1,-1,2,2) 做倾斜/拉伸变换。循环 30 次，每次把变换后的坐标除以与屏幕尺寸和位置相关的量，得到新的局部坐标 I，然后用 abs(length(I)*80 - i) 生成同心 ring attenuation。 弧线不是完整圆：clamp(cos(atan(I.y,I.x)*ceil(i*.1)+iTime*sin(i*i)+i*i),0,.6) 只保留角度余弦为正的一段段 arc。颜色来自同一角度相位 cos(a-i+vec4(0,1,2,0))+1，不同通道错相形成彩色轨道。 ### 教学拆解建议 - 教学书中和 Accretion、Sunset、Singularity 放入短码公式分支。 - 可补“ring attenuation + angular arc clipping”的最小公式说明。 - 前端标签建议补 code-golf-arcs、orbital-disc-formula、cosine-palette。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：星空、星云、行星与宇宙尺度、2D 形状函数、mask 与抗锯齿。难度 1，定位：案例样本。 学习说明： 一个 256 字符级别的彩色宇宙轨道 shader。它用坐标矩阵变换和 30 层 ring attenuation 构造倾斜圆盘，再用角度余弦截断成发光弧段，并用相位错开的 cos 生成霓虹色。 学习要点： - 这是 c…

**独特亮点**

同心环可用 abs(length(coord)*scale；index) 做便宜衰减。；角度余弦裁剪能把完整 ring 变成分段 arc。；矩阵预变换比复杂相机更适合短码制造倾斜透视。；用同一个角度变量驱动遮罩和颜色，相位一致性会更强。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#446 Flux Core / CC0 的科幻能量核心 raymarch shader、#128 Electro / 横向电弧 glow shader、#225 Electric Eel Universe / 圆柱坐标电弧光轨 shader、#231 Shield [284] / 极短的科幻 hex shield shader

**边界与注意**

- 未在源码中看到明确许可声明。
- 短码压缩牺牲了可读性和精细控制。
- 画面是抽象轨道盘，不包含真实星体或物理运动。

### #1000 Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader

- 原站：https://www.shadertoy.com/view/XXyGzh
- 深读：[doc](../../../01-深读源文档/逐篇分析/XXyGzh-Zippy_Zaps_394_Chars_.md)
- 学习位置：07 体积场与自然现象 / 闪电、极光、霓虹与发光能量线
- 难度与角色：4 / 案例，优先级 80
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_singular_energy_field_quality）
- 技术标签：性能预算、压缩表达与 Demoscene、扭曲、弯曲、位移与非严格距离场、字形寻址、位图数据与 Shader 排版
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 394 字符级别的压缩闪电 shader。它在短循环中反复扭曲屏幕坐标，并在三角函数场接近奇异点的位置累积高亮，形成蓝白粉色电弧和发光云雾。适合学习 code golf shader、迭代域变形和用数学奇异性制造能量线条。

**做法拆解**

### 当前代码阅读 Image pass 只有一个高度压缩的 mainImage，Common 只提供一个安全版 stanh，当前主代码实际使用内建 tanh。它的主体是 19 次循环，每次根据当前 uv、时间和累积颜色 o 更新坐标，再把 (1 + cos(z+t)) / length(...) 加到颜色中。 这个写法有几个关键点： - 坐标先归一到以屏幕中心为原点的小范围。 - 循环中不断用旋转矩阵、tanh(dot(u,u)*cos(...)) 和指数/余弦项扭曲 uv。 - 分母里有 length(sin(...))，当场函数接近零时亮度爆发，形成细电弧。 - 最后用一个有理式压缩 o，避免亮度无限爆掉，同时保留高光。 它是 code-golf/压缩 shader 风格，理解时不能按传统“几何、材质、灯光”拆，而要按“迭代坐标变形 + 奇异亮度场”看。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：案例样本。 学习说明： 一个 394 字符级别的压缩闪电 shader。它在短循环中反复扭曲屏幕坐标，并在三角函数场接近奇异点的位置累积高亮，形成蓝白粉色电弧和发光云雾。适合学习 code golf shader、迭代域变形和用数学奇异性制造能量线条。 学习要点： - 亮线不一定要显式画线，可以来自距离/三角函数分母的尖峰。 - 累积颜色参与下一步坐标扰动，会让画面更有反馈感。 - 最后做亮度压缩，能让强高…

**独特亮点**

亮线不一定要显式画线，可以来自距离/三角函数分母的尖峰。；累积颜色参与下一步坐标扰动，会让画面更有反馈感。；最后做亮度压缩，能让强高光和雾化背景同时存在。；短 shader 的变量命名和控制流高度压缩，适合单独转写成可读版本再学习。

**学习动作**

- 在源码中定位“闪电、极光、霓虹与发光能量线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#231 Shield [284] / 极短的科幻 hex shield shader、#102 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体、#777 LIGHTNING / 雷暴体积云 shader、#34 Just another cube / 极简但完整的发光圆角立方体 raymarch shader

**边界与注意**

- 可读性很低，不适合作为教学源码直接扩展。
- 没有可控的几何对象，参数微调可能导致整体风格突变。
- 视觉主题靠数学场涌现，难以精确指定电弧位置。
