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

本章学习目标：理解 D/G/F、roughness、metallic、能量守恒和 IBL。

## 本章技术分布

- Shader 数量：12
- 难度范围：3-5
- 角色结构：参考 5，核心 2，教程 2，进阶 2，封顶 1
- 预览能力：完整可预览 11，视觉可预览 1
- 整理质量：初次深读 12，二次复查 9，二次审计候选 10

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

### 当前代码阅读 两 pass：Buffer A 保存交互状态，Image 负责画 UI、课件图和 3D 物体。Buffer A 用前几个像素存 menuId、metal、roughness、baseColor、focus、旋转等状态，并读取 keyboard/mouse 输入更新它们。 Image 代码分三层： - UI/课件层：TextSDF、Diagram、MenuText、DrawMenuControls 用 SDF 字体、圆、矩形、箭头画文字菜单和右侧示意图。 - 几何层：Scene 用 sphere、torus、box、disc、cylinder 等 SDF 组合出一个带切片/底座的展示物体；CastRay、SceneNormal、SceneAO 做 raymarch、法线和环境遮蔽。 - PBR 层：VisibilityTerm、DistributionTerm、FresnelTerm 分别对应 microfacet 的 V/D/F；SHIrradiance 和 EnvBRDFApprox 做环境漫反射和镜面近似，cubemap 输入提供环境反射。 截图当前选中 Surface，因此右侧文字解释 Snell's law，左侧有 metal、dielectric、roughness 和 base color 控件。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：教程样本。 学习说明： 一个完整的 P…

**独特亮点**

用极少 buffer 像素保存 UI 状态，可以在 Shadertoy 中做交互应用。；SDF 字体/按钮/滑块让 shader 自己成为完整课件界面。；PBR 公式拆成 D/V/F/IBL 函数，便于教学和调参。；同一 shader 同时画 2D 图解和 3D 物体，适合技术演示。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#310 Area lights / raymarched 场景中的面积光和 glossy refl...、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景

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

### 当前代码阅读 代码结构为 multi-buffer feedback renderer，复杂度为 high。它不是为了反馈动画，而是用多个 buffer 缓存相机状态、漫反射 SH、环境贴图投影、specular prefilter atlas 和 BRDF LUT。 主要技术归类应收敛为：PBR、image based lighting、spherical harmonics diffuse irradiance、GGX importance sampling、split-sum specular IBL、BRDF integration LUT、environment prefiltering、triplanar normal detail、SDF/raymarched sphere scene。 - GLSL 行数：1433 - GLSL 字节数：50788 - 主要函数名：ACESFilm, BRDF, distanceToScene, distribution, distributionAnisotropic, dot_c, fresnel, fresnelSchlickRoughness, gamma, geometry, getAlbedo, getBRDFIntegrationMap, getDetailExtrusion, getDetailNormal, getEnvironment, getIndex, getIrradiance, getLightPosition, getLightSDF, getMetalness, getNormal, getPreFilteredColour,…

**独特亮点**

把 diffuse IBL 和 specular IBL 预计算拆进独立 buffer，可避免 Image pass 每帧重复昂贵积分。；spherical harmonics 适合缓存低频漫反射环境光；prefilter atlas + BRDF LUT 适合缓存不同 roughness 下的高频镜面反射。；BufferB 同时保存 equirectangular environment map 和 SH 数据，BufferC 再基于它生成 specular 数据，是一个清晰的多 pass 数据依赖示例。；在 Shadertoy 里可以用少量像素存全局矩阵/状态，用整张 buffer 的其他区域存 atlas 或 LUT。；三平面贴图和细节法线能让简单球体具备材质层次，适合做材质教学和 debug。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例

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

### 当前代码阅读 代码结构为 Buffer A 渲染线性颜色和深度 + Image 景深/gamma，复杂度为 high。Buffer A 中 tr 生成每个方格内的 2D Truchet SDF，m 把 2D 图案 extrude 成 3D tile，raymarch 时用 cell boundary trick 限制步长，命中后用 Cook-Torrance/GGX 风格 BRDF 着色。 主要技术归类为：2D Truchet SDF generation、extrusion SDF、cell boundary traversal、raymarching, tri-planar texturing、GGX/Cook-Torrance BRDF、metal/dielectric material split、soft shadow、ambient occlusion、depth of field postprocess。 - GLSL 行数：962 - GLSL 字节数：31424 - 主要函数名：tr, m, opExtrusion, tex3D, softShadow, calcAO, nr, D_GGX, G_Smith, BRDF, DpthFld, mainImage - bufferReads: 0 - textureSamples: 3 - loops: 5 - noiseMentions: 5 - raymarchMentions: 1 - sdfMentions: 3 - lightingMentions: 32 - derivativeMentions: 2 Pass 结构如下： | Pa…

**独特亮点**

先设计 2D SDF pattern，再用 opExtrusion 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。；对 grid/cell 场景用到下一 cell boundary 的距离限制步长，可以减少无效 raymarch。；每个子形状保留独立 ID，可同时驱动高度、颜色、roughness、metalness 和孔洞。；tri-planar texture 适合程序 extruded 几何，不需要为每个 tile 设计 UV。；Buffer A 把深度写到 alpha，Image pass 再做 DOF，是清晰的渲染/后处理分层。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验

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

### 当前代码阅读 这是 Image + Buffer A + Buffer B。Buffer A 存滑杆状态并绘制 UI，滑杆控制 roughness、sky color、额外分析灯等参数。Buffer B 生成 roughness map：用噪声、scratch line、triplanar scratch 和类似 3D 噪声切片的方式产出材质表面变化。 Image pass 只渲染一个 SDF 球，但材质系统很完整。PBR_Equation 实现 IBL/ABL 共用的 Cook-Torrance 型方程，金属 Fresnel 用复折射率 F_ALU_N/F_ALU_K，dielectric 用 Schlick。因为 Shadertoy cubemap 没有可直接控制的模糊 mipmap，PBR_visitSamples 用 5 个随机样本和 15 个固定样本做 importance sampling，再在锐利/模糊 cubemap 间混合并做 HDR remap。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。 学习说明： 一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel…

**独特亮点**

没有预滤波 cubemap 时，可用 importance sampling 近似粗糙反射。；材质控制 UI 可以单独放在 buffer，并用第一个像素持久化滑杆值。；roughness 不只是标量，和 triplanar scratch/noise 结合后材质可信度会明显提升。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer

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

### 当前代码阅读 scene 只包含 plane 和 sphere，traceRay 做 sphere tracing，normal 用差分估算法线，shadow 做软阴影。真正的重点是 BRDF：D_GGX、V_SmithGGXCorrelated、F_Schlick 组成 Cook-Torrance specular；Fd_Burley 是 Disney/Burley diffuse；Irradiance_SphericalHarmonics 提供 SH 间接光；PrefilteredDFG_Karis 是移动端常用的 DFG 近似。 render 根据 material id 给地面和球不同 baseColor/roughness/metallic，再计算 direct light、indirect diffuse、近似反射、ACES tone mapping、sRGB output 和指数距离雾。它是非常紧凑的“从 SDF 几何到 PBR 输出”的参考实现。 ### 教学拆解建议 - 标签建议：PBR、SDF、GGX、Smith visibility、Schlick Fresnel、Burley diffuse、Karis DFG、ACES。 - 教学中应保留“场景简单但管线完整”的定位。 - 可补一个对照练习：把 roughness/metallic/baseColor 分别改动，观察 direct 与 indirect 项的变化。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：SDF 基元、布尔组合与 Raymar…

**独特亮点**

复杂 PBR 可以先在最简单的 sphere/plane 场景里验证，不必一开始做复杂模型。；BRDF 函数应拆成 D、V、F、diffuse、indirect、tone map，方便替换和调参。；对 AI 学习而言，这是“材质方程结构”比“画面图案”更重要的条目。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer、#310 Area lights / raymarched 场景中的面积光和 glossy refl...、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...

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

### 当前代码阅读 多 pass。Common 里定义大量 SDF primitive、材质 id、表盘/指针/表链/铅笔/桌面的距离场和材质属性。map 里先放 table，再按是否在 watch/pencil bounding 区域内细化求距离，避免每次都评估所有细节。表链由沿 z 分布的 torus 交替组成，怀表由圆柱、torus、指针、刻度和玻璃层组合。 Image pass 做 PBR/IBL。lighting 使用 FresnelSchlickRoughness、metallic/roughness、diffuse irradiance、prefiltered specular 和 BRDF LUT。Buffer B 预计算 BRDF integration map，Buffer A 负责表盘纹理/文字等辅助贴图。作者也说明环境贴图不是严格预过滤 HDR，只是用 cubemap lod 做近似。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：综合案例。 学习说明： 一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真…

**独特亮点**

复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。；SDF map 中用 bounding/条件开关可减少无关细节评估。；PBR IBL 的基本结构是 diffuse irradiance + prefiltered specular + BRDF integration。；玻璃可以单独 raycast 一层，再用 Fresnel 与环境反射混合。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer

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

### 当前代码阅读 单 Image pass，使用两张 texture 作为地面和球体材质。PIXEL_SAMPLES 默认为 8，每个像素循环多次，随机更新 camera、场景和采样点，从而同时模拟抗锯齿、景深和运动模糊。 场景由两个 sphere light、一个普通球体和一个 ground plane 组成。raySceneIntersection 负责求光源、球和地面的最近交点。表面着色通过 calcLightOnSurface 完成：对每个球形光源做 solid angle 采样，再用 evalBRDF 中的 Torrance-Sparrow / GGX 风格项计算直接光。 体积部分在 Radiance 内完成。对每个球形光源，sampleEquiAngular 根据 ray 和 light position 选择一个更适合点光/小球光附近散射的采样距离，随后在该粒子点调用 calcLightOnParticle，乘以 VOLUME_SCAATTERING / particlePdf 加入结果。它没有做多次散射或真实参与介质积分，而是示范单次散射估计。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：法线、阴影、AO 与基础光照、相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度。难度 4，定位：进阶样本。 学习说明： Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRD…

**独特亮点**

对点光/小球光附近的体积散射，equiangular sampling 往往比均匀距离采样更有效。；表面光照和体积散射可以在同一个 Radiance 函数里分开估计后相加。；用每像素多 sample 同时承担 AA、DoF、motion blur 和随机采样。；球形光源直接按 solid angle 采样，可减少小光源噪点。；体积 demo 可以先从 homogeneous media 开始，再扩展到密度场。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件

**边界与注意**

- 只有单次散射，没有多次散射、吸收颜色或空间变化密度。
- 采样噪声明显，提高质量需要增加 PIXEL_SAMPLES。
- 代码偏渲染方程教学，不是通用生产体积雾框架。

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

### 当前代码阅读 单 Image pass，无外部输入。源码开头提供一组功能开关：primary ray 数、specular importance sampling、DOF、motion blur、bounce 数、soft-min 算法、调色方案、AO/阴影 debug 等。默认 RAY_COUNT=1、g_cBounce=3，importance sampling、DOF 和 motion blur 关闭。 几何由 SdfBlobby 生成：三颗随时间振荡的 sphere 通过 SdfSoftMin 软融合，材质分别偏绿、蓝、红。PosWrap 把 xy 空间按 g_sRepeat=800 重复，并对非中心 cell 做 hash 偏移；DSCellEdge 估计到 cell 边界的距离，FIntersectScene 用 min(sdf.m_s, dSEdge+sEdgeSlop) 前进，减少跨 cell 漏检。地面和高度上限通过额外距离惩罚约束。 光照部分包括 GGX specular、Fresnel、soft shadow / cone trace AO、天空雾和多 bounce 镜面反射。RgbIntersectScene 对每条光线最多追踪 3 次反弹；mainImage 生成 AA/IS/DOF/MB 随机数，设置固定相机，调用 RgbIntersectScene，最后做 tonemap、vignette 和少量噪声抑制 banding。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | I…

**独特亮点**

Soft-min 不只融合距离，也可以同步插值材质，适合做多色 metaball。；重复 cell 场景 raymarch 时，用 cell edge distance 限制步长可以降低穿过边界的风险。；即使不开完整路径追踪，少量镜面 bounce + fog 也能显著提高空间感。；开关式配置区适合作为实验 shader 模板，便于比较 DOF、motion blur、IS、debug display。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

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

### 当前代码阅读 这是单 pass 传统 ray tracer，不是 SDF raymarch。源码定义 Material、Light、Inter，并提供 sphere/plane intersection。shadeCookTorrance 实现 Beckmann roughness、geometric attenuation、Schlick Fresnel 和 diffuse/specular density 混合。场景由三组 5x5 球组成：地面球改变 roughness/density；蓝墙方向的一组开启 reflection；橙墙方向的一组开启 refraction；中心大球同时反射和折射。 raytraceRay 找最近 plane/sphere 并做硬阴影；raytrace 在命中材质允许时最多追加 3 层 reflection 或 refraction，把递归贡献按 1-density 衰减累积。相机绕场景旋转，鼠标可改角度。它适合归入“传统光线追踪/BRDF 教学”，与后来的 IBL/PBR shader 不同。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。 学习说明： 一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。 学习要点： - 这条是传统 ra…

**独特亮点**

材质教学场景适合用参数网格：横纵轴分别变化 roughness 和 density。；Cook-Torrance 的 specular 项由 Fresnel、geometry、normal distribution 三部分构成。；即使没有 BVH，少量 sphere/plane 的传统 ray tracing 也足够做 BRDF 对比。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件

**边界与注意**

- 场景复杂度固定，没有加速结构，扩展到大量物体会很慢。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #310 Area lights / raymarched 场景中的面积光和 glossy refl...

- 原站：https://www.shadertoy.com/view/ldfGWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldfGWs-Area_lights.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_karis_area_lights_gloss_deep）
- 技术标签：Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个 raymarched 场景中的面积光和 glossy reflection 近似示例。它把球灯和管灯作为 SDF 几何渲染出来，同时在地面材质上用 Karis 风格微表面近似计算宽高光：球光/管光先找光源形体上接近反射方向的点，再把光源尺寸折算进有效粗糙度，形成比点光更宽、更柔的反射。 在学习地图里，它是“点光源之后怎么理解面积光”的案例。它不完整模拟全局照明，但很好地展示了面积光大小、粗糙度、Fresnel、normal、albedo 如何共同影响地面高光。

**做法拆解**

### 当前代码阅读 面积光核心由三个微表面函数组成。specTrowbridgeReitz 是 GGX/Trowbridge-Reitz 法线分布项，visSchlickSmithMod 是 Schlick-Smith 可见性近似，fresSchlickSmith 是 Schlick Fresnel： sphereLight 的关键是找球形光源上最接近反射射线的点。它先从表面点指向球心得到 L，再用反射方向 r 计算球心到反射射线的最近点，然后按球半径 clamp： 这样高光方向会落在球面上，而不是固定指向球心。随后 alphaPrime = sphereRad / (distL * 2.0) + alpha 把光源角半径并入粗糙度，让面积越大的光源产生越宽的高光。 tubeLight 做类似事情，但光源是从 tubeStart 到 tubeEnd 的线段加半径。代码先估算 tube 对法线方向的 NoL，再在线段上找最接近反射射线的点，并按 tube 半径修正到管状光源表面。它比 sphere light 更复杂，因为需要处理线段方向、端点距离和投影参数 t。 areaLights 函数把光照应用到地面材质上。iChannel0 提供 albedo 和 bump，iChannel1 提供多频 noise，粗糙度由 albedo 亮度估算： 它不是严谨材质模型，而是让贴图明暗影响 glossy 程度。最终颜色是 Lambert 漫反射 albedo * 0.3183 * (NdotLSphere + NdotLTube) 加上两个面积光 specular。 几何部分是简单 SDF raymarch。map 返回地…

**独特亮点**

面积光高光可以通过“光源形体上最接近反射方向的点”来近似。；光源半径可折算到有效 roughness，形成更宽的 specular lobe。；球灯和管灯作为 SDF 几何渲染，有助于教学和调参。；地面 albedo、noise、bump 与面积光结合后，比纯白材质更容易观察 glossy 变化。；微表面函数分开写，便于替换 D/F/V 各项。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本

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

### 当前代码阅读 这是 single image pass，依赖两套 cubemap，用于环境反射和不同粗糙度的环境光。代码不是简单 Lambert，而写了较完整的 BRDF 近似。 - GLSL 行数：609 - GLSL 字节数：18389 - 主要函数名：buckeyballsobj, segmentdf, spheredf, chamberobj, scenedf, distmarch, calcNormal, calcAO, calcSoftShadow, material, integrateDirLight, integrateEnvLight, shadeSurface - 关键技术：SDF sphere/segment、golden ratio buckyball 坐标、空间重复、材质 ID、GGX-like specular、Fresnel、environment lighting、AO/soft shadow ### buckyball 几何 buckeyballsobj(p, mr) 用黄金比例相关坐标手写出一组顶点。代码先对位置取 abs(p)，利用八象限对称减少显式点数量。球体由 spheredf(ap - point, mr) 生成；杆件由 segmentdf(ap, a, b, br) 生成。 返回值是 vec2(distance, materialId)，球和杆使用不同材质 ID。这样场景不是只知道“离表面多远”，还知道命中的是泡泡球还是连接杆。 ### 重复空间和动画半径 scenedf 把空间平移后按 6 单位重复：mod(mp, vec3(6)) - vec3(3)。每个…

**独特亮点**

对称结构优先用 abs(p) 折到一个象限，减少代码量。；复杂 SDF 场景应尽早引入 material ID。；分子、网格、骨架类形体可由 sphere + segment 组合。；fantasy 材质也可以借用 PBR 的 roughness/metallic/Fresnel 组织方式。；重复空间加每格轻微半径变化，能快速制造群体动画。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件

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

### 当前代码阅读 这是 image + common 双 pass。common.glsl 放 BRDF 辅助函数，image.glsl 放随机细分 traversal、SDF、raymarch 和 shading。 关键路径： - common.glsl 的 GGX_Schlick()、G_Smith()、getSpec()、getDiff() 实现简化 microfacet BRDF，用 Fresnel-Schlick、GGX NDF 和 Smith geometry term 组织高光。 - map(vec3 p) 是核心：先把 p.xz 放进 offset grid，然后在每个 grid cell 内做多轮随机 split，维护 left/right/dim/idd，求出当前点对应的 subdivision cell。 - sBox()、opExtrusion() 把当前 subdivision cell 变成挤出的 rounded box，并支持 DISPLAY_HOLES 在顶部挖槽。 - trace() 不是只用普通 sphere tracing；它保存 gDir/gCD/gP/gDim/gVal 等全局状态，把 ray 到 cell wall 的距离纳入步进，减少穿越大量 cell 时的浪费。 - softShadow()、cao()、subsurface() 通过二次采样距离场估算阴影、环境遮蔽和假次表面散射。 - mainImage() 沿路径移动相机，命中后用 cell id 生成颜色，再组合 sky、sun diffuse、soft reflection、BRDF specular、bo…

**独特亮点**

对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。；把 BRDF 函数放在 common.glsl，能让主图像 pass 更集中在几何 traversal。；顶部挖槽不需要布尔网格，直接在当前 cell 局部坐标里叠加另一个 sBox() 差集即可。；假 SSS 可以通过沿光线/法线/视线方向采样少量距离场获得“半透明”错觉。；与 Cubic Dispersal 一起看，能学习同一类 subdivision idea 在形态生成和材质表现上的两种侧重点。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验

**边界与注意**

- 代码体量大，含多套 hash、SSS 和反射开关，直接复用前需要先固定宏配置。
- 假 SSS 只是视觉近似，不能代表真实体积散射。
- 当前预览完整，但没有对宏 DISPLAY_HOLES、SOFT_RELECTIONS、SUB 的不同组合做截图对比。
