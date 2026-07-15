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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积 Alpha 合成

函数 f云场(世界点, 噪声纹理):
    基础距离 = 世界点长度 - 4
    [1] 卷曲扰动 = f叠加八层旋转升频的脊状正弦信号(世界点乘纹理噪声)
    返回 f缩放后的球距离加卷曲扰动(基础距离, 卷曲扰动)

函数 f云样本着色(样本点, 视线, 太阳方向, 云场值):
    局部密度与样本Alpha = f把云场值从负内部映射到阈值区间()
    [2] 单步光照差分 = f比较当前云场与沿太阳偏移0.2处云场()
    相位 = f混合前向与后向HG(视线点太阳夹角)
    颜色 = f云顶底色_相位_Beer吸收_Powder边缘光(局部密度, 单步光照差分)
    返回 (颜色乘样本Alpha, 样本Alpha)

函数 f渲染像素(像素, 噪声纹理, 键盘纹理):
    相机 = f读取键1_2_3总和并由鼠标旋转相机()
    天空 = f解析渐变与太阳盘(相机射线)
    如果 射线未命中半径平方26的包围球: 返回 天空
    行进距离 = f包围球入口加随机起点偏移()
    累计云色与Alpha = 0; 累计密度 = 0; 上一步云场 = 1
    最多循环64次:
        [3] 如果 密度或Alpha饱和_上一步接近零_超过12_越过包围球出口: 结束循环
        云场值 = f云场(射线上的当前点)
        如果 云场值小于0.225:
            样本 = f云样本着色(当前点, 视线, 太阳方向, 云场值)
            [4] 累计云色与Alpha += 样本乘(1-累计Alpha)
        累计密度 += 固定增量
        [5] 步长 = f由云场值给出至少0.02的距离步长并用纹理扰动()
        行进距离 += 步长
    [6] 返回 f平滑颜色(天空乘(1-累计Alpha) + 累计云色)
```

#### 逻辑梳理

1. 单一 Image Pass 读取 iChannel0 的 256 纹理噪声、iChannel1 键盘纹理和 iChannel2 抖动纹理；没有 Buffer 或跨帧反馈。
2. 当前启用 TWISTED、DENSE 与 DITHERING。云场以球 SDF 为基础，先采一次纹理噪声，再用 8 层 SpiralNoiseC 扭曲边界；普通 fbm 只在关闭 TWISTED 后参与。
3. 相机从 z=-8 出发，键 1/2/3 的三个采样值被同权相加后只让 z 增大，鼠标 x 同时旋转射线和相机；三个键没有分别对应相反缩放。
4. 射线先与半径 sqrt(26) 的代理球求交，未命中直接显示天空；命中后最多 64 步，且受包围球出口、12 单位远限、累计密度、前一距离值和累计 alpha 五类条件终止。
5. 进入 d<0.225 的云区后，代码只向太阳方向偏移 0.2 再取一次 map，以局部差分近似透光；HG、Beer 和 powder 共同着色，再按前到后预乘 alpha 合成。
6. 步长来自云场值，但最低为 0.02，iChannel2 纹理会进一步扰动步长；最终剩余天空乘 (1-sum.a) 后与云合成，做一次 smooth cubic 颜色调整并输出不透明 alpha。

#### 关键算法

1. 卷曲云边来自八频确定性脊状信号。 SpiralNoiseC 每层累加 -abs(sin+cos)/frequency，随后在 xy/xz 平面旋转并把频率乘 1.733733，属于多频信号叠加。TWISTED 分支又用一次纹理 noise 调制输入坐标。因为该宏已启用，fbm() 在当前编译路径中是死函数。

2. 自阴影是一次前向差分而非光线积分。 map(pos+0.2*sundir) 与当前局部密度比较得到 fld，每个有效云样本只多调用一次 map。之后 90% 后向 HG 与 10% 前向 HG、exp(-fld*ld*0.75) 和 powder 项塑造亮暗；成本低，但不能表达长距离厚云遮挡。

3. 主循环是距离引导的体积遍历。 包围球只给宽松区间，map 的符号/大小同时用于密度判定与步长。退出条件在本轮 map 之前检查，因此 d<0.0006*t 使用上一轮的 d；另外 td 是单独的密度饱和启发量，并非最终 sum.a。

4. 云颜色使用标准的前到后预乘形式。 这对应固定步长前到后体积 Alpha 合成的合成部分：先 col.rgb*=col.a，再 sum += col*(1-sum.a)，并在 sum.a>0.99 时结束。样本 alpha 由经验 remap 后乘 0.185，没有根据真实空间步长换算，所以改变步长仍会改变总光学厚度。

5. 抖动同时作用于首样本和每步距离。 首个 t 由随时间 hash 偏移；循环内 iChannel2 又把已限制的 d 乘约 0.8..0.88，最后 t+=max(d*0.19,0.02)。posd.x/y 在循环内反复乘 280/120，依赖纹理 repeat wrap 产生快速变化，而不是稳定的世界空间蓝噪声序列。

6. 背景合成使用累计 alpha。 colSky*(1-sum.a)+sum.rgb 会让厚云正确遮挡天空，随后 ld 参与整体颜色缩放。删除 (1-sum.a) 后云轮廓仍在，但太阳和天空会完整穿过厚云，失去实体厚度。

#### 难点效果怎样形成

- 雕塑般翻卷轮廓主要由球距离与八层 SpiralNoise 共同形成。关闭 TWISTED 会切到 SpiralNoise+fBM 的另一种云形；只保留球距离则退化为规则软球。
- 柔和亮边不是单一 noise，而是局部太阳向差分、HG 角向项、Beer 衰减与 powder 增亮的乘积。删除 powder 后主体光向仍在，但背光边缘会更硬、更暗。
- 体积感依赖前到后 alpha 与剩余天空。把预乘合成替换为简单加色会让亮度随步数增长，并使后层穿过前层。
- 包围球半径明显大于基础云半径，给噪声扰动留出余量。缩到基础半径 2 左右会直接裁掉卷曲外缘，而不是单纯优化空区。

**独特亮点**

先用包围球求 ray interval，再进入体积步进，是云/雾 shader 的基础优化。；Spiral noise 适合生成卷曲、翻涌的云团边缘，比普通 fbm 更有雕塑感。；HG 前向/后向散射 + BeerLaw + Powder effect 是写实时云的可复用组合。；鼠标旋转与键盘相机偏移适合调试体积形态。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#15 Protean clouds / 完全程序化的三维体积云/星云 shader、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#704 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader、#987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区

**边界与注意**

- 源码注释含 CC BY-NC-SA 3.0，复用时要注意署名和授权限制。
- 云团固定在球形包围体内，不包含真实天气层、高空风场或地形关系。
- 太阳遮挡只有一次偏移差分，不是完整 light march。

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积 Alpha 合成

函数 f云密度(世界点):
    [1] 多频噪声 = f叠加三层旋转缩放的三维值噪声(世界点乘0.3)
    返回 0.1 - 世界点长度乘0.05 + 多频噪声

函数 f可选太阳透射率(样本点, 太阳方向):
    光透射率 = 1
    最多循环6次:
        光密度 = f云密度(样本点)
        如果 光密度大于0: 光透射率 *= 1 - 光密度除以64乘100
        [2] 如果 光透射率小于等于0.01: 结束循环
        样本点 += 太阳方向乘(20除以6)
    返回 光透射率

函数 f渲染像素(像素):
    相机射线 = f构造绕目标随时间运动的相机射线(像素)
    样本点 = 相机位置; 视透射率 = 1; 云颜色 = 0
    最多循环64次:
        密度 = f云密度(样本点)
        如果 密度大于0:
            段密度 = 密度除以64
            [3] 视透射率 *= 1 - 段密度乘100
            如果 视透射率小于等于0.01: 结束循环
            如果 USE_LIGHT等于1: 光透射率 = f可选太阳透射率(样本点, 太阳方向)
            否则: 光透射率 = 0
            [4] 云颜色 += 白色乘50乘段密度乘视透射率 + 粉色光乘30乘段密度乘视透射率乘光透射率
        样本点 += 相机射线方向乘(40除以64)
    [5] 返回 云颜色 + f垂直渐变背景(像素)
```

#### 逻辑梳理

1. 单一 Image Pass 无任何纹理输入、Buffer 或跨帧状态；时间只驱动环绕相机。
2. noise 对三维格点八角做平滑三线性插值，fbm 固定叠加 3 层，层间用矩阵旋转并以约 2 倍频率放大。
3. scene(pos) 返回球形衰减加 fBM 的 density-like 标量，正值才被视作云；它不是可用于安全 sphere tracing 的距离。
4. 主射线从相机位置开始，在固定 40 单位范围内均匀取 64 点。每个正密度点先更新透射率，低于 0.01 立即终止，再累计白色体积贡献。
5. USE_LIGHT 当前编译值为 0，所以 6 步太阳向循环和粉色散射项不会进入最终程序；getNormal 与 eps 也没有被调用。
6. 最终直接把云贡献加到紫蓝垂直背景，RGBA 原样输出，没有 tone mapping、gamma、alpha 归一化或空间/时间抖动。

#### 关键算法

1. 三层 fBM 负责打破解析球形密度。 fbm 是多频信号叠加的最小实例：权重依次为 0.5/0.25/0.125，频率约乘 2.02/2.03，固定矩阵 m 旋转层坐标。每次 scene 调用执行 3 次 value noise，而每次 value noise 需要 8 个 hash；64 个主样本因此固定进行 192 次 noise corner interpolation 之前的噪声层查询。

2. 光路提前终止只在 USE_LIGHT=1 时存在。 每个有密度的主样本会沿 +X 太阳方向再走 6 步，范围 20；Tl<=0.01 时停止。默认宏为 0，预处理后整段循环、Tl 和粉色 col2 都消失，因此当前画面没有云内方向性自阴影。

3. 视线消光是线性近似，且更新顺序偏暗。 它与固定步长前到后体积 Alpha 合成共享“近到远、维护剩余透射率、阈值退出”的骨架，但实际写成 T*=1-density/64*100，没有把真实步长 40/64 放进指数消光。因而步数变化不会保持相同光学厚度；单步因子还可能变负，并在贡献累加前直接 break。

4. 颜色贡献不是标准预乘 alpha 递推。 白色项为 50*(density/64)*T，可选光项为 30*(density/64)*T*Tl，两者直接加到 vec4 color。代码没有累计 A += (1-A)*alpha，alpha 通道也跟随白色/粉色项增长且未用于背景合成；这是一种教学性艺术近似，不应解读成严格 Beer-Lambert 解。

5. 背景始终无条件相加。 即使 T 已接近零，背景仍完整加入 color.rgb，所以厚云不会真正遮住背景，只会在其上变亮。把末尾替换为 cloud + T*background 后，轮廓位置不变，但厚处会正确压暗背景并显著增强体积感。

#### 难点效果怎样形成

- 球形低频项给云团有限范围，三层 fBM 让边缘破碎；删除 fbm 后会退化为近似平滑球雾，固定步进结构仍能工作。
- 厚度主要由沿视线连续遇到多少正密度样本以及 T 的乘积衰减产生，不存在表面命中。把 scene 误当 SDF 并按返回值推进，会跨过密度层并破坏积分。
- 默认白云的层次来自密度与剩余透射率的变化，而非灯光。打开 USE_LIGHT 后才会增加太阳向 6 步遮挡与粉色项，最坏成本从每像素 64 次 scene 增至“64 次主查询 + 每个非空点 6 次光查询”。
- 固定采样没有 jitter，层纹会稳定附着在视线采样面上。替换为每像素抖动首样本可打散 banding，但单帧会出现噪声，需要额外时域策略才能稳定。

**独特亮点**

初学体积云时，把 scene 明确写成密度函数，不要和 SDF distance 混淆。；固定步长 raymarch 更容易解释体积积分，适合作为教学版本。；光照 marching 可用宏开关独立打开，先验证 density/alpha 再加光。；透射率低于阈值时 early out 是体积渲染的重要优化。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#751 Nox / 单 pass 短代码月夜云雾 shader、#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#15 Protean clouds / 完全程序化的三维体积云/星云 shader、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::固定步长前到后体积Alpha合成
引用 公共逻辑::多频信号叠加

函数 f查询体积距离(世界点):
    [1] 球场 = f平滑并集(三个随时间移动的球, 地面平面)
    边界扰动 = 7 * f四层多频噪声((世界点 + 时间平移) / 4.8)
    返回 球场 + 边界扰动

函数 f估计灯光可见性(起点, 灯方向, 灯距离, 最大步数, 最小步长):
    距离 = 0; 可见性 = 1; 上次场距离 = 0
    最多循环 最大步数 次:
        距离 += f最大值(最小步长, 上次场距离)
        如果 距离 > 灯距离 或 可见性 < 0.01: 结束循环
        采样点 = 起点 + 距离 * 灯方向
        上次场距离 = f查询体积距离(采样点)
        如果 上次场距离 < 0:
            密度 = f体积密度(采样点, 上次场距离)
            可见性 *= f指数(-0.5 * 密度 * 最小步长)
    返回 可见性

函数 f渲染射线(射线):
    [2] (不透明深度, 材质, 法线) = f求最近地面或三个灯球交点(射线)
    体积入口 = f沿距离场推进至体积或不透明深度(射线, 最多15步, 精度0.5)
    透射率 = 1; 体积颜色 = 0

    如果 体积入口 > 0:
        场距离 = 0
        [3] 最多循环 50 次:
            体积入口 += f最大值(0.6, 场距离)
            如果 体积入口 > 不透明深度 或 透射率 < 0.01: 结束循环
            采样点 = 射线.起点 + 体积入口 * 射线.方向
            场距离 = f查询体积距离(采样点)
            如果 场距离 < 0:
                密度 = f体积密度(采样点, 场距离)
                旧透射率 = 透射率
                透射率 *= f指数(-0.5 * 密度 * 0.6)
                本步吸收 = 旧透射率 - 透射率
                [4] 对三个运动点光逐个处理:
                    如果 灯光亮度显著:
                        灯可见性 = f估计灯光可见性(采样点, 灯方向, 灯距离, 最多25步, 0.65)
                        体积颜色 += 本步吸收 * 灯可见性 * 灯衰减色 * 0.8
                体积颜色 += 本步吸收 * 环境光 * 0.8

    如果 命中不透明物 且 透射率 > 0.01:
        不透明颜色 = f灯球自发光或地面直接光(命中信息)
    [5] 线性颜色 = f最小值(体积颜色, 1) + 透射率 * 不透明颜色
    返回 f伽马校正(f钳制(线性颜色, 0, 1))

函数 f主图像(像素):
    射线 = f由鼠标绕目标旋转的薄透镜式相机构造射线(像素)
    输出 = (f渲染射线(射线), 1)
```

#### 逻辑梳理

1. Image 是唯一 Pass，shader.json 声明无输入通道，输出 attachment 0；像素坐标先进入可由鼠标控制高度和绕目标旋转的相机。源码把 focalPoint 当射线起点、把透镜平面点指向它的反向作为射线方向，坐标始终处于世界空间。
2. IntersectOpaqueScene() 解析求交三个球形点光与 y=0 地面，先得到最近不透明深度；后续体积积分以它为远端上限，因此雾不会覆盖更近的不透明表面。
3. QueryVolumetricDistanceField() 在世界空间平滑合并三个运动球和地面，再叠四层 3D 噪声；IntersectVolumetric() 最多推进 15 次，只把 result<0.5 当作粗入口，不求严格的体积出点。
4. 主循环最多 50 次，以 max(0.6, signedDistance) 前进；只有负距离区域才把 SDF 深度和另一份四层 fBM 转为密度，并用 Beer-Lambert 更新剩余透射率。走到不透明深度或透射率低于 0.01 都会提前停止。
5. 每个有效体积样本对三个运动点光各做一次灯向 march；每条灯向路径最多 25 步，同样在负距离内指数衰减，随后把“本步损失的透射率”作为散射权重累积彩色光和环境光。
6. 地面本身也会为三个灯执行最多 25 步的体积阴影查询；灯球直接显示其颜色。最终以体积颜色加 透射率 * 不透明颜色 合成，再钳制和伽马校正。
7. distanceInVolume 和体积灯循环里的 lightVolumeDepth 被写入但从未参与输出，是死状态；全部计算只写局部变量和最终 fragColor，没有跨帧反馈或未声明的全局载荷副作用。

#### 关键算法

1. SDF 骨架与四层噪声共同定义密度边界。 QueryVolumetricDistanceField() 输入世界点，输出带符号场值；三个 sdSphere()、sdPlane() 经 sdSmoothUnion() 形成低频骨架，fbm_4() 每次固定调用 4 次 noise()。这对应多频信号叠加，本例频率倍率为 2、振幅衰减为 0.5，层间乘固定矩阵 m3。边界查询和 GetFogDensity() 会各算一份 fBM，因此一个负距离主样本至少有两次四层噪声成本。

2. 不透明深度先限定体积积分区间。 IntersectOpaqueScene() 输出最近 t、材质和法线，IntersectVolumetric() 输入同一世界空间射线与该 t，最多 15 次 sphere-tracing 式推进。它在 result<0.5 时返回近似入口、超过不透明深度时返回 -1；这不是解析包围体，也不会给出出口，主循环必须继续用深度和预算控制范围。

3. 透射率递推承担前到后体积合成。 负距离样本令 T_new=T_old*exp(-0.5*rho*0.6)，再用 T_old-T_new 作为当前段可散射的能量。它与固定步长前到后体积 Alpha 合成共享“剩余透射率限制后层贡献”的输入输出骨架，但本例位置推进是 max(0.6,SDF)，密度消光仍固定使用 0.6，所以稀疏区跳步不等于严格按实际段长积分。循环最多 50 步，并在 t>opaqueDepth 或 T<0.01 时停止。

4. 每个有效样本再积分三条灯向透射。 GetLightVisiblity() 输入采样点、点光方向和距离，最多做 25 次场查询；三盏灯使单个主样本的最坏灯向预算达到 75 次，另有不透明地面着色的最多 75 次。灯光亮度低于阈值会跳过该灯，灯向路径也会因到达光源或可见性低于 0.01 早停。该算法只估计单次散射入射光，没有相函数和多次散射。

5. 合成把体积与表面保持在同一可见性链上。 Render() 输出 min(volumetricColor,1)+T*opaqueColor：体积吸收既决定散射增量，也衰减后方表面。体积颜色单独逐通道截到 1，之后总和还会在 mainImage() 再钳制。删去 T*opaqueColor 中的 T，棋盘和灯球会无视前方雾层直接透出；删去灯向可见性后，烟团轮廓仍在，但内部遮挡层次会退化为距离衰减后的均匀染色。

#### 难点效果怎样形成

- 连续烟团轮廓来自运动球的平滑并集、地面雾连接和四层旋转 fBM。关闭 fBM 后仍保留几个相连的软球体，但边界卷曲和内部颗粒会消失。
- 彩色体积层次来自三盏品红、绿、蓝点光在每个负距离样本处的灯向透射；移除 GetLightVisiblity()、令可见性恒为 1 后，颜色仍会随点光距离变化，却不再出现前层烟雾遮住后方入射光的暗部。
- 烟雾与棋盘的正确遮挡来自先求不透明深度、再限制主 march，并在末尾乘剩余透射率。把远端限制改成无限距离后，地面后方的体积也会被错误积分到地面前。
- 性能伸缩由 PERFORMANCE_MODE 同时改变主步数、灯向步数、阴影步数、步长和截止阈值；默认最坏成本近似“50 个主样本 × 3 灯 × 25 灯步”，低质量档则改成 20、4 和更早的 0.25 截止。

**独特亮点**

体积和不透明物体混合时，先求不透明深度，再把体积积分截断在该深度之前。；SDF 不只用于表面，也可以作为体积密度场的骨架，负值/近零区域转成 fog density。；点光照体积要估计 light visibility；否则彩色灯只会染色，不会有烟雾遮挡层次。；PERFORMANCE_MODE 这类宏适合给体积 shader 保留低端设备路径。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#15 Protean clouds / 完全程序化的三维体积云/星云 shader、#963 Horizon Clouds / 地平线体积云 raymarch shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积Alpha合成

函数 f二维纹理伪三维噪声(三维点):
    [1] 将整数z乘(37,239)偏移到iChannel0二维坐标
    一次textureLod同时取得相邻z层的两个通道
    按平滑后的fract(z)插值并映射到[-1,1]
    返回 噪声

函数 f密度LOD(世界点, 层数):
    移动坐标 = 世界点 - (0,0.1,1)*时间
    [2] 按指定层数叠加噪声，频率约乘2，振幅每层减半
    返回 clamp(-0.5 - 世界点.y + 1.75*噪声和, 0, 1)

函数 f执行一段March(步数, f密度LOD):
    循环给定步数:
        样本点 = 相机原点 + t*射线方向
        [3] 若 样本点.y不在[-3,2] 或 累计Alpha>0.99: 结束全部march
        密度 = f密度LOD(样本点)
        若 密度 > 0.01:
            向光密度 = f密度LOD(样本点 + 0.3*太阳方向)
            方向导数光 = clamp((密度-向光密度)/0.6, 0, 1)
            样本颜色 = f密度调色与方向导数照明(密度, 方向导数光)
            样本颜色 = f按距离混入天空雾(样本颜色, t)
            [4] 样本Alpha = 0.4*密度; 样本颜色 *= 样本Alpha
            累计RGBA += 样本RGBA * (1-累计Alpha)
        t += max(0.06, 0.05*t)

函数 f云March(相机射线, 像素):
    t = 0.05 * f读取iChannel1蓝噪声(像素)
    累计RGBA = 0
    [5] f执行一段March(40, f五层密度)
    f执行一段March(40, f四层密度)
    f执行一段March(30, f三层密度)
    f执行一段March(30, f两层密度)
    返回 clamp(累计RGBA,0,1)

函数 f渲染像素(像素):
    [6] 用鼠标构造绕云层相机与世界射线
    生成天空渐变和太阳高光
    云RGBA = f云March(相机射线, 像素)
    颜色 = 云RGB + 天空*(1-云Alpha)
    叠加太阳glare并输出
```

#### 逻辑梳理

1. 当前编译配置是 LOOK=1、NOISE_METHOD=1、USE_LOD=1、TURBULENCE=0。因此实际执行 map5/map4/map3/map2 与四段 MARCH，旧的 map(oct)、190 步 slab 求交路径在 #if LOOK==0 中不参与编译。
2. iChannel0 是 2D 噪声纹理，一次 RG 读取表示相邻 z 层；iChannel1 是蓝噪声起点抖动；iChannel2 虽绑定 volume，但只供未激活的 NOISE_METHOD=0 使用。
3. 相机由鼠标控制并看向 (0,-1,0)。March 从 t=0..0.05 的抖动位置开始，没有先算 slab 入口；每轮直接检查世界点 y 是否仍在 [-3,2]。
4. 四段依次最多 40、40、30、30 步，密度 octave 从 5 降到 2，t 和累计 Alpha 在段间连续。步长 max(0.06,0.05t) 随距离增长。
5. 每个正密度点额外向太阳方向偏移 0.3，再调用同一个 LOD 密度函数一次，以密度差近似方向导数光照。
6. 活跃分支把样本 Alpha 直接设为 0.4*density，与步长无关；前到后累计到 Alpha 大于 0.99、走出高度范围或四段预算耗尽时停止。
7. 天空、距离雾、云调色和太阳 glare 都在 sRGB 风格颜色上直接运算；源码开头明确声明消光、阴影和散射均非物理实现。

#### 关键算法

1. RG 打包的伪三维 value noise。 noise 把 floor(x).xy + (37,239)*floor(z) 映到 256² 纹理，一次 textureLod 取 .yx 两值，再按平滑 z 小数插值。当前每次噪声调用只有 1 次纹理读取；纹理 repeat 与特定通道布局共同承担周期性。

2. 显式 5/4/3/2 octave LOD。 map5 到 map2 各自展开多频信号叠加，初始振幅 0.5、每层减半、频率约乘 2.01 到 2.03。四段 march 越往后调用 octave 越少；若所有点都有密度，主密度与光向密度共最多触发 40*2*5 + 40*2*4 + 30*2*3 + 30*2*2 = 1020 次噪声纹理读取。

3. 高度检查是当前分支唯一空间边界。 MARCH 在每步开头检查 pos.y<-3 || pos.y>2，不求射线与上下平面的解析交点。如果相机首样本已在范围外，即使射线之后会进入云层也会立即停止；这与 LOOK=0 中未激活的 slab 入口/出口逻辑不同。

4. 固定样本 Alpha 的前到后合成。 活跃分支对应固定步长前到后体积Alpha合成的 C+=(1-A)alpha*c, A+=(1-A)alpha 骨架，但 alpha=0.4*density 没有乘当前步长，也不是指数消光。由于步长随 t 增长，远近相同密度产生相同单样本 Alpha，却代表不同空间厚度，改变分段或步数会改变整体不透明度。

5. 单次方向导数代替光向积分。 dif=clamp((den-map(pos+0.3*sundir))/0.6,0,1) 输入当前密度和一个光向密度，输出迎光系数。每次只多一次同 LOD 采样，比三轴梯度或多步 shadow march 便宜；它只响应局部密度变化，没有到太阳的累计遮挡。

6. 相机与背景合成。 鼠标归一化位置决定半径约 4 的相机，setCamera 生成世界基。背景由固定蓝灰渐变、太阳八次幂光斑构成，云按剩余 Alpha 合成，最后加三次幂 glare。当前 LOOK=1 分支没有额外 tone map 或 gamma。

#### 难点效果怎样形成

- 大尺度柔软云层来自 5 层近景 fBM 与 -p.y 高度项。删除最高两层仍保留主要云块，但边缘变钝；只保留高频则失去连贯覆盖。
- 远处成本下降来自连续四段把密度函数从 5 octave 降到 2 octave，同时步长随 t 增长。强制全程 map5 会增加远景纹理读取，但远处被雾混合后新增细节很少。
- 迎光暖边来自单个光向偏移样本的密度差。删除第二次 map 调用后仍能得到体积轮廓，却只剩基础蓝灰照明，云边的暖色方向层次消失。
- 遮挡厚度来自前到后剩余 Alpha。删除 (1-sum.a) 会让深层继续全额叠加，厚区迅速过亮；把 0.4*density 改成随步长的指数 Alpha 才能提高步长变化下的稳定性。
- 层带隐藏来自 iChannel1 的静态蓝噪声首偏移。去掉它不会改变平均密度结构，但近处固定采样面更容易形成条带。

**独特亮点**

云体可先限制在高度范围内，减少无效 march。；使用不同 octave 数量的 map 函数，近处细节多、远处细节少。；用 blue/noise texture 抖动起点，减少 banding。；方向导数可替代完整法线梯度，给云层提供廉价光照。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#79 Weather / 快速海上天气 shader、#980 Cloud Ten / 低空穿越云海的体积云 shader、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#15 Protean clouds / 完全程序化的三维体积云/星云 shader

**边界与注意**

- 依赖纹理输入，本地渲染要确认媒体映射完整；当前激活分支不读取已绑定的 volume 通道。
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

#### 整体流程伪代码

```text
引用 公共逻辑::固定步长前到后体积Alpha合成
引用 公共逻辑::多频信号叠加

函数 f云密度(世界点):
    风移坐标 = 世界点 * 0.001 + (0, 0, -0.2 * 时间)
    [1] 多频值 = f五层绝对值Simplex叠加(风移坐标 * 2.032, 频率倍率2.6434, 振幅衰减0.5)
    返回 多频值 * f平滑步进(0.3125, 0.3475, 多频值)

函数 f积分一个云样本(状态, 密度, dt):
    [2] 本段透射率 = f指数(-状态.吸收系数 * 密度 * dt)
    状态.透射率 *= 本段透射率
    高度光照 = f指数(状态.归一化高度) / 1.95
    状态.颜色 += 状态.透射率 * 高度光照 * 密度 * dt
    状态.Alpha += (1 - 本段透射率) * (1 - 状态.Alpha)

函数 f渲染云层(观察射线):
    步长 = 90 / 50
    投影方向 = 观察射线.方向 / 观察射线.方向.y
    世界步进 = 投影方向 * 步长
    [3] 状态 = f开始体积(观察射线.起点 + 投影方向 * 100, 吸收系数1)
    最多循环 50 次:
        状态.归一化高度 = (状态.位置.y - 状态.起点.y) / 90
        密度 = f云密度(状态.位置)
        f积分一个云样本(状态, 密度, 步长)
        状态.位置 += 世界步进
        [4] 如果 状态.Alpha > 0.999: 结束循环
    地平线权重 = f平滑步进(0, 0.2, 观察射线.方向.y)
    返回 (状态.颜色, 状态.Alpha * 地平线权重)

函数 f渲染(观察射线):
    天空 = f解析天空与太阳高光(观察射线.方向)
    如果 观察射线.方向.y < 0.05: 返回 天空
    云 = f渲染云层(观察射线)
    [5] 返回 f混合(天空, 云.rgb, 云.a)

函数 f主图像(像素):
    观察射线 = f固定相机射线(起点(0,1,0), 目标(0,1.6,-1), 像素)
    线性颜色 = f渲染(观察射线)
    输出 = (f线性转sRGB(线性颜色), 1)
```

#### 逻辑梳理

1. Image 是唯一 Pass，shader.json 没有输入通道；源码中的跨 C++、HLSL、GLSL 包装和多组几何工具大多不进入 Shadertoy 的实际云渲染路径。
2. 相机处于世界点 (0,1,0)，朝 (0,1.6,-1)；低于 direction.y=0.05 的射线只画解析天空，避免近水平射线令 direction/direction.y 爆增。
3. 云层不是球壳求交，而是把射线方向除以 y，从沿该投影前进 100 个垂直单位的位置开始，再走 90 个垂直单位。这样每轮 Y 增量固定为 1.8，世界空间实际段长会随视线倾斜增大。
4. 每个位置用五层绝对值 simplex fBM 生成非负噪声，并用 coverage 平滑阈值再次压低稀疏区域；Z 方向时间偏移让云层平流。
5. volume_sampler_t 同时保存位置、归一化高度、透射率、颜色和 alpha。循环固定预算 50 步，alpha 超过 0.999 时早停，没有距离、出界或帧历史条件。
6. 光照函数只返回 exp(height)/1.95，参数 V、L 和固定太阳方向都未被使用；云顶随高度变亮，不存在太阳方向 shadow ray。
7. 循环结束后，alpha 乘近地平线 cutoff，再用 mix(sky, cloud.C, alpha) 合成并做 pow(1/2.2)。coverage_map、h 参数、setup_scene() 及多组相位/求交工具在当前调用链中无效。

#### 关键算法

1. 五层绝对值 simplex fBM 生成无纹理云密度。 fbm_clouds() 由宏展开为 5 次 abs(snoise(p))，输入世界坐标的千分之一尺度、频率倍率 2.6434、初始/递减振幅 0.5。这对应多频信号叠加；每像素满 50 步时调用 250 次 simplex，coverage 的 smoothstep 只做阈值塑形，不减少噪声调用。

2. Beer-Lambert 递推同时维护透射率和 Alpha。 integrate_volume() 计算 T_i=exp(-density*1.8)，令 T*=T_i，并以 (1-T_i)*(1-alpha) 累加不透明度。它与固定步长前到后体积 Alpha 合成共享固定样本数、指数消光和剩余透明度骨架，但颜色使用更新后的 T 再乘 density*dt，不是公共逻辑中的解析段贡献；大密度段会因此先衰减再发光。

3. 除以 direction.y 把射线参数化为垂直云层高度。 projection=dir/dir.y 使起点固定在相机上方 100 个 Y 单位，每步也固定上升 1.8 个 Y 单位，因此 height 从 0 走向约 1。输入是观察射线，输出是穿过厚度 90 的斜向采样列。低仰角下 length(projection) 很大，但积分 dt 仍固定为 1.8，并未按真实世界段长增加消光，这是该艺术模型的重要边界。

4. Alpha 饱和是唯一循环早停。 循环最多 50 次，在位置推进后检查 alpha>0.999；已经执行当前密度查询和积分。稀疏云会走满预算，浓云才提前结束。地平线 cutoff 只修改返回 alpha，不参与积分，也不会减少已经发生的 50 步成本。

5. 最终混合对累计颜色再次使用 Alpha。 cloud.C 已经由透射率加权累计，但 render() 又执行 mix(sky,cld.rgb,cld.a)；这不是严格的预乘公式 C + T*sky，而是风格化合成。删除 coverage 阈值后五层噪声仍存在，但低密度背景会填满整片天空；把最终混合改为严格透射率合成会改变整体曝光和云层厚度，需要同步重新标定颜色积分。

#### 难点效果怎样形成

- 阴天的大面积覆盖来自绝对值 simplex 的偏正分布与 coverage=0.3125 的阈值。提高 coverage 会留下更碎的孔洞；移除阈值则低密度雾填充整个 slab，云隙显著减少。
- 云层由暗到亮的垂直层次主要来自 exp(cloud.height)/1.95，而非太阳方向。把该函数改成常量后云体仍有噪声遮挡，但上下层明暗梯度消失。
- 厚度与遮挡来自 50 段 Beer-Lambert 递推和 alpha 饱和早停。删除剩余 alpha 因子后，不透明度会线性堆叠并更快夹到 1，采样数变化也更容易改变曝光。
- 地平线稳定性依赖两道门：direction.y<0.05 直接返回天空，返回云 alpha 再乘 smoothstep(0,0.2,cutoff)。关闭后，低仰角会访问非常远的世界坐标并把云层硬贴到地平线。

**独特亮点**

体积云不一定需要 noise texture；内置 simplex/fbm 可直接生成密度。；用 coverage 阈值控制密度，可以快速从碎云切到阴天云层。；volume_sampler_t 把 transmittance、color、alpha 封装起来，便于复用积分逻辑。；horizon cutoff 可以减少低角度 raymarch 的边界问题。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#704 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader、#963 Horizon Clouds / 地平线体积云 raymarch shader、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::固定步长前到后体积Alpha合成
引用 公共逻辑::多频信号叠加
引用 公共逻辑::单邻点密度差的艺术化体积受光

函数 f云场(局部层坐标):
    [1] 多频值 = f六层纹理噪声叠加(局部层坐标 * 0.0003, 层间矩阵m)
    返回 cloudy + 0.6 - 多频值

函数 f邻点云光照(位置, 太阳方向):
    当前场 = f带上边界淡出的云场(位置)
    前方场 = f带上边界淡出的云场(位置 + 200*太阳方向)
    [2] 返回 f钳制((前方场 - 当前场)*2, 0.05, 1)

函数 f天空与云(观察点, 方向):
    天空 = f蓝天与太阳盘(方向)
    下层距离 = (2800 - 观察点.y) / 方向.y
    上层距离 = (3800 - 观察点.y) / 方向.y
    下层XZ = 观察点.xz + 方向.xz * 下层距离
    [3] 下层距离 += f哈希((下层XZ,0)) * 150
    局部位置 = (下层XZ.x, 0, 下层XZ.y)
    局部步进 = 方向 * ((上层距离 - 下层距离) / 55)
    累计光与Alpha = (0,0)

    最多循环 55 次:
        如果 累计光与Alpha.y >= 1: 结束循环
        样本Alpha = f最大值(f云场(局部位置), 0)
        样本光 = f邻点云光照(局部位置, 太阳方向)
        [4] 累计光与Alpha += (样本光, 样本Alpha) * (1 - 累计光与Alpha.y)
        局部位置 += 局部步进

    云色 = f在灰色累计光与暖太阳色之间混合(累计光与Alpha)
    云色 += flash * f闪电照亮量(累计光与Alpha)
    返回 f混合(天空, 云色, 累计光与Alpha.y)

函数 f海面(观察点, 方向):
    海面点 = f射线与y=0平面交点(观察点, 方向)
    [5] 海面法线 = f用三次海浪高度查询作有限差分(海面点, 观察距离)
    反射方向 = f反射(方向, 海面法线); 反射方向.y = f最大值(反射方向.y, 0.0015)
    反射天空 = f天空与云(海面点, 反射方向)
    返回 f用Fresnel、海浪高度、太阳闪点混合海色与反射天空()

函数 f主图像(像素):
    [6] gTime = 0.5*时间 + 30*鼠标X/分辨率X + 75.5
    cloudy = 0.26*cos(0.25*gTime + 0.4)
    flash = f仅在cloudy>=0.2的时间窗口生成闪电(gTime)
    观察射线 = f沿CameraPath前进并带滚转的相机射线(像素, gTime)
    颜色 = 观察射线.y>0 ? f天空与云(相机点, 方向) : f海面(相机点, 方向)
    颜色 = f距离雾(颜色, 路径XZ, cloudy, flash)
    颜色 += f晴朗时的屏幕空间镜头光斑()
    雨遮罩 = f读取两次iChannel0生成雨线(像素, gTime, cloudy)
    颜色 = f雨线混合后做gamma与暗角(颜色, 雨遮罩)
    输出 = (颜色, 1)
```

#### 逻辑梳理

1. Image 是唯一 Pass。iChannel0=Xsf3zn 为 mipmap + repeat + 非sRGB 噪声纹理；iChannel1=ldlGRr 是 linear + clamp + vflip 的 musicstream，但 GLSL 从未读取 iChannel1，音频对画面实际调用次数为零。
2. gTime 由时间和鼠标 X 共同决定，驱动相机路径、海浪、cloudy、闪电窗口和雨纹移动。cloudy 范围约 [-0.26,0.26]，高值同时增加云场、雨和闪电，负值增强晴天海面太阳闪点与镜头 flare。
3. 相机沿程序路径移动，Y 在约 100 到 500；向上射线进入 GetSky()，向下射线先求海平面、估算法线，再用反射方向调用同一个 GetSky()，所以每像素只走一次天空/云函数。
4. GetSky() 用 CLOUD_LOWER/UPPER 求参数区间，并对首距离加最多 150 的哈希抖动；但采样位置的 Y 被显式设为 0，之后只沿长度等价于云层厚度的局部坐标前进，属于“世界 XZ + 层内相对 Y”混合空间。
5. 云循环最多 55 步，每步一次 6 层 Map()，再由 GetLighting() 在当前位置和太阳前方 200 处各做一次 6 层 MapSH()。样本 alpha 直接取正场值，样本光与 alpha 用同一个剩余 alpha 因子累积。
6. 海面由三次 SeaMap() 有限差分得到法线；SeaFBM() 混合三角波与四层程序 SeaNoise()，不读取纹理。Fresnel、太阳闪点和反射天空共同形成海色。
7. 最后依次添加距离雾、晴天 lens flare、两次纹理读取形成的雨线、pow(color,0.7) 和暗角。全局变量 gTime/cloudy/flash 在 mainImage() 先写后读，没有跨帧反馈；全局 sunLight 只初始化一次且不再修改。

#### 关键算法

1. 六层纹理 fBM 定义云场。 FBM() 每层把坐标乘含旋转的矩阵 m*2.345，权重从 0.5 连续减半到 0.015625，对应多频信号叠加。Map() 返回 cloudy+0.6-FBM，正值被当 alpha；因此 cloudy 越大，越多位置成为云。一次 Map/MapSH 各读取纹理 6 次。

2. 两点场差而非灯向 march 生成受光。 这是单邻点密度差的艺术化体积受光的大跨度变体。GetLighting() 只计算 MapSH(p)-MapSH(p+sun*200)，再取反、乘 2 并钳到 [0.05,1]；实际是两个密度点、共 12 次纹理读取，不是旧报告所称的多步太阳方向积分。删除前方样本并返回常量后，云量与轮廓仍在，暖色透光和局部明暗会变平。

3. 高度区间被转换成局部层坐标采样。 beg/end 来自世界高度 2800/3800，但 p.y 被重置为 0；每步向量仍是 rd*(end-beg)/55，所以未抖动时 55 步累计 Y 约 1000。首距离哈希只改变 XZ 起点和总步进长度，不把 p 沿 ray 同步推进该抖动量，这是一种稳定画面优先的近似，而非严格世界空间路径。

4. 云合成是无步长归一化的艺术 Alpha。 shadeSum += (light,max(Map,0))*(1-shadeSum.y) 与固定步长前到后体积 Alpha 合成共享剩余可见度和 alpha 饱和早停，但样本 alpha 没有乘 55 步对应的空间长度，也不是 1-exp(-rho*ds)；光通道甚至不乘样本密度。每个活跃步共 18 次纹理噪声读取，满 55 步最坏约 990 次，累计 alpha 达 1 时提前结束。

5. 海面法线与天空复用保持反射一致。 SeaNormal() 以距离平方决定有限差分间隔，调用中心、X 偏移、Z 偏移三次 SeaMap()；GetSea() 反射观察方向并调用 GetSky()。删掉这次复用、改用固定蓝色后，波形和 Fresnel 仍在，但云、闪电、太阳盘不会同步出现在反射中。

6. 单一 cloudy 组织天气状态，但音频不参与。 cloudy>=0.2 才可能触发闪电，cloudy>0.15 才逐渐出现雨线；晴朗负值增强海面太阳 glint，flare 使用 clamp(-cloudy+0.2,0,0.2)。鼠标 X 只是扫描这条时间状态。删除雨线层后云海、闪电和反射都保持，只失去屏幕空间降水；断开 iChannel1 不改变任何像素。

#### 难点效果怎样形成

- 大范围云盖来自 1000 高度参数区间、55 个固定预算样本和六层 fBM。去掉首样本哈希后云体仍在，但采样层更容易形成一致条带。
- 灰云中的暖光来自两点密度差、sunColour 混合和低 alpha 区的暖色权重，不是物理单散射。令 GetLighting() 恒为 1 后云会整体发白，遮挡内部的暗部减少。
- 海天统一来自反射方向复用 GetSky()。关闭云反射只保留海浪法线时，海面仍起伏，但天气状态与天空不再匹配。
- 暴雨、闪电、晴隙之间的连贯变化来自 cloudy 同时驱动多个层。只删除 cloudy 对雨的映射，云量仍周期变化，却会出现晴空下同强度雨线的状态不一致。
- 镜头天气感由距离雾、flare、雨线、gamma 和暗角收尾。逐层删除可验证：这些层不改变云体密度或海浪几何，只改变可见距离、镜头亮斑和屏幕覆盖。

**独特亮点**

云层可用上下高度平面限定，然后固定步数采样，远处步长大也能保持可接受效果。；海面反射天空时直接复用 GetSky，比手写天空反射颜色更统一。；同一个天气参数可以同步控制云密度、雨线、闪电和太阳 flare，让场景状态一致。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#950 Sky001 / 单 pass 体积云入门 shader、#751 Nox / 单 pass 短代码月夜云雾 shader、#941 Clouds / 基于 fbm 密度场的体积云 raymarcher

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积Alpha合成

函数 f更新相机状态_BufferA(像素):
    仅处理 x=0 且 y=0..3 的四个状态 texel，读取 BufferA 上一帧
    [1] texel0 保存极角与鼠标位置；texel1 保存相机位置；texel2 保存分辨率变化标记；texel3 保存鼠标按下状态

函数 f星云密度(点):
    如果点不在 [-10,10]^3: 返回 0
    [2] 用 12 层旋转缩放 gyroid 叠加得到噪声
    结构 = 中心距离窗 * 噪声高阈值；薄雾 = 更宽距离窗 * 噪声低阈值
    返回 0.0003 + 0.5*薄雾 + 0.75*结构

函数 f太阳段光照(点, 太阳方向, 视光夹角, 低质量):
    求点沿太阳方向到 AABB 出口的长度
    样本数 = 低质量 ? 7 : 32；太阳步长 = 出口长度 / 样本数
    [3] 固定循环 样本数 次，累加 f星云密度(点 + 循环号*太阳步长*太阳方向)
    用 6 个消光尺度与双叶 HG 相函数近似多次散射
    返回 Beer 衰减与 powder 项的角度混合

函数 f主射线积分(相机, 方向, 太阳方向, 抖动, 低质量):
    用 slab 求射线与 AABB 的进入和退出距离；未命中返回黑色与透射率1
    样本数 = 低质量 ? 7 : 75；步长 = 盒内长度 / 样本数
    起点距离 += 抖动 * 步长；颜色=0；总透射率=(1,1,1)
    [4] 固定循环 样本数 次:
        密度 = f星云密度(当前点)
        计算四次 f空间星点(当前点的不同尺度与偏移)
        入射辐亮度 = 星点环境光 + 太阳功率 * HG相函数 * f太阳段光照(...)
        局部散射 = sigmaS*密度；局部消光 = sigmaE*密度
        [5] 段透射率 = exp(-局部消光*步长)
        颜色 += 总透射率 * (入射辐亮度*局部散射 - 入射辐亮度*局部散射*段透射率) / 局部消光
        总透射率 *= 段透射率
        如果 length(总透射率) <= 0.001: 返回颜色与零透射率
        当前点 += 步长*方向
    返回颜色与总透射率

函数 f渲染_BufferB(像素):
    从 BufferA 读相机、分辨率标记，从 BufferB 上一帧 texel0 读已完成 tile 数
    预览 = 分辨率变化 或 blue-noise尺寸不是1024 或 首帧 或 鼠标按下
    [6] 预览时全屏按7/7步重画并把tile计数清零；静止时每帧只按75/32步更新一个纵向tile，其余像素复制BufferB上一帧
    blue noise + 帧号黄金比例生成主射线首样本偏移
    体积颜色 = f主射线积分(...)；颜色 += 背景 * 剩余透射率
    输出 ACES + gamma；texel0 写下一帧 tile 计数

函数 f输出_Image(像素):
    [7] 从 iChannel1 读取 BufferB 当前结果并输出；Image 的 iChannel0 虽绑定 BufferA 但源码未使用
```

#### 逻辑梳理

1. Common 提供常量、saturate() 和阻止循环展开的 ZERO；Buffer A、Buffer B 都有反馈通道，Image 最后显示 Buffer B。
2. Buffer A 用四个 texel 跨帧保存鼠标极角、相机位置、分辨率变化和按键状态；同一 Pass 内 texel 互不可见，因此状态天然有一帧延迟。
3. Buffer B 先从相机生成世界射线，用 slab 区间把采样限制在 [-10,10]^3；相机位于盒内时入口钳为 1e-4。
4. clouds() 每次做 12 层 gyroid 叠加，再以中心距离和两个噪声阈值生成空腔、厚结构与基础 haze。
5. 每个主射线样本都做太阳段密度积分、四组空间星点和 Beer-Lambert 前到后合成；透射率耗尽可提前返回。
6. 交互或资源异常时使用 7/7 步全屏预览；静止且 blue noise 有效时，每帧只更新一个纵向 tile，直至覆盖全宽。
7. Buffer B 把剩余透射率乘背景后做 ACES 与 gamma；Image 只读取 Buffer B 的 iChannel1。

#### 关键算法

1. 四 texel 反馈是渲染状态协议。 Buffer A 的 iChannel0 指向自身上一帧：第 0 行存 (polarAngles, mouse)，第 1 行存相机位置，第 2 行存 (resolutionChangeFlag, resolution)，第 3 行存鼠标按下状态。Buffer B 的 iChannel0 读取这张状态表；Image 绑定 Buffer A 和 B，但只使用 iChannel1。首帧对第 0 texel 的初始化不会在同一 Buffer A 执行中立刻传到第 1 texel，因此相机初始化需要下一帧反馈稳定。

2. 十二层 gyroid 是本例的多频密度源。 它符合多频信号叠加：每层以矩阵 m3*1.95 变换坐标，振幅前四层乘 0.9、随后乘 0.7，gyroid 内部频率前三层乘 0.65、随后乘 0.78，最终除以权重和并钳制。距离窗让半径 3 内部趋空，半径外逐渐出现 haze 和高阈值结构；盒内恒加 3e-4，所以主循环中的 density>0 分支实际总会进入。

3. 太阳段固定积分没有自身提前终止。 全质量每个主样本固定查询 32 次 clouds()，低质量查询 7 次；getCloudIntersection() 给出的出口长度覆盖初始常量 CLOUD_EXTENT*0.25。累计的是未乘步长的密度和，随后 multipleOctaves() 用步长、6 个衰减尺度和双叶 HG 近似多重散射；参数 org 与 phaseFunction 在 lightRay() 内未使用。

4. 满质量单像素成本由嵌套密度和星点查询主导。 75 个主样本各有 1 次主密度和 32 次光线密度，共 75*(1+32)=2475 次 clouds()，即 29700 次 gyroid；另有 75*4=300 次 getStars()，每次遍历 27 个邻格并补 1 次 hash，共 8400 次 hash()。低质量对应 56 次 clouds()、672 次 gyroid、28 次 getStars() 和 784 次 hash。由于基础密度非零，这些是正常命中盒体时的确定上限，而不是只在“厚云”处发生。

5. 向量透射率实现前到后体积积分。 数据流符合固定步长前到后体积 Alpha 合成的剩余透射骨架，但本例按 RGB 消光并使用解析段积分 (L-L*T)/sigmaE，不是标量 Alpha 混色。停止条件有三类：AABB 未命中直接返回、主样本预算耗尽、length(totalTransmittance)<=0.001 提前返回；太阳段只按固定预算结束。

6. 分 tile 反馈定义静止画面的收敛条件。 tileSize 在宽度小于 2000 时为 256，否则为 128，所需静止帧数是 ceil(width/tileSize)。预览条件任一成立时全屏低质量重画并把计数清零；否则 Buffer B 每帧更新一个 x 区间，未覆盖区从自反馈 iChannel1 复制。blue-noise 分辨率不是精确 1024×1024 时会永久停留在预览路径，无法进入高质量 tile 收敛。

7. Image 只是协议末端。 texture(iChannel1, uv) 读取 Buffer B 的线性 clamp 结果，完全不重算体积。最终颜色、tile 历史和位于 (0,0) 的计数 texel 都来自 Buffer B；Image 中绑定但未读取的 Buffer A 通道不会影响输出。

#### 难点效果怎样形成

- AABB 与径向阈值先给出有限云盒、中心空腔和厚边；删除 AABB 裁剪会让基础 haze 延伸到整个空间并失去明确积分长度，成本和曝光都失控。
- 12 层 gyroid 负责卷曲多孔纹理，太阳段 32 步负责内部遮光。把 gyroid 替换为常量密度后仍有体积消光，却只剩均匀盒雾；保留 gyroid但删除 lightRay() 后轮廓仍在，亮边与暗腹会明显变平。
- 四组 3D cell 星点作为环境发光进入每个体积样本，并受相机段透射率遮挡；删除 getStars() 后云体仍完整，但嵌入云内的局部冷暖闪点消失。
- blue noise 只抖动首样本相位，tile 反馈只摊薄高质量成本。关闭 dithering 会出现更稳定的等距 marching 条带；关闭自反馈复制并仍按单 tile 绘制，则未更新区域没有历史结果，画面会只剩当前竖条。

**独特亮点**

有限体积先做 AABB/slab 交点，能显著减少 raymarch 空步。；gyroid/fbm 适合生成卷曲、多孔、非规则的星云或厚烟结构。；主光线积分 + 光源方向次级积分，是体积云内部透光和阴影的核心。；Beer-Lambert 透射和 phase function 比简单密度叠色更容易形成厚度。；blue noise 起点抖动可以把 marching banding 变成可接受的细噪声。；高成本体积效果可做交互低步数、静止分 tile 高质量刷新。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#15 Protean clouds / 完全程序化的三维体积云/星云 shader、#987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#963 Horizon Clouds / 地平线体积云 raymarch shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::距离步进中的程序载荷沿程累积
引用 公共逻辑::多频信号叠加

函数 f渲染月夜雾洞(像素):
    屏幕坐标 = (像素 - 0.5*分辨率.xy) / 分辨率.y
    慢时间 = 0.05 * 时间
    [1] 依赖实现假定(循环号, 行进距离, 输出累积)初始为(0,0,0)

    固定循环 100 次:
        位置 = (屏幕坐标 * 行进距离, 行进距离 + 4*慢时间)
        位置 += 0.5 * f余弦(位置.z + 慢时间 + 0.5*位置.yzx)
        隧道补距离 = 5 - f长度(位置.xy)

        [2] 频率参数 = 0.06
        循环 当 频率参数 < 2:
            位置.xy = f随时间旋转与缩放(位置.xy)
            隧道补距离 -= f绝对值(f点积(
                f正弦(位置.z + 慢时间 + 20*频率参数*位置), (0.05,0.05,0.05)
            )) / 频率参数
            频率参数 *= 2

        [3] 步长 = 0.02 + 0.1 * f绝对值(隧道补距离)
        行进距离 += 步长
        [4] 输出累积 += 1 / 步长

    [5] 输出 = f双曲正切(输出累积 / 行进距离 / 900 / f长度(屏幕坐标))
    返回 输出

函数 f主图像(像素):
    fragColor = f渲染月夜雾洞(像素)
```

#### 逻辑梳理

1. 唯一的 Image Pass 没有输入通道、Buffer 或跨帧状态，所有动画来自 iTime*0.05。输出 vec4 四通道都经历相同的标量加法和 tone mapping。
2. 屏幕坐标按画面高度归一化；位置写成 (u*d, d+4t)，可看作从中心沿 Z 前进的压缩射线参数化，但没有显式单位射线、相机原点或世界到相机矩阵。
3. 每个外层样本先做一次余弦域扭曲，再以 5-length(p.xy) 建立“位于半径 5 圆柱内部”的补距离；它不是标准外部圆柱 SDF 的 length-r 符号约定。
4. 内层从 n=0.06 每次翻倍，共执行 6 次；每层先旋转/缩放 XY，再从距离里减去随频率升高、按 1/n 缩放的正弦绝对值。
5. 被扰动的场只决定正步长 0.02+0.1*abs(s)，不会在首次接近零面时停止。外层固定 100 次，也没有最大距离或亮度早停。
6. 每步无条件累加 1/step；接近扰动零带时步长小、采样更密且单次贡献更大，形成高亮云脊。这不是密度乘实际段长，也没有透射率或前后遮挡。
7. 最后除以总距离、900 和屏幕中心距离，再用 tanh 压缩。源码中的 i、d 与入参 o 在首次读取前均未显式初始化；观察到的画面依赖编译器把它们当零，GLSL 规范并不保证这一点。

#### 关键算法

1. 首次执行顺序包含未定义初始化依赖。 for(o*=i; i++<1e2;) 在循环条件前先读取 o 和 i，位置表达式又在赋值前读取 d。若三者恰为零，外层执行 100 次并得到预期画面；任一值非零或 NaN 都会改变循环次数、起始距离或输出。教学版必须显式写 i=0,d=0,o=vec4(0) 才有可移植语义。

2. 六层正弦信号替代标准 fBM。 n 依次为 0.06,0.12,0.24,0.48,0.96,1.92，频率由 p*n*20 提升，贡献除以 n，且每层修改后的 p.xy 会传给下一层。这符合多频信号叠加的“升频、降幅、层间变换”骨架，但信号取绝对值并从几何场中扣除，输出不是归一化噪声。

3. 绝对场值调度始终向前的步长。 step=0.02+0.1*abs(field) 保证每轮至少前进 0.02，内外区域都继续采样；固定 100 轮是唯一停止条件。它与距离步进中的程序载荷沿程累积一致：场值调度采样位置，但不做首命中表面着色。

4. 倒数步长是沿程程序载荷。 每轮先更新 d，再执行 o+=1/s，此时 s 已被覆盖为正步长而不是原始有符号隧道值。最小步长给出最大单步贡献 50；缩短最小步长会同时增加局部采样密度和单次亮度，曝光强烈依赖步进策略，不能解释为物理体积积分。

5. 中心除法与 tanh 共同制造月亮。 tanh(o/d/900/length(u)) 先用总距离归一化，再让 u→0 时亮度趋向无穷并由 tanh 压到 1。严格中心像素会发生除零，但极限经过 tanh 显示白色。删除 length(u) 后云洞仍在，中心圆月/洞口焦点消失；删除 tanh 后倒数累积会大面积超出显示范围。

#### 难点效果怎样形成

- 圆柱隧道构图来自 5-length(p.xy) 与 (u*d,d+4t) 的射线式坐标。改成平面距离后，多频云纹仍存在，但中心洞口和包围感会消失。
- 云状破碎边界来自 6 层旋转正弦绝对值逐层侵蚀圆柱补距离。只留第一层时仍有波动轮廓，高频褶皱和雾状细丝会显著减少。
- 半透明般的亮脊来自“越靠近零带，步长越小且 1/step 越大”的双重放大。把载荷改成 step 后，近零带反而贡献更少，月夜雾层会失去聚光结构。
- 白色月亮是纯屏幕空间中心增益，不是场景光源。删除 /length(u) 后雾洞仍在，但中心月亮消失；移动 u 的中心可移动月亮，却不会改变云场受光，证明两层视觉没有真实光照耦合。

**独特亮点**

单 pass 里用圆柱距离作为基础空间，可以快速得到隧道/云洞构图。；噪声循环不一定要完整 fbm，旋转坐标加 sine 点积也能形成云纹。；1./s 累积适合做简化体积亮度，但需要 tanh() 之类压缩。；通过屏幕中心长度参与归一化，可以很便宜地得到月亮或中心光晕。；注释版短代码适合作为教学材料，能逐行解释压缩 shader 的意图。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#783 Cloud raymarching / 教学型体积云 marcher、#79 Weather / 快速海上天气 shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::固定步长前到后体积Alpha合成
引用 公共逻辑::多频信号叠加

函数 f云密度(世界点):
    噪声坐标 = 世界点 * 0.0212242 + (0,0,-0.2*时间)
    [1] 多频值 = 0.51749673*f查表噪声(噪声坐标)
             + 0.25584929*f查表噪声(噪声坐标*2.76434)
             + 0.12527603*f查表噪声(下一频率)
             + 0.06255931*f查表噪声(下一频率)
    coverage门 = f平滑步进(0.5, 0.55, 多频值)
    返回 f钳制(多频值 * coverage门, 0, 1)

函数 f渲染云壳(观察射线):
    [2] 云起点 = f观察射线离开内大气球的交点(球心(0,-450,0), 半径500)
    垂直步长 = 15 / 25
    世界步进 = 观察射线.方向 / 观察射线.方向.y * 垂直步长
    透射率 = 1; 颜色 = 0; Alpha = 0; 位置 = 云起点

    最多循环 25 次:
        层高 = 轮次 / 25
        密度 = f云密度(位置)
        [3] 本段透射率 = f指数(-1.030725 * 密度 * 垂直步长)
        透射率 *= 本段透射率
        如果 透射率 < 0.01: 结束循环
        [4] 假光照 = f指数(层高) / 1.75
        颜色 += 透射率 * 假光照 * 密度 * 垂直步长
        Alpha += (1 - 本段透射率) * (1 - Alpha)
        位置 += 世界步进
        如果 f长度(位置) > 1000: 结束循环
    返回 (颜色, Alpha)

函数 f主图像(像素):
    观察射线 = f固定相机加鼠标XY旋转的透视射线(像素)
    如果 f射线命中y=0地面(观察射线):
        颜色 = f棋盘格(地面交点)
    否则:
        天空 = f解析天空与太阳高光(观察射线)
        云 = f渲染云壳(观察射线)
        [5] 颜色 = f混合(天空, 云.rgb/(0.000001+云.a), 云.a)
    输出 = (颜色, 1)
```

#### 逻辑梳理

1. Image 是唯一 Pass，iChannel0=Xsf3zn 使用 mipmap + repeat + 非sRGB；当前 value-noise 路径固定 textureLod(...,0)，每次噪声调用读取一次纹理。
2. 世界相机位于 (0,1,0)，而内大气球中心为 (0,-450,0)、半径 500，所以相机在球内。向下射线先命中 y=0 地面并只画棋盘；其余射线进入天空/云路径。
3. intersect_sphere() 在近根小于零时改取远根，因此云 march 从射线离开半径 500 内球的位置开始，不是从外部进入球体；注释中的半径 550 外球没有进入实际调用链。
4. 主循环以垂直高度参数化：dir/dir.y*0.6 使每步 Y 恰好增加 0.6，25 步覆盖 15 个垂直单位；实际世界段长随视线变斜而增加，但消光 dt 仍固定使用 0.6。
5. 每步用四层纹理 fBM 与 coverage 得到密度，Beer-Lambert 更新透射率，再用层高指数假光累积灰度云色和 alpha。透射率低于 0.01 或位置离世界原点超过 1000 时早停。
6. 当前编译只启用 FAKE_LIGHT；light() 中的 8 步太阳透射和 SIMULATE_LIGHT 分支实际调用次数为零。SUN_DIR 仍用于天空太阳高光。
7. 云颜色除以 alpha 后再 mix，代数上近似得到 sky*(1-alpha)+C；无 tone mapping、gamma 或反馈。density() 的参数 t、atmosphere_2 以及 Worley/Perlin 路径均是当前死代码。

#### 关键算法

1. 四层 value-noise fBM 与 coverage 形成云块。 fbm() 的四个权重约逐层减半，频率每层乘 2.76434，符合多频信号叠加。满 25 步时每像素读取纹理 100 次。smoothstep(0.5,0.55,dens) 再乘原值，把低噪声区域压成空洞；删除 coverage 后内球外侧会变成连续雾层而非离散云团。

2. 解析内球只给出云壳的起始界面。 intersect_sphere() 输入世界射线，输出半径 500 球的远根命中点；固定 THICKNESS=15 再定义外向积分厚度，半径 550 的 atmosphere_2 只保留在注释中。相机若移到内球外，函数会选择近根并改变语义；若射线未命中，hit.origin 保持零，但当前非地面射线从球内出发必有出口。

3. 透射率递推使用垂直步长而非真实射线段长。 T_i=exp(-1.030725*density*0.6)，T*=T_i，alpha 用 (1-T_i)*(1-alpha) 累积；这对应固定步长前到后体积 Alpha 合成的指数消光与剩余透明度骨架。颜色使用更新后的 T，且低仰角实际采样点相距更远却不增加消光，因此不是严格世界长度积分。

4. 层高指数是假光照的全部来源。 当前颜色贡献为 T*exp(i/25)/1.75*density*0.6，输入太阳方向并未参与。被关闭的 light() 才会沿 SUN_DIR 固定采 8 点；切换宏会把每个主样本从 4 次噪声读取增加到额外最多 32 次，但当前成本不包含它。

5. Alpha 归一化把累计颜色转回云表面色再混合。 mix(sky,C/(epsilon+A),A) 在 A 非零时近似 sky*(1-A)+C，避免把已累计的 C 再乘一次 alpha。注意源码先更新 T，若新 T<0.01 就在更新 alpha 和 C 前 break，最后一个高密度段的透射损失不会同步写入返回 alpha。删除 C/A 的除法会再次用 alpha 缩暗云色。

#### 难点效果怎样形成

- 地平线弯曲的云层起点来自大球远根，而不是水平平面。改为固定 Y 平面后仍能渲染云，但远处入口不再随行星式曲率变化。
- 云块空洞来自四层 fBM 后的窄 coverage 门。调高 COVERAGE 等价于降低阈值 1-COVERAGE，会增加覆盖；移除高频层则大块仍在，边缘细节减少。
- 云顶变亮完全来自 exp(h)/1.75。改成常量后密度与遮挡保持，15 单位壳层的垂直明暗梯度会消失。
- 低成本来自 25 主步和关闭灯向采样。启用 SIMULATE_LIGHT 后局部透光更有方向性，但每个主样本多 8 次密度查询；当前教学画面用假光换取稳定预算。

**独特亮点**

用大球面限定云层入口，适合地平线视角的低空/远景云。；coverage 可通过 smoothstep 截断噪声，快速控制云量。；固定步长体积 march 中同时累积 T、颜色和 alpha，是云渲染基础模板。；假光照按层内高度增强，成本远低于每步二级 shadow march。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#704 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader、#987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#15 Protean clouds / 完全程序化的三维体积云/星云 shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加

函数 f变形周期场(点):
    未旋转点.xy -= f轨迹位移(点.z)
    中心线平方距离 = dot(未旋转点.xy, 未旋转点.xy)
    点.xy 按 z、时间和全局形变参数旋转；点 *= 0.61
    周期场=0；振幅=1；时间频率=1
    [1] 固定循环 5 次:
        点 += sin(点.zxy*0.75*时间频率 + 时间*时间频率*0.8) * 形变幅度
        周期场 -= abs(dot(cos(点), sin(点.yzx))) * 振幅
        振幅 *= 0.57；时间频率 *= 1.4；点 = 点*m3
    场值 = abs(周期场 + 3*全局形变参数) + 0.3*全局形变参数 - 2.5 + 鼠标.y
    返回 (场值 + 0.2*中心线平方距离 + 0.25, 中心线平方距离)

函数 f自适应体积积分(起点, 方向):
    累计RGBA=0；行进距离=1.5；上次雾积分=0
    最多循环 130 次:
        如果 累计Alpha > 0.99: 结束循环
        点 = 起点 + 行进距离*方向
        场记录 = f变形周期场(点)
        可见密度 = 1.12*clamp(场记录.x-0.3, 0, 1)
        步进密度 = clamp(场记录.x+2, 0, 3)
        局部RGBA = 0
        如果 场记录.x > 0.6:
            [2] 用场记录.y、点.z和正弦 palette 生成颜色，乘可见密度的三次方
            对角采样A = f变形周期场(点+(0.8,0.8,0.8)).x
            对角采样B = f变形周期场(点+(0.35,0.35,0.35)).x
            用 可见密度-对角采样 的差生成近似明暗并调制RGB
        当前雾积分 = exp(0.2*行进距离 - 2.2)
        [3] 局部RGBA += (0.06,0.11,0.11,0.1) * clamp(当前雾积分-上次雾积分, 0, 1)
        上次雾积分 = 当前雾积分
        [4] 累计RGBA += 局部RGBA * (1-累计Alpha)
        行进距离 += clamp(0.5 - 0.05*步进密度^2, 0.09, 0.3)
    返回 clamp(累计RGBA, 0, 1)

函数 f主图像(像素):
    [5] 由时间轨迹和鼠标构造相机起点、目标基向量与世界射线
    全局形变参数 = smoothstep(-0.4,0.4,sin(0.3*时间))
    场景RGBA = f自适应体积积分(相机起点, 世界射线)
    做保饱和通道插值、分通道幂曲线、暖色乘色和暗角
    输出 RGB，Alpha=1
```

#### 逻辑梳理

1. 这是无纹理、无 Buffer、无历史依赖的单 Image Pass；鼠标偏移写入全局 bsMo，时间写入相机 z 与全局 prm1。
2. 相机沿程序轨迹前进并朝前方轨迹点看，鼠标 x 同时平移相机和旋转射线，鼠标 y 直接偏移密度场阈值。
3. map() 用 5 层旋转缩放的三角周期场生成主值 mpv.x，另返回未旋转轨迹中心线的平方距离 mpv.y 供 palette 使用。
4. 主循环从 t=1.5 开始，最多 130 步；mpv.x 分别经不同钳制变成可见密度 den 和步进控制量 dn，并非两个独立场查询。
5. 只有 mpv.x>0.6 才生成结构颜色并额外调用 map() 两次；雾差值则每一步都会加入 RGBA，包括结构不可见的区间。
6. 前到后合成在累计 Alpha 超过 0.99 时停止，否则由 130 步预算结束；代码没有最大行进距离或几何边界。
7. 后处理用 iLerp() 调整饱和度与通道顺序，再做分通道 gamma、暖色偏置和暗角，得到橙金漩涡体积。

#### 关键算法

1. 五层变形周期网格是廉价多频场。 本例符合多频信号叠加的逐层信号、振幅衰减和坐标变换骨架：单层信号是 abs(dot(cos(p),sin(p.yzx)))，振幅每层乘 0.57，时间频率乘 1.4，坐标每层右乘 m3*1.93，并在采样前加入正弦域扭曲。它不是随机 fBM；周期性依靠旋转、缩放与时间扭曲被打散。

2. 可见结构用两次对角偏移近似明暗。 map(pos+.8) 和 map(pos+.35) 在 GLSL 中把标量加到 xyz 三个分量，实际方向都是 (1,1,1)，不是使用 lpos 的灯光射线；ldst 和 lpos 计算后未被读取。主样本超过阈值时总计调用 3 次 map()。最多 130 个主样本，因此每像素最多 390 次 map()、1950 次五层周期场迭代；若都未过阈值则只有 130 次 map()。

3. 雾使用积分原函数的相邻差。 fogC=exp(0.2*t-2.2) 单调随真实行进距离增长，局部雾量取 clamp(fogC-fogT,0,1)，然后更新 fogT。因此自适应步长跨得越远，两次原函数值差越大；它避免把每个样本都当成同样空间长度，但仍是艺术化雾曲线，并非由 map() 密度和 Beer-Lambert 推导。

4. 同一场值同时调度步长和着色。 den=1.12*clamp(mpv.x-0.3,0,1) 控制结构颜色，dn=clamp(mpv.x+2,0,3) 进入 clamp(0.5-0.05*dn^2,0.09,0.3)；两者是同一 mpv.x 的不同映射，而不是独立的 renderDensity/stepDensity。高 dn 把步长压到 0.09，低值允许最多 0.3。局部 Alpha 没有按实际步长换算，所以结构不透明度仍会随步进策略变化；停止条件是累计 Alpha >0.99 或 130 步。

5. 相机与后处理共同建立旋涡方向感。 ro.z=iTime*3 让相机沿轨迹前进，disp() 同时定义相机横移、观察目标与密度中心线；这使场本身的周期重复被连续运动掩盖。iLerp(col.bgr,col.rgb,...) 不是普通线性插值，它补偿饱和度差后再钳制，最后的非统一幂指数和暗角显著参与最终橙金色。

#### 难点效果怎样形成

- 五层周期场提供细碎褶皱，disp() 和逐层正弦扭曲提供大尺度弯曲。删除域扭曲后仍有周期纹理，但规则重复和格状方向会明显暴露。
- 自适应步长在高场值附近密采样、低值处跨步；替换为固定 0.3 会更快但容易漏掉窄亮结构，固定 0.09 则轮廓更稳却接近三倍采样距离预算。
- 两次对角偏移只制造风格化方向明暗。删除这两次查询后密度、palette 和雾都保留，但云纹内部的亮暗刻痕变平，并可把最坏 map() 调用从 390 降到 130。
- 雾差值给每一步都注入青灰 RGBA，保证空区仍逐渐封闭画面；删除雾项后，只有 mpv.x>0.6 的结构参与 Alpha，背景孔洞更黑，循环也更不容易在 0.99 前结束。

**独特亮点**

不一定要用昂贵噪声；变形周期网格也能产生丰富体积纹理。；可把“用于步长控制的密度”和“用于着色的密度”分开。；自适应步长适合平滑体积，但要小心 fog/opacity 积分一致性。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#751 Nox / 单 pass 短代码月夜云雾 shader、#704 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader、#256 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积Alpha合成

函数 f烟柱密度(世界点):
    噪声角 = f纹理噪声(世界点, iChannel1)
    只重写 世界点.z = 世界点.x * f正弦(噪声角) + 世界点.z * f余弦(噪声角)
    [1] 横向位移 = (世界点.y + 2) * f五层湍流(0.4 * 世界点 + 时间位移, iChannel1)
    世界点.xz += 横向位移
    世界点.xz = f周期重复(世界点.xz, 周期=3)
    径向量 = 5 * f点积(世界点.xz, 世界点.xz) - 0.25 * 世界点.y
    如果 径向量 < 1: 返回 f正弦(圆周率 * 径向量) 的四次方
    返回 0

函数 f积分烟柱(射线, 云顶距离, 地面距离):
    累计颜色 = (0,0,0,0)
    [2] 把 云顶距离 映射到 512 片对数距离刻度
    上次距离 = 云顶距离
    固定循环 128 次:
        对数片编号 += 1
        当前距离 = f从对数刻度还原距离(对数片编号, Far=10)
        样本点 = 射线起点 + 当前距离 * 射线方向
        样本Alpha = f烟柱密度(样本点) * (当前距离 - 上次距离) * 1.5
        样本颜色 = f按高度与深度生成灰蓝颜色(样本点, 当前距离)
        累计颜色 = f前到后预乘合成(累计颜色, 样本颜色, 样本Alpha)
        上次距离 = 当前距离
    返回 累计颜色

函数 f主图像(像素):
    [3] 射线 = f固定相机射线(像素, 相机=(3.75,4.5,-3.75), 目标=原点)
    地面距离 = f射线平面交点(射线, y=-1)
    云顶距离 = f射线平面交点(射线, y=1)
    地面颜色 = f采样纹理(iChannel0, 地面交点.xz) 并转到线性空间再乘 0.2
    烟雾 = f积分烟柱(射线, 云顶距离, 地面距离)
    [4] 线性颜色 = f前到后预乘合成(烟雾, 地面颜色, Alpha=1)
    输出 = f伽马编码(线性颜色)
```

#### 逻辑梳理

1. Image 是唯一 Pass；iChannel0 是重复、mipmap 过滤的地面纹理，iChannel1 是同协议的噪声查找纹理，没有反馈通道。
2. 固定相机生成世界空间射线，并分别与 y=1、y=-1 平面求交；前者只提供起始距离，后者提供最终不透明背景的位置。
3. Density 先做一次标量纹理噪声驱动的非标准 z 改写，再用 5 层双通道湍流扭曲 xz，随后每 3 个单位重复烟柱。
4. March 从云顶距离起步，但不是在线性区间内均匀走到地面；它沿 512 片对数刻度只执行固定 128 次。
5. 每步把密度乘真实距离增量和 1.5 得到艺术化 Alpha，用剩余透明度前到后累积；源码没有 Alpha 早退，也没有使用算出的 sliceEnd。
6. 最后把不透明地面放到烟雾之后完成 under 合成，再从线性空间做 1/2.2 伽马编码。

#### 关键算法

1. 多尺度纹理噪声先扭曲域，再定义周期空心柱。 这一层对应多频信号叠加：Turbulence2 固定 5 层，振幅每层乘 0.5、坐标每层乘 2.7，每层调用一次 Noise2。一次 Density 还额外调用一次 Noise，所以逻辑上是 6 次 iChannel1 采样；满 128 步时共 768 次噪声纹理查询。p.z = p.x*s + p.z*c 没有同步更新 x，并非完整二维旋转。去掉 PhaseShift2 后，周期柱仍在，但横向卷曲消失。

2. 对数步进上的前到后 Alpha 合成。 数据流对应固定步长前到后体积 Alpha 合成的受控步长变体：样本先预乘 Alpha，再执行 accum += sample * (1-accum.a)。本例 Alpha 是 density * Δt * 1.5 后钳制，并非指数消光；循环只由 128 步预算终止，Far=10 仅参与对数映射，累计 Alpha 饱和也不会早退。删除 (1-accum.a) 后，远层会持续加亮并使内部过曝。

3. 两个解析平面限定起点与背景。 MakeViewRay 输出世界空间相机原点和方向，mainImage 计算云顶 y=1 与地面 y=-1 的射线参数。地面距离传入 March，但源码中的 sliceEnd 从未参与循环或停止判断，因此实际积分终点由 128 个对数片决定，不保证走到地面；删除云顶交点并从 0 起步会把相机前方区域也纳入烟雾。

4. 烟雾与地面遵守同一预乘协议。 地面纹理先按 2.2 次幂转线性并压暗，再以 Alpha 1 放在烟雾之后，剩余透射率自动露出地面，最终才做伽马编码。替换 iChannel0 只改变背景；替换 iChannel1 会改变烟柱结构。

#### 难点效果怎样形成

- 成柱轮廓： mod(p.xz,3) 复制局部坐标，5*dot(xz,xz)-0.25*y 耦合高度和半径，sin(πr)^4 形成环状密度截面。
- 烟状卷曲： 单次噪声改写 z，5 层湍流再按高度放大横向位移，越高的样本扭曲越强。
- 半透明层次： 对数距离样本使用真实 Δt 缩放 Alpha，近层先遮住后层。
- 落地感： 干裂纹理、俯视相机和地面遮挡提供尺度。删除地面后积分仍在，但烟会失去从地面升起的空间判断。
- 边界： 这是艺术化密度积分；把 128 改成 64 而不重标 Alpha 和片宽，会同时改变覆盖距离与浓度。

**独特亮点**

先写清楚 Density(p)，再决定 raymarch 和合成方式；烟雾观感主要由密度场决定。；低频 turbulence 负责整体摆动，高频 noise 负责边缘破碎，两者分层更容易调。；烟雾这类半透明体积适合用 front-to-back alpha 合成，累积 alpha 接近 1 时可提前停止。；地面纹理和烟雾体积解耦，移植时可以替换地面，不影响核心烟柱算法。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#875 Magnetismic / 扭曲磁场感的体积云 shader、#15 Protean clouds / 完全程序化的三维体积云/星云 shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积Alpha合成

函数 f形态密度(世界点):
    [1] 多频噪声 = f四层程序fBM(世界点 - 时间位移)
    分别计算 扁球密度、长球密度、薄环密度、三团平滑融合密度
    时间阶段 = f四段平滑阶梯(iTime)
    依次在 扁球→长球→薄环→三团融合→扁球 之间插值
    返回 f钳制(结果, 0, 1)

函数 f云体积分(相机, 射线, 像素抖动):
    步长 = 15 / 48; 阴影步长 = 2 / 8
    [2] 位置 = 相机 + 射线 * 像素抖动 * 步长
    累计颜色 = 0; 剩余透射率 = 1
    最多循环 48 次:
        如果 剩余透射率 < 0.1: 结束循环
        密度场 = f形态密度(位置)
        如果 密度场 > 0.001:
            阴影和 = 0
            固定循环 8 次:
                光线位置 += 光方向 * 阴影步长
                阴影和 += f形态密度(光线位置)
            [3] 光照透过 = f指数(-3 * 阴影和 / 8)
            样本Alpha = f钳制(20 * 密度场 / 48, 0, 1)
            累计颜色 += 剩余透射率 * 样本Alpha * 暖色 * 光照透过
            [4] 剩余透射率 *= 1 - 样本Alpha
            累计颜色 += 剩余透射率 * 样本Alpha * 蓝色补光(位置上方密度)
        位置 += 射线 * 步长
    返回 (累计颜色, 剩余透射率)

函数 f主图像(像素):
    用时间生成绕目标旋转的相机和观察射线
    像素抖动 = f哈希(屏幕坐标与时间)
    云结果 = f云体积分(相机, 射线, 像素抖动)
    颜色 = 云结果.颜色 + 云结果.剩余透射率 * f天空渐变(像素)
    颜色 += f太阳高光(射线)
    输出 f伽马编码(颜色)
```

#### 逻辑梳理

1. 唯一 Image Pass 无任何输入通道；hash、value noise 和 fBM 全由程序计算。
2. 相机随时间绕目标旋转，每像素 hash 只抖动首个体积样本，固定积分段长仍为 15。
3. map 每次完整计算四种候选密度，再按 4 秒阶段平滑变形；未被当前阶段显示的形态也会照常计算。
4. cloudMarch 最多取 48 个视线样本；非空样本再沿固定光方向取 8 个阴影样本，并查询一次上方密度做蓝色补光。
5. sum.a 从 1 开始表示剩余透射率，低于 0.1 时早退；背景乘该透射率后与累计云色相加。
6. 最后叠加方向太阳高光并做 1/2.2 伽马编码，没有其他 Pass 或历史状态。

#### 关键算法

1. 四层 fBM 驱动连续形态切换。 这一层对应多频信号叠加：fbm 固定调用 4 次程序 noise，权重为 0.5、0.25、0.125、0.0625，层间用矩阵旋转并约乘 2。map 用同一个 fBM 同时扰动两个椭球、极薄圆环和三团平滑融合体，再由 stepUp 在它们之间插值。删除 fBM 后形态切换仍在，但边缘会变成光滑解析体，云感消失。

2. 固定视线区间与首样本抖动。 48 步覆盖长度 15，空间步长固定为 0.3125；hash 抖动把首样本移到一个步长内，减轻静止层带，但不改变后续间距。循环按 48 步预算或透射率小于 0.1 停止，没有几何包围体和最远命中测试。删除抖动后平均密度近似不变，但相机运动时更容易看到规则切片。

3. 每个非空样本追加 8 点光向密度和一次补光查询。 阴影使用 exp(-3*shadow/8)，只是平均密度的艺术化透过率；蓝色项又查询 map(pos+(0,0.25,0))，并在更新透射率之后累加。最坏情况下每个视线样本调用 10 次 map，48 步共 480 次 map；每次 map 含 4 次程序 noise，理论上限为 1920 次 noise。去掉 8 点阴影后轮廓和透明度仍在，但内部会均匀发亮，旋转形态的厚度感显著下降。

4. 以剩余透射率实现前到后合成。 数据流等价于固定步长前到后体积 Alpha 合成的 T=1-A 表达：暖色贡献先乘当前 T，随后 T*=1-density，背景最终乘 T。样本 Alpha 是 clamp(d/48*20)，虽含步数缩放却不是 1-exp(-σρΔs)。蓝色补光使用更新后的 T，因此比同层暖色多受一次遮挡。删除 T 因子后，深层持续叠加并迅速过曝。

#### 难点效果怎样形成

- 不断变形的云体： 四个解析密度共享一份移动 fBM，stepUp 让形态每秒平滑过渡而不是硬切。
- 暖亮体积： 当前密度控制样本 Alpha，8 点光向累计把厚处压暗，暖黄色只通过剩余透射率进入相机。
- 蓝色边缘： 上方偏移密度经指数项转成补光，和暖主光形成冷暖分层。
- 层带控制： 每像素时间 hash 改变首样本相位。删除 jitter 会出现更稳定但更明显的 48 层切片。
- 空间完成度： 轨道相机、天空渐变和太阳盘包住没有显式边界的 15 单位云段；删除天空只留下体积本身，不改变积分。
- 边界： 所有候选形态每次都计算，阴影成本高；没有物理相函数、多重散射或真实消光标定。

**独特亮点**

体积云的 map 可以不是自然云场，也可以由 SDF 形状控制宏观轮廓。；jitter 起点能减少固定步长的层状纹理。；sum.a 作为剩余透射率，是前向体积累积的清晰写法。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#783 Cloud raymarching / 教学型体积云 marcher、#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::距离步进中的程序载荷沿程累积

函数 f隧道场(世界点):
    [1] 纹理噪声 = 0.8 * f两频纹理噪声(13 * 世界点, iChannel0, 时间)
    底部场 = 世界点.y + 纹理噪声
    路径中心 = f正弦路径(世界点.z)
    依次计算 6 个弯曲圆柱截面，但每轮覆盖上轮结果
    最终圆柱场 = 第6个半径 - f最小值(第6个截面距离, 第5个截面距离)
    返回 f最小值(最终圆柱场 + 纹理噪声, 底部场)

函数 f沿程累积云隧道(相机, 射线, 鼠标精度):
    颜色 = (0,0.15,0.32,1); 世界点 = 原点
    步长场 = 1; 距离 = 1; 累计阈值 = 0; 归一化量 = 0
    最多循环 200 次:
        [2] 如果 距离 > 500 或 累计阈值 > 0.95: 结束循环
        步长场 = f隧道场(世界点) * 鼠标精度
        如果 步长场 < 0.15:
            [3] 载荷 = (1-累计阈值) * (0.15-步长场) * 循环编号 / 200
            所有颜色通道 += 载荷
            累计阈值 += 载荷
        归一化量 += 0.012
        累计阈值 += 0.005
        距离 += f最大值(步长场, 0.05)
        世界点 = 相机 + 射线 * 距离
    返回 (颜色, 距离, 归一化量)

函数 f主图像(像素):
    相机沿 z 前进并在 x、y 摆动，f相机基向量由虚拟原点和固定 +z 方向构造
    鼠标按下时 精度 = 0.1 * 鼠标y / 分辨率y，否则 精度 = 0.03
    累积结果 = f沿程累积云隧道(相机, 射线, 精度)
    [4] 颜色 = f按最终距离混合蓝雾(累积结果.颜色) / 累积结果.归一化量
    颜色 *= f暗角(像素)
    输出颜色
```

#### 逻辑梳理

1. 唯一的 Image Pass 从 iChannel0 读取重复、mipmap 过滤的噪声纹理；没有 Buffer、反馈或其他通道。
2. 相机沿 z 轴快速前进，x、y 做正弦摆动；但临时变量 p 在移动 ro 前就保留为原点，cam(uv,p,...,p+(0,0,1)) 因而生成固定朝 +z 的观察基，与实际相机位置解耦。
3. fpn 逻辑上做 3 次纹理噪声调用，其中前两次坐标完全相同，只是权重 1.98 和 0.62 不同，第三次使用更高频率。
4. map 把噪声、底部平面和弯曲圆柱组合成可正可负的场值；6 次圆柱循环每轮覆盖 cyl，最终只有第 5、6 个截面参与返回值。
5. 主循环用场值缩放后的结果推进距离，并在低于 0.15 时直接向颜色与阈值添加标量载荷；这不是 Alpha 合成或物理体积积分。
6. 循环按阈值、距离或预算停止，随后做距离雾、按 dd 除法归一化和暗角。

#### 关键算法

1. 两频纹理场与被覆盖的圆柱构造。 噪声层可对照多频信号叠加，但本例不是规范 octave：fpn 的前两项都是 pn(p*0.02)，可合并为权重 2.60 的一次查询，再加 pn(p*0.09)*0.39。一次 map 源码逻辑上调用 3 次 textureLod。圆柱循环的 cyl 没有累计，退出后只保留 i=5 当前截面和 i=4 的 vecOld；i=0 还读取未初始化 vecOld，虽然该值后来被覆盖，仍是未定义行为。把 6 轮替换为直接计算第 5、6 个截面可保持当前有效输出并消除未定义读取。

2. 场值同时承担步长与云层接近度。 数据流属于距离步进中的程序载荷沿程累积：s=map(p)*var 决定下一次推进，最小步长为 0.05，而 s<0.15 又触发加亮。首个 p 固定为原点，不是 ro+rd*d，所以第一轮采样与移动后的相机不一致。循环头的 s<0.01 实际不可达：每轮末尾已把 s 钳到至少 0.05；s>0.001?var:.2 的 0.2 分支也因此不可达。

3. 载荷累计不是透明度递推。 w=(1-td)*(h-s)*i/200 同时加到 f 四通道和 td，每轮还无条件执行 td+=0.005。颜色没有乘空间步长、没有预乘样本 Alpha，也没有用剩余透射率遮挡远层；td 只是饱和控制量。即使从未命中云，基线增量也会让 td 在最多 191 个已完成迭代后超过 0.95。删除 i/200 后，近相机的前几层会明显变亮，隧道深度梯度变平。

4. 距离雾、除法与暗角共同压住曝光。 最终蓝雾权重是 1-exp(-0.001*d*d)，再整体除以每轮增加 0.012 的 dd。这会让实际迭代数参与曝光，不是能量守恒归一化。去掉 /dd 后，循环越长画面越亮；去掉暗角只影响边缘构图，不改变隧道场。

#### 难点效果怎样形成

- 隧道弯曲： z 相关正弦路径移动圆柱中心，噪声同时扰动圆柱边界和底部场。
- 云雾厚度： 场值低于 0.15 时按接近程度累加载荷，最小步长让射线在密集区多取样。
- 穿飞感： 相机 z 位置按 iTime*12.5 增长，时间也平移噪声域；场和镜头同时变化。
- 蓝色纵深： 初始深蓝、距离雾和暗角掩盖了非物理累积的曝光变化。删除距离雾后，远处出口会失去蓝色空气透视，但云载荷仍在。
- 实现边界： 鼠标只在按下时把 y 映射为精度，接近屏幕底部可令精度趋近 0；这时推进主要依赖 0.05 最小步长，成本和密度都会改变。

**独特亮点**

2D 噪声纹理可以通过切片式采样模拟 3D noise，降低纯程序噪声成本。；相机路径和场景路径使用同一组 sin/cos 函数，可保持飞行方向与隧道弯曲一致。；云隧道不必求精确表面命中，可以用密度阈值在 march 中累积颜色。；鼠标 y 轴绑定到 precision 参数，适合交互调试云层厚度和步进成本。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#751 Nox / 单 pass 短代码月夜云雾 shader、#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#79 Weather / 快速海上天气 shader、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积Alpha合成

函数 f伪三维噪声(世界点):
    整数格和格内小数 = f拆分坐标(世界点)
    整数格.xz += WIND * iTime
    从 iChannel0 读取由 xz 与 y 层编号拼出的两个值
    返回 y 方向插值

函数 f云密度(世界点):
    [1] 多频值 = 0.5*f伪三维噪声(第1层) + 0.25*f伪三维噪声(第2层)
             + 0.125*f伪三维噪声(第3层) + 0.0625*f伪三维噪声(第4层)
             + 0.03125*f伪三维噪声(第5层)
    [2] 高度边缘 = (1 - f平滑阶跃(MIN_HEIGHT=2, MAX_HEIGHT=4.5, 世界点.y)) 的平方
    返回 f钳制((3*多频值 - 2 + 世界点.y - MIN_HEIGHT) * 高度边缘, 0, 1)

函数 f积分云层(射线, 起始距离, 背景):
    累计 = (0,0,0,0); 距离 = 起始距离
    最多循环 40 次:
        位置 = 射线起点 + 距离 * 射线方向
        [3] 如果 累计Alpha > 0.99 或 位置.y < 1 或 位置.y > 5.5: 结束循环
        密度 = f云密度(位置)
        如果 密度 > 0.01:
            [4] 光照差 = f钳制((密度 - f云密度(位置 + 0.3*太阳方向))/0.6, 0, 1)
            样本颜色 = f混合(暖白, 蓝灰, 密度) * f环境与暖光(光照差)
            样本Alpha = 0.5 * 密度
            累计 = f前到后预乘合成(累计, 样本颜色, 样本Alpha)
        距离 += f最大值(0.05, 0.02*距离)
    累计颜色 = f按视线高度混入背景(累计颜色)
    返回 f按累计Alpha混合(背景, 累计颜色)

函数 f主图像(像素):
    用鼠标构造从 (0,0,-2) 出发的相机射线
    起始距离 = f射线平面交点(射线, y=MIN_HEIGHT)
    背景 = f天空渐变与太阳高光(射线)
    如果 起始距离 > 0: 背景 = f积分云层(射线, 起始距离, 背景)
    输出背景
```

#### 逻辑梳理

1. 唯一 Image Pass 的 iChannel0 是 repeat、linear 过滤的 256 尺度噪声纹理；无反馈和前序 Pass。
2. 鼠标按下时控制目标高度与绕 y 轴方位；相机固定在 (0,0,-2)，射线先与 y=2 云底平面求交。
3. noise 把 3D 格点投到 2D 纹理并在 y 层间插值，fractal_noise 固定叠加 5 层。
4. density 把 fBM、高度线性项和云顶平滑衰减相乘，输出钳到 0 至 1 的密度。
5. raymarching 最多 40 步，按累计 Alpha 和放宽后的高度范围早退，步长随当前距离增大。
6. 密度样本生成灰蓝/暖白颜色，太阳方向额外密度查询近似受光，再与天空和太阳盘合成。

#### 关键算法

1. 2D 纹理拼接的五层伪 3D fBM。 这一层对应多频信号叠加：fractal_noise 权重从 0.5 逐层减半、坐标每层乘 2，共 5 次 noise。noise 用 p.xz + (37,17)*p.y 选择纹理位置并在 y 方向混合两个通道；风位移加在已取整的 p.xz 上，实质是平移纹理查找坐标。一次 density 固定读取纹理 5 次。删除最高两层后大云块仍在，但边缘细碎度下降且纹理成本减少 40%。

2. 水平高度层把噪声变成云密度。 3*fbm-2+(y-MIN_HEIGHT) 决定覆盖度，(1-smoothstep(2,4.5,y))² 让云顶消散。乘积最终钳制，所以 y>4.5 的密度为零；循环却允许走到 5.5，y<2 也放宽到 1，这是保护边界而非精确 slab 出口。删除高度边缘后，噪声会继续填满高空，云顶的薄散层消失。

3. 距离增长步长上的艺术化前到后合成。 数据流对应固定步长前到后体积 Alpha 合成的可变步长版本：col.rgb*=col.a 后执行 sum += col*(1-sum.a)，当 sum.a>0.99、高度越界或 40 步耗尽时停止。样本 Alpha 直接取 0.5*den，没有乘实际步长，也不是指数消光，因此远处步长变大时浓度不会按路径长度补偿。去掉剩余透明度后，厚云会按样本数持续加亮。

4. 一次太阳方向密度差分承担假自阴影。 对每个 den>0.01 的样本，代码再查询 density(pos+0.3*sundir)；若朝太阳方向密度降低，dif 增大并加入暖光。40 步全部为稠密样本时，每像素最多执行 80 次密度查询，即 400 次 iChannel0 纹理采样。末尾 exp(-20*rd.y²) 在接近地平线时先把累计云色拉回背景，再按 Alpha 混合；删除这一项后地平线附近会出现更厚、更突兀的云带。

#### 难点效果怎样形成

- 云块尺度： 五层 fBM 由低频团块到高频边缘逐层补细节，风偏移使纹理缓慢漂移。
- 云底云顶： 高度线性项增强中低层，平方平滑边缘把顶部压薄，形成水平云层。
- 体积遮挡： 近样本先占 Alpha，后样本只通过剩余透明度贡献；0.99 阈值控制厚云成本。
- 暖色云边： 太阳方向单次密度差分把朝光且较通透的区域染暖，基础环境光维持蓝灰暗部。
- 天空融合： 背景渐变、太阳高光和地平线云色回退共同隐藏 slab 边界。只删除太阳高光仍保留云体，删除地平线回退则会暴露平视方向的厚采样带。
- 边界： 这是固定相机、单散射外观的入门云层；没有天气图、真实光学深度、云影或多重散射。

**独特亮点**

体积云入门可以先做固定高度 slab，再扩展到球形大气或地平线云海。；2D 纹理也能通过层偏移和插值构造伪 3D 噪声。；前向 alpha 合成配合早退条件，是实时体积渲染的基础结构。；方向密度差分是非常便宜的假自阴影/散射近似。；云层步长可以随距离增长，平衡近景质量和远景成本。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#79 Weather / 快速海上天气 shader、#751 Nox / 单 pass 短代码月夜云雾 shader、#875 Magnetismic / 扭曲磁场感的体积云 shader、#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积Alpha合成

函数 f云边界场(世界点):
    [1] 两层噪声 = 0.35*f纹理噪声(0.3*世界点)
                 + 0.1225*f纹理噪声(1.2*世界点)
    返回 高度项 + 两层噪声 + xz方向的多组正弦波

函数 f粗找云面(相机, 射线):
    距离 = 0; 上次场步长 = 1
    最多循环 17 次:
        [2] 如果 f绝对值(上次场步长) < 0.3 或 距离 > 70: 结束循环
        距离 += 上次场步长
        位置 = 相机 + 射线 * 距离; 位置.y += 0.5
        上次场步长 = 7 * f云边界场(位置)
    返回 距离

函数 f积分云层(相机, 射线, 起始距离, 背景):
    累计 = (0,0,0,0); 距离 = 起始距离
    最多循环 150 次:
        [3] 如果 累计Alpha > 0.99 或 距离 > 200: 结束循环
        位置 = 相机 + 距离 * 射线
        密度 = f钳制(-f云边界场(位置), 0, 1)
        样本颜色 = f由密度、高度、背景与鼠标y生成云色()
        [4] 样本颜色 *= f单点光向密度阴影(位置 + 光方向)
        样本Alpha = 0.95 * 密度
        累计 = f前到后预乘合成(累计, 样本颜色, 样本Alpha)
        距离 += f最大值(0.3, (2-30*密度)*距离*0.011)
    返回累计

函数 f主图像(像素):
    鼠标x控制最终配色，鼠标y控制天空、光方向与云色
    相机沿 z 高速前进，x 跟随正弦路径；构造旋转观察射线
    背景 = f天空渐变与多层太阳辉光(射线)
    粗距离 = f粗找云面(相机, 射线)
    如果 粗距离 < 70:
        云 = f积分云层(相机, 射线, 粗距离-5, 背景)
        背景 = 背景 * (1-云.Alpha) + 云.颜色
    背景 += f镜头光斑(像素, 逆相机旋转, iChannel0)
    输出 f配色饱和与sRGB暗角(背景)
```

#### 逻辑梳理

1. 唯一 Image Pass 从 iChannel0 读取 repeat、mipmap 过滤的噪声纹理；没有反馈或其他 Pass。
2. 相机沿 z 轴按 30*iTime 前进，x 跟随路径；多轴旋转和屏幕径向弯曲共同生成飞行射线。
3. map 用 2 层纹理 fBM、线性高度和多组正弦波构造有符号云边界场，mapV 只取其负侧作为密度。
4. march 最多 17 次用场值乘 7 推进，找到接近零面的位置；命中后把起点回退 5 单位交给 marchV。
5. marchV 最多 150 步做前到后 Alpha 合成，每步还向光方向偏移 1 单位查询一次密度。
6. 鼠标 x 改变最终通道配色，鼠标 y 同时改变天空、光方向和云色；镜头光斑、sRGB 曲线和暗角收尾。

#### 关键算法

1. 两层纹理噪声与正弦波组成有符号云场。 这是一种很浅的多频信号叠加：fbm 仅循环 2 次，坐标每层乘 4、振幅从 0.35 乘 0.35 得 0.1225；每个 map 调用 2 次 iChannel0。低频高度和正弦项决定大片云面，噪声只补边缘。删除第二层后总体云海仍在，但小尺度破碎减少。

2. 17 步粗搜索不是可靠 SDF sphere tracing。 march 用 h=7*map(pos) 直接推进，按 abs(h)<0.3、d>70 或预算耗尽停止。map 不是保守距离，h 也可为负，射线可能回退或跨过零面；函数没有独立命中标记，只以返回距离小于 70 作为后续积分门槛。rz-5 可能把体积起点放到相机后方或边界前方。删除粗搜索并从 0 积分会让多数像素都支付 150 步，且相机附近被无条件采样。

3. 密度自适应步长与三种停止条件。 marchV 在负场内部取 den=clamp(-map)；稠密处第二项常为负，步长退化为 0.3，空处则约按 0.022*t 增长。循环在累计 Alpha 大于 0.99、距离超过 200 或 150 步预算耗尽时停止。每轮无论密度是否为零都查询当前场和光向偏移场。

4. 前到后云色与单点阴影。 合成对应固定步长前到后体积 Alpha 合成：alpha=0.95*den，颜色预乘后按 1-rz.a 累加。Alpha 没有乘可变步长，不是物理消光。光照只比较 pos+lgt 的一次密度，并通过反向 smoothstep 乘到样本色。最坏路径包含粗搜索 34 次纹理采样、150 个体积样本各 4 次、镜头光斑 1 次，共 635 次 iChannel0 查询。去掉光向查询后 Alpha 和轮廓不变，但云内明暗层次变平。

#### 难点效果怎样形成

- 低空穿飞： 高速 z 位移、正弦 x 路径和三轴相机旋转让静态云场产生掠过感。
- 云面与内部： 零面粗搜索负责省掉前方空段，负场密度负责真正的半透明层次；二者使用同一 map 但职责不同。
- 日夜与星球配色： 鼠标 y 改太阳方向和冷暖天空，鼠标 x 在红蓝通道排列间混合，交互不检查按键状态。
- 亮边和遮挡： 高度项、1-den*6 边缘项、深度负偏置和单点阴影共同塑造云层。删除亮边项后体积仍可见，但云顶轮廓少了银边。
- 镜头感： 五边形距离函数叠出多枚光斑，并用逆旋转把太阳投回屏幕。删除镜头光斑不影响云积分，只降低强光方向的摄影感。
- 边界： 粗搜索可能误判，Alpha 与步长未标定；这是高风格化云海，不是稳定的 SDF 或物理大气模型。

**独特亮点**

先找云层入口再积分，可以减少无效体积步。；云阴影可以用一次光方向偏移采样近似。；相机 path 和密度 field 分开，便于做飞行穿越感。；lens flare 可以用简单多边形距离场叠加，不必后处理。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#15 Protean clouds / 完全程序化的三维体积云/星云 shader、#941 Clouds / 基于 fbm 密度场的体积云 raymarcher、#79 Weather / 快速海上天气 shader、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::固定步长前到后体积 Alpha 合成
引用 公共逻辑::多频信号叠加
引用 公共逻辑::单邻点密度差的艺术化体积受光

函数 f纹理噪声(三维点):
    把整数 xy 与 z 页号折叠到 256×256 噪声纹理
    读取 iChannel0 的两个分量并沿小数 z 插值
    返回 标量噪声

函数 f四层场(点):
    [1] 点 *= 3.5; 振幅 = 1; 场值 = 0
    重复 4 次:
        场值 += (sin(f纹理噪声(点 - 0.6×时间) × 4.4) - 0.45) × 振幅
        点 *= 3.5; 振幅 *= 0.47
    返回 场值

函数 f体积样本(世界点):
    原距离平方 = dot(世界点, 世界点)
    [2] 点 = 0.5×世界点 / (原距离平方 + 0.2)
    旋转 点.xz; 再把旋转后的 点.xz 写入 点.xy
    点 = 3×(鼠标Y + 0.6)×点 / (dot(点,点) - 5)
    密度 = clamp(1.5×f四层场(点) - 原距离平方×呼吸阈值, 0, 1)
    [3] 再调用一次 f四层场(点 + 0.05×光向量)，以场差和原距离调制 RGB
    返回 (样本颜色, 样本密度)

函数 f沿射线合成(射线起点, 射线方向):
    距离 = 2.5 + 像素哈希抖动; 累计RGBA = 0
    [4] 最多循环 130 次:
        如果 累计Alpha > 0.99 或 距离 > 6: 结束循环
        样本 = f体积样本(射线起点 + 距离×射线方向)
        样本Alpha = 样本.密度 × 0.015
        累计RGBA += 样本预乘RGBA × (1 - 累计Alpha)
        距离 += 0.025 - 样本.密度×(0.025 - 0.025×0.015)
    返回 累计RGBA

函数 f主图像(像素):
    由像素、宽高比、鼠标和时间建立绕原点运动的相机射线
    颜色 = clamp(f沿射线合成(相机位置, 射线方向), 0, 1)
    [5] 颜色.rgb = pow(颜色.rgb, 0.9); 输出不透明像素
```

#### 逻辑梳理

1. Image pass 只读取 iChannel0 的 256 方形噪声纹理；无 Buffer、反馈或其他 Pass，鼠标只控制相机方位和第二次反演的尺度。
2. map 先在世界空间记录原点距离，再连续做带偏置反演、由 p.y 驱动的两次平面旋转和带奇点的第二次缩放，把普通噪声域扭成中心卷曲结构。
3. 每个体积样本两次调用四 octave 场，共做 8 次纹理噪声读取：第一次给密度，第二次沿 lv 偏移形成方向差分色阶。
4. 相机射线从 t≈2.5 开始，最多 130 轮；累计 alpha 超过 0.99、距离超过 6 或预算耗尽时停止。
5. 合成使用 (1-rz.a) 的剩余透明度；高密度区把步长从 0.025 最多压到 0.000375，因此这是受密度控制的艺术化采样，不具备改变步长后保持消光不变的性质。
6. 最终钳制并做 pow(...,0.9)，输出 alpha 强制为 1；蓝色外层、粉红核心都来自同一密度场的距离与差分调色。

#### 关键算法

1. 四 octave 纹理场。 对应 [1]，真实函数是 fbm()，输入变形后的三维点，输出标量程序场；频率每层乘 3.5、振幅乘 0.47，单次调用 4 次 textureLod。它符合多频信号叠加的输入输出骨架，但层值又经过 sin(n×4.4)-0.45；形参 sr 从未使用。

2. 双重反演域变形。 对应 [2]，第一式 0.5p/(dot(p,p)+0.2) 有正偏置，不会在原点除零；第二式的分母 dot(p,p)-5 可接近零，能产生强拉伸也存在非有限值风险。源码第二个赋值是 p.xy = rot(p.xz, p.y*2.)，不是常见的 rot(p.xy,...)，会用旧 z 覆盖 y，这是实际实现而非笔误修正。

3. 密度与方向差分共同着色。 对应 [3]，它把单邻点密度差的艺术化体积受光从标量明暗扩展成 RGB 色阶。map() 输出 RGBA 而非距离。密度由四层场减去随时间呼吸的径向项得到；第二次场查询以 p+lv×0.05 为输入，把差值映射成颜色倍率。每个 march 样本因此有 2 次 fbm、8 次纹理读取，130 轮上限对应最多 1040 次纹理读取。

4. 前到后合成与密度缩步。 对应 [4]，数据流匹配固定步长前到后体积 Alpha 合成的剩余透射率递推，但本例没有解析包围体，直接限定 t∈[2.5,6]，并使用 alpha=0.015×density。步长随密度变化而 alpha 未乘真实步长，所以高密度区既采得更密又累计更多不透明度；停止条件必须连同 130 次预算一起理解。

5. 相机与显示映射。 对应 [5]，mainImage() 用鼠标 x 和时间令相机绕原点转动，鼠标 y 同时进入体积域尺度；未输入鼠标时回退到 (0.5,1)。末尾 gamma 风格幂映射只改变显示亮度，不改变体积遮挡。

#### 难点效果怎样形成

- 磁场式弯曲轮廓： 两次反演、两个平面旋转和第二分母奇点先改变采样空间，再由噪声填充；它不是磁流体求解。把 [2] 替换为原坐标后，仍有四层噪声云，但中心弧带和喷流式卷曲会退化成普通漂移体积。
- 蓝壳与粉红核心： 原距离 dtp 同时收紧密度、提高蓝通道并削弱红通道，偏移场差又给高梯度区域乘上红/粉权重。删掉第二次 fbm 差分后轮廓仍在，但内外色阶会明显变平，单样本成本也从 8 次纹理读取降为 4 次。
- 亮带连续性： 高密度缩步让亮区获得更多样本，像素哈希只抖动起点以打散层带。改成恒定 0.025 后成本和曝光更稳定，但最亮细带会变薄、断续；若保留缩步却改变最大步数，整体不透明度会随预算显著变化。
- 深度遮挡： 预乘颜色按 (1-A) 前到后合成，近层会压住远层。删掉 (1-rz.a) 后体积仍有形状，但内部迅速过曝，前后层次和 alpha 提前终止的意义都会丢失。

**独特亮点**

对空间先做反演再采样噪声，可以制造磁场/等离子体般的弯曲结构。；体积 march 中根据密度缩短步长，能把采样预算集中在亮区。；鼠标参数可以直接映射到场频率，适合做可探索的体积视觉。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#15 Protean clouds / 完全程序化的三维体积云/星云 shader、#79 Weather / 快速海上天气 shader、#950 Sky001 / 单 pass 体积云入门 shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::距离步进中的程序载荷沿程累积

函数 f低成本云场(世界点):
    纹理层 = f伪三维纹理噪声(8*世界点 + 2*iTime, iChannel0)
    第一三角层 = f嵌套正弦余弦(世界点)
    世界点 = 1.5*世界点 + 第一三角层 - 1.5
    第二三角层 = f嵌套正弦余弦(世界点)
    [1] 返回 0.85 * f加权平均(第一三角层, 第二三角层)
             + 0.15 * 纹理层

函数 f主图像(像素):
    [2] 射线 = f屏幕射线并做两次相机旋转()
    相机 = (0,0,4*iTime)
    同步旋转相机前上方的点光源
    用 f哈希(射线) 微扰射线方向和长度，保留非单位长度
    固定伪法线 = f归一化(f哈希(射线)*0.03 - 射线)
    累计颜色 = 0; 累计阈值 = 0; 距离 = 0; 上次场值 = 1
    最多循环 64 次:
        [3] 如果 累计阈值 > 1 或 上次场值 < 0.001*距离 或 距离 > 80: 结束循环
        位置 = 相机 + 射线 * 距离
        场值 = f低成本云场(位置)
        局部接近度 = (0.5-场值) * f是否小于阈值(场值, 0.5)
        权重 = (1-累计阈值) * 局部接近度
        累计阈值 += 8*权重平方 + 1/64
        [4] 用固定伪法线、点光距离、漫反射和高光生成标量载荷
        累计颜色 += 权重 * (3*场值-0.1) * 光照载荷
        距离 += f最大值(0.5*场值, 0.02)
    颜色 = f方向三角函数与分通道幂次着色(累计颜色)
    输出 f平方根压缩(颜色)
```

#### 逻辑梳理

1. 单一 Image Pass 从 iChannel0 读取 repeat、mipmap 过滤的噪声纹理，没有前序 Pass 或历史反馈。
2. 相机沿 z 轴移动；同一个二维旋转先后作用于射线 xy、xz 和点光源，形成缓慢翻滚的穿飞视角。
3. 射线方向与长度都按像素 hash 微扰，随后故意不再归一化，用空间采样抖动掩盖切片。
4. map 不是几何距离：它把一次纹理噪声和两层嵌套三角信号混合成近似 0 至 1 的云场。
5. 64 步循环用云场值决定下一步距离，并在值低于 0.5 时直接向标量颜色和阈值累加。
6. 最后通过不同通道幂次、方向调制、通道交换和平方根，把标量亮度变成暖白带色云层。

#### 关键算法

1. 一次纹理噪声加两层三角信号。 这是多频信号叠加的非标准变体：第一三角层先扭曲坐标，第二层在 1.5 倍频率的变形域上计算，两者按 1 与 0.7071 归一；纹理 pn 只占最终值 15%。一次 map 仅查询 iChannel0 一次，满 64 步最多 64 次纹理采样。删除纹理层后大体云流仍在，但规则三角结构和周期性更明显。

2. 双旋转与双重抖动制造飞行而非精确相机。 初始射线是单位向量，随后 hash 向量偏移方向，再把长度随机缩放约 ±3%，所以 ro+rd*t 中 t 不再等于世界空间距离。点光源与相机同步旋转，始终像机载灯。删除长度抖动后平均亮度变化不大，但特定角度的采样层分离更容易显现。

3. 噪声场既调度步长又触发停止。 数据流属于距离步进中的程序载荷沿程累积：t += max(0.5*d,0.02) 在低场值区密采样、高场值区快进。循环头的 d<0.001*t 检查的是上一轮场值，不是当前位置；另有 t>80、td>1 和 64 步预算三种停止原因。由于 d 不是保守距离，这不是 sphere tracing。替换为固定步长会改变采样数和曝光，不只是性能。

4. 剩余阈值控制载荷，但没有 Alpha 遮挡。 w=(1-td)*lDe 让接近饱和后贡献变小，td += 8*w² + 1/64 保证即使全空，64 轮后也累计到 1；颜色则直接执行 col += w*...，没有预乘 Alpha、透射率或步长归一。固定 sn 每条射线只算一次，不是云场梯度法线。去掉 1/64 后，空射线不再自然耗尽预算阈值，密度低的区域会走得更远。

#### 难点效果怎样形成

- 云状结构： 域扭曲的两层三角函数提供低成本团块，少量纹理噪声打破规则重复。
- 层叠密度： 低于 0.5 的场值转成接近度，平方权重快速推高 td，让密集区提前结束。
- 假体积光： 相机附近点光的距离衰减、固定伪法线漫反射和四次高光，在每个样本直接加亮。
- 穿飞稳定性： 射线方向/长度抖动与 0.02 最小步长共同掩盖离散层。删除最小步长可能在接近零值处几乎停住。
- 颜色外观： 标量累计经过 RGB 不同幂次和两次方向混合才产生暖冷变化；删除这段后只剩灰度云。
- 边界： 曝光依赖步长、预算与 td 公式，没有真实密度消光、法线、自阴影或物理散射。

**独特亮点**

云不一定要用真实 SDF；密度阈值和加权累积就能产生可用的穿飞效果。；给 ray 方向/步长加微小随机扰动，可以减少噪声 slice 的规则条纹。；廉价云层的关键是尽量简单的 map，把成本留给步进和合成。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#372 [SH17A] Tiny Clouds / 极短体积云 shader、#875 Magnetismic / 扭曲磁场感的体积云 shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加

函数 f宏噪声样本(点, 尺度引用):
    [1] 纹理坐标 = (尺度×点.zw + ceil(尺度×点.x)) / 200
    读取 iChannel0.y
    尺度 += 尺度
    返回 4×纹理值/新尺度

函数 f主图像(像素):
    射线数据 d = (0.8, 0, 像素/iResolution.y - 0.8)
    云色 c = (0.6, 0.7, d.x, d.y)
    输出 = c - d.w
    t = 200 + sin(dot(像素,像素))
    [2] 当 --t > 0，最多约 200 轮:
        点.xz += 时间
        尺度 = 2
        [3] f = 点.w + 1 - f宏噪声样本() - f宏噪声样本() - f宏噪声样本() - f宏噪声样本()
        如果 f < 0:
            输出 += (输出 - 1 - f×c.zyxw) × f × 0.4
        点 = 0.05×t×d
    [4] 输出 RGBA；iChannel3 音乐流不参与计算
```

#### 逻辑梳理

1. 单 Image pass 声明噪声纹理 iChannel0 和 musicstream iChannel3，GLSL 只采样前者；无 Buffer、反馈或声音驱动。
2. d 同时打包固定射线分量和按屏幕高度归一化的像素坐标，c 取构造所需的前两个 d 分量作为蓝、alpha 初值。
3. 循环计数由像素哈希式正弦轻微扰动，--t>0 产生约 198 至 200 个深度样本；深度按 t 递减，所以有效初始化后的样本从远处向近处走。
4. 每轮把 s 重置为 2，四次宏展开意图形成尺度翻倍、权重递减的四层纹理场，并用 p.w+1 作为高度项。
5. 只有 f<0 的位置更新颜色；更新式读取当前输出并直接加色，没有独立累计 alpha、剩余透射率或提前不透明终止。
6. p 在声明时未初始化，却在首轮循环体先被读取；首轮之后才由循环更新式写成 0.05*t*d，这是源码真实的未定义行为。

#### 关键算法

1. 带副作用的宏采样。 对应 [1]，宏 T 输入 p/s 并输出一个纹理 octave，同时执行 s+=s。按常见从左到右实现，四次展开使用递增尺度并按新尺度衰减，意图符合多频信号叠加；但 GLSL 不保证减法各操作数的求值顺序，在同一完整表达式中多次修改 s 属于不可移植写法。

2. 反向固定深度采样。 对应 [2]，循环没有几何命中、最大距离判断或 alpha 早停，只由 t 预算终止。点更新为 0.05*t*d，每轮 t 递减约 1；加上 p.xz+=iTime 后，时间既平移 x，也平移原本来自屏幕横坐标的 z。

3. 密度判定与直接颜色递推。 对应 [3]，每个有效样本做 4 次纹理读取，约 198 至 200 轮意味着约 792 至 800 次读取。f<0 被解释为云内，但公式 O += (O-1-f*c.zyxw)*f*.4 不是标准 alpha 合成；它的反馈项会让曝光依赖采样数与遍历顺序。

4. 通道协议和未定义首样本。 对应 [4]，shader.json 的 iChannel3 是 SoundCloud musicstream，源码从未引用。更关键的是局部 vec4 p 未初始化，首轮先执行 p.xz+=iTime 并被宏读取；稳定移植时应在进入循环前按首个 t 初始化 p，但那会改变原作第一轮的驱动相关结果。

#### 难点效果怎样形成

- 云海高度： p.w+1 随深度和屏幕 y 改变，四层纹理和超过该高度项时才得到负 f。删掉 p.w+1 后仍有噪声斑块，但云层不再稳定地聚集成有上下关系的云海。
- 柔软多尺度边缘： 四次宏采样让低频体块上叠有较细轮廓。替换为一次 T 后循环成本约降到四分之一，但云会变成大片平滑纹理，细碎云缘明显减少。
- 体积感： 约 200 个深度样本的颜色递推把许多薄层压成白色云团，天空初色从未命中区域透出。把循环降到 64 轮后大轮廓仍在，但层带、空洞和曝光变化会更明显。
- 时间漂移： 每个样本都在 xz 加同一时间偏移，使整片程序场平移而不是流体演化。冻结 iTime 会保留全部云形，只移除漂移动画。
- 可移植性验证： 将宏改成显式四次调用并明确 s=2→4→8→16→32，可保留预期画面；若同时初始化 p，首样本不再依赖未定义值，驱动间差异会收敛。

**独特亮点**

宏副作用如 s+=s 可以在短代码里隐藏 fBm octave 递增。；体积云不一定需要复杂光照，正确的密度阈值和天空底色已能成立。；p.xz += iTime 是最便宜的云层平移动画。；这类短代码适合学习思路，不适合直接做可维护工程模板。

**学习动作**

- 在源码中定位“云、烟、雾的多尺度密度场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#917 Cheap Cloud Flythrough / 低成本云层穿飞 shader、#902 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#95 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#987 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区

**边界与注意**

- 源码中未看到明确许可声明。
- 它是 IQ clouds 的短代码再解释，需保留来源语境。
- 视觉很依赖 noise texture，且缺少完整光照/阴影模型。
