# 6.8 GGX 微表面、PBR 与环境光照

[返回教学手册目录](../说明.md)

所属阶段：06 光照、材质与透明介质

理解 D/G/F、roughness、metallic、能量守恒和 IBL。

## 学习定位

### 要掌握的概念

- GGX 微表面、PBR 与环境光照
- 理解 D/G/F、roughness、metallic、能量守恒和 IBL。

### 练习目标

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

### BRDF 与面积光分层读法

PBR 章节里要区分三类问题：材质响应、光源采样和完整路径积分。

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 公式课件 | #36 Physically Based Shading | D/G/F、roughness、metallic、diffuse/specular 能量分配和交互式参数解释。 |
| IBL 管线 | #745 PBR + IBL、#313 Image Based PBR Material | irradiance、prefiltered env、BRDF LUT 和 cubemap 预积分；重点是环境光如何变成材质输入。 |
| 直接光与 MIS | #794 Direct Light using MIS、#714 Veach 1997 Fig 9.4、Path tracing cornellbox with MIS、#608 Path Tracer MIS (progressive) | BRDF sampling、light sampling、PDF 和 MIS 权重；Direct Light/Veach 负责三栏估计器对照，Cornell MIS 负责把 NEE 与 BRDF hit-light 权重放进 path tracer bounce，Progressive MIS 负责状态像素、纹理 GGX 和运行平均。 |
| 面积光近似 | #972 Area lights | 不完整路径追踪也能演示面积光高光：球灯/管灯在光源形体上找接近反射方向的点，并把光源角半径折算进有效 roughness。 |
| Disney/path tracing | #997 Path Tracing (Disney BRDF)、#656 Path Tracing (Disney BSDF) | BRDF 先讲 diffuse/specular lobe、GGX VNDF、`brdf.rgb/brdf.a` throughput、Buffer A raw frame 和 Buffer B running average；BSDF 再加入 `specTrans/ior/absorption`、State、specular refraction、Beer absorption、cubemap 和 first-depth reprojection 接口。 |

#972 Area lights 应放在点光源与完整 path tracing 之间。它的价值是解释“光源有尺寸后，高光形状为什么变宽、为什么不再只指向光源中心”，而不是宣称它已经解决完整面积光积分。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | 已深读，已有二次复查记录（reviewed_visual_and_code_pbr_courseware） | 一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、di… | [doc](../../../01-深读源文档/逐篇分析/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| #28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas... | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | PBR + IBL 是一个在 Shadertoy 中实现完整 PBR/image-based lighting 管线的材质实验。它用 BufferB 预计算 diffuse spherical harmonics，用 BufferC 预计… | [doc](../../../01-深读源文档/逐篇分析/3tlBW7-PBR_IBL.md) |
| #241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 已深读，建议二次审计（reviewed_visual_and_code_truchet_brdf） | Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar t… | [doc](../../../01-深读源文档/逐篇分析/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| #298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel… | [doc](../../../01-深读源文档/逐篇分析/ld3SRr-Image_Based_PBR_Material.md) |
| #893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个极简 SDF 场景上的 PBR 管线示例。shader 用球和地面验证 GGX、Smith visibility、Schlick Fresnel、Burley diffuse、spherical harmonics 间接光、Karis… | [doc](../../../01-深读源文档/逐篇分析/XlKSDR-Physically-based_SDF.md) |
| #375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap … | [doc](../../../01-深读源文档/逐篇分析/lscBW4-Old_watch_IBL_.md) |
| #442 Single Scattering / 均匀介质单次散射教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本… | [doc](../../../01-深读源文档/逐篇分析/ltj3zW-Single_Scattering.md) |
| #541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验 | 已深读，已有二次复查记录（reviewed_visual_and_code_blobby_sdf_reflections） | 一个软融合 RGB SDF 球体的 raymarch 光照实验。它在重复 cell 中放置三颗随时间振荡的彩色球，用 soft-min 融合成 blobby 形体，并叠加 GGX/Fresnel、cone trace AO、雾和多次镜面反… | [doc](../../../01-深读源文档/逐篇分析/MlSXzG-Are_Gee_Be.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：6 个。先读 #541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 微表面 PBR 与环境光照：5 个。先读 #310 Area lights / raymarched 场景中的面积光和 glossy refl...、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- 密度场采样与体积积分：1 个。先读 #442 Single Scattering / 均匀介质单次散射教学 shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 已深读，建议二次审计（reviewed_visual_and_code_truchet_brdf） | Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar t… | [doc](../../../01-深读源文档/逐篇分析/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| #310 Area lights / raymarched 场景中的面积光和 glossy refl... | 已深读，建议二次审计（reviewed_visual_and_code_karis_area_lights_gloss_deep） | 一个 raymarched 场景中的面积光和 glossy reflection 近似示例。它把球灯和管灯作为 SDF 几何渲染出来，同时在地面材质上用 Karis 风格微表面近似计算宽高光：球光/管光先找光源形体上接近反射方向的点，再把… | [doc](../../../01-深读源文档/逐篇分析/ldfGWs-Area_lights.md) |

本章学习目标：理解 D/G/F、roughness、metallic、能量守恒和 IBL。

## 本章技术分布

- Shader 数量：12
- 难度范围：3-5
- 角色结构：参考 5，核心 2，教程 2，进阶 2，封顶 1
- 预览能力：完整可预览 11，视觉可预览 1
- 整理质量：初次深读 12，二次复查 9，二次审计候选 11

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 光学界面、折射、Fresnel 与全反射 | 6 |
| 镜面反射、环境贴图与二次射线 | 4 |
| Diffuse、Specular、Rim 与经验补光 | 4 |
| 材质载荷、对象装配与复杂 Map 查询 | 3 |
| 距离场重复、格元实例化与局部坐标 | 3 |
| 厚度、背光与次表面散射近似 | 2 |
| 景深、CoC、Bokeh 与镜头采样 | 2 |
| 预计算缓存、昂贵查询复用与加速层 | 2 |
| Shader GUI、编辑器与可视化工具 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 曝光、Tone Mapping、Gamma 与调色 | 1 |
| 鼠标、键盘与交互状态 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（6）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 镜面反射、环境贴图与二次射线、材质载荷、对象装配与复杂 Map 查询、光学界面、折射、Fresnel 与全反射。 本章目标仍然是：理解 D/G/F、roughness、metallic、能量守恒和 IBL。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验 | 4 | 核心 | Soft-min 不只融合距离，也可以同步插值材质，适合做多色 metaball。；重复 cell 场景 raymarch 时，用 cell edge distance 限制步长… |
| #391 Bubble Buckey Balls / 重复 buckyball SDF 场景 | 4 | 核心 | 对称结构优先用 abs(p) 折到一个象限，减少代码量。；复杂 SDF 场景应尽早引入 material ID。；分子、网格、骨架类形体可由 sphere + segment 组… |
| #725 Random Subdivision Traversal / 随机细分透光方块 traversal shader | 5 | 参考 | 对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。；把 BRDF 函数放在 c… |
| #241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 5 | 参考 | 先设计 2D SDF pattern，再用 opExtrusion 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。；对 grid/cell 场景用到下一 cell b… |
| #298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验 | 5 | 参考 | 没有预滤波 cubemap 时，可用 importance sampling 近似粗糙反射。；材质控制 UI 可以单独放在 buffer，并用第一个像素持久化滑杆值。；rough… |
| #375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader | 5 | 封顶 | 复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。；SDF map 中用 bounding/条件开关可减少无… |

### 微表面 PBR 与环境光照（5）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 Diffuse、Specular、Rim 与经验补光、光学界面、折射、Fresnel 与全反射、曝光、Tone Mapping、Gamma 与调色。 本章目标仍然是：理解 D/G/F、roughness、metallic、能量守恒和 IBL。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #310 Area lights / raymarched 场景中的面积光和 glossy refl... | 3 | 教程 | 面积光高光可以通过“光源形体上最接近反射方向的点”来近似。；光源半径可折算到有效 roughness，形成更宽的 specular lobe。；球灯和管灯作为 SDF 几何渲染，… |
| #893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例 | 4 | 参考 | 复杂 PBR 可以先在最简单的 sphere/plane 场景里验证，不必一开始做复杂模型。；BRDF 函数应拆成 D、V、F、diffuse、indirect、tone map… |
| #955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer | 4 | 进阶 | 材质教学场景适合用参数网格：横纵轴分别变化 roughness 和 density。；Cook-Torrance 的 specular 项由 Fresnel、geometry、n… |
| #156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | 3 | 教程 | 用极少 buffer 像素保存 UI 状态，可以在 Shadertoy 中做交互应用。；SDF 字体/按钮/滑块让 shader 自己成为完整课件界面。；PBR 公式拆成 D/V… |
| #28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas... | 5 | 参考 | 把 diffuse IBL 和 specular IBL 预计算拆进独立 buffer，可避免 Image pass 每帧重复昂贵积分。；spherical harmonics … |

## 案例详解

### #156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件

- 原站：https://www.shadertoy.com/view/4sSfzK
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sSfzK-_SH17C_Physically_Based_Shading.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：3 / 教程，优先级 100
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pbr_courseware）
- 技术标签：鼠标、键盘与交互状态、Diffuse、Specular、Rim 与经验补光、光学界面、折射、Fresnel 与全反射、Shader GUI、编辑器与可视化工具
- Pass/Input：pass buffer 1，image 1；input buffer 2，cubemap 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、Fresnel、geometry 等章节，观察 metal/roughness/base color 等参数如何改变材质。适合学习 shader 内 GUI、状态保存和实时 PBR 教学可视化。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
函数 f缓冲区A(像素坐标):
    如果 像素坐标 位于 8x8 状态区之外: 丢弃
    上一帧状态 = f读取上一帧缓冲区A的像素(0,0)与(1,0)
    [1] 当前状态 = f按鼠标按下位置更新(菜单, 金属标记, 粗糙度, 基色编号, 焦点, 物体旋转)
    如果 当前帧编号 < 1: 当前状态 = f清零状态()
    返回 f把当前状态写入像素(0,0)与(1,0)
函数 f图像输出(像素坐标):
    状态 = f读取当前缓冲区A的像素(0,0)与(1,0)
    屏幕坐标 = f转为等比例中心坐标(像素坐标)
    相机射线 = f从固定相机生成射线(屏幕坐标, 状态.物体旋转)
    [2] 命中 = f光线步进命中(相机射线, f场景距离, 50, 0.001, 5)
    如果 命中:
        几何法线 = f六次中心差分法线(命中点)
        环境遮蔽 = f沿法线六点采样(命中点)
        [3] 材质 = f由金属标记粗糙度基色构造材质(状态)
        [4] 直接漫反射, 直接镜面 = f计算方向光与微表面分项(材质, 几何法线)
        [5] 环境漫反射 = f球谐辐照度(几何法线) * 材质.漫反射色
        环境方向 = f反射方向(相机射线.方向, 几何法线)
        环境镜面 = f混合两张立方体贴图与球谐结果(环境方向, 材质.粗糙度)
        环境镜面 *= f环境反射近似(材质.镜面基色, 材质.粗糙度, 法线视线夹角)
        漫反射, 镜面 = f环境遮蔽调制(直接漫反射 + 环境漫反射, 直接镜面 + 环境镜面, 环境遮蔽)
        [6] 场景颜色 = f按当前菜单选择(漫反射, 镜面, 分布项, 菲涅耳项, 几何项, 漫反射 + 镜面)
        场景颜色 = f转为显示空间(场景颜色)
    否则: 场景颜色 = f绘制背景与解析地面暗影(相机射线)
    课件图层 = f绘制示意图文字菜单滑块(屏幕坐标, 状态, 字体纹理)
    返回 f覆盖合成(场景颜色, 课件图层)
```

#### 逻辑梳理

1. Buffer A 只在左下角 8x8 状态区运行；它从自身上一帧的 (0,0)、(1,0) 两个 texel 读出七个状态量，再由鼠标位置更新菜单、滑块、颜色选择和物体旋转。iChannel1 虽绑定键盘纹理，源码没有读取它。
2. Image 在同一帧读取 Buffer A 当前输出，把像素变成保持纵横比的中心屏幕坐标，并以固定相机发出世界空间射线；状态中的 objRot 只旋转 SDF 物体坐标。
3. CastRay 最多查询 50 次 Scene。命中后再以 6 次场函数求世界空间法线、沿法线 6 次求 AO；未命中则只画背景和一个解析平面暗影。
4. 金属开关把基色分流：金属没有漫反射且以基色作为镜面 F0，介质保留基色漫反射并固定 F0=0.02；滑块值平方后进入粗糙度计算。
5. 直接光把 Lambert 形状的漫反射与 GGX 风格的分布项、可见性项、Schlick Fresnel 相加；环境光则由固定球谐系数提供漫反射、两张 cubemap 与球谐结果提供粗糙镜面近似。
6. 当前菜单可把最终材质切成 diffuse、specular、D、F、G 单项视图；最后 UI 函数再用字体纹理、二维 SDF 图元和状态值覆盖课件文字、箭头、菜单与控件，形成可操作的教学页面。

#### 关键算法

1. 两个 texel 构成帧间交互状态。 LoadState() 从 Buffer A 的上一帧读取 (menuId, metal, roughness, baseColor) 与 (focus, focusObjRot, objRot)；SaveState() 只在 (0,0) 和 (1,0) 写回，其余状态区像素为零，区外直接 discard。鼠标坐标先归一化，再映射到约 [-100,100] 的界面坐标，不同矩形命中区决定焦点。首帧末尾强制清零，因此默认值实际依赖随后帧的交互分支，而不是显式初始化结构体。Image 每像素固定做 2 次状态 texelFetch；Buffer A 每个有效状态像素也做 2 次历史读取。

2. 50 步 SDF 展示物体。 本例接入《SDF 光线步进与几何缓冲》，但没有输出独立几何缓冲，而是在 Image 内立即着色。Scene() 把圆盘、圆柱、盒和球做并、差组合；CastRay() 在 h<0.001 或 t>5 时停止，预算为 50 次场查询。若 50 步耗尽但 t<=5，函数仍返回正距离并被当作命中，这是实现边界。真实命中路径的完整上界是 50 + 6 次法线场查询 + 6 次 AO 查询，即每像素最多 62 次 Scene()；法线函数名虽可理解为中心差分，但源码确实是正负三轴共 6 次。

3. 金属度和粗糙度只控制一套教学材质。 baseColor=pow(BASE_COLORS[id],2.2) 先把调色板近似转入线性空间。金属时 diffuseColor=0、specularColor=baseColor；介质时两者分别为 baseColor 与 0.02。这不是连续 metallic 工作流，而是 metal 的二值切换。感知粗糙度 s.roughness 先平方成 roughnessE，再以 max(0.01, roughnessE) 避免直接光分布项在零粗糙度处奇异。

4. 源码实际实现的是直接光微表面分项，不是采样型 BSDF。 本例接入实时微表面直接光的 D/F/V 分项与金属度分流。DistributionTerm() 是 GGX/Trowbridge-Reitz 形状，VisibilityTerm() 把 Smith 双向遮蔽与分母合进 joint visibility，FresnelTerm() 使用 Schlick 五次幂。镜面项最终写成 lightColor * F * D * V * PI * NdotL；漫反射则是 diffuseColor * lightColor * NdotL，没有显式 1/PI。代码不生成随机方向，没有 PDF、throughput、bounce 或 MIS，因而这里的 D/F/V 只是确定性局部着色分项，不能按路径追踪 BSDF 理解。

5. 环境光是手工打包的 IBL 近似。 漫反射用固定 St. Peter 球谐九系数在法线方向求二阶辐照度。镜面在同一反射方向各采样 iChannel2、iChannel1 一次，再按粗糙度从清晰 cubemap 混到模糊 cubemap，继续混向 SHIrradiance(refl)；EnvBRDFApprox() 用解析拟合替代 BRDF LUT。它没有按 roughness 选择 cubemap mip，也没有运行时预过滤。命中像素因此固定读取 2 次 cubemap；字体层的 InfoText()、MenuText() 各调用一次 TextSDF()，最多再读 2 次 iChannel3 字体纹理。

6. 菜单既是解释层也是 BRDF 调试开关。 MENU_DIFFUSE、MENU_SPECULAR 直接选择两项总贡献；MENU_DISTR 输出 D；MENU_FRESNEL 实际输出的是 EnvBRDFApprox 结果而不是上方直接光 lightF；MENU_GEOMETRY 用 lightV * 4NoVNoL 近似还原几何项。源码还构造了随时间旋转的矩阵 rot，却从未使用，是死代码。最后 pow(color*0.4,1/2.2) 才进入显示空间，UI 颜色则在显示侧直接覆盖，所以这不是统一线性色彩管理的完整渲染管线。

#### 难点效果怎样形成

- 材质可信度来自“二值金属分流 + 粗糙度平方 + 直接光 D/F/V + 球谐漫反射 + 粗糙环境镜面 + AO”共同作用。只保留直接光时，物体轮廓和主高光仍在，但背光面失去环境颜色；只保留 IBL 时，材质仍可读，却失去明确的主光方向。
- 粗糙镜面不是动态卷积结果，而是两张预制 cubemap 和低频球谐之间的分段混合。删除第二张 cubemap 采样并固定使用 env1，粗糙度滑块仍会改变直接光高光宽度，但环境倒影不会随粗糙度明显变糊，这能直接验证两条粗糙度路径是分开的。
- 课件观感依赖 3D 材质与 2D 解释层联动。关闭 Diagram()、InfoText()、MenuText() 和 DrawMenuControls() 后，PBR 展示物仍完整渲染，只会退化成普通材质 demo；这证明“课件”不是场景着色的副产物。
- SceneAO() 只是 6 点法线方向距离采样。删除 AO 后，主体几何和高光不变，凹槽、底座接合处及掠射角的压暗会消失；它不是屏幕空间 AO，也不参与阴影射线。

**独特亮点**

用极少 buffer 像素保存 UI 状态，可以在 Shadertoy 中做交互应用。；SDF 字体/按钮/滑块让 shader 自己成为完整课件界面。；PBR 公式拆成 D/V/F/IBL 函数，便于教学和调参。；同一 shader 同时画 2D 图解和 3D 物体，适合技术演示。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#310 Area lights / raymarched 场景中的面积光和 glossy refl...、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...

**边界与注意**

- UI 和渲染逻辑耦合在一个大文件中，复用前需要拆分。
- PBR 是实时近似和教学实现，不是离线路径追踪基准。
- 本地自动截图只捕捉默认状态，未覆盖所有菜单交互分支。

### #28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...

- 原站：https://www.shadertoy.com/view/3tlBW7
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tlBW7-PBR_IBL.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：预计算缓存、昂贵查询复用与加速层、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 9，cubemap 1，texture 1；预览 完整可预览

**为什么读它**

PBR + IBL 是一个在 Shadertoy 中实现完整 PBR/image-based lighting 管线的材质实验。它用 BufferB 预计算 diffuse spherical harmonics，用 BufferC 预计算 specular prefiltered environment maps 和 BRDF integration LUT，再在 Image pass 中渲染一组不同材质球。知识库里应把它作为“如何在 shader toy 环境里拆分 PBR 预计算 pass”的高价值工程案例。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
引用 公共逻辑::Split-sum镜面IBL的预过滤环境与DFG查找
函数 f缓冲区A(像素坐标):
    上一帧状态 = f读取上一帧缓冲区A前四个像素()
    [1] 当前相机状态 = f按鼠标拖动更新极角并记录分辨率变化(上一帧状态)
    返回 f把极角相机位置分辨率和按键状态写回前四个像素()
函数 f缓冲区B(像素坐标):
    环境已变化 = f比较立方体贴图固定方向颜色与上一帧缓冲区B标记(); 如果 首帧 或 环境已变化:
        环境投影颜色 = f立方体贴图转等距柱状投影(像素坐标)
        [2] 如果 位于左上4x4区域: 球谐矩阵 = f以球面Fibonacci方向积分九个系数(1024或128次)
        返回 f把环境投影球谐矩阵环境标记和尺寸写入缓冲区B()
    否则: 返回 f读取上一帧缓冲区B同像素()
函数 f缓冲区C(像素坐标):
    需要重算 = 首帧 或 第10帧 或 f检测缓冲区B环境标记变化()
    如果 非 需要重算: 返回 f读取上一帧缓冲区C同像素()
    [3] 如果 位于下半区: 返回 f生成五级微表面预过滤环境图集(缓冲区B, 1024或128次)
    [4] 如果 位于左上半区 且 当前帧为0或10: 返回 f积分二维反射查找表(1024或128次)
    返回 空值或状态标记
函数 f图像输出(像素坐标):
    相机 = f读取当前缓冲区A相机位置(); 图集尺度 = f读取当前缓冲区C尺寸()
    相机射线 = f从屏幕空间变换到世界空间(像素坐标, 相机)
    [5] 灯光命中距离 = f光线步进命中(相机射线, f灯光距离, 128, 0.001, 100)
    场景命中 = f光线步进命中(相机射线, f球阵列距离, 128, 0.001, 灯光命中距离)
    如果 未命中: 返回 f读取缓冲区B环境投影(相机射线.方向)
    几何法线 = f四面体差分法线(命中点)
    如果 场景命中.距离 == 灯光命中距离: 返回 f伽马编码(灯光颜色)
    [6] 细节法线与材质 = f三向纹理构造法线基色金属度粗糙度各向异性(命中点, 几何法线)
    [7] 直接光 = f对两盏灯计算软阴影和微表面反射(细节法线, 材质)
    漫反射环境 = f读取缓冲区B球谐矩阵(细节法线) * 材质.漫反射色
    预过滤环境 = f读取缓冲区C相邻粗糙度图块并插值(反射方向)
    查找表 = f读取缓冲区C的反射查找表(法线视线夹角, 材质.粗糙度)
    [8] 镜面环境 = f分离求和合成并做多重散射补偿(预过滤环境, 查找表, 材质.镜面基色)
    返回 f伽马编码(f电影色调映射(直接光 + 漫反射环境 + 镜面环境))
```

#### 逻辑梳理

1. Buffer A 是四像素状态页：从自身上一帧读取相机极角、鼠标与分辨率，只在鼠标连续按下时更新角度，并把当前世界空间相机位置写给后续 Pass。
2. Buffer B 读取 cubemap，把整张输出写成线性的等距柱状环境图；左上角少量像素额外覆盖为 RGB 三组 4x4 球谐矩阵，并用 (4,4) 保存环境探针颜色。环境不变时直接复制自身上一帧。
3. Buffer C 读取当前 Buffer B，在下半区打包 roughness 为 0/0.25/0.5/0.75/1 的预过滤环境图，在左上半区打包二通道 BRDF LUT；未触发重算时复制自身上一帧。
4. Image 从 Buffer A 取得相机，从 Buffer B 取得环境图和 SH，从 Buffer C 取得预过滤图集与 LUT，再对两盏发光小球和九个重复材质球分别做 SDF 步进，决定画灯、材质球还是环境。
5. 材质球命中后先用四面体差分求几何法线，再用二维纹理的三向投影构造细节法线、局部金属度和粗糙度；所有量都留在世界空间参与光照。
6. 两盏解析位置的点状光分别做一次最多 128 步软阴影，并评估 Lambert + GGX Cook-Torrance；金属度通过 F0 和 (1-F)(1-metalness) 同时控制镜面染色与漫反射消失。
7. 环境漫反射查询低频 SH，环境镜面按反射方向读取相邻两级预过滤图，再用 (NdotV, roughness) 查询 split-sum LUT；三部分在线性空间相加、ACES 压缩并 gamma 编码，形成材质球矩阵。

#### 关键算法

1. Buffer A 是当前帧管线的相机协议。 只有 x==0.5 且 y<4 的四个像素有定义：第 0 行存极角和鼠标，第 1 行存世界空间相机位置，第 2 行存分辨率变化标记，第 3 行存鼠标是否按下。它从 iChannel0 读取自身上一帧，前 10 帧把极角固定为 (PI/4,1.33)。其他像素没有给 fragColor 赋值，是未初始化输出，但后续只读取约定像素。Image 读取的是当前 Buffer A 的相机位置；Buffer B/C 的相机通道只用于潜在状态判断，实际预计算不依赖视角。

2. 九系数球谐把 cubemap 压成低频漫反射。 Buffer B 的 getRadiance() 对 cubemap 做 pow(c,2.2) 解 gamma，并额外加 0.5*c^2 人工增强。左上 4x4 区的每个像素沿球面 Fibonacci 序列积分 9 个二阶 SH 基函数，再乘 4PI/N，最后覆盖写入 R/G/B 三个 4x4 矩阵。分辨率小于 2000 时 N=1024，否则反而降为 128；系数像素每次重算有 1 次环境变化探针采样、1 次该像素环境投影采样和 1024/128 次积分采样，上界 1026 次 cubemap 读取。源码注释承认条件本应是 fragCoord.x<3 却使用 <4；第 4 列计算后没有矩阵写入，保留投影色，是已知布局异常。

3. GGX 图集与 split-sum LUT 是两种不同预计算。 本例是Split-sum 镜面 IBL 的预过滤环境与 DFG 查找完整锚点。Buffer C 的 getPreFilteredColour() 令 N=V=R，用 Hammersley 序列和 GGX 半程向量生成 L=reflect(-V,H)，按 NdotL 加权环境色；粗糙度 0 直接复制环境，其他图块各做 1024/128 次 Buffer B 采样。integrateBRDF() 不读取环境，只对同样数量的方向累计 F_c*S 与 S 两项，供运行时恢复任意 F0。这里没有 MIS；PDF 只在关闭的 ENV_FILTERING==1 分支用于选择环境 mip，默认预过滤依靠重要性采样和归一化权重。

4. 缓存刷新协议存在一个真实边界。 Buffer B 在首帧或 cubemap 探针颜色变化时重算，否则从自身上一帧复制。Buffer C 在第 0、10 帧或检测到 Buffer B 标记变化时进入 run；但 BRDF LUT 只在 iFrame==0 || iFrame==10 时计算。若运行中更换 cubemap，预过滤图会重算，而左上 LUT 区会被初始零值覆盖，不会复用旧 LUT。环境变化只比较一个固定方向的 RGB，也可能漏掉该方向颜色相同的不同 cubemap。

5. 两次主步进以灯光距离裁剪场景。 本例接入《SDF 光线步进与几何缓冲》。Image 先对两盏小球组成的灯光距离场步进最多 128 次，再以所得距离为 end 对重复球阵列步进最多 128 次；距离小于 0.001、达到 end 或预算耗尽即返回。函数没有独立命中标记，预算耗尽返回当前 depth，可能被当作场景命中。普通材质像素随后用 4 次 getSDF() 求法线，并为两盏灯各做最多 128 次软阴影，因此完整上界是 388 次场景距离查询，加 128 次灯光场查询；每次灯光场查询内部固定评估两个球。

6. 三向纹理同时承担微法线和离散材质。 本例复用《无 UV 表面的三向纹理投影与差分凹凸》，但它不是公共文档的三轴世界差分：getDetailNormal() 在切线与副切线正负方向调用 4 次 extrusion，每次三向投影 3 次纹理，共 12 次 iChannel3 采样。混合球的 metalness 与 roughness 最多再各查一次三向纹理，总计 18 次；铜球的额外纹理与混合球分支互斥。纹理只改变着色法线和参数，不改变 SDF 球轮廓。

7. 直接光是有各向异性分支的确定性 Cook-Torrance。 对照实时微表面直接光的 D/F/V 分项与金属度分流，漫反射为 albedo/PI；镜面为 D*F*V，其中各向同性分支的 V=G/(4NoVNoL)，各向异性铜球改用 Filament 的 anisotropic GGX D 与 correlated visibility。F0=((IOR-1)/(IOR+1))^2=0.04，再按二值 metalness 混到金属色。每盏灯的最终贡献乘 radiance、NdotL 与软阴影。没有随机采样方向、PDF、throughput 或 direct-light MIS；roughness 是 BRDF 参数，不是路径分布状态。

8. split-sum 合成还加入经验能量补偿。 Image 每个材质像素读取 12 个 Buffer B texel 重建 SH 矩阵，读取 Buffer C 一次 LUT、两次相邻粗糙度图块。envBRDF=(A,B) 后，镜面写为 prefiltered * mix(A,B,F0)，并以 1 + F0*(1/B-1) 补偿单次微表面散射损失；直接光 BRDF也乘同一补偿。该实现没有独立 irradiance cubemap、运行时 IBL PDF 或可见法线采样，图集接缝仅靠方向坐标 clamp 缓解。最终 ACESFilm 后才 pow(col,1/2.2)，预计算和光照主体均按线性值工作。

#### 难点效果怎样形成

- 材质差异不是单个 roughness 滑块造成的，而是“纹理细节法线 + 二值金属度 + 粗糙度 + GGX 直接光 + SH 漫反射 + 预过滤镜面 + BRDF LUT”共同形成。关闭 getDetailNormal() 后球轮廓、金属/介质分类和 IBL 仍在，但细碎高光与表面起伏消失。
- 粗糙环境反射依赖 Buffer C 的图集。把 getEnvironment(R,roughness,scaleSize) 替换成 Buffer B 原始环境查询后，直接光高光仍会随 roughness 展宽，环境倒影却始终锐利，可以验证预过滤图与运行时 BRDF 是两条独立链路。
- 删除 getBRDFIntegrationMap() 并固定 (1,0) 后，预过滤倒影仍可见，但掠射角 Fresnel响应和不同 F0 的亮度关系失真；LUT不是模糊图本身，而是剩余 BRDF 角度积分。
- 关闭两次 softShadow() 会保留所有 BRDF 与 IBL 材质特征，只让直接光穿过其他球体，说明阴影是可见度层，不是 GGX 几何项。
- SH 只保留低频环境。删除 SH 漫反射后，金属球影响较小，介质球阴影面会明显变黑；这也划清了 diffuse irradiance 与 specular prefilter 的职责边界。

**独特亮点**

把 diffuse IBL 和 specular IBL 预计算拆进独立 buffer，可避免 Image pass 每帧重复昂贵积分。；spherical harmonics 适合缓存低频漫反射环境光；prefilter atlas + BRDF LUT 适合缓存不同 roughness 下的高频镜面反射。；BufferB 同时保存 equirectangular environment map 和 SH 数据，BufferC 再基于它生成 specular 数据，是一个清晰的多 pass 数据依赖示例。；在 Shadertoy 里可以用少量像素存全局矩阵/状态，用整张 buffer 的其他区域存 atlas 或 LUT。；三平面贴图和细节法线能让简单球体具备材质层次，适合做材质教学和 debug。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验

**边界与注意**

- 作者注释提到 Shadertoy cubemap 不是 HDR，漫反射 irradiance 可能偏暗，因此代码中有人工强度补偿。
- BufferC 使用 texture atlas 存不同 roughness 的预滤波图，分辨率变化或 atlas 边界可能产生 seam artifacts。
- 这是教学/实验型 PBR 管线，不等同于完整引擎 renderer；迁移时应优先复用算法结构，而不是逐行照搬 Shadertoy buffer 布局。

### #241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本

- 原站：https://www.shadertoy.com/view/dl2fzz
- 深读：[doc](../../../01-深读源文档/逐篇分析/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_truchet_brdf）
- 技术标签：景深、CoC、Bokeh 与镜头采样、Truchet、六边形与结构化格网、厚度、背光与次表面散射近似、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar texture 和简化 BRDF 打出陶瓷、金属、划痕、边缘和景深。它适合作为“2D 图案变 3D 材质墙”的高质量参考。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率
引用 公共逻辑::SDF光线步进与几何缓冲

函数 f格内图案(平面点):
    [1] 格子编号, 局部点 = f滑动方格重复并随机旋转(平面点, 时间)
    按 格子哈希 选择 对角双三角 / 中央圆与方块 / 三段圆弧
    三个子形状距离, 三个子形状编号 = f构造所选二维距离与铆钉孔(局部点, 格子编号)
    返回 (局部点, 格子编号, 子形状距离, 子形状编号, 图案类型)

函数 f场景距离(世界点, 射线方向):
    背板距离 = -世界点.z
    图案 = f格内图案(世界点.xy)
    随机高度 = 0.25 * f三通道哈希(图案.格子编号) + 0.05
    [2] 瓷砖距离 = f最小值(f挤出并倒角(图案.子形状距离, 世界点.z, 随机高度))
    [3] 下一格距离 = f沿射线求方格边界距离(图案.局部点, 射线方向) + 0.0015
    返回 (f最小值(背板距离, 瓷砖距离), 最近对象编号, 下一格距离)

函数 f缓冲区A(像素坐标):
    射线起点, 射线方向 = f建立运动相机射线(像素坐标, 时间, 鼠标)
    行进距离 = f像素抖动初值(像素坐标, 时间)
    最多循环 96 次:
        距离估计, 对象编号, 下一格距离 = f场景距离(射线起点 + 射线方向 * 行进距离, 射线方向)
        如果 f绝对值(距离估计) < 0.001: 结束循环
        [4] 行进距离 += f最小值(0.9 * 距离估计, 下一格距离)
    命中点 = 射线起点 + 射线方向 * 行进距离
    法线 = f六点中心差分法线(命中点)
    阴影 = f最多32步格边界软阴影(命中点, 光位置, 法线)
    遮蔽 = f五层法线方向AO(命中点, 法线)
    [5] 材质 = f按子形状编号生成颜色金属度粗糙度与三平面纹理(命中点, 法线, 通道1, 通道2)
    [6] 线性颜色 = f简化GGX材质光照(材质, 法线, 光方向, 视线, 阴影, 遮蔽)
    输出缓冲 = (线性颜色, 行进距离)

函数 f图像输出(像素坐标):
    中心深度 = f读取缓冲A(像素坐标).a
    [7] 模糊量 = f钳制((f绝对值(中心深度 - 3.0) - 0.5) / 0.5, 0, 2)
    颜色 = f平均缓冲A的5乘5偏移采样(像素坐标, 模糊量, 固定800乘450尺度)
    返回 f伽马校正(颜色, 1 / 2.2)
```

#### 逻辑梳理

1. Buffer A 生成几何、材质和线性光照，RGB 保存颜色，A 保存相机射线距离；Image 只读取该缓冲做景深与伽马。Buffer A 虽在 shader.json 声明通道 0 指向自身，但 GLSL 没有采样它，因此不存在反馈状态。
2. 每次场景查询把 XY 平面切成滑动方格，按格子哈希随机旋转并选择三角、圆形方块或三段圆弧，再用差集打出部分铆钉孔。
3. 三个子形状距离各自获得哈希高度，并沿 Z 方向挤出；背板平面与瓷砖取最近值，材质端再用同一格子和子形状编号重建属性。
4. 主射线最多 96 步，步长同时受当前距离估计和到下一方格边界的距离限制；命中后以 6 次场景查询求法线、32 步阴影和 5 层 AO。
5. 材质使用通道 1 的表面纹理与通道 2 的划痕纹理做三平面投影，格子哈希决定颜色、金属比例、粗糙度、边缘与孔洞表现。
6. 简化 GGX/Smith/Schlick BRDF 与经验环境光、阴影、AO、距离衰减合成线性颜色，并把行进距离写入 alpha。
7. Image 先读 1 次中心深度，再按深度决定采样间距并读取 25 次 RGB，形成失焦模糊，最后输出伽马校正后的瓷砖墙。

#### 关键算法

1. 方格语义与三类二维图案。 tr() 先让列按整数时间片交替上下滑动，再以格子哈希选择 90 度倍数旋转。rnd2<0.3 生成对角双三角，rnd2<0.5 生成中央圆与剩余方块，否则生成内四分之一圆、中间半圆带和外四分之一圆。距离数组 d.xyz 与 id[0..2] 让同格子里的子区域拥有独立高度和材质。铆钉孔使用 max(d,-hole)，对应二维 SDF 组合与覆盖率的差集符号逻辑。

2. 二维距离挤出与经验倒角。 opExtrusion() 计算 w=(d2D,abs(z)-height)+rounding，再组合内外距离，把二维零等值线扩展成有厚度的三维体。每个子形状高度来自 hm3(gIP) 的三通道整数哈希；bev=min(-d*6,0.2)*0.03 又从挤出距离中减去一个靠近二维边界的偏移，增强顶面边缘反光。由于 tr() 内部已有非严格的 max 拼接、孔洞和倒角偏移，最终 m() 应视为距离估计而非严格 SDF。

3. 到下一方格边界的方向距离。 m() 用局部格内点 gP、射线方向 gRd 和方向符号 gDir=sign(ray)*0.5 计算 (gDir.xy*scale-gP)/gRd.xy，取较小正值作为 gCD。它表示当前射线离开本方格还需前进多少，专门利用方格拓扑；对其他网格不能直接照搬。射线分量为零时会产生无穷候选，当前 min 逻辑依赖另一轴提供有限边界。

4. 距离与格边界共同限制步长。 主循环属于SDF 光线步进与几何缓冲的变体，最多 96 轮，使用 min(0.9*d,gCD)；0.9 给近似距离留余量，gCD 防止一次跨过多个格子。阴影最多 32 轮，使用 clamp(min(0.7*d,gCD),0.01,0.25)，遇到负距离或到达光源即停。场景含无限背板，没有单独远平面分支。

5. 命中后查询成本与三平面纹理。 主追踪最多调用 96 次 m()，中心差分法线固定 6 次，阴影最多 32 次，AO 固定 5 次，共最多 139 次 m()；每次 m() 都调用一次 tr()，材质阶段还额外调用一次 tr()，所以最多 140 次格内图案评估。tex3D() 每次读取 YZ、ZX、XY 三个投影：通道 1 固定 3 次采样，瓷砖分支的通道 2 再增加 3 次。通道 2 只在当前材质路径用于划痕，注释掉的高度纹理路径不执行。两个媒体哈希只存在于 shader.json，本地目录和 assets 中没有对应文件，因此可核实采样协议与次数，不能从本地证据断言具体 texel 内容。

6. ID 驱动的简化微表面材质。 格子和子形状哈希先确定调色板，再以 METAL_AMOUNT=0.35 划分金属与介质。金属把底色作为 Fresnel F0、抑制漫反射并取较高粗糙度；介质使用标量反射率并保留漫反射。D_GGX、G_Smith 和 Schlick Fresnel 形成视觉近似 BRDF，但源码的镜面分母与最终组合并非完整标准 Cook-Torrance 能量模型，作者也明确把它定位为入门式实现。

7. 深度驱动的固定核景深。 Buffer A 的 alpha 是射线行进距离。DpthFld() 实际计算 abs(depth-2.5-0.5)-0.5，所以零模糊区间约为深度 [2.5,3.5]，而非单一焦平面；区间外把模糊量钳制到 2。Image 每像素先读 1 次深度，再做 25 次颜色采样，共 26 次缓冲读取。偏移除数硬编码为 800x450，分辨率变化会改变实际模糊半径。

#### 难点效果怎样形成

- 几何层次来自“二维子形状距离 + 独立哈希高度 + Z 向挤出 + 边缘倒角 + 随机孔洞”。删除 opExtrusion() 后，格子图案和 ID 仍可计算，但不再形成可受法线和光照影响的实体厚度。
- 陶瓷与金属差异由 ID 配色、三平面纹理、金属度/粗糙度和简化微表面光照共同形成。去掉通道 2 划痕纹理后，几何、配色和金属分类保留，粗糙度变化与细碎划痕感明显减弱。
- 景深完全是 Image Pass 对 Buffer A 深度的 25 点后处理，不改变 raymarch 几何。把 Image 改为单次读取 Buffer A 后，瓷砖、BRDF、阴影和 AO 都保留，前后景虚化消失。
- 源码接口有一个必须记录的边界：tr(..., int oID) 没有 out/inout，函数内赋值不会按标准 GLSL 回写调用者，而两个调用点又声明未初始化的 oID 后读取它。图案类型相关的第三子形状分支因此存在未定义行为；若移植，应先把参数改为 out int oID，再讨论三类图案的稳定结果。

**独特亮点**

先设计 2D SDF pattern，再用 opExtrusion 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。；对 grid/cell 场景用到下一 cell boundary 的距离限制步长，可以减少无效 raymarch。；每个子形状保留独立 ID，可同时驱动高度、颜色、roughness、metalness 和孔洞。；tri-planar texture 适合程序 extruded 几何，不需要为每个 tile 设计 UV。；Buffer A 把深度写到 alpha，Image pass 再做 DOF，是清晰的渲染/后处理分层。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验

**边界与注意**

- Buffer A 非常大，教学时应按 tr -> m -> raymarch -> material -> DOF 分段读，不适合从头顺读。
- Cook-Torrance 实现是作者自称的简化版本，适合视觉参考，不应当当成严格 PBR 标准库。
- 依赖两张纹理；没有材质纹理时金属/陶瓷表面会失去细节。

### #298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验

- 原站：https://www.shadertoy.com/view/ld3SRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/ld3SRr-Image_Based_PBR_Material.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射、镜面反射、环境贴图与二次射线、Shader GUI、编辑器与可视化工具
- Pass/Input：pass buffer 2，image 1；input buffer 4，cubemap 2，texture 2；预览 完整可预览

**为什么读它**

一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属球上模拟粗糙环境反射。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f缓冲区A(像素坐标):
    上一帧参数 = f采样(上一帧缓冲区A, (0, 0)); 参数 = f有效则取值(上一帧参数, 默认参数)
    [1] 如果鼠标位于右上滑杆区: 参数[f横向选择滑杆(鼠标)] = f纵向滑杆值(鼠标)
    滑杆图层 = f绘制四条滑杆(像素坐标, 参数, 鼠标)
    输出 = f靠近原点(像素坐标) ? 参数 : 滑杆图层
函数 f缓冲区B(像素坐标):
    当前参数 = f采样(当前帧缓冲区A, (0, 0)); 纹理坐标 = 3 * 像素坐标 / 分辨率
    [2] 粗糙噪声 = f四层三线性噪声导数(2 * 纹理坐标, 当前参数.x)
    划痕 = f单线划痕(2 * 纹理坐标) + f六层划痕(纹理坐标 + 0.25)
    划痕 += f六层划痕(1.7 * 纹理坐标 + 0.35) + f两条单线划痕(纹理坐标)
    输出 = (粗糙噪声.xyz, 0.3 * 划痕)
函数 f追踪球(射线起点, 射线方向):
    行进距离 = 0; 表面距离 = 50
    最多循环 50 次:
        表面距离 = f球距离(射线起点 + 行进距离 * 射线方向)
        如果 f绝对值(表面距离) < 0.001 或 行进距离 > 50: 结束循环
        行进距离 += 表面距离
    返回 f命中记录或天空(行进距离, 表面距离, 射线方向)
函数 f粗糙环境镜面(视线, 法线, 粗糙度):
    中心方向 = f反射(-视线, 法线)
    [3] 循环 5 个伪随机方向: 随机和 += f环境双贴图采样(f重要性方向(中心方向, 粗糙度), 角度) * f环境镜面方程(...)
    循环 15 个固定方向: 固定和 += f环境双贴图采样(f重要性方向(中心方向, 粗糙度), 角度) * f环境镜面方程(...)
    返回 0.25 * 随机和 + 0.75 * 固定和
函数 f图像输出(像素坐标):
    当前参数, 滑杆图层 = f读取当前缓冲区A(像素坐标)
    射线起点, 射线方向 = f相机射线(像素坐标, 鼠标或时间)
    [4] 命中 = f追踪球(射线起点, 射线方向)
    粗糙数据 = f两次三向采样(当前帧缓冲区B, 1.5 * 命中点, 命中.法线)
    粗糙度 = 粗糙数据.a + 0.25 * f饱和(粗糙数据.r + 粗糙数据.g + 粗糙数据.b - 1 + 当前参数.y)
    [5] 材质颜色 = f粗糙环境镜面(视线, 命中.法线, 粗糙度)
    材质颜色 += 当前参数.w * f附加方向光镜面(视线, 命中.法线, 粗糙度 + 0.01)
    如果 命中.材质编号 == 天空: 材质颜色 = f采样(清晰环境立方体贴图, 射线方向)
    [6] 显示颜色 = f幂(材质颜色 * f暗角(像素坐标), 0.4545)
    输出 = (f混合(显示颜色, 滑杆图层.rgb, 滑杆图层.a), 1)
```

#### 逻辑梳理

1. Buffer A 从自己的上一帧 (0,0) 读取四个滑杆值；首次无有效历史时使用默认值，然后把状态写回原点附近像素，其余像素写右上角滑杆的 RGBA 图层。
2. Buffer B 在当前帧读取 Buffer A：第一个滑杆控制噪声空间尺度；它把四层三线性噪声的导数写入 RGB，把多组线段划痕强度写入 A，形成一张供球面三向投影的粗糙度数据图。
3. Image 当前帧同时读取 Buffer A、Buffer B、清晰 cubemap 和模糊 cubemap；像素先建立围绕原点球体旋转的相机射线，再最多推进 50 次区分球面与天空。
4. 即使命中天空，源码仍先执行材质函数；球面位置和法线会对 Buffer B 做两次三向投影，也就是 6 次纹理采样，组合出每点不同的粗糙度。
5. 粗糙镜面围绕理想反射方向取 5 个伪随机方向和 15 个固定方向；每个方向各采清晰/模糊 cubemap，并用 IBL 分支的 Fresnel 与几何项加权。
6. 第四个滑杆还可加入一个固定方向的解析镜面项；当前材质路径始终传 metallic=true，因此画面是铝复折射率着色的纯镜面球，没有漫反射底色。
7. 天空像素最终被清晰 cubemap 覆盖，球面颜色则乘暗角并做 2.2 幂律显示压缩，最后在显示空间叠加 Buffer A 的滑杆 UI。

#### 关键算法

1. 单像素反馈同时承担参数状态和 UI 图层。 Buffer A 的 iChannel0 是自身上一帧，SLIDER_init 每个像素都采样一次 (0,0)；长度大于 0.001 时继承历史，否则保留 (0.30,0.75,0,0.10)。鼠标只要处在滑杆矩形内就更新参数，并不检查按键状态。靠近 (0,0) 的一个像素写四参数，其余区域写透明或滑杆图层；Buffer B 与 Image 读取的是本帧已生成的 Buffer A。删除这次自反馈后，参数每帧都会退回默认值，鼠标离开滑杆区域便无法保持调整结果。

2. Buffer B 输出的是“噪声导数 + 划痕”，不是现成的标量 roughness。 NOISE_volumetricRoughnessMap 连续调用 4 次 NOISE_trilinearWithDerivative，每次从通道 2 的二维噪声纹理取 4 个 RG 样本重建三维体素角，共 16 次通道 2 采样；最终只返回导数 yzw。划痕路径调用 15 次 MAT_scratchTexture，每次取通道 1 两次，共 30 次采样，再加一次 Buffer A 参数读取，所以 Buffer B 每像素总计 47 次纹理采样。processSliders 和噪声函数内部还各缩放一次全局尺度；内部硬编码的 sliderVal、rayLen、f=iTime、矩阵 R/R2 对最终结果无有效控制，MAT_triplanarScratches 也从未调用。这些是遗留/死代码边界。

3. 20 个方向是经验重要性采样，不是带 PDF 的无偏积分。 PBR_importanceSampling 用
\[
\theta=\arctan\!\left(\frac{r\sqrt{\xi_1}}{\sqrt{1-\xi_1}}\right),\qquad \phi=2\pi\xi_2
\]
把方向绕理想反射向量旋转，其中 \(r\) 是粗糙度，\(\xi\) 是固定或哈希序列。5 样本组只覆盖分布前 75%，15 样本组限制第一维到 0.5；两组内部先各自平均，最终权重化简为 25% 与 75%。哈希不含帧号，所以所谓“随机组”是随像素/反射方向变化但时间稳定的伪随机图案。源码没有显式 PDF、BRDF*cos/PDF、路径 throughput、bounce 或 MIS 权重，不能把这 20 个样本解释成标准路径追踪估计器。

4. 球体追踪的失败协议不完整。 TRACE_geometry 复用 SDF 光线步进与几何缓冲，球 SDF 最多查询 50 次，以 abs(dist)<0.001 或 t>50 停止；只有 dist>0.01 || t>50 才判天空。若恰好耗尽 50 次而最后距离不大于 0.01，它仍可能被当成球面命中。法线没有再差分，而直接用 normalize(hitPosition)，这只因几何是原点球才成立。Image 对天空也调用 MAT_apply，所以最坏仍执行后续全部粗糙度和环境采样，最后才用背景覆盖。

5. 名为 PBR 的核心实际是金属镜面 BRDF/IBL 近似。 非 IBL 分支计算 GGX NDF \(D=\alpha^2/[\pi((N\cdot H)^2(\alpha^2-1)+1)^2]\)、Schlick 形式几何项 \(G\) 和 Fresnel；IBL 分支却明确令 D=1，再用 sinT 与软化分母经验修正。MAT_apply 始终传 metallic=true 和铝的复折射率 \(n,k\)，没有 diffuse、kD 或金属度纹理。导体 Fresnel 代码还以 NdotV 构造角度，而不是常见的 VdotH 精确复数 Fresnel。Buffer B 的 alpha 与 RGB 两次三向投影后直接相加，最终 roughness 没有再钳制到 [0,1]，高划痕区域可能进入公式标称范围之外。每个环境方向调用一次该经验镜面方程，另有 1 次可选方向光方程，总上界 21 次 PBR_Equation。

清晰/模糊环境采样也不是引擎式预过滤 cubemap：20 个方向每个都分别采通道 2、3，共 40 次 cubemap 采样，再按方向偏角混合；清晰图先 pow(2.2)，模糊图保持原值，两者再做任意 HDR 高亮重映射。Image 还执行 6 次 Buffer B 三向采样、1 次背景清晰 cubemap 采样以及通常 2 次 Buffer A 采样，所以普通非原点像素最坏为 49 次纹理采样；原点状态像素少一次 UI 采样，为 48 次。

6. 后处理与 UI 在不同意义的颜色空间中拼接。 环境先经过各自不一致的幂次“线性化”和 HDR 重映射，球面结果乘暗角后统一做 pow(0.4545)；这里没有标准分段 sRGB、ACES 或曝光控制。Buffer A 的 UI RGB 随后才按 alpha 混入，因此 UI 保持显示颜色，而不是参与 HDR 光照。这个顺序适合工具界面，但不能视为严格线性工作流。

#### 难点效果怎样形成

球面的粗糙金属感由三层共同形成：Buffer B 的低频噪声导数让反射模糊度成片变化，alpha 划痕制造细而亮/暗的局部粗糙变化，20 个方向的双 cubemap 采样把理想镜面扩成稳定但带图案的反射瓣。复折射率给反射染上铝色，清晰/模糊图之间的角度混合则掩盖了没有标准 mip 预过滤的资源限制。

把 roughnessBuffer.w 替换为 0，并删除 Buffer B 中五组 scratchTex 累加后，球体轮廓、环境内容和大尺度粗糙变化仍在，但细长划痕造成的反射破碎会消失；再把 15 个固定样本循环关闭，只剩 5 个伪随机样本，反射仍大致跟随环境，却会出现更明显的空间颗粒和方向欠采样。两项验证分别定位“材质纹理细节”和“积分稳定性”的来源。

**独特亮点**

没有预滤波 cubemap 时，可用 importance sampling 近似粗糙反射。；材质控制 UI 可以单独放在 buffer，并用第一个像素持久化滑杆值。；roughness 不只是标量，和 triplanar scratch/noise 结合后材质可信度会明显提升。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验

**边界与注意**

- 源码标注 Creative Commons Non-commercial license。
- 依赖两张 cubemap、噪声纹理和 roughness buffer；不是纯程序材质。

### #893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例

- 原站：https://www.shadertoy.com/view/XlKSDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlKSDR-Physically-based_SDF.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：4 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Diffuse、Specular、Rim 与经验补光、曝光、Tone Mapping、Gamma 与调色、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 SDF 场景上的 PBR 管线示例。shader 用球和地面验证 GGX、Smith visibility、Schlick Fresnel、Burley diffuse、spherical harmonics 间接光、Karis DFG、ACES tone mapping 和雾效。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
引用 公共逻辑::Split-sum镜面IBL的预过滤环境与DFG查找
函数 f场景(世界点): 返回 f并集((f平面距离(世界点), 1), (f球距离(世界点 - 球心), 12))
函数 f追踪(射线起点, 射线方向):
    行进距离 = 0.02; 材质编号 = -1
    最多循环 1000 次:
        表面距离, 当前材质 = f场景(射线起点 + 行进距离 * 射线方向)
        如果 表面距离 < 0.002 或 行进距离 > 20: 结束循环
        行进距离 += 表面距离; 材质编号 = 当前材质
    如果 行进距离 > 20: 材质编号 = -1
    返回 (行进距离, 材质编号)
函数 f着色(射线起点, 射线方向):
    天空颜色 = (0.65, 0.85, 1) + 射线方向.y * 0.72
    [1] 命中 = f追踪(射线起点, 射线方向)
    如果 命中.材质编号 <= 0: 返回 (天空颜色, 命中.行进距离)
    命中点 = 射线起点 + 命中.行进距离 * 射线方向
    [2] 法线 = f六点差分法线(命中点); 阴影 = f软阴影追踪(命中点, 灯光方向, 1000, 2.5)
    基色, 粗糙度, 金属度 = f按材质取参数(命中点, 命中.材质编号)
    线性粗糙度 = 粗糙度 * 粗糙度; 漫反射色 = (1 - 金属度) * 基色
    [3] 分布项, 可见性项, 菲涅耳项 = f计算微表面直接光分项(法线, 视线, 灯光方向, 线性粗糙度)
    直接光 = (漫反射色 * f迪士尼漫反射(...) + 分布项 * 可见性项 * 菲涅耳项) * 2 * 阴影 * f点积正部(法线, 灯光方向)
    反射方向 = f归一化(f反射(射线方向, 法线))
    [4] 反射命中 = f追踪(命中点, 反射方向)
    间接漫反射 = 漫反射色 * f球谐辐照度(法线) / 圆周率
    间接镜面色 = f按反射命中或天空取纯色(反射命中, 反射方向)
    分裂和系数 = f移动端分裂和系数近似(粗糙度, f视法线夹角(法线, 视线))
    线性颜色 = 直接光 + 0.64 * (间接漫反射 + 间接镜面色 * (基础反射率 * 分裂和系数.x + 分裂和系数.y))
    返回 (线性颜色, 命中.行进距离)
函数 f主图像(像素坐标):
    射线起点, 射线方向 = f环绕相机射线(像素坐标, 时间)
    线性颜色, 距离 = f着色(射线起点, 射线方向)
    [5] 映射颜色 = f电影色调曲线(线性颜色); 雾后颜色 = f混合(映射颜色, 雾色, 1 - f指数2(-0.011 * 距离 * 距离))
    输出颜色 = (f幂(雾后颜色, 1 / 2.2), 1)
```

#### 逻辑梳理

1. Image 是唯一 Pass，没有外部纹理和上一帧反馈；像素先变成保持宽高比的相机平面坐标，环绕相机再把它旋到世界空间射线。
2. 主射线在“世界空间平面 + 半径 0.4 的球”组成的 SDF 中推进，距离场同时返回地面编号 1 或球编号 12；未命中就直接使用方向渐变天空。
3. 命中后用六次距离场查询重建世界空间法线，并从命中点朝固定方向执行第二条 SDF 软阴影射线。
4. 地面和球分别取得棋盘/暗红基色与 0.1/0.2 粗糙度，再进入 GGX 分布、Smith 相关可见性、Schlick Fresnel 和 Burley 漫反射组成的直接光。
5. 理想镜面方向还会追踪一次场景：命中物体时只取其基色，未命中时取天空渐变；这条结果和球谐漫反射一起组成近似间接光。
6. Karis 的二维 DFG 解析近似把基础反射率和粗糙度接到间接镜面色，但并没有真的按粗糙度过滤反射方向。
7. 最终先过 ACES 近似曲线，再按主射线距离混入雾色，最后做 pow(1/2.2) 显示压缩，形成柔和高光、棋盘反射斑和远景蓝雾。

#### 关键算法

1. 两次共享同一 SDF 追踪器。 主命中与理想反射命中都复用 SDF 光线步进与几何缓冲 的骨架，源码 traceRay 从 t=0.02 开始，最多查询 scene 1000 次，以 hit.x<0.002 或 t>20 停止。超出 20 才明确写成未命中；若第 1000 次预算耗尽但仍未超过 20，函数会保留最后一次推进前的材质编号，可能把未收敛误报为命中。material 又是在推进后才更新，因此命中时携带的是前一次查询的材质；本场只有相隔很远的球和平面，通常不会显露该滞后一拍问题。

2. 几何法线和软阴影仍是距离场查询。 normal 对三个轴各做正负偏移，共调用 scene 6 次；shadow 最多再调用 1000 次，以 h<0.001 返回全遮挡、t>=2.5 离开，并用 min(hit, 10h/t) 保留半影。一个实际命中的像素最坏调用链是主追踪 1000 次、法线 6 次、阴影 1000 次、反射追踪 1000 次，共 3006 次 scene；任一追踪提前命中或越界都会降低实际成本。阴影循环若耗尽预算则直接返回当前 hit，没有独立的“预算失败”状态。

3. 直接光确实有 D、V、F，但不是完整材质覆盖。 对照实时微表面直接光的 D/F/V 分项与金属度分流，源码令感知粗糙度为 \(r\)，传给微表面函数的是 \(\alpha=r^2\)。D_GGX 给法线分布 \(D\)，V_SmithGGXCorrelated 直接给已经包含分母的相关 Smith 可见性 \(V\)，F_Schlick 用 \(F=F_0+(1-F_0)(1-V\cdot H)^5\) 给 Fresnel，镜面项为 \(D V F\)。漫反射是 baseColor * Fd_Burley，最后整体乘灯强、阴影和 \(N\cdot L\)；本实现也把 \(r^2\) 而非常见的感知粗糙度 \(r\) 传入 Burley 的 f90。源码虽然声明 metallic 并按 mix(0.04, baseColor, metallic) 组织 \(F_0\)，但两个材质分支都没有把它改成 1，所以当前画面全部是金属度 0；同时漫反射没有乘 (1-F) 做严格能量分配。这里没有 BSDF 采样方向、PDF、路径 throughput 或 MIS，只是在一个确定灯光方向上直接求值 BRDF。

4. 间接光是“球谐 + 锐利二次射线 + DFG 系数”的拼接。 这是Split-sum 镜面 IBL 的预过滤环境与 DFG 查找的边界变体。Irradiance_SphericalHarmonics 只保留常数项和法线 xyz 的一阶线性项，提供低频漫反射辐照度。镜面方向只追一条理想反射射线，命中后取棋盘或暗红纯色，未命中取天空；PrefilteredDFG_Karis(roughness, NoV) 返回 (A,B)，再计算 indirectSpecular * (F0*A+B)。名称中的 Prefiltered 只指 DFG 的拟合系数：场景颜色没有 cubemap、mip 预过滤或粗糙反射方向积分，因此粗糙度不会把二次反射本身展宽。二次射线也没有按法线另加偏移，只依赖追踪器内部固定的 t=0.02 起步，在更小尺度场景中存在自相交边界。

5. 显示链的执行顺序会改变雾的物理含义。 Tonemap_ACES 是 Narkowicz 的有理式近似，随后才在已映射颜色与雾色间插值，最后执行 pow(1/2.2)。因此雾不是在线性 HDR 辐亮度里合成，OECF_sRGBFast 也只是幂律近似，不是分段 sRGB OETF。未命中时 traceRay 通常带回大于 20 的距离，所以天空同样会被强雾化；这正是画面统一偏柔和的来源之一。

#### 难点效果怎样形成

球体的“PBR 感”来自四层同时成立：简单而稳定的球面法线提供连续 \(N\cdot H\)，GGX/Smith/Schlick 形成集中且有掠射变化的高光，软阴影把球压在地面上，低频球谐与二次反射又填回暗部。棋盘反射并非环境贴图或多反弹结果，而是理想反射方向第二次命中地面后直接读取棋盘基色；它清楚，但不随粗糙度模糊。

可验证地关闭 Fr = (D*V)*F：球和平面几何、Burley 漫反射、阴影、雾和棋盘格仍在，但紧致高光与掠射亮边消失；再关闭 indirectSpecular，直接高光仍保留，球上的棋盘/天空反射色才会消失。这个分层能证明画面的“亮斑”和“反射图案”来自两条不同代码路径。

**独特亮点**

复杂 PBR 可以先在最简单的 sphere/plane 场景里验证，不必一开始做复杂模型。；BRDF 函数应拆成 D、V、F、diffuse、indirect、tone map，方便替换和调参。；对 AI 学习而言，这是“材质方程结构”比“画面图案”更重要的条目。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 只有单 image pass，缺少真实环境贴图，间接光主要来自解析近似。

### #375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

- 原站：https://www.shadertoy.com/view/lscBW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/lscBW4-Old_watch_IBL_.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：预计算缓存、昂贵查询复用与加速层、光学界面、折射、Fresnel 与全反射、镜面反射、环境贴图与二次射线、包围代理、分层查询与混合加速
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，texture 3，cubemap 1；预览 完整可预览

**为什么读它**

一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真实的金属怀表。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::粗代理筛选后的局部高精度距离查询
引用 公共逻辑::Split-sum镜面IBL的预过滤环境与DFG查找
函数 f缓冲区A(像素坐标):
    上一帧像素 = f精确读取(上一帧缓冲区A, 像素坐标); [1] 如果缓存分辨率失效 且 字体与噪声资源就绪: 输出 = f生成表盘红通道与玻璃粗糙度绿通道(像素坐标)
    否则: 输出 = 上一帧像素
函数 f缓冲区B(像素坐标):
    上一帧像素 = f精确读取(上一帧缓冲区B, 像素坐标); [2] 如果缓存分辨率失效: 输出.rg = f积分微表面分裂和查找表(横轴视法线夹角, 纵轴粗糙度, 128)
    否则: 输出 = 上一帧像素
函数 f场景距离(世界点, 怀表局部点, 三根指针局部点, 怀表候选, 铅笔候选):
    最近距离, 材质编号 = f桌面距离与编号(世界点)
    如果 世界点.z > 1.1: 最近距离, 材质编号 = f合并表链(...)
    如果 铅笔候选: 最近距离, 材质编号 = f合并铅笔部件(...)
    如果 怀表候选: 最近距离, 材质编号 = f合并表壳表盘指针(...)
    返回 (最近距离, 材质编号)
函数 f实体追踪(射线起点, 射线方向):
    [3] 怀表候选, 铅笔候选 = f射线盒求交(各自局部射线)
    在桌面上下界区间内最多循环 48 次:
        表面记录 = f场景距离(当前世界点, 各局部点, 怀表候选, 铅笔候选)
        如果 表面记录.距离 < 0.00025 * 行进距离 或 行进距离 > 远端: 结束循环
        行进距离 += 表面记录.距离
    返回 f实体命中或未命中(行进距离, 表面记录.材质编号, 远端)
函数 f渲染(射线起点, 射线方向):
    实体命中 = f实体追踪(射线起点, 射线方向); 颜色 = (0, 0, 0)
    如果 实体命中有效:
        [4] 法线, 基色, 遮蔽, 粗糙度, 金属度 = f材质属性(命中点, 材质编号, 木纹, 当前帧缓冲区A)
        [5] 颜色 = f分裂和环境光照(基色, 法线, 视线, 遮蔽, 粗糙度, 金属度, 立方体贴图, 当前帧缓冲区B) * f经验距离衰减(命中点)
    [6] 玻璃命中 = f玻璃椭球追踪(射线起点, 射线方向, 解析球区间, 24)
    如果 玻璃比实体更近: 颜色 = f菲涅耳玻璃反射覆盖(颜色, 玻璃命中, 当前帧缓冲区A, 当前帧缓冲区B, 立方体贴图)
    返回 f有理式色调映射(f非负(颜色 - 0.004))
函数 f主图像(像素坐标):
    相机 = f鼠标或时间环绕相机()
    [7] 对 2 * 2 个子像素: 累计颜色 += f渲染(相机.起点, f子像素射线(像素坐标, 相机))
    输出 = (累计颜色 / 4, 1)
```

#### 逻辑梳理

1. Common 不产生纹理，它给 Buffer 与 Image 共享全部 SDF、坐标变换、材质编号、追踪和材质函数；真正有输出的是 Buffer A、Buffer B 和 Image。
2. Buffer A 只在分辨率变化且字体/噪声资源就绪时重算：R 保存表盘明度，G 保存玻璃粗糙度，左下元数据像素写分辨率；其余帧逐像素复制自身上一帧。
3. Buffer B 同样按分辨率缓存，横轴是 \(N\cdot V\)，纵轴是 roughness，每像素用 128 个 Hammersley/GGX 样本积分出 split-sum BRDF LUT 的 A、B 两个系数。
4. Image 的每条相机射线先和怀表、铅笔包围盒求交，得到整条射线是否可能访问这些昂贵部件；随后在世界空间桌面区间内最多执行 48 次距离步进，表链则按 z 区域独立判断。
5. 实体命中后，材质编号选择木桌、铅笔、表盘、指针、金银表壳的基色、粗糙度和金属度；四点差分法线、六点 AO、木纹及 Buffer A 表盘纹理共同补齐表面属性。
6. lighting 没有方向灯，而是把固定高 LOD cubemap 当漫反射辐照度，把 roughness*8 的 cubemap LOD 当预过滤镜面，再查 Buffer B 的 A/B 系数完成 split-sum IBL。
7. 椭球玻璃另走一条最多 24 步的射线；若它位于实体之前，就从 Buffer A 取粗糙度并叠加 Fresnel 环境反射，但不追踪透射或折射方向。
8. 每个像素独立渲染 2×2 四条子像素射线，各自在 render 内先过有理式色调曲线，再平均输出，形成抗锯齿后的金属怀表、玻璃亮边和木桌静物。

#### 关键算法

1. 两张辅助纹理是“按分辨率失效”的跨帧缓存。 Buffer A 的通道 0 是上一帧自身，通道 1 是字体图集，通道 2 是噪声纹理。resolutionChanged 比较上一帧 (0,0).r 与当前宽度；资源有效时满足 fragCoord.x/y<1.5 的左下元数据像素写 floor(iResolution.xyxy)，其他像素生成表盘和玻璃粗糙度。按像素中心坐标 0.5、1.5……解释，严格小于 1.5 实际只覆盖第一个像素。表盘最多调用 printChar 14 次，即 14 次字体采样，另有表盘脏污和玻璃粗糙度各 1 次噪声采样，加上一次历史检查，重算像素最多 17 次纹理读取；缓存帧则是一次检查加一次历史复制。缓存只感知分辨率，代码常量或资源内容变化不会主动失效。

2. Buffer B 预积分的是 split-sum 的几何/Fresnel 部分。 本例接入Split-sum 镜面 IBL 的预过滤环境与 DFG 查找。对每个 \((N\cdot V,r)\)，IntegrateBRDF 固定 \(N=(0,0,1)\)，由 128 个 Hammersley 点按 GGX NDF 采样半向量 \(H\)，反射得到 \(L\)，再累计
\[
G_{vis}=\frac{G\,(V\cdot H)}{(N\cdot H)(N\cdot V)},\quad
A\mathrel{+}=(1-F_c)G_{vis},\quad B\mathrel{+}=F_cG_{vis},
\]
其中 \(F_c=(1-V\cdot H)^5\)，\(G\) 是 Schlick-Smith 几何项。NDF 只出现在 GGX 重要性采样中；导出的 LUT 不保存 \(D\)。代码没有显式 PDF，因为这是 split-sum 推导后的专用估计式，不是通用 BRDF*cos/PDF 路径积分，也没有 throughput 或 MIS。接近 \(N\cdot V=0\) 时分母数值敏感，实际纹素中心避免了严格的零。

3. 包围盒只决定整条射线是否启用细节。 castRay 接入 粗代理筛选后的局部高精度距离查询：相机射线先变到怀表局部空间，对怀表盒和铅笔盒各求交一次，未相交时后续所有 map 查询都跳过对应部件。主循环再复用 SDF 光线步进与几何缓冲，最多 48 次，以 distance < 0.00025*t 或离开 [tmin,tmax] 停止。若 48 次预算耗尽但没有超过远端，源码没有单独失败标记，仍可能返回最后的 t 和前一次推进记录的材质编号。

实体命中后 calcNormal 再调用完整 map 4 次，calcAO 再调用 6 次，因此每条子像素射线最多 58 次实体场查询；2×2 AA 最多 232 次。代理只用于主追踪，法线和 AO 强制把 watchIntersect/pencilIntersect 设为真，避免把包围盒当真实表面。表链没有盒筛选，只在查询点 z>1.1 时展开。实体和玻璃都未命中时 render 保持初始黑色，cubemap 不作为背景输出。

4. 材质系统把几何编号转换成线性着色参数。 getMaterialProperties 先以四点差分重建世界法线、六次沿法线采样算 AO，再对通道 1 木纹做 3 次三向采样。桌面、木质铅笔或表盘分支最多再取 1 次纹理；Buffer A 的 R 只在表盘分支使用。金、银和金属笔箍令 metallic=1，并以噪声同时压暗 albedo、提高 roughness；其他材质保持电介质。最终 AO 和 roughness 都钳制到 [0,1]。这套参数没有法线贴图，微表面粗糙只改变 IBL，不改变 SDF 几何法线。

5. Image 使用 split-sum IBL，而不是逐灯 Cook-Torrance。 先令 \(F_0=m\,albedo+(1-m)0.04\)，粗糙度修正 Schlick 得 \(F\)，于是 \(k_S=F\)、\(k_D=(1-F)(1-m)\)。镜面为
\[
L_s=L_{prefilter}(R,r)\,[F\,A(N\cdot V,r)+B(N\cdot V,r)],
\]
漫反射为 albedo * irradiance(N)，最后 (kD*diffuse + specular)*ao，随后还乘 max(0,min(1.1,10/dot(pos,pos))-0.15) 这一经验距离衰减。每次实体着色采 cubemap 两次、BRDF LUT 一次；没有直接光、路径 bounce、PDF、throughput 或 MIS。源码所谓预过滤并非真实 HDR 卷积：漫反射固定取 LOD 6.75，镜面取 roughness*8，并分别做 pow(3)、pow(4.5)*6.5 的经验 HDR 重映射，所以结构正确而输入近似。

6. “玻璃”只是独立反射覆盖层。 castRayGlass 先与半径 1 的代理球解析求近远区间，再对扁椭球最多查询 mapGlass 24 次；命中后四点差分又查询 4 次，所以每条射线最多 28 次玻璃场查询，四个 AA 子样本最多 112 次。代理球未相交或步进越过远端时返回 -1；若 24 次预算耗尽但仍在区间内，则没有失败标志，会把当前 t 当成玻璃命中。玻璃从 Buffer A 的 G 取 roughness，再采一次 cubemap 和一次 LUT，按 col*(1-(F*A+B))+prefiltered*(F*A+B) 覆盖实体色。实体材质最多读取 4 次纹理、环境光 3 次、玻璃 3 次，因此实体与玻璃同时命中的一个子样本最多 10 次纹理读取，四个 AA 子样本最多 40 次。castRayGlass 在怀表局部空间求交，但 calcNormalGlass 对传入的世界点直接调用 mapGlass，没有重做 CLOCK_ROT_X/Y，所以玻璃法线与交点空间并不严格一致。它也没有折射向量、第二界面、介质 IOR、Beer 吸收或透射阴影，视觉上是带粗糙反射的透明罩，而非完整玻璃 BSDF。

7. 抗锯齿和显示变换的顺序同样是实现边界。 每个子样本在 render 内先执行 max(col-0.004,0) 和有理式曲线 (c*(6.2c+0.5))/(c*(6.2c+1.7)+0.06)，主函数再平均四个结果；这意味着非线性色调映射发生在空间滤波之前。源码没有曝光、ACES 或标准分段 sRGB OETF，cubemap/木纹则用各自经验幂次进入近似线性域。默认关闭的 P_MALIN_AO 分支是死路径；只有定义宏时才会沿反射方向额外调用 6 次 AO 场查询。

#### 难点效果怎样形成

怀表的产品级质感不是单个 BRDF 公式造成的。低层是细分材质编号和局部 SDF 轮廓，中层是木纹、表盘缓存、金属噪声粗糙度和 AO，高层才是 F0/metallic 的颜色分工、cubemap LOD 的模糊反射与 BRDF LUT 的掠射响应；最外面再叠一层独立玻璃 Fresnel，表盘才既可读又有罩面反光。

把 Image 中 envBRDF 固定替换为 vec2(1,0)：怀表几何、材质基色、cubemap 模糊层级和金属/非金属区别仍在，但粗糙度与视角共同决定的镜面幅度、尤其掠射边缘会失真；关闭 castRayGlass 后，实体 PBR 与表盘内容完全保留，表盘上方移动的环境亮边和罩面分离感消失。两项删层分别验证 LUT 和玻璃覆盖不是同一效果。

**独特亮点**

复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。；SDF map 中用 bounding/条件开关可减少无关细节评估。；PBR IBL 的基本结构是 diffuse irradiance + prefiltered specular + BRDF integration。；玻璃可以单独 raycast 一层，再用 Fresnel 与环境反射混合。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例

**边界与注意**

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License。
- 环境贴图预过滤是近似做法，作者明确说明不是严格符合 UE4 IBL 流程。
- 几何和材质都为怀表静物定制，泛化到其他产品需要大量重建。

### #442 Single Scattering / 均匀介质单次散射教学 shader

- 原站：https://www.shadertoy.com/view/ltj3zW
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltj3zW-Single_Scattering.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：景深、CoC、Bokeh 与镜头采样、运动模糊、重投影与时域屏幕效果、Monte Carlo 方向采样与重要性分布
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本累积实现景深和运动模糊。适合学习体积采样和小光源附近的散射降噪思路。

**做法拆解**

#### 整体流程伪代码

```text
函数 f更新本次子样本场景(子样本编号):
    [1] 在[iTime, iTime+0.05]内分层抖动相机位置目标光源和球体高度
    从iChannel0读取地面材质，从iChannel1读取球体材质

函数 f最近命中(射线, 最小距离):
    [2] 依次测试两个发光球一个普通球和地面平面
    返回最近命中记录与距离；无命中时距离写10000

函数 f球光直接采样(着色点, 球光):
    按球光对着色点的立体角均匀采样一个方向
    追踪阴影射线，只有最近命中距离等于目标球光距离才可见
    返回 光源强度 / 方向PDF

函数 f表面辐射(命中):
    若命中发光球: 返回其发光颜色
    [3] 对两个球光各取一个立体角样本
    用GGX/Torrance-Sparrow与Lambert项计算直接光
    返回 两个光源贡献的平均值

函数 f等角采样(相机射线, 最大距离, 随机数, 光心):
    求无限射线上离光心最近的位置delta和垂距D
    求视线起点终点相对光心的角thetaA与thetaB
    [4] 在角度区间均匀采样并转换为射线距离
    返回 粒子距离与 D/((thetaB-thetaA)*(D²+t²))

函数 f单样本辐射(相机射线, 分层随机数):
    命中, 距离 = f最近命中(相机射线, 0)
    表面项 = 命中 ? f表面辐射(命中) : 0
    体积项 = 0
    对两个球光:
        粒子距离, 距离PDF = f等角采样(射线, 距离, 同一分层随机数, 光心)
        粒子点 = 射线起点 + 粒子距离*方向
        [5] 光源项 = f球光直接采样(粒子点, 球光)
        体积项 += 0.01 * 光源项 / 距离PDF
    体积项 /= 2
    返回 表面项 + 体积项

函数 f渲染像素(像素):
    初始化材质场景和45度相机
    累计颜色 = 0
    [6] 循环8个像素子样本:
        f更新本次子样本场景(子样本编号)
        生成x方向分层抖动景深射线
        累计颜色 += f单样本辐射(射线, x方向分层随机数)
    输出 pow(累计颜色/8, 1/2.2)
```

#### 逻辑梳理

1. 单 Image Pass 使用两张 mipmap/repeat 纹理：iChannel0 只给地面表面取色，iChannel1 给普通球取色和推导镜面比例；体积项不读取纹理。
2. 场景含两个半径 0.1 的球光、一个半径 1 的普通球和 y=-1 地面。光源 0、普通球与相机在 0.05 时间窗内抖动，形成运动模糊样本。
3. 每像素固定 8 个子样本。屏幕 x 与时间使用分层随机数，y 是普通随机；镜头采样产生景深，但圆盘角度代码只使用 [0,1) 弧度且镜头半径被乘了两次。
4. 表面路径先找最近命中；非光源表面对两个球光各取 1 个立体角方向样本，做可见性测试后计算 GGX/Lambert 直接光，再除以光源数 2。
5. 体积路径对每个球光沿相机射线只取 1 个 equiangular 粒子样本，再对该球光做 1 个立体角样本和阴影测试。两个光源共用同一个 equiangular 随机数，贡献最后也除以 2。
6. 本例没有视线或光线 Beer 衰减、没有相函数、没有多次散射；所谓均匀介质只体现为常量 VOLUME_SCAATTERING=0.01 乘采样估计。循环停止条件均为固定 8 子样本、2 光源和最近命中距离。

#### 关键算法

1. 一套子样本同时承担时间和相机抖动。 updateCamera(si) 在 8 个时间 strata 中选位置与目标，updateScene 独立随机移动光源和球体，屏幕 x 也按 si 分层。genRay 的 Xi1/Xi2 参数未使用，内部重新调用全局 RNG；uniformPointWithinCircle 已传入 lensSize 后，位移时又乘一次 lensSize，实际最大孔径约为 0.1²=0.01。

2. 解析最近命中与材质协议。 raySceneIntersection 每次固定测试 2 个球光、普通球和地面，输出命中位置、法线、UV、材质编号与距离。无命中时它把调用者的距离改写为 10000，所以体积 equiangular 区间不是 Radiance 初始化的 100，而会延伸到 10000。

3. 球光立体角采样的表面直接光。 calcDirectLight 根据 omega=2pi(1-cosMax) 在朝光心圆锥内均匀采样方向，PDF 为 1/omega；阴影射线最近命中距离必须与该球光交点近似相等。evalBRDF 组合 GGX D、Smith G、Schlick F 与漫反射，并乘 N·L。两个球光贡献最后取平均而非求和，因而新增光源会改变归一化语义。

4. Equiangular 距离分布。 sampleEquiAngular 输入相机射线、终点距离、随机数和点光中心近似，输出射线上一个距离及其 PDF。它先求最近点参数 delta 和垂距 D，在 atan((0-delta)/D) 到 atan((tmax-delta)/D) 之间均匀采角，再用正切变回距离。射线恰过光心时 D=0 没有保护，可能产生除零；球形光源也只以光心建立此分布。

5. 粒子点只估计可见球光。 calcLightOnParticle 复用球光立体角采样与阴影测试，外层乘 0.01/particlePdf。代码没有乘各向同性 1/(4pi) 相函数，也没有从相机到粒子、粒子到光源的介质透射，因此不是完整单次散射渲染方程；它主要展示 equiangular 距离采样如何把样本集中到小光源附近。

6. 固定成本的 8×2 估计。 每像素产生 8 条相机射线和 16 个体积粒子；若命中普通表面，还产生 16 个表面球光样本。典型非发光表面每个子样本含 1 次主场景查询、2 次表面阴影查询和 2 次体积阴影查询，最多约 40 次完整场景查询/像素，最后只做算术平均与 gamma，没有跨帧历史。

#### 难点效果怎样形成

- 小球光周围可见雾光来自 equiangular PDF 把视线样本偏向光心最近处。替换成均匀距离采样后估计公式仍可运行，但单样本更常错过高贡献区域，颗粒方差会增大。
- 球体与地面的受光层次来自独立的球光立体角采样、阴影射线和 GGX/Lambert BRDF。删除表面项后只剩悬浮雾光与直接可见发光球，场景几何失去材质明暗。
- 景深与运动拖尾来自 8 个子样本共享孔径、时间和场景随机。固定 frameSta=frameEnd 会去掉运动模糊；把镜头位移归零会让焦外模糊消失，但都不影响 equiangular 体积采样本身。
- 当前雾感不是吸收形成的。加入相机段和光源段 Beer 透射后，远粒子与被厚介质隔开的光会变暗；现有实现删除常量 VOLUME_SCAATTERING 则体积项完全消失，表面直接光保持不变。
- 双光颜色对比来自暖色闪烁光与蓝白光分别采样后平均。删除任一光源会移除对应色雾和表面高光，但由于源码除以固定光源数，亮度对比不能直接解释为物理能量总和。

**独特亮点**

对点光/小球光附近的体积散射，equiangular sampling 往往比均匀距离采样更有效。；表面光照和体积散射可以在同一个 Radiance 函数里分开估计后相加。；用每像素多 sample 同时承担 AA、DoF、motion blur 和随机采样。；球形光源直接按 solid angle 采样，可减少小光源噪点。；体积 demo 可以先从 homogeneous media 开始，再扩展到密度场。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例

**边界与注意**

- 只有单次散射估计，没有多次散射、吸收颜色或空间变化密度。
- 没有 Beer 透射与相函数，严格说并非完整均匀介质积分。
- 采样噪声明显，提高质量需要增加 PIXEL_SAMPLES。

### #541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验

- 原站：https://www.shadertoy.com/view/MlSXzG
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlSXzG-Are_Gee_Be.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_blobby_sdf_reflections）
- 技术标签：镜面反射、环境贴图与二次射线、距离场重复、格元实例化与局部坐标、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个软融合 RGB SDF 球体的 raymarch 光照实验。它在重复 cell 中放置三颗随时间振荡的彩色球，用 soft-min 融合成 blobby 形体，并叠加 GGX/Fresnel、cone trace AO、雾和多次镜面反射。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f软融合球群(格内点, 格编号散列):
    [1] 三颗球 = f按时间双层正弦移动(基础球, 格编号散列)
    绿色样本, 蓝色样本, 红色样本 = f三球距离与材质(三颗球, 格内点)
    [2] 融合01 = f软最小并同步混合材质(绿色样本, 蓝色样本, 动态半径01)
    返回 f软最小并同步混合材质(融合01, 红色样本, 动态半径12)

函数 f场景距离(世界点):
    格编号 = f取重复格编号(世界点.xy, 800); [3] 格内点 = f折返并按格散列偏移(世界点, 格编号)
    样本 = f软融合球群(格内点, f散列(格编号)); 样本.距离 += f地面与400高度上限惩罚(格内点.z)
    返回 样本

函数 f场景求交(射线起点, 射线方向):
    地面命中 = f解析平面求交(射线, z=0); 行进距离 = 0
    最多循环 100 次:
        采样点 = 射线起点 + 行进距离 * 射线方向
        样本 = f场景距离(采样点)
        [4] 行进距离 += f最小值(样本.距离, f到格边距离(采样点) + 100)
        如果 行进距离 >= 地面命中距离 或 采样点越出高度范围: 返回 地面命中
        如果 样本.距离 < 1:
            [5] 命中 = f前向三轴差分重建法线与材质(射线起点 + 行进距离 * 射线方向)
            返回 命中
    返回 地面命中或未命中

函数 f反射积分(射线起点, 射线方向):
    累计光 = 0; 通量 = 1
    对 反射编号 从 0 到 3:
        命中 = f场景求交(射线起点, 射线方向)
        如果 命中:
            [6] 局部光 = f锥追踪阴影50步与环境遮蔽50步(命中)
            累计光 += f高度雾合成(局部光, 命中距离, 通量)
            通量 *= f菲涅耳反射率(射线方向, 命中法线)
            射线起点, 射线方向 = f偏移10并镜面反射(命中)
        否则: [7] 累计光 += f太阳天空薄雾(射线方向, 通量); 通量 = 0
    返回 累计光

函数 f主图像(像素坐标):
    [8] 相机射线 = f从负X方向相机生成畸变射线(像素坐标); 颜色 = f反射积分((-500, 0, 200), 相机射线)
    输出颜色 = f色调映射(颜色) * f暗角(像素坐标) + f低幅随机噪声(像素坐标)
```

#### 逻辑梳理

1. 作品只有一个无输入、无反馈的 Image Pass；默认每像素发出 1 条主射线，景深、运动模糊和 GGX 重要性采样开关均关闭。
2. 世界在 x/y 平面按 800 单位分格；中心格不偏移，其他格根据格编号散列偏移同一组三球，使重复结构不完全整齐。
3. 每格的绿、蓝、红三颗球都由两层不同频率正弦改变位置与半径，再以两个随时间变化的软最小半径融合，几何权重同时混合漫反射色和 GGX 粗糙度。
4. 主射线先解析计算 z=0 地面，再最多推进 100 步寻找软体球；到格边的距离限制跨格步长，地面距离、高度范围和球面阈值共同决定停止。
5. 球体命中后以当前点及 +x/+y/+z 三个偏移点重算场，得到前向差分法线与融合材质；地面则使用解析法线和独立灰色材质。
6. 每次命中都做最多 50 步太阳锥阴影和 50 步法线方向环境遮蔽，再计算 GGX 高光、漫反射和高度指数雾。
7. 默认循环编号为 0 到 3，因此是一条主命中加最多 3 次反射，共最多 4 次场景求交；逃离场景后补太阳盘、天空与地平薄雾。
8. 最后对高亮去饱和并做 Hejl/Burgess-Dawson 色调映射，再乘暗角和加入 1/255 量级噪声以减轻色带。

#### 关键算法

1. 三颗双层正弦振荡球。 Sphere0/1/2() 都以 (0,0,200,50) 为基础球，每颗调用两层 VecOsc()：内层以格散列产生相位差并扰动外层振幅，外层再改变球心 xyz；w 振幅为 0，所以半径保持 50。三个函数使用不同非整数频率，避免运动完全同步。一次 SdfScene() 固定产生 3 次球距离、6 次 VecOsc() 和 2 次软融合。

2. 距离与材质共用软最小权重。 默认 MM_SOFT_MIN=0，距离使用对数和形式：s = sMin - k*log2(exp2((sMin-sMax)/k)+1)，其中 k = 0.25 * blendRadius。dS0 = sdf0.s-s、dS1 = sdf1.s-s，材质权重 u = dS0/(dS0+dS1)，同一个 u 同时插值 RGB 漫反射和 GGX alpha。融合半径约在 50 到 150 间振荡，数值越大，三球之间的软桥和颜色过渡越宽。

3. 重复格、随机偏移与距离边界。 PosIndex() 取得 800 单位格编号，PosWrap() 把 xy 折回中心格；非原点格再加 [-200,200] 范围散列偏移。SdfScene() 还对低于地面安全带或接近 z=400 的位置增加正距离惩罚。软最小、位置折返和高度惩罚使结果不再是全局严格 SDF，只能视为为本场景定制的距离估计。

4. 格边约束与停止协议。 这一路径借用了SDF 光线步进与几何缓冲的距离推进思想，但源码使用 sRay += min(sdf.s, dSEdge + 100)，没有额外安全系数。dSEdge 是到当前 x/y 格边或高度上边界的距离，+100 允许跨边后有限探入相邻格，避免一步跨过随机偏移的新球。循环在越过解析地面、采样点低于 0、向上离开 400 高度或耗尽 100 步时结束。

5. 阈值命中后的前向差分。 当旧采样点满足 sdf.s < 1 时，源码已经先把 sRay 增加了一次，再以更新后的距离构造 posHit。它重算中心、+0.1x、+0.1y、+0.1z 共 4 次 SdfScene()，用三个差值归一化为法线，并取中心样本材质。这是前向差分而非中心差分；阈值 1 相对 50 半径很小，但“先推进再重建”会带来轻微表面偏移。

6. 两条 50 步锥追踪。 RgbLightHit() 对太阳方向调用 UConeTraceScene(..., cone=0.06, dS=20, dU=0.15, crossCells=true) 形成软阴影，对法线方向调用 (..., cone=1, dS=20, dU=0.05, crossCells=false) 形成 AO。每条最多 50 步，并在遮蔽低于 0.01、低于地面或向上越过 400 时提前返回。一次表面着色最坏额外调用 100 次 SdfScene()；阴影跨格重算格散列，AO 固定在命中格内。

7. 四次求交、雾与反射通量。 for (iBounce=0; iBounce<=g_cBounce; ++iBounce) 在 g_cBounce=3 时执行 4 轮。每次命中先用 RFog() 把路径按高度指数衰减，再加入局部光；默认关闭重要性采样，下一方向是理想 reflect()，通量乘 mix(0.04,1,Fresnel)，起点沿反射方向偏移 10。一次求交最坏 100 次 SdfScene()，命中法线再 4 次，着色再 100 次；四轮全命中的理论上限为 816 次场景场求值。

8. 默认相机与关闭的实验分支。 相机位于 (-500,0,200) 并朝正 x，屏幕轴映射到 y/z；下倾角为 0.06，normalCm.yz *= 5/(5+dot(yz,yz)) 加轻微镜头畸变。源码仍生成 AA、景深、运动模糊和重要性采样随机数，但默认 RAY_COUNT=1 且三个功能开关为 0，所以它们不改变当前画面；不能把这些可选能力写成默认数据流。

#### 难点效果怎样形成

- RGB 软体不是“球相交后再染色”，而是距离和材质使用同一软最小权重。若只对距离做软融合、材质改为最近球硬选择，轮廓仍是连续软体，但绿蓝红交界会出现突变。
- 空间规模感来自 800 单位重复、格级随机偏移、z=0 地面和 400 高度上限。删掉 DSCellEdge() 步长限制后，近处中心格仍可能正确，但射线跨格时更容易越过相邻格随机偏移的球，出现缺块或闪烁。
- 材质层由两条锥追踪、GGX、Fresnel、多次镜面和高度雾叠加。关闭 AO 后暗色漫反射表面的贴合感减弱，但阴影、镜面和几何保持；关闭阴影则太阳方向的接触层次消失，AO 仍保留局部凹陷。
- 三次反射是高成本空间层。把 g_cBounce 改为 0 后主球、地面、直接光和雾都保留，但球间与地面的镜面递归消失，最坏场求值从 816 次降到约 204 次。

**独特亮点**

Soft-min 不只融合距离，也可以同步插值材质，适合做多色 metaball。；重复 cell 场景 raymarch 时，用 cell edge distance 限制步长可以降低穿过边界的风险。；即使不开完整路径追踪，少量镜面 bounce + fog 也能显著提高空间感。；开关式配置区适合作为实验 shader 模板，便于比较 DOF、motion blur、IS、debug display。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

**边界与注意**

- 默认每像素只有 1 条 primary ray，复杂反射和高光会有噪声/闪点风险。
- 很多高级开关默认关闭，缩略图只能代表当前配置，不代表所有源码能力。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer

- 原站：https://www.shadertoy.com/view/XsXXDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsXXDB-Cook-Torrance.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：4 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
函数 f主图像(像素坐标):
    屏幕坐标 = 2 * 像素坐标 / 屏幕尺寸 - 1; 屏幕坐标.x *= 宽高比
    相机位置 = f时间环绕位置(); 如果 鼠标按下: 相机位置 = f鼠标球面位置()
    世界射线 = f由相机基生成射线(相机位置, 观察点, 屏幕坐标)
    输出颜色 = f追踪主射线与两条次级链(世界射线)
函数 f追踪单段(射线):
    [1] 命中 = f依次测试3平面76球并保留最近命中(射线)
    如果 命中.失败: 返回 (暗背景, 未命中记录)
    颜色 = 0.1 * 命中.材质色
    如果 命中.位于物体外部:
        循环 灯编号 = 0 .. 1:
            [2] 可见 = 非 f测试地面与25个基础球遮挡(命中, 灯位置)
            如果 可见: 颜色 += 0.5 * f库克托兰斯直接光(命中, 灯)
    返回 (f钳制(颜色, 0, 1), 命中)
函数 f库克托兰斯直接光(命中, 灯):
    半程向量 = f归一化(命中.视线方向 + f归一化(灯位置 - 命中.位置))
    [3] 法线分布D = f贝克曼分布(粗糙度, 法线点半程)
    [4] 几何项G = f最小(1, 两个微表面遮蔽候选)
    [5] 菲涅尔F = 基础反射率 + (1 - 基础反射率) * (1 - 视线点半程)^5
    镜面项 = F * G * D / (法线点视线 * 法线点灯光)
    返回 法线点灯光 * ((1 - 密度) * 镜面项 + 密度 * 材质色) * 灯色
函数 f追踪主射线与两条次级链(初始射线):
    主颜色, 主命中 = f追踪单段(初始射线); 累计色 = 主颜色
    [6] 如果 主命中.材质开启反射:
        循环 最多3次且前次命中仍反射: 反射权重 *= 1 - 主命中.材质.密度; 累计色 += 反射权重 * f追踪下一反射段()
    [7] 如果 主命中.材质开启折射 且 f斯涅尔判别式(主命中) > 0:
        循环 最多3次且前次命中仍折射: 折射权重 *= 1 - 前次命中.材质.密度; 累计色 += 折射权重 * f追踪下一折射段()
        如果 未命中 或 f斯涅尔判别式(前次命中) <= 0: 结束折射链
    返回 f钳制(累计色, 0, 1)
```

#### 逻辑梳理

1. 这是无外部通道、无反馈的单 Image Pass。像素先转成保持宽高比的屏幕坐标，再由时间环绕相机或鼠标相机生成世界空间射线。
2. 每条射线解析测试 3 个房间平面、三组各 25 个参数球和 1 个中心球，共 79 个候选；最近正距离决定世界命中点、法线、内外侧和材质。
3. 外表面命中先取得固定环境项，再对两个点光源分别做硬阴影。阴影查询只测试地面平面和第一组 25 个基础球，不测试墙面、反射球组、折射球组或中心球。
4. 可见灯光进入 Cook-Torrance 直接光：Beckmann 法线分布控制高光宽度，几何项压低微表面遮挡方向，Schlick Fresnel 控制掠射增强；源码的 density 在线性混合镜面项和材质色。
5. 第一组 5×5 球按两轴改变粗糙度和 density，第二组在同类参数上开启反射，第三组开启折射并改变折射率相关路径；中心球同时打开两种次级链。
6. 主命中允许反射时，沿理想镜面方向最多再追 3 段；允许折射时，从同一个主命中独立开启最多 3 段的斯涅尔折射链，根据内外侧切换折射率和法线方向。
7. 所有直接光和次级链颜色相加后被钳制到 [0,1] 直接显示；源码没有 HDR 色调映射、gamma/sRGB 变换、环境 IBL 或跨帧采样。

#### 关键算法

1. 最近命中和真实调用预算。 本例使用解析射线基元求交与最近命中：每次 raytraceRay 固定调用 3 次 intPlane、75 次阵列 intSphere 和 1 次中心球 intSphere，共 79 个完整候选。主射线加最多 3 条反射段和 3 条折射段，最多调用 7 次 raytraceRay，即 553 次主场景基元测试。它不是递归分叉树，反射链和折射链都只从主命中各自线性展开。

2. 硬阴影只覆盖局部场景。 每个外表面命中对两个灯调用 hidden；单次最多测试地面平面和 25 个基础球，遇到灯前遮挡就提前停止。最坏 7 段全部外部命中时有 14 次阴影查询、364 次阴影基元测试，加主场景总上限为 917 次解析测试。注释所说“只为 ground balls 开启”更准确地理解为遮挡集合只含地面与基础球，而不是只有基础球接收阴影。

3. Beckmann 法线分布项。 本例是实时微表面直接光的 D/F/V 分项与金属度分流的历史公式边界。源码以 roughness² 和 N·H 计算 D = exp(((N·H)²-1)/(m²(N·H)²)) / (4m²(N·H)^4)。m 越小，分布越集中，高光越尖；参数球使用约 0.1..0.9。源码把 1/4 写进这个 rough 项且没有现代定义常见的 π，所以它不能直接拿数值与 GGX 或标准 Beckmann NDF 对比；N·H=0 缺少单独保护，理论上可能产生无穷或非数。

4. 几何遮蔽项。 G=min(1, 2(N·H)(N·V)/(V·H), 2(N·H)(N·L)/(V·H)) 近似微表面自遮挡。它只用于当前两个点光源的直接镜面，不控制后面的解析反射链；V·H=0 同样没有保护。源码也没有 Smith-GGX、相关遮蔽或 roughness 重映射。

5. Schlick Fresnel 与混合边界。 F=F0+(1-F0)(1-V·H)^5，所有材质大多把 F0 固定为 0.8。最终是 N·L*((1-K)*spec + K*color)，其中 K=density 只是“漫反射颜色占比”，不是 metallic，也不是体积密度；漫反射没有 1/π，镜面与漫反射没有按 Fresnel 做能量守恒分配。场景不存在纹理 roughness/metallic、IBL、预过滤环境、BRDF LUT、方向采样、PDF、throughput 或 MIS，因此它是 Cook-Torrance 分项教学着色器，不是完整金属度 PBR 工作流。

6. 反射链是独立的经验叠加。 若主材质开启反射，源码最多追加 3 次 raytraceRay，遇到 miss 或下一材质未开启反射即停止。每层权重错误地始终连乘主命中 i.mat.density 的 1-K，而不是当前 li 材质；反射方向为完美镜面，不使用上面 Cook-Torrance 的 D/G/F 采样。反射和折射贡献也没有由界面 Fresnel 互补分配，最后依靠钳制抑制过亮。

7. 折射链和失败状态。 首界面先用 n=1/IOR 计算 cost2=1-n²(1-cos²I)；正值才生成折射方向，之后依据 inside 在 IOR 与 1/IOR 间切换，最多追加 3 段。cost2<=0 时源码直接结束，不把全反射转入反射链，也没有 Beer 吸收。更隐蔽的边界是：主射线若完全 miss，Inter.mat 从未初始化，随后仍读取 i.mat.reflection/refraction；正常构图大多命中房间，但开放方向下行为未定义。shadeBlinnPhong 和 shadePhong 是未调用死代码。

#### 难点效果怎样形成

球阵的教学效果来自“参数排布 + D/G/F 直接高光 + 两灯硬阴影 + 独立完美反射/折射链”。粗糙度改变 Beckmann 高光宽度，density 改变材质色与镜面项的比例；反射组把房间颜色带到球面，折射组靠内外法线和折射率穿过球体，中心球同时叠加两条链。棋盘墙面提供清晰的反射、折射参照，因此即使没有 IBL，也能直接看出参数差异。

把 shadeCookTorrance 中的镜面项替换为零，解析球阵、棋盘环境、环境项以及显式反射/折射链仍保留，但所有球受点光产生的粗糙度高光消失；反过来关闭 reflection/refraction 两个分支，D/G/F 高光和参数矩阵仍然可见，房间的递归镜像与透明穿透消失。这一对删层能证明直接光 BRDF 与次级射线不是同一套能量模型。

**独特亮点**

材质教学场景适合用参数网格：横纵轴分别变化 roughness 和 density。；Cook-Torrance 的 specular 项由 Fresnel、geometry、normal distribution 三部分构成。；即使没有 BVH，少量 sphere/plane 的传统 ray tracing 也足够做 BRDF 对比。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

**边界与注意**

- 场景复杂度固定，没有加速结构，扩展到大量物体会很慢。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #310 Area lights / raymarched 场景中的面积光和 glossy refl...

- 原站：https://www.shadertoy.com/view/ldfGWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldfGWs-Area_lights.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_karis_area_lights_gloss_deep）
- 技术标签：Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个 raymarched 场景中的面积光和 glossy reflection 近似示例。它把球灯和管灯作为 SDF 几何渲染出来，同时在地面材质上用 Karis 风格微表面近似计算宽高光：球光/管光先找光源形体上接近反射方向的点，再把光源尺寸折算进有效粗糙度，形成比点光更宽、更柔的反射。 在学习地图里，它是“点光源之后怎么理解面积光”的案例。它不完整模拟全局照明，但很好地展示了面积光大小、粗糙度、Fresnel、normal、albedo 如何共同影响地面高光。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
函数 f场景距离(世界点):
    [1] 凹凸 = 0.002 * f纹理采样(通道0, 世界点.xz * 6).r
    地面 = (世界点.y + 凹凸, 地面材质)
    球灯 = (f长度(世界点 - 球心) - 球半径, 灯体材质)
    管灯 = (f点到线段距离(世界点, 管灯端点甲, 管灯端点乙) - 管灯半径, 灯体材质)
    返回 f距离最小项(地面, 球灯, 管灯)
函数 f球灯响应(表面点, 法线, 视向, 反射向):
    球心向量 = 球心 - 表面点
    [2] 代表灯向量 = f球面上最接近反射射线的向量(球心向量, 反射向, 球半径)
    有效参数 = f钳制(粗糙度^2 + 球半径 / (2 * f长度(球心向量)), 0, 1)
    返回 f微表面响应(法线, 视向, f单位化(代表灯向量), 粗糙度, 有效参数)
函数 f管灯响应(表面点, 法线, 视向, 反射向):
    [3] 线段参数 = f反射射线与管轴最近参数(两个端点 - 表面点)
    代表灯向量 = f管面上最接近反射射线的向量(线段参数, 管灯半径)
    有效参数 = f钳制(粗糙度^2 + 管灯半径 / (2 * f长度(代表灯向量)), 0, 1)
    返回 f微表面响应(法线, 视向, f单位化(代表灯向量), 粗糙度, 有效参数)
函数 f微表面响应(法线, 视向, 灯向, 粗糙度, 有效参数):
    半角向量 = f单位化(视向 + 灯向)
    [4] 分布项, 菲涅尔项, 可见项 = f近似分布菲涅尔可见项(法线, 半角向量, 视向, 灯向, 粗糙度, 有效参数)
    返回 分布项 * 菲涅尔项 * 可见项 * f最大值(f点积(法线, 灯向), 0)
函数 f地面着色(表面点, 法线, 射线方向):
    [5] 反照率 = f纹理采样(通道0, 表面点.xz)^2.2
    噪声 = f四频通道1采样(表面点.xz); 粗糙度 = f由反照率经验估计(反照率)
    球漫反射, 球高光 = f球灯响应(表面点, 法线, -射线方向, f反射(-射线方向, 法线))
    管漫反射, 管高光 = f管灯响应(表面点, 法线, -射线方向, f反射(-射线方向, 法线))
    [6] 线性颜色 = 反照率 / 圆周率 * (球漫反射 + 管漫反射) + 球高光 + 管高光
    返回 线性颜色^(1 / 2.2)
函数 f主图像(像素坐标):
    f更新时间驱动的球灯与管灯(); 相机射线 = f构造世界空间射线(像素坐标)
    [7] 命中 = f光线步进命中(相机位置, 相机射线, f场景距离, 60, 0.001, 20)
    如果 命中.失败: 输出 = 黑色
    否则如果 命中.材质 == 灯体材质: 输出 = 白色
    否则: 输出 = f地面着色(命中点, f六次距离查询法线(命中点), 相机射线)
```

#### 逻辑梳理

1. Image Pass 没有历史帧输入；iChannel0 是重复、mipmap、非 sRGB 标记的表面纹理，既供地面反照率又供凹凸，iChannel1 是四通道噪声纹理。当前像素先被转换成保持宽高比的屏幕坐标，再构造绕原点运动的世界空间相机射线。
2. updateLights 在当前帧内更新球灯位置/半径和管灯端点/半径；map 每次同时查询凹凸地面、球 SDF 与胶囊线段 SDF，返回最近距离和材质编号。
3. castRay 用距离推进到地面或灯体。未命中输出黑色；命中灯体直接输出白色，因此灯体只是可见几何，没有把自身辐射通过可见面积积分到地面。
4. 地面命中后用六次中心差分重建世界空间法线，并从纹理取得线性化反照率、四频噪声和经验粗糙度。
5. 球灯和管灯分别在自身形体上选择最接近镜面反射射线的代表点，用该方向构造半角向量，再各计算一次 D、F、V 高光近似。
6. 两盏灯的 NdotL 进入 Lambert 漫反射，高光标量直接相加；代码不计算遮挡、光源可见面积或严格距离衰减。
7. 线性结果用 pow(1/2.2) 编码后写入当前 Image 输出，不存在上一帧反馈、路径吞吐量、PDF、MIS、IBL 预过滤或 BRDF LUT。

#### 关键算法

1. 三类距离与纹理凹凸共同决定命中。 map 在世界空间求 pos.y + bump、球距离和点到线段的胶囊距离。凹凸 bump=texture(iChannel0,pos.xz*6).x*0.002 在每次场查询中执行，因而不仅改变法线，还直接轻微位移地面交点。最坏路径中主追踪调用 map 60 次，地面法线再调用 6 次，所以凹凸纹理先采样 66 次；灯体命中仍会在此前每次 map 中无条件采样它。

2. 球灯使用“反射射线附近的代表点”。 centerToRay = dot(L,r)r-L 是球心向量 L 到反射射线方向 r 的垂直偏移；按 min(radius/|centerToRay|,1) 把 L 推向射线，得到球内/球面上最能产生镜面响应的代表方向。球越大，可选择的方向范围越宽，高光也比固定球心方向更容易覆盖表面；当 centerToRay 恰为零时源码出现 radius/0，通常由 clamp 压到 1，但仍依赖浮点平台处理无穷值。

3. 管灯把代表点搜索推广到有限线段。 tubeLight 先解反射射线与管轴线段的最近参数 t，再钳到 [0,1]，之后按管半径把轴上点推向反射射线。它的漫反射量另用两个端点的法线投影和距离构成经验式；分母 distL0*distL1 + dot(L0,L1) + 2 不是标准线光积分，近平行退化或极近距离也没有显式保护。

4. 源码是 D/F/V 直接光近似，不是完整 BRDF 管线。 对照实时微表面直接光的 D/F/V 分项与金属度分流，specTrowbridgeReitz 是 NDF 形状项：分母使用 a=roughness^2，而 aPrime=radius/(2*distance)+a 只以 aPrime^2 乘在分子中；因此不能简单解释成“把 GGX 粗糙度整体替换为有效粗糙度”。F 是 F0+(1-F0)(1-HdotV)^5，固定 F0=0.3；V 是 Schlick-Smith 形式。公式缺少标准 GGX 的 1/pi 归一化，漫反射也没有乘 (1-F)，不存在可采样 BSDF 及其 PDF，所以“approximate energy conservation”只是命名目标，不是严格能量守恒。

5. 材质纹理与粗糙度都是经验接线。 反照率采样后做 pow(2.2)，四次 iChannel1 采样以 1、0.5、0.25、0.125 频率读取不同分量，再调制反照率。粗糙度由 0.7-clamp(0.5-dot(albedo,albedo),0.05,0.95) 推导，没有 metallic 输入。地面完整最坏预算为 67 次 iChannel0、4 次 iChannel1，合计 71 次资源采样。

6. 合成没有物理光通量闭合。 漫反射是 albedo/pi*(NdotLSphere+NdotLTube)，两个白色高光标量直接加到 RGB；球灯没有逆平方衰减，管灯仅在其经验 NoL 中带距离。没有阴影射线、发光体遮挡、多重散射、IBL、预过滤环境图或 BRDF LUT。

7. 追踪的停止状态有一个容易忽略的实现细节。 本例沿用SDF 光线步进与几何缓冲的距离推进骨架，但 castRay 在距离小于 0.001 或累计距离超过 20 后执行的是 continue 而不是 break，所以 60 轮预算中的后续轮次只会空转；超过最大距离才把材质设为 -1。若 60 次耗尽但距离仍未收敛且未超距，最后一次材质编号仍会被当成命中，缺少独立的“预算耗尽失败”标记。h、t、m 都在读取前初始化，默认输出路径没有未初始化变量；三个 DISABLE_* 只是未启用的编译分支。

#### 难点效果怎样形成

宽而有形状的高光来自“球/管代表方向 + 光源半径修正 + D/F/V 尖峰 + 地面凹凸”四层。代表点让镜面方向能落到扩展光源内部，球和管的不同几何决定圆形或条形响应；粗糙度控制微表面尖锐度，凹凸又把连续高光打散成地面纹理。灯体的白色 SDF 只负责让读者看见光源位置，并不参与严格的面光积分。

可验证地关闭 specSph 和 specTube 后，球灯、管灯白色几何及 Lambert 明暗仍然存在，但地面的宽亮反射完全消失；只把 sphereRad、tubeRad 设为接近零，则高光收缩为更接近点光的形状。若保留高光而将 closestPoint 替换为固定光源中心方向，粗糙表面仍会亮，但球/管尺寸对高光轮廓的控制明显退化。

**独特亮点**

面积光高光可以通过“光源形体上最接近反射方向的点”来近似。；光源半径可折算到有效 roughness，形成更宽的 specular lobe。；球灯和管灯作为 SDF 几何渲染，有助于教学和调参。；地面 albedo、noise、bump 与面积光结合后，比纯白材质更容易观察 glossy 变化。；微表面函数分开写，便于替换 D/F/V 各项。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景

**边界与注意**

- 这是面积光近似，不包含完整多重散射、遮挡和严格能量守恒。
- 源码注释也提到 attenuation 还需要完善，场景中的光照衰减比较简化。
- 主要演示地面 glossy，不是复杂多物体 PBR 渲染器。

### #391 Bubble Buckey Balls / 重复 buckyball SDF 场景

- 原站：https://www.shadertoy.com/view/lslSRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/lslSRf-Bubble_Buckey_Balls.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_buckyball_sdf_plausible_shading_deep）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、镜面反射、环境贴图与二次射线、Soft Shadow 与方向可见度步进、光学界面、折射、Fresnel 与全反射、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input cubemap 2；预览 完整可预览

**为什么读它**

Bubble Buckey Balls 是一个重复 buckyball SDF 场景，亮点在“几何对称构造 + 相对完整的材质光照”。它用黄金比例坐标、球 SDF 和线段 SDF 生成球/杆笼状结构，再通过空间重复制造大量泡泡团；材质层使用 roughness、metallic、Fresnel、GGX-like specular、cubemap 环境采样、AO 和软阴影，让粉紫泡泡具有反射和软糖感。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f场景距离(世界点, 时间):
    单元编号 = f向下取整((世界点 + 3) / 6)
    局部点 = f取模(世界点 + 3, 6) - 3
    动画半径 = 0.4 * (0.7 + 0.5 * f正弦(2 * 时间 - 世界点.y + 6281 * f分量和(单元编号)))
    [1] 节点距离 = f九个黄金比例球距离最小值(f绝对值(局部点), 动画半径)
    杆件距离 = f十八条线段距离最小值(f绝对值(局部点), 0.2 * 动画半径)
    笼体结果 = f按较近距离选择材质(节点距离, 杆件距离)
    返回 f按较近距离选择材质(笼体结果, 20 - f长度(世界点))
函数 f主图像(像素坐标):
    f更新相机与灯光(时间, 鼠标)
    相机射线 = f从屏幕坐标生成世界射线(像素坐标, 分辨率)
    [2] 命中 = f光线步进命中(相机射线.起点, 相机射线.方向, f场景距离, 60, 0.001, 50)
    如果 命中.材质编号 > 0:
        命中点 = 相机射线.起点 + 命中.距离 * 相机射线.方向
        法线 = f六次距离查询中心差分法线(命中点)
        材质 = f读取材质参数(命中.材质编号)
        [3] 遮蔽 = f六点环境遮蔽(命中点, 法线)
        三路可见度 = f两路直接光与环境反射软阴影(命中点, 法线, 每路40步)
        [4] 环境色 = f线性插值(f采样立方体0(反射方向), f采样立方体1(反射方向), 材质.粗糙度)
        场景色 = f微表面着色(材质, 法线, 三路可见度, 遮蔽, 环境色)
    否则: 场景色 = (0, 0, 0)
    场景色 = f应用距离衰减雾化伽马对比与色调(场景色, 命中.距离)
    输出颜色 = (场景色, 1)
```

#### 逻辑梳理

1. Image 是唯一 Pass；它读取鼠标、时间和分辨率更新世界空间相机与旋转灯光，iChannel0/1 都是当前帧只读 cubemap，没有反馈状态。
2. 像素先变成以屏幕中心为原点的坐标，再由相机右、上、前基变成世界空间射线；相机位置围绕原点旋转，场景查询始终在世界空间进行。
3. scenedf 把世界点映射到边长 6 的重复单元，用单元编号改变节点半径；局部点经 abs 折到同一对称区域，再比较 9 个球、18 条杆和球形 chamber 的距离与材质 ID。
4. distmarch 最多执行 60 次 scenedf；当 abs(dist)<0.001、累计距离超过传入的 50，或步数耗尽时停止，超过 50 时把材质标为 -1。
5. 命中后才补算 6 次场景距离得到法线，并按 ID 读取节点、chamber 或 bond 的底色、粗糙度和金属度，避免在 marching 内做着色。
6. 非黑材质再计算 6 点 AO、两路直接光和一路环境光；每一路光至多做 40 次软阴影查询，环境反射方向同时采样两张 cubemap 并按粗糙度混合。
7. 最终颜色经过距离衰减、粉紫雾、亮度、伽马、对比度和轻微色调处理；观众看到的“泡泡”来自反射材质包裹的分子骨架，而不是透射光线。

#### 关键算法

1. 对称 buckyball 的球杆距离场。 buckeyballsobj 先令 ap=abs(p)，因此一套黄金比例点和边可镜像到八个象限。节点取 9 个 length(ap-point)-mr 的最小值；杆件取 18 个 segmentdf(ap,a,b,0.2*mr) 的最小值，segmentdf 又把投影参数夹在 [0,1]，所以得到有端点的胶囊杆。一次 scenedf 共评估 9 个球、18 条线段和 1 个 chamber 距离；mr 越大，节点和杆同步变粗，但杆半径始终只有节点的 20%。

2. 有材质载荷的距离步进。 这里接入公共逻辑：SDF 光线步进与几何缓冲，本例的载荷是材质 ID，预算为 60 步、阈值 0.001、最大距离 50。源码先用上次查询的距离推进，再查询新位置；最多仍是 60 次 scenedf。重复和布尔最小值使它适合作为 sphere tracing 近似，但动画半径让场随时间变化，不能把跨帧距离当作静态几何缓存。

3. 命中后的场景查询成本。 calcNormal 是三轴中心差分，共 6 次 scenedf；calcAO 固定 6 次；shadeSurface 对两盏直接光和一次环境反射各可能调用 40 步 calcSoftShadow。因此非黑材质像素的完整调用链最坏为 60+6+6+3*40=192 次 scenedf，再乘每次 28 个基元距离，最坏约 5376 个基元距离评估。若某一路 NdotL<=0，对应 40 次阴影会跳过；黑色 chamber 还会跳过全部光照积分。

4. 粗糙度驱动的微表面与环境反射。 integrateDirLight 用粗糙度平方构造 GGX-like D，用 Schlick 形式 F=F0+(1-F0)(1-costd)^5，再乘 Smith-like G、漫反射和软阴影。integrateEnvLight 沿世界空间反射方向各采一次 iChannel0/1，以 roughness 插值：粗糙度增大时环境轮廓转向第二套预模糊资源。这里没有 refract、透射率或内部路径，“透明泡泡感”实际是粉色金属度、Fresnel 高光和环境反射的材质幻觉。

#### 难点效果怎样形成

第一层是可辨认的骨架：黄金比例节点给出 buckyball 对称性，胶囊线段把离散节点连成笼体；第二层是空间规模，边长 6 的重复和按 cell 变化的半径让单个模型变成呼吸的群体；第三层是表面可信度，节点、杆、chamber 用不同材质 ID 分开粗糙度和金属度；第四层才是观感包装，三路软阴影、AO、双 cubemap 反射和粉紫距离雾共同产生柔软而有深度的环境。

视觉稳定性来自两个约束：abs 对称折叠让镜像节点严格一致，材质 ID 随最近距离一起返回，避免命中后重新猜表面类型。重复边界处的动画半径使用未取模的世界点和 cell 编号，能够让相邻单元不同步，但也意味着模型跨边界时不是连续形变。

可验证删层：删除 integrateEnvLight(surf) 及两次 cubemap 采样后，重复 buckyball、节点/杆区分、两盏直接光、AO、软阴影和粉紫雾都会保留；随视角变化的宽阔环境反射和主要“泡泡糖/镜面”质感会消失，画面更像有色塑料骨架。进一步删掉 buckeyballsobj 中 18 次 segmentdf 后，节点球与所有光照仍在，但分子笼拓扑会解体为离散球簇。

实现边界也很明确：cartesianToPolar 没有调用；材质虽使用 PBR-like 名称，却没有能量守恒、透射或真实透明。软阴影固定步长 0.1 而非距离步进，三路最多 120 次场查询是主要性能压力，也对应作者所说仍需优化。

**独特亮点**

对称结构优先用 abs(p) 折到一个象限，减少代码量。；复杂 SDF 场景应尽早引入 material ID。；分子、网格、骨架类形体可由 sphere + segment 组合。；fantasy 材质也可以借用 PBR 的 roughness/metallic/Fresnel 组织方式。；重复空间加每格轻微半径变化，能快速制造群体动画。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader

**边界与注意**

- 作者也指出需要优化；几何和光照都偏重，移动端压力较大。
- buckyball 点和杆是手写坐标，换拓扑不方便。
- 透明泡泡感主要来自颜色和环境反射，不是真正多层折射。

### #725 Random Subdivision Traversal / 随机细分透光方块 traversal shader

- 原站：https://www.shadertoy.com/view/W3VXWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/W3VXWc-Random_Subdivision_Traversal.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：厚度、背光与次表面散射近似、材质载荷、对象装配与复杂 Map 查询、Quadtree、Octree 与层次格网查询、距离场重复、格元实例化与局部坐标
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

随机细分透光方块 traversal shader。它把 offset grid 中的随机 subdivision cell 挤出成圆角方块，并在 raymarch 时记录 cell 边界、局部尺寸和 id，再叠加 GGX 风格 BRDF、软阴影、AO、假次表面散射和软反射，形成糖果色程序街区。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场几何与材质载荷同步合并
引用 公共逻辑::查询式递归格元与边界感知推进

函数 f细分格场景查询(世界点, 射线方向):
    交错大格编号, 格内点 = f映射到三单位宽交错格(世界点.xz)
    左边界, 右边界 = -格尺寸 / 2, 格尺寸 / 2
    [1] 重复 3 次:
        分割比例 = f正弦随机分割(大格编号, 子格编号, 层号, 时间)
        分割线 = f线性插值(左边界, 右边界, 分割比例)
        子格编号, 左边界, 右边界 = f保留格内点所在的二维象限(...)
    局部尺寸, 局部中心 = 右边界 - 左边界, (左边界 + 右边界) / 2
    高度 = 1.4 * f程序高度(大格编号 + 局部中心) + 0.1
    [2] 方块距离 = f圆角二维盒挤出(局部点, 局部尺寸, 高度)
    方块距离 = f加入圆顶并按随机位删除三个方向的孔洞(方块距离)
    地面距离 = 世界点.y + 1
    命中载荷 = (方块距离, 子格编号, 高度, 局部点, 局部尺寸)
    [3] 格边界距离 = f沿射线求当前细分格的最近出界参数(局部点, 局部尺寸, 射线方向)
    返回 (f最小值(方块距离, 地面距离), 格边界距离, 命中载荷)

函数 f边界约束步进(射线起点, 射线方向):
    行进距离 = 0
    最多循环 96 次:
        场距离, 格边界距离, 命中载荷 = f细分格场景查询(射线起点 + 行进距离 * 射线方向, 射线方向)
        如果 f绝对值(场距离) < 0.001 或 行进距离 > 15: 结束循环
        行进距离 += f最小值(场距离, 格边界距离)
    返回 (f最小值(行进距离, 15), 命中载荷)

函数 f主图像(输出颜色, 像素坐标):
    屏幕坐标 = f鱼眼校正((像素坐标 - 分辨率 / 2) / 分辨率.y)
    相机, 观察点 = f沿程序路径移动(时间)
    [4] 命中 = f边界约束步进(相机, f构造相机射线(屏幕坐标, 相机, 观察点))
    如果 命中.距离 < 15:
        法线 = f六次距离查询法线(命中点)
        光照数据 = f计算双软阴影各48步_遮蔽6点_次表面10点(命中点, 法线)
        [5] 表面颜色 = f共享微表面反射模型(命中.载荷, 法线, 光照数据, 粗糙度0.35)
    否则: 表面颜色 = f天空(射线方向)
    [6] 输出颜色 = f地平雾_太阳散射_反正切映射_伽马校正(表面颜色)
```

#### 逻辑梳理

1. Common 只向 Image 提供 BRDF 函数，不产生纹理；Image 是唯一输出 Pass，没有输入通道和帧间反馈。
2. 世界点先落入宽度为 3 的交错 XZ 大格，随后每层同时沿 X、Z 各切一次，连续 3 层只保留包含当前点的子矩形。
3. 子矩形尺寸、中心和编号决定方块的局部坐标与程序高度，再由圆角挤出、圆顶修整和随机孔洞得到糖果块；地面作为第二个对象取最小距离。
4. 每次 map() 还计算射线到当前子格边界的参数，主追踪用距离场步长和边界步长中较小者推进，确保跨格后重新构造正确的随机细分。
5. 命中后保存的子格编号、高度、局部点和尺寸进入颜色分支；法线、两条软阴影、AO 和十点厚度近似则重新采样同一场景。
6. Common 中的 Schlick Fresnel、GGX 分布和 Smith 几何项塑造塑料高光，暖色子格色、背光、假 SSS 与软反射共同形成半透明糖果感。
7. 地平雾把远处混回天空，太阳方向散射、atan 色调映射和 2.2 伽马校正完成输出。

#### 关键算法

1. 只遍历当前分支的随机细分。 map() 不生成完整四叉树。它从 left=-dim/2、right=dim/2 开始，每轮用时间变化的二维正弦值确定 X、Z 分割线，再由 step(0,q-split) 选择当前点所在侧并更新边界。三轮后理论上形成 2^(2*3)=64 个叶格，但单次查询只访问一条三层路径，因此细分成本固定。idd 按层累加二进制式权重，后续既参与孔洞随机，也成为颜色载荷。

2. 从叶格构造带孔挤出体。 叶格中心把 XZ 坐标归零，hf() 用编号生成高度；sBox() 给出二维圆角盒，opExtrusion() 把它沿 Y 挤出。随后 smax 与球面项修圆顶部，并按 hash33(idd) 在 XY/XZ/YZ 三个方向做差集。平滑最大值和多重差集意味着结果应视为距离估计。命中载荷通过全局 gVal/gP/gDim 暂存，属于距离场几何与材质载荷同步合并所述的全局副作用做法；主追踪结束后立即复制这些值，避免后续法线和阴影查询覆盖它们。

3. 格边界约束不是更大的加速步。 本例采用查询式递归格元与边界感知推进中的限制型协议。gCD=min(abs((gDir.xz*dim-q)/gRd.xz))+.0001 求当前射线离开叶格所需的射线参数，trace() 使用 t += min(d,gCD)。它的作用是把步长限制在当前格有效范围内：若直接使用当前格的 d 穿过边界，下一格可能有更近的不同几何。这个变体接续SDF 光线步进与几何缓冲，最多 96 轮，以 abs(d)<.001 或 t>15 停止；接近轴平行时除法会产生很大值，另一轴通常决定出界距离。

4. 命中后的完整查询预算。 默认开启 SOFT_RELECTIONS 且 SUB==0。成功像素最坏包含主追踪 96 次、中心差分法线 6 次、直射与反射方向软阴影各 48 次、AO 6 次、SSS 10 次，共 214 次 map()。每个 map() 都执行 3 层细分；软阴影也使用 min(d,gCD) 并钳制到 [.005,.25]。SSS 只沿光方向取 10 个递增随机样本并平均 clamp(map/d,0,1)，不是随机游走或体积积分。

5. 共享代码中的微表面 BRDF。 Common 的 getSpec() 使用 D*G*F/(4*NdotV)：F 是 Schlick Fresnel，D=alpha/(pi*b^2) 且 alpha=rough^4，G 是观察与光照两侧 Schlick 几何项乘积。rough=.35 让高光集中但不尖锐；type=0 保留介电漫反射，f0=.16*fresRef^2 在 fresRef=.7 时约为 0.0784。反射方向软阴影 shR 只是环境反射可见性的近似，并没有发射第二条反射求交射线。

6. 颜色与远景收束。 子格随机数驱动橙粉色余弦色板，地面单独压成深灰；直射漫反射、背光、SSS、天空环境项和 BRDF 高光先在线性空间相加。smoothstep(.4,1,t/FAR) 只在远距离混入天空，随后太阳方向八次幂形成亮斑，atan(col*2) 压缩亮部，再做 1/2.2 幂输出。

#### 难点效果怎样形成

- 不规则街区 = 交错大格 + 三层二维随机切分 + 编号高度。 删除三层切分、直接使用初始 3×3 格后，相机和材质仍工作，但所有方块会变成同尺寸规则街区，随机密度层次消失。
- 可靠穿格 = 当前叶格距离 + 射线到叶格边界距离。 把 t += min(d,gCD) 替换为 t += d 后，格内方块公式仍存在，但射线可能用旧格的距离跨过边界并漏掉新格的小块或孔洞，边界闪烁和穿透风险上升。
- 糖果质感 = 暖色编号 + GGX 高光 + 假 SSS + 反射方向遮蔽。 删除十点 subsurface() 后几何、颜色和镜面仍保留，但逆光边缘的暖透感消失；删除 shR 后仍有高光，却失去反射在遮挡区的软变化。
- 洞口细节 = 三方向随机差集 + 圆顶修整。 关闭 DISPLAY_HOLES 后细分尺度和高度完全保留，方块会退化为完整圆角实体，画面复杂度明显下降但追踪更稳定。

**独特亮点**

对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。；把 BRDF 函数放在 common.glsl，能让主图像 pass 更集中在几何 traversal。；顶部挖槽不需要布尔网格，直接在当前 cell 局部坐标里叠加另一个 sBox() 差集即可。；假 SSS 可以通过沿光线/法线/视线方向采样少量距离场获得“半透明”错觉。；与 Cubic Dispersal 一起看，能学习同一类 subdivision idea 在形态生成和材质表现上的两种侧重点。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例

**边界与注意**

- 代码体量大，含多套 hash、SSS 和反射开关，直接复用前需要先固定宏配置。
- 假 SSS 只是视觉近似，不能代表真实体积散射。
- 当前预览完整，但没有对宏 DISPLAY_HOLES、SOFT_RELECTIONS、SUB 的不同组合做截图对比。
