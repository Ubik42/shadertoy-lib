# 技术簇：PBR、BRDF、面积光与路径采样

[返回技术簇目录](README.md)

对应章节：[PBR、BRDF、粗糙度与金属度](../03-material/03-pbr-brdf.md)

PBR 章节不要只按“看起来真实”来学。这里至少有三条不同主线：材质公式如何响应光、光源/环境如何被采样、路径追踪如何把多次反弹和多种材质 lobe 组织起来。学习顺序应从可控公式开始，再进入 IBL 缓存和 Monte Carlo 采样。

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
| 最小案例 | `Direct Light using MIS` |
| 标准案例 | `Veach 1997 Fig 9.4` |
| 变体案例 | `Path tracing cornellbox with MIS`、`Path Tracer MIS (progressive)` |
| 边界案例 | `Simple path tracer`：适合作入门，但 MIS/PDF 教学不如前两者集中。 |

核心读法：

1. 建立同一场景下的 light sampling、BRDF sampling、MIS 三栏对照。
2. 分清面积 PDF、立体角 PDF 和选灯概率。
3. 对每条路径都要能算出两种策略下的 PDF。
4. 只有两种策略都可能生成同一路径时，MIS 权重才有意义。
5. 观察小亮光源、粗糙材质、高光材质各自的失败模式。

常见误解：

- MIS 不是简单把两个结果平均。
- PDF 单位不统一时，MIS 权重会失真。
- 直接光 MIS 不等于完整路径追踪；它只解决一部分采样方差。

练习路线：

1. 写一个 Cornell box 或简单球光场景。
2. 实现 light sampling 并输出 light PDF。
3. 实现 BRDF sampling 并输出 BRDF PDF。
4. 用 balance/power heuristic 合并。
5. 用 1/16/256 帧收敛图比较三种策略。

前端展示建议：

- light-only、BRDF-only、MIS 三栏。
- light PDF、BRDF PDF、MIS weight 热力图。
- sample source debug color。
- 帧数收敛曲线。
- 采样模式和重置状态。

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
| 最小案例 | `Path Tracing (Disney BRDF)` |
| 标准案例 | `Path Tracing (Disney BSDF)` |
| 变体案例 | `Pseudo Realtime Path Tracing`、`RiverScape` |
| 边界案例 | `GLSL smallpt`：是路径追踪入门，但不是 Disney/PBR 材质系统。 |

核心读法：

1. 找材质结构：albedo、metallic、roughness、IOR、emission、transmission。
2. 找 lobe 权重：diffuse、specular reflection、specular refraction 如何选择。
3. 找采样函数是否返回 direction、contribution 和 pdf。
4. 看 throughput 如何乘以 `brdf / pdf` 或等价权重。
5. 看 progressive accumulation、reset 和相机状态如何组织。
6. 对透明材质，额外看 inside/outside、IOR 栈和 Beer 吸收。

常见误解：

- Disney BRDF 案例通常只实现部分 lobe，不是完整生产级 principled BSDF。
- path tracer 的噪声不是 bug；关键是采样策略、累积和重置条件。
- SDF 场景在这里只是轻量求交载体，学习核心在材质采样和路径状态。

练习路线：

1. 用球阵列搭材质测试场。
2. 实现 diffuse lobe 和 specular GGX lobe。
3. 让采样函数返回贡献和 pdf。
4. 加多 bounce path loop 和 progressive buffer。
5. 增加透明 lobe、IOR 状态和吸收。

前端展示建议：

- per-bounce path table。
- lobe probability chart。
- sample direction / pdf / throughput inspector。
- raw frame、accumulated frame、tonemapped frame 分屏。
- reset condition 和累积帧数显示。

## 簇 6：光谱、透明与 PBR 的交叉

| 字段 | 内容 |
|---|---|
| 学习问题 | 当材质有色散、吸收、透明体积或波长相关响应时，PBR 如何从 RGB 近似进入光谱路径。 |
| 最小案例 | `Spectral Path Tracer Test` |
| 标准案例 | `Path Tracing (Disney BSDF)` 的玻璃/茶水状态 |
| 变体案例 | `RiverScape`、`Reflect Refract TIR Fresnel RayT` |
| 边界案例 | `a study of glass`：透明光路教学很强，但不以 PBR 材质系统为主。 |

核心读法：

1. 先区分 RGB 材质、介质吸收和按波长采样。
2. 光谱路径中通常每条路径选一个 wavelength，再转 XYZ/sRGB。
3. 透明介质需要维护 IOR、吸收、散射、inside/outside 状态。
4. 色散来自 IOR 随波长变化，不是后期彩边。
5. 最终显示仍要经过色彩空间转换和 tone map。

常见误解：

- 彩虹边不等于真实光谱渲染。
- 透明材质不能只靠 alpha 混合表达路径长度和吸收。
- 光谱路径追踪成本高，教学时应先理解 RGB path tracer。

练习路线：

1. 在 RGB path tracer 中加 Beer 吸收。
2. 给 glass/water 增加 IOR state。
3. 单独抽样 wavelength 并转回显示颜色。
4. 对比 RGB 玻璃和光谱色散玻璃。

前端展示建议：

- wavelength slider 或 sampled wavelength view。
- XYZ/sRGB 转换结果。
- inside/outside medium state。
- absorption distance heatmap。
- RGB/光谱路径分屏。
