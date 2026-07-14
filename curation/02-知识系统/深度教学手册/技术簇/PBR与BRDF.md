# 技术簇：PBR、BRDF、面积光与路径采样

[返回技术簇目录](说明.md)

对应章节：[PBR、BRDF、粗糙度与金属度](../03-材质与后处理/03-PBR与BRDF.md)

PBR 章节不要只按“看起来真实”来学。这里至少有三条不同主线：材质公式如何响应光、光源/环境如何被采样、路径追踪如何把多次反弹和多种材质 lobe 组织起来。学习顺序应从可控公式开始，再进入 IBL 缓存和 Monte Carlo 采样。

## PBR/BRDF 学习判别地图

PBR 学习最容易混乱的地方，是把“公式正确”“环境光正确”“采样正确”“路径追踪正确”“成片像产品渲染”当成同一个目标。实际上这些 shader 分别解决不同问题：有的把 D/G/F 拆成课件，有的用参数矩阵观察 roughness，有的在 Shadertoy buffer 里临时搭 IBL 预计算，有的讲 PDF 和 MIS，有的只是实时面积光近似，有的进入渐进 path tracer。读每个案例前先判断它在解决哪一层。

| 学习分支 | 先问的问题 | 代表案例 | 核心差异 | 适合学到什么 |
|---|---|---|---|---|
| Microfacet 公式课件 | 是否要先把 D/G/F、roughness、metallic、F0 和能量分配拆清楚？ | [[SH17C] Physically Based Shading](../../../01-深读源文档/逐篇分析/4sSfzK-_SH17C_Physically_Based_Shading.md) | 它是 shader 内 PBR 课件：UI、公式图、参数和 3D 材质联动，比普通材质球更适合零基础理解。 | D/V/F 分量、metal/dielectric 区别、roughness 参数、状态 buffer 和教学 UI。 |
| 传统 BRDF 参数实验室 | 是否需要在可控球阵里观察 roughness、density、反射/折射递归如何改变材质？ | [Cook-Torrance](../../../01-深读源文档/逐篇分析/XsXXDB-Cook-Torrance.md) | 传统 sphere/plane ray tracer，参数网格清楚，但不是现代 IBL/PBR 管线；`density` 也不是体积密度。 | Beckmann/Cook-Torrance、硬阴影、参数矩阵、有限深度反射/折射递归。 |
| 最小直接光 PBR 场景 | 是否只想验证一个简单 SDF 场景上的 GGX/Schlick/roughness 结构？ | [Physically-based SDF](../../../01-深读源文档/逐篇分析/XlKSDR-Physically-based_SDF.md) | 几何很轻，适合把注意力放在 BRDF 函数和直接光；不要提前引入 IBL atlas 或路径追踪噪声。 | map/material separation、GGX 直接光、法线/AO、最小 PBR renderer。 |
| Shadertoy IBL 材质实验台 | 是否在没有标准预过滤 cubemap 的情况下，近似粗糙环境反射并做材质 UI？ | [Image Based PBR Material](../../../01-深读源文档/逐篇分析/ld3SRr-Image_Based_PBR_Material.md) | 几何只是一个球，重点是滑杆、roughness/scratch buffer、cubemap importance sampling 和材质实验结构。 | slider state、roughness map、金属复折射率 Fresnel、sharp/blur cubemap 近似。 |
| 完整 split-sum IBL 管线 | 是否真的把 diffuse irradiance、specular prefilter 和 BRDF LUT 拆成缓存？ | [PBR + IBL](../../../01-深读源文档/逐篇分析/3tlBW7-PBR_IBL.md) | BufferB/BufferC 模拟引擎里的 IBL 预计算：SH diffuse、roughness atlas、BRDF LUT，再由 Image 组合材质球。 | spherical harmonics、GGX prefilter、BRDF integration LUT、atlas/state pixel 数据流。 |
| PBR 静物/产品级综合 | PBR 是否已经和复杂 SDF 静物、材质 ID、辅助纹理和玻璃薄层合在一起？ | [Old watch (IBL)](../../../01-深读源文档/逐篇分析/lscBW4-Old_watch_IBL_.md) | 不再是单球实验，而是 Common 几何/材质、Buffer A 辅助纹理、Buffer B BRDF LUT、Image IBL 和玻璃层的产品静物管线。 | material id、bounding 优化、AO/roughness/metallic、玻璃 overlay、成片级数据流。 |
| 直接光采样与 MIS | 问题是否从“BRDF 长什么样”变成“用什么估计器采样直接光更低噪”？ | [Direct Light using MIS](../../../01-深读源文档/逐篇分析/4sSXWt-Direct_Light_using_MIS.md)、[Veach 1997 Fig 9.4](../../../01-深读源文档/逐篇分析/lsV3zV-Veach_1997_Fig_9.4.md)、[Path tracing cornellbox with MIS](../../../01-深读源文档/逐篇分析/4lfcDr-Path_tracing_cornellbox_with_MIS.md)、[Path Tracer MIS (progressive)](../../../01-深读源文档/逐篇分析/MsXfz4-Path_Tracer_MIS_progressive_.md) | 核心是 BSDF sampling、light sampling、PDF 单位和 MIS 权重；Direct Light/Veach 负责估计器对照，Cornell MIS 负责把 NEE 与 BRDF hit-light 权重放进 path tracer bounce，Progressive MIS 负责把同一估计器放进状态像素、纹理 GGX 和长期运行平均。 | area/solid-angle PDF 转换、选灯概率、balance/power heuristic、三栏收敛对照、bounce-level MIS、feedback buffer 累积。 |
| 实时面积光高光近似 | 光源有尺寸后，高光是否通过 closest point 和有效 roughness 近似，而不是完整采样积分？ | [Area lights](../../../01-深读源文档/逐篇分析/ldfGWs-Area_lights.md)、[Analytic Direct Lighting](../../../01-深读源文档/逐篇分析/dlcXR4-Analytic_Direct_Lighting.md) | 它们解决“光源形体如何改变高光/可见性”，不是完整 path tracer；适合接在点光 BRDF 之后。 | sphere/tube light、closest point、light size broadened specular、遮挡与能量边界。 |
| Disney BRDF path tracer | 是否进入随机 bounce、BRDF lobe 概率、PDF/throughput 和逐帧累积？ | [Path Tracing (Disney BRDF)](../../../01-深读源文档/逐篇分析/cll3R4-Path_Tracing_Disney_BRDF_.md) | SDF 只提供测试场，重点是 diffuse/specular lobe、GGX VNDF、`brdf.rgb/brdf.a` throughput、Buffer A raw frame、Buffer B running average 和 ACES 输出。 | lobe sampling、per-bounce state、raw/accumulated/tonemapped frame、相机刷新、状态像素。 |
| Disney BSDF 与透明状态 | 材质系统是否包含 transmission、IOR、inside/outside 和 Beer 吸收？ | [Path Tracing (Disney BSDF)](../../../01-深读源文档/逐篇分析/Dtl3WS-Path_Tracing_Disney_BSDF_.md) | 在 BRDF 骨架上加入 `specTrans/ior/absorption`、`State`、specular refraction、Beer absorption、texture bump、cubemap 和 first-depth reprojection 接口；不是完整 Disney principled。 | BSDF lobe、transparent state、last IOR、Beer absorption、depth/reprojection/accumulation。 |
| 光谱透明和色彩科学 | 是否需要按波长采样、转 XYZ/sRGB，并处理波长相关 IOR？ | [Spectral Path Tracer Test](../../../01-深读源文档/逐篇分析/4s3cRr-Spectral_Path_Tracer_Test.md) | 这层已经从 RGB PBR 进入光谱路径追踪；CIE 表、色域转换、介质模型和收敛成本都是主体。 | wavelength sampling、CIE observer、Cauchy/Sellmeier IOR、光谱噪声和显示转换。 |
| 入门 path tracing 边界 | 是否只是先学路径追踪闭环，还没进入 PBR/Disney 材质系统？ | [Basic Montecarlo](../../../01-深读源文档/逐篇分析/MsdGzl-Basic_Montecarlo.md)、[GLSL smallpt](../../../01-深读源文档/逐篇分析/4sfGDB-GLSL_smallpt.md)、[Simple path tracer](../../../01-深读源文档/逐篇分析/4tl3z4-Simple_path_tracer.md) | 它们适合学 path tracing 结构，但不是 PBR/BRDF 章节的终点；Basic Montecarlo 讲 progressive accumulation 和显式 sun/sky sampling，GLSL smallpt 讲 DIFF/SPEC/REFR 与 Fresnel 分支，Simple path tracer 讲单帧左右分屏和 next-event estimation 降噪动机。 | diffuse/specular/refraction 基础路径、progressive mean、Fresnel branch、NEE、累积、最小渲染方程直觉。 |

推荐学习顺序：

1. 从 `[SH17C] Physically Based Shading` 或 `Cook-Torrance` 开始，把 D/G/F、roughness、metallic/F0、diffuse/specular 混合看成可观察分量。
2. 读 `Physically-based SDF`，把公式接到一个最小 raymarched 场景，确认几何、法线、材质 ID 和 BRDF 之间的接口。
3. 读 `Image Based PBR Material`，理解粗糙反射、roughness map、cubemap 采样和材质 UI；这是从公式进入材质实验台的过渡。
4. 读 `PBR + IBL`，把 diffuse SH、specular prefilter、BRDF LUT 和 Image pass 组合成完整 IBL 数据流。
5. 读 `Area lights`，补“光源有尺寸后高光怎么变”的实时近似，再读 `Direct Light using MIS` 和 `Veach 1997 Fig 9.4` 理解采样估计器。
6. 读 `Path Tracing (Disney BRDF)`，把 PBR lobe 放进 Monte Carlo path tracer；再读 `Path Tracing (Disney BSDF)` 加透明 lobe 和介质状态。
7. `Old watch (IBL)` 作为综合应用：几何、材质 ID、辅助纹理、IBL、玻璃层和后期一起服务产品静物。
8. 最后读 `Spectral Path Tracer Test`，理解 RGB PBR 与光谱透明之间的成本和色彩科学差异。

常见误分边界：

- PBR 不是“高光更真实”的同义词；必须能说清材质参数、BRDF 项、光照输入和色彩空间。
- 直接采 cubemap 不等于 IBL；IBL 至少要区分 diffuse irradiance、prefiltered specular 和 BRDF LUT 或其近似。
- roughness 不只是模糊参数；它进入 NDF、visibility、prefilter mip/atlas、采样 lobe 和噪声分布。
- MIS 是估计器组合，不是把 light sampling 和 BSDF sampling 平均；PDF 测度不统一时结果会错。
- 面积光近似不等于完整面积光积分；closest point 和有效 roughness 很适合实时，但遮挡和能量会有边界。
- Path tracer 噪声不是贴图噪声；学习时要看 sample count、累积 reset、lobe PDF、throughput 和 tonemap。
- Disney BRDF/BSDF 示例通常只实现部分 lobe，不要误称完整生产级 principled renderer。
- 产品静物案例的价值在管线组织和材质层，不是直接复用 SDF 怀表/茶具造型。

前端和 AI 检索建议：

- PBR 详情页先显示“本案例的学习层级”：公式课件、参数网格、IBL 实验台、split-sum IBL、面积光近似、MIS、BRDF path tracer、BSDF 透明、光谱路径。
- 对公式类案例提供 D/G/F、diffuse/specular、roughness/metallic 矩阵；对 IBL 类案例提供 env/SH/prefilter/LUT 数据流；对 path tracer 类案例提供 lobe/PDF/throughput/bounce/accumulation 调试。
- AI 查询“PBR 材质球”“金属粗糙度”“IBL”“面积光”“MIS”“Disney BSDF”“光谱色散”时，应先按分支选案例，再返回源码路径和可改写实验，而不是只返回所有 `PBR_BRDF` 标签案例。

## 簇 1：Microfacet 公式课件

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把 D/G/F、roughness、metallic、diffuse/specular 能量分配讲清楚。 |
| 最小案例 | `Cook-Torrance` |
| 标准案例 | `[SH17C] Physically Based Shading` |
| 变体案例 | `Physically-based SDF` |
| 边界案例 | `PBR + IBL`：也有完整 BRDF，但学习重点更偏环境光预计算和缓存。 |

核心读法：

1. 先固定几何、光源和相机，只调材质参数。
2. 把 BRDF 拆成 normal distribution、geometry/visibility、Fresnel、diffuse 和 energy compensation。
3. 单独观察 roughness 如何改变高光宽度和能量。
4. 单独观察 metallic 如何把 base color 从 diffuse 转移到 specular F0。
5. 看 shader 是否提供图解、参数网格或交互 UI。

常见误解：

- PBR 不是“加一个 Fresnel 高光”。
- roughness 不只是 blur 参数，它进入 NDF、visibility 和 IBL mip/prefilter。
- metallic 不应简单让物体变灰或变亮；金属通常没有介质漫反射。

练习路线：

1. 实现 Lambert diffuse + Schlick Fresnel。
2. 加 GGX NDF 和 Smith geometry。
3. 做 4x4 roughness/metallic 材质矩阵。
4. 输出 D、G、F、diffuse、specular 分量分屏。

前端展示建议：

- D/G/F contribution view。
- roughness/metallic 参数矩阵。
- diffuse/specular 能量分配条。
- 公式页和最终材质球联动。
- UI state buffer inspector。

## 簇 2：IBL、预滤波环境与 BRDF LUT

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把环境贴图转成材质可用的 diffuse irradiance、prefiltered specular 和 BRDF LUT。 |
| 最小案例 | `Image Based PBR Material` |
| 标准案例 | `PBR + IBL` |
| 变体案例 | `Old watch (IBL)` |
| 边界案例 | `Playing marble`：有环境反射/折射，但不是完整 PBR/IBL 管线。 |

核心读法：

1. 找环境输入：cubemap、equirectangular projection、纹理或程序天空。
2. 区分 diffuse irradiance 和 specular radiance。
3. 看 diffuse 是否用 spherical harmonics 或低频卷积缓存。
4. 看 specular 是否按 roughness 做 GGX importance sampling prefilter。
5. 看 split-sum BRDF LUT 如何与 prefiltered env 合成。
6. 看 buffer/atlas 布局和重算触发条件。

常见误解：

- 直接采 cubemap 不是 IBL 管线。
- diffuse IBL 和 specular IBL 的频率需求不同，不能用同一张模糊图糊弄。
- Shadertoy 里的 atlas 和固定状态像素是环境约束下的工程做法，迁移到引擎要重写资源布局。

练习路线：

1. 先用 cubemap 反射做镜面环境。
2. 为 roughness 生成 3-5 级 prefilter atlas。
3. 生成一个 2D BRDF integration LUT。
4. 把 diffuse SH、prefiltered specular 和 BRDF LUT 接入同一材质球阵列。

前端展示建议：

- environment/cubemap 原图。
- diffuse irradiance 或 SH 系数。
- specular prefilter roughness atlas。
- BRDF LUT。
- IBL 关闭/开启、直接光/环境光分屏。

## 簇 3：直接光采样与 MIS

| 字段 | 内容 |
|---|---|
| 学习问题 | 为什么只按 BRDF 采样或只按光源采样都会失败，MIS 如何用 PDF 权重合并估计器。 |
| 最小案例 | `Direct Light using MIS`：三栏 direct-light estimator 锚点；做对照展示时要固定 split/mouse 条件，否则源码默认全屏 MIS。 |
| 标准案例 | `Veach 1997 Fig 9.4`：多光源、多粗糙度平面、键盘切换采样策略和 progressive accumulation 的标准 MIS 实验台。 |
| 变体案例 | `Path tracing cornellbox with MIS`：单 pass Cornell path tracer 内的 NEE + BRDF hit-light balance heuristic；`Path Tracer MIS (progressive)`：把同一双估计器推进到 Buffer A 自反馈，前三个像素存 accumulation start / camera pos / camera dir，复杂材质由纹理、roughness 贴图和 normal map 展开，Buffer A 存运行平均，Image 只显示。 |
| 边界案例 | `Simple path tracer`：只做球光源 next-event estimation 左右分屏，不补算 BRDF/light PDF 和 MIS 权重，适合作为进入本簇前的动机案例。 |

核心读法：

1. 建立同一场景下的 light sampling、BRDF sampling、MIS 三栏对照，并固定 split 条件保证三栏同时可见。
2. 分清面积 PDF、立体角 PDF 和选灯概率。
3. 对每条路径都要能算出两种策略下的 PDF。
4. 只有两种策略都可能生成同一路径时，MIS 权重才有意义。
5. 观察小亮光源、粗糙材质、高光材质各自的失败模式。
6. 进入 progressive 变体时，把颜色累积方式单独拆开：有些案例存累计和再由 Image pass 除以帧数，有些案例像 `Path Tracer MIS (progressive)` 直接在 Buffer A 里存运行平均。

常见误解：

- MIS 不是简单把两个结果平均。
- PDF 单位不统一时，MIS 权重会失真。
- 直接光 MIS 不等于完整路径追踪；它只解决一部分采样方差。
- feedback buffer 里存“累计和”还是“运行平均”会改变显示 pass 的职责，不能混用。

练习路线：

1. 写一个 Cornell box 或简单球光场景。
2. 实现 light sampling 并输出 light PDF。
3. 实现 BRDF sampling 并输出 BRDF PDF。
4. 用 balance/power heuristic 合并。
5. 用 1/16/256 帧收敛图比较三种策略。
6. 加入状态像素和运行平均，把相机移动、鼠标重置和历史帧失效条件写成可调试输出。

前端展示建议：

- light-only、BRDF-only、MIS 三栏。
- light PDF、BRDF PDF、MIS weight 热力图。
- sample source debug color。
- 帧数收敛曲线。
- 采样模式和重置状态。
- progressive 运行平均、状态像素和当前帧编号 inspector。

## 簇 4：面积光近似与高光形状

| 字段 | 内容 |
|---|---|
| 学习问题 | 光源有尺寸后，高光为什么变宽、变形，并且不再只指向光源中心。 |
| 最小案例 | `Area lights` |
| 标准案例 | `Direct Light using MIS` 的球形面积光采样 |
| 变体案例 | `Analytic Direct Lighting`、`Area lights` 的管灯/球灯对比 |
| 边界案例 | `Bloom/God rays` 类后期光束：视觉上有亮光扩散，但不是面积光照明。 |

核心读法：

1. 先区分点光、球灯、矩形灯、管灯。
2. 看高光方向是否寻找光源形体上“最接近反射方向”的点。
3. 看光源半径是否影响有效 roughness 或 specular lobe。
4. 看阴影是否仍用点光近似，还是按面积光采样。
5. 把面积光近似和真实 Monte Carlo 面积采样分开评价。

常见误解：

- 面积光不是把点光半径调大。
- 后期 bloom 不会改变 BRDF 高光形状。
- 单次近似很适合实时教学，但不能替代完整积分。

练习路线：

1. 从点光 Lambert + GGX 开始。
2. 把光源改成球体并显示其屏幕/世界半径。
3. 用最近反射方向点近似 glossy highlight。
4. 与 Monte Carlo area sampling 的结果做低样本对比。

前端展示建议：

- 光源形体显示。
- 点光高光/面积光高光分屏。
- 有效 roughness 变化。
- 反射方向与光源最近点连线。
- 面积光 shadow/no-shadow 对比。

## 簇 5：Disney BRDF/BSDF 与路径追踪材质系统

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何在 path tracer 中组织 diffuse、specular、transmission 等 lobe，并用 pdf/throughput 推进路径。 |
| 最小案例 | `Path Tracing (Disney BRDF)`：只保留 Disney diffuse + isotropic GGX specular，用 SDF 球阵列提供材质测试场，`sampleDisneyBRDF()` 返回贡献和 pdf，`pathtrace()` 用 `brdf.rgb/brdf.a` 更新 throughput。 |
| 标准案例 | `Path Tracing (Disney BSDF)`：在 BRDF 骨架上增加 `specTrans/ior/absorption`、specular refraction、`State`、inside/outside、Beer absorption、cubemap 和 first-depth reprojection 接口。 |
| 变体案例 | `Pseudo Realtime Path Tracing`、`RiverScape` |
| 边界案例 | `GLSL smallpt`：是路径追踪入门，但不是 Disney/PBR 材质系统；`Path Tracer MIS (progressive)`：同样 progressive，但重心是 direct-light MIS 和纹理 GGX，而不是 Disney lobe 体系。 |

核心读法：

1. 找材质结构：albedo、metallic、roughness、IOR、emission、transmission。
2. 找 lobe 权重：diffuse、specular reflection、specular refraction 如何选择。
3. 找采样函数是否返回 direction、contribution 和 pdf。
4. 看 throughput 如何乘以 `brdf / pdf` 或等价权重。
5. 分清 raw frame、accumulated frame 和 tonemapped frame：`Path Tracing (Disney BRDF)` 是 Buffer A 采一帧、Buffer B 按 `refreshTime` 运行平均、Image 做 ACES/gamma。
6. 对透明材质，额外看 `State.isRefracted`、`hasBeenRefracted`、`lastIOR`、ray origin 偏移和 Beer 吸收。

常见误解：

- Disney BRDF 案例通常只实现部分 lobe，不是完整生产级 principled BSDF。
- Disney BSDF 示例加入 transmission/IOR，也仍然只覆盖 diffuse、specular reflection 和 transmittance 三部分，不是完整 Disney principled renderer。
- path tracer 的噪声不是 bug；关键是采样策略、累积和重置条件。
- SDF 场景在这里只是轻量求交载体，学习核心在材质采样和路径状态。
- `brdf.rgb/brdf.a` 这类写法里的 alpha 通道通常是 pdf 或采样权重，不是透明度。

练习路线：

1. 用球阵列搭材质测试场。
2. 实现 diffuse lobe 和 specular GGX lobe。
3. 让采样函数返回贡献和 pdf。
4. 加多 bounce path loop 和 progressive buffer。
5. 增加透明 lobe、IOR 状态和吸收。
6. 对比 BRDF 与 BSDF：同一材质球先只反射，再加入 transmission 和 Beer absorption，记录需要新增哪些路径状态。

前端展示建议：

- per-bounce path table。
- lobe probability chart。
- sample direction / pdf / throughput inspector。
- transparent medium state overlay。
- raw frame、accumulated frame、tonemapped frame 分屏。
- reset condition 和累积帧数显示。

## 簇 6：光谱、透明与 PBR 的交叉

| 字段 | 内容 |
|---|---|
| 学习问题 | 当材质有色散、吸收、透明体积或波长相关响应时，PBR 如何从 RGB 近似进入光谱路径。 |
| 最小案例 | `Path Tracing (Disney BSDF)` 的玻璃/茶水状态：先在 RGB path tracer 里理解 `specTrans/ior/absorption`、inside/outside、Beer 吸收和渐进累积。 |
| 标准案例 | `Spectral Path Tracer Test`：把 RGB 路径色改成单波长标量能量，Common 用 CIE 1931/XYZ/sRGB 显示转换，`Scene_GetMedium()` 用 Cauchy/Sellmeier 做波长相关 IOR。 |
| 变体案例 | `RiverScape`、`Reflect Refract TIR Fresnel RayT`：保留透明/折射骨架，但更偏实时水体或显式 Fresnel/TIR 教学。 |
| 边界案例 | `a study of glass`：透明光路教学很强，但不以 PBR 材质系统为主。 |

核心读法：

1. 先区分 RGB 材质、介质吸收和按波长采样。
2. 从 Disney BSDF 过渡到 Spectral 时，注意颜色状态从 `vec3 throughput` 变成 `PathColor.fIntensity`，每条路径只采一个 wavelength。
3. 光谱路径中通常每条路径选一个 wavelength，再用 CIE observer 表转 XYZ/sRGB；sRGB 材质参数只能近似映射到光谱响应。
4. 透明介质需要维护 IOR、吸收、散射、inside/outside 状态。
5. 色散来自 IOR 随波长变化，不是后期彩边。
6. 渐进累积要看清存储语义：`Spectral Path Tracer Test` 的 Buffer B 存颜色总和和 alpha 路径数，Image 再除以 alpha。
7. 最终显示仍要经过色彩空间转换、曝光和 tone map。

常见误解：

- 彩虹边不等于真实光谱渲染。
- 透明材质不能只靠 alpha 混合表达路径长度和吸收。
- 光谱路径追踪成本高，教学时应先理解 RGB path tracer。
- CIE/XYZ/sRGB 只解决“如何显示采样波长”，不自动让所有 RGB 材质都变成真实光谱反射率。

练习路线：

1. 在 RGB path tracer 中加 Beer 吸收。
2. 给 glass/water 增加 IOR state。
3. 把累积 buffer 拆成当前帧、历史总和和样本计数，先确认移动相机时重置历史。
4. 单独抽样 wavelength 并转回显示颜色。
5. 为 glass/wine 分别实现固定 IOR、Cauchy、Sellmeier，比较色散强度。
6. 对比 RGB 玻璃、近似三通道色散玻璃和单波长光谱玻璃。

前端展示建议：

- wavelength slider 或 sampled wavelength view。
- XYZ/sRGB 转换结果。
- inside/outside medium state。
- absorption distance heatmap。
- accumulation sum/alpha inspector。
- RGB/光谱路径分屏。
