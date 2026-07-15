# 7.9 星空、星云、行星与弯曲射线路径

[返回教学手册目录](../说明.md)

所属阶段：07 体积场与自然现象

组织大尺度程序场、星体层次、吸积盘和非直线射线近似。

## 学习定位

### 要掌握的概念

- 星空、星云、行星与弯曲射线路径
- 组织大尺度程序场、星体层次、吸积盘和非直线射线近似。

### 练习目标

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先分清主体来自表面、噪声还是体积积分，再看光照、消光和步长如何形成自然现象；相机、曝光和调色通常也是算法的一部分。

### 宇宙类视觉分层读法

宇宙类 shader 很容易被“星云/太空”视觉混在一起，学习时先拆成尺度和密度来源：

| 类型 | 代表案例 | 学习重点 |
|---|---|---|
| 解析行星/大气 | #821 Kepler 256o、#814 Orbital Flights | 球体求交、行星纹理、大气 rim、云层和太阳/月球遮挡。 |
| 预计算行星数据 | #749 Protoplanet、#365 Jupiter and Io | Buffer/cubemap 中缓存球面高度、云层或纹理，再在最终 pass 查询。 |
| 分形星云 | #916 Night's Backbone、#7 Star Nest、#160 Galaxy of Universes | Kaliset/fBM/折叠场如何生成大尺度银河和细密星尘。 |
| 体积丝状空间 | #991 Fur Space 3 | 不是天文星云，而是重复细线场的半透明累积；可迁移到光纤、毛发体积和抽象能量轨迹。 |
| 黑洞/引力视觉 | #240 Kerr Newman Black Hole、#59 Gargantua With HDR Bloom | 光线弯曲、吸积盘、红移、bloom 和渐进后处理。 |

#991 Fur Space 3 应作为“space-fur/细线体积”学习，不要当成真实星云。它没有封闭表面，靠 ray 穿过重复线芯时的透明亮度累积形成空间深度。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #816 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、Doppler/引力红移、光子环增强、星空背景和 HDR bloom，生成接近物理解释的… | [doc](../../../01-深读源文档/逐篇分析/wXdfzj-Kerr_Newman_Black_Hole.md) |
| #198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre... | 已深读，已有二次复查记录（reviewed_visual_and_code_split4_greeble_cc_by_nc_sa） | 一个用 Split4 shape grammar 生成科幻 greeble 的战壕飞行 shader。它把矩形 tile 随机切成 4 个子块并局部递归，挤出为不同高度的科技细节，再用 raymarch、分析阴影、AO、星空和激光做成死亡… | [doc](../../../01-深读源文档/逐篇分析/4tXcRl-Simple_Greeble_-_Split4.md) |
| #340 I've seen... / Blade Runner 氛围的外星前哨/体素城市场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_voxel_outpost_scene） | I've seen... 是一个 Blade Runner 氛围的外星前哨/体素城市场景。主要视觉都在 Image pass 中完成，技术线索包括 analytic ray tracing、三套交错体素网格、窗口/金属/地面材质、星空月面… | [doc](../../../01-深读源文档/逐篇分析/ll3fz4-I_ve_seen.md) |
| #333 Gravitational waves / 把水波反馈用于引力波视觉化的 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_wave_feedback_blackholes） | 一个把水波反馈用于引力波视觉化的 shader。Buffer A 运行二维波动方程，两个移动 source 代表双黑洞扰动；Image pass 用波高梯度折射/扰动 Kali 星场，再把 source 区域压黑，形成双黑洞和环形引力波效… | [doc](../../../01-深读源文档/逐篇分析/ldy3zK-Gravitational_waves.md) |
| #619 No Man's Starfield / 程序化星图飞行 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit_component） | No Man's Starfield 是一个程序化星图飞行 shader。它先生成可平铺噪声纹理，再沿视线遍历 3D chunk grid，用噪声和 hash 决定每个 chunk 是否含星星或黑洞，并以解析方式绘制星核、辉光、黑洞扭曲和… | [doc](../../../01-深读源文档/逐篇分析/MtcGDf-No_Man_s_Starfield.md) |
| #882 Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_clickable_starfield_navigation） | 一个可点击的程序化星场/宇宙浏览 shader。它用 Buffer A 的低 texel 状态表保存相机、目标、坐标系和飞行插值，支持从宇宙星系场点击进入星系，再点击恒星、云团或行星靠近；渲染端用分层坐标系和 voxel traversa… | [doc](../../../01-深读源文档/逐篇分析/XlcSDr-Clickable_Starfield.md) |
| #935 Kepler 256o / 解析球体行星渲染样本 | 已深读，建议二次审计（reviewed_visual_and_code_kepler_planet_cc0） | 一个解析球体行星渲染样本。它适合学习行星纹理合成、双恒星光照、背景星空、简单大气边缘和水面反射的组合方式。 | [doc](../../../01-深读源文档/逐篇分析/XsjGRd-Kepler_256o.md) |
| #88 Space Orb / 2D 风格化行星 renderer | 已深读，已有二次复查记录（reviewed_visual_and_code_stylized_space_orb） | 一个 2D 风格化行星 renderer。Buffer A 用球面坐标、domain-warped FBM、分层阈值和云影生成 toon planet；Image pass 做 blur glow、暗角、ACES 和噪声，得到发光太空球体。 | [doc](../../../01-深读源文档/逐篇分析/4fsXDj-Space_Orb.md) |

### 横向比较顺序

- 密度场采样与体积积分：12 个。先读 #186 Warp Speed 2 / 单 pass 短代码 warp/starfield shader、#890 Star Nest / 体积化的 kaliset 分形星云 shader、#846 BlackHole / 朴素黑洞引力弯曲 shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- 解析射线求交：4 个。先读 #666 Stars and galaxy / CC0 的程序星空与银河背景 shader、#935 Kepler 256o / 解析球体行星渲染样本、#244 Sunrise on saturn / CC0 的环状行星日出 shader，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- 混合场景查询与代理加速：2 个。先读 #696 Black hole with accretion disk / 近似黑洞透镜 shader、#340 I've seen... / Blade Runner 氛围的外星前哨/体素城市场景，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- Hash、噪声与多频程序信号：2 个。先读 #99 Awesome star / 程序化恒星 shader、#88 Space Orb / 2D 风格化行星 renderer，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- SDF 表面查询与光线步进：2 个。先读 #573 Planetary gears / 2D 程序齿轮动画、#198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #935 Kepler 256o / 解析球体行星渲染样本 | 已深读，建议二次审计（reviewed_visual_and_code_kepler_planet_cc0） | 一个解析球体行星渲染样本。它适合学习行星纹理合成、双恒星光照、背景星空、简单大气边缘和水面反射的组合方式。 | [doc](../../../01-深读源文档/逐篇分析/XsjGRd-Kepler_256o.md) |

本章学习目标：组织大尺度程序场、星体层次、吸积盘和非直线射线近似。

## 本章技术分布

- Shader 数量：29
- 难度范围：2-5
- 角色结构：核心 15，案例 8，参考 3，封顶 2，教程 1
- 预览能力：完整可预览 25，视觉可预览 4
- 整理质量：初次深读 29，二次复查 28，二次审计候选 28

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 扭曲、弯曲、位移与非严格距离场 | 9 |
| 平铺、极坐标、对称与重复图案 | 6 |
| 曝光、Tone Mapping、Gamma 与调色 | 5 |
| 球、平面、盒与解析最近命中 | 5 |
| 火焰、等离子与燃烧密度场 | 4 |
| Buffer 管线、反馈初始化与状态生命周期 | 4 |
| Domain Warp、湍流与嵌套噪声 | 4 |
| Shaping、阈值、Mask 与图层混合 | 4 |
| 光学界面、折射、Fresnel 与全反射 | 3 |
| 性能预算、压缩表达与 Demoscene | 3 |
| 包围代理、分层查询与混合加速 | 2 |
| 规则网格 DDA、体素与单元内求交 | 2 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 密度场采样与体积积分（12）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 扭曲、弯曲、位移与非严格距离场、火焰、等离子与燃烧密度场、平铺、极坐标、对称与重复图案。 本章目标仍然是：组织大尺度程序场、星体层次、吸积盘和非直线射线近似。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #186 Warp Speed 2 / 单 pass 短代码 warp/starfield shader | 2 | 案例 | 用“外层深度采样 + 内层 folding 迭代”可以在很短代码里生成体积星云/隧道感。；fract(p.z) 一类深度循环能制造无限前进感，适合 warp speed、隧道和短… |
| #890 Star Nest / 体积化的 kaliset 分形星云 shader | 3 | 核心 | 外层 raymarch + 内层分形迭代，是星云/尘埃场的高性价比结构。；darkmatter 这种参数可以人为压暗近处密度，避免画面糊成一团。；把亮度累积和颜色饱和度分开调，容… |
| #846 BlackHole / 朴素黑洞引力弯曲 shader | 2 | 案例 | 黑洞视觉可以先用简单方向积分近似，不必一开始实现完整 GR。；把射线方向按 1/r 拉向中心，会产生直观的引力透镜弯曲。；吸积盘可用压扁 torus 的命中测试实现。；极坐标纹理… |
| #428 Ethereal / 短代码的体积分形渲染 | 3 | 案例 | Kaliset 迭代适合快速生成细碎、星尘状的体积纹理。；用球形切片限制体积范围，可以避免整屏均匀噪声。；低步数体积渲染应优先调曝光和衰减，保持云雾透明层次。；短 shader … |
| #97 Hot Shower / 短小的热流冲刷行星 shader | 3 | 案例 | p=abs(p)/dot(p,p)-c 这类分形迭代很适合生成火花、热风、粒子流。；在障碍物附近按距离扭曲体积坐标，可以让流场看起来被球体“绕开”。；体积值用 v, v^2, v… |
| #247 Nebula Explained / 极短的反馈式体积星云 shader | 3 | 案例 | code-golf 场景常把“噪声 + gyroid + 反比分母”压成一行来生成高亮丝状体积。；反馈 buffer 不只用于累积，也能通过通道错位产生低成本色差。；随机纹理抖动… |

### 解析射线求交（4）

合并读法：这一组先把相机射线和解析命中公式读清楚。解析求交通常没有步进误差，适合球、盒、平面、圆柱和简单二次曲面。 共享技术主要是 球、平面、盒与解析最近命中、曝光、Tone Mapping、Gamma 与调色、波面、海洋、水滴与水面光学。 本章目标仍然是：组织大尺度程序场、星体层次、吸积盘和非直线射线近似。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #666 Stars and galaxy / CC0 的程序星空与银河背景 shader | 3 | 核心 | 球面坐标适合做全天空星图、圆顶投影和行星边缘。；hash 星点与 fbm 星云分层，可以同时表现清晰恒星和弥散星尘。；黑体/HSV/ACES 组合能让高亮星体不过度死白。；经纬网… |
| #935 Kepler 256o / 解析球体行星渲染样本 | 4 | 核心 | 行星类 shader 可先用解析球体求交，避免 SDF march 成本。；外层大气球与内层地表球分开求交，便于做 edge glow 和散射路径长度。；双恒星只需要两组随时间变… |
| #244 Sunrise on saturn / CC0 的环状行星日出 shader | 4 | 核心 | 行星环可以作为倾斜平面处理，半径函数负责环带纹理和宽度裁切。；行星遮挡太阳方向的 sphere intersection 能给环带提供简单可信的阴影。；真实太空没有雾状 blur… |
| #352 [NV15] Space Curvature / 空间弯曲主题的科幻 shader | 4 | 案例 | 球体这类简单几何用解析求交，复杂形变平面再交给 raymarch。；网格线可以在变形曲面命中后用局部坐标画出来。；大气辉光可用视线到球体的距离做解析近似，不必体积积分。；main… |

### 混合场景查询与代理加速（2）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 差分凹凸、Triplanar 与无 UV 纹理投影、规则网格 DDA、体素与单元内求交、扭曲、弯曲、位移与非严格距离场。 本章目标仍然是：组织大尺度程序场、星体层次、吸积盘和非直线射线近似。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #696 Black hole with accretion disk / 近似黑洞透镜 shader | 4 | 核心 | 黑洞视觉可用 ray -= force * pos 的迭代弯曲近似，不必一开始就实现完整物理。；吸积盘适合沿穿盘位置做多层 alpha 合成，内外半径用 smooth clamp… |
| #340 I've seen... / Blade Runner 氛围的外星前哨/体素城市场景 | 5 | 参考 | 用多套交错 voxel grid 表达远景城市和前哨结构，比单一规则网格更有空间层次。；将城市结构、远处天体、地面和窗格分成不同 trace 函数，便于单独调材质和距离限制。；s… |

### Hash、噪声与多频程序信号（2）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 fBM、Ridged 与多频分形信号、火焰、等离子与燃烧密度场、曝光、Tone Mapping、Gamma 与调色。 本章目标仍然是：组织大尺度程序场、星体层次、吸积盘和非直线射线近似。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #99 Awesome star / 程序化恒星 shader | 3 | 核心 | 球体表面效果不一定要 raymarch，射线球解析交点加球面噪声就能做出星体。；4D 噪声把时间作为一维输入，比简单平移噪声更适合做火焰流动。；日冕可以在射线垂直于视线的投影平面… |
| #88 Space Orb / 2D 风格化行星 renderer | 4 | 核心 | 对行星贴图做 posterize/floor，可以快速得到 toon 地貌。；云层和云影用同一噪声的偏移采样，能低成本制造厚度感。；2D sphere coordinate ma… |

### SDF 表面查询与光线步进（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 包围代理、分层查询与混合加速、平铺、极坐标、对称与重复图案、GGX 微表面、PBR 与环境光照。 本章目标仍然是：组织大尺度程序场、星体层次、吸积盘和非直线射线近似。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #573 Planetary gears / 2D 程序齿轮动画 | 2 | 教程 | 规则齿形可以用 sin(teethCount*angle + time) 在极坐标里生成。；logistic 压缩能把正弦齿形变成更接近机械齿轮的平顶/圆角轮廓。；对任意隐式函数… |
| #198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre... | 5 | 参考 | 矩形 shape grammar 不一定要写通用树结构，固定几种 split 模板并 hash 参数也能生成丰富 greeble。；对战壕这类有明确边界的场景，先用解析平面粗跳到… |

## 案例详解

### #816 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器

- 原站：https://www.shadertoy.com/view/wXdfzj
- 深读：[doc](../../../01-深读源文档/逐篇分析/wXdfzj-Kerr_Newman_Black_Hole.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：卷积、模糊、Bloom 与邻域核、随机采样、跨帧累积与历史有效性、扭曲、弯曲、位移与非严格距离场、平铺、极坐标、对称与重复图案
- Pass/Input：pass buffer 4，image 1；input buffer 10，keyboard 2；预览 视觉可预览

**为什么读它**

一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、Doppler/引力红移、光子环增强、星空背景和 HDR bloom，生成接近物理解释的旋转带电黑洞画面。

**做法拆解**

### 当前代码阅读 Buffer A 是核心，接近 1800 行。它声明自己是 Kerr-Newman 时空实时广义相对论渲染器，参数包含自旋、电荷、吸积盘内外半径、厚度、吸积率、红化、饱和度、喷流和相机速度等。几何部分实现 Kerr-Schild 半径、ZAMO 角速度、指标升降、初始动量和解析导数。 光线不是欧式直线 raymarch，而是在 TraceRay 中用 StepGeodesicRK4_Optimized 对测地线做 RK4 积分，并在接近事件视界/内视界、径向转折、远边界时处理终止和宇宙符号切换。沿途如果穿过吸积盘区域，DiskColor 会按盘厚度、Kepler 角速度、噪声扰动、黑体温度、Doppler/引力红移和光子环 boost 累积颜色与透明度；还可加入喷流、网格和背景采样。 Buffer B 一方面保存相机/键盘状态，另一方面沿用 Sonic Ether 的 bloom/mipmap 逻辑；Buffer C/D 做水平和垂直高斯模糊；Image pass 把 Buffer A 的 HDR 结果和多层 bloom 重建到最终画面。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。 学习说明： 一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、…

**独特亮点**

高复杂物理 shader 应把“核心渲染、相机状态、blur/bloom、最终合成”分成多个 pass。；对测地线积分这类过程，必须记录状态、终止条件和异常保护，否则很难调试。；吸积盘不是一张贴图，而是沿光线路径体积采样噪声、温度和红移。；右上角状态面板说明它也承担教学/调参工具功能，不只是静态作品。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#619 No Man's Starfield / 程序化星图飞行 shader、#846 BlackHole / 朴素黑洞引力弯曲 shader、#441 [NV15] Impact / 包含自生成音频的行星撞击短片、#582 Warp speed / 极简的 warp speed shader

**边界与注意**

- 这是超复杂物理/数值 shader，后续值得单独写一篇“黑洞渲染管线”长文，不适合只抽成简单技巧。
- Buffer B/C/D 和 Image 注释说明改编自 Sonic Ether 的 Gargantua With HDR Bloom，复用需要追溯其授权。
- 本地截图能验证视觉输出，但没有验证所有键盘控制、白洞/裸奇点/网格等模式。

### #198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...

- 原站：https://www.shadertoy.com/view/4tXcRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tXcRl-Simple_Greeble_-_Split4.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_split4_greeble_cc_by_nc_sa）
- 技术标签：包围代理、分层查询与混合加速、SDF 基元与距离函数语义、GGX 微表面、PBR 与环境光照、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 Split4 shape grammar 生成科幻 greeble 的战壕飞行 shader。它把矩形 tile 随机切成 4 个子块并局部递归，挤出为不同高度的科技细节，再用 raymarch、分析阴影、AO、星空和激光做成死亡星战壕式场景。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入，但源码约 51KB，结构较完整。开头宏定义了 CAMERA_REPEAT、RAYTRACE_FIRST_MARCH_DISTANCE、RAYMARCH_WITH_LOD、AO、STARFIELD、SUN、SORT_OF_MOON、LASERS 等功能，说明它是一个单 pass 内完成的复杂场景。 核心几何来自 Split4 和 sd_TechTiles*。sd_Split_b_xxx、sd_Split_b_xyy、sd_Split_b_xyx、sd_Split_b_H 等函数把一个矩形区域硬编码切成 4 个子块；sd_TechTilesTestsSub0 用 hash 决定切分比例、高度、旋转和是否对子块再递归一级；sd_TechTiles 把局部 tile 坐标映射到这些切分结果，形成“人造科技表面”的凹凸小块。 sd_DeathStarTrench 把这些 tech tiles 应用到左右墙和底面，形成战壕。warpTrace 先用解析平面交点把光线跳到粗壳附近，traceScene 再用 raymarch 细查，sd_SceneGrad 求法线。着色部分包含 GGX/Schlick 光照、分析阴影、AO、fog、星空、太阳眩光和激光体积积分。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 把 Split4 四种切分模板画成图，放入人…

**独特亮点**

矩形 shape grammar 不一定要写通用树结构，固定几种 split 模板并 hash 参数也能生成丰富 greeble。；对战壕这类有明确边界的场景，先用解析平面粗跳到 shell 附近，再 raymarch 细节，可以减少迭代。；RAYMARCH_WITH_LOD 这类粗壳早退能把远处复杂细节降级，避免每步都评估全部 tile。；激光可用圆柱/胶囊解析交点确定积分区间，再做少量体积步进。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#88 Space Orb / 2D 风格化行星 renderer、#997 Jupiter and Io / billboard 行星渲染示例、#453 Pegasus Galaxy / 4k intro 风格的银河生成 shader、#509 Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer

**边界与注意**

- 单文件非常大，宏和调试分支很多；二次开发前应先拆分 split、trench、camera、lighting、laser 模块。
- 当前构图属于明显 fan art 方向，公开复用需考虑 IP 和许可。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，不能按宽松商业素材处理。

### #340 I've seen... / Blade Runner 氛围的外星前哨/体素城市场景

- 原站：https://www.shadertoy.com/view/ll3fz4
- 深读：[doc](../../../01-深读源文档/逐篇分析/ll3fz4-I_ve_seen.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voxel_outpost_scene）
- 技术标签：MIS、显式光源采样与光谱传输、差分凹凸、Triplanar 与无 UV 纹理投影、规则网格 DDA、体素与单元内求交
- Pass/Input：pass buffer 1，image 1；input texture 3，musicstream 1；预览 完整可预览

**为什么读它**

I've seen... 是一个 Blade Runner 氛围的外星前哨/体素城市场景。主要视觉都在 Image pass 中完成，技术线索包括 analytic ray tracing、三套交错体素网格、窗口/金属/地面材质、星空月面、lava emissive 和 lens flare。Buffer A 只是 musicstream stub，占位输出蓝色，不参与 Image pass。

**做法拆解**

### 当前代码阅读 代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；texture-sampling: texture / media sampling。 - GLSL 行数：867 - GLSL 字节数：26536 - 主要函数名：Hsh, Hsh2, boxImpact, checkWindow, cylinderImpact, fewStars, flare, getCamPos, getNextPlan, getNextPlanBis, getRay, gndFactor, lava, lensflare3D, mainImage, map, mapGnd, metalPlate, moonGlow, shadTrace, shadTraceBis, shadow, sphereImpact, starGlow, stars, tex3D, texBump, trace, traceBis, traceGround, traceWindow, voxInfo, voxInfoBis, winGlow - bufferReads: 0 - textureSamples: 18 - loops: 6 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 3 - lightingMentions: 15 - derivativeMent…

**独特亮点**

用多套交错 voxel grid 表达远景城市和前哨结构，比单一规则网格更有空间层次。；将城市结构、远处天体、地面和窗格分成不同 trace 函数，便于单独调材质和距离限制。；stars、moonGlow、lava、lensflare3D、winGlow 这类发光层能快速建立科幻氛围。；musicstream stub 不参与 Image pass，复用时应聚焦 voxel traversal、窗口发光和星体/尘埃后处理。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#882 Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader、#88 Space Orb / 2D 风格化行星 renderer、#816 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器、#605 Dusty nebula 4 / 体积星云 shader

**边界与注意**

- 这条记录已完成源码主路径复核，仍需要补鼠标视角和远近景截图。
- 如果后续用于 shader 生成参考，应重点复用 voxel grid traversal、窗口发光和星体/尘埃后处理；musicstream 不是渲染依赖。
- 预览支持： musicstream 缺失不阻断静态画面学习；尾随点目录在 Windows 普通路径下不稳。

### #333 Gravitational waves / 把水波反馈用于引力波视觉化的 shader

- 原站：https://www.shadertoy.com/view/ldy3zK
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldy3zK-Gravitational_waves.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_wave_feedback_blackholes）
- 技术标签：光学界面、折射、Fresnel 与全反射、网格波、布料与约束物理
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个把水波反馈用于引力波视觉化的 shader。Buffer A 运行二维波动方程，两个移动 source 代表双黑洞扰动；Image pass 用波高梯度折射/扰动 Kali 星场，再把 source 区域压黑，形成双黑洞和环形引力波效果。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的反馈波动 shader。Buffer A 基于 Hugo Elias 水波教程式的离散波方程：读取当前像素上一帧状态 c.x 与前一状态 c.y，再取上下左右四邻居 p10/p01/p21/p12，用 -(p11-.5)*2. + (neighbors - 2.) 更新波高并乘 .99 阻尼。两个随时间旋转的 source 通过 smoothstep() 注入，模拟双黑洞激发的波纹。边界像素复制邻近值，减少边缘破坏。 Image pass 先从 Buffer A 的左右/上下差分得到 grad，把它当假法线/位移，用来扰动 Kali stars 体积星场采样方向。kali_stars() 是折叠迭代星云函数，给出背景星云；波面 gradient 再参与漫反射和高光。最后根据同样的双黑洞 source mask 把中心区域压黑，形成黑洞吞噬感。鼠标按下时会以鼠标为中心放大查看。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buf A | buffer | buffer_a.glsl | 0:buffer self-feedback | 0:4dXGR8 | ### 教学拆解建议 - 做 Buffer A 波高灰度图和最终星场扰动对照。 - 记录 16 秒前后的 collapse 动态，静态截图难以表达。 - 与 Wave P…

**独特亮点**

经典水波方程 feedback 可以复用到引力波、声波、冲击波等抽象效果。；将高度场梯度当作背景采样扰动，是低成本折射/透镜视觉化方法。；同一 source mask 同时驱动波动注入和黑洞遮罩，可保证视觉结构一致。；双通道存当前/上一状态，是单 buffer 波动模拟常见做法。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#244 Sunrise on saturn / CC0 的环状行星日出 shader、#997 Jupiter and Io / billboard 行星渲染示例、#97 Hot Shower / 短小的热流冲刷行星 shader、#428 Ethereal / 短代码的体积分形渲染

**边界与注意**

- 这是视觉化，不是广义相对论或真实引力波模拟。
- Buffer A 初始和边界处理简单，长时间运行可能有数值耗散。
- 黑洞区域只是屏幕空间 mask，没有真实光线弯曲或吸积盘物理。

### #619 No Man's Starfield / 程序化星图飞行 shader

- 原站：https://www.shadertoy.com/view/MtcGDf
- 深读：[doc](../../../01-深读源文档/逐篇分析/MtcGDf-No_Man_s_Starfield.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit_component）
- 技术标签：Hash、伪随机与采样序列、平铺、极坐标、对称与重复图案、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

No Man's Starfield 是一个程序化星图飞行 shader。它先生成可平铺噪声纹理，再沿视线遍历 3D chunk grid，用噪声和 hash 决定每个 chunk 是否含星星或黑洞，并以解析方式绘制星核、辉光、黑洞扭曲和星云背景。知识库中适合作为“体素格遍历式星场”“No Man's Sky 风格银河地图”“procedural nebula/star distribution”的参考。

**做法拆解**

### 当前代码阅读 代码结构为 buffer + image，复杂度为 medium。Buffer A 生成可平铺噪声纹理，Image 做 3D chunk traversal、星星/黑洞判定、星云背景和 alpha compositing。 主要技术归类应收敛为：procedural starfield、3D voxel/chunk traversal、tiling simplex noise、star cluster density texture、nebula layers、black hole ray distortion、glow sprite analytic rendering、MIT noise component。 - GLSL 行数：380 - GLSL 字节数：14864 - 主要函数名：atan2, blendColors, getDistance, getNebulaColor, getRayDirection, getStarColor, getStarGlowColor, getStarPosition, getStarToRayVector, hasBlackHole, hasStar, hsv2rgb, initialize, mainImage, mod289, move, moveInsideBox, permute, rand, snoise, taylorInvSqrt, tilingNoise - bufferReads: 0 - textureSamples: 5 - loops: 3 - noiseMentions: 6 - raymarchMentions: 0 …

**独特亮点**

大规模星场不必真实生成数组；用 chunk 坐标 + hash/noise 即可按需决定是否存在星点。；Ray 在 unit grid 中逐格前进，比固定步长采样更适合稀疏星场。；星点可以解析绘制：ray 到星心距离决定核心/辉光，避免真实 sphere raymarch。；可平铺噪声 atlas 既能控制星团密度，也能生成星云层。；黑洞可以作为少量特殊 chunk，直接修改 rayDirection 来制造引力透镜感。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#816 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器、#846 BlackHole / 朴素黑洞引力弯曲 shader、#97 Hot Shower / 短小的热流冲刷行星 shader、#441 [NV15] Impact / 包含自生成音频的行星撞击短片

**边界与注意**

- 星体是解析 billboard/glow 表达，不是真正的 3D 天体材质。
- chunk traversal 上限 200 次，DRAW_DISTANCE 和阈值直接影响性能与星密度。
- Buffer A 的 simplex noise 是 MIT 组件；整体 shader 复用时仍应保留来源说明并核对作者许可。

### #882 Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader

- 原站：https://www.shadertoy.com/view/XlcSDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlcSDr-Clickable_Starfield.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_clickable_starfield_navigation）
- 技术标签：规则网格 DDA、体素与单元内求交、状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个可点击的程序化星场/宇宙浏览 shader。它用 Buffer A 的低 texel 状态表保存相机、目标、坐标系和飞行插值，支持从宇宙星系场点击进入星系，再点击恒星、云团或行星靠近；渲染端用分层坐标系和 voxel traversal 生成 galaxy field、star field、intergalactic cloud、supernova remnant 与可选行星。学习价值在于“如何把交互导航、尺度切换和程序宇宙渲染放进 Shadertoy”。

**做法拆解**

### 当前代码阅读 这是一个大型交互宇宙浏览器。Buffer A 保存相机和目标状态：saveConfig 把移动模式、目标类型、坐标系、当前时间、相机位置/方向、目标位置、galaxy position、起止位置和起止方向写进缓冲前几个 texel。初始化时相机处在 universe 坐标；之后如果点击命中 galaxy/star/planet，就更新 ro_from、ro_to、rd_from、rd_to，让相机在 TRAVEL_DELAY=4 秒内飞向目标。 Image pass 负责真正绘制。它先读取配置，判断当前是在 universe、galaxy 还是 solar system 坐标系；renderGalaxyField 用 3D voxel traversal 在宇宙网格里找星系，renderStarField 在星系内部找恒星，renderPlanetField 可选地渲染行星。还包含 galaxy、supernova remnant、intergalactic cloud、black body star color、star ray、planet 等多个程序函数。 坐标系切换是核心。Universe 网格用大步长组织星系，Galaxy 网格用小得多的步长组织恒星，kU2G / kG2U 在两个尺度之间转换。当相机飞入某个星系范围，Buffer A 会把 Config 从 universe 转到 galaxy 坐标，以保留精度；飞出星系时再转回 universe。这个处理比单纯把世界坐标越做越大更可靠。 ### 教学拆解 ### 1. Buffer A 是导航状态机 这不是无状态星空。Buffer…

**独特亮点**

交互式 shader 可以把 UI/相机状态存到低分辨率缓冲前几格。；大尺度宇宙场景适合用 universe/galaxy 两套坐标系切换，避免数值范围过大。；点击检测可以复用渲染 traversal，只是返回目标位置和 ID。；稀疏程序场景适合用 voxel traversal 跳过空空间。；单帧黑屏或暗屏的交互 shader，要结合代码判断是否缺少输入状态。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#997 Jupiter and Io / billboard 行星渲染示例、#340 I've seen... / Blade Runner 氛围的外星前哨/体素城市场景、#88 Space Orb / 2D 风格化行星 renderer、#244 Sunrise on saturn / CC0 的环状行星日出 shader

**边界与注意**

- 当前本地预览未显示主要星系内容，需要真实点击流程或特定初始 Config 重新截图。
- 源码标注 CC BY-NC-SA 3.0，后续公开使用需要保留许可和非商业限制。
- 代码量大且状态机复杂，作为学习样本应拆成“状态缓冲”“星系渲染”“点击导航”几类单独笔记。

### #935 Kepler 256o / 解析球体行星渲染样本

- 原站：https://www.shadertoy.com/view/XsjGRd
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsjGRd-Kepler_256o.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_kepler_planet_cc0）
- 技术标签：波面、海洋、水滴与水面光学、球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个解析球体行星渲染样本。它适合学习行星纹理合成、双恒星光照、背景星空、简单大气边缘和水面反射的组合方式。

**做法拆解**

### 当前代码阅读 这是单 Image pass，使用 4 个纹理输入：iChannel0 用作云/地表纹理，iChannel1 用作陆地/岩石遮罩，iChannel2 用作噪声/星点随机，iChannel3 用作银河或细节纹理。对应本地素材均已镜像在 _media/media/a/... 下。 几何不是 raymarch，而是解析射线球体求交。IntersectSphereAndRay() 返回射线与半径 1.0 的行星球、半径 1.05 的大气球的交点，并写入全局 distFromSphere。命中行星后，代码用法线生成 polar 坐标，再采样多张纹理合成云层、陆地、冰区和细节。 GetSunColor() 负责背景星空、太阳高光和银河：它用 iChannel2 的随机纹理生成 star cell，用 iChannel3 采样银河纹理。主流程中两颗恒星方向 sunDir、sunDir2 随时间绕行，并加入二元星系统的相对摆动。水面反射通过扰动 normal 后 reflect() 到背景方向，再采样太阳颜色。大气边缘使用外层球体路径长度、outer glow 和朝向太阳的散射项叠加。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture _media/media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:texture _m…

**独特亮点**

行星类 shader 可先用解析球体求交，避免 SDF march 成本。；外层大气球与内层地表球分开求交，便于做 edge glow 和散射路径长度。；双恒星只需要两组随时间变化的 sun direction，就能带来明显叙事差异。；背景星空、银河和水面反射可以共用 GetSunColor() 环境函数。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#99 Awesome star / 程序化恒星 shader、#88 Space Orb / 2D 风格化行星 renderer、#352 [NV15] Space Curvature / 空间弯曲主题的科幻 shader、#958 Sirenian Dawn / 程序化外星黎明地形 shader

**边界与注意**

- polar.xy = iA.xy 覆盖了标准球面经纬坐标，更偏视觉映射而非真实 UV。
- 大气和散射是经验模型，不是物理大气渲染。
- 多张纹理强依赖素材，换素材后行星地貌和云层会明显变化。

### #88 Space Orb / 2D 风格化行星 renderer

- 原站：https://www.shadertoy.com/view/4fsXDj
- 深读：[doc](../../../01-深读源文档/逐篇分析/4fsXDj-Space_Orb.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_stylized_space_orb）
- 技术标签：fBM、Ridged 与多频分形信号、Shaping、阈值、Mask 与图层混合、曝光、Tone Mapping、Gamma 与调色、Domain Warp、湍流与嵌套噪声
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个 2D 风格化行星 renderer。Buffer A 用球面坐标、domain-warped FBM、分层阈值和云影生成 toon planet；Image pass 做 blur glow、暗角、ACES 和噪声，得到发光太空球体。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image 的风格化行星 shader。Common 提供 hash/voronoi、value noise、FBM、blur 和 ACES tone mapping。Buffer A 负责生成行星主体：屏幕坐标先被映射到近似 sphere coords sp，鼠标拖动时通过偏移 spm 改变采样区域。wn() 是 domain-warped FBM，分别生成 terrain noise、cloud noise 和 cloud shadow noise。 地表颜色通过阈值和 smoothstep 分层：深海、浅海、陆地、植被等都是根据 posterized terrain 值混合。云层通过 coverage 阈值叠到地表上，并用略微偏移的 cs 做云影。球外使用 Voronoi 生成星点，球边缘叠加蓝色 atmosphere / outer glow，另一侧用距离场做阴影和高光。Image pass 读取 Buffer A，按性能等级叠加两层 blur 做 glow，加入 vignette、色彩强化、ACES tone mapping，并用 iChannel1 纹理添加细噪声。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda…

**独特亮点**

对行星贴图做 posterize/floor，可以快速得到 toon 地貌。；云层和云影用同一噪声的偏移采样，能低成本制造厚度感。；2D sphere coordinate mapping 足以做风格化行星，不必完整 3D raymarch。；后处理 blur + atmosphere mask 是塑造太空发光边缘的关键。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#605 Dusty nebula 4 / 体积星云 shader、#428 Ethereal / 短代码的体积分形渲染、#99 Awesome star / 程序化恒星 shader、#997 Jupiter and Io / billboard 行星渲染示例

**边界与注意**

- 行星几何是屏幕空间近似，不能真实改变轮廓或支持复杂相机。
- 鼠标旋转本质是采样偏移，不是完整球面姿态控制。
- 噪声纹理只作为细节后处理，不提供真实星图或地貌数据。

### #99 Awesome star / 程序化恒星 shader

- 原站：https://www.shadertoy.com/view/4lfSzS
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lfSzS-Awesome_star.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、等离子与燃烧密度场、球、平面、盒与解析最近命中、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化恒星 shader。它用动画 4D 噪声塑造发光球壳，用角向噪声生成日冕射线，再把巨大背景球上的噪声当成星云空间，形成明亮核心、火焰表面和辐射光环。

**做法拆解**

### 当前代码阅读 单 Image pass，主体是噪声球壳和日冕射线的组合。代码包含一大段注释掉的 Unity SunShader 版本，实际运行的是 GLSL 版星体生成器。noise4q 是向量化 4D value noise，用 vec4(p, time) 做动画，支撑恒星表面的时间变化。 noiseSpere 先求射线与球的交点，再在球面附近多层采样噪声。它把交点方向、球半径和动画参数映射到不同尺度的噪声，叠加出核心表面和外层火焰。主函数中 s1/s2 是两套星体层：一层偏黄白，另一层偏红紫，并通过略不同半径和强度混合。 ring 和 ringRayNoise 负责日冕。前者按射线到球心的最近距离给出基础光环，后者把射线投影到星体周围的平面，用角向噪声和距离衰减生成放射状光芒。主函数还在核心外扣掉一圈暗带，让表面与日冕之间有层次。 背景由 noiseSpace 处理：射线与巨大球体相交后，在方向空间里采样噪声，混出红、蓝、黄的星云色。鼠标/时间旋转矩阵会改变视角，使恒星纹理和背景都有缓慢运动。 ### 教学拆解建议 - 标签建议：procedural star、4D noise、analytic sphere、corona rays、nebula background、stylized astronomy。 - 手册中建议拆开讲 noiseSpere 表面层、ringRayNoise 日冕层和 noiseSpace 背景层。 - 可对比黑洞条目：两者都是宇宙视觉近似，但黑洞靠弯曲 ray，本条靠球面噪声。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星…

**独特亮点**

球体表面效果不一定要 raymarch，射线球解析交点加球面噪声就能做出星体。；4D 噪声把时间作为一维输入，比简单平移噪声更适合做火焰流动。；日冕可以在射线垂直于视线的投影平面里按角度生成射线。；在核心与外环之间加入暗带，可显著提高星体层次。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#88 Space Orb / 2D 风格化行星 renderer、#441 [NV15] Impact / 包含自生成音频的行星撞击短片、#935 Kepler 256o / 解析球体行星渲染样本、#453 Pegasus Galaxy / 4k intro 风格的银河生成 shader

**边界与注意**

- 恒星是视觉模型，不模拟真实等离子体或散射。
- 高亮主要靠直接叠加，缺少独立 bloom pass。
- 背景空间与前景恒星共享风格化噪声，复用到真实天文场景时需要重新调色。

### #441 [NV15] Impact / 包含自生成音频的行星撞击短片

- 原站：https://www.shadertoy.com/view/ltj3zR
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltj3zR-_NV15_Impact.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 封顶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、等离子与燃烧密度场、Domain Warp、湍流与嵌套噪声、Sound Pass、振荡器与程序编曲、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个包含自生成音频的行星撞击短片。视觉上用 SDF 行星、小行星轨道、体积 corona、星云噪声和手写像素标题表现从宁静到撞击的过程；声音 pass 用合成 chime、bass、和弦与噪声爆炸同步构成完整的音画循环。

**做法拆解**

### 当前代码阅读 这是一个音画同步 shader。Image pass 的主场景是一个带噪声位移的大行星和一个小行星/撞击体。sdPlanet 在 sphere SDF 上叠 triNoise 和 sin 扰动，map 把主行星和 planet 位置的小球做 union。timeInLoop 控制小行星绕行、接近和撞击；doCamera 按 loop 时间移动相机，接近撞击时额外 sweep 和 shake。 体积气氛由 overlayFog 沿射线做 20 步采样，接近行星表面时累积橙色 corona，接近小行星方向时叠 HSV 噪声雾。撞击前 impactLU 数组手写了 IMPACT 文字的像素坐标，impact 函数用小方块拼出标题并淡出到白色。Sound pass 自己合成音乐：chime、bass、chord、noise explosion 和 final tone 按同一 loop 时间淡入淡出。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：音频、鼠标、键盘与交互控制、火焰、极光、闪电、等离子与能量线、复刻、致敬、完整 demo 与工程案例。难度 4，定位：综合案例。 学习说明： 一个包含自生成音频的行星撞击短片。视觉上用 SDF 行星、小行星轨道、体积 corona、星云噪声和手写像素标题表现从宁静到撞击的过程；声音 pass 用合成 chime、bass、和弦与噪声爆炸同步构成完整的音画循环。 学习要点： - Shadertoy 的 sound pass 可以和 image pass 共用同一套 loop 时间参数，形…

**独特亮点**

Shadertoy 的 sound pass 可以和 image pass 共用同一套 loop 时间参数，形成真正同步的短片。；手写小型文字 lookup 适合在 shader 内做标题，不需要字体纹理。；行星日冕可以用距离场外的体积采样，而不必建真实粒子。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#846 BlackHole / 朴素黑洞引力弯曲 shader、#619 No Man's Starfield / 程序化星图飞行 shader、#88 Space Orb / 2D 风格化行星 renderer、#816 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器

**边界与注意**

- 未见明确授权条款，且代码综合了多位作者帮助/片段，先作为个人理解和技术索引资料保留。
- 静态截图无法体现它的叙事时间线和声音设计。

### #573 Planetary gears / 2D 程序齿轮动画

- 原站：https://www.shadertoy.com/view/MsGczV
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsGczV-Planetary_gears.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：2 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Planetary gears 是一个 2D 程序齿轮动画。它用极坐标 sine 周期函数生成齿形，用数值梯度把隐式函数转成边界距离，再用 smoothstep 抗锯齿绘制多个旋转齿轮。它适合作为机械图案、SVG-like shader shape 和 polar SDF 的参考。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。源码定义 Gear 结构，包含时间、齿轮半径、齿高、齿圆润度、齿数、内/外边界半径和颜色。 GearFunction 是核心形状函数：先把点转成极坐标 r 和 a，再用 sin(g.t + g.teethCount*a) 生成周期齿形，通过 logistic 形式压缩成较圆润的齿顶/齿根。gearR 和 diskR 的大小关系决定这是外齿轮还是内边界。GearDe 对 GearFunction 做数值梯度，使用 f/|grad(f)| 得到更稳定的边界距离估计。 GearShadow 用偏移后的半径距离生成软阴影，DrawGear 用 smoothstep(eps,-eps, GearDe(...)) 把距离转成覆盖率，再把当前颜色和齿轮颜色混合。mainImage 先画 8 个围绕中心旋转的内齿轮，再画外圈齿轮，形成行星齿轮结构。 ### 教学拆解建议 - 补一节“隐式函数、距离估计、抗锯齿覆盖率”的小教程。 - 对比 polar gear、regular polygon、flower/rose curve 的共同写法。 - 标注它是视觉啮合，不是严格机械运动约束。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计。难度 2，定位：教程样本。 学习说明： Planetary gears 是一个 2D 程序齿轮动画。它用极坐标 sine 周期函数生成齿形，用数值梯度把隐式函数转成边界距离，再用 smoothstep 抗锯齿绘制多个旋转齿轮。它适合作为…

**独特亮点**

规则齿形可以用 sin(teethCount*angle + time) 在极坐标里生成。；logistic 压缩能把正弦齿形变成更接近机械齿轮的平顶/圆角轮廓。；对任意隐式函数做数值梯度，可用 f/|grad(f)| 得到可抗锯齿的距离估计。；2D shape shader 可以先画内层对象，再画外层对象，用顺序解决遮挡。；用 eps = 2.0/iResolution.y 把边缘宽度绑定到像素尺寸，能保持分辨率稳定。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#582 Warp speed / 极简的 warp speed shader、#846 BlackHole / 朴素黑洞引力弯曲 shader、#816 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器、#619 No Man's Starfield / 程序化星图飞行 shader

**边界与注意**

- 齿轮啮合是视觉近似，不是严格机械约束或物理模拟。
- 使用数值梯度会增加函数调用次数，复杂图案中要留意性能。
- 没有明确源码许可证标记，作为改写参考时应保留来源链接并避免直接复制完整函数。

### #605 Dusty nebula 4 / 体积星云 shader

- 原站：https://www.shadertoy.com/view/MsVXWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsVXWW-Dusty_nebula_4.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Domain Warp、湍流与嵌套噪声、体积受光、阴影密度与发光载荷
- Pass/Input：pass image 1；input keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个体积星云 shader。它用多层 spiral noise 和 ridged noise 生成尘埃丝状密度场，在球形体积内沿射线积分发光和吸收，并用橙红色调、中心高亮、黑色裂隙和星空背景模拟天文照片里的 dusty nebula。

**做法拆解**

### 当前代码阅读 SpiralNoiseC 是主要噪声来源：它反复叠加旋转后的 sin/cos 波，并用 abs 做 ridged look，能产生丝状、螺旋状的尘埃纹理。NebulaNoise 把中尺度 spiral noise、大尺度扰动和 3D spiral noise 组合成密度场，map 返回当前点的云体密度。 主函数先用 RaySphereIntersect 限定星云体积，再沿射线做体积采样。computeColor 根据密度和半径混合中心高亮色与边缘暗尘埃色，背景星点和 filmic tonemap 负责宇宙环境与曝光控制。键盘 1/2/3 还能改变缩放距离。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。 学习说明： 一个体积星云 shader。它用多层 spiral noise 和 ridged noise 生成尘埃丝状密度场，在球形体积内沿射线积分发光和吸收，并用橙红色调、中心高亮、黑色裂隙和星空背景模拟天文照片里的 dusty nebula。 学习要点： - 星云丝状结构可以由旋转 sin/cos 噪声叠加得到，不一定依赖昂贵 hash noise 或真实体积数据。 - 球体相交限定了体积采样范围，ray 只在星云包围体内累计，减少无效步进并保留明确外轮廓。 - computeColor 同时使用密度和到中心的半径，把亮核、红褐尘埃、暗裂缝和外层雾气映射到不同色段。 - filmic tone mapping 对高亮星云很重要，能保留中心…

**独特亮点**

星云丝状结构可以由旋转 sin/cos 噪声叠加得到，不一定要昂贵 hash noise。；用球体相交限制体积采样范围，能减少无效步进。；密度和半径共同决定颜色，可以形成中心亮、边缘暗的宇宙云团。；背景星点很小，但能显著增强尺度感。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#88 Space Orb / 2D 风格化行星 renderer、#509 Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer、#696 Black hole with accretion disk / 近似黑洞透镜 shader、#441 [NV15] Impact / 包含自生成音频的行星撞击短片

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0，后续公开使用需要遵守非商业/相同方式共享。
- 它是艺术化星云，不是物理天体模拟。
- 体积步进和高亮 tonemap 参数强相关，换色调容易过曝或变灰。

### #696 Black hole with accretion disk / 近似黑洞透镜 shader

- 原站：https://www.shadertoy.com/view/tsBXW3
- 深读：[doc](../../../01-深读源文档/逐篇分析/tsBXW3-Black_hole_with_accretion_disk.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个近似黑洞透镜 shader。它在循环中持续把射线朝黑洞中心弯曲，遇到盘面时分层采样噪声吸积盘，并把逃逸射线与星云背景混合。

**做法拆解**

### 当前代码阅读 单 Image pass。代码不是广义相对论精确求解，而是用迭代弯曲 ray 近似黑洞透镜和吸积盘。 背景 background(ray) 根据射线方向选择 uv 平面，用 value noise 的高次幂生成星点，再叠加 iChannel0 星云纹理。星点颜色按另一个噪声在暖色和蓝色之间混合。 吸积盘由 raymarchDisk(ray, zeroPos) 渲染。函数从穿过 y=0 平面的附近位置出发，沿 ray 分 12 层采样。盘面纹理用角度和半径方向的 value noise 生成，intensity 控制盘层厚度，distMult 限制内外半径。parallel 估计射线与盘旋转方向的关系，并转成 redShift 权重，近似多普勒偏色和亮度变化。 主循环最多 20 组、每组 6 小步推进。每小步计算到黑洞中心的距离，限制步长，并用 bendForce = stepDist * invDistSqr * _Size * .625 把 ray 朝中心拉弯。若距离小于阈值，视为被黑洞吞入；若超过远界，混合背景；若接近 y=0，则调用吸积盘采样并累积 alpha。沿途还按 invDistSqr^2 加入白色 glow。 最后做 pow(col.rgb, vec3(0.6)) 提亮。AA 默认 1，可调到 2 增加质量。 ### 教学拆解建议 - 标签建议：black hole、ray bending、accretion disk、redshift approximation、space background、artistic physics。 - 手册中建议标明“近似透镜”与“真实 GR …

**独特亮点**

黑洞视觉可用 ray -= force * pos 的迭代弯曲近似，不必一开始就实现完整物理。；吸积盘适合沿穿盘位置做多层 alpha 合成，内外半径用 smooth clamp 控制。；用射线与盘切向方向的点积可以快速模拟一侧更亮的相对论式偏色。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#846 BlackHole / 朴素黑洞引力弯曲 shader、#88 Space Orb / 2D 风格化行星 renderer、#605 Dusty nebula 4 / 体积星云 shader、#816 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器

**边界与注意**

- 物理是艺术近似，事件视界、红移和光线路径不精确。
- 背景星云依赖输入纹理；没有纹理时只剩噪声星点和盘面。

### #929 Star Nursery / 基于 IQ Clouds 的星云育星区 shader

- 原站：https://www.shadertoy.com/view/XsfGzH
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsfGzH-Star_Nursery.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：云、烟、雾的多尺度密度场
- Pass/Input：pass image 1；input texture 2，musicstream 1，volume 1；预览 完整可预览

**为什么读它**

一个基于 IQ Clouds 的星云育星区 shader。它用 3D fBm 噪声构造红紫体积云，在 raymarch 中累积密度与颜色，再叠加背景星点和太阳方向高光，形成 Hubble 风格的发光星云。

**做法拆解**

### 当前代码阅读 源码说明它从 IQ 的 Clouds 基础改成 Star Nursery。fbm 用 3D noise 叠加多层云密度，map 把 0.01-p.y 与 fBm 结合成体密度，并把颜色在暖橙和深紫之间混合，再用 pow(abs(.95-f),26.) 制造亮星/高密度发光点。 raymarch 沿相机射线最多 130 步累积体积颜色和 alpha，步长随距离增加，提前在 alpha 足够或超出 y 范围时停止。主函数再生成背景天色、太阳方向高光和星点，最后把体积云按 alpha 混入背景。整体是“云层体积 march + 星点背景 + 强调色”的星云改写。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。 学习说明： 一个基于 IQ Clouds 的星云育星区 shader。它用 3D fBm 噪声构造红紫体积云，在 raymarch 中累积密度与颜色，再叠加背景星点和太阳方向高光，形成 Hubble 风格的发光星云。 学习要点： - 云体积算法可以通过调色和星点后期转成星云视觉。 - pow(abs(target-noise), high) 能从连续噪声中提取稀疏亮点，适合把云密度转成育星区高亮点。 - 体积 march 的 alpha early exit 对厚云/星云非常有效。 - 背景星点最好在射线方向空间生成，避免随屏幕固定。 - volume 或 2D texture LUT 只是噪声输入，不是外部星云模型；musicstream …

**独特亮点**

云体积算法可以通过调色和星点后期转成星云视觉。；pow(abs(target-noise), high) 能从连续噪声中提取稀疏亮点。；体积 march 的 alpha early exit 对厚云/星云非常有效。；背景星点最好在射线方向空间生成，避免随屏幕固定。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#88 Space Orb / 2D 风格化行星 renderer、#997 Jupiter and Io / billboard 行星渲染示例、#441 [NV15] Impact / 包含自生成音频的行星撞击短片、#428 Ethereal / 短代码的体积分形渲染

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 明确基于 IQ 的 Clouds，需要保留派生来源。
- 物理上不是真实恒星形成模拟，主要是艺术化体积云。

### #997 Jupiter and Io / billboard 行星渲染示例

- 原站：https://www.shadertoy.com/view/XXjSRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/XXjSRc-Jupiter_and_Io.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shaping、阈值、Mask 与图层混合、Buffer 管线、反馈初始化与状态生命周期、Cubemap、视频、体纹理与外部数据解码、纹理坐标、过滤、LOD 与重采样、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass buffer 2，common 1，image 1；input texture 5，buffer 3；预览 完整可预览

**为什么读它**

一个 billboard 行星渲染示例。它先在 buffer 中用低分辨率调色表、噪声 mask 和 curl-like 速度场生成会流动的 Jupiter 云带，再把该纹理投影到屏幕圆盘恢复的球面上，同时渲染 Io、星空、星云和大气辉光。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A/B + Image 的 billboard planet 技法演示。Common 中内嵌两张 16x16 Jupiter 调色表，并提供 smoothstep 过滤采样、simplex noise 和 Quake 风格 lava UV 扰动。Buffer A 生成 Jupiter 动态纹理：用噪声 mask 在两张 Jupiter 调色表之间混合，再叠加两组由噪声导数构造的旋涡速度场，把上一帧纹理按 combinedVelocity 回采样，形成行星云层的反馈流动。 Buffer B 是 sharpen pass，用中心减四邻域的方式增强纹理细节。Image pass 不是 raymarch 真球，而是用 generateSphereSurfaceWithMask 从屏幕圆盘恢复球面法线，再 generateSphericalUV 把 Buffer A/B 的 Jupiter 动态纹理投影到球面上。Io 使用静态纹理，星空和 nebula 使用外部 texture。大气层由 Fresnel/halo 计算，最后叠加红橙色 overlay。 ### 教学拆解建议 - 与真实 planet atmosphere、ray-sphere 大气散射条目做层级区分。 - 可抽取“上一帧纹理 advect 行星云带”的技术页。 - 检查外部 Io/star/nebula 纹理在本地 viewer 的媒体状态。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：多 Pass 管线、反馈 Buffer…

**独特亮点**

远景行星不一定要真 3D 几何，屏幕圆盘恢复球面法线就足够。；行星云带可用上一帧反馈加噪声导数速度场产生缓慢流动。；内嵌小调色表配合 smoothstep filtering，可以避免依赖大贴图。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#88 Space Orb / 2D 风格化行星 renderer、#244 Sunrise on saturn / CC0 的环状行星日出 shader、#428 Ethereal / 短代码的体积分形渲染、#882 Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader

**边界与注意**

- 是固定构图的 billboard 插画，不适合近距离绕行星飞行。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #244 Sunrise on saturn / CC0 的环状行星日出 shader

- 原站：https://www.shadertoy.com/view/DldXDX
- 深读：[doc](../../../01-深读源文档/逐篇分析/DldXDX-Sunrise_on_saturn.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射、曝光、Tone Mapping、Gamma 与调色、球、平面、盒与解析最近命中、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 2，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个 CC0 的环状行星日出 shader。它用球体相交、环平面相交和简单折射/反射模拟行星边缘与大气辉光，用多频 sine 生成土星环纹和阴影，再通过 ACES 与旋转方向 blur 做出金色科幻日出。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Buffer B + Image。Buffer A 做基础空间几何：raySphere2 求行星球体相交，rayPlane 求环平面相交。planet 用球体厚度近似大气/折射，混合反射天空和穿过行星边缘的 refracted sky；rings 在倾斜平面上按半径用多组 sine 生成环纹，并用行星遮挡太阳方向来做环上的阴影。 Buffer B 是后期：先减一点偏色，用 ACES 近似 tone mapping，再用 dblur 做 30 次旋转采样的方向性 blur，制造太空中并不物理但很漂亮的“雾状环光”。Image pass 只对 Buffer B 做 sqrt/gamma。源码描述标注 CC0。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。 学习说明： 一个 CC0 的环状行星日出 shader。它用球体相交、环平面相交和简单折射/反射模拟行星边缘与大气辉光，用多频 sine 生成土星环纹和阴影，再通过 ACES 与旋转方向 blur 做出金色科幻日出。 学习要点： - 这篇的核心是解析几何构图：行星用球体相交，环带用倾斜平面相交，后期再强化日出和环光。 - planet() 用大气球的入/出厚度、Fresnel 和折射方向近似行星边缘辉光，不做完整大气散射积分。 - rings() 把半径 r 输入多组 si…

**独特亮点**

行星环可以作为倾斜平面处理，半径函数负责环带纹理和宽度裁切。；行星遮挡太阳方向的 sphere intersection 能给环带提供简单可信的阴影。；真实太空没有雾状 blur，但艺术后期能显著提升科幻图像的冲击力。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#997 Jupiter and Io / billboard 行星渲染示例、#666 Stars and galaxy / CC0 的程序星空与银河背景 shader、#88 Space Orb / 2D 风格化行星 renderer、#333 Gravitational waves / 把水波反馈用于引力波视觉化的 shader

**边界与注意**

- Buffer B 使用了若干外部小函数，作者在注释中分别标明 WTFPL/MIT/Unknown 来源。
- 物理大气和环粒子都很简化，重点是画面构图和后期。

### #453 Pegasus Galaxy / 4k intro 风格的银河生成 shader

- 原站：https://www.shadertoy.com/view/lty3Rt
- 深读：[doc](../../../01-深读源文档/逐篇分析/lty3Rt-Pegasus_Galaxy.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shaping、阈值、Mask 与图层混合、火焰、等离子与燃烧密度场、平铺、极坐标、对称与重复图案、Value、Gradient、Perlin 与 Simplex Noise
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个 4k intro 风格的银河生成 shader。它用多层 fbm、星点高次阈值、螺旋盘密度和后期噪声合成出明亮星系核心、灰蓝旋臂和紫红宇宙背景，适合学习 procedural galaxy 背景的分层方法。

**做法拆解**

### 当前代码阅读 代码提供 2D/3D noise、fbmslow 和 fbm。mainImage 从相机方向构造空间位置 cpos，先用高次幂 fbm 生成星点和背景星云，再分多层沿星系盘累积云状密度。核心区域用更强的噪声幂和颜色增益变亮，外侧螺旋盘用随半径和角度变化的密度形成旋臂。 输入包含 musicstream，作者说明它来自 Pegasus 4k intro。代码尾部还带有类似老电视/扫描线的噪声和亮度处理，使画面有 demoscene 质感。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：Hash、随机、噪声与 fBM、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：核心样本。 学习说明： 一个 4k intro 风格的银河生成 shader。它用多层 fbm、星点高次阈值、螺旋盘密度和后期噪声合成出明亮星系核心、灰蓝旋臂和紫红宇宙背景，适合学习 procedural galaxy 背景的分层方法。 学习要点： - 星点可以用噪声的高次幂阈值化生成，越高次越稀疏锐利，适合从连续噪声中“筛”出亮星。 - 银河盘适合分为背景星云、盘面尘埃、核心高光和细星点多层叠加，每层使用不同尺度、幂次和色彩权重。 - 用不同频率的 fbm 控制大云雾和小颗粒，能避免单尺度噪声感，也能把星云背景与盘面细节分开。 - 扫描线、噪声、暗角等后期不是主体算法，但能强化 4k intro / demoscene 的画面气质。 练习方向： - 第一阶段用 fBM 高次幂生成稀疏星点。单独调幂次、阈值、曝光和颜色，观察星点密…

**独特亮点**

星点可以用噪声的高次幂阈值化生成，越高次越稀疏锐利。；银河盘适合分为背景星云、盘面尘埃、核心高光和细星点多层叠加。；用不同频率的 fbm 控制大云雾和小颗粒，能避免单尺度噪声感。；适当的扫描线/噪声后期能强化 demoscene 画面气质。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...、#441 [NV15] Impact / 包含自生成音频的行星撞击短片、#88 Space Orb / 2D 风格化行星 renderer、#99 Awesome star / 程序化恒星 shader

**边界与注意**

- 来源是 Pegasus 4k Intro 的 galaxy shader，复用前需要确认该 intro/code 的授权边界。
- 视觉目标是艺术化星系，不是天体物理模拟。
- musicstream 输入在本地截图中只是 pass 依赖，文档暂未验证音频驱动对画面的影响。

### #509 Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer

- 原站：https://www.shadertoy.com/view/MdtGRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdtGRl-Protoplanetary_disk.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：体积受光、阴影密度与发光载荷、火焰、等离子与燃烧密度场、包围代理、分层查询与混合加速
- Pass/Input：pass image 1；input keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个圆柱包围内的体积尘埃盘 renderer。它用噪声扰动的扁平 disk SDF 作为密度源，沿射线累积尘埃颜色和中心恒星光，生成斜视原行星盘与星空背景。

**做法拆解**

### 当前代码阅读 单 Image pass，输入噪声纹理和 keyboard。pn 通过纹理噪声实现 iq 风格 3D noise，fpn 叠加几层噪声。Disk 定义扁平盘状距离，Ring 定义细环，map 把盘面距离、环和旋转噪声通过 smin 混合成尘埃密度场。 主渲染先用 Raycylinderintersect 把 ray 限定到一个包围 cylinder，避免在空宇宙里浪费步数。随后最多 56 步 raymarch：当 d < 0.1 时计算局部密度 ld，在 DENSE_DUST 下还沿中心方向比较 map(pos + 0.2*stardir) 增强内部遮蔽感。颜色由 computeColor(td, radius) 根据累计密度和半径生成，中心点光按 1 / r^3 加入，背景用噪声生成星点。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。 学习说明： 一个圆柱包围内的体积尘埃盘 renderer。它用噪声扰动的扁平 disk SDF 作为密度源，沿射线累积尘埃颜色和中心恒星光，生成斜视原行星盘与星空背景。 学习要点： - 这条是有界体积尘埃盘案例，重点是包围体优化、SDF/noise 密度和中心光源合成。 - Raycylinderintersect 先求 ray 与圆柱包围体的 near/far，避免在空宇宙里浪费体积步数。 - Disk、Ring 和旋转 fBM 通过 smin 生成尘埃密度线索，这里…

**独特亮点**

对局部体积目标先做 cylinder/sphere 包围相交，能显著减少空步进。；盘面密度可由扁平 SDF 加噪声扰动得到，比完整流体模拟简单。；根据累计密度和半径双变量映射颜色，能同时表达遮蔽和中心热光。；Dithering 步长扰动可以减少体积 banding，并增加尘埃颗粒感。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#605 Dusty nebula 4 / 体积星云 shader、#198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...、#441 [NV15] Impact / 包含自生成音频的行星撞击短片、#99 Awesome star / 程序化恒星 shader

**边界与注意**

- License 是 CC BY-NC-SA 3.0，公开复用需过滤。
- 体积密度是艺术化近似，不是天体物理模拟。
- keyboard 只控制 zoom，当前静态截图不覆盖交互视角。

### #666 Stars and galaxy / CC0 的程序星空与银河背景 shader

- 原站：https://www.shadertoy.com/view/stBcW1
- 深读：[doc](../../../01-深读源文档/逐篇分析/stBcW1-Stars_and_galaxy.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：曝光、Tone Mapping、Gamma 与调色、Hash、伪随机与采样序列、球、平面、盒与解析最近命中、Cubemap、视频、体纹理与外部数据解码
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的程序星空与银河背景 shader。它用球面天空坐标、hash 星点、fbm 星云和 ACES 调色组合出带经纬网格、星团和大气渐变的天文视觉，可作为无贴图太空背景和星图式 UI 的参考。

**做法拆解**

### 当前代码阅读 代码是单 pass 纯程序生成。stars 与 hash/noise 负责大量点状恒星，galaxy 和 fbm 叠出右侧的尘埃带与亮核，sky 组合大气渐变、月球/行星遮挡和网格投影。toSpherical、raySphere、grid 说明它不是简单贴图，而是把屏幕射线映射到球面或天空坐标后再着色。 调色上使用 blackbody、hsv2rgb 和 aces_approx，把星点冷暖、银河亮核和最终曝光压到比较自然的范围。原描述标了 CC0，适合作为可学习的程序星空背景模板。 ### 教学拆解建议 - 标签建议：程序星空、球面坐标、hash 星点、fbm 银河、blackbody、ACES、混合授权复查。 - 授权处理：保留逐段来源说明；不要把整份代码直接标成无顾虑 CC0 模板。 - 教学中可将其拆成天空坐标、恒星层、银河层、UI 网格层四个模块。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：Hash、随机、噪声与 fBM、坐标系统、时间驱动与调色。难度 3，定位：核心样本。 学习说明： 一个 CC0 的程序星空与银河背景 shader。它用球面天空坐标、hash 星点、fbm 星云和 ACES 调色组合出带经纬网格、星团和大气渐变的天文视觉，可作为无贴图太空背景和星图式 UI 的参考。 学习要点： - 视线方向先转球面天空坐标，星点、银河、经纬网格和天体遮挡都共享同一全天空坐标系。 - stars 用 hash cell 生成多层恒星，galaxy 用 fBM、曲线距离和亮核项生成弥散尘埃带。 - black…

**独特亮点**

球面坐标适合做全天空星图、圆顶投影和行星边缘。；hash 星点与 fbm 星云分层，可以同时表现清晰恒星和弥散星尘。；黑体/HSV/ACES 组合能让高亮星体不过度死白。；经纬网格叠加可以把普通星空变成更有信息感的观测界面。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#244 Sunrise on saturn / CC0 的环状行星日出 shader、#88 Space Orb / 2D 风格化行星 renderer、#428 Ethereal / 短代码的体积分形渲染、#619 No Man's Starfield / 程序化星图飞行 shader

**边界与注意**

- 这是艺术化星空，不追求真实星表或物理尺度。
- 网格线会明显占画面，做纯背景时可能需要关闭或弱化。
- 单帧足以判断主体，但时间变化和交互价值较弱。

### #890 Star Nest / 体积化的 kaliset 分形星云 shader

- 原站：https://www.shadertoy.com/view/XlfGRj
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlfGRj-Star_Nest.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit_kaliset_star_nest_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个体积化的 kaliset 分形星云 shader。它沿视线多步采样，每个采样点再做多次折叠迭代，把迭代变化量累积为星尘密度和亮点强度。视觉上接近深空星团照片：大量微小星点、暗尘埃和蓝白高亮云核。适合学习“分形公式如何变成体积星云”。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。代码顶部参数非常关键： - iterations 17 - volsteps 20 - formuparam - darkmatter - distfading - saturation 主循环分两层：外层沿视线做 volsteps 体积采样，内层对点做折叠/迭代公式，累积 a 作为亮度和密度。darkmatter 抑制靠近相机的过亮部分，distfading 让远处渐弱，最后按饱和度混合颜色。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：空间重复、镜像、折叠与分形距离估计、云、雾、烟与体积积分。难度 3，定位：核心样本。 学习说明： 一个体积化的 kaliset 分形星云 shader。它沿视线多步采样，每个采样点再做多次折叠迭代，把迭代变化量累积为星尘密度和亮点强度。视觉上接近深空星团照片：大量微小星点、暗尘埃和蓝白高亮云核。适合学习“分形公式如何变成体积星云”。 学习要点： - 外层 volsteps 沿视线提供空间深度，内层 iterations 对每个采样点做 kaliset 折叠；这是把分形公式转成体积星云的核心结构。 - 亮度来自轨道长度变化量 abs(length(p)-pa) 的累计，而不是某个最终距离值；变化越剧烈的位置越像星尘和亮点。 - darkmatter 是构图参数，用来压暗近处过亮密度并挖出暗尘埃层次，学习时不要按字面理解成天体物理。 - distfading、saturation 和 vec3(s,s*s,s*s*s*s) 的通道权重共同决定星云的深…

**独特亮点**

外层 raymarch + 内层分形迭代，是星云/尘埃场的高性价比结构。；darkmatter 这种参数可以人为压暗近处密度，避免画面糊成一团。；把亮度累积和颜色饱和度分开调，容易得到天文照片感。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#88 Space Orb / 2D 风格化行星 renderer、#198 Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre...、#428 Ethereal / 短代码的体积分形渲染、#619 No Man's Starfield / 程序化星图飞行 shader

**边界与注意**

- 没有真实天体物理，只是视觉上像星云。
- 结构高度参数化，换参数会从星云变成抽象噪声。

### #247 Nebula Explained / 极短的反馈式体积星云 shader

- 原站：https://www.shadertoy.com/view/DlySDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/DlySDD-Nebula_Explained.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：3 / 案例，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue_volume_feedback_nebula）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1，volume 1；预览 完整可预览

**为什么读它**

一个极短的反馈式体积星云 shader。它把 volume 噪声与 dot(sin(pos), cos(pos.yzx)) 组合成空间密度，用 100 步沿射线累积，再把上帧颜色错通道反馈形成色差拖尾。

**做法拆解**

### 当前代码阅读 两 pass：Image 只显示 Buffer A，color = texture(iChannel0, coord/res.xy)。Buffer A 才是主体，它有三个输入：上帧 Buffer A、一个 volume 噪声、一个 2D 随机纹理。开头 color = vec4(0, texture(iChannel0, coord/res.xy)/.7) 把上帧内容衰减并错位到后续通道，用很少代码制造 chromatic feedback。 主循环固定 100 步。每步用随机纹理给起点加一点抖动，沿视线 dir 取样 pos，再用 pos.xz *= mat2(cos(iTime*.1 + asin(vec4(0,1,-1,0)))) 做紧凑的 y 轴旋转。亮度累积到红通道：分母是 abs(texture(iChannel1,pos*.1).r + dot(sin(pos), cos(pos.yzx)))，也就是 3D 噪声体加 gyroid-like 三角周期场，越接近零越亮。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分。难度 3，定位：案例样本。 学习说明： 一个极短的反馈式体积星云 shader。它把 volume 噪声与 dot(sin(pos), cos(pos.yzx)) 组合成空间密度，用 100 步沿射线累积，再把上帧颜色错通道反馈形成色差拖尾。 学习要点： - …

**独特亮点**

code-golf 场景常把“噪声 + gyroid + 反比分母”压成一行来生成高亮丝状体积。；反馈 buffer 不只用于累积，也能通过通道错位产生低成本色差。；随机纹理抖动起点能减轻固定步长 raymarch 的条纹。；文档整理时要把本地 renderer 能力和原 Shadertoy 输入类型分开记录。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#997 Jupiter and Io / billboard 行星渲染示例、#428 Ethereal / 短代码的体积分形渲染、#882 Clickable Starfield / 可点击的程序化星场/宇宙浏览 shader、#582 Warp speed / 极简的 warp speed shader

**边界与注意**

- 历史预览图为黑屏；当前分析以源码和缩略图为准，补图时需要确认 volume atlas 与 feedback 历史都正常。
- 代码高尔夫写法可读性低，很多构造依赖 GLSL 构造器和隐式类型细节。
- 画面强依赖外部 3D volume 噪声，不能仅靠源码完整复现。

### #352 [NV15] Space Curvature / 空间弯曲主题的科幻 shader

- 原站：https://www.shadertoy.com/view/llj3Rz
- 深读：[doc](../../../01-深读源文档/逐篇分析/llj3Rz-_NV15_Space_Curvature.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_space_curvature_vr_sound_quality）
- 技术标签：扭曲、弯曲、位移与非严格距离场、球、平面、盒与解析最近命中
- Pass/Input：pass image 1，sound 1；input texture 3；预览 完整可预览

**为什么读它**

一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体大气边缘和 VR 入口。

**做法拆解**

### 当前代码阅读 Image pass 加一个 Sound pass。Image 里有两套求交：球体用解析 shpIntersect raytrace，弯曲网格平面用 rayMarch 在 map 距离场中推进。sphDistance、sphSoftShadow、sphNormal 是 IQ 的球体辅助函数，用来做行星交点、软阴影和大气距离。 背景通过 fancyCube 从 2D texture 采样构造近似 cube lookup，再叠加 voronoi 星点和雾状星云。球体表面也不是模型贴图，而是从 texture 噪声中混出陆地、云层和边缘大气。网格的弯曲来自 map 中对球体距离/平面的组合：靠近球体时平面高度被压弯，raymarch 后再画线格和光晕。 代码还实现了 mainVR，说明它面向 NV15/VR 展示，能从 VR ray origin/ray dir 渲染同一场景。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：相机射线与解析几何求交、SDF 基元、布尔组合与 Raymarching。难度 4，定位：案例样本。 学习说明： 一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体大气边缘和 VR 入口。 学习要点： - 球体这类简单几何用解析求交，复杂形变平面再交给 raymarch，能减少无意义的 marching 成…

**独特亮点**

球体这类简单几何用解析求交，复杂形变平面再交给 raymarch。；网格线可以在变形曲面命中后用局部坐标画出来。；大气辉光可用视线到球体的距离做解析近似，不必体积积分。；mainVR 可以让 Shadertoy 作品保留 VR 渲染路径。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#97 Hot Shower / 短小的热流冲刷行星 shader、#846 BlackHole / 朴素黑洞引力弯曲 shader、#441 [NV15] Impact / 包含自生成音频的行星撞击短片、#816 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器

**边界与注意**

- 空间弯曲是视觉比喻，不是广义相对论物理模拟。
- 背景和星球细节依赖噪声/纹理采样，不是真实天体数据。
- 声音 pass 很小，主要是伴随氛围，不影响图像结构。

### #582 Warp speed / 极简的 warp speed shader

- 原站：https://www.shadertoy.com/view/Msl3WH
- 深读：[doc](../../../01-深读源文档/逐篇分析/Msl3WH-Warp_speed.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：轨道陷阱、迭代统计与分形材质、曝光、Tone Mapping、Gamma 与调色、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个极简的 warp speed shader。它沿屏幕射线采样重复空间，在每个采样点运行多次 Kali fractal fold，把折叠后的长度当作星云密度累积，再用 RGB 偏置和时间旋转制造高速穿越星场的错觉。

**做法拆解**

### 当前代码阅读 单 Image pass，代码很短。uv 是以屏幕中心归一化的视线，时间驱动横向偏移和一个二维旋转矩阵。外层循环 r < 100 沿着 s 从近到远累计样本，点位置为 init + s * vec3(uv, 0.143)，其中 init.z 随时间推进并对 p.z 做 mod(p.z, 2.0)，制造穿越重复体积的感觉。 内层循环 10 次执行 Kali-style fold：p = abs(p * 2.04) / dot(p, p) - 0.75。每个距离样本用 length(p*p) 贡献到亮度 v，并乘以 smoothstep(0.0, 0.5, 0.9 - s) 控制远处衰减。颜色累积时对 RGB 加不同偏置，得到紫色和青色的 warp streak。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：星空、星云、行星与宇宙尺度、性能、压缩表达、Code Golf 与 Demoscene 技巧、音频、鼠标、键盘与交互控制。难度 2，定位：案例样本。 学习说明： 一个极简的 warp speed shader。它沿屏幕射线采样重复空间，在每个采样点运行多次 Kali fractal fold，把折叠后的长度当作星云密度累积，再用 RGB 偏置和时间旋转制造高速穿越星场的错觉。 学习要点： - 这篇是 fractal accumulation space tunnel，不是音频可视化；musicstream 只是元数据残留。 - 外层约 100 次沿屏幕射线采样，内层 10 次 Kali-style fol…

**独特亮点**

Kali fold 可以用很少代码生成高密度星云/隧道纹理。；p.z = mod(p.z, period) 是制作无限前进感的简单方法。；外层 ray accumulation 加内层 fractal fold，适合做 space tunnel 但代码量很小。；颜色偏置可以直接放在累积项里，不必先生成灰度再调色。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#428 Ethereal / 短代码的体积分形渲染、#846 BlackHole / 朴素黑洞引力弯曲 shader、#97 Hot Shower / 短小的热流冲刷行星 shader、#816 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器

**边界与注意**

- 没有真实相机速度、星体尺度或物理运动模糊。
- 内层 10 次折叠乘外层 100 次采样，短代码不等于低成本。
- 视觉高度依赖固定参数 2.04、0.75 和 RGB 偏置，改动容易失去结构。

### #958 Sirenian Dawn / 程序化外星黎明地形 shader

- 原站：https://www.shadertoy.com/view/XsyGWV
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsyGWV-Sirenian_Dawn.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：4 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_relaxation_terrain_atmosphere_quality）
- 技术标签：高度场步进、割线与单值表面求根、光学深度、大气散射与行星天空、扭曲、弯曲、位移与非严格距离场、程序地形、LOD 与大尺度景观
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个程序化外星黎明地形 shader。它用噪声高度场和 relaxation marching 渲染红色荒原，再通过曲率、bump、非均匀雾、星空和低角度大气散射塑造行星日出。适合学习远距离地形 raymarch、地平线雾化和低太阳氛围构图。

**做法拆解**

### 当前代码阅读 Buffer A 是主渲染，Image 只是把 Buffer A 输出到屏幕。terrain 用带导数的噪声叠加出高度；map 把高度场转成距离；march 使用作者注释里的 relaxation marching，在远距离地形上放宽精度、减少步数。命中后用 normal、bump、curv 给岩石添加法线扰动和曲率暗部，再叠加 scatter 大气散射、IQ 风格非均匀 fog 和 stars。 这份代码的特色是把“宏大地形 + 低太阳 + 大气层”压进一个 terrain pass，视觉可信度主要来自雾、散射和远景压缩，而不是复杂模型。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、星空、星云、行星与宇宙尺度。难度 4，定位：核心样本。 学习说明： 一个程序化外星黎明地形 shader。它用噪声高度场和 relaxation marching 渲染红色荒原，再通过曲率、bump、非均匀雾、星空和低角度大气散射塑造行星日出。适合学习远距离地形 raymarch、地平线雾化和低太阳氛围构图。 学习要点： - 远距离 terrain 可以放宽 march 精度换取速度；雾和透视会掩盖远处采样精度下降。 - 高度场本身很简单，可信度来自 relaxation marching、bump 细节、曲率暗部和地平线氛围的组合。 - 曲率项能快速强化山脊、坑洼和岩石暗部，是外星荒原比普通噪声地面更有结构的关键。 - 天空散射和地表雾要一起调，才会形成晨昏的行星尺度感；只复制地形会变普通。 - Ima…

**独特亮点**

远距离 terrain 可以放宽 march 精度换取速度。；曲率项能快速强化山脊、坑洼和岩石暗部。；天空散射和地表雾要一起调，才会形成晨昏的行星尺度感。；Image pass 只做输出时，Buffer A 可以承担抗锯齿/反馈扩展空间。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#88 Space Orb / 2D 风格化行星 renderer、#97 Hot Shower / 短小的热流冲刷行星 shader、#619 No Man's Starfield / 程序化星图飞行 shader、#696 Black hole with accretion disk / 近似黑洞透镜 shader

**边界与注意**

- 地形是单高度场，没有洞穴、悬崖下穿或独立物体。
- 氛围强依赖固定红色调和低机位。
- 物理大气只是近似散射，不是真实行星模拟。

### #97 Hot Shower / 短小的热流冲刷行星 shader

- 原站：https://www.shadertoy.com/view/4lf3Rj
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lf3Rj-Hot_Shower.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_kaliset_hot_wind_volume_obstacle_quality）
- 技术标签：扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个短小的热流冲刷行星 shader。它用 tile-folded kaliset 分形作为体积流场，在球体附近按距离扭曲和增强密度，再沿视线积分出红色高温粒子流、热雾和被照亮的行星边缘。

**做法拆解**

### 当前代码阅读 单 Image pass，只有 63 行但效果集中。wind 是核心体积密度函数：先根据采样点到球体的距离算出扰动/辉光范围 d，在球体附近把流场坐标向外球形扰动，再加上 iTime*windspeed 让体积向一个方向流动。随后对坐标做 tile folding，并反复应用 p = abs(p)/dot(p,p)-fractparam，也就是 Kali 常用的 kaliset 迭代，生成热粒子状细节。 mainImage 沿相机 ray 做约 110 步体积累积。球体外部累积 wind(p)，越远越淡；第一次进入球体时记录基于法线方向和纹理扰动的行星表面亮度。最终颜色用 vec3(v, v*v, v*v*v) 把体积密度映射成红热色，再加上球体底色和暗角。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：星空、星云、行星与宇宙尺度、空间重复、镜像、折叠与分形距离估计、云、雾、烟与体积积分。难度 3，定位：案例样本。 学习说明： 一个短小的热流冲刷行星 shader。它用 tile-folded kaliset 分形作为体积流场，在球体附近按距离扭曲和增强密度，再沿视线积分出红色高温粒子流、热雾和被照亮的行星边缘。 学习要点： - 它不是物理流体，而是“障碍物距离变形 + Kaliset 分形密度 + 射线积分”的短代码热流模板。 - wind(p) 用点到球体的距离构造 d，再沿球面法线推开采样坐标，让热风看起来绕着行星流动。 - p=abs(p)/dot(p,p)-fractparam 迭代负责热尘、火花和高频粒…

**独特亮点**

p=abs(p)/dot(p,p)-c 这类分形迭代很适合生成火花、热风、粒子流。；在障碍物附近按距离扭曲体积坐标，可以让流场看起来被球体“绕开”。；体积值用 v, v^2, v^3 分别控制 RGB，能快速得到热色非线性。；单 pass 体积累积不一定需要 SDF 命中，只要密度函数和遮挡/球体判断清晰。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#846 BlackHole / 朴素黑洞引力弯曲 shader、#619 No Man's Starfield / 程序化星图飞行 shader、#5 Singularity [381] / 极短公式写成的旋转黑洞视觉、#582 Warp speed / 极简的 warp speed shader

**边界与注意**

- 物理上不是流体模拟，流动只是坐标滚动和分形密度。
- 颜色和镜头固定，作为通用“热风/太阳风”模块要暴露更多参数。
- 依赖噪声纹理通道做 dither/表面扰动，离线预览器要保证纹理加载正确。

### #5 Singularity [381] / 极短公式写成的旋转黑洞视觉

- 原站：https://www.shadertoy.com/view/3csSWB
- 深读：[doc](../../../01-深读源文档/逐篇分析/3csSWB-Singularity_381_.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_log_polar_blackhole_formula_quality）
- 技术标签：性能预算、压缩表达与 Demoscene、扭曲、弯曲、位移与非严格距离场、Domain Warp、湍流与嵌套噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短公式写成的旋转黑洞视觉。它用屏幕坐标扭曲、对数螺旋、正弦波累积和指数调色，在单 pass 中制造黑色中心、彩色吸积盘和透镜式亮环。

**做法拆解**

### 当前代码阅读 单 Image pass，属于 code-golf 公式 shader。代码把屏幕坐标中心化后，用一个对角向量和 dot(b,b) 构造透视/引力式扭曲，再用 log(a)、时间和旋转矩阵把坐标变成螺旋空间。 循环 9 次对 v 做正弦扰动并累计 w，相当于生成一组旋转波纹。最终颜色用指数嵌套表达：c.x 控制红蓝梯度，w 控制波纹明暗，吸积盘半径项强化亮环，1.0 / a 让中心变暗，abs(length(p)-0.7) 生成外圈 rim highlight。它是数学视觉近似，不做真实广义相对论光线追踪。 ### 教学拆解建议 - 教学书中需要单独列出“公式黑洞 vs 物理黑洞/透镜追踪”的差异。 - 可把本条和 Interstellar、Dying Universe 放在太空主题下的三个层级：点星场、公式吸积盘、场景化宇宙。 - 前端副标题可补“381 字符 code-golf 黑洞公式”，帮助用户预期它的可维护性。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：星空、星云、行星与宇宙尺度、坐标系统、时间驱动与调色。难度 2，定位：案例样本。 学习说明： 一个极短公式写成的旋转黑洞视觉。它用屏幕坐标扭曲、对数螺旋、正弦波累积和指数调色，在单 pass 中制造黑色中心、彩色吸积盘和透镜式亮环。 学习要点： - 这篇是公式黑洞意象，不是物理黑洞模拟；教学时应把“坐标扭曲造成的视觉隐喻”和“光线弯曲积分”分开。 - log(radius) 进入角度或旋转矩阵后，会把径向变化转成螺旋相位，非…

**独特亮点**

对数半径 + 时间旋转很适合做吸积盘、旋涡和能量环。；多次正弦扰动可在很少代码里制造复杂波纹。；指数形式的色彩映射能让亮区迅速聚焦，适合 code-golf 发光效果。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#97 Hot Shower / 短小的热流冲刷行星 shader、#428 Ethereal / 短代码的体积分形渲染、#441 [NV15] Impact / 包含自生成音频的行星撞击短片、#186 Warp Speed 2 / 单 pass 短代码 warp/starfield shader

**边界与注意**

- 不是物理黑洞模拟，也没有真实光线弯曲积分。
- 代码高度压缩，可读性和可控性低。
- 适合当“公式灵感”学习，不适合作为可维护场景框架。

### #186 Warp Speed 2 / 单 pass 短代码 warp/starfield shader

- 原站：https://www.shadertoy.com/view/4tjSDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tjSDt-Warp_Speed_2.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：性能预算、压缩表达与 Demoscene
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

Warp Speed 2 是一个单 pass 短代码 warp/starfield shader。它沿视线做约百步深度采样，在每个采样点用 abs(p * 2.04) / dot(p,p) - .9 一类混沌 folding 生成密度，再累积亮度和颜色形成高速星云隧道。metadata 中的 musicstream 没有被源码采样，画面主线是时间驱动的 folding 体积感。

**做法拆解**

### 当前代码阅读 代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：fractal-iteration: fractal iteration / folding。 - GLSL 行数：29 - GLSL 字节数：999 - 主要函数名：mainImage - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:musicstream https://soundcloud.com/jeanmicheljarre/zero-gravity-album-version-preview | - | ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、音频、鼠标、键盘与交互控制。难度 2，定位：案例样本。 学习说明： Warp Speed 2 是一个单 pass 短代码 warp/starfield shader。它沿视线做约百步深度采样，在每个采样点用 abs(p * 2.04) / do…

**独特亮点**

用“外层深度采样 + 内层 folding 迭代”可以在很短代码里生成体积星云/隧道感。；fract(p.z) 一类深度循环能制造无限前进感，适合 warp speed、隧道和短代码空间飞行。；把亮度累积和 tanh / gamma 压缩结合，能让高密度短代码效果不至于整体过曝。；metadata 中的 musicstream 未参与源码采样；要做音乐版应显式把 FFT 接入速度、增益或颜色。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#428 Ethereal / 短代码的体积分形渲染、#846 BlackHole / 朴素黑洞引力弯曲 shader、#582 Warp speed / 极简的 warp speed shader、#97 Hot Shower / 短小的热流冲刷行星 shader

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #428 Ethereal / 短代码的体积分形渲染

- 原站：https://www.shadertoy.com/view/ltB3DG
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltB3DG-Ethereal.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：3 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：性能预算、压缩表达与 Demoscene、曝光、Tone Mapping、Gamma 与调色、纹理坐标、过滤、LOD 与重采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个短代码的体积分形渲染。它用 kaliset 迭代生成密度，把许多球形切片沿视线累积，并通过时间/鼠标旋转获得柔和漂浮的星云质感。

**做法拆解**

### 当前代码阅读 单 Image pass，代码只有 45 行，但信息密度高。kset 对三维点做 20 次迭代折叠/归一化，生成 kaliset 分形密度；sphere 给 2D 切片做 raytraced sphere 约束；mainImage 再从 20 到 50 做体积步进，沿旋转后的坐标累计颜色。 输入纹理只采样一次，主要作为细节/扰动辅助。鼠标和时间控制旋转，使体积切片在二维屏幕上有连续的空间运动。 ### 教学拆解建议 - 标签建议：kaliset、分形体积、球壳采样、密度累积、星尘云雾、短代码高复杂度。 - 可与普通 fbm 云比较：fbm 更平滑可控，kaliset 更细碎但参数更敏感。 - 教学中建议单独解释 abs(p)/dot(p,p) 的反演折叠，否则读者很难理解密度来源。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：云、雾、烟与体积积分、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。 学习说明： 一个短代码的体积分形渲染。它用 kaliset 迭代生成密度，把许多球形切片沿视线累积，并通过时间/鼠标旋转获得柔和漂浮的星云质感。 学习要点： - kset 的 abs(p)/dot(p,p)-1 是反演折叠核心，能把简单空间变成细碎 kaliset 分形密度。 - 分形输出不是明确表面，而是发光密度；教学重点是迭代公式如何变成星尘体积。 - 主循环在多层球壳上求 ray-sphere 交点，再把旋转后的点送进 kset 累积颜色，避免整屏均匀噪声。 - …

**独特亮点**

Kaliset 迭代适合快速生成细碎、星尘状的体积纹理。；用球形切片限制体积范围，可以避免整屏均匀噪声。；低步数体积渲染应优先调曝光和衰减，保持云雾透明层次。；短 shader 可先保留迭代公式，再把相机和调色拆出来便于教学。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#582 Warp speed / 极简的 warp speed shader、#88 Space Orb / 2D 风格化行星 renderer、#186 Warp Speed 2 / 单 pass 短代码 warp/starfield shader、#997 Jupiter and Io / billboard 行星渲染示例

**边界与注意**

- 结构可控性弱，很难指定具体形状。
- 体积细节依赖迭代参数，微小参数变化会导致整体风格突变。
- 截图只能表达静帧云雾，无法完整呈现鼠标旋转带来的空间感。

### #846 BlackHole / 朴素黑洞引力弯曲 shader

- 原站：https://www.shadertoy.com/view/XdjXDy
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdjXDy-BlackHole.md)
- 学习位置：07 体积场与自然现象 / 星空、星云、行星与弯曲射线路径
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_naive_gravity_bent_blackhole_deep）
- 技术标签：扭曲、弯曲、位移与非严格距离场、平铺、极坐标、对称与重复图案、相机基底、视锥与射线生成
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个朴素黑洞引力弯曲 shader。它把每条屏幕射线当作粒子路径，固定步长积分位置，并用指向黑洞中心的 1/r 项不断改变射线方向；当路径穿过被压扁的 torus 吸积盘时，根据极坐标纹理和半径衰减累积金色光，进入黑洞球体后停止贡献。结果形成中央暗盘、弯曲吸积盘和强烈引力透镜错觉。 在学习地图里，它是“用简单路径弯曲理解黑洞视觉”的案例。它不追求物理正确，而是帮助学习者把黑洞画面拆成：弯曲路径、吸积盘、事件视界、半径衰减光晕。

**做法拆解**

### 当前代码阅读 相机围绕原点旋转，鼠标控制角度。ro 是摄像机位置，rd 是看向 lookAt 的射线方向。黑洞位置 bh=vec3(0)，半径 bhr=0.3，质量参数 bhmass=5.0*0.001。 核心路径积分在一个固定循环里： p 是光线当前位置，pv 是当前方向。每一步先沿当前方向前进，再根据到黑洞中心的方向 normalize(bhv) 和 1/r 强度改变方向。这就是朴素的引力弯曲：越靠近中心，方向改变越强。noncaptured 根据到黑洞球体的距离变成 0，射线进入事件视界后就不再继续贡献。 吸积盘不是通过真实几何求交，而是在每一步检查当前点是否落入一个被压扁的 torus： 把 y 方向乘 50，相当于把 torus 压成非常薄的盘。只要路径点穿过这个盘，就累积盘面颜色。由于射线路径会被黑洞弯曲，盘面采样自然会在图像上弯折到黑洞上下。 盘面纹理使用 xz 平面的极坐标： dr 是半径，da 是角度。角度被半径调制并随时间推进，形成旋转盘面纹理。texture(iChannel1, ra*vec2(0.1,0.5)).r 控制局部亮度。 盘面颜色： 越靠近黑洞半径，亮度越强；颜色从白黄到棕金渐变。循环中还不断加一层 glow： 这给黑洞边缘和盘面附近增加金色辉光。背景采样代码被注释掉，因此当前主要画面来自吸积盘和 glow。 ### 教学拆解 建议按六步读： 1. 先读相机。鼠标控制观察角度，决定吸积盘上下结构。 2. 再读路径循环。p 是位置，pv 是方向，方向每步被黑洞吸引。 3. 再读 noncaptured。进入黑洞球体后贡献被压到 0。 4. 再读压扁 torus。吸积盘来自 …

**独特亮点**

黑洞视觉可以先用简单方向积分近似，不必一开始实现完整 GR。；把射线方向按 1/r 拉向中心，会产生直观的引力透镜弯曲。；吸积盘可用压扁 torus 的命中测试实现。；极坐标纹理适合盘面旋转和环状细节。；中心附近的反平方辉光能快速增强高能天体感。

**学习动作**

- 在源码中定位“星空、星云、行星与弯曲射线路径”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#816 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器、#619 No Man's Starfield / 程序化星图飞行 shader、#582 Warp speed / 极简的 warp speed shader、#97 Hot Shower / 短小的热流冲刷行星 shader

**边界与注意**

- 不是物理准确黑洞：没有 GR geodesic、红移、Doppler beaming、frame dragging。
- 固定步长欧拉积分数值粗糙，近事件视界容易依赖参数。
- 背景弯曲采样当前被注释，画面主要靠吸积盘和 glow。
