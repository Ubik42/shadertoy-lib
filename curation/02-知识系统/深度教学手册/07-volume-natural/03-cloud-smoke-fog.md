# 7.3 云、烟、雾的多尺度密度场

[返回教学手册目录](../说明.md)

所属阶段：07 体积场与自然现象

组织边界、LOD、fBM 密度、风场和平流外观。

## 学习定位

### 要掌握的概念

- 云、烟、雾的多尺度密度场
- 组织边界、LOD、fBM 密度、风场和平流外观。

### 练习目标

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先分清主体来自表面、噪声还是体积积分，再看光照、消光和步长如何形成自然现象；相机、曝光和调色通常也是算法的一部分。

### 体积与雾的分层读法

云雾案例跨度很大，学习时先按“密度从哪里来、光怎么走”区分：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 基础体积积分 | #47 VolumetricIntegration、#468 Cloud raymarching、#633 Single Scattering | 密度、透射率、吸收、单次散射、固定步长与解析近似。 |
| 生产型云/天空 | #770 VOLUMETRIC CLOUD、#662 Production Sky Rendering、#689 Overcast Cloud | 噪声 atlas、分布图、LUT、多 pass 缓存和相机状态。 |
| 大气散射 | #759 Fast Atmosphere、#644 Atmospheric scattering explained | 行星球壳、Rayleigh/Mie、scale height、optical depth 和天空颜色。 |
| 场景内半透明云 | #981 Storm in a teacup | 先用 SDF 外壳定位云，再穿透硬表面分支并做少量内部采样；适合微缩场景。 |
| 短代码雾洞 | #1000 Nox、#970 Phosphor 2 | 基础距离场、多尺度扰动、`1./s` 或距离反比累积、`tanh` tone map；视觉强但物理性弱。 |
| 细线/丝状体积 | #991 Fur Space 3 | 沿 ray 穿过重复细线阈值时累积亮度，不寻找封闭表面。 |

### 49 个条目的人工子路线

这章要按“密度从哪里来、光路怎么算、数据是否预缓存”来读，不要只按云/烟/雾题材分类：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| 参与介质公式与采样 | #47 VolumetricIntegration、#633 Single Scattering | #807 Equi-Angular Sampling、#658 Volumetric Raymarching Sample、#315 Structured Vol Sampling | 主体是 transmittance、scattering、phase/PDF、步内积分或重要性采样。 |
| 入门密度云与固定步长 raymarch | #468 Cloud raymarching、#551 Volume raycasting | #3 Clouds、#912 Volumetric cloud、#583 Horizon Clouds、#889 Sky001 | `scene/map` 返回 density，不是 SDF distance；先学 view ray、light ray、early-out 和 jitter。 |
| 厚云层、云海与天气 slab | #812 Volumetric Overcast Clouds、#689 Overcast Cloud | #495 Above the clouds、#42 Cloud Ten、#219 Storm、#354 Weather、#612 Postcard | 云被限制在高度层/slab/地平线区间，重点是 coverage、厚度、自阴影和远景稳定性。 |
| 生产型云、噪声 atlas 与体数据缓存 | #770 VOLUMETRIC CLOUD、#662 Production Sky Rendering | #532 STARRY NIGHT、#707 Real time PBR Volumetric Clouds、#87 Volumetric lighting | 使用 buffer/atlas/LUT/cubemap page 缓存噪声、云图、大气或体积光照；#87 是 cubemap density/light page 的前向体积合成边界。 |
| 大气散射与行星天空 | #644 Atmospheric scattering explained、#121 Atmospheric Scattering Sample | #396 Atmosphere system test、#759 Fast Atmosphere、#268 doski canady、#275 The sun, the sky and the clouds | 主体是行星球壳、Rayleigh/Mie、optical depth、太阳角和 aerial perspective。 |
| 随机多次散射与高成本云 | #445 Photoreal Clouds、#807 Equi-Angular Sampling | #315 Structured Vol Sampling、#633 Single Scattering | 重点是概率采样、PDF、progressive accumulation、噪声收敛和能量偏差。 |
| 短代码雾洞与公式密度 | #1000 Nox、#284 Tiny Clouds | #386 Chill Smoke Orb、#62 Ether、#74 Xyptonjtroz、#112 Magnetismic | 靠距离扰动、倒数亮度、短 fBM/sine 和 tone map 成立，物理性弱但视觉骨架强。 |
| 烟柱、喷流、丝状体积和毛发壳 | #651 smoke columns、#164 jetstream | #991 Fur Space 3、#887 Fur Distance Field、#130 STELLAR CLOUDS、#796 hypertexture - trabeculum 2 | 密度沿圆柱、壳层、重复截面或纤维推进，重点是形状约束而非普通云。 |
| SDF/几何控制的体积物体 | #317 Cloudy Shapes、#245 textured ellipsoids | #409 Cloudy spikeball、#243 attic、#658 Volumetric Raymarching Sample | 表面/椭球/SDF 只是密度骨架或截断范围，不能按不透明 SDF 表面读。 |
| 海天、天气和场景综合 | #354 Weather、#268 doski canady | #275 The sun, the sky and the clouds、#612 Postcard、#707 Real time PBR Volumetric Clouds | 云雾与水面、太阳、大气、地平线和调色共同构图，适合学场景整合。 |

边界判断：如果只沿屏幕方向做 radial blur，应转到后处理；如果只是 2D 云纹理，应转到噪声/风格化；如果重点是天空 LUT，应按生产大气架构读；如果云只是场景里的一个半透明 SDF 分支，应回到大型场景或 SDF 组织。

#1000 Nox 应作为短代码云雾骨架读：基础空间距离 -> sine/fbm 扰动 -> 亮度累积 -> 动态范围压缩。不要把它和 #770 这种生产型体积云混在一个复杂度层级里。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #95 Volumetric cloud / 球形包围体内的体积云 raymarch shader | 已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_cloud_keyboard） | 一个球形包围体内的体积云 raymarch shader。密度由 sphere SDF + spiral/ridged noise 生成，光照用 HG phase、Beer-Lambert 和 powder effect 组合出柔软云边。 | [doc](../../../01-深读源文档/逐篇分析/4ldGRf-Volumetric_cloud.md) |
| #783 Cloud raymarching / 教学型体积云 marcher | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个教学型体积云 marcher。它用 FBM 密度函数定义球状云团，沿视线固定步长积分密度和透射率，必要时再沿太阳方向做短距离 light marching，展示云体渲染中 density、absorption、transmittanc… | [doc](../../../01-深读源文档/逐篇分析/WslGWl-Cloud_raymarching.md) |
| #704 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_raymarch） | 多点光体积 raymarch 教学 shader。它用 SDF 球体和平滑并集定义烟雾体积，用 fbm 扰动密度边界，在 opaque scene 深度前方做 Beer-Lambert 积分，并为每个采样点朝彩色点光二次 marching… | [doc](../../../01-深读源文档/逐篇分析/tsScDG-Volumetric_Raymarching_Sample.md) |
| #941 Clouds / 基于 fbm 密度场的体积云 raymarcher | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted_volumetric_clouds_quality） | 一个基于 fbm 密度场的体积云 raymarcher。它通过纹理噪声构造云密度，在有限高度云层中做 alpha 累积，并用沿太阳方向的一次额外采样近似云体受光。视觉上是柔软、写实但非物理的云海，适合学习低成本体积云、LOD 噪声和方向导… | [doc](../../../01-深读源文档/逐篇分析/XslGRr-Clouds.md) |
| #987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区 | 已深读，建议二次审计（reviewed_visual_and_code_textureless_overcast_clouds） | 一个 textureless overcast volumetric cloud shader。它用内置 simplex/fbm 噪声生成大面积云层密度，在单 pass 中沿视线做 50 步 Beer-Lambert 积分，再和解析天空色… | [doc](../../../01-深读源文档/逐篇分析/Xttcz2-Volumetric_Overcast_Clouds.md) |
| #79 Weather / 快速海上天气 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3） | 一个快速海上天气 shader。它用固定步数穿过云层体积生成大片云和太阳散射，用多层波函数生成海面法线，再把天空采样作为海面反射；云量参数同时驱动雨、闪电、远雾和镜头光斑，形成从阴雨到透光海面的动态天气。 | [doc](../../../01-深读源文档/逐篇分析/4dsXWn-Weather.md) |
| #256 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_nebula_preview_issue） | 这是一个高质量体积星云 raymarch 案例。它把星云限制在 AABB 云盒中，用 gyroid/fbm 生成卷曲密度场，用主视线积分可见云层，用太阳方向次级光线估计体积内部的透光与遮挡，再通过 Beer-Lambert、phase f… | [doc](../../../01-深读源文档/逐篇分析/DtdSz7-STELLAR_CLOUDS.md) |
| #751 Nox / 单 pass 短代码月夜云雾 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_nox_cloud_tunnel） | Nox 是一个单 pass 短代码月夜云雾 shader。它用圆柱式距离场作为基础空间，通过多尺度 sine 扰动和 1./s 密度累积形成隧道状云层，再用中心长度制造月亮/中心光晕。适合作为“短代码体积云”“月夜雾场”“压缩表达式教学”… | [doc](../../../01-深读源文档/逐篇分析/WfKGRD-Nox.md) |

### 横向比较顺序

- 密度场采样与体积积分：13 个。先读 #783 Cloud raymarching / 教学型体积云 marcher、#950 Sky001 / 单 pass 体积云入门 shader、#488 smoke columns / 体积烟柱 raymarch shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- Hash、噪声与多频程序信号：5 个。先读 #751 Nox / 单 pass 短代码月夜云雾 shader、#372 [SH17A] Tiny Clouds / 极短体积云 shader、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区 | 已深读，建议二次审计（reviewed_visual_and_code_textureless_overcast_clouds） | 一个 textureless overcast volumetric cloud shader。它用内置 simplex/fbm 噪声生成大面积云层密度，在单 pass 中沿视线做 50 步 Beer-Lambert 积分，再和解析天空色… | [doc](../../../01-深读源文档/逐篇分析/Xttcz2-Volumetric_Overcast_Clouds.md) |
| #950 Sky001 / 单 pass 体积云入门 shader | 已深读，建议二次审计（reviewed_visual_and_code_single_pass_volume_cloud_sky_deep） | Sky001 是一个单 pass 体积云入门 shader。它把天空问题缩小成一个水平云层：用噪声纹理构造 3D fbm 密度，沿视线从云底开始采样，按 alpha 前向合成颜色，再用方向密度差分模拟太阳照亮云边。它的优点是结构清晰，适合… | [doc](../../../01-深读源文档/逐篇分析/XsVGz3-Sky001_.md) |

本章学习目标：组织边界、LOD、fBM 密度、风场和平流外观。

## 本章技术分布

- Shader 数量：18
- 难度范围：2-5
- 角色结构：核心 8，进阶 6，教程 3，案例 1
- 预览能力：完整可预览 17，视觉可预览 1
- 整理质量：初次深读 18，二次复查 16，二次审计候选 18

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| fBM、Ridged 与多频分形信号 | 11 |
| 体积受光、阴影密度与发光载荷 | 7 |
| 扭曲、弯曲、位移与非严格距离场 | 5 |
| Diffuse、Specular、Rim 与经验补光 | 5 |
| 火焰、等离子与燃烧密度场 | 4 |
| 曝光、Tone Mapping、Gamma 与调色 | 3 |
| 闪电、极光、霓虹与发光能量线 | 3 |
| Hash、伪随机与采样序列 | 3 |
| 厚度、背光与次表面散射近似 | 2 |
| 星空、星云、行星与弯曲射线路径 | 2 |
| 波面、海洋、水滴与水面光学 | 1 |
| 光学深度、大气散射与行星天空 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 密度场采样与体积积分（13）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 fBM、Ridged 与多频分形信号、Diffuse、Specular、Rim 与经验补光、体积受光、阴影密度与发光载荷。 本章目标仍然是：组织边界、LOD、fBM 密度、风场和平流外观。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #783 Cloud raymarching / 教学型体积云 marcher | 2 | 教程 | 初学体积云时，把 scene 明确写成密度函数，不要和 SDF distance 混淆。；固定步长 raymarch 更容易解释体积积分，适合作为教学版本。；光照 marchin… |
| #950 Sky001 / 单 pass 体积云入门 shader | 3 | 核心 | 体积云入门可以先做固定高度 slab，再扩展到球形大气或地平线云海。；2D 纹理也能通过层偏移和插值构造伪 3D 噪声。；前向 alpha 合成配合早退条件，是实时体积渲染的基础… |
| #488 smoke columns / 体积烟柱 raymarch shader | 3 | 核心 | 先写清楚 Density(p)，再决定 raymarch 和合成方式；烟雾观感主要由密度场决定。；低频 turbulence 负责整体摆动，高频 noise 负责边缘破碎，两者分… |
| #875 Magnetismic / 扭曲磁场感的体积云 shader | 4 | 进阶 | 对空间先做反演再采样噪声，可以制造磁场/等离子体般的弯曲结构。；体积 march 中根据密度缩短步长，能把采样预算集中在亮区。；鼠标参数可以直接映射到场频率，适合做可探索的体积视… |
| #746 Cloudy Shapes / 程序化体积云形态实验 | 4 | 核心 | 体积云的 map 可以不是自然云场，也可以由 SDF 形状控制宏观轮廓。；jitter 起点能减少固定步长的层状纹理。；sum.a 作为剩余透射率，是前向体积累积的清晰写法。 |
| #963 Horizon Clouds / 地平线体积云 raymarch shader | 3 | 教程 | 用大球面限定云层入口，适合地平线视角的低空/远景云。；coverage 可通过 smoothstep 截断噪声，快速控制云量。；固定步长体积 march 中同时累积 T、颜色和 … |

### Hash、噪声与多频程序信号（5）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 fBM、Ridged 与多频分形信号、曝光、Tone Mapping、Gamma 与调色、体积受光、阴影密度与发光载荷。 本章目标仍然是：组织边界、LOD、fBM 密度、风场和平流外观。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #751 Nox / 单 pass 短代码月夜云雾 shader | 3 | 教程 | 单 pass 里用圆柱距离作为基础空间，可以快速得到隧道/云洞构图。；噪声循环不一定要完整 fbm，旋转坐标加 sine 点积也能形成云纹。；1./s 累积适合做简化体积亮度，但… |
| #372 [SH17A] Tiny Clouds / 极短体积云 shader | 3 | 案例 | 宏副作用如 s+=s 可以在短代码里隐藏 fBm octave 递增。；体积云不一定需要复杂光照，正确的密度阈值和天空底色已能成立。；p.xz += iTime 是最便宜的云层平… |
| #917 Cheap Cloud Flythrough / 低成本云层穿飞 shader | 3 | 核心 | 云不一定要用真实 SDF；密度阈值和加权累积就能产生可用的穿飞效果。；给 ray 方向/步长加微小随机扰动，可以减少噪声 slice 的规则条纹。；廉价云层的关键是尽量简单的 m… |
| #902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本 | 3 | 核心 | 2D 噪声纹理可以通过切片式采样模拟 3D noise，降低纯程序噪声成本。；相机路径和场景路径使用同一组 sin/cos 函数，可保持飞行方向与隧道弯曲一致。；云隧道不必求精确… |
| #15 Protean clouds / 完全程序化的三维体积云/星云 shader | 4 | 进阶 | 不一定要用昂贵噪声；变形周期网格也能产生丰富体积纹理。；可把“用于步长控制的密度”和“用于着色的密度”分开。；自适应步长适合平滑体积，但要小心 fog/opacity 积分一致性。 |

## 案例详解

### #95 Volumetric cloud / 球形包围体内的体积云 raymarch shader

- 原站：https://www.shadertoy.com/view/4ldGRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ldGRf-Volumetric_cloud.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：4 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_cloud_keyboard）
- 技术标签：fBM、Ridged 与多频分形信号、Diffuse、Specular、Rim 与经验补光、扭曲、弯曲、位移与非严格距离场、Hash、伪随机与采样序列、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个球形包围体内的体积云 raymarch shader。密度由 sphere SDF + spiral/ridged noise 生成，光照用 HG phase、Beer-Lambert 和 powder effect 组合出柔软云边。

**做法拆解**

### 当前代码阅读 单 Image pass 完成所有工作。noise() 采样 iChannel0 的噪声纹理，fbm() 叠加多尺度噪声；SpiralNoiseC() 通过不断旋转 sin/cos 波形生成卷曲的 ridged noise。VolumetricCloud() 以 Sphere(p, 4.) 为基础，再叠加 twisted spiral noise 得到云团密度边界。 主函数先读取 keyboard texture：按 1/2/3 会改变 ro.z，也就是 zoom；鼠标 x 轴控制绕云旋转。RaySphereIntersect() 先求射线与包围球的 near/far，避免在无云区域浪费步进。体积循环最多 64 步，遇到高 alpha、超过远端或走出体积会提前退出。 光照部分使用 HGPhase() 计算前向/后向 Henyey-Greenstein 相函数，BeerLaw() 做吸收，PowderEff() 模拟云边缘粉末感。最终用 front-to-back alpha blending 把云色混到解析天空里，并用 iChannel2 的噪声纹理做 dithering 降低条带。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 2:texture dithering/noise texture<br>0:texture iq noise texture<br>1:keyboard /presets/tex00.jpg | 0:4…

**独特亮点**

先用包围球求 ray interval，再进入体积步进，是云/雾 shader 的基础优化。；Spiral noise 适合生成卷曲、翻涌的云团边缘，比普通 fbm 更有雕塑感。；HG 前向/后向散射 + BeerLaw + Powder effect 是写实时云的可复用组合。；键盘 1/2/3 调 zoom、鼠标旋转的交互简单但适合调试体积形态。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#256 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例、#15 Protean clouds / 完全程序化的三维体积云/星云 shader

**边界与注意**

- 源码注释含 CC BY-NC-SA 3.0，复用时要注意署名和授权限制。
- 云团固定在球形包围体内，不包含真实天气层、高空风场或地形关系。
- 本地预览标记为 visual-only，键盘 zoom 和鼠标旋转需要人工抽检。

### #783 Cloud raymarching / 教学型体积云 marcher

- 原站：https://www.shadertoy.com/view/WslGWl
- 深读：[doc](../../../01-深读源文档/逐篇分析/WslGWl-Cloud_raymarching.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：体积受光、阴影密度与发光载荷、密度采样、吸收与前到后体积合成、fBM、Ridged 与多频分形信号、Sphere Tracing、命中条件与法线估计、厚度、背光与次表面散射近似
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个教学型体积云 marcher。它用 FBM 密度函数定义球状云团，沿视线固定步长积分密度和透射率，必要时再沿太阳方向做短距离 light marching，展示云体渲染中 density、absorption、transmittance 和 opacity 的基本关系。

**做法拆解**

### 当前代码阅读 单 Image pass，源码注释明确是学习 cloud raymarching。noise 是经典 3D value noise，fbm 叠三层并用固定矩阵旋转采样方向。scene(pos) 返回云密度而不是普通 SDF：0.1 - length(pos)*0.05 + fbm(pos*0.3)，大于 0 表示进入云体。 mainImage 设置围绕目标的相机，沿 ray 固定采样 sampleCount=64 次，步长 zMax/sampleCount。每步取 density，如果大于 0，就用 tmp = density/sampleCount 更新 transmittance T *= 1 - tmp*absorption，并把 opacity * tmp * T 作为白色云贡献累积。USE_LIGHT 宏打开时会沿太阳方向再做 sampleLightCount=6 次 light marching，计算光路 transmittance；默认截图中关闭了直接 light scattering，只显示 ambient cloud。 ### 教学拆解建议 - 标签建议：体积云入门、density field、固定步长积分、transmittance、absorption、light marching。 - 手册中应把它和 Perlin-Worley shape texture 放在相邻小节：一个讲密度资产，一个讲体积积分。 - 需要补图说明 ray sample 与 light sample 是两条不同积分路径。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙…

**独特亮点**

初学体积云时，把 scene 明确写成密度函数，不要和 SDF distance 混淆。；固定步长 raymarch 更容易解释体积积分，适合作为教学版本。；光照 marching 可用宏开关独立打开，先验证 density/alpha 再加光。；透射率低于阈值时 early out 是体积渲染的重要优化。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#751 Nox / 单 pass 短代码月夜云雾 shader、#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#746 Cloudy Shapes / 程序化体积云形态实验

**边界与注意**

- 云只有一个球状密度团，没有高度剖面、天气图、风场和多重散射。
- 默认 USE_LIGHT=0，截图没有真实太阳透射阴影。
- 固定步长容易在厚云和近景出现采样带状，需要 jitter 或自适应步长改进。

### #704 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader

- 原站：https://www.shadertoy.com/view/tsScDG
- 深读：[doc](../../../01-深读源文档/逐篇分析/tsScDG-Volumetric_Raymarching_Sample.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_raymarch）
- 技术标签：Diffuse、Specular、Rim 与经验补光、fBM、Ridged 与多频分形信号、GGX 微表面、PBR 与环境光照
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

多点光体积 raymarch 教学 shader。它用 SDF 球体和平滑并集定义烟雾体积，用 fbm 扰动密度边界，在 opaque scene 深度前方做 Beer-Lambert 积分，并为每个采样点朝彩色点光二次 marching 估计体积遮挡。

**做法拆解**

### 当前代码阅读 这是 single image pass，核心分成 opaque scene、volumetric SDF、体积积分和局部光源可见性。 关键路径： - IntersectOpaqueScene() 先处理地面、球形灯等不透明物体，得到普通几何深度、材质和法线。 - QueryVolumetricDistanceField() 用多个随时间运动的 sdSphere() 平滑合并成烟团体积，再叠加 fbm_4() 扰动边界。 - IntersectVolumetric() 在视线方向寻找进入体积的深度，最大深度受 opaque depth 限制，避免烟雾穿过前景几何。 - GetFogDensity(position, sdfDistance) 把 SDF 距离转成密度，内部区域密度高，边界柔和。 - BeerLambert() 做吸收衰减；GetLightVisiblity() 从体积采样点朝灯光方向二次 marching，估计光在雾内被遮挡的程度。 - CalculateLighting() 负责不透明物体直接光照，体积部分则在 Render() 的 raymarch loop 中累积散射和吸收。 - IsColorInsignificant() 这类早退判断帮助减少无贡献采样。 这个样本适合学习“体积雾如何和普通几何共存”：先求 opaque depth，再在其前方积分体积，并为每个体积采样点估计灯光可见性。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image |…

**独特亮点**

体积和不透明物体混合时，先求不透明深度，再把体积积分截断在该深度之前。；SDF 不只用于表面，也可以作为体积密度场的骨架，负值/近零区域转成 fog density。；点光照体积要估计 light visibility；否则彩色灯只会染色，不会有烟雾遮挡层次。；PERFORMANCE_MODE 这类宏适合给体积 shader 保留低端设备路径。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#963 Horizon Clouds / 地平线体积云 raymarch shader、#987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#372 [SH17A] Tiny Clouds / 极短体积云 shader

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 这是教学体积，不含真实相函数、多次散射、阴影缓存或时间稳定性优化。
- 多点光二次 marching 成本较高，移动端需要降低步数和灯光数量。

### #941 Clouds / 基于 fbm 密度场的体积云 raymarcher

- 原站：https://www.shadertoy.com/view/XslGRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/XslGRr-Clouds.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：3 / 核心，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_volumetric_clouds_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 2，volume 1；预览 完整可预览

**为什么读它**

一个基于 fbm 密度场的体积云 raymarcher。它通过纹理噪声构造云密度，在有限高度云层中做 alpha 累积，并用沿太阳方向的一次额外采样近似云体受光。视觉上是柔软、写实但非物理的云海，适合学习低成本体积云、LOD 噪声和方向导数光照。

**做法拆解**

### 当前代码阅读 单 Image pass，但依赖纹理和 volume 输入。noise 可以走 3D texture 或 2D texture 方式，map / map2 / map3 / map4 / map5 提供不同 octave 数量的 fbm 密度版本。raymarch 在云层 slab 内累积颜色和 alpha。 关键点是光照：它没有完整散射，也没有真正阴影体积，而是在每个 march step 只额外采样一次太阳方向的密度差，用方向导数近似“哪里受光、哪里变暗”。这个技巧让云层有体积感，但成本比梯度法低。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。 学习说明： 一个基于 fbm 密度场的体积云 raymarcher。它通过纹理噪声构造云密度，在有限高度云层中做 alpha 累积，并用沿太阳方向的一次额外采样近似云体受光。视觉上是柔软、写实但非物理的云海，适合学习低成本体积云、LOD 噪声和方向导数光照。 学习要点： - 这条是视觉优先的体积云入门样本，不是物理正确大气散射或完整云影模型。 - 云体先限制在有限高度 slab 内，raymarch 只在上下边界之间积分，减少空空间采样。 - map 将 fBM 噪声、低频覆盖和高度衰减合成密度，云轮廓来自噪声场与高度项共同裁切。 - 近处使用更多 octave，远处减少细节并增大步长，是体积云实时性能的核心取舍。 - 沿太阳方向额外采样一次密度差近似方向导数，比完整三维梯度便宜，却能给云边和…

**独特亮点**

云体可先限制在 slab 高度范围内，减少无效 march。；使用不同 octave 数量的 map 函数，近处细节多、远处细节少。；用 blue/noise texture 抖动起点，减少 banding。；方向导数可替代完整法线梯度，给云层提供廉价光照。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#79 Weather / 快速海上天气 shader、#950 Sky001 / 单 pass 体积云入门 shader、#980 Cloud Ten / 低空穿越云海的体积云 shader、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader

**边界与注意**

- 依赖纹理/volume 输入，本地渲染要确认媒体映射完整。
- 不是物理散射模型，不适合作为真实大气模拟依据。
- 版权注释有严格限制；本地理解可以，后续训练/发布要过滤。

### #987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区

- 原站：https://www.shadertoy.com/view/Xttcz2
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xttcz2-Volumetric_Overcast_Clouds.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_textureless_overcast_clouds）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、fBM、Ridged 与多频分形信号、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 textureless overcast volumetric cloud shader。它用内置 simplex/fbm 噪声生成大面积云层密度，在单 pass 中沿视线做 50 步 Beer-Lambert 积分，再和解析天空色混合，形成厚云遮天的效果。

**做法拆解**

### 当前代码阅读 这是单 Image pass、无外部纹理的体积云 shader。源码保留了跨 GLSL/HLSL/C++ 的宏包装，但 Shadertoy 下核心路径是 setup_camera()、render()、render_clouds()。 相机固定在接近地面的点向上看。render_sky_color() 根据视线方向和固定太阳方向生成蓝天与太阳高光。若 ray 方向过低则直接返回天空，否则 render_clouds() 从云层下方开始沿 ray marcher 采样 50 步，步长来自 cld_thick / cld_march_steps。密度 density_func() 使用 textureless simplex/fbm noise，叠加 cld_wind_dir 做随时间漂移，并用 cld_coverage 阈值控制云覆盖。 体积积分通过 volume_sampler_t 保存 transmittance、颜色和 alpha。integrate_volume() 使用 Beer-Lambert 衰减更新 T，再用 illuminate_volume() 给样本提供高度相关亮度。最后 cloud alpha 会乘一个 horizon cutoff，避免贴近地平线的伪影。输出用 linear_to_srgb() 转换。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 与 …

**独特亮点**

体积云不一定需要 noise texture；内置 simplex/fbm 可直接生成密度。；用 coverage 阈值控制密度，可以快速从碎云切到阴天云层。；volume_sampler_t 把 transmittance、color、alpha 封装起来，便于复用积分逻辑。；horizon cutoff 可以减少低角度 raymarch 的边界问题。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#963 Horizon Clouds / 地平线体积云 raymarch shader、#704 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader

**边界与注意**

- 单 pass 没有预计算 noise atlas，密度噪声每像素重复计算，成本集中在 Image pass。
- 光照是简化高度亮度，不像多 pass 体积云那样沿太阳方向采样 shadow。
- 相机和云层结构较固定，主要适合作为 overcast sky 背景案例。

### #79 Weather / 快速海上天气 shader

- 原站：https://www.shadertoy.com/view/4dsXWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dsXWn-Weather.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：波面、海洋、水滴与水面光学、闪电、极光、霓虹与发光能量线、体积受光、阴影密度与发光载荷
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个快速海上天气 shader。它用固定步数穿过云层体积生成大片云和太阳散射，用多层波函数生成海面法线，再把天空采样作为海面反射；云量参数同时驱动雨、闪电、远雾和镜头光斑，形成从阴雨到透光海面的动态天气。

**做法拆解**

### 当前代码阅读 这是单 pass 天气系统，声明了 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。作者没有做严格物理模拟，而是先用 CameraPath 生成移动相机，再根据射线方向决定渲染天空或海面。 天空部分 GetSky 会计算射线与云层底部/顶部的交点，在 CLOUD_LOWER 到 CLOUD_UPPER 之间固定走 55 步。每步通过 3D FBM 得到云密度，再用沿太阳方向的二次采样 GetLighting 估计云的受光。海面部分 SeaFBM 用多层正弦和噪声生成浪高，SeaNormal 按距离调整采样尺度，GetSea 用反射方向再次调用 GetSky，所以海面反射会带出真实的天空和云层颜色。 天气强度由 cloudy 控制，云多时会出现 lightning/flash 和雨线；晴一点时会出现更强的太阳 glare。最后用距离雾、雨线混合、gamma 和 vignette 做整体气氛。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：水体与海面、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。 学习说明： 一个快速海上天气 shader。它用固定步数穿过云层体积生成大片云和太阳散射，用多层波函数生成海面法线，再把天空采样作为海面反射；云量参数同时驱动雨、闪电、远雾和镜头光斑，形成从阴雨到透光海面的动态天气。 学习要点： - 云层由 CLOUD_LOWER/CLOUD_UPPER 两个高度平面限定，GetSky 只在进入/离开云层的区间内固定步数采…

**独特亮点**

云层可用上下高度平面限定，然后固定步数采样，远处步长大也能保持可接受效果。；海面反射天空时直接复用 GetSky，比手写天空反射颜色更统一。；同一个天气参数可以同步控制云密度、雨线、闪电和太阳 flare，让场景状态一致。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#950 Sky001 / 单 pass 体积云入门 shader、#875 Magnetismic / 扭曲磁场感的体积云 shader、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader

**边界与注意**

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 云层采样方式不能真正穿入云内部视角，更适合从云下看大范围天气。

### #256 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例

- 原站：https://www.shadertoy.com/view/DtdSz7
- 深读：[doc](../../../01-深读源文档/逐篇分析/DtdSz7-STELLAR_CLOUDS.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：5 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_nebula_preview_issue）
- 技术标签：星空、星云、行星与弯曲射线路径、Diffuse、Specular、Rim 与经验补光、平铺、极坐标、对称与重复图案、火焰、等离子与燃烧密度场、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

这是一个高质量体积星云 raymarch 案例。它把星云限制在 AABB 云盒中，用 gyroid/fbm 生成卷曲密度场，用主视线积分可见云层，用太阳方向次级光线估计体积内部的透光与遮挡，再通过 Beer-Lambert、phase function、blue noise 和分 tile 累积得到柔和、厚重、有星点嵌入感的宇宙云团。

**做法拆解**

### 当前代码阅读 结构由 Common、Buffer A、Buffer B 和 Image 组成。Common 只提供常量和 saturate 等基础工具。Buffer A 不渲染画面，只在前四个 texel 存相机状态：鼠标极角、鼠标位置、相机位置、分辨率变化标记和鼠标按下状态。这个小状态表让 Buffer B 能在交互时更新视角，并在分辨率变化时重置分帧渲染。 Buffer B 是主体。它先定义 CLOUD_EXTENT 形成一个 [-10, 10] 的 AABB 云盒，intersectAABB / getCloudIntersection 用 slab 方法求视线与云盒的进入和离开距离。这样 raymarch 只在体积盒内部发生，避免在空背景里浪费步数。 密度来自 clouds(p)。底层是 gyroid 和 12 层 fbm：每层把点乘、sin/cos 和旋转缩放结合起来，形成卷曲、连续、带洞的三维纹理。clouds 再用点到中心的距离和噪声阈值塑造大结构，得到中心较空、边缘有厚云团的星云形态。代码里还加了很小的基础密度，让背景 haze 不至于完全断掉。 光照分两层。mainRay 沿相机射线步进，每个采样点读取密度；如果有云，就调用 lightRay 沿太阳方向继续采样一小段，估计太阳光到达这个点时被云吸收了多少。散射项使用 Rayleigh/Ozone 风格的系数并做了艺术化放大，phase function 混合前向和后向 Henyey-Greenstein，让顺光和逆光都保留细节。 积分时使用 Beer-Lambert 透射：sampleSigmaE 控制这一小段对光的吸收，totalTra…

**独特亮点**

有限体积先做 AABB/slab 交点，能显著减少 raymarch 空步。；gyroid/fbm 适合生成卷曲、多孔、非规则的星云或厚烟结构。；主光线积分 + 光源方向次级积分，是体积云内部透光和阴影的核心。；Beer-Lambert 透射和 phase function 比简单密度叠色更容易形成厚度。；blue noise 起点抖动可以把 marching banding 变成可接受的细噪声。；高成本体积效果可做交互低步数、静止分 tile 高质量刷新。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#15 Protean clouds / 完全程序化的三维体积云/星云 shader、#704 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader

**边界与注意**

- 当前本地预览白屏，需要 renderer 支持足够 settle 帧、Buffer B 历史和 blue noise 输入检测。
- 密度和散射参数偏艺术化，不是严格天体物理模拟。
- 星点来自 hash glow，不是天文数据或粒子资产。

### #751 Nox / 单 pass 短代码月夜云雾 shader

- 原站：https://www.shadertoy.com/view/WfKGRD
- 深读：[doc](../../../01-深读源文档/逐篇分析/WfKGRD-Nox.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_nox_cloud_tunnel）
- 技术标签：fBM、Ridged 与多频分形信号、性能预算、压缩表达与 Demoscene、体积受光、阴影密度与发光载荷、闪电、极光、霓虹与发光能量线、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Nox 是一个单 pass 短代码月夜云雾 shader。它用圆柱式距离场作为基础空间，通过多尺度 sine 扰动和 1./s 密度累积形成隧道状云层，再用中心长度制造月亮/中心光晕。适合作为“短代码体积云”“月夜雾场”“压缩表达式教学”的参考。

**做法拆解**

### 当前代码阅读 这是单 Image pass，没有外部输入。源码注释比代码本身更长，解释了每个压缩表达式的作用。基础几何是一个圆柱/隧道式距离：s = 5. - length(p.xy)，p = vec3(u*d, d+t*4.) 把屏幕射线、深度和时间组合成前进坐标。 主循环约 100 次。每次先用 cos(p.z+t+p.yzx*.5)*.5 给坐标加入湍动，再通过内部噪声循环叠加多尺度细节。内部循环从 n=.06 翻倍到 2 左右，旋转 p.xy，并用 abs(dot(sin(...), vec3(.05)))/n 从距离值里扣出条纹和云洞。march 步长写成 d += s = .02 + abs(s)*.1，小距离时慢慢走，大距离时快速推进。 颜色累积 o += 1./s，最后用 tanh(o/d/9e2/length(u)) 压缩动态范围。这里的 length(u) 会让画面中心更亮，因此形成月亮或中心光源效果。整体是“短表达式距离扰动 + 密度累积 + 中心高光”的组合。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0: 4dfGRr | ### 教学拆解建议 - 可放入“极短体积云/短代码教学”索引。 - 如果要生成类似效果，先复用“基础距离 + 多尺度扰动 + 亮度累积”的结构，而不是逐字复制压缩表达式。 - 二次深读可对照注释，把每个短变量恢复成可读版本。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云…

**独特亮点**

单 pass 里用圆柱距离作为基础空间，可以快速得到隧道/云洞构图。；噪声循环不一定要完整 fbm，旋转坐标加 sine 点积也能形成云纹。；1./s 累积适合做简化体积亮度，但需要 tanh() 之类压缩。；通过屏幕中心长度参与归一化，可以很便宜地得到月亮或中心光晕。；注释版短代码适合作为教学材料，能逐行解释压缩 shader 的意图。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#783 Cloud raymarching / 教学型体积云 marcher、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader

**边界与注意**

- 几何和光照都是近似，没有真实云层散射、阴影或地形结构。
- 单色灰白风格强，改成彩色场景需要重新设计色彩和密度映射。
- 代码为短写法，表达式紧凑，二次维护时建议先展开变量。

### #963 Horizon Clouds / 地平线体积云 raymarch shader

- 原站：https://www.shadertoy.com/view/XtBXDw
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtBXDw-Horizon_Clouds.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个地平线体积云 raymarch shader。它把云层放在大气球面附近，用 fbm 噪声和 coverage 得到密度，沿视线固定步长累积 Beer-Lambert 透射、alpha 和假光照，再与蓝天太阳背景混合。

**做法拆解**

### 当前代码阅读 单 Image pass，但源码写成 GLSL/HLSL/C++ 多平台宏风格。开头参数控制云层：COVERAGE=.50、THICKNESS=15、ABSORPTION=1.030725、WIND=vec3(0,0,-u_time*.2)、STEPS=25。噪声可在 value/Worley/Perlin 间切换，当前启用 value/fbm 组合。 场景用解析几何确定 ray 区间。相机在 (0,1,0) 看向 (0,1.6,-1)，地面是 y=0 平面，云层被看作一个大气球壳：sphere_t atmosphere = (0,-450,0), radius=500。render_clouds 先与 atmosphere sphere 求交，取命中点作为云层起点，再按 THICKNESS/STEPS 进行固定步长 march。 density(pos, offset, t) 将位置缩放到噪声域 pos*.0212242 + WIND，用 get_noise 的 fbm 输出作为密度。coverage 通过 smoothstep(cov,cov+.05,dens) 截断低密度区域。每步用 Beer-Lambert T_i=exp(-ABSORPTION*dens*march_step) 更新透射率 T，并按密度累积颜色和 alpha。 光照有两种模式：SIMULATE_LIGHT 会沿 SUN_DIR 再 march 8 步估算透光；当前启用 FAKE_LIGHT，直接用 (exp(h)/1.75) 根据层内高度增加亮度。天空颜色由 render_sky_color 混合蓝天和太阳高光。若 …

**独特亮点**

用大球面限定云层入口，适合地平线视角的低空/远景云。；coverage 可通过 smoothstep 截断噪声，快速控制云量。；固定步长体积 march 中同时累积 T、颜色和 alpha，是云渲染基础模板。；假光照按层内高度增强，成本远低于每步二级 shadow march。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#704 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader、#987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本

**边界与注意**

- 当前只启用 fake light，真实太阳穿透被编译开关关闭。
- 只有 25 个主步，云层细节依赖噪声和后续混合掩盖。
- 多平台宏让源码较长，核心云算法反而埋得较深。

### #15 Protean clouds / 完全程序化的三维体积云/星云 shader

- 原站：https://www.shadertoy.com/view/3l23Rh
- 深读：[doc](../../../01-深读源文档/逐篇分析/3l23Rh-Protean_clouds.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_protean_volume_quality）
- 技术标签：星空、星云、行星与弯曲射线路径、Domain Warp、湍流与嵌套噪声、fBM、Ridged 与多频分形信号、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完全程序化的三维体积云/星云 shader。它用变形周期网格构造廉价密度场，在 raymarch 中动态调整步长，并把发光、雾化和颜色混合成漩涡状的橙金体积效果。它的价值在于“低成本体积纹理生成 + 自适应 march”，适合抽象云、星云和能量场。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。源码注释说明主密度来自“deformed periodic grid”，即变形周期网格生成的廉价体积噪声。map 返回密度和辅助值，render 在体积中 march。它为了速度做了两件事： - 某些密度信息只用于决定步长，不一定用于最终着色。 - step size 根据总体密度变化，跳过不重要区域。 雾的处理不是固定每步叠加，而是比较积分差值，以适应不均匀步长。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：空间重复、镜像、折叠与分形距离估计、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：进阶样本。 学习说明： 一个完全程序化的三维体积云/星云 shader。它用变形周期网格构造廉价密度场，在 raymarch 中动态调整步长，并把发光、雾化和颜色混合成漩涡状的橙金体积效果。它的价值在于“低成本体积纹理生成 + 自适应 march”，适合抽象云、星云和能量场。 学习要点： - 这篇是抽象体积场，不是写实天气云；它更适合学习能量雾、星云和梦境式 volume。 - 体积纹理不一定要昂贵 fBM：变形周期网格经过扭曲后也能形成丰富、可高速采样的云状结构。 - 用于可见着色的密度和用于步长控制的辅助密度可以分开，这样 march 能跳过不重要区域。 - 自适应步长会改变积分间隔，fog/opacity 不能再按固定步长简单累加，需要用积分差值保持稳定。 - 简化前向采样可以给体积增加光照方向感，但颜色和发光仍是风格化 palette，不是严格物理散射。 练…

**独特亮点**

不一定要用昂贵噪声；变形周期网格也能产生丰富体积纹理。；可把“用于步长控制的密度”和“用于着色的密度”分开。；自适应步长适合平滑体积，但要小心 fog/opacity 积分一致性。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#372 [SH17A] Tiny Clouds / 极短体积云 shader、#704 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader

**边界与注意**

- 视觉偏抽象，不适合写实天气云。
- 光照不是严格物理模型，更多是风格化体积着色。
- CC BY-NC-SA，后续复用要注意许可。

### #488 smoke columns / 体积烟柱 raymarch shader

- 原站：https://www.shadertoy.com/view/MdjGWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdjGWc-smoke_columns.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

体积烟柱 raymarch shader。它用纹理噪声和 turbulence 扭曲烟柱密度场，沿视线积分半透明白灰烟雾，再用 alpha under 合成到干裂地面纹理上，是学习 domain distortion 烟雾的简洁样本。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖两张纹理：iChannel0 用作地面颜色纹理，iChannel1 用作噪声/查表纹理。核心流程是地面平面求交 + 烟雾密度体 raymarch + alpha under 合成。 关键路径： - MakeViewRay() 固定相机与视线，让画面俯看地面并穿过多个烟柱体积。 - Noise() / Noise2() 从 iChannel1 采样 3D 噪声近似，Turbulence2() 做多 octave 累积。 - PhaseShift2() 用低频 turbulence 扭曲 p.xz，让烟柱横向摆动、卷曲，而不是笔直上升。 - Density(p) 是烟柱核心：先用噪声控制形变，再根据高度、半径和扰动计算密度，输出可以被 raymarch 积分的 scalar field。 - March() 沿视线从上边界到地面采样烟雾，命中密度后构造白灰色 vec4(c,dens)，通过 BlendUnder() 做 front-to-back alpha 合成。 - mainImage() 先求地面交点并采样 iChannel0，再将 March() 得到的烟雾叠到地面上。 这个样本适合学习“简化体积烟”的最小工程组合：纹理噪声、domain distortion、密度函数、少量 raymarch 步进和 alpha compositing。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl …

**独特亮点**

先写清楚 Density(p)，再决定 raymarch 和合成方式；烟雾观感主要由密度场决定。；低频 turbulence 负责整体摆动，高频 noise 负责边缘破碎，两者分层更容易调。；烟雾这类半透明体积适合用 front-to-back alpha 合成，累积 alpha 接近 1 时可提前停止。；地面纹理和烟雾体积解耦，移植时可以替换地面，不影响核心烟柱算法。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#875 Magnetismic / 扭曲磁场感的体积云 shader、#372 [SH17A] Tiny Clouds / 极短体积云 shader

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 依赖两张外部纹理，尤其噪声纹理会影响烟雾颗粒和地面观感。
- 没有真实流体速度场、阴影投射、光散射或与地形交互，属于视觉近似。

### #746 Cloudy Shapes / 程序化体积云形态实验

- 原站：https://www.shadertoy.com/view/WdXGRj
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdXGRj-Cloudy_Shapes.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：厚度、背光与次表面散射近似、fBM、Ridged 与多频分形信号、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化体积云形态实验。它用 fbm 密度塑造球、竖向体、环和多 blob 混合体，并在体积 raymarch 中加入简化光照/阴影，让云团在蓝天中呈现可动画变形的厚度。

**做法拆解**

### 当前代码阅读 这是单 pass 体积 raymarch。开头实现 hash/noise/fbm，并注明 volume raycasting 参考 XT95、体积 march 参考 Shaderbits。map 把 fbm 密度和几个形状场混合：椭球、竖向体、torus，以及多个移动球体用 smin 平滑合并。stepUp 按时间在这些形状之间切换，所以云会从一种体积形态 morph 到另一种。 cloudMarch 固定走 MAX_STEPS 48，每步采样 density；命中密度后沿 light 方向再走 SHADOW_STEPS 8 估算遮光。颜色累积用 sum.a 作为剩余透射率，太阳光偏暖，来自上方的二次采样偏蓝。主函数设置绕场相机、jitter 起点、天空渐变和 sun dot。 ### 教学拆解建议 - 标签建议：形状驱动体积、体积云、SDF density、torus cloud、density morph、前向体积合成。 - 教学中可与自然云海、烟雾、爆炸体积区分，强调“可控轮廓”。 - 可加入练习：固定 march/lighting，只替换 map 里的宏观形状。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。 学习说明： 一个程序化体积云形态实验。它用 fbm 密度塑造球、竖向体、环和多 blob 混合体，并在体积 raymarch 中加入简化光照/阴影，让云团在蓝天中呈现可动画变形的厚度。 学习要点： - 这篇…

**独特亮点**

体积云的 map 可以不是自然云场，也可以由 SDF 形状控制宏观轮廓。；jitter 起点能减少固定步长的层状纹理。；sum.a 作为剩余透射率，是前向体积累积的清晰写法。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#783 Cloud raymarching / 教学型体积云 marcher、#987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 画面依赖动画切换形态，静帧只展示其中一种云形。

### #902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本

- 原站：https://www.shadertoy.com/view/XlSSzV
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlSSzV-Another_Cloudy_Tunnel_2.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cloudy_tunnel_cc_by_nc_sa）
- 技术标签：体积受光、阴影密度与发光载荷、fBM、Ridged 与多频分形信号、曝光、Tone Mapping、Gamma 与调色、闪电、极光、霓虹与发光能量线、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个基于噪声纹理的体积云隧道样本。它适合学习“沿路径飞行的 tunnel camera”和“无明确表面的密度累积”两类技巧，尤其适合作为云雾、洞穴和高速通道的参考。

**做法拆解**

### 当前代码阅读 这是单 Image pass，iChannel0 是噪声纹理：_media/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png。pn() 通过 2D texture lookup 模拟 3D 噪声，fpn() 做多层噪声叠加。 场景路径由 cosPath() 和 sinPath() 给出，cam() 用时间推进相机沿弯曲通道前进。getCylinder() 和 map() 把多个沿 z 方向变化的圆柱/管道距离与噪声密度混在一起，生成非稳定边界。mainImage() 中 t = iTime * 2.5 控制高速前进，默认 var = .03，鼠标按下时 y 坐标会影响步进/精度。 渲染不是命中单一表面后着色，而是在最多 200 步中检测 s < h 的密度条件，逐步累积颜色和透明度。颜色由距离、步数、时间和 fog/vignette 共同控制，因此缩略图呈现为柔散的蓝白云洞。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture _media/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | - | ### 教学拆解建议 - 与 volumetric cloud、tunnel 和 texture-noise 条…

**独特亮点**

2D 噪声纹理可以通过切片式采样模拟 3D noise，降低纯程序噪声成本。；相机路径和场景路径使用同一组 sin/cos 函数，可保持飞行方向与隧道弯曲一致。；云隧道不必求精确表面命中，可以用密度阈值在 march 中累积颜色。；鼠标 y 轴绑定到 precision 参数，适合交互调试云层厚度和步进成本。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#751 Nox / 单 pass 短代码月夜云雾 shader、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#372 [SH17A] Tiny Clouds / 极短体积云 shader

**边界与注意**

- 视觉依赖外部噪声纹理，纹理缺失时云层细节会明显变化。
- 体积累积是经验写法，透明度和光照不遵循真实散射。
- 源码为 CC BY-NC-SA 3.0，复用或改写时需要保留授权约束。

### #950 Sky001 / 单 pass 体积云入门 shader

- 原站：https://www.shadertoy.com/view/XsVGz3
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsVGz3-Sky001_.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_single_pass_volume_cloud_sky_deep）
- 技术标签：光学深度、大气散射与行星天空、体积受光、阴影密度与发光载荷
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Sky001 是一个单 pass 体积云入门 shader。它把天空问题缩小成一个水平云层：用噪声纹理构造 3D fbm 密度，沿视线从云底开始采样，按 alpha 前向合成颜色，再用方向密度差分模拟太阳照亮云边。它的优点是结构清晰，适合学习体积渲染的第一套管线。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖 1 张噪声纹理输入。代码不是 SDF 表面 raymarch，而是沿视线在云层高度范围内做体积密度积分。 - GLSL 行数：134 - GLSL 字节数：3489 - 主要函数名：noise, fractal_noise, density, planeIntersect, raymarching, setCamera, mainImage - 关键技术：纹理驱动 3D 噪声、fbm、云层密度函数、前向 alpha 混合、单散射近似、鼠标相机 ### 云层空间 代码用 MIN_HEIGHT = 2.0 和 MAX_HEIGHT = 4.5 把云限制在一段水平高度带中。相机在 y=0 附近，先用 planeIntersect 求视线与云层底部的交点，再从这个位置开始体积采样。 这种结构很适合入门：不需要考虑整片大气，只需要把云当作一个有限厚度的半透明 slab。 ### 噪声纹理如何伪装成 3D 噪声 noise(vec3 x) 用 floor(x) 和 fract(x) 得到 3D 栅格坐标，但真正随机值来自 2D 纹理。它把 xz 平面坐标和 y 层偏移组合成纹理 UV，再取两个通道，并按 y 方向插值。 同时，p.xz 会加上 WIND * iTime，所以云纹会缓慢漂移。fractal_noise 叠加 5 个 octave，形成从大团块到小卷曲的云形细节。 ### 密度函数 density(pos) 由三部分组成： - 3.0 * fractal_noise(pos * 0.3)：噪声主体。 - -2.0 + (pos.y - MIN_H…

**独特亮点**

体积云入门可以先做固定高度 slab，再扩展到球形大气或地平线云海。；2D 纹理也能通过层偏移和插值构造伪 3D 噪声。；前向 alpha 合成配合早退条件，是实时体积渲染的基础结构。；方向密度差分是非常便宜的假自阴影/散射近似。；云层步长可以随距离增长，平衡近景质量和远景成本。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#79 Weather / 快速海上天气 shader、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#875 Magnetismic / 扭曲磁场感的体积云 shader、#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本

**边界与注意**

- 这不是物理大气散射模型，没有多重散射、地平线厚度和真实云阴影。
- 云被限制在简单水平 slab 内，镜头低头或穿越云层时会暴露结构简化。
- 密度依赖噪声纹理；纹理分辨率和采样方式会影响云块重复感。

### #980 Cloud Ten / 低空穿越云海的体积云 shader

- 原站：https://www.shadertoy.com/view/XtS3DD
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtS3DD-Cloud_Ten.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_cloud_sea_volume_flight_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个低空穿越云海的体积云 shader。它用 fbm 和正弦扰动定义云层密度，通过先粗略 march 再体积积分的方式渲染云体，并加入沿光方向的廉价阴影、路径相机和镜头眩光。适合学习单 pass 体积云、云层高度场和风格化飞行镜头。

**做法拆解**

### 当前代码阅读 单 Image pass，输入噪声纹理。map 定义云层密度边界：高度项、fbm、x/z 方向正弦共同决定云海起伏。march 先找与云层的粗略交点，mapV 把负的 map 转成体积密度，marchV 在命中附近做体积积分：累积颜色和 alpha，并在沿光方向偏移处再次采样来做廉价阴影。 相机沿 path(ro.z) 前进，并可通过鼠标控制“planet/time of day”。lensFlare 用 pentagonal mask 和噪声生成镜头光斑；主函数还根据光源投影把 flare 加到最终图像。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：大型场景组织、材质 ID、模块化与镜头、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。 学习说明： 一个低空穿越云海的体积云 shader。它用 fbm 和正弦扰动定义云层密度，通过先粗略 march 再体积积分的方式渲染云体，并加入沿光方向的廉价阴影、路径相机和镜头眩光。适合学习单 pass 体积云、云层高度场和风格化飞行镜头。 学习要点： - map 不是纯噪声，而是高度项、fbm、x/z 正弦和路径扰动组成的云层边界函数，保证云海围绕低空飞行镜头组织。 - 先用 march 找云层入口，再用 marchV 在入口附近积分密度，可以减少相机到远处之间大量无效体积步。 - mapV(pos + lgt) 的一次光方向偏移采样提供廉价阴影，让云层有明暗厚度而不做完整多重散射。 - 相机 path(ro.z) 与密度 field 分离：镜头沿路径穿过…

**独特亮点**

先找云层入口再积分，可以减少无效体积步。；云阴影可以用一次光方向偏移采样近似。；相机 path 和密度 field 分开，便于做飞行穿越感。；lens flare 可以用简单多边形距离场叠加，不必后处理。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#941 Clouds / 基于 fbm 密度场的体积云 raymarcher、#79 Weather / 快速海上天气 shader、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#256 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例

**边界与注意**

- 云层是一个连续密度场，不含真实天气/水汽模拟。
- 鼠标交互在自动截图中没有覆盖。
- 强依赖噪声纹理和固定低角度构图。

### #875 Magnetismic / 扭曲磁场感的体积云 shader

- 原站：https://www.shadertoy.com/view/XlB3zV
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlB3zV-Magnetismic.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：4 / 进阶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_inverted_volume_plasma_quality）
- 技术标签：扭曲、弯曲、位移与非严格距离场、体积受光、阴影密度与发光载荷
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个扭曲磁场感的体积云 shader。它把 3D 空间经过反演和旋转变形，再用噪声密度场采样并前向 alpha 累积，生成蓝色外层、红粉色核心和喷流状发光带。

**做法拆解**

### 当前代码阅读 单 Image pass 的体积渲染。map 先对空间点做反演、旋转和再次缩放，得到一个强烈变形的场坐标；再用纹理噪声构成的 fbm 计算密度 r，并用到原点的距离调节颜色和 alpha。鼠标 y 会影响场的缩放/频率，符合原描述里的“上下擦动控制 frequency”。 vmarch 从相机射线起点开始做固定步进体积累积。每步采样 map(pos)，把 alpha 乘以权重后前向合成，并在密度高处缩短步长，让细节区域采样更密。相机围绕原点旋转，最终只做轻微 gamma。它不是 SDF 表面，而是完全靠体积密度累积形成发光结构。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：空间重复、镜像、折叠与分形距离估计、Hash、随机、噪声与 fBM。难度 4，定位：进阶样本。 学习说明： 一个扭曲磁场感的体积云 shader。它把 3D 空间经过反演和旋转变形，再用噪声密度场采样并前向 alpha 累积，生成蓝色外层、红粉色核心和喷流状发光带。 学习要点： - Magnetismic 的磁场感来自“空间反演/旋转/缩放后再采样噪声”，不是磁流体物理模拟。 - 反演 p/(dot(p,p)+bias) 会把普通噪声拉向中心并产生弯曲喷流，是蓝色外壳和粉色核心的形态基础。 - 体积 march 前向 alpha 合成时，高密度区域缩短步长，可以把采样预算集中在亮带和核心附近。 - 颜色梯度由距离、密度和一次方向差分共同塑造，让同一密度场读成蓝色等离子外层与红粉能量核。 - 鼠标 y 直接控制场频率/缩放，这类参数化很适合给抽象体积提供探索…

**独特亮点**

对空间先做反演再采样噪声，可以制造磁场/等离子体般的弯曲结构。；体积 march 中根据密度缩短步长，能把采样预算集中在亮区。；鼠标参数可以直接映射到场频率，适合做可探索的体积视觉。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#79 Weather / 快速海上天气 shader、#950 Sky001 / 单 pass 体积云入门 shader、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader

**边界与注意**

- 不是真实磁流体或天体物理模拟，结构来自空间变形和噪声。
- 依赖噪声纹理输入；脱离 Shadertoy 环境要替换 noise source。
- 单 pass 体积采样对步数敏感，低性能环境下可能丢细节。

### #917 Cheap Cloud Flythrough / 低成本云层穿飞 shader

- 原站：https://www.shadertoy.com/view/Xsc3R4
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xsc3R4-Cheap_Cloud_Flythrough.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：体积受光、阴影密度与发光载荷、Hash、伪随机与采样序列、扭曲、弯曲、位移与非严格距离场、fBM、Ridged 与多频分形信号、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个低成本云层穿飞 shader。它用纹理噪声与三角/正弦扰动生成近似密度场，在 64 步 raymarch 中按局部密度累积光照，并用随机化步长隐藏切片感，从而快速模拟穿过厚云的画面。

**做法拆解**

### 当前代码阅读 作者在注释里明确说这是为了保持合理帧率的 cheap cloud。pn 是基于纹理查找的 IQ 风格 noise；trigNoise3D 只用一层纹理噪声加两层三角/正弦扰动，map 直接返回这个噪声密度，而不是真正距离场。 主函数沿 z 轴推进相机，用简单旋转让视角慢慢滚动。raymarch 循环最多 64 步，d = map(sp) 后并不寻找实体表面，而是在距离小于阈值 h 时按 (h-d) 积累局部密度。它用前向点光、伪 normal、diff/spec 和 atten 给每层云片加光，td 超过 1 或距离过远时退出。为隐藏离散 slice，还给 ray 方向和步长加了微小随机扰动。 ### 教学拆解建议 - 标签建议：廉价体积云、density accumulation、纹理噪声、ray jitter、伪法线、穿飞镜头。 - 教学中应明确 map 不是 SDF，不能按标准 sphere tracing 理解。 - 可与结构化体积采样、Cloudy Shapes、真实 single scattering 云渲染做对照。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个低成本云层穿飞 shader。它用纹理噪声与三角/正弦扰动生成近似密度场，在 64 步 raymarch 中按局部密度累积光照，并用随机化步长隐藏切片感，从而快速模拟穿过厚云的画面。 学习要点： - map 返回的是噪声密度近似，不是 SDF 距离；阅读时应按体积密度累积理解，而不…

**独特亮点**

云不一定要用真实 SDF；密度阈值和加权累积就能产生可用的穿飞效果。；给 ray 方向/步长加微小随机扰动，可以减少噪声 slice 的规则条纹。；廉价云层的关键是尽量简单的 map，把成本留给步进和合成。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#372 [SH17A] Tiny Clouds / 极短体积云 shader、#950 Sky001 / 单 pass 体积云入门 shader

**边界与注意**

- 物理正确性很低，作者也明确说 cloud physics 基本不存在。
- 依赖一张噪声纹理；未见明确授权条款，先作为个人理解和技术索引资料保留。

### #372 [SH17A] Tiny Clouds / 极短体积云 shader

- 原站：https://www.shadertoy.com/view/lsBfDz
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsBfDz-_SH17A_Tiny_Clouds.md)
- 学习位置：07 体积场与自然现象 / 云、烟、雾的多尺度密度场
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个极短体积云 shader。它用宏反复采样同一噪声纹理的不同尺度，在约 200 次步进中估计云密度，并把负密度区域累积成柔和白色云海。

**做法拆解**

### 当前代码阅读 这是对 IQ 经典 clouds shader 的 280 字符级再解释。代码只有一个宏 T 和一个极短 mainImage。T 从 noise texture 中采样，并在每次调用时把尺度 s 翻倍；主循环最多约 200 步，用 p=.05*t*d 得到当前采样点，p.xz+=iTime 推动云层漂移，f=p.w+1.-T-T-T-T 相当于用多层噪声估计密度。 当 f<0 时，代码把颜色按 f 累加到输出，形成白云体积；否则跳过。短代码里把 sky color、ray direction、噪声 fBm、march 和颜色累积压在几行中完成。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、Hash、随机、噪声与 fBM。难度 3，定位：案例样本。 学习说明： 一个极短体积云 shader。它用宏反复采样同一噪声纹理的不同尺度，在约 200 次步进中估计云密度，并把负密度区域累积成柔和白色云海。 学习要点： - 宏副作用如 s+=s 可以在短代码里隐藏 fBm octave 递增，同时让代码可读性显著下降。 - 体积云不一定需要复杂光照，正确的密度阈值和天空底色已能成立。 - p.xz += iTime 是最便宜的云层平移动画，适合短码云海。 - 这类短代码适合学习思路，不适合直接做可维护工程模板。 - 视觉主体依赖 noise texture；musicstream 存在但不是云体结构的核心输入。 练习方向： - 第一阶段把宏 T 展开成普通函数。明确每次 n…

**独特亮点**

宏副作用如 s+=s 可以在短代码里隐藏 fBm octave 递增。；体积云不一定需要复杂光照，正确的密度阈值和天空底色已能成立。；p.xz += iTime 是最便宜的云层平移动画。；这类短代码适合学习思路，不适合直接做可维护工程模板。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区

**边界与注意**

- 源码中未看到明确许可声明。
- 它是 IQ clouds 的短代码再解释，需保留来源语境。
- 视觉很依赖 noise texture，且缺少完整光照/阴影模型。
