# 11.3 固定反弹路径追踪与材质散射

[返回教学手册目录](../说明.md)

所属阶段：11 随机积分、优化与完整作品

组织最近命中、BSDF 采样、吞吐量、俄罗斯轮盘赌和环境贡献。

## 学习定位

### 要掌握的概念

- 固定反弹路径追踪与材质散射
- 组织最近命中、BSDF 采样、吞吐量、俄罗斯轮盘赌和环境贡献。

### 练习目标

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_disney_brdf_path_tracer） | Path Tracing (Disney BRDF) 是一个教育向 PBR 路径追踪 shader。它用 SDF 写出一组重复球体和平面，再给每个球分配不同 albedo、metallic、roughness 和 emissive 参数。… | [doc](../../../01-深读源文档/逐篇分析/cll3R4-Path_Tracing_Disney_BRDF_.md) |
| #259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader | 已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing_visual_only） | Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BS… | [doc](../../../01-深读源文档/逐篇分析/Dtl3WS-Path_Tracing_Disney_BSDF_.md) |
| #188 Simple path tracer / 教学型单 pass path tracer | 已深读，已有二次复查记录（reviewed_visual_and_code_simple_path_tracer_restricted） | 一个教学型单 pass path tracer，重点演示 direct light sampling 对收敛速度和噪声的影响。场景简单，但路径采样、BRDF bounce、Fresnel、DOF 和 motion blur 都有完整示例。 | [doc](../../../01-深读源文档/逐篇分析/4tl3z4-Simple_path_tracer.md) |
| #245 RiverScape / 水体峡湾 progressive path tracer | 已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing_accumulation） | 一个水体峡湾 progressive path tracer。它用程序 fractal 岩壁和噪声水面构造场景，在 Buffer A 中逐帧累积三跳路径追踪结果，支持岩石 BRDF、水面 Fresnel 反射/折射、吸收和简化太阳可见性，… | [doc](../../../01-深读源文档/逐篇分析/dlSGWD-RiverScape.md) |
| #682 Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 b… | [doc](../../../01-深读源文档/逐篇分析/tlcSzs-Photoreal_Clouds.md) |
| #134 GLSL smallpt / GLSL 版 smallpt path tracer | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。 | [doc](../../../01-深读源文档/逐篇分析/4sfGDB-GLSL_smallpt.md) |
| #47 stochastic path tracer v1 / 教学型随机路径追踪器 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个教学型随机路径追踪器。它把解析球体和 SDF 水面放在同一场景里，支持反射、折射、滤色、简单体散射和环境贴图，并通过 Buffer A progressive accumulation 降噪。 | [doc](../../../01-深读源文档/逐篇分析/4ddcRn-stochastic_path_tracer_v1.md) |
| #268 You Are Here / 程序化沙发静物场景 | 已深读，已有二次复查记录（reviewed_visual_and_code） | You Are Here 是一个程序化沙发静物场景，用 SDF 搭出橙色沙发和木平台，再用风格化云背景和多 bounce 累积渲染得到 4k executable graphics 的成片质感。知识库中它适合作为“复杂 SDF 家具建模”… | [doc](../../../01-深读源文档/逐篇分析/fdSGRy-You_Are_Here.md) |

### 横向比较顺序

- 随机路径积分与多策略采样：11 个。先读 #23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#134 GLSL smallpt / GLSL 版 smallpt path tracer、#188 Simple path tracer / 教学型单 pass path tracer，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 法线、可见性与经验光照：3 个。先读 #565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...、#791 Path traced GI / 多 buffer path traced GI 实验、#821 Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实...，比较法线来源、shadow ray、AO 采样、环境光/直射光平衡，以及哪些近似最影响体积感。
- 随机采样与跨帧时间积分：2 个。先读 #693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...、#682 Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 反馈纹理与状态生命周期：1 个。先读 #47 stochastic path tracer v1 / 教学型随机路径追踪器，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- SDF 表面查询与光线步进：1 个。先读 #766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

本章学习目标：组织最近命中、BSDF 采样、吞吐量、俄罗斯轮盘赌和环境贡献。

## 本章技术分布

- Shader 数量：20
- 难度范围：4-5
- 角色结构：参考 14，进阶 4，案例 1，核心 1
- 预览能力：完整可预览 17，视觉可预览 3
- 整理质量：初次深读 20，二次复查 20，二次审计候选 20

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 随机采样、跨帧累积与历史有效性 | 10 |
| 景深、CoC、Bokeh 与镜头采样 | 7 |
| 镜面反射、环境贴图与二次射线 | 4 |
| 运动模糊、重投影与时域屏幕效果 | 4 |
| Buffer 管线、反馈初始化与状态生命周期 | 4 |
| Monte Carlo 方向采样与重要性分布 | 4 |
| 光学界面、折射、Fresnel 与全反射 | 3 |
| 球、平面、盒与解析最近命中 | 3 |
| MIS、显式光源采样与光谱传输 | 3 |
| 卷积、模糊、Bloom 与邻域核 | 2 |
| 曝光、Tone Mapping、Gamma 与调色 | 2 |
| GGX 微表面、PBR 与环境光照 | 2 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 随机路径积分与多策略采样（11）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 随机采样、跨帧累积与历史有效性、光学界面、折射、Fresnel 与全反射、景深、CoC、Bokeh 与镜头采样。 本章目标仍然是：组织最近命中、BSDF 采样、吞吐量、俄罗斯轮盘赌和环境贡献。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader | 4 | 案例 | 无限走廊可以只求 x/y 墙面交点，不必完整建模。；发光图案可由墙面 UV 的整数格 ID 哈希生成。；Fresnel 适合控制每次反射后的能量留存。；少量路径采样加 motio… |
| #134 GLSL smallpt / GLSL 版 smallpt path tracer | 4 | 进阶 | 用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。；自反馈 buffer 的 alpha 可保存累计样本… |
| #188 Simple path tracer / 教学型单 pass path tracer | 4 | 进阶 | 用左右分屏展示算法开关，是解释渲染技术差异的有效方式。；Direct light sampling 可在漫反射 bounce 上显著降低小光源场景的噪声。；用 inout see… |
| #268 You Are Here / 程序化沙发静物场景 | 5 | 参考 | 对 SDF 圆角和平滑并集半径做细小调制，可以低成本生成布料边缘皱褶。；高密度 sine warp 作用在模型空间，可模拟沙发布料纹理；木纹则可用同心距离场再叠 sine 扭曲。… |
| #985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr... | 5 | 参考 | 分形洞穴可由 box SDF + mod 重复 + 多级 max/min 切割生成，几何密度很高但代码紧凑。；path tracing 累积可以很简单：buffer 保存颜色总和… |
| #245 RiverScape / 水体峡湾 progressive path tracer | 5 | 参考 | Path tracing 放在 feedback buffer 中累积，Image pass 只做平均和 tone mapping，这是 Shadertoy progressiv… |

### 法线、可见性与经验光照（3）

合并读法：这一组把法线来源、阴影查询和 AO 拆开看。许多画面可信度来自少量方向光、环境项和接触阴影，而不来自复杂材质。 共享技术主要是 随机采样、跨帧累积与历史有效性、Buffer 管线、反馈初始化与状态生命周期、景深、CoC、Bokeh 与镜头采样。 本章目标仍然是：组织最近命中、BSDF 采样、吞吐量、俄罗斯轮盘赌和环境贡献。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学... | 4 | 进阶 | path tracing 示例可拆成随机数、采样方向、SDF 求交、显式光源采样、累积显示五层。；将 sample count 存在累计 buffer 的 alpha 里，ima… |
| #791 Path traced GI / 多 buffer path traced GI 实验 | 5 | 参考 | GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。；previousSample 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。；间接光采样和体积雾合成分… |
| #821 Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实... | 5 | 参考 | 多 pass 可以把“光照探针缓存”和“最终相机画面”拆开，避免主 pass 一次性做完所有工作。；cubemap 数据可铺平成 2D 纹理布局，在 Shadertoy buff… |

### 随机采样与跨帧时间积分（2）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 随机采样、跨帧累积与历史有效性、Buffer 管线、反馈初始化与状态生命周期。 本章目标仍然是：组织最近命中、BSDF 采样、吞吐量、俄罗斯轮盘赌和环境贡献。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g... | 4 | 参考 | 用少量 SDF primitive 的位置/旋转/大小数组编码复杂视觉目标，比直接画图更适合 4k/exegfx 场景。；把多个光照方向或采样类别暂存在 RGB 通道，最终 pa… |
| #682 Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader | 5 | 参考 | 把体积、地面和固体统一成 ScatterData，能让材质切换只发生在采样函数里。；多次散射可以写成随机方向改变，而不是显式 bounce 树。；Shadertoy 中昂贵的随机… |

## 案例详解

### #230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader

- 原站：https://www.shadertoy.com/view/cll3R4
- 深读：[doc](../../../01-深读源文档/逐篇分析/cll3R4-Path_Tracing_Disney_BRDF_.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_disney_brdf_path_tracer）
- 技术标签：MIS、显式光源采样与光谱传输、GGX 微表面、PBR 与环境光照
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，keyboard 1；预览 视觉可预览

**为什么读它**

Path Tracing (Disney BRDF) 是一个教育向 PBR 路径追踪 shader。它用 SDF 写出一组重复球体和平面，再给每个球分配不同 albedo、metallic、roughness 和 emissive 参数。Buffer A 对每个像素做随机采样和最多 6 次 bounce，按 Disney diffuse/specular 在 diffuse lobe 与 GGX specular lobe 之间抽样；Buffer B 把连续帧平均起来降低噪声；Image pass 负责 ACES tonemapping。它适合作为“实时 shader 里如何组织 path tracer + BRDF sampling + progressive accumulation”的教学样本。

**做法拆解**

### Pass 与数据流 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer01.png | 0:4dfGRr | | Common | common | common.glsl | - | - | | Buffer A | buffer | buffer_a.glsl | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dXGR8 | | Buffer B | buffer | buffer_b.glsl | 2:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 | 这篇是 Disney BRDF/BSDF 与路径追踪材质系统 子路线的最小案例。它和前一批 MIS 案例的学习重心不同：MIS 路线问“同一条直接光路径由哪种估计器生成更稳”，本篇问“每个 bounce 如何在材质 lobe 中抽样，并用 brdf / pdf 推进路径能量”。源码没有显式 direct-light MIS，光来自 emissive 材质和 skyColor() 环境；采样重点是 diffuse lobe 与 specular GGX VNDF l…

**独特亮点**

用 SDF 提供轻量可求交场景，再把主要复杂度放在材质和采样策略上。；把 BRDF 采样函数设计成“返回贡献 + pdf”，方便 path tracer 用统一的 throughput 更新方式。；用 GGX VNDF 采样 specular lobe，可以比直接采法线分布更贴近可见微表面。；用独立 buffer 做 progressive accumulation，让单帧随机噪声随时间收敛。；在累积 buffer 里保存相机状态和 refresh 时间，是实时 path tracing shader 常见的工程结构。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#245 RiverScape / 水体峡湾 progressive path tracer、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader

**边界与注意**

- 当前没有本地样张，前端预览应使用 thumbnail，并标记为 visual-only。
- BRDF 只覆盖 Disney diffuse + isotropic GGX specular，不是完整 Disney principled BSDF。
- 默认场景更像材质采样测试台，不追求复杂构图或造型。

### #259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader

- 原站：https://www.shadertoy.com/view/Dtl3WS
- 深读：[doc](../../../01-深读源文档/逐篇分析/Dtl3WS-Path_Tracing_Disney_BSDF_.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing_visual_only）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，cubemap 1，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BSDF，Buffer B 做帧累积和相机状态，Image pass 做 ACES 输出。

**做法拆解**

### Pass 与数据流 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer01.png | 0:4dfGRr | | Common | common | common.glsl | - | - | | Buffer A | buffer | buffer_a.glsl | 2:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg<br>3:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:buffer /media/previz/buffer01.png | 0:4dXGR8 | | Buffer B | buffer | buffer_b.glsl | 2:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 | 这篇是 Path Tracing (Disney BRDF) 的标准扩展：BRDF 篇只处理 diffuse 和 specular reflection，本篇加入 specular …

**独特亮点**

把 BSDF 公式、SDF 场景、pathtrace loop、累积 buffer 和 tonemapping 分 pass/模块管理，复杂度会低很多。；透明材质需要维护 refracted state 和 last IOR，否则玻璃/液体内外切换很容易错。；用 first depth 写进 alpha，可为 temporal reprojection 或深度 rejection 留接口。；path tracer 场景适合先做小 SDF 物体，茶壶/茶杯比大场景更容易观察材质差异。；自动截图要给累积 buffer 足够时间，否则会保留明显 Monte Carlo 噪声。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader、#664 Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作...、#230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader、#245 RiverScape / 水体峡湾 progressive path tracer

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 当前 viewer 只做 visual-only 验证：cubemap、keyboard、mouse 和累积交互路径没有完整人工操作测试。
- 源码注释说明 BSDF 目前只覆盖 diffuse、specular 和 transmittance，不是完整 Disney principled model。

### #188 Simple path tracer / 教学型单 pass path tracer

- 原站：https://www.shadertoy.com/view/4tl3z4
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tl3z4-Simple_path_tracer.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：4 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simple_path_tracer_restricted）
- 技术标签：光学界面、折射、Fresnel 与全反射、景深、CoC、Bokeh 与镜头采样
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个教学型单 pass path tracer，重点演示 direct light sampling 对收敛速度和噪声的影响。场景简单，但路径采样、BRDF bounce、Fresnel、DOF 和 motion blur 都有完整示例。

**做法拆解**

### Pass 与数据流 这是 Basic Montecarlo 与 GLSL smallpt 之后应读的 direct light sampling 对照样本。它不使用 feedback buffer，也不做 MIS：全部路径追踪、左右分屏、DOF、运动模糊和 gamma 都在单个 Image pass 内完成。学习重点不是最终画质，而是同一个 Cornell-box 小场景中，“只靠 BRDF 路径偶然撞到光源”和“在非镜面 bounce 主动采样光源”之间的方差差异。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 数据流可以拆成七层： 1. Compile-time switches：EYEPATHLENGTH=4、SAMPLES=12 控制路径深度和单帧采样数；SHOWSPLITLINE、FULLBOX、DOF、ANIMATENOISE、MOTIONBLUR 控制展示功能。 2. Random stream：hash1/hash2/hash3 用 inout seed 串起像素抖动、半球采样、Fresnel 分支、DOF aperture 和运动模糊时间。 3. Scene intersection：iPlane() 和 iSphere() 做解析求交，intersect() 返回最近距离、材质 id 和 normal；intersectShadow() 只测试两个实体球遮挡光源，平面不投阴影是本教学场景的优化。 4. Materia…

**独特亮点**

用左右分屏展示算法开关，是解释渲染技术差异的有效方式。；Direct light sampling 可在漫反射 bounce 上显著降低小光源场景的噪声。；用 inout seed 的 hash 随机数组织多采样、DOF 和运动模糊，结构很紧凑。；解析几何求交让 path tracer 教学集中在采样策略，而不是 SDF 细节。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#791 Path traced GI / 多 buffer path traced GI 实验、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#411 More spheres / 简单但完整的彩球 path tracer

**边界与注意**

- 源码为 CC BY-NC-SA 4.0，不能直接用于商业或闭源衍生场景。
- 单 pass 每帧随机采样，没有 temporal accumulation buffer，静态截图会保留 Monte Carlo 噪声。
- 场景和材质都很小，只覆盖基础 diffuse/specular/refraction，不是生产级 path tracer。

### #245 RiverScape / 水体峡湾 progressive path tracer

- 原站：https://www.shadertoy.com/view/dlSGWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/dlSGWD-RiverScape.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing_accumulation）
- 技术标签：GGX 微表面、PBR 与环境光照、曝光、Tone Mapping、Gamma 与调色、波面、海洋、水滴与水面光学、随机采样、跨帧累积与历史有效性
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个水体峡湾 progressive path tracer。它用程序 fractal 岩壁和噪声水面构造场景，在 Buffer A 中逐帧累积三跳路径追踪结果，支持岩石 BRDF、水面 Fresnel 反射/折射、吸收和简化太阳可见性，最终由 Image pass 做平均与 ACES 输出。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image 的 progressive path tracing shader。 关键路径： - Common pass 提供随机数、hash/noise、cosineSampleHemisphere()、Fresnel() 等路径追踪基础工具。 - Buffer A 的 fractal() 用 box-fold / sphere-fold 风格迭代生成岩体基础形状，rock() 再叠加切片、displacement 和地面限制形成峡湾岩壁。 - water(p) 是基于 y=0 的水面距离，并在靠近表面时叠加几层噪声波纹；map(p) 取 rock() 与 water() 的最小值。 - trace() 和 trace2() 分别用于主场景求交和岩石可见性测试；normal() 用 map 差分求法线。 - sampleRockBRDF() 对岩石做余弦半球采样，并根据 moisture() 概率切到镜面反射；sampleWaterBSDF() 用 Fresnel 在反射和折射之间随机选择。 - pathtrace(ro, rd) 做 3 次 bounce，遇到天空时加 skyColor()，命中非水面时再做一次 jittered sun visibility，水下路径用指数吸收衰减。 - Buffer A 的 mainImage() 每帧按像素 seed 随机 jitter，做景深采样、路径追踪和一点 light scattering，最后把当前结果加上 texture(iChannel0, fragCoord/iResolution.xy)，…

**独特亮点**

Path tracing 放在 feedback buffer 中累积，Image pass 只做平均和 tone mapping，这是 Shadertoy progressive 渲染的典型结构。；水面 BSDF 可以先用 Fresnel 随机选择反射/折射，再逐步扩展成更完整的水体模型。；程序岩壁可以用 fractal 距离场 + slice + displacement 快速得到复杂自然形体。；文档里必须标注累积逻辑，否则前几帧噪声很容易被误判为渲染失败。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...、#565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...、#791 Path traced GI / 多 buffer path traced GI 实验、#268 You Are Here / 程序化沙发静物场景

**边界与注意**

- 需要多帧累积才好看，单帧预览会非常 noisy。
- map(p) == water(p) 这种判断依赖浮点结果，逻辑上可读但不够稳健，改造时更适合显式返回材质 ID。
- 没有 BVH 或真实几何资源，复杂场景扩展仍受 shader 内距离场成本限制。

### #682 Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader

- 原站：https://www.shadertoy.com/view/tlcSzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/tlcSzs-Photoreal_Clouds.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：随机采样、跨帧累积与历史有效性、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 buffer 逐帧收敛。

**做法拆解**

### 当前代码阅读 三 pass：Common 放随机哈希、连续 3D noise 和 Catmull-Rom 采样；Buffer A 做随机介质 marcher 并自反馈累积；Image 对累积 HDR buffer 做 tone mapping。 核心抽象是 ScatterData，把每个空间点的介质写成 scatter、tint、emission、scatterTint、eccentricity。SampleMedia 用多层 Noise 生成云的 SDF，叠加地面和测试物体/环面，把空气、云、地面和物体都看作不同密度的介质。Buffer A 对每个像素跑多个随机 pass，每条 ray 最多 march 150 步；遇到散射事件时，一部分概率直接采样太阳方向并进入 shadow loop，另一部分用 SphereMap 生成随机散射方向并按 eccentricity 偏置。最后把 emission 写回 buffer，并在鼠标未按下时和上一帧累积。 Image pass 把 fragColour.rgb / fragColour.a 的平均辐射做自定义 HDR-to-LDR 曲线，支持低样本 mosaic preview 和降分辨率时的 Catmull-Rom 重建。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。 学习说明： 一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 boun…

**独特亮点**

把体积、地面和固体统一成 ScatterData，能让材质切换只发生在采样函数里。；多次散射可以写成随机方向改变，而不是显式 bounce 树。；Shadertoy 中昂贵的随机积分适合用 self-feedback buffer 保存样本均值。；低样本预览可以单独做 mosaic/重建，最终色调映射保持在 Image pass。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...、#791 Path traced GI / 多 buffer path traced GI 实验、#245 RiverScape / 水体峡湾 progressive path tracer、#268 You Are Here / 程序化沙发静物场景

**边界与注意**

- 收敛高度依赖帧数；单张截图天然有噪声。
- 作者注释也提到 directLightProportion 改变亮度的能量守恒问题。
- 100 pass 上限和 150 步 marching 对离线批量渲染很重，预览需要降低分辨率或等待更多帧。

### #134 GLSL smallpt / GLSL 版 smallpt path tracer

- 原站：https://www.shadertoy.com/view/4sfGDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sfGDB-GLSL_smallpt.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：4 / 进阶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：随机采样、跨帧累积与历史有效性
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。

**做法拆解**

### Pass 与数据流 这是 Basic Montecarlo 之后最适合读的经典 path tracer。两者都用 feedback buffer 做渐进收敛，但数据语义略有差别：Basic Montecarlo 在 buffer 里保存颜色总和和样本数；本例 Buffer A 保存累计均值和样本数，每帧用新样本更新均值。几何也从 SDF raymarch 换成 smallpt 的解析 sphere 场景，重点转向材质分支和路径状态机。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Buffer A | buffer | buffer_a.glsl | 0:Buffer A self feedback / previous mean | 0:4dXGR8 accumulated mean RGB + sample count | | Image | image | image.glsl | 0:Buffer A accumulation | 0:4dfGRr gamma display | 数据流可以分成六层： 1. Scene setup：initSpheres() 用 9 个 sphere 构造 Cornell box。前 6 个半径 1e5 的大球模拟墙面，两个小球分别是镜面和折射材质，顶灯也是球。 2. Analytic intersection：intersect(Sphere, Ray) 解二次方程，intersect(Ray, out t, out Sphere, avoid) 遍历 9 个球并跳过刚命中过的 …

**独特亮点**

用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。；自反馈 buffer 的 alpha 可保存累计样本数，RGB 保存累计均值。；path tracer 文档要明确材质分支：diffuse、specular、refractive。；解析求交场景适合教学全局光，比 SDF raymarch 更直观。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#268 You Are Here / 程序化沙发静物场景、#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...、#693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...、#245 RiverScape / 水体峡湾 progressive path tracer

**边界与注意**

- 需要多帧收敛，自动截图仍有明显噪声。
- 原注释说明不支持 resize，累积 buffer 尺寸变化会破坏结果。
- 只支持固定球场景，不是通用 mesh/path tracing 管线。

### #47 stochastic path tracer v1 / 教学型随机路径追踪器

- 原站：https://www.shadertoy.com/view/4ddcRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ddcRn-stochastic_path_tracer_v1.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 1，image 1；input buffer 2，cubemap 1；预览 完整可预览

**为什么读它**

一个教学型随机路径追踪器。它把解析球体和 SDF 水面放在同一场景里，支持反射、折射、滤色、简单体散射和环境贴图，并通过 Buffer A progressive accumulation 降噪。

**做法拆解**

### 当前代码阅读 两 pass：Buffer A 做路径追踪并把结果累加到自身，Image 读取 Buffer A 做 sqrt((c.xyz*4096.0)/c.w) 显示。Buffer A 同时支持 analytic ray tracing 和 SDF ray marching：SceneIntersect 测试一组随机球和材质展示球，SceneMarch 用 DistanceToObject 处理水面/水盒等 SDF 几何，最后取二者最近命中。 材质系统包含反射、折射、滤色、发光、diffuse 和散射概率。TraceOneRay 每次命中后用 Schlick fresnel 随机选择反射、折射或 diffuse bounce；如果材质 RGB fresnel 不同，还会随机保留单个色彩通道并乘 3，模拟波长拆分。散射介质由 scatterStack 管理，进入/离开折射物时 push/pop。每条路径先从相机向前追踪并记录 colorHits，最后从深到浅反向合成 diffuse 和 emission。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体、水体与海面。难度 5，定位：参考样本。 学习说明： 一个教学型随机路径追踪器。它把解析球体和 SDF 水面放在同一场景里，支持反射、折射、滤色、简单体散射和环境贴图，并通过 Buffer A progressive accumulation 降噪。 学习要点…

**独特亮点**

路径追踪场景可以同时保留 analytic intersection 和 SDF marching，按最近命中统一进入材质系统。；对 RGB fresnel 做随机单通道采样，是低成本展示色散/彩色反射的一种方式。；介质散射用 stack 管理 inside/outside 状态，比全局布尔更能处理嵌套折射。；Buffer 自反馈累积时，Image pass 只负责曝光/开方显示，职责分离清楚。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#245 RiverScape / 水体峡湾 progressive path tracer、#791 Path traced GI / 多 buffer path traced GI 实验、#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...、#693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...

**边界与注意**

- Buffer 输出用 colorSum/4096 + backpixel，收敛和曝光强绑定，调参不直观。
- NUM_SAMPLES=1、NUM_ITERS=7 噪声明显，单帧预览只能看结构。
- 代码是实验性 path tracer，物理准确和实时性能之间做了很多近似。

### #268 You Are Here / 程序化沙发静物场景

- 原站：https://www.shadertoy.com/view/fdSGRy
- 深读：[doc](../../../01-深读源文档/逐篇分析/fdSGRy-You_Are_Here.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：网格波、布料与约束物理、随机采样、跨帧累积与历史有效性
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

You Are Here 是一个程序化沙发静物场景，用 SDF 搭出橙色沙发和木平台，再用风格化云背景和多 bounce 累积渲染得到 4k executable graphics 的成片质感。知识库中它适合作为“复杂 SDF 家具建模”“程序布料皱褶”“小型 path traced still life”的参考，而不是简单云或抽象纹理条目。

**做法拆解**

### 当前代码阅读 代码结构为 self-feedback buffer + image，复杂度为 medium-high。Buffer A 做场景 SDF、路径追踪和逐帧累积；Image 对累积结果做曝光、gamma、ACES 和调色输出。 主要技术归类应收敛为：4k executable graphics、SDF furniture modeling、procedural sofa wrinkles、wood grain shader、stylized procedural clouds、Monte Carlo path tracing、multi-bounce accumulation、ACES color grading。 - GLSL 行数：735 - GLSL 字节数：20483 - 主要函数名：Luma, aces, calcNormal, cloud, cloudDist, draw, env, erot, fBox, fBox2, fHalfCapsule, getConeSample, getSampleBiased, hash12, hash22, hash31, mainImage, ortho, pR, pReflect, rndunit, scatterclouds, skyTex, smax, smin, smoothbump, sum, swirl, unlerp, vmax, vmax2, vmin2, voronoi, warp - bufferReads: 2 - textureSamples: 0 - loops: 9 - noiseMentions: 2 - raymar…

**独特亮点**

对 SDF 圆角和平滑并集半径做细小调制，可以低成本生成布料边缘皱褶。；高密度 sine warp 作用在模型空间，可模拟沙发布料纹理；木纹则可用同心距离场再叠 sine 扭曲。；复杂静物可以用短路径追踪 + buffer 累积获得柔和光照，不必写完整离线渲染器。；直接光使用 cone sample，能让阴影和高光有轻微面积光质感。；把场景渲染和最终调色拆成 Buffer/Image，便于保存 raw accumulation 并统一做 ACES/gamma。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...、#245 RiverScape / 水体峡湾 progressive path tracer、#791 Path traced GI / 多 buffer path traced GI 实验、#693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...

**边界与注意**

- 画质依赖多帧累积，初始帧会有噪声。
- 几何参数高度手调，适合作为建模方法参考，不适合直接参数化复用。
- 沙发、木纹和云的实现都围绕固定构图优化，换相机角度时需要重新检查瑕疵。

### #565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...

- 原站：https://www.shadertoy.com/view/MsdGzl
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsdGzl-Basic_Montecarlo.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：Monte Carlo 方向采样与重要性分布、随机采样、跨帧累积与历史有效性、Sphere Tracing、命中条件与法线估计、Buffer 管线、反馈初始化与状态生命周期、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。

**做法拆解**

### Pass 与数据流 这是渐进式 Monte Carlo/path tracing 的入门锚点。它只有 Buffer A 和 Image 两个 pass：Buffer A 每帧每像素打一条随机路径，并把颜色总和与样本数累积在同一张 buffer；Image 只把累计值转成可看的平均颜色。它和刚读的 Path traced GI 不同：本例没有复杂重投影，只让静态相机下的样本数逐帧增加，用最少工程解释“为什么路径追踪需要多帧收敛”。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Buffer A | buffer | buffer_a.glsl | 0:Buffer A self feedback / previous accumulation | 0:4dXGR8 accumulated RGB + sample count | | Image | image | image.glsl | 0:Buffer A accumulation | final display，rgb/a mean + tone map + gamma + vignette | 数据流可以分成五层： 1. 随机层：srand(ivec2(fragCoord), iFrame) 用像素坐标和帧号初始化旧式随机数。作者描述里也提醒随机数质量较差，因此会更噪且可能有偏。 2. 几何层：map() 返回 vec2(distance, materialId)，场景包含重复盒体/分形式空间、一个金属球和地面；intersect() 用最多 128 步 spher…

**独特亮点**

path tracing 示例可拆成随机数、采样方向、SDF 求交、显式光源采样、累积显示五层。；将 sample count 存在累计 buffer 的 alpha 里，image pass 可直接 rgb/a 得到收敛结果。；低质量随机数会显著影响噪点和偏差，作者也在描述里明确提示。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#245 RiverScape / 水体峡湾 progressive path tracer、#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...、#766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#268 You Are Here / 程序化沙发静物场景

**边界与注意**

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 本地截图只跑了有限帧，画面噪点会比长时间累积更强。

### #664 Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作...

- 原站：https://www.shadertoy.com/view/ssycDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/ssycDR-Pseudo_Realtime_Path_Tracing.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

Pseudo Realtime Path Tracing 可作为“少样本伪路径追踪”的工程参考。它牺牲物理严谨性，用窄 cone 反射、低分辨率渲染、时间混合、随机发光 tile 和 bloom 换取实时可看的彩色 GI。

**做法拆解**

### 当前代码阅读 代码结构是 path tracing accumulation buffer + presentation/bloom image，复杂度为 medium-high。 主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：694 - GLSL 字节数：24367 - 主要函数名：boxIntersect, cosDir, distField, getNorm, hash21, hash22, hash23, intersect, mainImage, rot, rot2, sBox, sBoxS, sphereIntersect, sphereNorm - bufferReads: 1 - textureSamples: 5 - loops: 4 - noiseMentions: 4 - raymarchMentions: 0 - sdfMentions: 5 - lightingMentions: 9…

**独特亮点**

对 demo 级 GI，可以让反弹围绕镜面方向小范围随机，而不是全半球随机，以显著降低噪声。；发光体不一定要真实灯具，tile pattern 的 emissive cell 可以制造丰富色彩反弹。；低分辨率 path trace + presentation pass 上采样，是实时 shader 常见性能策略。；时间混合能提升样本质量，但没有 reprojection 时要接受动态 ghosting。；外部纹理可以作为颜色随机源，而不是最终贴图主体。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#791 Path traced GI / 多 buffer path traced GI 实验、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader、#245 RiverScape / 水体峡湾 progressive path tracer

**边界与注意**

- 作者明确称为 pseudo path tracing，结果不应当作物理正确参考。
- 依赖两个本地纹理输入；素材缺失时发光格子的颜色和 bloom jitter 会变化。
- 时间混合无 reprojection，摄像机或灯光快速变化会拖影。

### #791 Path traced GI / 多 buffer path traced GI 实验

- 原站：https://www.shadertoy.com/view/Wt3XRX
- 深读：[doc](../../../01-深读源文档/逐篇分析/Wt3XRX-Path_traced_GI.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_path_traced_gi_reprojection）
- 技术标签：景深、CoC、Bokeh 与镜头采样、运动模糊、重投影与时域屏幕效果、卷积、模糊、Bloom 与邻域核、随机采样、跨帧累积与历史有效性
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 7，texture 1；预览 完整可预览

**为什么读它**

一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 DOF/bloom 分成不同 pass，只对 GI 部分做历史累积，以避免整个画面被时域混合拖糊。它适合学习“世界空间 hit reprojection”和“把 noisy GI 与清晰 direct/fog composite 分离”的实时路径追踪组织方式。

**做法拆解**

### Pass 与数据流 这条是“世界空间 hit reprojection + GI-only temporal accumulation”的锚点案例。它和 Screen Space Horizon GI 都依赖历史验证，但验证对象不同：Screen Space Horizon GI 用当前/上一帧 G-buffer 的位置和法线筛历史；本例让 Buffer B 写真实世界 hit position，Buffer A 保存上一帧 hit position，Buffer C 把当前 hit 投到上一帧相机下，在 3x3 邻域里按世界距离找历史样本。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:Buffer D composite | 0:4dfGRr DOF + bloom + ACES final | | Buffer A | buffer | buffer_a.glsl | 0:Buffer B current hit position | 0:4dXGR8 previous hit buffer | | Buffer B | buffer | buffer_b.glsl | - | 0:XsXGR8 current hit position / alpha hit flag | | Buffer C | buffer | buffer_c.glsl | 0:Buffer C self history；1:Buffer B current hit；2:Buffe…

**独特亮点**

GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。；previousSample 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。；间接光采样和体积雾合成分 pass，便于分别调噪声和清晰度。；对预览器来说，历史 buffer 自拷贝/反馈链路是必须重点验证的能力。；低样本 path tracing 可以只稳定噪声项，把 direct lighting、fog、postprocess 留在当前帧。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#245 RiverScape / 水体峡湾 progressive path tracer、#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...

**边界与注意**

- 当前本地预览黑屏，文档只记录代码结构；后续应修复 preview 对反馈 buffer 的支持后重截。
- 单帧 GI 噪声高，必须依赖多帧积累。
- 未在源码中看到明确许可声明。

### #821 Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实...

- 原站：https://www.shadertoy.com/view/X3XfRM
- 深读：[doc](../../../01-深读源文档/逐篇分析/X3XfRM-Radiance_Cascades_3D.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_limited_radiance_cascades_cubemap）
- 技术标签：镜面反射、环境贴图与二次射线、Buffer 管线、反馈初始化与状态生命周期、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，buffer 1；预览 完整可预览

**为什么读它**

一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。

**做法拆解**

### Pass 与数据流 这个工程不是把 cubemap 当环境贴图使用，而是把 Cube A 当成 surface probe radiance cache。Common 定义解析场景和材质；Cube A 在 cubemap pass 内按表面区域、cascade 层、probe 位置和方向 bin 写入间接光；Image 只做相机首交、读取 probe cache、叠加直射光和反射分支。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 3:cubemap 4dX3Rr / Cube A radiance cache | 0:4dfGRr 最终相机画面 | | Common | common | common.glsl | - | 场景求交、天空/太阳、材质标记和 BRDF 函数 | | Cube A | cubemap | cubemap.glsl | 3:cubemap 4dX3Rr / 上一帧或预览 cubemap；0:buffer 4dXGR8 在 meta 中声明但当前 GLSL 没有采样 | 0:4dX3Rr surface probe radiance cache | 数据流可以分成四层： 1. Common 的 TraceRay() 是全工程共享的几何查询。它返回 HIT(t, uv, uvo, res, n, c)：uv 是命中表面的局部坐标，uvo/res 指向该表面在 probe atlas 中的偏移和尺寸，n 是法线，c 是材质颜色或特殊标记。c.…

**独特亮点**

多 pass 可以把“光照探针缓存”和“最终相机画面”拆开，避免主 pass 一次性做完所有工作。；cubemap 数据可铺平成 2D 纹理布局，在 Shadertoy buffer 中模拟方向探针。；probe 合并时加入命中距离/可见性权重，可减轻漏光。；实验性 GI 文档要同时记录预览限制，避免错误截图污染后续训练笔记。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#672 Traced Tunnel / 粗糙反射方形隧道 shader、#230 Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader

**边界与注意**

- 当前本地预览不完整，视觉结论必须以源码结构为主。
- 方案带有 temporal merging 的滞后和 flicker，作者也在说明中承认这一点。
- 属于复杂 GI 实验，不是可直接复制到普通单 pass shader 的小技巧。

### #985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...

- 原站：https://www.shadertoy.com/view/Xtt3Wn
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xtt3Wn-Fractal_Cave.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：随机采样、跨帧累积与历史有效性、Monte Carlo 方向采样与重要性分布、扭曲、弯曲、位移与非严格距离场、闪电、极光、霓虹与发光能量线
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

Fractal Cave 是 iq 的分形洞穴 path tracing 样本，用扭曲 Menger-like SDF 构造洞穴，再通过多 bounce Monte Carlo 采样和 temporal accumulation 得到强间接光、光束和粗糙岩壁。它适合作为学习“简单 path tracing + 分形 SDF”的源码参考，但许可严格受限，不能作为可复用素材或训练数据。

**做法拆解**

### 当前代码阅读 代码结构为 self-feedback buffer + image，复杂度为 medium。Buffer A 做 path tracing 累积，Image 做按帧数归一化、gamma、color grading 和 vignette。 主要技术归类应收敛为：fractal SDF、Menger-like repetition、sphere tracing、Monte Carlo path tracing、cosine hemisphere sampling、multi-bounce GI、temporal accumulation、volumetric shaft approximation、restricted IQ license。 - GLSL 行数：289 - GLSL 字节数：8639 - 主要函数名：calcNormal, calculateColor, cosineDirection, hash, intersect, mainImage, map, sdBox, setCamera, shadow, texcube, uniformVector - bufferReads: 2 - textureSamples: 0 - loops: 5 - noiseMentions: 10 - raymarchMentions: 0 - sdfMentions: 4 - lightingMentions: 6 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---…

**独特亮点**

分形洞穴可由 box SDF + mod 重复 + 多级 max/min 切割生成，几何密度很高但代码紧凑。；path tracing 累积可以很简单：buffer 保存颜色总和，display pass 用帧数归一化；适合教学 Monte Carlo 收敛。；直接光、天空半球采样、漫反射随机 bounce 和粗糙反射可以在几十行内组成可理解的 GI 示例。；在光照结果上叠加少量 shadow-driven volumetric samples，可以增强洞穴光柱，不必完整体积积分。；最终的 color grading 和 vignette 对暗洞穴观感影响很大，不能只看 raw radiance。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#245 RiverScape / 水体峡湾 progressive path tracer、#268 You Are Here / 程序化沙发静物场景、#791 Path traced GI / 多 buffer path traced GI 实验、#693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...

**边界与注意**

- 源码头部明确限制：不能托管、展示、分发、改作、商用/非商用产品使用、NFT 或训练 AI；这里只能作为学习笔记和链接来源。
- 收敛依赖帧积累，低帧数会有明显噪声。
- 相机和场景是固定构图，复用思路时应重写几何和采样，而不是复制作品。

### #253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景

- 原站：https://www.shadertoy.com/view/DstcWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/DstcWn-Raytraced_Rolling_Ball.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：MIS、显式光源采样与光谱传输、随机采样、跨帧累积与历史有效性、球、平面、盒与解析最近命中、景深、CoC、Bokeh 与镜头采样、镜面反射、环境贴图与二次射线
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

Raytraced Rolling Ball 是一个实时伪路径追踪走廊场景。它用解析球体/盒体求交、程序化 emissive 方格、多跳粗糙反射和 temporal accumulation 生成彩色全局光照，再用深度场景深和硬件 bloom 做最终镜头感。适合学习小场景 path tracing、发光材质传播和 buffer 后处理分工。

**做法拆解**

### 当前代码阅读 结构是 Buffer A + Image。Buffer A 负责渲染和时间积累。场景求交由 intersect 在一个滚动球和盒状走廊内表面之间取最近命中，球用解析 sphere intersection，走廊用改造的 box intersection。球和墙面的图案来自 distField / distField2，用随机 cell、旋转条纹和方格生成 emissive 面板。 每个像素每帧做 sampNum=12 个采样，每条路径最多 3 次 bounce。命中表面后先把当前 emissive 乘以 throughput 累加，再把 throughput 乘以表面颜色，下一跳用 reflect 和 cosine hemisphere 方向按 roughness 混合。这样可以让彩色发光格子通过反射和多跳把颜色带到球体、墙面和地面上。 Buffer A 的 alpha 存第一跳距离，颜色和上一帧同像素结果混合做 temporal accumulation。源码也说明没有 camera reprojection，因此运动时会有时间模糊。Image pass 读取 Buffer A，用 DpthFld 按 alpha 深度做 25 taps 景深，再用 HARDWARE_BLOOM 从 mip/随机偏移采样亮部，最后做彩色暗角和 gamma。 ### 教学拆解建议 - 教学书中可和 Pseudo Realtime Path Tracing 放成一组，说明同类架构如何换主体和后期。 - 可补一张数据流图：Buffer A path trace/alpha depth -> Image DOF ->…

**独特亮点**

简单场景可以用解析求交替代 SDF march，把预算留给多采样和多 bounce。；emissive 面板不一定要是真几何，程序化图案也能作为光源参与路径累积。；通过 throughput *= surfaceColor 可以模拟彩色反射对后续 bounce 的染色。；alpha 通道存线性距离，后处理阶段就能做景深。；用上一帧 buffer 混合能降低路径追踪噪声，但运动画面会产生拖影。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#672 Traced Tunnel / 粗糙反射方形隧道 shader、#791 Path traced GI / 多 buffer path traced GI 实验、#411 More spheres / 简单但完整的彩球 path tracer、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader

**边界与注意**

- 这是实时伪路径追踪，采样数和 bounce 数都较低，噪声明显。
- temporal accumulation 没有重投影，球体和相机运动时会产生模糊。
- bloom 使用 mip/jitter 的硬件近似，便宜但不可精确控制亮部扩散。

### #766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...

- 原站：https://www.shadertoy.com/view/wllczX
- 深读：[doc](../../../01-深读源文档/逐篇分析/wllczX-Phyllotaxes.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：景深、CoC、Bokeh 与镜头采样、卷积、模糊、Bloom 与邻域核、Sphere Tracing、命中条件与法线估计、Voronoi、Worley 与最近特征点搜索、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 3；预览 完整可预览

**为什么读它**

Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄影感”的高质量案例。复刻时建议先做 phyllotaxis cell 布局和单片叶 SDF，再做多 bloom 组合；路径追踪、bokeh 和后期调色可以后置。

**做法拆解**

### 当前代码阅读 代码结构是 SDF succulent model + path tracing accumulation + final color grading，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。 - GLSL 行数：674 - GLSL 字节数：18128 - 主要函数名：Luma, aces, basisMatrix, bokeh, calcCellData, calcNormal, calcPhyllotaxis, fbm, getConeSample, getSampleBiased, hash, hash12, hash22, hash31, hash33, mainImage, noise31, ortho, pR, rangec, shade, smax, smin, voronoi3…

**独特亮点**

phyllotaxis 不必显式生成 mesh，角坐标 cell + 邻域遍历就能在 SDF 中排布叶片。；把“叶片几何参数”和“植物整体布局参数”分成 leaf 与 BloomSpec，便于生成多个品种。；Voronoi + fbm 适合做多肉叶片的斑点、粉霜、边缘染色。；用独立 buffer 累积路径追踪样本，再由 image pass 做摄影调色，是静态高质量 shader 的通用结构。；bokeh jitter 直接扰动相机原点，可以低成本制造景深。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#791 Path traced GI / 多 buffer path traced GI 实验、#565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#188 Simple path tracer / 教学型单 pass path tracer

**边界与注意**

- 依赖逐帧累积，低帧数会噪声明显；预览截图需要等待足够样本。
- SDF 叶片是视觉拟合，不是植物学精确建模；叶片交叠和遮挡靠局部参数调出来。
- Common 只放预览宏，真正逻辑集中在 buffer_a.glsl；前端不要误导用户去看 common。

### #218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader

- 原站：https://www.shadertoy.com/view/7tjSDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/7tjSDh-Bidirectional_Laser_Tracer.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_bidirectional_laser_path_tracer）
- 技术标签：MIS、显式光源采样与光谱传输、光学界面、折射、Fresnel 与全反射、Monte Carlo 方向采样与重要性分布、随机采样、跨帧累积与历史有效性
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，keyboard 2，cubemap 1；预览 视觉可预览

**为什么读它**

一个带相机控制的双向激光路径追踪 shader。它先追踪并缓存激光路径，再在相机路径的表面或体积散射点上重要性采样这些光路段做 next event estimation，从而渲染折射体、散射介质和光谱分离的彩色激光实验。

**做法拆解**

### 当前代码阅读 结构分三层。Buffer A 是控制器，保存相机位置和姿态，支持 WASD、QR、R、N 等按键。Common 很大，包含相机、四元数、随机数、谱色转换、材质和几何相交等底层工具。Buffer B 是核心 path tracer，Image pass 只把累积 buffer 除以样本数并 tone map。 关键不是普通单向 path tracing，而是“先存一条激光路径，再用它做 next event estimation”。traceLaser 生成并保存光源路径；importanceSamplePath 按路径段长度以及与相机路径段的距离给激光路径段加权；connectPath 在相机路径命中或体积散射时，重要性采样一段激光路径并尝试连接。processHit 处理表面散射/折射，iVolume 为介质散射提供随机事件。这样激光穿过透镜和体积时，采样更容易打到真正有贡献的光路。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。 学习说明： 一个带相机控制的双向激光路径追踪 shader。它先追踪并缓存激光路径，再在相机路径的表面或体积散射点上重要性采样这些光路段做 next event estimation，从而渲染折射体、散射介质和光谱分离的彩色激光实验。 学习要点： - 对细激光这类低概率光源，缓存光源路径比盲目从相机路径采样更有效。 - …

**独特亮点**

对细激光这类低概率光源，缓存光源路径比盲目从相机路径采样更有效。；路径段重要性可结合段长度和到相机路径的距离来估算。；光谱转 RGB 能让折射/色散在路径追踪里自然出现。；控制器 buffer 与累积 buffer 分离，适合长期采样和交互相机。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader、#245 RiverScape / 水体峡湾 progressive path tracer

**边界与注意**

- 源码中未看到明确许可声明。
- 结果依赖多帧累积，单张截图仍有明显噪声。
- 分类时应优先标为 bidirectional path tracing / laser caustics / volumetric scattering，而不是普通光束效果。

### #693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...

- 原站：https://www.shadertoy.com/view/ts2cWm
- 深读：[doc](../../../01-深读源文档/逐篇分析/ts2cWm-Primitive_Portrait.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：随机采样、跨帧累积与历史有效性
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

Primitive Portrait 是一个用少量多面体和路径追踪阴影生成肖像的 executable graphics shader。它的画面看起来像灰泥墙上的人像摄影，但实现方式是把一组 icosahedron/dodecahedron/octahedron SDF 摆放到特定位置，让光照和阴影在墙面上合成肖像。知识库中应把它作为“用几何投影/阴影编码图像”的案例，而不是普通后处理或滤镜。

**做法拆解**

### 当前代码阅读 代码结构为 self-feedback buffer + image，复杂度为 medium。Buffer A 做低样本路径追踪/时间积累，Image 把累积结果转为灰度肖像并叠加暗角、曝光、gamma 和小 logo。 主要技术归类应收敛为：SDF primitives、path traced shadows、temporal accumulation、executable graphics minified scene、procedural portrait、plaster wall texture、postprocess tonemapping。 - GLSL 行数：384 - GLSL 字节数：9100 - 主要函数名：bokeh, getConeSample, getSampleBiased, hash2, mainImage, ortho, primTransform, rotate, scene, sdDodecahedron, sdIcosahedron, sdOctahedron, sdRect, sdf, sky, trace2, trace5 - bufferReads: 2 - textureSamples: 2 - loops: 5 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 15 - lightingMentions: 2 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---…

**独特亮点**

用少量 SDF primitive 的位置/旋转/大小数组编码复杂视觉目标，比直接画图更适合 4k/exegfx 场景。；把多个光照方向或采样类别暂存在 RGB 通道，最终 pass 再按权重合成目标单色画面。；Buffer feedback 可用于渐进式 path tracing：每帧只加一个有抖动的低成本样本，长时间积累后得到柔和阴影。；墙面只需要非常弱的纹理扰动，就能让纯灰背景获得真实材料感。；最终灰度合成、暗角和黑位提升对“墙面肖像”观感很关键，可作为类似视觉的后处理模板。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...、#245 RiverScape / 水体峡湾 progressive path tracer、#268 You Are Here / 程序化沙发静物场景、#791 Path traced GI / 多 buffer path traced GI 实验

**边界与注意**

- 它强依赖硬编码的 primitive 布局，换一个肖像就需要重新优化几何体参数，不能直接泛化成通用图像转换器。
- 画面需要时间积累；低帧数或刚重置时会有采样噪声。
- 视觉效果来自光影错觉，复用时要同时控制几何体、相机、墙面位置和光源方向。

### #411 More spheres / 简单但完整的彩球 path tracer

- 原站：https://www.shadertoy.com/view/lsX3DH
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsX3DH-More_spheres.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：球、平面、盒与解析最近命中、运动模糊、重投影与时域屏幕效果、Monte Carlo 方向采样与重要性分布、规则网格 DDA、体素与单元内求交、景深、CoC、Bokeh 与镜头采样
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。intersectPlane 和 intersectUnitSphere 做解析求交，getSpherePosition/getMovingSpherePosition 在网格中生成静态和运动球，getSphereColor 给每个格子随机颜色。trace 遍历网格附近候选球，返回最近命中、法线、距离和材质。 mainImage 中多 sample 构造随机相机射线，包含 depth of field；命中后用 cosWeightedRandomHemisphereDirection2 进行半球重要性采样，多次 bounce 累积路径追踪颜色。运动球位置随时间采样，因此可呈现 motion blur。 ### 教学拆解建议 - 标签建议：path tracing、解析球求交、空间网格、DOF、motion blur、cosine hemisphere、NC-SA。 - 手册中应与 SDF raymarch 章节分开，突出“解析交点一次求准”和“距离场逐步逼近”的差异。 - 可补一张路径示意：camera ray、lens jitter、first hit、diffuse bounce、sky miss。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。 学习说明： 一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion bl…

**独特亮点**

对球和平面，解析求交比 raymarch 更简单也更准确。；网格分区可减少需要测试的球数量，是大量随机球体的基础优化。；DOF 通过镜头孔径随机偏移射线实现，motion blur 通过时间随机采样实现。；余弦加权半球采样是 diffuse path tracing 的基础模板。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#672 Traced Tunnel / 粗糙反射方形隧道 shader、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#791 Path traced GI / 多 buffer path traced GI 实验

**边界与注意**

- 单 pass 没有跨帧累积，截图噪声明显。
- 场景几何简单，重点在采样算法而非复杂材质。
- 权利标记含 creative commons/commercial restriction，公开用途要过滤。

### #23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader

- 原站：https://www.shadertoy.com/view/3sXyRN
- 深读：[doc](../../../01-深读源文档/逐篇分析/3sXyRN-Corridor_Travel.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：4 / 案例，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：景深、CoC、Bokeh 与镜头采样、镜面反射、环境贴图与二次射线、运动模糊、重投影与时域屏幕效果
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个低采样路径追踪风格的赛博走廊 shader。它用盒形墙面交点构造无限隧道，用哈希网格生成发光块，再通过三次粗糙反射 bounce、DOF 和 motion blur 制造高速穿梭的反射空间。

**做法拆解**

### 当前代码阅读 这是一个短小的 corridor path tracing 风格 shader。cam 让相机方向随时间摆动，camtime 和 tick 制造有节奏的推进；每帧有 steps 次采样，用随机 DOF offset 和时间偏移做景深与 motion blur。 内部 bounce 循环只处理盒形走廊的 x/y 墙面交点。命中后根据 cuv 网格 ID 生成发光块和线条，curve 与 hash2 决定哪些格子亮起。之后用 Fresnel 衰减更新 alpha，并把反射方向和随机方向按 rough 混合，形成粗糙反射的多次散射。它是后来许多反射隧道 shader 的简洁原型之一。 ### 教学拆解建议 - 教学书中和 Path Tracer MIS、Bidirectional Laser Tracer 区分：本条是艺术化低采样反射，不是完整路径追踪教程。 - 可补“throughput alpha / Fresnel energy”的简化解释。 - 前端标签建议增加 corridor-raybox、rough-reflection、pathtracing-inspired。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：案例样本。 学习说明： 一个低采样路径追踪风格的赛博走廊 shader。它用盒形墙面交点构造无限隧道，用哈希网格生成发光块，再通…

**独特亮点**

无限走廊可以只求 x/y 墙面交点，不必完整建模。；发光图案可由墙面 UV 的整数格 ID 哈希生成。；Fresnel 适合控制每次反射后的能量留存。；少量路径采样加 motion blur 能把噪点转化为速度感。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#672 Traced Tunnel / 粗糙反射方形隧道 shader、#411 More spheres / 简单但完整的彩球 path tracer、#791 Path traced GI / 多 buffer path traced GI 实验、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景

**边界与注意**

- 视觉噪点明显，属于低采样风格的一部分。
- 场景结构固定为盒形走廊。
- 光照是启发式累积，不是严格物理路径追踪。

### #672 Traced Tunnel / 粗糙反射方形隧道 shader

- 原站：https://www.shadertoy.com/view/tdjfDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/tdjfDR-Traced_Tunnel.md)
- 学习位置：11 随机积分、优化与完整作品 / 固定反弹路径追踪与材质散射
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：景深、CoC、Bokeh 与镜头采样、镜面反射、环境贴图与二次射线、平铺、极坐标、对称与重复图案、运动模糊、重投影与时域屏幕效果、球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个粗糙反射方形隧道 shader。它用四个平面构成无限方管，给墙面做方形极坐标纹理和发光格子，再用多次反射 bounce、随机散射、运动模糊和景深制造出类似 path tracing 的玻璃砖隧道。

**做法拆解**

### 当前代码阅读 这是一个反射射线散射演示。作者注释里明确把它放在 W23 的 Path Racer 和 NuSan 的 Corridor Travel 语境下，但实现是自己写的。rayPlane 分别求射线与方形隧道四个平面的交点，避免用复杂盒体公式；uvShape 把墙面坐标做方形极坐标映射，用纹理生成一圈圈小方块和网格。 mainImage 先做 8 次时间/像素采样，用于抗锯齿、运动模糊和 DOF。每个样本内部再做 3 次反射 bounce：命中墙面后计算纹理颜色、specular、Fresnel 和雾化，然后把射线按 reflect 得到镜面方向，再混入随机向量模拟粗糙表面的反射散射。画面里的“透明深隧道”感正是多次右角墙面反射叠加出来的。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。 学习说明： 一个粗糙反射方形隧道 shader。它用四个平面构成无限方管，给墙面做方形极坐标纹理和发光格子，再用多次反射 bounce、随机散射、运动模糊和景深制造出类似 path tracing 的玻璃砖隧道。 学习要点： - 对规则方形隧道，四个平面交点比通用盒体 SDF 更直接；限制场景后，代码可以把重点放到反射和材质上。 - 墙面 tile id、方形极坐标 UV 和局部 box 图案共同形成“沿隧道环绕”的玻璃砖纹理。 - 粗糙反射可以从 reflect 方向混入随机半球方向…

**独特亮点**

对规则方形隧道，四个平面交点比通用盒体 SDF 更直接。；粗糙反射可以从 reflect 方向混入随机半球方向开始。；每像素少量时间采样可以同时承担抗锯齿、DOF 和 motion blur。；方形极坐标 UV 适合做“沿隧道环绕”的墙面图案。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#411 More spheres / 简单但完整的彩球 path tracer、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#791 Path traced GI / 多 buffer path traced GI 实验

**边界与注意**

- 随机散射采样数很少，噪点是风格和性能折中。
- 场景结构固定为方形隧道，不是通用 path tracer。
- 反射是启发式近似，不具备严格能量守恒。
