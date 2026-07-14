# 3.3 PBR、BRDF、粗糙度与金属度

[返回教学手册目录](../说明.md)

所属阶段：材质与画面可信度：光照、透明、PBR 与后处理

理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。

## 学习定位

### 要掌握的概念

- BRDF
- GGX
- D/G/F
- roughness
- metallic
- IBL

### 练习目标

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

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
| #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | 已深读，已有二次复查记录（reviewed_visual_and_code_mis_direct_lighting） | Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF… | [doc](../../../01-深读源文档/逐篇分析/4sSXWt-Direct_Light_using_MIS.md) |
| #230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_disney_brdf_path_tracer） | Path Tracing (Disney BRDF) 是一个教育向 PBR 路径追踪 shader。它用 SDF 写出一组重复球体和平面，再给每个球分配不同 albedo、metallic、roughness 和 emissive 参数。… | [doc](../../../01-深读源文档/逐篇分析/cll3R4-Path_Tracing_Disney_BRDF_.md) |
| #121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | 已深读，已有二次复查记录（reviewed_visual_and_code_spectral_path_tracer） | 一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、玻璃/酒液介质、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程，是学习“透明材质为什么需要按波长追踪”的重点案… | [doc](../../../01-深读源文档/逐篇分析/4s3cRr-Spectral_Path_Tracer_Test.md) |
| #259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader | 已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing_visual_only） | Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BS… | [doc](../../../01-深读源文档/逐篇分析/Dtl3WS-Path_Tracing_Disney_BSDF_.md) |
| #408 Veach 1997 Fig 9.4 / MIS 教学实验 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mis_teaching_sample） | Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampl… | [doc](../../../01-深读源文档/逐篇分析/lsV3zV-Veach_1997_Fig_9.4.md) |
| #98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing） | Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型… | [doc](../../../01-深读源文档/逐篇分析/4lfcDr-Path_tracing_cornellbox_with_MIS.md) |

### 横向比较顺序

- 多 Pass 管线、反馈 Buffer 与时间累积：7 个。先读 #28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 相机射线与解析几何求交：5 个。先读 #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer、#98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader、#188 Simple path tracer / 教学型单 pass path tracer，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- SDF 基元、布尔组合与 Raymarching：4 个。先读 #893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#310 Area lights / raymarched 场景中的面积光和 glossy refl...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- Shader 内应用、小游戏、GUI 与文字系统：2 个。先读 #156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验，比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。
- 水体与海面：1 个。先读 #245 RiverScape / 水体峡湾 progressive path tracer，比较高度来源、求交方式、法线差分、远近 LOD、雾和水色/地表材质如何共同成立。

本章学习目标：理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。

## 本章技术分布

- Shader 数量：21
- 难度范围：3-5
- 角色结构：参考 13，进阶 4，教程 2，封顶 1，核心 1
- 预览能力：完整可预览 16，视觉可预览 5
- 整理质量：初次深读 21，二次复查 20，二次审计候选 19

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/渲染与材质/反射_折射_Fresnel | 20 |
| 技术实现/渲染与材质/PBR_BRDF | 20 |
| 技术实现/几何生成/SDF_Raymarching | 19 |
| 技术实现/渲染与材质/路径追踪 | 17 |
| 技术实现/运行能力/可完整预览 | 16 |
| 技术实现/后处理/色调映射 | 15 |
| 技术实现/渲染与材质/法线_阴影_AO | 14 |
| 技术实现/状态与模拟/多 Pass 管线 | 13 |
| 技术实现/状态与模拟/反馈 Buffer | 12 |
| 技术实现/音视频与输入/纹理采样 | 11 |
| 技术实现/运行能力/依赖外部媒体 | 11 |
| 技术实现/状态与模拟/时间累积 | 11 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 多 Pass 管线、反馈 Buffer 与时间累积（7）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/后处理/色调映射、技术实现/渲染与材质/反射_折射_Fresnel、技术实现/渲染与材质/路径追踪。 本章目标仍然是：理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas... | 5 | 参考 | 把 diffuse IBL 和 specular IBL 预计算拆进独立 buffer，可避免 Image pass 每帧重复昂贵积分。；spherical harmonics … |
| #230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader | 5 | 参考 | 用 SDF 提供轻量可求交场景，再把主要复杂度放在材质和采样策略上。；把 BRDF 采样函数设计成“返回贡献 + pdf”，方便 path tracer 用统一的 through… |
| #121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | 5 | 参考 | 光谱渲染可先按波长追踪标量能量，再通过 CIE observer 转回 XYZ/sRGB。；交互相机和累积计数适合放到独立 Buffer，渲染 pass 只读取状态。；玻璃色散可… |
| #259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader | 5 | 参考 | 把 BSDF 公式、SDF 场景、pathtrace loop、累积 buffer 和 tonemapping 分 pass/模块管理，复杂度会低很多。；透明材质需要维护 ref… |
| #408 Veach 1997 Fig 9.4 / MIS 教学实验 shader | 5 | 参考 | 用单像素状态 buffer 管理采样模式，比把 UI 状态塞进主渲染 pass 更清晰。；同一场景同时实现 sample_light()、sample_brdf()、light_… |
| #608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩 | 5 | 参考 | Shadertoy buffer 的前几个像素可以保存相机状态、累积起点等小型持久状态。；MIS 结构要把 light sampling PDF 和 BSDF PDF 都写清楚，… |

### 相机射线与解析几何求交（5）

合并读法：这一组先把相机射线和解析命中公式读清楚。解析求交通常没有步进误差，适合球、盒、平面、圆柱和简单二次曲面。 共享技术主要是 技术实现/几何生成/解析几何求交、技术实现/渲染与材质/路径追踪、技术实现/运行能力/可完整预览。 本章目标仍然是：理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | 5 | 参考 | 用屏幕分区同时渲染多个算法版本，是讲解采样策略差异的好方式。；做光源采样时要明确 PDF 的测度：面积 PDF 和立体角 PDF 不能直接混用。；MIS 权重只在两种策略都可能生… |
| #98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | 4 | 进阶 | 用 Cornell Box 做 path tracing 教学时，先手写 plane / box / light 求交，能避免场景加载和 BVH 分散注意力。；在每个 bounc… |
| #188 Simple path tracer / 教学型单 pass path tracer | 4 | 进阶 | 用左右分屏展示算法开关，是解释渲染技术差异的有效方式。；Direct light sampling 可在漫反射 bounce 上显著降低小光源场景的噪声。；用 inout see… |
| #134 GLSL smallpt / GLSL 版 smallpt path tracer | 4 | 进阶 | 用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。；自反馈 buffer 的 alpha 可保存累计样本… |
| #955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer | 4 | 进阶 | 材质教学场景适合用参数网格：横纵轴分别变化 roughness 和 density。；Cook-Torrance 的 specular 项由 Fresnel、geometry、n… |

### SDF 基元、布尔组合与 Raymarching（4）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/渲染与材质/反射_折射_Fresnel。 本章目标仍然是：理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例 | 4 | 参考 | 复杂 PBR 可以先在最简单的 sphere/plane 场景里验证，不必一开始做复杂模型。；BRDF 函数应拆成 D、V、F、diffuse、indirect、tone map… |
| #375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader | 5 | 封顶 | 复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。；SDF map 中用 bounding/条件开关可减少无… |
| #310 Area lights / raymarched 场景中的面积光和 glossy refl... | 3 | 教程 | 面积光高光可以通过“光源形体上最接近反射方向的点”来近似。；光源半径可折算到有效 roughness，形成更宽的 specular lobe。；球灯和管灯作为 SDF 几何渲染，… |
| #474 Geomechanical / 工程化的距离场六边形柱阵 | 4 | 参考 | 把 camera、trace、material、postprocess 分层，是复杂单 pass shader 可维护的关键。；圆角六边形柱体适合构造蜂窝、机械地貌和 sci-f… |

### Shader 内应用、小游戏、GUI 与文字系统（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/反射_折射_Fresnel、技术实现/渲染与材质/路径追踪。 本章目标仍然是：理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | 3 | 教程 | 用极少 buffer 像素保存 UI 状态，可以在 Shadertoy 中做交互应用。；SDF 字体/按钮/滑块让 shader 自己成为完整课件界面。；PBR 公式拆成 D/V… |
| #298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验 | 5 | 参考 | 没有预滤波 cubemap 时，可用 importance sampling 近似粗糙反射。；材质控制 UI 可以单独放在 buffer，并用第一个像素持久化滑杆值。；rough… |

## 案例详解

### #156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件

- 原站：https://www.shadertoy.com/view/4sSfzK
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sSfzK-_SH17C_Physically_Based_Shading.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：3 / 教程，优先级 100
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pbr_courseware）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、Cubemap、键盘、鼠标、纹理采样、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 2，cubemap 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、Fresnel、geometry 等章节，观察 metal/roughness/base color 等参数如何改变材质。适合学习 shader 内 GUI、状态保存和实时 PBR 教学可视化。

**做法拆解**

### 当前代码阅读 两 pass：Buffer A 保存交互状态，Image 负责画 UI、课件图和 3D 物体。Buffer A 用前几个像素存 menuId、metal、roughness、baseColor、focus、旋转等状态，并读取 keyboard/mouse 输入更新它们。 Image 代码分三层： - UI/课件层：TextSDF、Diagram、MenuText、DrawMenuControls 用 SDF 字体、圆、矩形、箭头画文字菜单和右侧示意图。 - 几何层：Scene 用 sphere、torus、box、disc、cylinder 等 SDF 组合出一个带切片/底座的展示物体；CastRay、SceneNormal、SceneAO 做 raymarch、法线和环境遮蔽。 - PBR 层：VisibilityTerm、DistributionTerm、FresnelTerm 分别对应 microfacet 的 V/D/F；SHIrradiance 和 EnvBRDFApprox 做环境漫反射和镜面近似，cubemap 输入提供环境反射。 截图当前选中 Surface，因此右侧文字解释 Snell's law，左侧有 metal、dielectric、roughness 和 base color 控件。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：教程样本。 学习说明： 一个完整的 P…

**独特亮点**

用极少 buffer 像素保存 UI 状态，可以在 Shadertoy 中做交互应用。；SDF 字体/按钮/滑块让 shader 自己成为完整课件界面。；PBR 公式拆成 D/V/F/IBL 函数，便于教学和调参。；同一 shader 同时画 2D 图解和 3D 物体，适合技术演示。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验

**边界与注意**

- UI 和渲染逻辑耦合在一个大文件中，复用前需要拆分。
- PBR 是实时近似和教学实现，不是离线路径追踪基准。
- 本地自动截图只捕捉默认状态，未覆盖所有菜单交互分支。

### #28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...

- 原站：https://www.shadertoy.com/view/3tlBW7
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tlBW7-PBR_IBL.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、鼠标、纹理采样、抗锯齿
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 9，cubemap 1，texture 1；预览 完整可预览

**为什么读它**

PBR + IBL 是一个在 Shadertoy 中实现完整 PBR/image-based lighting 管线的材质实验。它用 BufferB 预计算 diffuse spherical harmonics，用 BufferC 预计算 specular prefiltered environment maps 和 BRDF integration LUT，再在 Image pass 中渲染一组不同材质球。知识库里应把它作为“如何在 shader toy 环境里拆分 PBR 预计算 pass”的高价值工程案例。

**做法拆解**

### 当前代码阅读 代码结构为 multi-buffer feedback renderer，复杂度为 high。它不是为了反馈动画，而是用多个 buffer 缓存相机状态、漫反射 SH、环境贴图投影、specular prefilter atlas 和 BRDF LUT。 主要技术归类应收敛为：PBR、image based lighting、spherical harmonics diffuse irradiance、GGX importance sampling、split-sum specular IBL、BRDF integration LUT、environment prefiltering、triplanar normal detail、SDF/raymarched sphere scene。 - GLSL 行数：1433 - GLSL 字节数：50788 - 主要函数名：ACESFilm, BRDF, distanceToScene, distribution, distributionAnisotropic, dot_c, fresnel, fresnelSchlickRoughness, gamma, geometry, getAlbedo, getBRDFIntegrationMap, getDetailExtrusion, getDetailNormal, getEnvironment, getIndex, getIrradiance, getLightPosition, getLightSDF, getMetalness, getNormal, getPreFilteredColour,…

**独特亮点**

把 diffuse IBL 和 specular IBL 预计算拆进独立 buffer，可避免 Image pass 每帧重复昂贵积分。；spherical harmonics 适合缓存低频漫反射环境光；prefilter atlas + BRDF LUT 适合缓存不同 roughness 下的高频镜面反射。；BufferB 同时保存 equirectangular environment map 和 SH 数据，BufferC 再基于它生成 specular 数据，是一个清晰的多 pass 数据依赖示例。；在 Shadertoy 里可以用少量像素存全局矩阵/状态，用整张 buffer 的其他区域存 atlas 或 LUT。；三平面贴图和细节法线能让简单球体具备材质层次，适合做材质教学和 debug。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验

**边界与注意**

- 作者注释提到 Shadertoy cubemap 不是 HDR，漫反射 irradiance 可能偏暗，因此代码中有人工强度补偿。
- BufferC 使用 texture atlas 存不同 roughness 的预滤波图，分辨率变化或 atlas 边界可能产生 seam artifacts。
- 这是教学/实验型 PBR 管线，不等同于完整引擎 renderer；迁移时应优先复用算法结构，而不是逐行照搬 Shadertoy buffer 布局。

### #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer

- 原站：https://www.shadertoy.com/view/4sSXWt
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sSXWt-Direct_Light_using_MIS.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mis_direct_lighting）
- 技术标签：相机射线与解析几何求交、读 ShaderToy 工程、拆函数与调试、解析几何求交、SDF_Raymarching、鼠标、Blur_Gaussian_Bokeh、色调映射、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF、一致性权重、球形面积光采样和直接光估计器的样本，而不是作为追求成片画质的渲染场景。

**做法拆解**

### Pass 与数据流 这是直接光 MIS 的锚点案例：它不是多 bounce path tracer，而是单次命中表面后的 direct lighting estimator 对照。Simple path tracer 只证明主动采样光源能降噪，Path tracing cornellbox with MIS 把 MIS 放进 path tracer bounce；本例最集中地拆开三种估计器：BSDF sampling、light sampling、BSDF+light MIS。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 数据流可以分成八层： 1. Sampling switches：PIXEL_SAMPLES=2、LIGHT_SAMPLES=2、BSDF_SAMPLES=2，当前启用 IMPORTANCE_SAMPLE_LIGHT_SOURCE、SAMPLE_LIGHT_SOLIDANGLE、SHADOWS、SHOW_TEXT。 2. Screen strategy：initSamplingTechnique() 根据鼠标和像素 x 选择 SAMPLING_BSDF、SAMPLING_LIGHT_AND_BSDF_MIS、SAMPLING_LIGHT 或分隔线。无鼠标时 split1=0, split2=iResolution.x，默认全屏走 MIS；三栏对照需要鼠标位置参与分割。 3. Scene setup：initScene(…

**独特亮点**

用屏幕分区同时渲染多个算法版本，是讲解采样策略差异的好方式。；做光源采样时要明确 PDF 的测度：面积 PDF 和立体角 PDF 不能直接混用。；MIS 权重只在两种策略都可能生成同一条路径时使用；代码中 sampleBSDF 和 sampleLight 分别补对方 PDF。；多光源可先按近似贡献构建 CDF，再在单个光源内部做几何采样。；文字 overlay 可以直接用简单 SDF/像素字母函数绘制，避免外部字体资源。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#188 Simple path tracer / 教学型单 pass path tracer、#245 RiverScape / 水体峡湾 progressive path tracer、#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...、#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩

**边界与注意**

- 单帧噪声明显，代码没有使用历史帧 accumulation buffer。
- 示例只处理直接光，不能代表完整全局光照 path tracing。
- 为教学可读性写了大量 UI 字母和策略分支，作为通用渲染器较臃肿。

### #230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader

- 原站：https://www.shadertoy.com/view/cll3R4
- 深读：[doc](../../../01-深读源文档/逐篇分析/cll3R4-Path_Tracing_Disney_BRDF_.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_disney_brdf_path_tracer）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、键盘、鼠标、色调映射、Hash_随机
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，keyboard 1；预览 视觉可预览

**为什么读它**

Path Tracing (Disney BRDF) 是一个教育向 PBR 路径追踪 shader。它用 SDF 写出一组重复球体和平面，再给每个球分配不同 albedo、metallic、roughness 和 emissive 参数。Buffer A 对每个像素做随机采样和最多 6 次 bounce，按 Disney diffuse/specular 在 diffuse lobe 与 GGX specular lobe 之间抽样；Buffer B 把连续帧平均起来降低噪声；Image pass 负责 ACES tonemapping。它适合作为“实时 shader 里如何组织 path tracer + BRDF sampling + progressive accumulation”的教学样本。

**做法拆解**

### Pass 与数据流 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer01.png | 0:4dfGRr | | Common | common | common.glsl | - | - | | Buffer A | buffer | buffer_a.glsl | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dXGR8 | | Buffer B | buffer | buffer_b.glsl | 2:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 | 这篇是 Disney BRDF/BSDF 与路径追踪材质系统 子路线的最小案例。它和前一批 MIS 案例的学习重心不同：MIS 路线问“同一条直接光路径由哪种估计器生成更稳”，本篇问“每个 bounce 如何在材质 lobe 中抽样，并用 brdf / pdf 推进路径能量”。源码没有显式 direct-light MIS，光来自 emissive 材质和 skyColor() 环境；采样重点是 diffuse lobe 与 specular GGX VNDF l…

**独特亮点**

用 SDF 提供轻量可求交场景，再把主要复杂度放在材质和采样策略上。；把 BRDF 采样函数设计成“返回贡献 + pdf”，方便 path tracer 用统一的 throughput 更新方式。；用 GGX VNDF 采样 specular lobe，可以比直接采法线分布更贴近可见微表面。；用独立 buffer 做 progressive accumulation，让单帧随机噪声随时间收敛。；在累积 buffer 里保存相机状态和 refresh 时间，是实时 path tracing shader 常见的工程结构。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验

**边界与注意**

- 当前没有本地样张，前端预览应使用 thumbnail，并标记为 visual-only。
- BRDF 只覆盖 Disney diffuse + isotropic GGX specular，不是完整 Disney principled BSDF。
- 默认场景更像材质采样测试台，不追求复杂构图或造型。

### #121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验

- 原站：https://www.shadertoy.com/view/4s3cRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s3cRr-Spectral_Path_Tracer_Test.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_spectral_path_tracer）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体、Cubemap、键盘、纹理采样、Bloom_Glow
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，cubemap 1，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、玻璃/酒液介质、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程，是学习“透明材质为什么需要按波长追踪”的重点案例。

**做法拆解**

### 当前代码阅读 四段结构：Common 提供随机数、相机、色彩科学和光谱表；Buffer A 管理可交互飞行相机和每帧路径数量；Buffer B 执行路径追踪并累积；Image 读取累积结果做曝光、色调和显示。 Common 中内置 CIE 1931 380-780nm 标准观察者表、WavelengthToXYZ、XYZ/sRGB 转换、色适应、Rec709/Rec2020/P3 色度和黑体辐射。Buffer A 把相机位置、角度、鼠标状态和 path count 存到固定像素，支持 WASD/QE/Shift 和鼠标视角；相机静止时提升累积路径数，分辨率变化时重置。 Buffer B 默认开启 SPECTRAL=1，也支持 RGB 分支。每条路径随机选择一个波长，使用波长到 XYZ/sRGB 的转换把标量光谱强度转回显示颜色。场景 distance function 默认走 test scene，包含透明/有色/磨砂玻璃、纹理地面、发光体、金属、酒液、支架等材质。 Scene_GetMedium 用 Cauchy 和 Sellmeier 方程给 wine 和 glass 计算折射率，透明材质还带吸收和散射密度。TraceScene 最多 10 次 bounce，处理球追踪命中、体积散射寿命、吸收、环境、Fresnel、GGX 采样、反射、折射、漫反射、透明和 inside object 状态。Buffer B 把当前帧结果和上一帧累积相加，alpha 记录已追踪路径数。Image 再除以 alpha、调色、tonemap。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理…

**独特亮点**

光谱渲染可先按波长追踪标量能量，再通过 CIE observer 转回 XYZ/sRGB。；交互相机和累积计数适合放到独立 Buffer，渲染 pass 只读取状态。；玻璃色散可以用波长相关折射率方程驱动，而不是固定 IOR。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader

**边界与注意**

- 收敛慢，本地短时间截图噪声较重，适合作为算法研究而不是即时预览素材。
- 代码体量大且宏分支多，学习时需要先分清 Common、状态、追踪和显示四层职责。

### #259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader

- 原站：https://www.shadertoy.com/view/Dtl3WS
- 深读：[doc](../../../01-深读源文档/逐篇分析/Dtl3WS-Path_Tracing_Disney_BSDF_.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing_visual_only）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、Cubemap、键盘、纹理采样、抗锯齿
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，cubemap 1，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BSDF，Buffer B 做帧累积和相机状态，Image pass 做 ACES 输出。

**做法拆解**

### Pass 与数据流 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer01.png | 0:4dfGRr | | Common | common | common.glsl | - | - | | Buffer A | buffer | buffer_a.glsl | 2:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg<br>3:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:buffer /media/previz/buffer01.png | 0:4dXGR8 | | Buffer B | buffer | buffer_b.glsl | 2:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 | 这篇是 Path Tracing (Disney BRDF) 的标准扩展：BRDF 篇只处理 diffuse 和 specular reflection，本篇加入 specular …

**独特亮点**

把 BSDF 公式、SDF 场景、pathtrace loop、累积 buffer 和 tonemapping 分 pass/模块管理，复杂度会低很多。；透明材质需要维护 refracted state 和 last IOR，否则玻璃/液体内外切换很容易错。；用 first depth 写进 alpha，可为 temporal reprojection 或深度 rejection 留接口。；path tracer 场景适合先做小 SDF 物体，茶壶/茶杯比大场景更容易观察材质差异。；自动截图要给累积 buffer 足够时间，否则会保留明显 Monte Carlo 噪声。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#664 Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作...、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 当前 viewer 只做 visual-only 验证：cubemap、keyboard、mouse 和累积交互路径没有完整人工操作测试。
- 源码注释说明 BSDF 目前只覆盖 diffuse、specular 和 transmittance，不是完整 Disney principled model。

### #408 Veach 1997 Fig 9.4 / MIS 教学实验 shader

- 原站：https://www.shadertoy.com/view/lsV3zV
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsV3zV-Veach_1997_Fig_9.4.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mis_teaching_sample）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统、解析几何求交、SDF_Raymarching、键盘、色调映射、Hash_随机
- Pass/Input：pass buffer 2，image 1；input buffer 5，keyboard 1；预览 视觉可预览

**为什么读它**

Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampling 和 multiple importance sampling 之间切换并逐帧累积，Image pass 按帧数归一化输出。它适合作为“为什么 MIS 能稳定处理亮小光源与高光 BRDF”的最小可读案例。

**做法拆解**

### Pass 与数据流 这是 Direct Light using MIS 之后的标准实验台：前者用三栏 renderer 讲 BSDF/light/MIS 的直接光估计器，本例把同一个思想放进 Veach Fig 9.4 风格的多光源、多粗糙度场景，并加入键盘模式切换与 progressive accumulation。它的核心不是成片画质，而是让读者看到 bright small light、large light、rough/glossy BRDF 在不同采样策略下怎样失败或收敛。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Buffer A | buffer | buffer_a.glsl | 0:Buffer A self feedback / previous state<br>1:keyboard | 0:4dXGR8 state pixel | | Buffer B | buffer | buffer_b.glsl | 0:Buffer B self feedback / accumulated radiance<br>1:Buffer A state | 0:XsXGR8 accumulated radiance sum | | Image | image | image.glsl | 0:Buffer B accumulated radiance<br>1:Buffer A state | 0:4dfGRr progressive resolved display | 数据流可以分成七层： 1. Stat…

**独特亮点**

用单像素状态 buffer 管理采样模式，比把 UI 状态塞进主渲染 pass 更清晰。；同一场景同时实现 sample_light()、sample_brdf()、light_pdf()、brdf_pdf()，便于逐项对照。；power_heuristic() 是 MIS 的核心观察点：它根据两个 pdf 的相对可信度调节样本贡献。；用 1/2/3 键切换 light/BRDF/MIS，可以直接观察不同采样策略在光源尺寸和粗糙度变化下的噪声差异。；progressive accumulation 让采样策略差异更容易显现，Image pass 只负责除以帧数和 gamma。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验

**边界与注意**

- 当前没有本地样张，前端预览应使用 thumbnail，并标记为 visual-only。
- 这是直接光照/MIS 教学样本，不是完整全局光照 path tracer。
- 场景视觉很朴素，学习价值主要在采样策略对照，而不是构图或材质复杂度。

### #98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader

- 原站：https://www.shadertoy.com/view/4lfcDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lfcDr-Path_tracing_cornellbox_with_MIS.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：4 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing）
- 技术标签：相机射线与解析几何求交、法线、阴影、AO 与基础光照、解析几何求交、色调映射、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、路径追踪
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型 GLSL path tracer 的高密度参考。

**做法拆解**

### Pass 与数据流 这是 Simple path tracer 之后的下一步：它仍然是单 Image pass、硬编码 Cornell Box、单帧多样本，但不再只做“是否主动采光”的对照，而是在同一个 bounce 内把 next event estimation 与 BRDF sampling 两种估计器合并。学习重点是：同一条直接光路径既可能由“采面积光”得到，也可能由“采 BRDF 后碰到灯”得到，因此需要用两个 PDF 的相对大小分配贡献。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 数据流可以分成七层： 1. Render constants：NUM_SAMPLES=32、NUM_BOUNCES=3，没有 feedback buffer，所以噪声只靠单帧 sample 数压低。 2. Light state：light_size、light_area、light_position、light_normal 和 light_albedo.a 在 mainImage() 初始化；矩形面积光随时间在顶部移动。 3. Random stream：flat_idx 加 sample seed，经 encrypt_tea() 得到每像素每样本随机数，驱动相机 jitter、光源采样和 BRDF 采样。 4. Local sampling：sample_cos_hemisphere() 在局部坐标采余弦半球，construct_ONB_…

**独特亮点**

用 Cornell Box 做 path tracing 教学时，先手写 plane / box / light 求交，能避免场景加载和 BVH 分散注意力。；在每个 bounce 同时采样光源和 BRDF，再用两者 pdf 做权重，可以显著减少小面积光噪声。；construct_ONB_frisvad() 是适合 shader 的法线正交基构造函数，避免分支复杂的 tangent 生成。；没有 accumulation buffer 时，sample 数和噪声需要在文档里明确标注，避免误把噪点当材质问题。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#188 Simple path tracer / 教学型单 pass path tracer、#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#134 GLSL smallpt / GLSL 版 smallpt path tracer、#664 Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作...

**边界与注意**

- 没有上一帧累积，单帧噪声明显；如果做展示或学习图，需要增加 feedback buffer 或离线多帧累积。
- 场景几何是硬编码 Cornell Box，不包含复杂材质、纹理、BVH、折射或 Russian roulette。
- NUM_SAMPLES = 32 与 NUM_BOUNCES = 3 对实时预览尚可，但不代表收敛质量。

### #188 Simple path tracer / 教学型单 pass path tracer

- 原站：https://www.shadertoy.com/view/4tl3z4
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tl3z4-Simple_path_tracer.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：4 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simple_path_tracer_restricted）
- 技术标签：相机射线与解析几何求交、读 ShaderToy 工程、拆函数与调试、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、SDF_Raymarching、鼠标、Blur_Gaussian_Bokeh、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个教学型单 pass path tracer，重点演示 direct light sampling 对收敛速度和噪声的影响。场景简单，但路径采样、BRDF bounce、Fresnel、DOF 和 motion blur 都有完整示例。

**做法拆解**

### Pass 与数据流 这是 Basic Montecarlo 与 GLSL smallpt 之后应读的 direct light sampling 对照样本。它不使用 feedback buffer，也不做 MIS：全部路径追踪、左右分屏、DOF、运动模糊和 gamma 都在单个 Image pass 内完成。学习重点不是最终画质，而是同一个 Cornell-box 小场景中，“只靠 BRDF 路径偶然撞到光源”和“在非镜面 bounce 主动采样光源”之间的方差差异。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 数据流可以拆成七层： 1. Compile-time switches：EYEPATHLENGTH=4、SAMPLES=12 控制路径深度和单帧采样数；SHOWSPLITLINE、FULLBOX、DOF、ANIMATENOISE、MOTIONBLUR 控制展示功能。 2. Random stream：hash1/hash2/hash3 用 inout seed 串起像素抖动、半球采样、Fresnel 分支、DOF aperture 和运动模糊时间。 3. Scene intersection：iPlane() 和 iSphere() 做解析求交，intersect() 返回最近距离、材质 id 和 normal；intersectShadow() 只测试两个实体球遮挡光源，平面不投阴影是本教学场景的优化。 4. Materia…

**独特亮点**

用左右分屏展示算法开关，是解释渲染技术差异的有效方式。；Direct light sampling 可在漫反射 bounce 上显著降低小光源场景的噪声。；用 inout seed 的 hash 随机数组织多采样、DOF 和运动模糊，结构很紧凑。；解析几何求交让 path tracer 教学集中在采样策略，而不是 SDF 细节。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer、#134 GLSL smallpt / GLSL 版 smallpt path tracer、#664 Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作...、#98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader

**边界与注意**

- 源码为 CC BY-NC-SA 4.0，不能直接用于商业或闭源衍生场景。
- 单 pass 每帧随机采样，没有 temporal accumulation buffer，静态截图会保留 Monte Carlo 噪声。
- 场景和材质都很小，只覆盖基础 diffuse/specular/refraction，不是生产级 path tracer。

### #245 RiverScape / 水体峡湾 progressive path tracer

- 原站：https://www.shadertoy.com/view/dlSGWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/dlSGWD-RiverScape.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing_accumulation）
- 技术标签：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、Blur_Gaussian_Bokeh、色调映射、fBM_多层噪声
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个水体峡湾 progressive path tracer。它用程序 fractal 岩壁和噪声水面构造场景，在 Buffer A 中逐帧累积三跳路径追踪结果，支持岩石 BRDF、水面 Fresnel 反射/折射、吸收和简化太阳可见性，最终由 Image pass 做平均与 ACES 输出。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image 的 progressive path tracing shader。 关键路径： - Common pass 提供随机数、hash/noise、cosineSampleHemisphere()、Fresnel() 等路径追踪基础工具。 - Buffer A 的 fractal() 用 box-fold / sphere-fold 风格迭代生成岩体基础形状，rock() 再叠加切片、displacement 和地面限制形成峡湾岩壁。 - water(p) 是基于 y=0 的水面距离，并在靠近表面时叠加几层噪声波纹；map(p) 取 rock() 与 water() 的最小值。 - trace() 和 trace2() 分别用于主场景求交和岩石可见性测试；normal() 用 map 差分求法线。 - sampleRockBRDF() 对岩石做余弦半球采样，并根据 moisture() 概率切到镜面反射；sampleWaterBSDF() 用 Fresnel 在反射和折射之间随机选择。 - pathtrace(ro, rd) 做 3 次 bounce，遇到天空时加 skyColor()，命中非水面时再做一次 jittered sun visibility，水下路径用指数吸收衰减。 - Buffer A 的 mainImage() 每帧按像素 seed 随机 jitter，做景深采样、路径追踪和一点 light scattering，最后把当前结果加上 texture(iChannel0, fragCoord/iResolution.xy)，…

**独特亮点**

Path tracing 放在 feedback buffer 中累积，Image pass 只做平均和 tone mapping，这是 Shadertoy progressive 渲染的典型结构。；水面 BSDF 可以先用 Fresnel 随机选择反射/折射，再逐步扩展成更完整的水体模型。；程序岩壁可以用 fractal 距离场 + slice + displacement 快速得到复杂自然形体。；文档里必须标注累积逻辑，否则前几帧噪声很容易被误判为渲染失败。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader

**边界与注意**

- 需要多帧累积才好看，单帧预览会非常 noisy。
- map(p) == water(p) 这种判断依赖浮点结果，逻辑上可读但不够稳健，改造时更适合显式返回材质 ID。
- 没有 BVH 或真实几何资源，复杂场景扩展仍受 shader 内距离场成本限制。

### #608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩

- 原站：https://www.shadertoy.com/view/MsXfz4
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsXfz4-Path_Tracer_MIS_progressive_.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue_progressive_mis_path_tracer）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、抗锯齿、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass buffer 1，common 1，image 1；input texture 3，buffer 2；预览 完整可预览

**为什么读它**

一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 MIS 组合来计算直接光与多次反弹。

**做法拆解**

### Pass 与数据流 | Pass | 类型 | 源码 | 输入通道 | 输出/职责 | |---|---|---|---|---| | Common | common | common.glsl | 无 | 定义 Ray、Camera、SurfaceHitInfo、面积/立体角 PDF 转换、misWeight、半球/圆盘/圆锥采样和几何求交。 | | Buffer A | buffer | buffer_a.glsl | iChannel0/1/2 三张纹理，iChannel3 自反馈 Buffer A | 初始化场景和材质，生成景深相机射线，执行 MIS path tracing，并把逐帧运行平均和前三个状态像素写回 Buffer A。 | | Image | image | image.glsl | iChannel0 = Buffer A | 读取已经平均好的颜色，做 gamma、轻量色调、vignette 和底部 slider UI。 | 这篇和 Path tracing cornellbox with MIS 共享同一个核心学习问题：同一条直接光路径可能由 light sampling 或 BSDF sampling 生成，必须用两边的 PDF 计算 MIS 权重。差异在于 Cornell 案例是单 pass、简化盒子和少量材质，本篇把同一估计器放进更接近工程结构的 progressive tracer：Buffer A 维护历史颜色、鼠标拖动会重置累积，材质由纹理、roughness 贴图、specular weight 和 normal map 展开，再进入 GGX BRDF。 Buffer…

**独特亮点**

Shadertoy buffer 的前几个像素可以保存相机状态、累积起点等小型持久状态。；MIS 结构要把 light sampling PDF 和 BSDF PDF 都写清楚，后续 debug 才有抓手。；材质贴图、roughness 贴图和 normal map 最好在 fixMtl 这类函数中统一展开。；Progressive path tracer 的 Image pass 应尽量只做显示和 UI，不混进采样逻辑。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验

**边界与注意**

- 当前本地 renderer 下 progressive buffer 没有有效出图，预览为黑屏。
- 代码规模大且包含大量 path tracing 基础设施，单个参数改动可能影响 MIS 能量守恒。
- PIXEL_SAMPLES=1 依赖长时间累积，短时间截图难以代表最终质量。

### #134 GLSL smallpt / GLSL 版 smallpt path tracer

- 原站：https://www.shadertoy.com/view/4sfGDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sfGDB-GLSL_smallpt.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：4 / 进阶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、SDF_Raymarching、色调映射、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。

**做法拆解**

### Pass 与数据流 这是 Basic Montecarlo 之后最适合读的经典 path tracer。两者都用 feedback buffer 做渐进收敛，但数据语义略有差别：Basic Montecarlo 在 buffer 里保存颜色总和和样本数；本例 Buffer A 保存累计均值和样本数，每帧用新样本更新均值。几何也从 SDF raymarch 换成 smallpt 的解析 sphere 场景，重点转向材质分支和路径状态机。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Buffer A | buffer | buffer_a.glsl | 0:Buffer A self feedback / previous mean | 0:4dXGR8 accumulated mean RGB + sample count | | Image | image | image.glsl | 0:Buffer A accumulation | 0:4dfGRr gamma display | 数据流可以分成六层： 1. Scene setup：initSpheres() 用 9 个 sphere 构造 Cornell box。前 6 个半径 1e5 的大球模拟墙面，两个小球分别是镜面和折射材质，顶灯也是球。 2. Analytic intersection：intersect(Sphere, Ray) 解二次方程，intersect(Ray, out t, out Sphere, avoid) 遍历 9 个球并跳过刚命中过的 …

**独特亮点**

用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。；自反馈 buffer 的 alpha 可保存累计样本数，RGB 保存累计均值。；path tracer 文档要明确材质分支：diffuse、specular、refractive。；解析求交场景适合教学全局光，比 SDF raymarch 更直观。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#245 RiverScape / 水体峡湾 progressive path tracer、#188 Simple path tracer / 教学型单 pass path tracer、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader

**边界与注意**

- 需要多帧收敛，自动截图仍有明显噪声。
- 原注释说明不支持 resize，累积 buffer 尺寸变化会破坏结果。
- 只支持固定球场景，不是通用 mesh/path tracing 管线。

### #298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验

- 原站：https://www.shadertoy.com/view/ld3SRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/ld3SRr-Image_Based_PBR_Material.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、Cubemap、纹理采样、色调映射、Hash_随机
- Pass/Input：pass buffer 2，image 1；input buffer 4，cubemap 2，texture 2；预览 完整可预览

**为什么读它**

一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属球上模拟粗糙环境反射。

**做法拆解**

### 当前代码阅读 这是 Image + Buffer A + Buffer B。Buffer A 存滑杆状态并绘制 UI，滑杆控制 roughness、sky color、额外分析灯等参数。Buffer B 生成 roughness map：用噪声、scratch line、triplanar scratch 和类似 3D 噪声切片的方式产出材质表面变化。 Image pass 只渲染一个 SDF 球，但材质系统很完整。PBR_Equation 实现 IBL/ABL 共用的 Cook-Torrance 型方程，金属 Fresnel 用复折射率 F_ALU_N/F_ALU_K，dielectric 用 Schlick。因为 Shadertoy cubemap 没有可直接控制的模糊 mipmap，PBR_visitSamples 用 5 个随机样本和 15 个固定样本做 importance sampling，再在锐利/模糊 cubemap 间混合并做 HDR remap。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。 学习说明： 一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel…

**独特亮点**

没有预滤波 cubemap 时，可用 importance sampling 近似粗糙反射。；材质控制 UI 可以单独放在 buffer，并用第一个像素持久化滑杆值。；roughness 不只是标量，和 triplanar scratch/noise 结合后材质可信度会明显提升。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader

**边界与注意**

- 源码标注 Creative Commons Non-commercial license。
- 依赖两张 cubemap、噪声纹理和 roughness buffer；不是纯程序材质。

### #893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例

- 原站：https://www.shadertoy.com/view/XlKSDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlKSDR-Physically-based_SDF.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：4 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、Cubemap、色调映射、法线_阴影_AO、PBR_BRDF、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 SDF 场景上的 PBR 管线示例。shader 用球和地面验证 GGX、Smith visibility、Schlick Fresnel、Burley diffuse、spherical harmonics 间接光、Karis DFG、ACES tone mapping 和雾效。

**做法拆解**

### 当前代码阅读 scene 只包含 plane 和 sphere，traceRay 做 sphere tracing，normal 用差分估算法线，shadow 做软阴影。真正的重点是 BRDF：D_GGX、V_SmithGGXCorrelated、F_Schlick 组成 Cook-Torrance specular；Fd_Burley 是 Disney/Burley diffuse；Irradiance_SphericalHarmonics 提供 SH 间接光；PrefilteredDFG_Karis 是移动端常用的 DFG 近似。 render 根据 material id 给地面和球不同 baseColor/roughness/metallic，再计算 direct light、indirect diffuse、近似反射、ACES tone mapping、sRGB output 和指数距离雾。它是非常紧凑的“从 SDF 几何到 PBR 输出”的参考实现。 ### 教学拆解建议 - 标签建议：PBR、SDF、GGX、Smith visibility、Schlick Fresnel、Burley diffuse、Karis DFG、ACES。 - 教学中应保留“场景简单但管线完整”的定位。 - 可补一个对照练习：把 roughness/metallic/baseColor 分别改动，观察 direct 与 indirect 项的变化。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：SDF 基元、布尔组合与 Raymar…

**独特亮点**

复杂 PBR 可以先在最简单的 sphere/plane 场景里验证，不必一开始做复杂模型。；BRDF 函数应拆成 D、V、F、diffuse、indirect、tone map，方便替换和调参。；对 AI 学习而言，这是“材质方程结构”比“画面图案”更重要的条目。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#664 Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作...、#474 Geomechanical / 工程化的距离场六边形柱阵、#310 Area lights / raymarched 场景中的面积光和 glossy refl...、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 只有单 image pass，缺少真实环境贴图，间接光主要来自解析近似。

### #375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

- 原站：https://www.shadertoy.com/view/lscBW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/lscBW4-Old_watch_IBL_.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，texture 3，cubemap 1；预览 完整可预览

**为什么读它**

一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真实的金属怀表。

**做法拆解**

### 当前代码阅读 多 pass。Common 里定义大量 SDF primitive、材质 id、表盘/指针/表链/铅笔/桌面的距离场和材质属性。map 里先放 table，再按是否在 watch/pencil bounding 区域内细化求距离，避免每次都评估所有细节。表链由沿 z 分布的 torus 交替组成，怀表由圆柱、torus、指针、刻度和玻璃层组合。 Image pass 做 PBR/IBL。lighting 使用 FresnelSchlickRoughness、metallic/roughness、diffuse irradiance、prefiltered specular 和 BRDF LUT。Buffer B 预计算 BRDF integration map，Buffer A 负责表盘纹理/文字等辅助贴图。作者也说明环境贴图不是严格预过滤 HDR，只是用 cubemap lod 做近似。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：综合案例。 学习说明： 一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真…

**独特亮点**

复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。；SDF map 中用 bounding/条件开关可减少无关细节评估。；PBR IBL 的基本结构是 diffuse irradiance + prefiltered specular + BRDF integration。；玻璃可以单独 raycast 一层，再用 Fresnel 与环境反射混合。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader

**边界与注意**

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License。
- 环境贴图预过滤是近似做法，作者明确说明不是严格符合 UE4 IBL 流程。
- 几何和材质都为怀表静物定制，泛化到其他产品需要大量重建。

### #664 Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作...

- 原站：https://www.shadertoy.com/view/ssycDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/ssycDR-Pseudo_Realtime_Path_Tracing.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、纹理采样、抗锯齿、Bloom_Glow、色调映射
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

Pseudo Realtime Path Tracing 可作为“少样本伪路径追踪”的工程参考。它牺牲物理严谨性，用窄 cone 反射、低分辨率渲染、时间混合、随机发光 tile 和 bloom 换取实时可看的彩色 GI。

**做法拆解**

### 当前代码阅读 代码结构是 path tracing accumulation buffer + presentation/bloom image，复杂度为 medium-high。 主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：694 - GLSL 字节数：24367 - 主要函数名：boxIntersect, cosDir, distField, getNorm, hash21, hash22, hash23, intersect, mainImage, rot, rot2, sBox, sBoxS, sphereIntersect, sphereNorm - bufferReads: 1 - textureSamples: 5 - loops: 4 - noiseMentions: 4 - raymarchMentions: 0 - sdfMentions: 5 - lightingMentions: 9…

**独特亮点**

对 demo 级 GI，可以让反弹围绕镜面方向小范围随机，而不是全半球随机，以显著降低噪声。；发光体不一定要真实灯具，tile pattern 的 emissive cell 可以制造丰富色彩反弹。；低分辨率 path trace + presentation pass 上采样，是实时 shader 常见性能策略。；时间混合能提升样本质量，但没有 reprojection 时要接受动态 ghosting。；外部纹理可以作为颜色随机源，而不是最终贴图主体。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader、#230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

**边界与注意**

- 作者明确称为 pseudo path tracing，结果不应当作物理正确参考。
- 依赖两个本地纹理输入；素材缺失时发光格子的颜色和 bloom jitter 会变化。
- 时间混合无 reprojection，摄像机或灯光快速变化会拖影。

### #985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...

- 原站：https://www.shadertoy.com/view/Xtt3Wn
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xtt3Wn-Fractal_Cave.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、SDF_Raymarching、纹理采样、色调映射、分形_空间折叠、Hash_随机
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

Fractal Cave 是 iq 的分形洞穴 path tracing 样本，用扭曲 Menger-like SDF 构造洞穴，再通过多 bounce Monte Carlo 采样和 temporal accumulation 得到强间接光、光束和粗糙岩壁。它适合作为学习“简单 path tracing + 分形 SDF”的源码参考，但许可严格受限，不能作为可复用素材或训练数据。

**做法拆解**

### 当前代码阅读 代码结构为 self-feedback buffer + image，复杂度为 medium。Buffer A 做 path tracing 累积，Image 做按帧数归一化、gamma、color grading 和 vignette。 主要技术归类应收敛为：fractal SDF、Menger-like repetition、sphere tracing、Monte Carlo path tracing、cosine hemisphere sampling、multi-bounce GI、temporal accumulation、volumetric shaft approximation、restricted IQ license。 - GLSL 行数：289 - GLSL 字节数：8639 - 主要函数名：calcNormal, calculateColor, cosineDirection, hash, intersect, mainImage, map, sdBox, setCamera, shadow, texcube, uniformVector - bufferReads: 2 - textureSamples: 0 - loops: 5 - noiseMentions: 10 - raymarchMentions: 0 - sdfMentions: 4 - lightingMentions: 6 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---…

**独特亮点**

分形洞穴可由 box SDF + mod 重复 + 多级 max/min 切割生成，几何密度很高但代码紧凑。；path tracing 累积可以很简单：buffer 保存颜色总和，display pass 用帧数归一化；适合教学 Monte Carlo 收敛。；直接光、天空半球采样、漫反射随机 bounce 和粗糙反射可以在几十行内组成可理解的 GI 示例。；在光照结果上叠加少量 shadow-driven volumetric samples，可以增强洞穴光柱，不必完整体积积分。；最终的 color grading 和 vignette 对暗洞穴观感影响很大，不能只看 raw radiance。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#245 RiverScape / 水体峡湾 progressive path tracer、#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#664 Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作...

**边界与注意**

- 源码头部明确限制：不能托管、展示、分发、改作、商用/非商用产品使用、NFT 或训练 AI；这里只能作为学习笔记和链接来源。
- 收敛依赖帧积累，低帧数会有明显噪声。
- 相机和场景是固定构图，复用思路时应重写几何和采样，而不是复制作品。

### #955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer

- 原站：https://www.shadertoy.com/view/XsXXDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsXXDB-Cook-Torrance.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：4 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、SDF_Raymarching、Cubemap、鼠标、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。

**做法拆解**

### 当前代码阅读 这是单 pass 传统 ray tracer，不是 SDF raymarch。源码定义 Material、Light、Inter，并提供 sphere/plane intersection。shadeCookTorrance 实现 Beckmann roughness、geometric attenuation、Schlick Fresnel 和 diffuse/specular density 混合。场景由三组 5x5 球组成：地面球改变 roughness/density；蓝墙方向的一组开启 reflection；橙墙方向的一组开启 refraction；中心大球同时反射和折射。 raytraceRay 找最近 plane/sphere 并做硬阴影；raytrace 在命中材质允许时最多追加 3 层 reflection 或 refraction，把递归贡献按 1-density 衰减累积。相机绕场景旋转，鼠标可改角度。它适合归入“传统光线追踪/BRDF 教学”，与后来的 IBL/PBR shader 不同。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。 学习说明： 一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。 学习要点： - 这条是传统 ra…

**独特亮点**

材质教学场景适合用参数网格：横纵轴分别变化 roughness 和 density。；Cook-Torrance 的 specular 项由 Fresnel、geometry、normal distribution 三部分构成。；即使没有 BVH，少量 sphere/plane 的传统 ray tracing 也足够做 BRDF 对比。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#245 RiverScape / 水体峡湾 progressive path tracer、#134 GLSL smallpt / GLSL 版 smallpt path tracer、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader

**边界与注意**

- 场景复杂度固定，没有加速结构，扩展到大量物体会很慢。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #310 Area lights / raymarched 场景中的面积光和 glossy refl...

- 原站：https://www.shadertoy.com/view/ldfGWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldfGWs-Area_lights.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_karis_area_lights_gloss_deep）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、SDF_Raymarching、Cubemap、纹理采样、抗锯齿
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个 raymarched 场景中的面积光和 glossy reflection 近似示例。它把球灯和管灯作为 SDF 几何渲染出来，同时在地面材质上用 Karis 风格微表面近似计算宽高光：球光/管光先找光源形体上接近反射方向的点，再把光源尺寸折算进有效粗糙度，形成比点光更宽、更柔的反射。 在学习地图里，它是“点光源之后怎么理解面积光”的案例。它不完整模拟全局照明，但很好地展示了面积光大小、粗糙度、Fresnel、normal、albedo 如何共同影响地面高光。

**做法拆解**

### 当前代码阅读 面积光核心由三个微表面函数组成。specTrowbridgeReitz 是 GGX/Trowbridge-Reitz 法线分布项，visSchlickSmithMod 是 Schlick-Smith 可见性近似，fresSchlickSmith 是 Schlick Fresnel： sphereLight 的关键是找球形光源上最接近反射射线的点。它先从表面点指向球心得到 L，再用反射方向 r 计算球心到反射射线的最近点，然后按球半径 clamp： 这样高光方向会落在球面上，而不是固定指向球心。随后 alphaPrime = sphereRad / (distL * 2.0) + alpha 把光源角半径并入粗糙度，让面积越大的光源产生越宽的高光。 tubeLight 做类似事情，但光源是从 tubeStart 到 tubeEnd 的线段加半径。代码先估算 tube 对法线方向的 NoL，再在线段上找最接近反射射线的点，并按 tube 半径修正到管状光源表面。它比 sphere light 更复杂，因为需要处理线段方向、端点距离和投影参数 t。 areaLights 函数把光照应用到地面材质上。iChannel0 提供 albedo 和 bump，iChannel1 提供多频 noise，粗糙度由 albedo 亮度估算： 它不是严谨材质模型，而是让贴图明暗影响 glossy 程度。最终颜色是 Lambert 漫反射 albedo * 0.3183 * (NdotLSphere + NdotLTube) 加上两个面积光 specular。 几何部分是简单 SDF raymarch。map 返回地…

**独特亮点**

面积光高光可以通过“光源形体上最接近反射方向的点”来近似。；光源半径可折算到有效 roughness，形成更宽的 specular lobe。；球灯和管灯作为 SDF 几何渲染，有助于教学和调参。；地面 albedo、noise、bump 与面积光结合后，比纯白材质更容易观察 glossy 变化。；微表面函数分开写，便于替换 D/F/V 各项。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader、#664 Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作...、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

**边界与注意**

- 这是面积光近似，不包含完整多重散射、遮挡和严格能量守恒。
- 源码注释也提到 attenuation 还需要完善，场景中的光照衰减比较简化。
- 主要演示地面 glossy，不是复杂多物体 PBR 渲染器。

### #463 Fake glints / 伪 glints 材质 demo

- 原站：https://www.shadertoy.com/view/Md2Xzm
- 深读：[doc](../../../01-深读源文档/逐篇分析/Md2Xzm-Fake_glints.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、Hash、随机、噪声与 fBM、SDF_Raymarching、Cubemap、鼠标、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个伪 glints 材质 demo。它在解析圆角形体上用噪声构造切向各向异性方向，并按 half vector 与屏幕导数偏移噪声采样，合成两层细碎闪点。

**做法拆解**

### 当前代码阅读 单 Image pass，注释说明 glints 是伪造的：真实 glints 通常需要每像素多次求解，这里用两层 noisy anisotropic highlights 近似。各向异性代码基于 TekF 的 Anisotropic Highlights。 几何很简单。map(p) 先用 length16(p)-.5 生成 superquadric/圆角盒形状，再与拉伸后的球体距离混合，得到截图中的圆角蓝块。Raymarch 最多 60 步，法线用四点 tetrahedral 差分，并按 TekF 的方式减掉朝向 ray 的错误分量。 shade 是核心。先得到半角向量 h=normalize(ligt-rd) 和反射向量 rf。表面坐标 coord 做几次 45 度混合旋转，形成各向异性采样空间。随后用 fwidth(pos) 按屏幕导数和 half vector 偏移噪声坐标，让 glint 随视角和像素覆盖变化而闪动。 第一层 glint 使用高频噪声生成切向向量 aniso，投影到切平面后计算 ah=abs(dot(h,aniso)) 和 nh=abs(dot(normal,h))，通过高次幂得到内层集中闪点。第二层用另一套坐标和更强的 pow(1.-ah2*anisotropy,150.) 生成外层更细的亮点。 如果未定义 NO_REFLECTIONS，材质会从 iChannel1 立方/环境贴图采样反射。最终结果是环境反射、Fresnel、基础光和两层 glints 的叠加。 ### 教学拆解建议 - 标签建议：fake glints、anisotropic highlight、…

**独特亮点**

微闪点不一定要真实求解微表面分布，可用噪声切向方向和高次幂高光近似。；fwidth(pos) 参与噪声坐标偏移，可以让 glints 与像素覆盖和视角变化绑定。；用两层频率和集中度不同的 glints，可同时得到大闪点和细碎外层火花。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#245 RiverScape / 水体峡湾 progressive path tracer、#310 Area lights / raymarched 场景中的面积光和 glossy refl...、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader

**边界与注意**

- 作者明确称为 fake glints，不是物理正确的 glint 渲染。
- 授权为 CC BY-NC-SA，商业复用需另行处理。

### #474 Geomechanical / 工程化的距离场六边形柱阵

- 原站：https://www.shadertoy.com/view/MdcXzn
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdcXzn-Geomechanical.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度
- 难度与角色：4 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、SDF_Raymarching、Blur_Gaussian_Bokeh、色调映射、法线_阴影_AO、PBR_BRDF、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个工程化的距离场六边形柱阵。它以圆角 hex prism 为基础 primitive，组合 raymarch、DFAO/DFSS、塑料 PBR 和雾化后期，生成密集的 geomechanical 地表。

**做法拆解**

### 当前代码阅读 单 Image pass，但工程化程度很高，713 行。DF_RoundedHex 定义圆角六棱柱距离场，TRACE_zprime/TRACE_main 组织场景，RAYMARCH_isosurface 负责等值面求交，RAYMARCH_DFAO 和 RAYMARCH_DFSS 分别做距离场 AO 与软阴影。 着色使用完整的 PBR 风格函数：PBR_Fresnel_Schlick_Dielectric、PBR_ABL_Equation、MAT_Plastic 组合出塑料材质，MAT_addFog 添加大气深度，POST_ProcessFX 做后期。ANIM_main 负责把时间驱动的参数写入全局动画状态。 ### 教学拆解建议 - 标签建议：复杂 SDF 工程、六边形重复、圆角棱柱、DFAO、距离场软阴影、PBR 近似、Catmull-Rom 相机。 - 手册中应把它作为“单 pass 工程化组织”示例，重点讲模块边界和调试枚举。 - 可补一个结构图，把 DF_composition -> TRACE_geometry -> MAT_apply -> POST_ProcessFX 串起来。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 4，定位：参考样本。 学习说明： 一个工程化的距离场六边形柱阵。它以圆角 hex prism 为基础 primitive，组合 raymarch、DFAO/DFSS、塑料 PBR 和雾化后期…

**独特亮点**

把 camera、trace、material、postprocess 分层，是复杂单 pass shader 可维护的关键。；圆角六边形柱体适合构造蜂窝、机械地貌和 sci-fi 地板。；DFAO/DFSS 可以在没有 shadow map 的 SDF 场景中提供扎实接触阴影。；PBR 函数即使用简化灯光，也能让程序几何避免“纯 demo 灰模”。

**学习动作**

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

**对照阅读**

#310 Area lights / raymarched 场景中的面积光和 glossy refl...、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#664 Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作...、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader

**边界与注意**

- 单文件全局状态较多，抽出到引擎项目时需要重新梳理数据流。
- 70 步级别 raymarch 加 AO/阴影采样，成本明显高于普通几何 demo。
- 权利标记含 creative commons/commercial restriction，训练或再分发要单独过滤。
