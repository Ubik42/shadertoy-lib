# 11.4 MIS、显式光源采样与光谱传输

[返回教学手册目录](../说明.md)

所属阶段：11 随机积分、优化与完整作品

理解多策略权重、直接光、波长采样、色散和显示重建。

## 学习定位

### 要掌握的概念

- MIS、显式光源采样与光谱传输
- 理解多策略权重、直接光、波长采样、色散和显示重建。

### 练习目标

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | 已深读，已有二次复查记录（reviewed_visual_and_code_mis_direct_lighting） | Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF… | [doc](../../../01-深读源文档/逐篇分析/4sSXWt-Direct_Light_using_MIS.md) |
| #121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | 已深读，已有二次复查记录（reviewed_visual_and_code_spectral_path_tracer） | 一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、玻璃/酒液介质、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程，是学习“透明材质为什么需要按波长追踪”的重点案… | [doc](../../../01-深读源文档/逐篇分析/4s3cRr-Spectral_Path_Tracer_Test.md) |
| #408 Veach 1997 Fig 9.4 / MIS 教学实验 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mis_teaching_sample） | Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampl… | [doc](../../../01-深读源文档/逐篇分析/lsV3zV-Veach_1997_Fig_9.4.md) |
| #98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing） | Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型… | [doc](../../../01-深读源文档/逐篇分析/4lfcDr-Path_tracing_cornellbox_with_MIS.md) |
| #608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩 | 已深读，已有二次复查记录（reviewed_code_local_preview_issue_progressive_mis_path_tracer） | 一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 M… | [doc](../../../01-深读源文档/逐篇分析/MsXfz4-Path_Tracer_MIS_progressive_.md) |
| #628 Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进... | 已深读，已有二次复查记录（reviewed_visual_and_code_radiance_cascades_gi） | 这是一个把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D 全局光照系统。它用 Buffer A/B 把鼠标笔刷变成 signed distance + emissivity 的可编辑场景，用 Cub… | [doc](../../../01-深读源文档/逐篇分析/mtlBzX-Radiance_Cascades.md) |
| #731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个 4KB demo 风格的时间编排 raymarch shader。它用极坐标重复、镜像折叠、cube-cross 差集和扭转管道构成抽象几何，并在距离函数里累积 glow，再用 glitch 段落和暗色 vignette 形成 mi… | [doc](../../../01-深读源文档/逐篇分析/wdBGWD-Mist_by_Ohno_-_part2.md) |

### 横向比较顺序

- 随机路径积分与多策略采样：5 个。先读 #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer、#98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 反馈纹理与状态生命周期：1 个。先读 #628 Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进...，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- SDF 表面查询与光线步进：1 个。先读 #731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

本章学习目标：理解多策略权重、直接光、波长采样、色散和显示重建。

## 本章技术分布

- Shader 数量：7
- 难度范围：4-5
- 角色结构：参考 5，案例 1，进阶 1
- 预览能力：完整可预览 4，视觉可预览 3
- 整理质量：初次深读 7，二次复查 7，二次审计候选 7

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 固定反弹路径追踪与材质散射 | 3 |
| GGX 微表面、PBR 与环境光照 | 3 |
| 光学界面、折射、Fresnel 与全反射 | 1 |
| 镜像、极坐标折叠与万花筒对称 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |
| 实体玻璃、内部追踪、Beer 吸收与色散 | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |
| 状态纹理布局、寻址与紧凑数据结构 | 1 |
| Buffer 管线、反馈初始化与状态生命周期 | 1 |
| CRT、Glitch、像素化与显示设备模拟 | 1 |
| Cubemap、视频、体纹理与外部数据解码 | 1 |
| Monte Carlo 方向采样与重要性分布 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 随机路径积分与多策略采样（5）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 固定反弹路径追踪与材质散射、GGX 微表面、PBR 与环境光照、光学界面、折射、Fresnel 与全反射。 本章目标仍然是：理解多策略权重、直接光、波长采样、色散和显示重建。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | 5 | 参考 | 用屏幕分区同时渲染多个算法版本，是讲解采样策略差异的好方式。；做光源采样时要明确 PDF 的测度：面积 PDF 和立体角 PDF 不能直接混用。；MIS 权重只在两种策略都可能生… |
| #98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | 4 | 进阶 | 用 Cornell Box 做 path tracing 教学时，先手写 plane / box / light 求交，能避免场景加载和 BVH 分散注意力。；在每个 bounc… |
| #121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | 5 | 参考 | 光谱渲染可先按波长追踪标量能量，再通过 CIE observer 转回 XYZ/sRGB。；交互相机和累积计数适合放到独立 Buffer，渲染 pass 只读取状态。；玻璃色散可… |
| #408 Veach 1997 Fig 9.4 / MIS 教学实验 shader | 5 | 参考 | 用单像素状态 buffer 管理采样模式，比把 UI 状态塞进主渲染 pass 更清晰。；同一场景同时实现 sample_light()、sample_brdf()、light_… |
| #608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩 | 5 | 参考 | Shadertoy buffer 的前几个像素可以保存相机状态、累积起点等小型持久状态。；MIS 结构要把 light sampling PDF 和 BSDF PDF 都写清楚，… |

## 案例详解

### #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer

- 原站：https://www.shadertoy.com/view/4sSXWt
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sSXWt-Direct_Light_using_MIS.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mis_direct_lighting）
- 技术标签：Monte Carlo 方向采样与重要性分布
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF、一致性权重、球形面积光采样和直接光估计器的样本，而不是作为追求成片画质的渲染场景。

**做法拆解**

### Pass 与数据流 这是直接光 MIS 的锚点案例：它不是多 bounce path tracer，而是单次命中表面后的 direct lighting estimator 对照。Simple path tracer 只证明主动采样光源能降噪，Path tracing cornellbox with MIS 把 MIS 放进 path tracer bounce；本例最集中地拆开三种估计器：BSDF sampling、light sampling、BSDF+light MIS。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 数据流可以分成八层： 1. Sampling switches：PIXEL_SAMPLES=2、LIGHT_SAMPLES=2、BSDF_SAMPLES=2，当前启用 IMPORTANCE_SAMPLE_LIGHT_SOURCE、SAMPLE_LIGHT_SOLIDANGLE、SHADOWS、SHOW_TEXT。 2. Screen strategy：initSamplingTechnique() 根据鼠标和像素 x 选择 SAMPLING_BSDF、SAMPLING_LIGHT_AND_BSDF_MIS、SAMPLING_LIGHT 或分隔线。无鼠标时 split1=0, split2=iResolution.x，默认全屏走 MIS；三栏对照需要鼠标位置参与分割。 3. Scene setup：initScene(…

**独特亮点**

用屏幕分区同时渲染多个算法版本，是讲解采样策略差异的好方式。；做光源采样时要明确 PDF 的测度：面积 PDF 和立体角 PDF 不能直接混用。；MIS 权重只在两种策略都可能生成同一条路径时使用；代码中 sampleBSDF 和 sampleLight 分别补对方 PDF。；多光源可先按近似贡献构建 CDF，再在单个光源内部做几何采样。；文字 overlay 可以直接用简单 SDF/像素字母函数绘制，避免外部字体资源。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#628 Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进...

**边界与注意**

- 单帧噪声明显，代码没有使用历史帧 accumulation buffer。
- 示例只处理直接光，不能代表完整全局光照 path tracing。
- 为教学可读性写了大量 UI 字母和策略分支，作为通用渲染器较臃肿。

### #121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验

- 原站：https://www.shadertoy.com/view/4s3cRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s3cRr-Spectral_Path_Tracer_Test.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_spectral_path_tracer）
- 技术标签：固定反弹路径追踪与材质散射、实体玻璃、内部追踪、Beer 吸收与色散、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，cubemap 1，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、玻璃/酒液介质、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程，是学习“透明材质为什么需要按波长追踪”的重点案例。

**做法拆解**

### Pass 与数据流 这篇是“状态 pass + 光谱路径追踪 pass + 显示 pass”的渐进渲染结构。Common 不直接输出画面，但它是全局依赖：随机数、相机存取、CIE 1931 标准观察者表、WavelengthToXYZ、XYZ/sRGB 矩阵、色适应和黑体辐射都放在这里。真正的帧数据在三个 render pass 之间流动。 | Pass | 输入 | 输出 | 教学重点 | |---|---|---|---| | Image | iChannel0 = Buffer B 累积图 | 最终 LDR 画面 | 读取 Buffer B 的累积和，用 alpha 路径计数做平均，再执行 ColorGrade 和 Tonemap。 | | Buffer A | iChannel0 = Buffer A 历史状态、iChannel1 = keyboard、iMouse、iTimeDelta | Buffer A 状态图 | 只写少量固定像素：0-3 保存 CameraState，4-6 保存 FlyCamState，7 保存分辨率和每帧 path count。 | | Common | 无通道输入 | 被其他 pass include | 提供 CIE 表、相机射线、随机数和数据存取工具。 | | Buffer B | iChannel0 = Buffer B 历史累积、iChannel1 = cubemap 环境、iChannel2 = texture 材质纹理、iChannel3 = Buffer A 状态 | Buffer B 累积图 | 每像素追多条路径，每条路径采一个波长；rgb 存颜色累积…

**独特亮点**

光谱渲染可先按波长追踪标量能量，再通过 CIE observer 转回 XYZ/sRGB。；交互相机和累积计数适合放到独立 Buffer，渲染 pass 只读取状态。；玻璃色散可以用波长相关折射率方程驱动，而不是固定 IOR。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer、#628 Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进...

**边界与注意**

- 收敛慢，本地短时间截图噪声较重，适合作为算法研究而不是即时预览素材。
- 代码体量大且宏分支多，学习时需要先分清 Common、状态、追踪和显示四层职责。

### #408 Veach 1997 Fig 9.4 / MIS 教学实验 shader

- 原站：https://www.shadertoy.com/view/lsV3zV
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsV3zV-Veach_1997_Fig_9.4.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mis_teaching_sample）
- 技术标签：GGX 微表面、PBR 与环境光照
- Pass/Input：pass buffer 2，image 1；input buffer 5，keyboard 1；预览 视觉可预览

**为什么读它**

Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampling 和 multiple importance sampling 之间切换并逐帧累积，Image pass 按帧数归一化输出。它适合作为“为什么 MIS 能稳定处理亮小光源与高光 BRDF”的最小可读案例。

**做法拆解**

### Pass 与数据流 这是 Direct Light using MIS 之后的标准实验台：前者用三栏 renderer 讲 BSDF/light/MIS 的直接光估计器，本例把同一个思想放进 Veach Fig 9.4 风格的多光源、多粗糙度场景，并加入键盘模式切换与 progressive accumulation。它的核心不是成片画质，而是让读者看到 bright small light、large light、rough/glossy BRDF 在不同采样策略下怎样失败或收敛。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Buffer A | buffer | buffer_a.glsl | 0:Buffer A self feedback / previous state<br>1:keyboard | 0:4dXGR8 state pixel | | Buffer B | buffer | buffer_b.glsl | 0:Buffer B self feedback / accumulated radiance<br>1:Buffer A state | 0:XsXGR8 accumulated radiance sum | | Image | image | image.glsl | 0:Buffer B accumulated radiance<br>1:Buffer A state | 0:4dfGRr progressive resolved display | 数据流可以分成七层： 1. Stat…

**独特亮点**

用单像素状态 buffer 管理采样模式，比把 UI 状态塞进主渲染 pass 更清晰。；同一场景同时实现 sample_light()、sample_brdf()、light_pdf()、brdf_pdf()，便于逐项对照。；power_heuristic() 是 MIS 的核心观察点：它根据两个 pdf 的相对可信度调节样本贡献。；用 1/2/3 键切换 light/BRDF/MIS，可以直接观察不同采样策略在光源尺寸和粗糙度变化下的噪声差异。；progressive accumulation 让采样策略差异更容易显现，Image pass 只负责除以帧数和 gamma。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer、#628 Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进...

**边界与注意**

- 当前没有本地样张，前端预览应使用 thumbnail，并标记为 visual-only。
- 这是直接光照/MIS 教学样本，不是完整全局光照 path tracer。
- 场景视觉很朴素，学习价值主要在采样策略对照，而不是构图或材质复杂度。

### #98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader

- 原站：https://www.shadertoy.com/view/4lfcDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lfcDr-Path_tracing_cornellbox_with_MIS.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：4 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing）
- 技术标签：固定反弹路径追踪与材质散射、GGX 微表面、PBR 与环境光照
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型 GLSL path tracer 的高密度参考。

**做法拆解**

### Pass 与数据流 这是 Simple path tracer 之后的下一步：它仍然是单 Image pass、硬编码 Cornell Box、单帧多样本，但不再只做“是否主动采光”的对照，而是在同一个 bounce 内把 next event estimation 与 BRDF sampling 两种估计器合并。学习重点是：同一条直接光路径既可能由“采面积光”得到，也可能由“采 BRDF 后碰到灯”得到，因此需要用两个 PDF 的相对大小分配贡献。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 数据流可以分成七层： 1. Render constants：NUM_SAMPLES=32、NUM_BOUNCES=3，没有 feedback buffer，所以噪声只靠单帧 sample 数压低。 2. Light state：light_size、light_area、light_position、light_normal 和 light_albedo.a 在 mainImage() 初始化；矩形面积光随时间在顶部移动。 3. Random stream：flat_idx 加 sample seed，经 encrypt_tea() 得到每像素每样本随机数，驱动相机 jitter、光源采样和 BRDF 采样。 4. Local sampling：sample_cos_hemisphere() 在局部坐标采余弦半球，construct_ONB_…

**独特亮点**

用 Cornell Box 做 path tracing 教学时，先手写 plane / box / light 求交，能避免场景加载和 BVH 分散注意力。；在每个 bounce 同时采样光源和 BRDF，再用两者 pdf 做权重，可以显著减少小面积光噪声。；construct_ONB_frisvad() 是适合 shader 的法线正交基构造函数，避免分支复杂的 tangent 生成。；没有 accumulation buffer 时，sample 数和噪声需要在文档里明确标注，避免误把噪点当材质问题。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer

**边界与注意**

- 没有上一帧累积，单帧噪声明显；如果做展示或学习图，需要增加 feedback buffer 或离线多帧累积。
- 场景几何是硬编码 Cornell Box，不包含复杂材质、纹理、BVH、折射或 Russian roulette。
- NUM_SAMPLES = 32 与 NUM_BOUNCES = 3 对实时预览尚可，但不代表收敛质量。

### #608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩

- 原站：https://www.shadertoy.com/view/MsXfz4
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsXfz4-Path_Tracer_MIS_progressive_.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue_progressive_mis_path_tracer）
- 技术标签：固定反弹路径追踪与材质散射、GGX 微表面、PBR 与环境光照
- Pass/Input：pass buffer 1，common 1，image 1；input texture 3，buffer 2；预览 完整可预览

**为什么读它**

一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 MIS 组合来计算直接光与多次反弹。

**做法拆解**

### Pass 与数据流 | Pass | 类型 | 源码 | 输入通道 | 输出/职责 | |---|---|---|---|---| | Common | common | common.glsl | 无 | 定义 Ray、Camera、SurfaceHitInfo、面积/立体角 PDF 转换、misWeight、半球/圆盘/圆锥采样和几何求交。 | | Buffer A | buffer | buffer_a.glsl | iChannel0/1/2 三张纹理，iChannel3 自反馈 Buffer A | 初始化场景和材质，生成景深相机射线，执行 MIS path tracing，并把逐帧运行平均和前三个状态像素写回 Buffer A。 | | Image | image | image.glsl | iChannel0 = Buffer A | 读取已经平均好的颜色，做 gamma、轻量色调、vignette 和底部 slider UI。 | 这篇和 Path tracing cornellbox with MIS 共享同一个核心学习问题：同一条直接光路径可能由 light sampling 或 BSDF sampling 生成，必须用两边的 PDF 计算 MIS 权重。差异在于 Cornell 案例是单 pass、简化盒子和少量材质，本篇把同一估计器放进更接近工程结构的 progressive tracer：Buffer A 维护历史颜色、鼠标拖动会重置累积，材质由纹理、roughness 贴图、specular weight 和 normal map 展开，再进入 GGX BRDF。 Buffer…

**独特亮点**

Shadertoy buffer 的前几个像素可以保存相机状态、累积起点等小型持久状态。；MIS 结构要把 light sampling PDF 和 BSDF PDF 都写清楚，后续 debug 才有抓手。；材质贴图、roughness 贴图和 normal map 最好在 fixMtl 这类函数中统一展开。；Progressive path tracer 的 Image pass 应尽量只做显示和 UI，不混进采样逻辑。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer

**边界与注意**

- 当前本地 renderer 下 progressive buffer 没有有效出图，预览为黑屏。
- 代码规模大且包含大量 path tracing 基础设施，单个参数改动可能影响 MIS 能量守恒。
- PIXEL_SAMPLES=1 依赖长时间累积，短时间截图难以代表最终质量。

### #628 Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进...

- 原站：https://www.shadertoy.com/view/mtlBzX
- 深读：[doc](../../../01-深读源文档/逐篇分析/mtlBzX-Radiance_Cascades.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_radiance_cascades_gi）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、状态纹理布局、寻址与紧凑数据结构、Cubemap、视频、体纹理与外部数据解码、线段、Bezier、曲线距离与描边
- Pass/Input：pass buffer 2，common 1，cubemap 1，image 1；input buffer 5，keyboard 3，cubemap 2；预览 视觉可预览

**为什么读它**

这是一个把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D 全局光照系统。它用 Buffer A/B 把鼠标笔刷变成 signed distance + emissivity 的可编辑场景，用 Cube A 把多层级、多方向 radiance interval 打包进 cubemap 并逐层合并，用 Image 从 cascade 0 插值得到屏幕 fluence。它的学习价值在于“算法数据结构如何映射到 Shadertoy pass 和纹理存储”，不是某个单独的光照公式。

**做法拆解**

### 当前代码阅读 这是 Radiance Cascades 的 2D Shadertoy 移植。算法目标是避免每个像素重新发射大量长距离光线，而是把辐射按空间和方向分层缓存：低层空间分辨率高、方向少、距离近；高层空间分辨率低、方向多、距离远。最终 Image 只从 cascade 0 插值出 fluence。 Common 定义核心布局。c_dRes=16 是 cascade 0 的方向基数，nCascades=5 是层数，cubemapUsage 控制 cubemap 里实际可用的像素数量。cascadeFetch 是理解全工程的钥匙：它根据 cubemap 尺寸、屏幕比例、层级 n、空间坐标 p 和方向 d，重新计算该 cascade 的线性存储位置，再映射到 cubemap face/xy texel。也就是说，cubemap 不是天空贴图，而是一个结构化 radiance buffer。 Buffer A 是 lazy brush。它只使用 y=0 的前三个 texel，保存最近三帧平滑鼠标点。无真实鼠标时，它会合成一条自动运动轨迹，并用 MAGIC 标记这是 fallback 输入。平滑逻辑来自 lazy brush：笔刷位置不会瞬间跟到鼠标，而是在半径和摩擦系数约束下追踪，避免绘制线段抖动。 Buffer B 把笔刷变成 SDF drawing。.r 保存 signed distance，.g b a 保存 emissivity。按空格切换发光/非发光笔刷，按 1 可以画临时光源。连续笔刷不是直接画离散圆，而是根据最近三帧点生成 segment 或 quadratic Bezier SDF，保证曲线…

**独特亮点**

用 cubemap 线性化结构化数据，可以在 Shadertoy 中模拟多层 cache。；把交互输入拆为 lazy brush 和 SDF drawing，能让绘制、遮挡、发光都稳定。；Radiance Cascades 文档必须画清楚空间分辨率、方向分辨率和距离区间，否则调试会非常困难。；visibility 与 radiance 一起存储，可以表达“当前没命中，但远处仍可贡献光”。；最终 Image 只取 cascade 0 插值，再叠加高分辨率 SDF 边缘，是很实用的低频/高频分离。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩

**边界与注意**

- 当前本地截图黑屏，需要正确支持 cubemap feedback、keyboard、自动鼠标和多帧 cascade settle。
- 这是 2D GI demo，不是 3D 生产级全局光照系统。
- 小点光会有 ringing artifact，方向/空间离散化仍然会留下误差。

### #731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader

- 原站：https://www.shadertoy.com/view/wdBGWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdBGWD-Mist_by_Ohno_-_part2.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：4 / 案例，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：CRT、Glitch、像素化与显示设备模拟、平铺、极坐标、对称与重复图案、镜像、极坐标折叠与万花筒对称
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个 4KB demo 风格的时间编排 raymarch shader。它用极坐标重复、镜像折叠、cube-cross 差集和扭转管道构成抽象几何，并在距离函数里累积 glow，再用 glitch 段落和暗色 vignette 形成 mist demo 片段。

**做法拆解**

### 当前代码阅读 单 Image pass，作者说明这是 4KB demo Mist 的第二部分 Shadertoy port。代码围绕时间段落编排，mainImage 先把 iTime 映射到 demo 内部时间：time=mod(iTime,43+10.4)+45，并跳过某段时间窗口；后面所有几何变化都由具体时间戳的 smoothstep 或 if(time>...) 触发。 核心距离函数是 de(p)。它大量使用极坐标重复 amod2、镜像排序 mo、旋转 r2d 和周期重复 re。先按时间对 p.xy 做旋转、镜像、角向重复和半径偏移，再构造两个几何层：一个是由 cube 与 signed cross sc 相减形成的 fractal primitive，另一个是 prim(q) 生成的扭转圆柱/管状结构。二者取 union 后返回距离。 全局变量 g 在 de 中累积 glow：距离越小，g += constant/(epsilon+d*d) 越大。raymarch_lsdlive 只跑 50 次左右，为了避免 banding，用屏幕随机 dither 轻微扰动步长；还用 d=max(abs(d),0.002) 做 phantom mode，使薄结构和雾状表面更稳定。最终颜色由 uv、迭代位置和 glow 混合，红通道再根据 p.z 加少量变化。 glitch 函数在指定时间段对 uv 做像素化和横向/纵向 splitter 位移，模拟 demo 转场。主函数只在两个内部时间区间渲染 raymarch，其余时间保持黑色，再叠 vignette。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程…

**独特亮点**

demo shader 可用绝对时间戳控制结构变化，接近音乐时间线思路。；glow 可以在距离函数内部累积，和 raymarch 主循环同步获得体积感。；max(abs(d),epsilon) 的 phantom mode 适合做幽灵状/雾状结构。；极坐标重复与镜像折叠组合能用少量代码产生复杂放射结构。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer、#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader

**边界与注意**

- 画面强依赖时间段，单帧可能非常暗。
- 全局 glow 在距离函数中累加，理解和调参都比纯 SDF 更绕。
- 这是 demo part 移植，缺少原始音乐同步时节奏感会弱很多。
