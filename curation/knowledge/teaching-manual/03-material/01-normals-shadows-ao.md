# 3.1 法线、阴影、AO 与基础光照

[返回教学手册目录](../README.md)

所属阶段：材质与画面可信度：光照、透明、PBR 与后处理

掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。

## 学习定位

### 要掌握的概念

- normal estimation
- diffuse
- specular
- soft shadow
- ambient occlusion
- rim light

### 练习目标

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #799 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 已深读，可直接学习（reviewed_visual_and_code_analytic_2d_lighting） | 一个 2D 解析直接光照和软阴影 demo。它把所有线段端点按角度排序，对每个角区间判断首个遮挡/发光线段，再解析积分天空光和 area line light，Buffer A 让线段端点可拖动。 | [doc](../../../deep-generated/shaders/dlcXR4-Analytic_Direct_Lighting.md) |
| #263 Soft Shadow Variation / raymarch 软阴影算法对照 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个 raymarch 软阴影算法对照 shader。它用重复盒子和平面构造简单测试场景，在传统 h/(w*t) 阴影估计和 Sebastian Aaltonen 的三角修正版之间切换，用长投影展示改进后的软阴影质量。 | [doc](../../../deep-generated/shaders/lsKcDD-Soft_Shadow_Variation.md) |
| #426 GLSL smallpt / GLSL 版 smallpt path tracer | 已深读，可直接学习（reviewed_visual_and_code） | 一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。 | [doc](../../../deep-generated/shaders/4sfGDB-GLSL_smallpt.md) |
| #198 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI... | 已深读，可直接学习（reviewed_visual_and_code） | 一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 bitmask 累积可见 horizon 角度贡献，最后通过时域累积降噪，在动态室内场景中展示彩色间接光。 | [doc](../../../deep-generated/shaders/dsGBzW-Screen_Space_Horizon_GI.md) |
| #310 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学... | 已深读，可直接学习（reviewed_visual_and_code_restricted） | 一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平… | [doc](../../../deep-generated/shaders/MsdGzl-Basic_Montecarlo.md) |
| #475 stochastic path tracer v1 / 教学型随机路径追踪器 | 已深读，可直接学习（reviewed_visual_and_code） | 一个教学型随机路径追踪器。它把解析球体和 SDF 水面放在同一场景里，支持反射、折射、滤色、简单体散射和环境贴图，并通过 Buffer A progressive accumulation 降噪。 | [doc](../../../deep-generated/shaders/4ddcRn-stochastic_path_tracer_v1.md) |
| #620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景 | 已深读，可直接学习（reviewed_visual_and_code） | Raytraced Rolling Ball 是一个实时伪路径追踪走廊场景。它用解析球体/盒体求交、程序化 emissive 方格、多跳粗糙反射和 temporal accumulation 生成彩色全局光照，再用深度场景深和硬件 blo… | [doc](../../../deep-generated/shaders/DstcWn-Raytraced_Rolling_Ball.md) |
| #407 More spheres / 简单但完整的彩球 path tracer | 已深读，可直接学习（reviewed_visual_and_code） | 一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。 | [doc](../../../deep-generated/shaders/lsX3DH-More_spheres.md) |

### 横向比较顺序

- 多 Pass 管线、反馈 Buffer 与时间累积：6 个。先读 #198 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI...、#220 Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实...、#250 Path traced GI / 多 buffer path traced GI 实验，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 相机射线与解析几何求交：5 个。先读 #799 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo、#426 GLSL smallpt / GLSL 版 smallpt path tracer、#823 Sphere - occlusion / Sphere - occlusion 相关的程序视觉效果，比较它们的几何入口、材质项、pass 分工和性能取舍。
- SDF 基元、布尔组合与 Raymarching：3 个。先读 #263 Soft Shadow Variation / raymarch 软阴影算法对照 shader、#888 Cheap curvature / 以程序几何为核心的三维 shader、#75 Wet stone / 程序化湿石材质/形体 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Hash、随机、噪声与 fBM：1 个。先读 #209 Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #220 Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实... | 生成记录，待确认深度（reviewed_code_preview_limited） | 一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。 | [doc](../../../deep-generated/shaders/X3XfRM-Radiance_Cascades_3D.md) |
| #250 Path traced GI / 多 buffer path traced GI 实验 | 生成记录，待确认深度（reviewed_code_preview_limited） | 一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 bloom 分成不同 pass，只对 GI 部分做历史累积，以获得更锐利的实时全局光照结果。 | [doc](../../../deep-generated/shaders/Wt3XRX-Path_traced_GI.md) |
| #888 Cheap curvature / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Cheap curvature 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance fie… | [doc](../../../deep-generated/shaders/Xts3WM-Cheap_curvature.md) |
| #823 Sphere - occlusion / Sphere - occlusion 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Sphere - occlusion 是一个Sphere - occlusion 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / … | [doc](../../../deep-generated/shaders/4djSDy-Sphere_-_occlusion.md) |

本章学习目标：掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。

## 本章技术分布

- Shader 数量：15
- 难度范围：2-5
- 角色结构：教程 6，参考 5，核心 4
- 预览能力：完整可预览 14，视觉可预览 1
- 整理质量：已深读 11，结构化草稿 2，其他生成/未知 2

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 14 |
| 技术实现/几何生成/SDF_Raymarching | 13 |
| 技术实现/渲染与材质/法线_阴影_AO | 10 |
| 技术实现/几何生成/解析几何求交 | 9 |
| 技术实现/渲染与材质/路径追踪 | 9 |
| 技术实现/状态与模拟/反馈 Buffer | 9 |
| 技术实现/运行能力/依赖外部媒体 | 8 |
| 技术实现/状态与模拟/多 Pass 管线 | 8 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 7 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 7 |
| 技术实现/程序信号/Hash_随机 | 6 |
| 技术实现/状态与模拟/时间累积 | 6 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 多 Pass 管线、反馈 Buffer 与时间累积（6）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/渲染与材质/路径追踪、技术实现/状态与模拟/多 Pass 管线、技术实现/状态与模拟/时间累积。 本章目标仍然是：掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #198 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI... | 5 | 参考 | 屏幕空间 GI 可以把 horizon 可见性压缩成 bitmask，降低重复遮挡计算。；G-buffer、horizon trace、temporal accumulation… |
| #220 Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实... | 5 | 参考 | 多 pass 可以把“光照探针缓存”和“最终相机画面”拆开，避免主 pass 一次性做完所有工作。；cubemap 数据可铺平成 2D 纹理布局，在 Shadertoy buff… |
| #250 Path traced GI / 多 buffer path traced GI 实验 | 5 | 参考 | GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。；previousSample 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。；间接光采样和体积雾合成分… |
| #310 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学... | 4 | 教程 | path tracing 示例可拆成随机数、采样方向、SDF 求交、显式光源采样、累积显示五层。；将 sample count 存在累计 buffer 的 alpha 里，ima… |
| #475 stochastic path tracer v1 / 教学型随机路径追踪器 | 5 | 参考 | 路径追踪场景可以同时保留 analytic intersection 和 SDF marching，按最近命中统一进入材质系统。；对 RGB fresnel 做随机单通道采样，是… |
| #620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景 | 5 | 参考 | 简单场景可以用解析求交替代 SDF march，把预算留给多采样和多 bounce。；emissive 面板不一定要是真几何，程序化图案也能作为光源参与路径累积。；通过 thro… |

### 相机射线与解析几何求交（5）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览。 本章目标仍然是：掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #799 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 5 | 教程 | 2D 可见性可以转成角域分段问题，而不是每个方向大量采样。；发光线段、墙体线段和天空光可共用同一套 angular visibility。；Buffer 存控制点状态，是实现 S… |
| #426 GLSL smallpt / GLSL 版 smallpt path tracer | 4 | 教程 | 用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。；自反馈 buffer 的 alpha 可保存累计样本… |
| #823 Sphere - occlusion / Sphere - occlusion 相关的程序视觉效果 | 2 | 教程 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。；法线、阴影、AO 与基础光照：掌握估算法线、漫反射、镜面、软阴影、… |
| #407 More spheres / 简单但完整的彩球 path tracer | 4 | 核心 | 对球和平面，解析求交比 raymarch 更简单也更准确。；网格分区可减少需要测试的球数量，是大量随机球体的基础优化。；DOF 通过镜头孔径随机偏移射线实现，motion blu… |
| #430 Shiny sphere lights / 解析几何灯光 demo | 4 | 核心 | 球体场景适合用解析求交和解析阴影，能避免 SDF marching 的步数噪声。；面光源阴影可以从角半径重叠关系入手，比采样多条 shadow ray 更便宜。；图像和声音用同一… |

### SDF 基元、布尔组合与 Raymarching（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #263 Soft Shadow Variation / raymarch 软阴影算法对照 shader | 3 | 教程 | 算法 demo 场景应尽量简单，方便看出阴影误差而不是被材质干扰。；保存前一次 march 距离，可以用很低成本改进软阴影最接近点估计。；对照模式用时间切换，适合录制或肉眼比较。… |
| #888 Cheap curvature / 以程序几何为核心的三维 shader | 3 | 教程 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；法线、阴影、AO 与基础光照：掌握估算法线、漫反射、镜面、软阴… |
| #75 Wet stone / 程序化湿石材质/形体 shader | 3 | 核心 | 随机大球减法是生成自然石块轮廓的有效办法。；粗 map 和细 map_detailed 分开，可兼顾速度和法线细节。；湿润材质主要靠高光、菲涅尔和暗部 AO，不只是颜色变深。 |

## 案例详解

### #799 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo

- 原站：https://www.shadertoy.com/view/dlcXR4
- 深读：[doc](../../../deep-generated/shaders/dlcXR4-Analytic_Direct_Lighting.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：5 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_analytic_2d_lighting）
- 技术标签：相机射线与解析几何求交、多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、解析几何求交、曲线_线段距离、SDF_Raymarching、鼠标、法线_阴影_AO
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 2D 解析直接光照和软阴影 demo。它把所有线段端点按角度排序，对每个角区间判断首个遮挡/发光线段，再解析积分天空光和 area line light，Buffer A 让线段端点可拖动。

**做法拆解**

这是 Common + Buffer A + Image 的交互式 2D 光照 shader。Common 定义 26 个点，也就是 13 条线段的端点，并提供从 Buffer A 读取点数据的函数。Buffer A 负责交互几何：首帧初始化所有端点；鼠标按下时查找距离鼠标最近的控制点并跟随拖动；第 25 个点还会随时间围绕第 24 个点做圆弧动画。 Image pass 在每个像素局部坐标下把所有端点转成相对向量，sortAngles() 对所有端点角度排序，把 0..2PI 切成若干角区间。每个区间取中间角，用 findIndex() 判断该方向首先命中的线段；如果没有命中线段，就对天空辐射做解析积分 integrateSkyRadiance()，否则对命中的 emissive line segment 做 integrateRadiance()。最终 calculateFluence() 累加整圈角域的可见辐射，输出 1 - 1/(1+fluence)^3 的显示映射，并用 SDF 把线段本体画在上层。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer self-feedback | 0:4dXGR8 | | Common | common | common.glsl | - | - |

**独特亮点**

2D 可见性可以转成角域分段问题，而不是每个方向大量采样。；发光线段、墙体线段和天空光可共用同一套 angular visibility。；Buffer 存控制点状态，是实现 Shadertoy 拖拽编辑器的轻量方式。；用 SDF 叠加线段可视化，能同时展示几何和光照结果。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#426 GLSL smallpt / GLSL 版 smallpt path tracer、#475 stochastic path tracer v1 / 教学型随机路径追踪器、#620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#310 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...

**边界与注意**

- 作者明确说明不处理相交线段，几何拓扑复杂时结果会不正确。
- 该方法是 2D 解析模型，不能直接泛化成 3D 场景全局光照。
- 端点数量固定为 26，扩展更多线段需要改常量和初始化数据。

### #263 Soft Shadow Variation / raymarch 软阴影算法对照 shader

- 原站：https://www.shadertoy.com/view/lsKcDD
- 深读：[doc](../../../deep-generated/shaders/lsKcDD-Soft_Shadow_Variation.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、2D SDF 图形、抗锯齿、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 raymarch 软阴影算法对照 shader。它用重复盒子和平面构造简单测试场景，在传统 h/(w*t) 阴影估计和 Sebastian Aaltonen 的三角修正版之间切换，用长投影展示改进后的软阴影质量。

**做法拆解**

场景距离场只有 sdPlane 和重复排列的 sdBox。castRay 负责从相机命中盒子/平面，calcNormal 和 calcAO 做常规法线与环境遮蔽。重点函数是 calcSoftshadow(ro, rd, mint, tmax, w, technique)。 当 technique==0 时，它使用传统 raymarch 软阴影公式 h/(w*t)，只根据当前距离和光线步长估算遮挡。当 technique==1 时，它使用 Sebastian Aaltonen 的改进思路：根据前一步距离 ph 与当前距离 h 估计 ray 上更接近遮挡物的点，用三角关系得到 y 和 d，再用 d/(w*max(0,t-y)) 更新阴影。mainImage 会按时间在两种 technique 之间切换，所以这是一个可视对照 demo。

**独特亮点**

算法 demo 场景应尽量简单，方便看出阴影误差而不是被材质干扰。；保存前一次 march 距离，可以用很低成本改进软阴影最接近点估计。；对照模式用时间切换，适合录制或肉眼比较。；重复 box 阵列能在一个画面中暴露多种距离/角度下的阴影表现。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#310 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...、#888 Cheap curvature / 以程序几何为核心的三维 shader、#75 Wet stone / 程序化湿石材质/形体 shader、#426 GLSL smallpt / GLSL 版 smallpt path tracer

**边界与注意**

- 源码中没有看到明确许可声明。
- 这不是完整渲染作品，而是特定软阴影公式的实验台。
- 分类时应优先标为 raymarch soft-shadow technique / rendering algorithm demo。

### #426 GLSL smallpt / GLSL 版 smallpt path tracer

- 原站：https://www.shadertoy.com/view/4sfGDB
- 深读：[doc](../../../deep-generated/shaders/4sfGDB-GLSL_smallpt.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：4 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、SDF_Raymarching、色调映射、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。

**做法拆解**

两 pass：Buffer A 负责路径追踪和累积，Image pass 只做 gamma 输出。initSpheres 用 9 个大/小 sphere 构造 smallpt 经典 Cornell box：超大球模拟墙面、两个物体球和顶光。intersect 做解析球求交。 radiance 是核心路径追踪循环，支持 DIFF、SPEC、REFR 三种材质：漫反射用随机半球 jitter，镜面用 reflect，折射用 Fresnel/Russian roulette 分支。Buffer A 每帧读取上一帧颜色和样本数 accum.a，把新样本平均进去。Image pass 对 buffer 结果做 clamp 和 pow(1/2.2)。

**独特亮点**

用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。；自反馈 buffer 的 alpha 可保存累计样本数，RGB 保存累计均值。；path tracer 文档要明确材质分支：diffuse、specular、refractive。；解析求交场景适合教学全局光，比 SDF raymarch 更直观。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#475 stochastic path tracer v1 / 教学型随机路径追踪器、#620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#799 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo、#310 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...

**边界与注意**

- 需要多帧收敛，自动截图仍有明显噪声。
- 原注释说明不支持 resize，累积 buffer 尺寸变化会破坏结果。
- 只支持固定球场景，不是通用 mesh/path tracing 管线。

### #198 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI...

- 原站：https://www.shadertoy.com/view/dsGBzW
- 深读：[doc](../../../deep-generated/shaders/dsGBzW-Screen_Space_Horizon_GI.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、键盘、麦克风_摄像头、鼠标、色调映射、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 12，keyboard 1；预览 视觉可预览

**为什么读它**

一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 bitmask 累积可见 horizon 角度贡献，最后通过时域累积降噪，在动态室内场景中展示彩色间接光。

**做法拆解**

这是多 pass 屏幕空间 GI 实验。Common 中定义解析盒体求交、场景 Trace、颜色打包和 TBN 工具；场景包括地板、窗、墙、桌子、盒子、发光平面等。Buffer A 是 G-buffer 和相机状态，保存鼠标、eye、position、sun direction，并渲染每个像素的材质、法线和深度。 Buffer B 是核心 horizon tracing。它在屏幕空间沿多个方向采样邻近像素，用 32 bit bitmask 记录被遮挡的 horizon 角度区间，新增可见角度才累加入射光。Buffer C 做 temporal accumulation，并用深度、法线和位置权重从上一帧重投影混合。Buffer D 拷贝 G-buffer，Image pass 最后做 ACES/film tonemap 输出。

**独特亮点**

屏幕空间 GI 可以把 horizon 可见性压缩成 bitmask，降低重复遮挡计算。；G-buffer、horizon trace、temporal accumulation、display 的 pass 分工很清晰。；重投影采样需要同时比较深度/位置和法线，避免把旧帧混错。；暗场景加彩色发光面适合验证多次反弹是否生效。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#250 Path traced GI / 多 buffer path traced GI 实验、#620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#475 stochastic path tracer v1 / 教学型随机路径追踪器、#220 Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实...

**边界与注意**

- 屏幕空间方法看不到屏幕外几何，遮挡和间接光有天然缺失。
- 注释也说明动态场景需要更好的 denoiser，当前只是简单时域累积。
- 本地截图偏暗，适合作为算法验证，不适合作为最终视觉风格样本。

### #220 Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实...

- 原站：https://www.shadertoy.com/view/X3XfRM
- 深读：[doc](../../../deep-generated/shaders/X3XfRM-Radiance_Cascades_3D.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：5 / 参考，优先级 94
- 整理质量：生成记录，待确认深度（reviewed_code_preview_limited）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、PBR、BRDF、粗糙度与金属度、解析几何求交、Cubemap、路径追踪、PBR_BRDF、反射_折射_Fresnel、可完整预览
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，buffer 1；预览 完整可预览

**为什么读它**

一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

Common pass 定义了场景几何、材质、天空光、太阳光、相交函数、GGX BRDF 等基础。Cubemap pass 将探针/方向数据塞进二维 cubemap 布局，逐级合并 radiance cascade。WeightedSample 会根据命中距离和 probe 位置估计可见性权重，用上一层级的射线距离帮助合并辐射信息。 Image pass 负责相机视图：先 ray trace 场景，如果命中表面，就从周围 probe 的 cubemap texel 中取间接光，再加太阳直射和材质响应。反射表面还会沿反射方向再次追踪并采样 cascades。作者说明中也提到这个方案有 temporal merging，所以会出现滞后和 flicker。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/音视频与输入/Cubemap、技术实现/渲染与材质/路径追踪 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

多 pass 可以把“光照探针缓存”和“最终相机画面”拆开，避免主 pass 一次性做完所有工作。；cubemap 数据可铺平成 2D 纹理布局，在 Shadertoy buffer 中模拟方向探针。；probe 合并时加入命中距离/可见性权重，可减轻漏光。；实验性 GI 文档要同时记录预览限制，避免错误截图污染后续训练笔记。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#198 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI...、#250 Path traced GI / 多 buffer path traced GI 实验、#475 stochastic path tracer v1 / 教学型随机路径追踪器

**边界与注意**

- 当前本地预览不完整，视觉结论必须以源码结构为主。
- 方案带有 temporal merging 的滞后和 flicker，作者也在说明中承认这一点。
- 属于复杂 GI 实验，不是可直接复制到普通单 pass shader 的小技巧。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/音视频与输入/Cubemap、技术实现/渲染与材质/路径追踪 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #250 Path traced GI / 多 buffer path traced GI 实验

- 原站：https://www.shadertoy.com/view/Wt3XRX
- 深读：[doc](../../../deep-generated/shaders/Wt3XRX-Path_traced_GI.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：5 / 参考，优先级 94
- 整理质量：生成记录，待确认深度（reviewed_code_preview_limited）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 7，texture 1；预览 完整可预览

**为什么读它**

一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 bloom 分成不同 pass，只对 GI 部分做历史累积，以获得更锐利的实时全局光照结果。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

Common 定义相机、SDF fractal scene、法线估计、Henyey-Greenstein 相函数、直接光和雾参数。Buffer B 负责主射线追踪，输出每个像素的命中位置。Buffer C 才是 GI 核心：如果命中物体，就用 cosine-weighted hemisphere sample 做间接光采样，并通过 previousSample(hit) 将当前 hit 投影回上一帧，在 3x3 邻域里找可接受的历史样本，实现只重投影 GI 的时域累积。 Buffer D 把 GI、直接光、发光项和体积散射合成：未命中处走背景/雾，命中处用 SDF 材质和 directLight，再沿视线分 FogSteps 累积体积光。Image pass 做 bloom 和 ACESFilm tonemap。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/Bloom_Glow 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。；previousSample 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。；间接光采样和体积雾合成分 pass，便于分别调噪声和清晰度。；对预览器来说，历史 buffer 自拷贝/反馈链路是必须重点验证的能力。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#198 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI...、#475 stochastic path tracer v1 / 教学型随机路径追踪器、#310 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...

**边界与注意**

- 当前本地预览黑屏，文档只记录代码结构；后续应修复 preview 对反馈 buffer 的支持后重截。
- 单帧 GI 噪声高，必须依赖多帧积累。
- 未在源码中看到明确许可声明。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/Bloom_Glow 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #310 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...

- 原站：https://www.shadertoy.com/view/MsdGzl
- 深读：[doc](../../../deep-generated/shaders/MsdGzl-Basic_Montecarlo.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、解析几何求交、SDF_Raymarching、色调映射、分形_空间折叠、Hash_随机、路径追踪
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。

**做法拆解**

Buffer A 是 path tracer。srand 用像素坐标和帧号初始化旧式随机数，cosineDirection 采样半球漫反射方向，uniformVector 用于金属粗糙反射。map 构造重复盒体和一个小球/地面，intersect 仍然用 sphere tracing 找第一个 SDF 命中。 calculateColor 最多做 4 次 bounce。每次命中后按材质选择 diffuse 或 metal，显式采样 sun light 和 sky dome light，再把 colorMask 乘上表面颜色继续弹射，形成间接光。主函数从上一帧 buffer 读累计值，第一帧清零，然后 data += vec4(calculateColor(ro, rd), 1.0)。Image pass 把累计颜色除以样本数，做 tone map、gamma 和 vignette。

**独特亮点**

path tracing 示例可拆成随机数、采样方向、SDF 求交、显式光源采样、累积显示五层。；将 sample count 存在累计 buffer 的 alpha 里，image pass 可直接 rgb/a 得到收敛结果。；低质量随机数会显著影响噪点和偏差，作者也在描述里明确提示。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#250 Path traced GI / 多 buffer path traced GI 实验、#426 GLSL smallpt / GLSL 版 smallpt path tracer、#620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#799 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo

**边界与注意**

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 本地截图只跑了有限帧，画面噪点会比长时间累积更强。

### #475 stochastic path tracer v1 / 教学型随机路径追踪器

- 原站：https://www.shadertoy.com/view/4ddcRn
- 深读：[doc](../../../deep-generated/shaders/4ddcRn-stochastic_path_tracer_v1.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体、水体与海面、解析几何求交、SDF_Raymarching、Cubemap、纹理采样
- Pass/Input：pass buffer 1，image 1；input buffer 2，cubemap 1；预览 完整可预览

**为什么读它**

一个教学型随机路径追踪器。它把解析球体和 SDF 水面放在同一场景里，支持反射、折射、滤色、简单体散射和环境贴图，并通过 Buffer A progressive accumulation 降噪。

**做法拆解**

两 pass：Buffer A 做路径追踪并把结果累加到自身，Image 读取 Buffer A 做 sqrt((c.xyz*4096.0)/c.w) 显示。Buffer A 同时支持 analytic ray tracing 和 SDF ray marching：SceneIntersect 测试一组随机球和材质展示球，SceneMarch 用 DistanceToObject 处理水面/水盒等 SDF 几何，最后取二者最近命中。 材质系统包含反射、折射、滤色、发光、diffuse 和散射概率。TraceOneRay 每次命中后用 Schlick fresnel 随机选择反射、折射或 diffuse bounce；如果材质 RGB fresnel 不同，还会随机保留单个色彩通道并乘 3，模拟波长拆分。散射介质由 scatterStack 管理，进入/离开折射物时 push/pop。每条路径先从相机向前追踪并记录 colorHits，最后从深到浅反向合成 diffuse 和 emission。

**独特亮点**

路径追踪场景可以同时保留 analytic intersection 和 SDF marching，按最近命中统一进入材质系统。；对 RGB fresnel 做随机单通道采样，是低成本展示色散/彩色反射的一种方式。；介质散射用 stack 管理 inside/outside 状态，比全局布尔更能处理嵌套折射。；Buffer 自反馈累积时，Image pass 只负责曝光/开方显示，职责分离清楚。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#426 GLSL smallpt / GLSL 版 smallpt path tracer、#250 Path traced GI / 多 buffer path traced GI 实验、#198 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI...

**边界与注意**

- Buffer 输出用 colorSum/4096 + backpixel，收敛和曝光强绑定，调参不直观。
- NUM_SAMPLES=1、NUM_ITERS=7 噪声明显，单帧预览只能看结构。
- 代码是实验性 path tracer，物理准确和实时性能之间做了很多近似。

### #823 Sphere - occlusion / Sphere - occlusion 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/4djSDy
- 深读：[doc](../../../deep-generated/shaders/4djSDy-Sphere_-_occlusion.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：2 / 教程，优先级 94
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：相机射线与解析几何求交、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、鼠标、音乐 FFT、纹理采样、视频输入
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Sphere - occlusion 是一个Sphere - occlusion 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 hash2、iPlane、mainImage、sphIntersect、sphOcclusion 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：150 - GLSL 字节数：5188 - 主要函数名：hash2, iPlane, mainImage, sphIntersect, sphOcclusion - bufferReads: 0 - textureSamples: 1 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 7 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 hash2、iPlane、mainImage、sphIntersect、sphOcclusion 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。；法线、阴影、AO 与基础光照：掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。；技术实现/几何生成/解析几何求交

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#888 Cheap curvature / 以程序几何为核心的三维 shader、#620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#799 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo、#209 Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000129-4djSDy-Sphere_-_occlusion/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 hash2、iPlane、mainImage、sphIntersect、sphOcclusion 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #888 Cheap curvature / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/Xts3WM
- 深读：[doc](../../../deep-generated/shaders/Xts3WM-Cheap_curvature.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：3 / 教程，优先级 94
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、音乐 FFT、视频输入、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

Cheap curvature 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、simulation / iterative state。它还会采样 cubemap 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 curv、curv2、mainImage、map、march 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；simulation: simulation / iterative state；texture-sampling: texture / media sampling。 - GLSL 行数：137 - GLSL 字节数：4183 - 主要函数名：curv, curv2, mainImage, map, march, mm2, norcurv - bufferReads: 0 - textureSamples: 2 - loops: 1 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 22 - lightingMentions: 1 - derivativeMentions: 2 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:cubemap /media/a/0681c014f6c88c356cf9c0394ffe015acc94ec1474924855f45d22c3e70b5785.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 curv、curv2、mainImage、map、march、mm2 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cub…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；法线、阴影、AO 与基础光照：掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#823 Sphere - occlusion / Sphere - occlusion 相关的程序视觉效果、#75 Wet stone / 程序化湿石材质/形体 shader、#209 Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader、#263 Soft Shadow Variation / raymarch 软阴影算法对照 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-Xts3WM-Cheap_curvature/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 curv、curv2、mainImage、map、march、mm2 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景

- 原站：https://www.shadertoy.com/view/DstcWn
- 深读：[doc](../../../deep-generated/shaders/DstcWn-Raytraced_Rolling_Ball.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、相机射线与解析几何求交、解析几何求交、SDF_Raymarching、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

Raytraced Rolling Ball 是一个实时伪路径追踪走廊场景。它用解析球体/盒体求交、程序化 emissive 方格、多跳粗糙反射和 temporal accumulation 生成彩色全局光照，再用深度场景深和硬件 bloom 做最终镜头感。适合学习小场景 path tracing、发光材质传播和 buffer 后处理分工。

**做法拆解**

结构是 Buffer A + Image。Buffer A 负责渲染和时间积累。场景求交由 intersect 在一个滚动球和盒状走廊内表面之间取最近命中，球用解析 sphere intersection，走廊用改造的 box intersection。球和墙面的图案来自 distField / distField2，用随机 cell、旋转条纹和方格生成 emissive 面板。 每个像素每帧做 sampNum=12 个采样，每条路径最多 3 次 bounce。命中表面后先把当前 emissive 乘以 throughput 累加，再把 throughput 乘以表面颜色，下一跳用 reflect 和 cosine hemisphere 方向按 roughness 混合。这样可以让彩色发光格子通过反射和多跳把颜色带到球体、墙面和地面上。 Buffer A 的 alpha 存第一跳距离，颜色和上一帧同像素结果混合做 temporal accumulation。源码也说明没有 camera reprojection，因此运动时会有时间模糊。Image pass 读取 Buffer A，用 DpthFld 按 alpha 深度做 25 taps 景深，再用 HARDWARE_BLOOM 从 mip/随机偏移采样亮部，最后做彩色暗角和 gamma。

**独特亮点**

简单场景可以用解析求交替代 SDF march，把预算留给多采样和多 bounce。；emissive 面板不一定要是真几何，程序化图案也能作为光源参与路径累积。；通过 throughput *= surfaceColor 可以模拟彩色反射对后续 bounce 的染色。；alpha 通道存线性距离，后处理阶段就能做景深。；用上一帧 buffer 混合能降低路径追踪噪声，但运动画面会产生拖影。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#250 Path traced GI / 多 buffer path traced GI 实验、#198 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI...、#475 stochastic path tracer v1 / 教学型随机路径追踪器、#426 GLSL smallpt / GLSL 版 smallpt path tracer

**边界与注意**

- 这是实时伪路径追踪，采样数和 bounce 数都较低，噪声明显。
- temporal accumulation 没有重投影，球体和相机运动时会产生模糊。
- bloom 使用 mip/jitter 的硬件近似，便宜但不可精确控制亮部扩散。

### #407 More spheres / 简单但完整的彩球 path tracer

- 原站：https://www.shadertoy.com/view/lsX3DH
- 深读：[doc](../../../deep-generated/shaders/lsX3DH-More_spheres.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、SDF_Raymarching、Blur_Gaussian_Bokeh、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。

**做法拆解**

单 Image pass，无外部资源。intersectPlane 和 intersectUnitSphere 做解析求交，getSpherePosition/getMovingSpherePosition 在网格中生成静态和运动球，getSphereColor 给每个格子随机颜色。trace 遍历网格附近候选球，返回最近命中、法线、距离和材质。 mainImage 中多 sample 构造随机相机射线，包含 depth of field；命中后用 cosWeightedRandomHemisphereDirection2 进行半球重要性采样，多次 bounce 累积路径追踪颜色。运动球位置随时间采样，因此可呈现 motion blur。

**独特亮点**

对球和平面，解析求交比 raymarch 更简单也更准确。；网格分区可减少需要测试的球数量，是大量随机球体的基础优化。；DOF 通过镜头孔径随机偏移射线实现，motion blur 通过时间随机采样实现。；余弦加权半球采样是 diffuse path tracing 的基础模板。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#250 Path traced GI / 多 buffer path traced GI 实验、#426 GLSL smallpt / GLSL 版 smallpt path tracer、#198 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI...

**边界与注意**

- 单 pass 没有跨帧累积，截图噪声明显。
- 场景几何简单，重点在采样算法而非复杂材质。
- 权利标记含 creative commons/commercial restriction，公开用途要过滤。

### #430 Shiny sphere lights / 解析几何灯光 demo

- 原站：https://www.shadertoy.com/view/ltjGDd
- 深读：[doc](../../../deep-generated/shaders/ltjGDd-Shiny_sphere_lights.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、音频、鼠标、键盘与交互控制、解析几何求交、SDF_Raymarching、Sound Pass 合成声音、Value_Perlin_Simplex 噪声、法线_阴影_AO、路径追踪
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析几何灯光 demo。它用 27 个球构成阵列，每秒选一个球作为发光球，结合解析相交、面积阴影、环境遮蔽和一次反射，展示球面光源在简单几何场景中的柔和阴影与高光。

**做法拆解**

Image pass 维护 SPH 27 个球。每一秒用 spI = floor(mod(time, float(SPH))) 选中一个球作为球面光 L，并让它的半径短暂脉冲。sphIntersect 做解析球求交；trace 找最近命中球；地面则用平面相交补齐接触面。 光照主要在 shade：sphLight 计算球面光照强度，sphAreaShadow 用两个球面角半径的重叠关系估计面积阴影，sphOcclusion 与 occlusion 做球体互遮蔽，reflections 沿反射方向再次检查球相交并给出 tinted reflection。Sound pass 生成持续 hum 和每秒一颗球对应的 bell hit，和图像里的选中球同步。

**独特亮点**

球体场景适合用解析求交和解析阴影，能避免 SDF marching 的步数噪声。；面光源阴影可以从角半径重叠关系入手，比采样多条 shadow ray 更便宜。；图像和声音用同一个离散时间索引驱动，能让视听事件对齐。；对固定少量对象，数组循环比构建通用 BVH 更直接。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#407 More spheres / 简单但完整的彩球 path tracer、#426 GLSL smallpt / GLSL 版 smallpt path tracer、#475 stochastic path tracer v1 / 教学型随机路径追踪器、#620 Raytraced Rolling Ball / 实时伪路径追踪走廊场景

**边界与注意**

- 反射只做一次解析命中，不是完整多次反弹全局光。
- 27 球循环在 shader 中写死，扩展到大量动态物体会很快变贵。
- 自动截图不记录声音体验，文档只能说明 sound pass 的生成逻辑。

### #75 Wet stone / 程序化湿石材质/形体 shader

- 原站：https://www.shadertoy.com/view/ldSSzV
- 深读：[doc](../../../deep-generated/shaders/ldSSzV-Wet_stone.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、PBR_BRDF
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化湿石材质/形体 shader。它通过对球体连续 smooth subtract 生成破碎石块轮廓，用 fbm 位移提供粗糙表面，再用 AO、角落遮蔽、噪声调色和多层高光表现潮湿石头的反光质感。

**做法拆解**

单 Image pass。rock 从球体开始，用多个随机方向的大球做 smooth subtraction，把规则球削成不规则石块。map 再叠加 fbm 位移，并与地面平面 union。 map_detailed 用高频 fbm 计算更细法线，getOcclusion 同时估计 AO 和角落遮蔽。材质 getStoneColor 用噪声生成沙/深色基底混合，再叠加 diffuse、两层 specular 和接近白色的菲涅尔，让石头表面像覆盖薄水膜。

**独特亮点**

随机大球减法是生成自然石块轮廓的有效办法。；粗 map 和细 map_detailed 分开，可兼顾速度和法线细节。；湿润材质主要靠高光、菲涅尔和暗部 AO，不只是颜色变深。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#209 Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader、#888 Cheap curvature / 以程序几何为核心的三维 shader、#263 Soft Shadow Variation / raymarch 软阴影算法对照 shader、#310 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...

**边界与注意**

- 场景固定，只有一块石头和地面。
- 材质是经验式近似，不是严格 PBR。
- 适合归类到“程序岩石/湿材质/SDF 单物体”。

### #209 Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader

- 原站：https://www.shadertoy.com/view/4l2XWK
- 深读：[doc](../../../deep-generated/shaders/4l2XWK-Bumped_Sinusoidal_Warp.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、高度场追踪、SDF_Raymarching、纹理采样、Domain Warping、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个正弦反馈 warp 的 bump mapped 平面 shader。它用多层 sin/cos 坐标反馈生成高度场，再用差分法线和点光源把二维纹理渲染成金属浮雕般的褶皱表面。

**做法拆解**

W(vec2 p) 是核心 warp：坐标先放大，然后三轮叠加 cos(p.yx*3...) 和 sin(p.yx...) 的反馈扰动，每轮再乘以 1.3，最后加一点 jitter 并映射到 [-1,1]。bumpFunc 直接返回 length(W(p))*.7071，把二维 warp 的长度当作高度场。 主渲染不是 raymarch 复杂几何，而是对一个平面求交后，根据 bumpFunc 的局部差分生成法线，做点光源、specular、Fresnel、反射色和纹理调制。画面中真实的凹凸感主要来自法线扰动和高光，而不是改变几何轮廓。

**独特亮点**

多轮 p += sin/cos(p.yx) 能快速生成流动褶皱。；高度场不一定要存纹理，可以从 warp 函数实时计算。；bump mapping 加强高光后，可以让平面看起来像真实雕刻表面。；少量 jitter 可减轻高频区域的规则锯齿。

**学习动作**

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

**对照阅读**

#75 Wet stone / 程序化湿石材质/形体 shader、#823 Sphere - occlusion / Sphere - occlusion 相关的程序视觉效果、#888 Cheap curvature / 以程序几何为核心的三维 shader、#799 Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo

**边界与注意**

- 轮廓仍是平面，近边缘或大视差下不会有真实几何遮挡。
- 材质观感高度依赖光照方向和高光参数。
- 结构是抽象 warp，不对应可控物体形状。
