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

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::多叶BSDF采样与混合PDF通量更新
函数 f缓冲区A(像素坐标):
    相机状态 = f读取上一帧缓冲区B首行状态(); 随机状态 = f由像素和帧编号初始化()
    相机射线 = f生成带子像素抖动的世界空间射线(相机状态)
    辐射量 = 0; 通量 = (1,1,1); 首命中深度 = 0
    [1] 重复最多 6 次反弹:
        命中距离 = f距离场步进(相机射线, 256, 0.001, 1000)
        如果 首次反弹: 首命中深度 = 命中距离
        如果 命中距离 > 1000: 辐射量 += 通量 * f大气天空(射线方向); 结束反弹
        法线 = f四次距离查询求法线(命中点); 材质 = f按重复格位置生成材质(命中点)
        辐射量 += 通量 * 材质.自发光
        [2] 微表面法线 = f采样可见微表面法线(视线, 法线, 材质.粗糙度)
        [3] 分支概率 = f由金属度与菲涅耳亮度归一化(材质, 微表面法线)
        如果 f随机数() < 分支概率.漫反射:
            下一方向 = f余弦半球采样(法线); 反射值, 概率 = f迪士尼漫反射及混合概率()
        否则: 下一方向 = f按微表面法线反射(); 反射值, 概率 = f微表面镜面及可见法线概率()
        [4] 如果 概率 > 0: 通量 *= 反射值 * f法线余弦(下一方向) / 概率
        相机射线 = f从命中点沿法线偏移并更新方向(下一方向)
    [5] 辐射量 = f按首命中深度混合另一份大气天空雾(辐射量)
    返回 f限制高亮并写入(辐射量, 首命中深度)
函数 f缓冲区B(像素坐标):
    当前样本 = f读取当前缓冲区A(); 上一帧均值与状态 = f读取上一帧缓冲区B()
    [6] 相机状态, 需要重置 = f由鼠标与键盘更新相机(上一帧状态)
    如果 非 需要重置: 当前均值 = f运行平均(上一帧均值, 当前样本, 当前帧编号-刷新帧+1)
    否则: 当前均值 = 当前样本; 刷新帧 = 当前帧编号
    如果 位于首行: 当前均值 = f编码相机鼠标刷新帧状态(当前均值)
    返回 当前均值
函数 f图像输出(像素坐标):
    [7] 线性颜色 = f读取当前缓冲区B均值(); 显示颜色 = f伽马编码(f电影色调映射(线性颜色))
    返回 (显示颜色, 1)
```

#### 逻辑梳理

1. Common 定义随机数、GGX 可见法线采样、Disney 漫反射、SDF 场景、大气天空和首行状态编码。场景是重复球阵列加地面，球的 albedo、metallic、roughness 与少量 emissive 由格点哈希生成。
2. Buffer A 从上一帧 Buffer B 的首行读取相机状态，为当前像素抖动相机射线，并追踪一条最多 6 段的随机路径；它绑定的 iChannel0 自身历史 raw frame 没有被读取。
3. 每段先用最多 256 步 SDF 找命中；逃逸时以当前 throughput 加入程序大气天空，命中时加入自发光，再在 diffuse 与 GGX specular 两个 lobe 中随机选择下一方向。
4. 每次有效采样都按 BRDF * cos / (lobeProbability * directionalPdf) 更新 throughput；射线从命中点沿法线偏移 0.01，避免下一段立即自交。
5. Buffer A 还根据相机首命中深度混入第二次天空作为距离雾，并把 raw radiance 与深度写给 Buffer B；它不显式采样灯光，照明只能由随机路径命中发光球或逃逸天空获得。
6. Buffer B 读取当前 Buffer A 和自身上一帧，默认 MODE 1 按帧数运行平均；鼠标、W/S、Space 更新相机并刷新历史，首行同时被覆盖为下一帧要读的相机/鼠标/刷新时间状态。
7. Image 读取当前 Buffer B 的线性累积均值，应用 ACES 曲线与 1/2.2 gamma。随着静止帧增加，随机材质球、间接反射和天空噪声逐渐收敛。

#### 关键算法

1. 固定六反弹路径和 SDF 成本。 控制骨架复用《固定反弹随机路径积分与吞吐量更新》，求交则接入《SDF 光线步进与几何缓冲》。每段 trace() 最多调用 256 次 map()，在 t>1000 或 abs(d)<0.001 时停；命中后 normal() 再调用 4 次，getMaterial() 为区分地面再调用 1 次。六段都被当作命中时上界为 6*(256+4+1)=1566 次场函数。若 256 步耗尽且 t<=1000，源码没有失败标记，仍把当前位置当表面着色；达到第六反弹也只保留已经累计的 emission，不补环境终端且没有 Russian roulette。

2. GGX VNDF 只服务各向同性镜面 lobe。 SampleGGXVNDF() 先把视线按 alpha=roughness^2 拉伸到半球，采样对当前视线可见的微表面法线，再变回世界空间。镜面评估为 D*F*G/(4NoLNoV)：D_GTR 是 GGX/GTR2 形状，GeometryTerm 是 Smith 双向遮蔽，F_Schlick 从 F0=mix(0.04,albedo,metallic) 得到角度反射率。镜面 PDF 用 D*G1/(4NoV)。没有 anisotropy、clearcoat、sheen、transmission 或次表面项，所以“Disney BRDF”在本例只指 diffuse + isotropic GGX specular 的简化组合。

3. lobe 选择概率与 lobe 内 PDF 相乘。 本例接入多叶 BSDF 采样与混合 PDF 通量更新。漫反射权重先取 1-metallic，镜面权重取当前 Fresnel RGB 的亮度，两者归一化后随机选分支。Diffuse 方向用 cosine hemisphere，条件 PDF 为 NoL/PI；specular 方向由 VNDF 半程法线反射。返回 alpha 保存 p_lobe * p_direction，RGB 保存 f * NoL，因此 abso *= brdf.rgb/brdf.a 才是完整 Monte Carlo 权重。代码没有 MIS：它只在两个材质 lobe 之间做 mixture sampling，没有显式 light sampling，也不存在 MIS 权重。另一个实现偏差是：F 在分支前由预采样的 GGX 半程向量算出；漫反射分支随后重建了 h=normalize(l+v)，却没有重算 F，因此 diffuse 的 (1-F) 与最终方向并非严格配对。

4. 零 PDF 分支没有终止路径。 当采样方向落到表面下方时 sampleDisneyBRDF() 返回零 alpha；pathtrace() 只是跳过 throughput 更新，却仍沿已经写入的 outDir 继续下一段，旧 throughput 被错误保留。更稳健的实现应在 brdf.a<=0 时结束路径或把 throughput 清零。变量名 abso 也并非 Beer 吸收，它实际是路径 throughput；场景没有介质、折射或 BSDF transmission。

5. 大气天空在一条像素路径中最多计算两次。 路径逃逸时 skyColor() 作为环境终端调用一次，Buffer A 随后又无条件用初始相机方向调用一次做距离雾。每次天空固定 16 个视线层样本，每层最多 16 个向太阳的光学深度样本，即最多 272 个循环采样位置；逃逸像素上界为 544。第二次调用使用的 rd 是 mainImage 中未被 pathtrace() 修改的初始方向，因为函数参数按值传递。首命中 miss 时深度会被写成负值供后续，但雾混合在写负值前已经按大于 1000 的深度几乎完全选择天空。

6. 运行平均和历史有效性。 本例复用《随机积分的跨帧累积与历史有效性》的同像素运行平均：权重为 1/(iFrame-refreshTime+1)，Buffer B 的 iChannel0 是自身上一帧，iChannel1 是当前 Buffer A raw sample，iChannel2 是键盘。每个普通像素固定读取 1 次 raw、readData() 的 9 个状态 texel 和 1 次上一帧颜色；相机条件成立时最多再取 3 个键盘 texel。默认 MODE 1 没有重投影，镜头移动期间用 needRefresh 重新开始。源码保留的 MODE 2 包含 3x3 深度与 5x5 YCoCg 邻域，但编译期未启用；data.oldTa=data.oldTa 也是自赋值 bug，不过 target 每次被固定为 (0,0.5,0)，当前模式下影响被掩盖。

7. 显示变换与历史分离。 Buffer B 保存未 tone-map 的线性均值，Image 每像素只采样一次后做 ACES 和 gamma，因此高亮压缩不会污染下一帧积分。Buffer A 已把 raw RGB 截到 10，这仍会裁掉极端高能样本并给估计带来偏差。源码没有 IBL 预过滤、BRDF LUT 或纹理环境；天空是程序积分，所有材质光照都通过随机路径传播。

#### 难点效果怎样形成

- 材质球差异来自“哈希材质参数 + Disney diffuse + GGX VNDF specular + 六段 throughput + emissive/天空终端 + 跨帧平均”。SDF 只决定命中位置；把 bounce 降为 1 后球阵列和首层高光仍在，但多次反射、颜色串染和被遮挡区域的间接亮度显著减少。
- 把 metallic 固定为 0 后，彩色漫反射仍存在，所有球的 F0 回到约 0.04，彩色金属倒影消失；把它固定为 1 则 diffuse lobe 概率归零，球体主要靠环境和发光反射显形。
- 关闭 Buffer B 的历史混合并直接输出 rawCol，几何、材质和平均亮度关系都保留，但每帧只剩一条随机路径，噪声持续跳动；这能验证渐进清晰来自跨帧积分而不是 BRDF 本身。
- 删除 brdf.rgb/brdf.a 中的 PDF 除法会让高概率方向被重复偏爱：漫反射和粗糙高光的亮度关系改变，而不是只增加噪声。PDF 是估计器权重，不是可选的降噪参数。
- 删除 Image 的 ACES 后再保留 gamma，累积仍然收敛，但发光球和天空高亮更容易过曝；删除 gamma 则线性值直接显示，整体明显偏暗。这两层属于显示变换，不参与路径传播。

**独特亮点**

用 SDF 提供轻量可求交场景，再把主要复杂度放在材质和采样策略上。；把 BRDF 采样函数设计成“返回贡献 + pdf”，方便 path tracer 用统一的 throughput 更新方式。；用 GGX VNDF 采样 specular lobe，可以比直接采法线分布更贴近可见微表面。；用独立 buffer 做 progressive accumulation，让单帧随机噪声随时间收敛。；在累积 buffer 里保存相机状态和 refresh 时间，是实时 path tracing shader 常见的工程结构。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#245 RiverScape / 水体峡湾 progressive path tracer、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader、#268 You Are Here / 程序化沙发静物场景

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

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::多叶BSDF采样与混合PDF通量更新
函数 f缓冲区A(像素坐标, 上一帧缓冲区B状态, 材质纹理, 环境立方图):
    相机状态 = f读取上一帧缓冲区B低地址数据(); 如果 首帧: 相机状态 = f初始化()
    屏幕坐标 = f带抖动归一化(像素坐标); 世界射线 = f相机空间转世界空间(屏幕坐标, 相机状态)
    [1] 对焦距离 = f最多256步追踪(相机位置, 相机前向); 世界射线 = f采样薄透镜(世界射线, 对焦距离)
    累计辐射 = 0; 通量 = 1; 介质状态 = f初始化介质状态()
    循环 反弹编号 = 0 .. 7:
        [2] 命中距离 = f最多256步追踪(世界射线, 0.01, 1000)
        如果 命中距离 >= 1000: 累计辐射 += 通量 * f采样环境立方图(世界射线.方向); 结束循环
        命中点, 法线 = f重建命中与法线(世界射线, 命中距离)
        材质 = f按SDF对象读取材质纹理粗糙度金属度透射率和IOR(命中点, 法线)
        累计辐射 += 通量 * 材质.自发光
        [3] 下一方向, BSDF值, 混合概率 = f采样Disney三叶BSDF(入射方向, 法线, 材质, 介质状态)
        如果 混合概率 > 0: 通量 *= BSDF值 / 混合概率
        [4] 如果 上一段在介质内: 通量 *= f指数Beer吸收(材质, 命中距离)
        世界射线 = f按介质内外偏移并更新(命中点, 下一方向, 法线, 介质状态)
        存活概率 = f最大通量分量(通量)
        如果 f随机数() > 存活概率: 结束循环
        通量 /= 存活概率
    写出 当前缓冲区A = (f限制累计辐射到10, 首次命中深度或-1)
函数 f缓冲区B(像素坐标, 当前缓冲区A, 上一帧缓冲区B, 键盘鼠标):
    当前样本 = f读取当前缓冲区A(); 状态 = f读取上一帧缓冲区B低地址数据()
    状态 = f更新轨道相机和刷新帧(状态, 键盘鼠标)
    [5] 如果 未刷新: 累积均值 = f混合(上一帧缓冲区B, 当前样本, 1 / 累积帧数)
    否则: 累积均值 = 当前样本; 状态.刷新帧 = 当前帧
    在首行覆写相机状态; 写出 当前缓冲区B = 累积均值
函数 f图像输出(像素坐标, 当前缓冲区B):
    [6] 线性颜色 = f读取当前缓冲区B(); 输出 = f伪ACES色调映射暗角与伽马(线性颜色)
```

#### 逻辑梳理

1. Common 不是独立图像 Pass，而是为 Buffer A/B 共享随机数、相机状态编解码、GGX/Disney 函数、三向纹理和 SDF 场景。Buffer A 的 iChannel0 指向上一帧 Buffer B，从其首行恢复相机状态；iChannel2 是二维材质纹理，iChannel3 是环境 cubemap。
2. Buffer A 给像素坐标加随机抖动并从相机空间转成世界射线；它额外沿相机前向追踪一次获得自动对焦距离，再在薄透镜圆盘上移动射线起点。
3. 每条路径最多 8 次 SDF 命中。命中后按茶杯、茶壶、茶水、面积光或地面选择材质，随后在漫反射、GGX 镜面反射和 GGX 微表面折射三种叶片中随机选一条继续。
4. 路径通过 bsdf.rgb/bsdf.a 更新通量，命中发光盒时累积辐射；在介质内传播的段再按距离做 Beer 吸收。逃逸时读取 cubemap，俄罗斯轮盘赌按通量最大分量提前结束低能路径。
5. Buffer B 的 iChannel1 是当前帧 Buffer A 原始样本，iChannel0 是它自己的上一帧均值，iChannel2 是键盘。默认 MODE=1 使用从刷新帧开始的运行平均，并把相机数据覆写到首行供下一帧 Buffer A 读取。
6. Image 的 iChannel0 是当前 Buffer B，只做 tone mapping、暗角和 1/2.2 显示变换。所有随机积分在近似线性空间累计，显示非线性不会回写历史。

#### 关键算法

1. 自动对焦和路径追踪共用同一个 SDF marcher。 trace() 先调用 1 次 map(ro) 确定距离符号，再最多循环 256 次，以 t>far 或 abs(d)<0.001 停止；预算耗尽时直接返回当前 t，没有单独命中布尔值。每像素固定 1 次对焦追踪，路径最多再追踪 8 次，所以最多 9 次 trace()。每次最坏 257 次 map()，每个有效命中还由 normal() 调 4 次、getMaterial() 调 1 次 map()；八段都命中时总上界是 9*257+8*5=2353 次场函数。它接入SDF光线步进与几何缓冲，但这里场函数以起点符号翻转支持薄壳内部，且耗尽预算可能把非命中位置继续当表面。

2. SDF 命中记录没有材质 id，而是用浮点距离相等重新判类。 getMaterial() 先求 d=map(p)，再依次比较 d==bowl(p)、d==teapot2(p)、d==tea(p)、d==boxLight(p)；否则当作地面。该写法依赖命中点数值与同一函数重算完全一致，平滑并集或浮点扰动可能误分类。地面先采 1 次纹理作为 albedo，再由 bumpMapping() 调 4 次 tex3D()、每次三向采样 3 次，总计一次地面材质查询最多 13 次 iChannel2 纹理读取。输入纹理经 pow(rgb,2.2) 近似转到线性空间，粗糙度取亮度；环境 cubemap 也以 pow(...,2.2) 解码。

3. 三叶 BSDF 是本例真正的 PBR 核心。 本例把多叶 BSDF 采样与混合 PDF 通量更新扩展到透射。漫反射使用 Disney diffuse：FD90=0.5+2*roughness*LoH^2，两侧 Schlick 因子修正掠射反照率。镜面反射采用 GTR2/GGX 的 NDF D_GTR、Smith 几何项和 Schlick Fresnel，F0=mix(0.04,albedo,metallic) 让金属把底色带入镜面；折射叶使用 GGX 微表面法线、Jacobian 和 (1-F)。方向来自 SampleGGXVNDF() 或余弦半球，bsdf.a 保存“叶片选择概率 × 该叶 PDF”，路径以 BSDF*|n·l|/pdf 更新。源码仅包含 diffuse、specular reflection、specular refraction，没有 clearcoat、sheen、subsurface、anisotropy，也没有 IBL 预过滤或 BRDF LUT，因此是 Disney 风格 BSDF 子集，不是完整 Principled 材质。

叶片权重为 diffW=(1-metallic)(1-specTrans)、reflectW=luma(F)、refractW=(1-metallic)*specTrans*(1-dielF)，归一化后作 CDF。这里没有显式光源采样、light PDF 或 MIS；盒灯只能被随机路径命中，所以小发光体噪声较高。反射 PDF 使用 GGXVNDFPdf，折射 PDF 在 evalDisneySpecularRefraction() 中计算；roughness 先平方，再进入 NDF/几何项，参数接近 0 时高光极尖、收敛更慢。

4. 介质状态、Beer 吸收与俄罗斯轮盘赌决定长路径。 本例扩展固定反弹随机路径积分与吞吐量更新：State 记录 isRefracted/hasBeenRefracted/lastIOR，法线在介质内翻转，传播段以 exp(-t*(1-albedo)*absorption) 衰减。随后以 q=max(abso) 存活，存活路径除以 q 保持期望。实现边界是折射分支直接令 lastIOR=mat.ior；从同一材质出射时计算的 eta=lastIOR/mat.ior 会成为 1，之后才重置为空气，出口折射并未严格使用 n_material/n_air。refract() 返回零向量时也没有显式全反射回退；若 BSDF 因非法半球返回 alpha 0，通量不更新但路径仍使用已写出的方向继续。

5. 默认历史是运行平均，不是样本和。 Buffer B 当前样本来自当前 Buffer A，历史来自上一帧自身；w=1/(iFrame-refreshTime+1) 后执行 old*(1-w)+new*w，接入随机积分的跨帧累积与历史有效性。鼠标、W/S、空格会刷新，首帧初始化。首行既保存图像均值又覆写 9 个状态槽，因此这些像素不是渲染结果。MODE=2 的重投影代码当前未编译；其中还有 data.oldTa=data.oldTa，即使启用也不会更新上一目标点，需先修正才能把它当可靠 TAA。

6. 显示阶段不是物理 ACES。 ACES() 是常见的 Narkowicz 有理式近似，之后乘暗角并做 gamma；没有曝光估计、色域转换或真正 ACES RRT/ODT。Buffer A 把单样本 RGB 截到 10，属于抑制 firefly 的有偏裁剪。Image 每像素只采 Buffer B 一次，所有 roughness、metallic、Fresnel 与透射差异都已在路径阶段形成。

#### 难点效果怎样形成

茶具材质差异由“SDF 薄壳几何 + 材质叶片概率 + GGX VNDF 方向 + 环境/盒灯终端”共同形成。茶壶是低粗糙度不透明介电反射，杯体用 specTrans=1，茶水同时有 IOR 和强 Beer 吸收，地面则把纹理亮度变成 roughness 并用三向差分扰动法线。把地面 metallic 从 1 改成 0，木纹形状与凹凸仍在，但镜面 F0 不再带底色，反射会从有色金属变成介电高光加漫反射。

透明层最难之处不是 refract() 本身，而是界面法线、介质状态、PDF 和段长吸收必须落在同一条路径。关闭 specTrans 后杯和茶仍保留 SDF 轮廓与表面镜面，但穿透背景、内部层叠和厚度着色消失；只把 absorption 设为 0，折射与界面 Fresnel 保留，茶水却会像无色、无厚度衰减的透明体。

稳定画面由跨帧均值承担。关闭 Buffer B 的上一帧混合后，完整 BSDF、景深和 tone mapping 都仍工作，但每帧每像素只有一条路径，盒灯与低粗糙度反射会强烈闪烁。删除 Image 的 gamma 只会让显示整体偏暗，不会改变噪声分布或材质路径，说明显示变换与线性积分是两层不同问题。

**独特亮点**

把 BSDF 公式、SDF 场景、pathtrace loop、累积 buffer 和 tonemapping 分 pass/模块管理，复杂度会低很多。；透明材质需要维护 refracted state 和 last IOR，否则玻璃/液体内外切换很容易错。；用 first depth 写进 alpha，可为 temporal reprojection 或深度 rejection 留接口。；path tracer 场景适合先做小 SDF 物体，茶壶/茶杯比大场景更容易观察材质差异。；自动截图要给累积 buffer 足够时间，否则会保留明显 Monte Carlo 噪声。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader、#245 RiverScape / 水体峡湾 progressive path tracer、#664 Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作...、#188 Simple path tracer / 教学型单 pass path tracer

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

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
函数 f主图像(像素坐标):
    中心坐标 = f换算屏幕中心坐标(像素坐标, 分辨率)
    [1] 直接采灯 = 像素坐标.x < f鼠标或动画分割线()
    随机状态 = f按像素和时间初始化随机数(中心坐标, 时间)
    相机基 = f建立相机正右上基向量()
    像素辐射 = 0
    循环 样本编号 = 0 .. 11:
        抖动坐标 = 中心坐标 + f像素内随机偏移(随机状态)
        相机射线 = f生成相机射线(抖动坐标, 相机基)
        焦点 = 相机射线.起点 + 12 * 相机射线.方向
        相机射线.起点 = f在镜头方孔内随机偏移(相机射线.起点, 随机状态)
        相机射线.方向 = f归一化(焦点 - 相机射线.起点)
        光球 = f按随机快门时刻更新运动位置(时间, 随机状态)
        [2] 像素辐射 += f追踪眼路径(相机射线, 直接采灯, 随机状态)
    平均辐射 = 像素辐射 / 12
    [3] 显示颜色 = f幂函数(f截断(平均辐射, 0, 1), 0.45)
    如果 像素靠近分割线: 显示颜色.r = 1
    返回 显示颜色
函数 f追踪眼路径(当前射线, 直接采灯, 随机状态):
    累计辐射 = 0; 通量 = (1,1,1); 上次为镜面事件 = 真
    循环 反弹编号 = 0 .. 3:
        [4] 命中 = f对五平面三球取最近解析交点(当前射线)
        如果 未命中: 返回 累计辐射
        如果 命中光球: 按直接采灯与上次事件决定是否累计发光; 返回 累计辐射
        [5] 下一方向, 本次为镜面事件 = f采样余弦漫反射或介质折反射(命中, 随机状态)
        如果 非镜面事件 或 下一方向进入表面: 通量 *= f材质颜色(命中.材质)
        如果 直接采灯:
            灯样本 = f均匀采样光球表面(随机状态)
            [6] 如果 非镜面事件 且 反弹编号 < 3 且 f两球阴影测试可见(命中点, 灯样本):
                累计辐射 += 通量 * 光色 * f球灯立体角权重与余弦项(命中, 灯样本)
        当前射线 = f从命中点沿下一方向继续()
    返回 累计辐射
```

#### 逻辑梳理

1. 这是单个 Image Pass，没有纹理和历史 Buffer；每个像素独立生成 12 条随机眼路径，所以每一帧都会重新起噪。
2. 屏幕左侧启用显式球灯采样，右侧只等待随机路径命中灯；鼠标横坐标或动画决定分割线，形成同屏降噪对照。
3. 每条样本先加入像素抖动、方孔径景深和随机快门时间，再把屏幕坐标变成世界空间相机射线；运动模糊只来自光球在这些随机快门时刻的位置变化。
4. 每次反弹都对五个平面和三个球做解析最近命中，材质编号区分白、绿、红墙，发光球以及名为“镜面”但实际执行介质折反射的球。
5. 普通表面通过余弦半球方向继续路径；介质球通过 Schlick Fresnel 随机选择反射或折射，路径颜色由 fcol 继续传给后续命中。
6. 左半屏在漫反射顶点额外采一个灯面点并做两球遮挡测试；右半屏没有这条捷径，只有路径偶然撞到灯时才得到能量。
7. 12 条样本平均后直接截断到 0～1 并做约 0.45 次幂，最后画红色分割线；这里没有跨帧累积、线性 HDR tone mapping 或 sRGB 精确传递函数。

#### 关键算法

1. 分屏不是两套场景，而是两种光照估计器。 directLightSampling = fragCoord.x < splitCoord 只改变 traceEyePath() 是否执行显式灯采样。右侧命中灯时总是加入 fcol*LIGHTCOLOR；左侧为了避免显式采灯与普通漫反射路径重复计数，只允许初始可见或上一跳为镜面事件的路径直接收灯。这不是 MIS：两种策略没有同时计算 PDF，也没有 power/balance heuristic 权重。

2. 一帧 12 条路径同时承担抗锯齿、景深和运动模糊。 每条路径各取一次像素内偏移，两次镜头偏移随机数，并用一个随机快门偏移更新 lightSphere。源码没有 feedback pass，因此 SAMPLES=12 是每像素每帧的全部收敛预算，时间参与随机种子还会让静态区域持续闪烁。参考固定反弹随机路径积分与吞吐量更新，本例固定四跳且没有 Russian roulette。

3. 显示变换会截掉 HDR 能量。 pow(clamp(tot,0,1),0.45) 先把大于 1 的光能全部压平，再做近似 gamma；它不是 ACES，也没有曝光、IBL 预过滤或 BRDF LUT。因而本例“PBR”价值在路径采样对照和介质 delta 分支，而不在金属度工作流或生产级显示链。

4. 最近命中是固定八基元的线性扫描。 intersect() 每次完整测试五平面和三个球，平面用 (-w-dot(n,ro))/dot(n,rd)，球用二次方程正根；t>eps 排除背后交点。每条路径最多四次场景查询，即 32 次基元求交；12 条路径上界为 384 次。若开启直接采灯且前三跳都为漫反射，还会最多执行 36 次 intersectShadow()，每次至多测试两个物体球，再增加 72 次球求交。参考解析射线基元求交与最近命中。平行平面时分母没有显式保护，只依赖后续距离比较排除无效结果。

5. 源码里的 getBRDFRay 不是完整通用 BRDF。 普通材质用余弦加权半球采样，Lambert 的 f*cos/pdf 被约成直接乘材质色；材质 6 则计算空气/玻璃折射比和 Schlick R=R0+(1-R0)(1-|n·v|)^5，按 R 抽反射，否则折射，全反射时强制反射。它没有 roughness、metallic、微表面 NDF、几何遮蔽项、显式 PDF 返回或 throughput 概率补偿接口；所谓 specularBounce 实际把玻璃 delta 事件也归为镜面事件。

6. 显式球灯估计是作品级近似。 sampleLight() 均匀取光球表面点，但贡献权重使用从着色点看到的球体立体角 2*(1-cos_a_max)，并乘 max(n·l,0)；采样域与权重并未像严格面积采样那样包含距离平方、灯面余弦和面积 PDF 的一致换算。阴影函数又明确省略平面，只测试两个物体球，所以它适合展示直接采灯的降噪效果，不应当作无偏 NEE 模板。

#### 难点效果怎样形成

画面可信度来自四层共同作用：解析 Cornell 式封闭空间提供稳定法线和墙面颜色，随机多跳带来间接染色，小球灯制造高方差局部光，景深与随机快门把静态路径样本扩展成镜头和运动效果。最值得看的不是材质参数，而是左右两边在相同 12×4 路径预算下的噪声差异。

具体关闭 directLightSampling 的显式 sampleLight() 分支后，墙面、两个球、玻璃反射/折射和偶然命灯的亮斑仍然存在，但小球灯对漫反射表面的稳定照明会退化成稀疏高亮噪点，左半屏会接近右半屏。反过来关闭 DOF 只会让焦外模糊消失，不会改变直接采灯的方差差异；关闭 MOTIONBLUR 则固定光球位置，但路径噪声依旧存在。

**独特亮点**

用左右分屏展示算法开关，是解释渲染技术差异的有效方式。；Direct light sampling 可在漫反射 bounce 上显著降低小光源场景的噪声。；用 inout seed 的 hash 随机数组织多采样、DOF 和运动模糊，结构很紧凑。；解析几何求交让 path tracer 教学集中在采样策略，而不是 SDF 细节。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#672 Traced Tunnel / 粗糙反射方形隧道 shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区A(像素坐标):
    如果 像素超出渲染分辨率: 返回 零颜色
    随机状态 = f按像素与帧号初始化随机数(像素坐标, 当前帧)
    相机射线 = f由抖动像素建立世界空间射线()
    相机射线 = f加入方孔径景深扰动(相机射线, 随机状态)
    [1] 当前样本, 首次命中深度 = f追踪三段路径(相机射线, 随机状态)
    当前样本 = f按首次深度混合蓝色远雾(当前样本)
    散射点 = 相机射线.起点 + 相机射线.方向 * 首次命中深度 * f随机数()
    散射可见 = f向太阳执行六十四步岩石遮挡追踪(散射点)
    当前样本 += f前向相函数(太阳方向, 相机射线.方向) * 散射可见
    [2] 上一帧样本和 = f读取上一帧缓冲区A同像素(通道0)
    返回 f截断当前样本到10() + 上一帧样本和
函数 f追踪三段路径(初始射线, 随机状态):
    当前射线 = 初始射线; 累计辐射 = 0; 通量 = (1,1,1)
    循环 反弹编号 = 0 .. 2:
        [3] 距离 = f最多一百二十八步追踪岩石与水面并集(当前射线, 0.01, 100)
        如果 距离 >= 100: 累计辐射 += 通量 * 2 * f天空颜色(当前射线.方向); 结束循环
        命中点 = 当前射线.起点 + 距离 * 当前射线.方向
        [4] 法线 = f四次场查询计算后向差分法线(命中点)
        是水面 = f场景距离(命中点) == f水面距离(命中点)
        如果 是水面: [5] 材质样本 = f按菲涅耳随机采样水面折射或反射(命中点, 法线)
        否则: 材质样本 = f按湿度随机采样岩石漫反射或镜面反射(命中点, f扰动法线(法线))
        如果 当前段位于水下且距离 > 0.3: 通量 *= f指数(-距离 * 吸收系数)
        [6] 如果 非水面: 累计辐射 += 通量 * f太阳直射与六十四步岩石可见度(命中点, 法线)
        如果 材质样本.有效: 通量 *= 材质样本.颜色
        当前射线 = f按折射内偏或反射外偏更新射线(命中点, 法线, 材质样本.方向)
    返回 路径结果{累计辐射, 首次命中深度}
函数 f图像输出(像素坐标):
    [7] 线性均值 = f读取当前帧缓冲区A(通道0) / (当前帧 + 1)
    显示颜色 = f伪电影映射(8.5 * 线性均值)
    返回 f幂函数(f暗角(显示颜色), 1 / 2.2)
```

#### 逻辑梳理

1. Common Pass 只向 Buffer A 和 Image 提供随机数、噪声、SDF 平滑运算、余弦半球采样及 Fresnel 函数，不读写通道；Buffer A 的通道 0 读取上一帧自身，Image 的通道 0 读取当前帧 Buffer A。
2. Buffer A 把带亚像素抖动的屏幕坐标变成世界空间相机射线，再加入镜头平面的随机偏移；场景完全程序生成，没有外部纹理资源。
3. 每条相机路径最多反弹三次，每段用 SDF 步进在岩石分形和水面高度场的并集中找最近表面；逃逸到 100 单位外时用天空颜色结束路径。
4. 命中后以四次场查询求法线，再用场距离是否等于水面距离判断材质；岩石叠加高频噪声凹凸，水面按 Fresnel 在反射和折射之间随机选择。
5. 岩石顶点额外向太阳做一次 64 步可见度追踪，路径进入水下时按传播距离做 Beer 式颜色吸收；路径通量继续传给后续反弹。
6. 三段路径之外，主相机射线上再随机取一个散射点，向太阳做一次岩石遮挡追踪，并以强前向相函数加入暖色空气散射。
7. Buffer A 把当前线性样本加到上一帧 RGB 样本和；Image 用全局 iFrame+1 得到均值，依次执行曝光式放大、伪 ACES、有色幂调整、暗角和近似 gamma。

#### 关键算法

1. 本例的路径积分是三段固定预算的混合渲染器。 pathtrace() 维护 acc 与 abso，但并不为每个 BSDF 显式返回 f*cos/pdf；岩石和水面方向采样、太阳直射、天空终端及水下吸收共同组成作品级估计。它符合固定反弹随机路径积分与吞吐量更新的状态骨架，却没有 Russian roulette、MIS 或严格统一的 PDF 账本，三段耗尽时直接保留已经累计的辐射量。

2. 跨帧状态保存样本和，而不是均值。 Buffer A 末尾执行 current + texture(previous)，Image 再除以 iFrame+1，属于随机积分的跨帧累积与历史有效性中的精确样本和协议。它没有相机、时间或分辨率重置判定；场景虽把岩石保持静态，但随机数和帧号持续变化，若反馈中断或帧号与历史长度不一致，亮度会立刻错误。

3. SDF 追踪同时受距离阈值、远平面和硬循环预算控制。 trace() 从 t=0.01 开始，最多 128 次计算 map= min(rock,water)，在 t>100 或 abs(d)<0.001 时停止；起点位于水下时，全局 traceIn<0 令 water() 返回 9999，只追岩石以便介质内部出射。若 128 步耗尽但 t<100，函数仍返回该距离，调用方会把未收敛点误当命中；这与SDF光线步进与几何缓冲的显式命中状态相比是重要实现边界。

4. 自然岩壁的成本隐藏在每次场查询内部。 rock() 总会执行七轮折叠反演 fractal()，靠近表面时还可能执行四层导数噪声位移和切片；water() 靠近表面时最多叠三层波纹。最坏三次命中下，主追踪最多 384 次 map，三次法线共 12 次、材质判别再 3 次，共 399 次 map；加上材质判别和吸收的 6 次独立 water，以及三次太阳阴影和一次空气散射共 256 次 trace2 岩石查询，完整上界为 655 次 rock 与 405 次 water 调用，而不是只写“128 步”。

5. 两个命名为 BRDF/BSDF 的函数都不是完整微表面模型。 岩石 sampleRockBRDF() 以 1-moisture 为概率，在余弦漫反射与完美镜面反射间切换，却只返回底色，没有 NDF、几何项、Fresnel、混合 PDF 或概率补偿。水面 sampleWaterBSDF() 用 IOR 1.01 的 Schlick/全反射判断抽反射或折射，再加 0.01 随机方向扰动；它没有 roughness 参数、GGX、metallic、透射 PDF 或界面两侧通量校正。bsdf.a 保存分支概率，却在主循环中只被当作“大于零”的有效标志。

6. 太阳直射与介质颜色承担主要可读性。 非水面顶点用扰动后的太阳方向做 trace2()，只有走满 20 单位才加入 12.5*suncolor*max(n·l,0)*albedo*abso。水下传播则乘 exp(-t*(3,1.5,1)*1.5)，红通道衰减最快，形成蓝青水体。这里没有面积光 PDF、MIS 权重、环境 IBL、预过滤贴图或 BRDF LUT；太阳盘扰动仅是软化方向的经验采样。

7. 显示链先在线性域平均，再做经验映射。 ACES() 是常见五参数拟合，前面固定乘 8.5；随后 pow(col,(1,1.035,1.115)) 做轻微色偏，暗角再乘 0.75～1，最后 pow(1/2.2)。输入贴图不存在，因而没有 sRGB 解码问题；但这仍不是带曝光标定和标准输出变换的完整色彩管理。

#### 难点效果怎样形成

河谷观感由“七轮分形岩壁 + 近表面切片/位移 + 三层水波 + 高频凹凸法线”建立几何细节，再由“湿度驱动反射概率 + 三段随机路径 + 太阳显式可见度 + 水下吸收 + 前向空气散射”建立材质与空间层次，最后靠长时间样本和与伪 ACES 隐藏单帧噪声。它看起来像 PBR 水景，但核心是多种受控近似的组合，并没有统一微表面 BSDF。

删除 fragColor += texture(iChannel0, ...) 后，岩石、水面、太阳和雾的结构在单帧仍然存在，但 Image 仍除以不断增长的 iFrame+1，画面会逐帧变黑；这直接验证通道 0 保存的是样本和。若只关闭 trace2() 太阳可见度，天空终端和水面反射仍在，岩壁朝阳高光与空气散射光束会消失，场景会显著变平。

**独特亮点**

Path tracing 放在 feedback buffer 中累积，Image pass 只做平均和 tone mapping，这是 Shadertoy progressive 渲染的典型结构。；水面 BSDF 可以先用 Fresnel 随机选择反射/折射，再逐步扩展成更完整的水体模型。；程序岩壁可以用 fractal 距离场 + slice + displacement 快速得到复杂自然形体。；文档里必须标注累积逻辑，否则前几帧噪声很容易被误判为渲染失败。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...、#268 You Are Here / 程序化沙发静物场景、#791 Path traced GI / 多 buffer path traced GI 实验、#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...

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

#### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::随机积分的跨帧累积与历史有效性

函数 f采样介质(世界点):
    [1] 云边界 = 上下不对称高度项
    云边界 += 低频边界噪声 + 三层递增频率的边缘噪声 - 云量阈值
    分别计算云地面球体与环面的SDF混合权重
    返回 f按散射率预乘混合(空气, 云, 固体, 地面)

函数 f追踪一条随机介质路径(像素, 样本编号):
    构造带亚像素抖动的相机射线
    步长 = 0.15; 位置沿射线随机偏移一个首步
    tint = 1; emission = 0; 上一介质色 = f采样介质(位置).tint
    [2] 最多循环150步:
        介质 = f采样介质(位置)
        本步长度 = 步长 * [0.1, 1.9)随机数; 下一步基础长度 *= 1.01
        tint *= 上一与当前介质色的几何透射近似
        emission += tint * 介质.emission * 代表长度
        若 f按介质散射率与代表长度抽样事件():
            [3] 若以1/6概率选择太阳直采样:
                用选择概率和相函数导数修正tint
                射线方向 = 太阳方向; 标记光线; 结束150步循环
            否则:
                从球面均匀方向采样并按eccentricity偏转
                用5/6选择概率修正tint，再钳制到[0,5]
                tint *= scatterTint
        位置 += 射线方向 * 本步长度
    若标记光线:
        [4] 沿太阳方向固定0.15步长循环53次，只累计吸收与散射损失
        emission += 太阳颜色 * tint
    返回 emission

函数 f更新BufferA(像素, 上一帧A):
    每像素样本数 = clamp(11 * 320*180 / 当前像素数, 最小1, 最大100)
    当前样本和 = 0; 当前计数 = 0
    对每个当前样本调用 f追踪一条随机介质路径
    [5] 若 iFrame > 0 且鼠标未按下: 当前样本和计数 += 上一帧A同像素
    输出 (RGB样本和, A样本数)

函数 f显示(像素, 当前A):
    [6] 读取当前样本和计数
    若计数低于51.2: 按计数估计方块尺寸并合并邻域样本和
    线性均值 = RGB样本和 / A样本数
    应用黑位软裁切、通道梯度、白位软压缩和sRGB编码
    输出颜色
```

#### 逻辑梳理

1. Common 提供整数哈希随机数、连续 3D value noise 和可选的 Catmull-Rom 重建；Buffer A 执行随机介质路径并写历史，Image 只读取当前 A 并显示。
2. SampleMedia 用 ScatterData(scatter,tint,emission,scatterTint,eccentricity) 统一表示空气、云、地面和固体。SDF 只控制介质混合，并不执行表面求交。
3. 每个当前帧样本最多走 150 步，基础步长从 0.15 每步增长 1%，实际步长再乘 [0.1,1.9) 随机因子；循环只有选择太阳直采样时提前退出，源码中按 tint 提前停止的分支已被注释。
4. 散射事件由 pow(1-scatter, pointH) < rand() 决定。事件中 1/6 转向太阳并进入 53 步 shadow march，其余 5/6 改为偏心随机方向继续传播，因此多次散射次数没有独立上限，只受 150 步预算限制。
5. Buffer A 的 RGB 保存样本和，A 保存样本数。首帧或按住鼠标时不继承历史；静态状态下逐帧相加。当前编译未启用 ANIMATE，所以历史没有 0.97 衰减。
6. Image 在正常分辨率下可对低计数像素合并局部方块，然后严格用 RGB/A 求均值；tone mapping 和 sRGB 转换不回写历史。

#### 关键算法

1. 统一介质与显式多频云边界。 SampleMedia 输入世界点，输出五参数 ScatterData。云大形由 pos.y²/mix(1,12,step(0,pos.y)) 形成平底，再调用 4 次 Noise：p/3 的低频项决定边界，2p/6p/18p 三项修边。它符合多频信号叠加的输入输出骨架，但频率与权重在源码中手工展开为 1.5,0.7,0.25,0.16，不是循环 fBM。Mix 先按 scatter 预乘其他属性再反除，边界处可能因 m.scatter 很小而不稳定。

2. 介质自由程的离散随机近似。 主 marcher 每次调用一次 SampleMedia，用 1-(1-scatter)^pointH 作为本步至少发生一次散射的概率。步长随机化和每步 1% 增长掩盖层带并扩大可达距离，但它并非严格指数自由程采样；无直采样事件的路径会耗尽 150 步并只返回已有 emission，而当前所有介质 emission 都是零。

3. 直接光与继续散射的概率分支。 太阳分支概率为 1/6，通过除以选择概率并乘相函数映射导数补偿；继续散射分支除以 5/6，用 SphereMap 均匀球面样本再按 eccentricity 变形。源码随后把 tint 钳到 5，且作者注明 directLightProportion 会改变亮度，所以这是一种有偏的降方差实验，不是完整无偏体积路径追踪。

4. 固定长度太阳阴影段。 选中太阳后主循环立即结束，再以 0.15 步长执行 int(8/0.15)=53 次介质查询。它将 scatter.tint*(1-scatter) 当作每米保留比例并用相邻样本平均指数更新 tint，没有区间求交或提前退出；因此太阳方向固定最多再调用 53 次 SampleMedia。

5. 精确样本和历史协议。 Buffer A 采用随机积分的跨帧累积与历史有效性中的“RGB 样本和 + A 计数”协议。每帧样本数为整数公式 max(1,11*57600/(width*height)) 且循环硬上限 100；iFrame>0 && iMouse.z<=0 才加入上一帧。相机运动发生在按鼠标时，恰好也停止历史继承，但分辨率变化和程序参数变化没有额外验证。

6. 历史与显示变换分离。 Image 在 mosaic 分支中合并邻域的样本和与计数，之后统一除以 alpha；低分辨率宏开启时改用 4 次 Catmull-Rom 采样。HDR 曲线先软裁黑位，再做通道增益和白位软压缩，最后转 sRGB。A 必须保持计数语义，不能在 Buffer A 预先除法后再进入此流程。

#### 难点效果怎样形成

- 云的平底与碎边由非对称高度项加四个频率的 value noise 共同形成。删掉 p/3 低频项后高频细节仍在，但云团失去连贯大轮廓；删掉后三项则保留平滑云块，边缘明显变圆。
- 云内反照和地面返光来自非太阳事件继续改变方向，路径可在不同介质间多次散射。强制每次事件都走太阳分支会更快得到直射云影，但地面/云之间的间接层次消失。
- 逆光与光柱由太阳直采样分支、偏心导数权重和 53 步吸收段形成。移除 shadow march 后太阳样本仍亮，但不再被沿途云和固体遮挡，体积层次会趋于平。
- 逐帧去噪来自样本和持续增长而非单帧滤波。删除上一帧相加后每帧都回到当前 numPasses 的噪声；错误地直接显示 RGB 样本和则会随帧数持续变亮。
- 低样本可读性由 mosaic 邻域合并与最终 HDR 曲线提供。关闭 mosaic 不改变估计值，却会在累计早期显示更细、更强的逐像素噪声。

**独特亮点**

把体积、地面和固体统一成 ScatterData，能让材质切换只发生在采样函数里。；多次散射可以写成随机方向改变，而不是显式 bounce 树。；Shadertoy 中昂贵的随机积分适合用 self-feedback buffer 保存样本均值。；低样本预览可以单独做 mosaic/重建，最终色调映射保持在 Image pass。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...、#268 You Are Here / 程序化沙发静物场景、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区A(像素坐标):
    场景, 随机状态 = f建立九球康奈尔盒并初始化随机数(时间, 分辨率, 像素坐标)
    相机 = f由鼠标位置建立世界空间相机基()
    当前样本和 = 0
    循环 样本编号 = 0 .. 3:
        相机射线 = f由屏幕中心坐标生成射线(像素坐标, 相机)
        [1] 当前样本和 += f追踪六段小型路径(相机射线, 随机状态)
    [2] 上一帧均值与样本数 = f读取上一帧缓冲区A(通道0)
    新样本数 = 上一帧样本数 + 4; 新均值 = (上一帧均值 * 上一帧样本数 + 当前样本和) / 新样本数
    返回 历史状态{新均值, 新样本数}
函数 f追踪六段小型路径(初始射线, 随机状态):
    当前射线 = 初始射线; 累计辐射 = 0; 通量 = (1,1,1); 上次物体 = -1
    循环 深度 = 0 .. 5:
        [3] 命中 = f遍历九球并跳过上次物体取最近正根(当前射线)
        如果 未命中: 结束循环
        命中点, 朝向法线 = f计算球面位置与迎射线法线(命中)
        如果 材质 == 漫反射:
            [4] 下一方向 = f余弦半球采样(朝向法线, 随机状态)
            [5] 直接光 = f采样唯一球灯立体角并再次遍历九球测试可见性(命中点)
            累计辐射 += 通量 * 命中.发光 + 通量 * 命中.底色 * 直接光
            通量 *= 命中.底色; 当前射线 = f从命中点沿下一方向继续()
        否则如果 材质 == 完美镜面:
            累计辐射 += 通量 * 命中.发光; 通量 *= 命中.底色
            当前射线 = f从命中点沿反射方向继续()
        否则:
            [6] 菲涅耳概率, 反射方向, 折射方向 = f计算电介质分支(当前射线, 命中)
            当前射线, 通量 = f按补偿概率选择反射或折射(菲涅耳概率, 随机状态)
        上次物体 = 命中.编号
    返回 累计辐射
函数 f图像输出(像素坐标):
    [7] 线性均值 = f读取当前帧缓冲区A(通道0).rgb
    返回 f幂函数(f截断(线性均值, 0, 1), 1 / 2.2)
```

#### 逻辑梳理

1. Buffer A 和 Image 构成两 Pass 管线：Buffer A 的通道 0 读取上一帧自身，RGB 保存运行均值、alpha 保存样本数；Image 的通道 0 读取当前帧 Buffer A。
2. initSpheres() 用九个解析球建立场景，六个半径 1e5 的球近似 Cornell 盒墙面，两个小球分别是完美镜面和折射材质，第九个大球是发光顶面。
3. 每像素每帧固定生成四条相机路径，每条最多六次反弹；每次对九个球做最近正根测试，miss 时没有环境光，直接返回已经累计的辐射。
4. 漫反射材质用余弦半球方向继续路径，并额外朝唯一顶灯采一个方向；镜面材质只反射，折射材质按 Schlick Fresnel 随机选择反射或透射。
5. mask 保存路径通量，acc 保存已经到达相机的发光和直接光；固定深度耗尽时保留 acc，源码没有 Russian roulette。
6. 四条路径的和与上一帧均值、样本数合并为新运行均值；这个历史没有相机、尺寸或鼠标变化重置协议。
7. Image 只截断线性均值并做 1/2.2 次幂，因此画面质量完全取决于 Buffer A 长时间累积，亮度大于 1 的部分会被直接压平。

#### 关键算法

1. smallpt 的教学价值是把路径状态压缩到 acc/mask/ray。 radiance() 在最多六次反弹中分别维护累计辐射、路径通量与当前射线，符合固定反弹随机路径积分与吞吐量更新的经典骨架。每帧外层 SAMPLES + min(0,iFrame) 对非负帧号始终等于 4，所以真实预算就是四条路径，不会随帧号增采样。

2. feedback 保存运行均值和样本数。 更新式为 (oldMean*oldCount+sum4)/(oldCount+4)，与随机积分的跨帧累积与历史有效性的运行平均协议一致。源码自己说明 resize 不会重置，切换尺寸会把旧缩略图烧进新结果；相机变化同样会重影。本地 shader.json 把反馈采样器标为 internal: byte，而算法假设 alpha 能持续保存大于 1 的样本数；若运行时确实钳制为 8 位归一化值，计数会失真，这是本地预览必须核验的资源格式边界。

3. 所有几何都统一为解析球求交。 单球函数计算 det=b²-|op|²+r²，优先返回大于 1e-3 的近根，否则尝试远根；场景函数遍历九球取最小距离。参考解析射线基元求交与最近命中。每条满六跳路径有 6 次主场景查询；若六跳都是漫反射，还会有 6 次直接灯查询，共 12×9=108 次球求交，四条样本上界为 432 次。解析球没有 SDF 步进的收敛问题，失败状态是判别式为负、两个根都小于阈值或场景编号保持 -1。

4. 漫反射和镜面是两种最小方向模型。 漫反射用余弦半球采样，Lambert 的 f*cos/pdf 约掉后只需 mask*=obj.c；SPEC 则是完美 delta 反射。整个材质系统没有 GGX NDF、Smith 几何项、roughness、metallic、显式通用 PDF、IBL、预过滤环境图或 BRDF LUT，因此它是路径状态教学器，不是粗糙度金属度 PBR。

5. 顶灯 next-event estimation 没有 MIS。 漫反射顶点在近似灯体 lightSourceVolume 的可见圆锥内采方向，以 omega=2π(1-cos_a_max) 和 Lambert 余弦加入直接光，再遍历九球确认首先命中编号 8。与此同时普通余弦路径仍可能自行命中发光球，却没有计算两种策略的 PDF 和 MIS 权重；源码注释已明确 ENABLE_NEXT_EVENT_PREDICTION 在 furnace test 中会加出过多能量。它只针对一个灯做固定优化，也没有环境采样或多灯选择 PDF。

6. 折射分支与固定停止共同限定玻璃效果。 REFR 用 IOR 1.5 和 Schlick Fresnel，在 P=.25+.5Re 下抽反射或折射，并以 RP=Re/P、TP=(1-Re)/(1-P) 补偿；全反射保留反射射线和原通量。miss 立即结束，六跳耗尽保留已有辐射，DEPTH_RUSSIAN 对应代码被注释，所以没有 Russian roulette。更严重的是查询会完全跳过上一命中球：这能避开自相交，却使玻璃球内部射线无法再次命中同一球的出射面。发光球命中后也不立即退出，只是把通量乘到零，可能继续空耗预算。

7. Image 只有近似 gamma，没有 tone mapping。 Buffer A 中的计算按线性辐射组织，Image 执行 pow(clamp(rgb,0,1),1/2.2)；没有曝光、ACES、标准 sRGB 分段变换、预过滤环境图或颜色查找表。它能快速显示收敛结果，却会把所有超过 1 的顶灯和间接高光压成同一白色。

#### 难点效果怎样形成

Cornell box 的全局光由“巨大球墙面的稳定解析命中 + 余弦漫反射多跳 + 红蓝墙面通量染色 + 镜面 delta 反射 + Fresnel 折射分支 + 跨帧运行平均”共同形成。顶灯显式采样让漫反射面更快出现照明，但玻璃和焦散仍主要依赖随机路径，且已知直接光会产生能量偏差。

关闭 ENABLE_NEXT_EVENT_PREDICTION 后，九球场景、漫反射颜色传递、镜面球和折射分支都仍保留，但墙面只有在随机余弦路径最终命中灯时才变亮，噪声会明显增加，同时注释所述的重复计能偏差消失。若只删除 Buffer A 对上一帧的读取，单帧仍会得到四路径的粗糙 Cornell 盒，却永远不会随时间收敛。

**独特亮点**

用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。；自反馈 buffer 的 alpha 可保存累计样本数，RGB 保存累计均值。；path tracer 文档要明确材质分支：diffuse、specular、refractive。；解析求交场景适合教学全局光，比 SDF raymarch 更直观。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#268 You Are Here / 程序化沙发静物场景、#693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...、#565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...、#245 RiverScape / 水体峡湾 progressive path tracer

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

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区A(像素坐标, 上一帧累计, 鼠标, 时间):
    历史 = f读取上一帧状态(上一帧累计, 像素坐标)
    如果 鼠标.按下: 历史 = (0,0,0,0)
    相机射线 = f构造鼠标轨道相机射线(像素坐标)
    样本和 = (0,0,0)
    循环 1 个像素样本:
        f初始化介质栈(全局空气); f清空命中列表()
        路径射线 = f加入高斯抗锯齿抖动(相机射线, 时间)
        [1] 最多循环 6 次 f追踪一段路径()，若路径.外侧标记 == 0 则提前停止
        [2] 样本和 += f从深到浅回传命中颜色(命中列表, 7个槽位)
    当前样本 = 样本和
    [3] 返回 历史 + (f钳制(当前样本 / 4096, 0, 1), 1)
函数 f追踪一段路径(路径射线):
    [4] 解析命中 = f合并最近命中(15次 f解析球体求交(路径射线))
    [5] 距离场命中 = f带脱离阶段的光线步进(路径射线, f水体距离场, 最大距离48)
    最近命中 = f选择较近命中(解析命中, 距离场命中)
    介质 = f查看介质栈顶部(); 散射距离 = f采样介质寿命(介质.密度)
    [6] 如果 散射距离 < 最近命中.距离: 下一射线 = f在介质中散射(路径射线, 散射距离)
    否则如果 两类几何均未命中: 发光 = f采样立方体环境贴图(iChannel1, 路径射线.方向); 下一射线.外侧标记 = 0
    否则:
        材质 = f读取材质(最近命中.材质编号)
        [7] 反射概率 = fSchlick菲涅耳(材质, 路径射线, 最近命中.法线)
        如果 f随机数() < 反射概率: 下一射线 = f镜面反射(...)
        否则如果 材质.允许折射: 下一射线 = f折射(...); f进入或退出介质栈(...)
        否则: 下一射线 = f均匀半球漫反射(...); 漫反射 *= 材质.颜色; 发光 = 材质.发光
    如果 路径射线在物体内部: 漫反射 *= f按距离计算滤色(材质, 最近命中.距离)
    f保存命中(漫反射, 发光); 返回 下一射线
函数 f图像输出(像素坐标, 当前帧累计):
    [8] 输出颜色 = (f平方根(当前帧累计.rgb * 4096 / 当前帧累计.a), 1)
    返回 输出颜色
```

#### 逻辑梳理

1. Buffer A 的 iChannel0 读取自身上一帧：RGB 是已除以 4096 的逐帧样本和，A 是帧样本计数；鼠标按下期间每帧把历史清零，源码不读取 iFrame。
2. 每帧每像素只生成 1 个样本，先建立鼠标轨道相机和高斯抖动射线，再初始化 scatterStack 与 7 槽 colorHits。
3. 每段路径都同时运行 SceneIntersect 的 15 个解析球测试和 SceneMarch 的水体 SDF 步进，然后按 t 选择统一命中记录；定义存在的盒求交器没有进入当前场景。
4. 命中之前若先达到随机介质寿命，就在介质中散射；真正命中表面后，Schlick Fresnel 决定反射概率，其余路径进入折射或漫反射分支，折射会 push/pop 介质栈。
5. NUM_ITERS=7，但循环在 i==6 时先 break，所以每条路径最多执行 6 次 TraceOneRay，遇到立方体环境贴图时提前终止，没有 Russian roulette。
6. 每段只记录 (diffuse, emission)；路径结束后从深到浅执行 color= color*diffuse + emission，再把 1 个样本累加到 Buffer A。Image 读取当前帧 Buffer A，以 alpha 求均值、乘回 4096 并开方显示。

#### 关键算法

下文第 1、2 项把固定反弹随机路径积分与吞吐量更新实现为最多 6 段的命中列表反向回传，第 3 项把随机积分的跨帧累积与历史有效性实现为缩放样本和、alpha 计数与鼠标重置。

本节事实核对自本地 buffer_a.glsl、image.glsl 与 shader.json。

1. 路径深度的可执行上限是 6，不是宏注释所说的 7 次。 主循环为 for(i=0;i<NUM_ITERS;i++)，但首先执行 if(i==(NUM_ITERS-1)) break，因此 TraceOneRay 只可能在 i=0..5 被调用。每像素每帧 NUM_SAMPLES=1，终止条件只有环境 miss 把 outside 置 0，或固定 6 段耗尽；没有 Russian roulette。colorHits 仍保留 7 个槽，反向回传从槽 6 扫到 0，未写槽以 emission.x=-1 跳过。

2. 颜色回传与常见正向 throughput 等价地表达嵌套滤色，但只在有终端发光时亮起。 每段 SaveHit(diffuse, emission)，随后按深到浅执行 C_i=C_{i+1}*diffuse_i+emission_i。立方体 iChannel1 是 6 张共享 _media 图片组成的庭院 cubemap，只有路径 miss 时 GetEnvMap 才采样 1 次，并对纹理做平方解码后增强顶部亮区；若路径达到固定上限且没遇到环境或发光材质，初始为 0 的回传结果保持黑色。完整调用链没有独立阴影、AO 或曲率射线。

3. 渐进累计的缩放和重置都写在 Buffer A。 当前样本先执行 saturate(colorSum/4096)，再与上一帧 backpixel 相加，alpha 每帧加 1；Image 再计算 sqrt(sumScaled*4096/count)。这遵循反馈状态生命周期的历史读取/更新/显示分层，但重置条件只有 iMouse.z>0，首帧依赖运行时把 buffer 初始化为 0，也没有分辨率或其他场景变化检测。局部变量 randomState 遮蔽同名全局却不会改变随机函数使用的全局状态；高斯抖动种子只含 int(iTime*60)，同一帧跨像素高度相关。

4. 解析几何每段固定测试 15 个球并取最近正交点。 SceneIntersect 先测试 8 个哈希位置/半径球，再测试围成一圈的 7 个材质球，使用解析射线基元求交与最近命中的球根和最近记录协议。SphereIntersect3 依据 outside 选进入根或离开根，法线始终朝外；每条完整 6 段路径最多 90 次解析球求交。BoxIntersect、SphereIntersect 和 MakeBasis 已定义但当前可执行调用链未使用。

5. SDF 水体每段都执行，即使解析球已经很近。 SceneMarch 是SDF光线步进与几何缓冲的非标准变体：先用从 1/128 翻倍的 jump 脱离贴面区域，再做最多 111 次 t += distance*0.975，以 abs(distance)<1/128 命中、t>48 超距。有效命中后法线用中心值加 X/Y/Z 三个负向偏移，共 4 次 DistanceToObject。脱离段虽声明 16 次，但连续翻倍会在第 13 次查询后越过 48；把可继续进入主循环的 13 次、111 次主 march 和 4 次法线合并，单段紧上限为 128 次场查询，完整路径最多 768 次。当前返回几何只有 waterBox 与球平滑并；cyl、pool、room、旋转盒 d 仍被计算却没有合入 water，属于有成本的死结果。

6. 介质散射按随机寿命与表面距离竞争。 RayLifetime(p)=log(u)/log(1-p)，p 是栈顶介质每单位距离的碰撞概率，u 是钳离 0 的均匀随机数。若寿命短于几何命中，射线在该距离处改成球面随机方向并乘介质颜色；否则才处理表面或环境。进入折射材质时 PushScatter(material.scatter)，离开时 PopScatter()，所以嵌套介质依赖严格成对的 inside/outside 翻转。

7. 表面分支把 RGB Fresnel、折射和漫反射混在一次随机决策里。 Schlick 近似为 R=R0+(1-R0)(1-cosθ)^5，再乘 refMult。若 RGB 的 R0 不同，代码随机只保留一个颜色通道并乘 3，以时间平均恢复能量；反射不再除以选择概率，折射按 1/IOR 或 IOR 翻转。漫反射方向实际来自均匀球面点翻到法线半球，源码计算了 intensity=dot(bounce,n) 却未乘入权重，因此不是标准余弦加权估计；refract 也明确留有“检查全反射”的 TODO，零折射向量可能导致无效归一化。

8. Image 是单次 Buffer 读取和平方根显示。 Image 的 iChannel0 读取当前帧 Buffer A，而 Buffer A 的同名通道读取上一帧；每帧固定有 1 次历史纹理读取、至多 1 次 cubemap 读取和 Image 的 1 次累计纹理读取。平方根近似显示 gamma，不是新的采样或 tone mapping；提高 4096 会减小 Buffer 单帧写入值，但因 Image 乘回同一常数，未钳位时均值亮度不变。

#### 难点效果怎样形成

画面可信度来自四层叠加：解析球给出精确轮廓，SDF 水盒补充连续波面；Schlick/折射/内部滤色决定球体材质差异；介质栈让进入和离开透明体时散射状态连续；庭院 cubemap 提供最终环境辐亮度，Buffer A 再跨帧平均高方差的单样本路径。这里没有单独的阴影射线，遮挡只由路径本身是否能抵达环境或发光体产生。

可执行删层验证：在 TraceOneRay 中只保留 SceneIntersect、不调用 SceneMarch 后，15 个解析球、反射/折射、介质栈、cubemap 和逐帧收敛都仍工作，但水盒与波面会完全消失；反过来把 GetEnvMap 返回值改为黑色，几何轮廓仍在，非发光路径却失去主要终端辐亮度，玻璃和金属会迅速变暗。

**独特亮点**

路径追踪场景可以同时保留 analytic intersection 和 SDF marching，按最近命中统一进入材质系统。；对 RGB fresnel 做随机单通道采样，是低成本展示色散/彩色反射的一种方式。；介质散射用 stack 管理 inside/outside 状态，比全局布尔更能处理嵌套折射。；Buffer 自反馈累积时，Image pass 只负责曝光/开方显示，职责分离清楚。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#245 RiverScape / 水体峡湾 progressive path tracer、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader、#268 You Are Here / 程序化沙发静物场景、#791 Path traced GI / 多 buffer path traced GI 实验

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

#### 整体流程伪代码

```text
引用 公共逻辑::距离场几何与材质载荷同步合并
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f场景查询(世界点):
    沙发记录 = f沙发距离局部坐标颜色与编号(世界点)
    平台记录 = f木平台距离局部坐标颜色与编号(世界点)
    脚部记录 = f黑色脚距离局部坐标颜色与编号(世界点)
    [1] 返回 f按最小距离同步选择完整模型记录(沙发记录, 平台记录, 脚部记录)
函数 f光线步进(起点, 方向, 最大距离, 保守系数):
    行进距离 = 0
    最多循环200次:
        模型记录 = f场景查询(起点 + 行进距离*方向)
        行进距离 += 模型记录.距离 * 保守系数
        [2] 如果 f绝对值(模型记录.距离)/行进距离 < 0.0002: 返回 命中
        如果 行进距离 > 最大距离: 返回 未命中
    返回 最后记录
函数 f单帧路径样本(像素坐标, 帧号):
    随机种子 = f哈希(像素坐标 + 帧号*sqrt(3)); 射线 = f带子像素抖动的固定相机射线()
    命中 = f光线步进(相机, 射线, 最大距离=1, 保守系数=0.9)
    吞吐 = 1; 辐亮度 = 0
    [3] 对 最多6次反弹:
        如果 未命中: 辐亮度 += 吞吐 * f程序卷云环境(射线); 结束
        法线 = f四次场查询差分法线(命中点); 材质 = f按完整模型记录着色(木纹或布料)
        吞吐 *= 材质.反照率
        如果 f随机数 < 材质.镜面概率: 射线 = f按粗糙度混合反射与余弦方向()
        否则: [4] 用锥形太阳样本发一条最多200步的阴影射线，无遮挡则累加直接光; 射线 = f余弦半球方向()
        命中 = f光线步进(偏移后的命中点, 射线, 最大距离=1, 保守系数=1)
    返回 (辐亮度, 样本权重=1)
函数 fBufferA(像素坐标):
    当前样本 = f单帧路径样本(像素坐标, 帧号)
    [5] 如果 帧号>0 且 鼠标未按下: 当前样本 += f读取上一帧BufferA同像素()
    输出 当前样本
函数 fImage(像素坐标):
    累积 = f读取BufferA同像素(); 平均颜色 = 累积.rgb / 累积.a
    [6] 输出 = fACES(fGamma(fLiftGainOffset(平均颜色)))
```

#### 逻辑梳理

1. Buffer A 的 iChannel0 指向自身上一帧；没有外部纹理。Image 只读取 Buffer A，同像素 RGB 累加辐亮度、alpha 累加样本数。
2. fSofa 用镜像、圆角盒、半胶囊、平滑布尔和高频正弦扰动生成扶手、底座、坐垫、缝线、压痕与颜色 fade；map 再与木平台和黑色脚按最小距离选择完整 Model。
3. 每帧每像素只追一个带随机抖动的路径样本：首次 marcher 最多 200 次场查询，之后最多 6 次表面反弹，每次按材质概率选择漫反射或粗糙镜面。
4. 漫反射反弹额外向太阳锥形采样一条最多 200 步的遮挡射线；路径未命中时进入完全程序化的 hex/swirl 卷云环境并结束。
5. Buffer A 在首帧或鼠标按住时清空历史，否则把上一帧同像素 RGBA 直接相加；Image 用 alpha 除 RGB 得到运行平均，再做 lift/gain、gamma 和 ACES。
6. 源码没有 Russian roulette，收敛只来自固定最多 6 bounce 与逐帧平均；相机释放鼠标后不再变化，历史可继续积累。
7. march 声明 float rayLength, dist=0.，只初始化了未使用的 dist，却在首次求点前读取 rayLength；按 GLSL 语义这是未定义初值，画面依赖编译器/驱动恰好把它当 0 的行为。

#### 关键算法

1. 完整 Model 记录随距离同步选择。 复用距离场几何与材质载荷同步合并。Model 同时携带距离 d、局部 uvw、albedo 和 id；map 比较沙发、平台、脚的 d 后替换整个结构。命中后 shadeModel 用获胜 uvw/id 生成木板格、木纹和粗糙度，沙发则直接沿用 fSofa 在几何阶段算出的褶皱 fade。若只保留最近距离，木板局部坐标会落到沙发布料上。

2. 200 步 understep marcher 及未初始化风险。 设计意图是从 rayLength=0 开始，每轮以 model.d*understep 推进，在 abs(d)/rayLength<0.0002 时命中、超过 maxDist=1 时把 id 置 0。首射线用 0.9 保守步长，反弹和阴影用 1.0；若 200 步耗尽却未越过最大距离，函数直接返回最后一个 Model，不会显式标成 miss。然而源码并未给 rayLength 赋初值，rayPosition=origin+direction*rayLength 首轮即读取未定义值；dist 被初始化却从未使用。可靠移植必须把声明改为 float rayLength=0.;，否则停止条件、命中点和所有路径成本都不具可移植性。

3. 固定 6 bounce 的吞吐路径。 复用固定反弹随机路径积分与吞吐量更新。初始路径先 march 一次；每个有效 bounce 固定用 4 次 map 求法线，accum*=albedo 更新吞吐，再按 hash12(seed)<specular 选择粗糙反射或余弦方向，并在末尾再 march。最坏是 7 条路径 marcher、共 1400 次 map，另有 6×4=24 次法线查询；没有能量阈值或 Russian roulette，只有未命中环境或 6 次预算停止。吞吐只乘 albedo，粗糙镜面用方向插值且没有显式 PDF 配对，属于风格化估计而非严格无偏积分。

4. 漫反射分支的一样本直接光。 每个漫反射 bounce 用 getConeSample(lightDir,0.005,seed) 采太阳小锥；若 dot(n,lightSampleDir)>0，从按夹角缩放的法线偏移点再 march 最多 200 步。无遮挡才累加 accum*(8.1,6,4.2)/10*diffuse。若 6 次 bounce 全为漫反射，最多再加 1200 次 map，于是单帧单像素上界约为 13*200+24=2624 次场查询；实际通常因未命中和镜面选择提前减少。

5. RGBA 运行和与重置协议。 复用随机积分的跨帧累积与历史有效性。draw 固定返回 alpha 1；Buffer A 在 iFrame>0 && iMouse.z<=0 时把上一帧 RGBA 相加，所以 alpha 正好是累计样本数。Image 的 tex.rgb/tex.a 是算术平均而非指数平均。按住鼠标时每帧只输出当前样本，释放后的第一帧开始在新相机上累积；首帧由 iFrame==0 自动重置。它没有重投影或深度验证，只适用于释放鼠标后的静态镜头；若 alpha 被后处理改写，平均颜色会整体偏亮或偏暗。

6. 颜色管理只在显示 Pass。 Buffer A 保存线性路径和，不做曝光或 gamma；Image 先用 uGain=1.8、小幅 RGB lift 和 uGamma=-0.25 做调色，再 pow(1/2.2)，最后套简化 ACES 曲线。这样累计缓冲保持可加性。把 gamma 移到 Buffer A 每帧样本之前会让平均结果错误，因为非线性编码后的颜色不能直接求物理均值。

#### 难点效果怎样形成

成片感来自建模、材质、环境与收敛四层配合：圆角半胶囊和布尔半径调制塑造沙发轮廓，局部高频扰动与 fade 让缝线/皱褶同时影响几何和颜色，木板程序材质给平台尺度，卷云环境与锥形太阳直接光则通过多次反弹统一软照明。逐帧随机抖动负责把单样本噪声收敛成稳定静物。

具体删层验证：关闭 Buffer A 的上一帧相加后，沙发、木纹、云和每条 6 bounce 路径仍会渲染，但每帧只剩一个高噪声 Monte Carlo 样本，Image 的 alpha 始终为 1，无法收敛。把 MAX_BOUNCE 替换为 1 会保留直接光与环境首命中，却失去沙发底部、坐垫缝隙和平台附近的间接染色。

**独特亮点**

对 SDF 圆角和平滑并集半径做细小调制，可以低成本生成布料边缘皱褶。；高密度 sine warp 作用在模型空间，可模拟沙发布料纹理；木纹则可用同心距离场再叠 sine 扭曲。；复杂静物可以用短路径追踪 + buffer 累积获得柔和光照，不必写完整离线渲染器。；直接光使用 cone sample，能让阴影和高光有轻微面积光质感。；把场景渲染和最终调色拆成 Buffer/Image，便于保存 raw accumulation 并统一做 ACES/gamma。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#245 RiverScape / 水体峡湾 progressive path tracer、#791 Path traced GI / 多 buffer path traced GI 实验、#693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...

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

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场方向可见度步进
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区A(像素坐标, 上一帧累计, 帧号):
    f设置随机种子(像素坐标, 帧号)
    抖动坐标 = 像素坐标 - 0.5 + f二维随机数()
    世界射线 = f构造静态相机射线(抖动坐标, 视点=(0,0,0), 目标=(1.5,0.7,1.5))
    [1] 历史 = f读取上一帧状态(上一帧累计, 像素坐标); 如果 帧号 == 0: 历史 = (0,0,0,0)
    当前样本 = f追踪路径(世界射线.起点, 世界射线.方向)
    返回 历史 + (当前样本.r, 当前样本.g, 当前样本.b, 1)
函数 f追踪路径(射线起点, 射线方向):
    路径吞吐 = (1,1,1); 辐亮度 = (0,0,0); 首交距离 = 0
    最多循环 4 个反弹，不使用俄罗斯轮盘赌:
        [2] 命中 = f光线步进命中(射线起点, 射线方向, f场景距离, 128, 0.0001, 16)
        如果 未命中 且 是首段: 返回 f首段天空颜色(射线方向)
        如果 未命中: 结束循环
        命中点 = 射线起点 + 命中.距离 * 射线方向
        [3] 法线 = f六次中心差分法线(命中点, f场景距离, 0.0001)
        材质 = f按材质编号选择表面(命中.材质编号)
        [4] 太阳可见度 = f方向可见度步进(命中点, 太阳方向, 最大80步, 最远12)
        天空方向 = f余弦半球采样(法线); 如果 天空方向.y < 0: 天空方向 = -天空方向
        天空可见度 = f方向可见度步进(命中点, 天空方向, 最大80步, 最远12)
        辐亮度 += f计算太阳与天空直接光(材质, 路径吞吐, 法线, 太阳可见度, 天空可见度)
        [5] 路径吞吐 *= 材质.表面色
        射线方向 = f采样漫反射或粗糙金属方向(射线方向, 法线, 材质)
        射线起点 = 命中点
    返回 f按首交距离混合空气雾(辐亮度, 首交距离)
函数 f图像输出(像素坐标, 当前帧累计):
    [6] 均值 = 当前帧累计.rgb / 当前帧累计.a
    显示色 = f暗部压缩(f色调映射(均值, 1.4), 0.4545)
    输出颜色 = (显示色 * f暗角(像素坐标), 1)
    返回 输出颜色
```

#### 逻辑梳理

1. Buffer A 的 iChannel0 是自身上一帧的 RGBA：RGB 保存历帧颜色总和，A 保存样本数；只有 iFrame==0 时清零。
2. 当前帧用像素坐标和帧号播种，每像素只生成 1 条带子像素抖动的相机路径，场景和相机本身都不随时间变化。
3. 每段路径在世界空间调用 intersect，以最多 128 次 map 查询、0.0001 命中阈值和 16 单位最远距离寻找重复盒分形、金属球或地面。
4. 命中后用 6 次额外场查询求法线，再分别向固定太阳和随机天空方向做最多 80 步的二值遮挡查询。
5. 直接光加入当前辐亮度后，colorMask 乘表面色；漫反射走余弦半球方向，金属走镜面反射加极小球内扰动，最多固定 4 段，遇到天空提前结束，不做俄罗斯轮盘赌。
6. 当前样本以 (rgb,1) 加到历史；Image 在当前帧读取 Buffer A，除以 A 得到均值，再执行 tone map、gamma 和暗角，形成逐帧收敛的噪声画面。

#### 关键算法

下文第 1 项把随机积分的跨帧累积与历史有效性接成未缩放样本和与计数，第 5 项把固定反弹随机路径积分与吞吐量更新接成 4 段、无俄罗斯轮盘赌且逐顶点加入显式直接光的版本。

本节事实核对自本地 buffer_a.glsl、image.glsl 与 shader.json。

1. 上一帧累计是 Monte Carlo 样本和，不是颜色反馈特效。 这部分接线遵循反馈状态生命周期，但状态更新只是 data += vec4(calculateColor(...), 1.0)。第 N 帧后 data.rgb=ΣL_k、data.a=N，Image 显示 ΣL_k/N。每像素每帧恰好 1 个样本；全局 seed 被 frand 按调用顺序原地更新，并由像素坐标和 iFrame 重播种，作者元数据也明确警告该旧随机数更噪且有偏。代码仅在 iFrame==0 重置，没有相机、分辨率或场景变化检测。当前相机和几何是静态的，所以现状可累积；一旦把时间或交互接入场景，就必须同步清历史。

2. 主射线是标准 SDF 步进，材质编号随最近距离一起返回。 intersect 对应SDF光线步进与几何缓冲中的命中骨架：t 从 0.01 开始，每步执行 h=map(ro+rd*t) 和 t+=h.x，在 h.x<0.0001 或 t>16 时停止，最多 128 次。map 的 XZ 坐标先按周期 2 重复，再做 6 轮分形盒折叠，并与小球和地面取最近值；循环内的 float h=float(m)/6.0 从未参与后续表达式，是可直接删除的死变量。减小阈值会提高贴面精度但增加步数，扩大场形变而不保持保守距离则会增加跨面风险。每个像素路径最多 4 段，因此主射线上限是 4×128=512 次 map。

3. 法线固定使用 6 次中心差分场查询。 calcNormal 分别计算 map(p+εx)-map(p-εx)、Y 差分和 Z 差分，再归一化，其中 ε=0.0001。这使每个有效命中额外调用 6 次 map，四次命中最多 24 次；它没有 AO、曲率或纹理法线查询。增大 ε 会平滑细节，过小则更容易放大浮点误差。

4. 每个顶点显式查询太阳和天空可见度。 两次 light 都在 dot(lightDir,nor)>0.00001 时调用 shadow，其行为是距离场方向可见度步进的硬遮挡变体：从 t=0.001 出发，最多 80 次 map，在距离低于 0.0001 或超过 12 时停止，只返回 0/1。天空方向由余弦半球采样后强制翻到 y>=0，贡献再除以 dot(nor,skyDir)+0.00001。最坏情况下每个命中有 160 次阴影场查询，四个命中是 640 次；连同主射线 512 次和法线 24 次，完整路径的 map 调用上限为 1176 次。每次 map 又固定执行 6 轮分形折叠，因此对应最多 7056 轮内部折叠；阴影因背光而跳过时实际成本更低。

5. 路径以固定深度和吞吐累乘终止。 colorMask *= surfColor 让后续直接光经过此前材质衰减；非金属以 cosineDirection(nor) 继续，金属以 normalize(reflect(...)) + glo*uniformVector() 继续，其中金属 surfSpecN=2000 使 glo² 很小。没有 Russian roulette、MIS 权重或显式 PDF 状态，终止只来自 4 次固定上限或 intersect 未命中。首段 miss 直接返回天空，后续 miss 结束；首交距离还通过 exp2(-0.2*fdis) 混入经验雾。元数据声称关闭镜面反射，但可执行代码仍保留金属反射和直接光中的高光，只是非金属的随机镜面分支被注释。

6. Image 只负责从累计状态恢复显示色。 col=data.xyz/data.w 后使用 col*1.4/(1+col) 压缩高亮、pow(col,0.4545) 做近似 gamma，再乘四边变暗的暗角。Buffer A 的 iChannel0 是上一帧，Image 的 iChannel0 是当前帧已写完的 Buffer A；两个 Pass 都没有外部纹理。tone map 强度增大会整体更亮但更早压缩高光，它不改变路径积分的样本权重。

#### 难点效果怎样形成

噪点、间接照明和清晰硬阴影来自三层不同机制：帧间累计控制噪声；随机 bounce 与 colorMask 传播前序材质的间接贡献；每个顶点额外执行太阳/天空可见度查询，保证直接光不必靠路径偶然撞中光源。分形峡谷则完全来自 map 的 XZ 重复与 6 轮盒折叠，不是路径追踪自动生成的复杂几何。

可执行删层验证：把两处 shadow(...) 替换为 1.0 后，分形轮廓、金属球、随机 bounce 和渐进降噪都仍在，但太阳与天空会穿过遮挡，缝隙、球底和峡谷内的硬阴影消失；若只把上一帧 data 固定清零，光照结构仍在，却会永久停留在每像素 1 样本的强噪声状态。

**独特亮点**

path tracing 示例可拆成随机数、采样方向、SDF 求交、显式光源采样、累积显示五层。；将 sample count 存在累计 buffer 的 alpha 里，image pass 可直接 rgb/a 得到收敛结果。；低质量随机数会显著影响噪点和偏差，作者也在描述里明确提示。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#245 RiverScape / 水体峡湾 progressive path tracer、#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...、#218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader、#268 You Are Here / 程序化沙发静物场景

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

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区A(像素坐标):
    [1] 渲染高度 = f最小(屏幕高度, 540); 当前颜色 = (0,0,0,1)
    如果 f位于低分辨率窗口外(像素坐标, 渲染高度): 返回 当前颜色
    中心坐标 = (像素坐标 - 0.5 * 屏幕尺寸) / 渲染高度
    相机基 = f构造并旋转相机基(时间); 样本和 = (0,0,0)
    [2] 循环 样本编号 = 0 .. 15:
        射线 = f生成抖动相机射线(中心坐标, 样本编号); 通量 = (1,1,1); 路径辐射 = 0
        [3] 循环 反弹编号 = 0 .. 3:
            命中 = f合并球体与房间盒最近命中(射线)
            射线.起点 += 命中.距离 * 射线.方向
            如果 命中.距离 < 1e8:
                [4] 底色, 发光, 粗糙度 = f生成球面或墙面发光格(命中, 通道1颜色纹理)
                路径辐射 += 发光 * 通量; 通量 *= 底色
                随机半球方向 = f余弦半球方向(命中.法线)
                [5] 射线.方向 = f归一化(f反射(射线.方向, 命中.法线) + 粗糙度 * 随机半球方向)
                如果 f点积(射线.方向, 命中.法线) < 0: 射线.方向 = -射线.方向
                射线.起点 += 1e-5 * 命中.法线
        路径辐射 *= 1 / (1 + 0.02 * 首次命中距离^2); 样本和 += 路径辐射
    当前均值 = f钳制(样本和 / 16, 0, 1)
    上一帧均值 = f读取上一帧缓冲区A(通道0, 像素坐标)
    [6] 当前权重 = 1 当 帧号 < 2 否则 1/4; 写出 f混合(上一帧均值, 当前均值, 当前权重)
函数 f图像输出(像素坐标):
    显示坐标 = f换算到540高缓冲区(像素坐标); 基础色 = f采样当前帧缓冲区A(通道0, 显示坐标)
    [7] 泛光 = f用通道1噪声抖动并对缓冲区A做8次不同层级采样(显示坐标)
    合成色 = 基础色 + 2 * f平滑阈值(泛光)
    输出颜色 = f幂(f双曲正切(合成色), 1 / 2.2)
```

#### 逻辑梳理

1. Buffer A 先把有效渲染区域限制为最高 540 像素；区域外直接写黑。屏幕坐标在这个低分辨率窗口中归一化，再经旋转相机基变成世界空间射线。
2. 每个有效像素生成 16 条抖动射线。每条射线最多走 4 段，每段都解析测试中央球和房间盒，并保留距离更近者；这里没有 SDF raymarch。
3. 命中球时把世界点换成球面经纬格，命中房间时按法线选取墙面平面坐标。两路都生成错行或细分方格，再从 Buffer A 的 iChannel1 颜色纹理取样，决定底色、随机发光和粗糙度。
4. 每次命中先把 发光 * 通量 加入当前路径，再把底色乘进通量。下一方向由理想反射和余弦半球随机方向相加得到，因此彩色发光格可以经多次反弹染到其他表面。
5. 16 条路径平均后，Buffer A 从 iChannel0 读取同像素上一帧结果：前两帧完全采用新值，之后固定用 1/4 新值做指数平均。它保存的是历史均值，不是样本和或样本数。
6. Image 在当前帧读取 Buffer A；分辨率超过 540 时先把屏幕坐标压回有效窗口。随后用自身 iChannel1 噪声纹理产生 8 次抖动，并从 Buffer A 的 8 个 Mip 层取泛光。
7. 最后把泛光加回基础色，用 tanh 压缩高亮，再做 1/2.2 幂变换，形成低噪声、强彩色溢光的伪实时 GI 画面。

#### 关键算法

1. 540 像素裁剪改变的是实际计算域。 iRes=min(iResolution.y,540) 后，Buffer A 只在居中的等比例窗口内追踪，窗口外提前返回黑色；Image 再把全屏 UV 映射回该窗口。这不是动态分辨率采样器，而是明确少算像素再放大，性能换来边缘变软。

2. 每帧 16 条独立路径。 外层 sampNum=16，每条路径用全局 seed 的哈希序列产生亚像素抖动。固定平均除以 16；源码两个 >1e5 提前退出条件在正常的 [0,1] 累积下基本不可达，若异常触发仍除以 16，会把未完成样本当作零贡献。

3. 解析几何与完整预算。 本例接入解析射线基元求交与最近命中，每条路径最多 4 次 intersect，每次固定比较 1 个球和 1 个房间盒；每像素每帧上界是 64 次场景求交、128 个对象候选。盒只启用顶/底与前/后面，左右墙代码被注释。未命中以距离 1e8 表示，但循环不会 break，而是把起点推进 1e8 后继续剩余反弹；retVal、cam、col、外层 emissive 和注释掉的 hash23 均不参与结果。

4. 发光格同时承担材质和灯光。 球面路径把世界点转成经纬角并随机细分，房间路径按法线把世界点投到 xy/xz 平面；两者每次有效命中各采样 Buffer A 的 iChannel1 一次，所以最多 64 次颜色纹理采样。纹理值平方后同时参与亮度筛选和发光色，格边 SDF 只画材质图案，不参与几何求交。

5. 这是偏置窄锥反射，不是微表面 BSDF。 本例沿用固定反弹随机路径积分与吞吐量更新的“辐射与通量分离”骨架，但源码只做 through *= oCol，方向则是 normalize(reflect(rd,n)+rough*cosDir(n))。rough 只是 0,0.5) 的方向扰动幅度；没有 NDF、几何遮蔽项、Fresnel、metallic、BRDF/PDF 比值、分支概率补偿、MIS 或俄罗斯轮盘赌。固定 4 段耗尽时保留此前命中的发光贡献，因此它是视觉导向的模糊多反弹，而非无偏 PBR 路径积分。

6. 无重投影的短记忆 EMA。 本例是[随机积分的跨帧累积与历史有效性中的固定权重分支：帧号至少为 2 后执行 mix(previous,current,1/4)，等效记忆约 4 帧。通道 0 是上一帧 Buffer A，不携带深度、法线或样本数；相机滚转和发光纹理都随时间变化，却没有重投影或几何验证，因此平滑与拖影同时出现。

7. 后期采样与显示边界。 Image 先采样一次当前帧 Buffer A，8 轮中每轮再采一次噪声纹理和一次 Buffer A 指定 LOD，总计 9 次缓冲采样与 8 次噪声采样。Mip 扩散和 smoothstep 是经验泛光，tanh 是经验高亮压缩；历史缓冲已在 [0,1] 被钳制，且输入纹理声明为非 sRGB，源码没有严格线性 HDR、预过滤 IBL 或 BRDF LUT 管线。

#### 难点效果怎样形成

彩色 GI 的主体来自“程序格子发光 + 底色通量连乘 + 4 段窄锥反射”。格子纹理提供空间变化的发光色；通量让先前表面的颜色影响后续发光；反射附近的小范围随机方向在只取 16 样本时仍保留可辨认的反射结构。低分辨率、四帧 EMA 和 Mip 泛光再把剩余噪声与像素边缘藏起来，所以画面的“实时干净”有很大一部分是采样偏置与后期共同形成的。

把 rd = normalize(ref + rrd*rough) 替换为纯 rd=ref，解析房间、格子底色和发光仍存在，但粗糙高光、柔软色彩扩散和模糊反射会退化成锐利镜面路径；关闭 Image 的 HARDWARE_BLOOM 后，多次反弹颜色仍在，灯格周围的大范围光晕消失，能直接区分 GI 贡献与后处理泛光。

**独特亮点**

对 demo 级 GI，可以让反弹围绕镜面方向小范围随机，而不是全半球随机，以显著降低噪声。；发光体不一定要真实灯具，tile pattern 的 emissive cell 可以制造丰富色彩反弹。；低分辨率 path trace + presentation pass 上采样，是实时 shader 常见性能策略。；时间混合能提升样本质量，但没有 reprojection 时要接受动态 ghosting。；外部纹理可以作为颜色随机源，而不是最终贴图主体。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader、#268 You Are Here / 程序化沙发静物场景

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

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场方向可见度步进
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区B(像素坐标):
    屏幕坐标 = (像素坐标 - 0.5 * 分辨率) / 分辨率.y; 世界射线 = f相机生成射线(屏幕坐标)
    [1] 命中 = f光线步进命中(相机位置, 世界射线, f分形距离场, 两次预跳, 128, 0.015, 4)
    输出 命中 ? (世界命中点, 1) : (0, 0, 0, 0)
函数 f缓冲区A(像素坐标):
    输出 = f读取上一帧缓冲区B(像素坐标)
函数 f缓冲区C(像素坐标):
    当前命中 = f读取当前帧缓冲区B(像素坐标)
    如果 当前命中.alpha == 0: 输出 = (f背景散射(f当前像素相机射线(像素坐标)), 1); 返回
    几何法线 = f六次距离差分法线(当前命中.xyz)
    [2] 间接方向 = f余弦加权半球采样(几何法线, f像素时间随机数)
    [3] 间接光 = f固定一次弹射(当前命中.xyz, 间接方向, 最多32步, f方向可见度步进)
    [4] 历史 = f世界命中重投影(当前命中, 上一帧相机, f读取当前帧缓冲区A, 3x3邻域)
    样本数 = 历史.alpha + (历史.alpha > 150 ? 0 : 1)
    输出 = (f增量混合(历史.rgb, f低样本夹取(间接光, 样本数), 1 / 样本数), 样本数)
函数 f缓冲区D(像素坐标):
    累积GI = f读取当前帧缓冲区C(像素坐标); 当前命中 = f读取当前帧缓冲区B(像素坐标)
    [5] 表面颜色 = 当前命中.alpha != 0 ? f合成发光材质直射与GI(当前命中, 累积GI, f方向可见度步进) : 累积GI.rgb
    随机起点 = f读取噪声纹理alpha(像素坐标); 雾颜色, 透射率 = f八段带阴影体积积分(f当前像素相机射线(像素坐标), 随机起点)
    输出 = (表面颜色 * 透射率 + 雾颜色, f相机到命中距离(当前命中))
函数 f图像输出(像素坐标):
    [6] 景深色 = f可变圆盘聚合(f读取当前帧缓冲区D, 焦距7.5, 光圈0.025)
    泛光 = f二十五次高斯mip采样(f读取当前帧缓冲区D)
    输出 = (fACES映射(景深色 + 0.06 * 泛光), 1)
```

#### 逻辑梳理

1. Common 的相机先把像素变成世界射线；Buffer B 用分形距离场找当前帧命中，RGB 写世界位置，alpha 只是命中标志。
2. Buffer A 在 Buffer B 之前执行，它的 iChannel0 因此是上一帧 Buffer B；它逐像素复制这份世界命中记忆，不产生颜色。
3. Buffer C 的 iChannel1 读当前 Buffer B，iChannel2 读当前 Buffer A 中的上一帧命中，iChannel0 读自身上一帧 GI 和样本数。未命中像素直接写背景散射。
4. 命中像素每帧只发一条余弦半球间接射线，最多一次 bounce；它命中时计算该点的直射，逃离时取 Henyey-Greenstein 背景。
5. Buffer C 把当前世界点投回上一帧相机，在 Buffer A 的 3x3 候选中验证几何，只把通过的 Buffer C 历史与本帧一个 GI 样本混合。
6. Buffer D 的 iChannel0/1/2 分别承载当前 GI、当前命中和外部噪声 alpha。它重算表面直射，再做 8 段带阴影雾积分，并把相机距离写入 alpha。
7. Image 只读 Buffer D，先按 alpha 深度做可变半径景深，再用 25 次 mip 采样加泛光，最后 ACES 压缩成可显示颜色。

#### 关键算法

下文第 2 项把固定反弹随机路径积分与吞吐量更新缩成一个 GI 样本和一次 bounce，第 4 项按随机积分的跨帧累积与历史有效性执行世界命中重投影、邻域验证和封顶计数运行平均。

1. 主射线步进只生产世界命中位置。 Buffer B 对应「SDF 光线步进与几何缓冲」，但本例在主循环前还做两次 pos += dir*sdf(pos)，命中后再做两次 SDF 回退校正。循环最多 128 步，dist < 0.015 命中，dist > 4 或步数耗尽为未命中；最坏是 2 + 128 + 2 = 132 次 sdf 调用。每次 sdf 内部固定做 7 轮分形折叠，且局部 time=15 把分形本身固定，运动主要来自相机。Buffer B 不写法线或射线深度，后续用 RGB 世界点重建它们。

2. 单帧 GI 是一样本、一 bounce 的余弦半球积分。 getCosineWeightedSample 用两个随机数得到 dir = cos(phi)*sqrt(1-r^2)*o1 + sin(phi)*sqrt(1-r^2)*o2 + r*n，其中 n 是当前法线，o1/o2 是切平面正交基，phi 是方位角，r=sqrt(random) 产生余弦权重。IndirectSamples=1、Bounces=1，没有 Russian roulette；间接射线逃离、命中或固定一 bounce 后终止。提高样本数能降低单帧方差，提高 bounce 会增加多次反弹，但两者都线性增加步进成本。

3. 间接命中的直射使用另一条距离场方向可见度链。 sampleIndirectLight 最坏调用 32 次间接 sdf，命中后法线差分再调 6 次，材质查询 1 次，directLight 最多调 32 次，共 71 次；加上 Buffer C 开头的 6 次法线查询，每个命中像素最多 77 次场查询。阴影循环对应「距离场方向可见度步进」：遇 dist < 0.015 返回黑，dist > 4 或 32 步后停止，每步以 2.5*dist 超步进并用最小角估计软阴影。该场的 diffuseColor=1、emissionColor=0 后面的赋值已被注释，所以默认 throughput 不染色，也没有真实发光表面。

4. 历史接受依赖世界命中而不只是屏幕 UV。 previousSample 以上一帧相机把当前点投影为 prevFragCoord，在间距 PixelCheckDistance=0.5 的 3x3 邻域最多读 9 次 Buffer A，候选距离实际是 length(prevPos-hit) 的四分量距离，两者 alpha 均为 1 时才等同世界位置距离。仅当最小值小于 1.5 * |hit-cam| / focalLength / resolution.y 时再读 1 次上一帧 Buffer C。拒绝历史或反馈初始为空时，计数从 1 重启；没有额外的相机或几何变更重置。alpha > 150 才停止加一，因此计数实际可到 151；此后 RGB 仍每帧以 1/151 混入新样本。边界检查的两个条件用了 &&，单侧越界可能落入 clamp sampler，这是实现边界而非理想重投影行为。

5. 只有 GI 进入历史，直射和雾在 Buffer D 每帧重算。 命中表面使用 ec + dc*(GI + directLight)，随后 8 段雾按 stepAbs=exp(-Density*stepDist) 更新透射率，每段都调用一次最多 32 步的 directLight。Buffer D 命中路径的上限是材质 1 + 法线 6 + 表面阴影 32 + 雾阴影 8*32 = 256，共295 次场查询；从 Buffer B 经 C 到 D 的最坏总上限是 132+77+295=504 次，不含 Image 纹理读取。外部噪声纹理只读 1 次 alpha 打散雾的起点。未命中时 col.a 在 finalPos 仍为零向量时已写成相机到世界原点的距离，后面的 finalPos=cam+dir*100 没有重算 alpha，因此背景 DOF 读到的不是 100 单位远度。

6. Image 的景深成本由分辨率决定，而不是 DoFSamples。 源码以 frd = resolution.y * 0.025 * 0.3定义圆盘半径，聚合读取数是该整数圆盘覆盖的像素数 N_dof；450p 时 frd=3.375，实际读 45 次 Buffer D。随后 bloom 固定做 5x5，即 25 次 textureLod，所以 450p 总计 70 次 Buffer D 读取。DoFSamples=128 未被使用；提高竖直分辨率会以圆面积速度增加 DOF 成本，光圈或 DoFClamping 越大也会同时增加模糊和读取数。

#### 难点效果怎样形成

这张图的稳定感来自分层而不是单一的高样本路径追踪：Buffer B 给出可重投影的世界几何，Buffer C 只平均一样本 GI，Buffer D 重算清晰直射和带阴影雾，Image 再用深度景深与 mip 泛光隐藏剩余噪声。它没有独立 AO；暗部主要由 SDF 直射遮挡、低样本 GI 和雾透射共同决定。

可执行删层验证是让 Buffer C 跳过 previousSample 并直接输出本帧 iLight：分形轮廓、Buffer D 的直射阴影和 8 段雾仍在，但阴影中的间接光会变成每帧闪烁的 1 spp 噪声。反过来，若把 Buffer D 最终合成也送入历史，GI 更平滑，但相机运动时直射边缘和雾会一起拖影。再单独把雾循环中的 directLight 替换为 1，表面 GI 与几何仍在，但雾会变成穿过遮挡物的均匀发亮层。

**独特亮点**

GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。；previousSample 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。；间接光采样和体积雾合成分 pass，便于分别调噪声和清晰度。；对预览器来说，历史 buffer 自拷贝/反馈链路是必须重点验证的能力。；低样本 path tracing 可以只稳定噪声项，把 direct lighting、fog、postprocess 留在当前帧。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#411 More spheres / 简单但完整的彩球 path tracer、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#672 Traced Tunnel / 粗糙反射方形隧道 shader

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

#### 整体流程伪代码

```text
函数 f可见父层样本(父层地址, 父探针位置, 当前探针位置):
    父命中距离 = f采样上一帧通道3(父层地址.反向方向格).w
    如果 父命中距离 < -0.5 或 f探针间可见(父命中距离, 父探针位置, 当前探针位置):
        返回 (f求和上一帧父层四象限(父层地址), 1)
    返回 (0, 0)
函数 f立方体缓存(立方体方向):
    历史值 = f采样上一帧通道3(立方体方向)
    图集坐标 = f立方体方向转图集(立方体方向, 面宽1024)
    如果 f在有效图集外(图集坐标, 宽1024, 高3072): 返回 历史值
    [1] 表面数据 = f解码硬编码表面(图集坐标)
    [2] (层级, 探针位置, 半球方向, 射线长度) = f解码层级方向格(图集坐标, 表面数据)
    命中 = f解析场景求交(探针位置 + 0.001 * 表面数据.法线, 半球方向, 射线长度)
    如果 命中为天空: 辐射 = f天空光(半球方向); 命中距离 = -1
    否则如果 命中为普通正面:
        辐射 = f求和上一帧命中表面四象限(命中.图集地址)
        辐射 += f可见太阳直射(命中点, 命中.法线)
        辐射 *= 命中.材质色; 命中距离 = 命中.距离
    否则: 辐射 = 0; 命中距离 = 命中.距离
    [3] 辐射 *= f方向格立体角(层级, 半球方向) * f余弦权重(半球方向, 表面数据.法线)
    如果 层级 < 5:
        [4] 父层值 = f双线性合并四个可见父层样本(上一帧通道3, 探针位置)
        辐射 = f按命中距离混合(辐射, 父层值)
    返回 (辐射, 命中距离)
函数 f图像输出(像素坐标):
    (相机位置, 世界射线) = f构造环绕相机(像素坐标, 时间, 鼠标)
    [5] 首命中 = f解析场景求交(相机位置, 世界射线, 1000000)
    如果 首命中为镜面: 可见命中 = f解析场景求交(首命中点, f反射方向(世界射线, 首命中.法线), 1000000)
    否则: 可见命中 = 首命中
    如果 可见命中为天空: 颜色 = f天空光(f命中对应射线方向(可见命中, 世界射线))
    否则: 颜色 = (f求和当前帧通道3中命中表面四象限(可见命中.图集地址) + f可见太阳直射(可见命中点, 可见命中.法线)) * 可见命中.材质色
    [6] 输出颜色 = (f伽马编码(fACES映射(f非负钳制(颜色))), 1)
```

#### 逻辑梳理

1. Common 只提供世界空间解析求交。HIT.t/n/c 是距离、法线和材质标记，HIT.uv/uvo/res 把命中表面局部坐标接回 surface-probe 图集；TraceRay() 固定测试解析基元，不做 SDF 步进。
2. Cube A 的通道 3 是自身上一帧 cubemap。入口先读历史 texel；1024×3072 有效图集外原样保留历史，内部则按地板、顶面、四壁和内部墙两面解码世界表面。元数据声明的通道 0 Buffer 没有被 GLSL 读取，工程也没有对应 Buffer Pass。
3. 每块表面按层级 0..5 划分。probeSize=2,4,8,16,32,64 使探针位置逐层变稀、方向格逐层变密；射线长度依次为 0.0625,0.125,0.25,0.5,1,10000。
4. Cube A 每个有效 texel 只追一条确定性半球射线。天空写 RGB 与 A=-1；普通表面从上一帧命中表面缓存取一次 bounce，再加太阳直射并乘材质色；镜面只写命中距离。
5. 层级 0..4 从上一帧父层读取四个空间邻居，先用父探针反向射线的 A 命中距离估计可见性，再双线性合并；层级 5 是不再上合并的终端远场。跨帧父层和 bounce 共同产生传播延迟。
6. Image 在 Cube A 当前帧输出完成后读取通道 3。普通命中直接查当前缓存；镜面命中先追一条反射射线，再查第二表面缓存；两者至多再追一条太阳遮挡射线，未命中返回天空。
7. 最终只做非负钳制、ACES 与 0.45 次幂。Image 没有历史积累；Cube A 没有随机采样、相机重投影或显式重置，缺失历史依赖绑定的 cubemap 预览资源，动态变化只能逐帧传播。

#### 关键算法

1. 世界表面与 cubemap 图集使用同一寻址协议。 mainCubemap() 把 rayDir 主轴面反解成宽 1024 的二维地址，只更新 DFBox(UV,vec2(1024,3072))<0。前 1536 行放房间六面，后 1536 行的 x<256 放内部墙两面；每块保存世界空间 gPos/gTan/gBit/gNor 和 gRes。TraceRay() 返回 uv/uvo/res，让 probe bounce 和 Image 都能把世界命中点映回同一表面缓存。越界 Cube A texel 保留上一帧；Image 通道 3 读取当前帧 Cube A，而 Cube A 通道 3 读取自身上一帧，二者数据时序不同。提取资源中只有 cubemap00.png 存在，其余五个 face 记录为 404，故本地单帧预览不能替代完整反馈运行。

2. 一个层级公式同时决定空间密度、方向分辨率和射程。

float probeCascade = floor(mod(UV.y, 1536.)/256.);
float probeSize = pow(2., probeCascade + 1.);
vec2 probePositions = gRes/probeSize;
float tInterval = probeSize/32.;
if (probeCascade > 4.5) tInterval = 10000.;

gRes/probeSize 是每轴探针数，probeSize 又是每探针的方向方格边长。方格 Chebyshev 外圈产生 theta，周长 4+8*floor(probeThetai) 产生 phi，再由表面 TBN 转成世界半球方向。注释称“5 cascades”，可执行索引却是 0..5；准确说法是 0..4 五个可合并层，加第 5 个终端远场父层。每 texel 每帧 1 条射线，没有随机样本、bounce 循环或 Russian roulette。

3. 探针局部辐射来自解析命中、上一帧一次 bounce 和半球离散积分。 一次 TraceRay() 最多调用 8 次 AQuad、2 次 ACylZ、1 次 ASphere、1 次 ABoxNormal；前六个房间面候选最多触发 6 次 DFIntersection，内部墙最多触发 2 次 InteriorIntersection。它以最近候选或 maxt 为终止，不含迭代。普通正面命中读上一帧缓存 4 次，并在朝向太阳时再做 1 次 TraceRay(...,10000)；天空写 w=-1，实体写真实距离。RGB 再乘

(cos(theta-PI/probeSize)-cos(theta+PI/probeSize))
/ (4.+8.*floor(thetaIndex)) * cos(theta)

前项近似方向 bin 立体角，后项是漫反射余弦。BRDF_GGX() 从未调用，实际只积分 diffuse；源码描述中的 BRDF integration 与实现不一致。

4. 父层可见性合并的上限是 20 次历史缓存读取。 层 0..4 固定调用 WeightedSample() 4 次；每次先读父探针反向方向的 w，若 w< -0.5 或 length(relVec)<w*cos(PI/2-theta)+0.01，再读四个方向象限，否则返回零。故每邻居最多 5 次、四邻居最多 20 次。l=1-clamp((rayHit.t-interpMinDist)/interpMaxInterval,0,1) 让近命中保留本层、远命中转向父层。计入入口历史 1 次和普通命中 bounce 4 次，层 0..4 单 texel 上限为 25 次上一帧 cubemap 读取、2 次 TraceRay()；层 5 上限为 5 次读取、2 次求交。该判定是源码所说的 flatland assumption，不是完整三维可见性；四邻居全拒绝时分母钳到 0.01，父层为黑，NaN 时保留本层。

5. Image 每像素最多三次解析求交和四次当前缓存读取。 普通材质最多是首射线加太阳阴影两次 TraceRay()；镜面路径增加反射射线，所以上限为三次。命中普通表面后固定用 4 次 TextureCube(...,0) 求和缓存象限，未命中直接用天空。反射分支把发光判断写成 rayHit.c.x>1 而不是 rayHit2.c.x>1，对镜面首命中的 -2 永远为假；当前 TraceRay() 也没有生成 c.x>1 的材质，所以现有 emissive 路径不可达。

6. 合成阶段不再做时间或空间累积。 颜色是“当前缓存间接光 + 可见太阳”乘材质色，镜面看见天空时直接取天空，再执行 AcesFilm(max(0,Color)) 与 0.45 次幂。Common 的 BRDF_GGX()、ABox()、Cube A 的 iChannel0 和注释掉的缓存可视化都不参与结果；全局副作用只有 Cube A 自反馈。Image 虽配置 mipmap sampler，所有显式缓存查询都传 LOD 0。

#### 难点效果怎样形成

观感由三层共同形成：硬编码表面图集让缓存随表面积组织；近层密集探针与短射线保留局部变化，远层稀疏探针与长射线引入天空和远墙；上一帧命中表面缓存给出一次 bounce，父层命中距离再抑制一部分跨墙插值。Image 只是把缓存投回相机命中点并补太阳与镜面二次命中。

删除 Cube A 普通命中分支的 4 次 TextureCube(suv...) 后，天空、太阳直射、硬阴影、房间几何和镜面方向仍在，但彩色反弹光与多帧传播消失。保留 bounce、把 WeightedSample() 换成源码注释中的普通双线性父层读取，远近层仍会合并且更平滑，但内墙和边缘漏光明显增加；把可见性收紧到几乎全拒绝则会让父层辐射断裂、远处间接光变黑。清空历史且没有完整初始化资源时，首帧只能从天空/太阳重新注入，间接光需多帧建立。

**独特亮点**

多 pass 可以把“光照探针缓存”和“最终相机画面”拆开，避免主 pass 一次性做完所有工作。；cubemap 数据可铺平成 2D 纹理布局，在 Shadertoy buffer 中模拟方向探针。；probe 合并时加入命中距离/可见性权重，可减轻漏光。；实验性 GI 文档要同时记录预览限制，避免错误截图污染后续训练笔记。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#766 Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...、#672 Traced Tunnel / 粗糙反射方形隧道 shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场方向可见度步进
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区A(像素坐标):
    抖动坐标 = (2 * (像素坐标 + f帧随机偏移()) - 屏幕尺寸) / 屏幕高度
    射线 = f由固定相机构造世界射线(抖动坐标)
    [1] 当前样本 = f计算洞穴路径颜色(射线, 像素帧种子)
    上一帧样本和 = f读取上一帧缓冲区A(通道0, 像素坐标); 如果 帧号 == 0: 上一帧样本和 = 0
    写出 上一帧样本和 + 当前样本
函数 f计算洞穴路径颜色(初始射线, 随机种子):
    当前射线 = 初始射线; 通量 = (1,1,1); 辐射量 = 0; 首段距离 = 0
    [2] 循环 反弹编号 = 0 .. 3:
        命中距离 = f距离场步进(当前射线, 最大128步, 阈值0.0001, 最远16)
        如果 命中距离 < 0:
            如果 反弹编号 == 0: 辐射量 = f主射线天空色(当前射线.方向); 首段距离 = 16
            结束循环
        命中点 = 当前射线.起点 + 命中距离 * 当前射线.方向
        [3] 法线 = f四面体差分法线(命中点); 表面色 = f双平面纹理(通道1岩石纹理, 命中点, 法线)
        通量 *= 表面色
        [4] 太阳可见 = f方向可见度步进(命中点, 太阳方向, 最大80步, 最远12)
        天空方向 = f余弦半球方向(法线, 随机种子)
        天空可见 = f方向可见度步进(命中点, 天空方向, 最大80步, 最远12)
        辐射量 += 通量 * (太阳色 * f正部点积(法线, 太阳方向) * 太阳可见 + 天空色 * 天空可见)
        [5] 当前射线.方向 = f以一半概率选择余弦半球方向或扰动镜面方向(当前射线, 法线, 随机种子)
        当前射线.起点 = 命中点
    辐射量 *= f指数(-0.1 * 首段距离)
    [6] 光柱可见和 = f在首段上随机取5点并查询太阳可见度(初始射线, 首段距离)
    返回 辐射量 + 0.04 * 太阳色 * 光柱可见和^2
函数 f图像输出(像素坐标):
    [7] 线性均值 = f读取当前帧缓冲区A(通道0, 像素坐标) / (帧号 + 1)
    显示色 = f幂(线性均值, 0.4545); 显示色 = 1.6 * f幂(显示色, 0.8) - (0.03,0.02,0)
    输出颜色 = 显示色 * f暗角(像素坐标 / 屏幕尺寸)
```

#### 逻辑梳理

1. Buffer A 为当前像素加入每帧不同的亚像素抖动，再从固定世界空间相机发出一条射线；它的 iChannel0 是自身上一帧 RGB 样本和，iChannel1 是重复采样的岩石颜色纹理。
2. 每条路径最多命中 4 个分形表面。每段用最多 128 次 map 查询推进；map 在世界点上先做 XZ 周期重复，再执行 7 层带正弦扭曲的 Menger 式切割。
3. 命中后用 4 次额外 map 查询估计世界空间法线，并在三个坐标平面采样同一纹理，以法线平方为权重合成岩石底色；底色先乘进路径通量。
4. 每个路径顶点分别查询固定太阳方向和一个随机天空方向的可见度。两份直接光乘当前通量后加入辐射量，再以 50% 概率选择余弦半球漫反射或扰动镜面方向继续下一段。
5. 主路径结束后，用首段距离做经验指数消光；随后在相机到首次命中之间随机取 5 点，每点沿太阳方向做阴影步进，以可见样本和的平方制造光柱。
6. Buffer A 把当前一条路径的辐射直接加到上一帧样本和；首帧清零，没有相机重投影、几何校验或独立样本计数通道。
7. Image 在当前帧读取这份样本和，除以 iFrame+1 得到均值，再依次做两次幂变换、增益、偏色和暗角，输出逐帧收敛的洞穴间接光。

#### 关键算法

1. 两个 Pass 的样本和协议。 Buffer A 每帧只生成一条随机路径，写 previousSum + sample；Image 读取当前帧 Buffer A 并除以 1+iFrame。这对应随机积分的跨帧累积与历史有效性的精确样本和，但 alpha 固定为 1，计数完全假定为帧号。只在 iFrame==0 重置，分辨率、相机或场景若改变而帧号不重置，历史就失效。

2. 分形距离步进及耗尽语义。 本例用SDF光线步进与几何缓冲骨架，每次 map 包含一次盒距离和 7 轮 mod/abs/max 切割。intersect 在距离小于 0.0001 或行程超过 16 时停止，最多 128 次；但若 128 步耗尽时 t<16，源码仍返回正距离并当作命中，而不是失败，这是可能产生伪表面的实现边界。主射线首次 miss 写天空，后续 miss 只结束路径；固定 4 段耗尽则保留已累计直接光。map 中的 w 和循环内 h 从未参与返回值，是遗留死变量。

3. 法线和三平面纹理的完整调用链。 calcNormal 用四面体四点差分，因此每个命中多调用 4 次 map。texcube 分别采样纹理的 yz/zx/xy 坐标，再按 n² 归一化混合，每个命中正好 3 次 iChannel1 采样，4 段全命中上限为 12 次。它只给 surfaceColor，不是 IBL 环境贴图。

4. 两条随机直接光查询。 本例把距离场方向可见度步进简化成二值硬可见性：太阳项仅在 N·L>0.00001 时最多走 80 步，随机天空项每个命中必走最多 80 步。阴影函数遇到表面或 12 单位外就停止；若 80 步耗尽且仍未越界，则返回 0，按遮挡处理。它没有面积光 PDF，也没有 MIS 权重。

5. 通量和方向采样不是完整 BSDF。 本例接入固定反弹随机路径积分与吞吐量更新，但 colorMask *= surfaceColor 后直接把顶点太阳/天空光乘入；下一方向以 50% 概率选余弦半球，或选 normalize(reflect)+0.2*uniformVector。源码没有 Lambert 的 1/π、镜面 NDF、几何项、Fresnel、roughness/metallic 材质参数、方向 PDF、50% 分支概率补偿、MIS 或 IBL 预过滤，因此名称中的 path tracing 表示随机多反弹控制流，不代表现代 PBR BSDF 完整实现。下一段直接令 ro=pos，未像阴影射线那样做 epsilon 偏移，命中阈值会使自相交稳定性依赖距离场误差和新方向。

6. 五点光柱是阴影驱动的经验积分。 主路径之后固定调用 5 次 shadow，在首段上均匀随机取样并累计太阳可见性，最后使用 pow(acc,2)。它没有密度场、步长权重、Beer 透射率、相函数或前后向散射，只是把“能看见太阳的相机段比例”转成雾光。最坏调用预算为：4 个命中段各 128+4+80+80=292 次 map，再加光柱 5*80=400 次，共 1568 次 map；太阳背光分支会减少最多 320 次。

7. 显示变换与线性边界。 Image 只采样当前 Buffer A 一次，先除帧数，再做 pow(0.4545) 和额外 pow(0.8) 的风格化分级。没有 tone mapping、自动曝光、sRGB 纹理解码声明或负值保护；最后减去偏色常量还可能产生负通道。这里也没有 BRDF LUT、预过滤环境或金属工作流。

#### 难点效果怎样形成

洞穴可信度来自四层叠加：7 层扭曲分形切割给出密集凹槽；三平面纹理把重复几何变成粗糙岩壁；太阳和随机天空可见性在最多 4 次反弹中形成强间接明暗；跨帧样本和让随机结果逐渐收敛。光柱则是独立的 5 点可见性近似，颜色分级和暗角把高亮入口压进深色构图。

删除主路径后的 5 次 shadow(pos,sunDir) 光柱循环，分形几何、表面直接光、多反弹间接光和时间收敛仍然保留，但洞口射入的尘雾光束消失；把反弹上限从 4 改为 1，则光柱仍在，深处由多跳形成的暖色回填和洞壁间接照明明显变暗。

**独特亮点**

分形洞穴可由 box SDF + mod 重复 + 多级 max/min 切割生成，几何密度很高但代码紧凑。；path tracing 累积可以很简单：buffer 保存颜色总和，display pass 用帧数归一化；适合教学 Monte Carlo 收敛。；直接光、天空半球采样、漫反射随机 bounce 和粗糙反射可以在几十行内组成可理解的 GI 示例。；在光照结果上叠加少量 shadow-driven volumetric samples，可以增强洞穴光柱，不必完整体积积分。；最终的 color grading 和 vignette 对暗洞穴观感影响很大，不能只看 raw radiance。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#791 Path traced GI / 多 buffer path traced GI 实验、#565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...、#218 Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader、#245 RiverScape / 水体峡湾 progressive path tracer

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

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区A(像素坐标, 当前帧):
    屏幕坐标 = (像素坐标 - 0.5 * 分辨率) / 分辨率.y
    世界相机 = f构建移动摇摆相机(时间, 鼠标); 球心 = f更新滚动球(时间, 世界相机)
    帧颜色 = 0; 平均首次距离 = 0
    最多循环 12 个像素样本:
        世界射线 = f像素抖动并转换到世界(屏幕坐标, 世界相机); 辐射量 = 0; 通量 = 1; 首次距离 = 1e8
        最多循环 3 次弹射:
            [1] 命中 = f合并最近命中(f解析球体求交(世界射线, 球心), f解析走廊求交(世界射线))
            如果 弹射索引 == 0: 首次距离 = 命中.距离; 平均首次距离 += 首次距离 / 12
            世界命中点 += 世界射线.方向 * 命中.距离
            如果 命中.距离 < 1e8:
                [2] 材质 = f程序方格材质(世界命中点, 命中.法线, 命中.物体编号, f噪声纹理)
                [3] 辐射量 += 材质.发光 * 通量; 通量 *= 材质.底色
                [4] 世界射线.方向 = f混合镜面与余弦半球(反射方向, 随机半球方向, 材质.粗糙度)
                世界命中点 += 1e-5 * 命中.法线
            如果 帧颜色.x > 1e5: 终止本样本弹射
        辐射量 *= 1 / (1 + 0.02 * 首次距离^2); 帧颜色 += 辐射量
        如果 辐射量.x > 1e5: 终止样本循环
    本帧样本 = (帧颜色 / 12, 平均首次距离)
    [5] 输出 = f线性混合(f读取上一帧缓冲区A(像素坐标), 本帧样本, 当前帧 < 2 ? 1 : 0.5)
函数 f图像输出(像素坐标):
    归一化坐标 = 像素坐标 / 分辨率
    [6] 景深色 = f二十五点深度聚合(f读取当前帧缓冲区A, 归一化坐标, 焦距3.5, 模糊范围2)
    [7] 泛光 = f八层噪声抖动mip聚合(f读取当前帧缓冲区A, f读取泛光噪声纹理)
    输出 = f伽马校正(f彩色边缘混合(景深色 + 泛光))
```

#### 逻辑梳理

1. Buffer A 先把以屏幕高度归一化的像素坐标变成世界射线，相机沿 Z 前进并摇摆，球体在相机前方 4 单位处左右滚动。
2. 每像素每帧最多发 12 条抖动主射线，每条固定最多 3 段。每段都同时求交球体和无前后端盖的走廊四壁，然后取较近者。
3. 球面先转到球心局部坐标，再用 cube mapping 选面；墙、顶和地面按法线选世界平面坐标。distField/distField2 在这些二维坐标上生成底色、发光 mask 和粗糙度。
4. 每次命中把 emissive*through 加入辐射量，再以底色衰减 throughput；下一方向在镜面反射与随机余弦半球之间按 roughness 混合。
5. 12 条路径平均成本帧 RGB，12 个第一段距离平均成 alpha。Buffer A 的 iChannel0 是自身上一帧；前两帧用当前值，之后每帧都做同像素 50/50 混合。
6. Image 的 iChannel0 以 mipmap 方式读 Buffer A，先用 alpha 距离做 25 点景深，再用 iChannel1 的第二张外部噪声纹理为 8 层 mip 泛光打散偏移。
7. 泛光加回后，画面边缘混入 col.yzx形成彩色暗角，最后用 pow(color, 1/2.2) 输出。

#### 关键算法

下文第 3、4 项把固定反弹随机路径积分与吞吐量更新实现为 12 条三段风格化反射路径，第 5 项则采用随机积分的跨帧累积与历史有效性中的无重投影固定权重 EMA。

1. 解析球/走廊求交把几何成本固定在两个候选。 本例复用「解析射线基元求交与最近命中」的最近命中协议。sphereIntersect 以 h=b*b-c 判断球根，b=dot(ro-center,rd)、c=|ro-center|^2-radius^2；b>0 或 h<0 返回 1e8，否则取近根 -b-sqrt(h)。boxIntersect 分别求 X/Y 两组平面，Z 方向尺寸是 1e8，因此实际是无端盖走廊。正常路径是 12*3=36 次 intersect，即 36 次球求交和 36 次盒求交；只有两个 >1e5 的极端颜色守卫可提前停止。boxNrm 是 intersect 写、getNorm 读的全局副作用，不能把两者乱序。

2. 发光面板是命中后计算的程序材质，不是额外几何。 球体局部点经旋转和 cubeMap 得到面 UV，走廊则从 xy/yz/xz 中按墙面选择。distField2 分格并以距离 d 生成边框，distField 生成随机旋转条纹；两者输出的 cell id 继续驱动颜色、闪烁发光和 roughness。hash21 真实读取 Buffer A iChannel1 的 nearest/repeat 噪声纹理：球材质最多 7 次，墙体分支最多 8 次，因此全部 36 段命中时最坏为 288 次该纹理读取。图案尺度越大，格子越密，但 sf=1/resolution.y 的边界平滑仍只是近似像素宽度。

3. 路径能量是简化的 emission/throughput 递推。 每次命中执行 sCol += emissive*through; through *= oCol：emissive 是当前表面发光，through 是之前表面底色的连乘，oCol 是本表面底色。每像素每帧 12 个样本，每个最多 3 bounce，最终等权除以 12；没有 Russian roulette，也没有 BRDF、余弦项和 PDF 的显式除法。因此它是为观感调出的伪路径积分，不是无偏估计。每个样本最后还乘 1/(1+0.02*fogD^2)，这只是按第一次距离做的艺术化衰减。

4. 粗糙反射是方向插值，不是微表面采样。 源码以 rd = normalize(mix(reflect(rd,sn), cosDir(0.,sn), rough)) 生成下一段，rough 由 cell 哈希和世界点哈希调制，大致从 0.025 向 0.3 增大。越小越接近清晰镜面，越大越接近随机半球并增加噪声。若插值后落入表面，dot(rd,sn)<0 会翻转它；起点沿法线偏移 1e-5避免自交。循环固定三轮，未命中时源码也没有立即 break，只是跳过材质分支。cosDir 的 seed 形参没有使用；cam、col、外层 emissive、retVal、gT、sRnd 以及 sBoxS 也都不参与最终输出。

5. Buffer A 是固定权重的同像素反馈，不会随帧数收敛为全历史平均。 fragColor = mix(preCol, current, blend) 在 iFrame<2 时以 blend=1 直接重置为当前帧，之后始终是 0.5；RGB 和 alpha 深度都以相同权重混合。它没有运动矢量、世界点验证或相机重投影，而相机、球和发光格又都持续运动，所以它是短记忆指数平滑，拖影是必然代价。把当前帧权重降到 0.1 会更平滑，但运动残影会明显变长。

6. 景深先读一次 alpha，再固定聚合 25 个 RGB 样本。 l=abs(depth-focD-coc)-coc、dof=clamp(l/coc,0,1)，其中 focD=3.5 是焦点距离，coc=2 控制清晰深度带，dof 控制 5x5 样本的偏移。因此 DpthFld 实际读 26 次 Buffer A，不是 25 次。偏移分母写死为 vec2(800,450)，分辨率改变时模糊像素半径不会保持一致。

7. 硬件泛光使用噪声偏移和显式 mip 层近似大半径模糊。 8 轮中每轮读 1 次 Image iChannel1 噪声和 1 次 Buffer A，LOD 为 i/2，权重每轮乘 0.7071。Image 的完整成本是 34 次 Buffer A 读取（景深26 + 泛光8）与 8 次外部噪声读取，共42 次纹理读取。降低 mip 增量会使光晕更窄更细，提高则更宽但更容易丢失局部结构。Buffer A 的哈希噪声与 Image 的泛光噪声是两张不同的本地纹理，两者都被真实读取。

#### 难点效果怎样形成

彩色走廊不是由 bloom 直接“画亮”：解析几何先保证 36 段射线便宜命中，程序方格在命中表面上给出 emission/albedo/roughness，三段 throughput 让镜面与间接发光出现在球体和走廊中，50/50 反馈压低 Monte Carlo 闪烁，最后 DOF 和 mip bloom 才增加镜头感。这里的“GI”是简化多段发光命中，没有物理 BRDF/PDF 或 Russian roulette。

删除第二、第三段反弹并在首次命中后结束路径，球体和墙面的发光方格仍会直接可见，但由 sCol += emissive*through 传播到后续表面的彩色反射与间接照明会消失；关闭 Image 的八级 mip bloom 只会收紧亮区光晕，不会删除 Buffer A 已算出的发光和反射。

可执行删层验证是把 sCol += emissive*through 改为只在 i==0 时累加：球和走廊的程序方格、几何轮廓与第一次直接发光仍在，但反射中看到的后续发光格和彩色间接层会消失。另一个对照是注释 Image 的 HARDWARE_BLOOM：Buffer A 中的彩色传播、反射和时域拖影完全保留，只有亮格周围的宽光晕消失，这能明确区分路径贡献与后期泛光。

**独特亮点**

简单场景可以用解析求交替代 SDF march，把预算留给多采样和多 bounce。；emissive 面板不一定要是真几何，程序化图案也能作为光源参与路径累积。；通过 throughput *= surfaceColor 可以模拟彩色反射对后续 bounce 的染色。；alpha 通道存线性距离，后处理阶段就能做景深。；用上一帧 buffer 混合能降低路径追踪噪声，但运动画面会产生拖影。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#672 Traced Tunnel / 粗糙反射方形隧道 shader、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#791 Path traced GI / 多 buffer path traced GI 实验、#411 More spheres / 简单但完整的彩球 path tracer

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

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::球面叶序邻格器官生成

函数 f莲座模型(局部点, 材质编号, 莲座参数):
    包围距离 = f长度(局部点) - 莲座参数.包围半径; 如果 包围距离 > 0.002: 返回 包围距离
    球面角 = (f方位角(局部点.xz), f仰角(局部点.y, f长度(局部点.xz)))
    [1] 叶序矩阵 = f旋转缩放矩阵(整数方向=(5, 8), 纬向拉伸=莲座参数.拉伸)
    最近日志 = 空模型
    对 邻格偏移 属于 3×3 邻域:
        [2] 单叶数据 = f叶序格定位(球面角, 邻格偏移, 叶序矩阵, 莲座参数.纬度范围)
        叶片点 = f按经纬角旋转(局部点, 单叶数据.角位置)
        单叶模型 = f构造叶片距离与属性(叶片点, 单叶数据, 莲座参数)
        最近日志 = f选择较近模型(最近日志, 单叶模型)
    返回 f写入材质编号(最近日志, 材质编号)

函数 f场景距离(世界点):
    上界距离 = 世界点.y - 0.7; 如果 上界距离 > 0.002: 返回 上界距离
    [3] 三组模型 = f莲座模型(三套平移旋转后的世界点, 编号=(1,2,3), 三套莲座参数)
    返回 f选择最近模型(三组模型)

函数 f缓冲区A(像素坐标, 帧号, 时间):
    [4] 相机射线 = f构造抖动与散景射线(像素坐标, 时间散列, 光圈半径=0.02)
    路径颜色 = 0; 路径通量 = 1
    对 反弹序号 从 0 到 3:
        命中 = f光线步进(相机射线, f场景距离, 最多150步, 阈值0.001, 最远15)
        如果 命中为天空: f累加天空与太阳(路径颜色, 路径通量); 结束循环
        [5] 表面色 = f叶片材质(命中.叶片属性, 两次三维沃罗诺伊, 七层分形噪声)
        路径通量 *= 表面色; 法线 = f四面体差分法线(命中点, f场景距离, 4次采样)
        太阳采样方向 = f太阳锥内采样(命中点, 锥宽=0.005); 阴影射线 = (命中点 + 法线 * 0.01, 太阳采样方向)
        [6] 如果 f点积(法线, 太阳采样方向) > 0 且 f光线步进(阴影射线, 最多150步, 最远5).天空: f累加直射光()
        相机射线 = f余弦半球漫反射射线(命中点, 法线, 新散列)
    返回 f雾化并缩放(路径颜色, 首次命中距离)

函数 f缓冲区B(像素坐标, 当前缓冲区A, 上一帧缓冲区B):
    [7] 返回 f精确读取(当前缓冲区A, 像素坐标) + f精确读取(上一帧缓冲区B, 像素坐标)

函数 f图像输出(像素坐标, 当前缓冲区B, 帧号):
    平均颜色 = f精确读取(当前缓冲区B, 像素坐标).rgb / (帧号 + 1)
    [8] 返回 f电影色调映射(f伽马校正(f增益抬升与亮度混合(2 * 平均颜色)))
```

#### 逻辑梳理

1. Common 只保留两个注释掉的预览宏，不生产数据；真正的几何、采样和路径追踪都在无输入通道的 Buffer A 中完成。
2. 每次场景查询先把空间点转成球面经纬角，再用固定的 (5, 8) 叶序基定位附近 3×3 格；每格生成一片带生长时间的叶子，并保留距离最小的叶片及其局部属性。
3. 三套不同平移、旋转、尺度、宽度和厚度参数的莲座通过最近距离合并，材质编号 1/2/3 同时记录命中属于哪一种多肉。
4. Buffer A 每帧、每像素只生成一个带亚像素抖动和光圈偏移的随机样本；路径最多四次反弹，每次先 march，再按叶片属性着色、测试太阳可见性并发射下一条漫反射射线。
5. 单次表面着色用两次三维 Voronoi 和七层 fBM 形成斑点、粉霜、边缘染色；法线来自四次距离场采样，因此细密花纹只改颜色，不改叶片轮廓。
6. Buffer B 的通道 0 读取当前帧 Buffer A，通道 1 自反馈读取上一帧 Buffer B，把新样本加到历史总和；这一步是求和累积，不是流体反馈或运动拖影。
7. Image 读取当前累计和，除以 iFrame+1 得到均值，再做亮度混合、lift/gain/gamma、显示伽马和 ACES，最终形成柔和、低噪声的微距摄影观感。

#### 关键算法

1. 用整数方向建立叶序格。 这一布局复用球面叶序邻格器官生成。calcPhyllotaxis() 取 cc=(5,8)，令旋转角 a=atan(5/8)、格尺度 s=2π/sqrt(5²+8²)，再组合旋转矩阵与 1/s 缩放。输入是球面角坐标，输出是把斜向叶序带拉直后的二维格坐标；mBloom() 还对第二轴乘 spec.stretch，所以拉伸增大时纬向叶片间距和莲座密度一起变化。这是离散叶片布局，不是连续植物生长方程。

2. 邻格定位同时产生生长参数。 calcCellData() 先用 round(worldToGrid*cell)+offset 找候选格心，再把纬度钳在 spec.minmax 内并重新吸附到格点，最后计算 t=1-(cell.y-min)/(max-min)。mBloom() 对九个邻格各调用一次 leaf()；单次完整 map() 在三组包围球都通过时最多评估 3×9=27 片叶。leaf() 把候选点旋到叶片局部空间，用球面切片 slice、两组楔形场 wedge/wedge2、厚度、尖锐度和 smooth min/max 得到距离，同时输出 uv/cellt/edge/point 给材质。角坐标映射、非均匀参数化和平滑组合使它更准确地属于为追踪设计的距离估计，而不是处处严格的欧氏 SDF。

3. 包围体和最近模型协议。 map() 先用 p.y-0.7 做全局提前返回，再依次查询三组 mBloom()；每组内部又先计算 length(p)-boundSize，离莲座较远时完全跳过九片叶。通过包围体后，opU() 以 Model.d 选最近项，并连同局部叶片属性整体复制，避免距离来自一片叶、材质却来自另一片叶。三个模型的位移与 BloomSpec 不同，因而共享同一叶片骨架仍能形成大莲座、细长叶簇和前景小莲座。

4. 每帧一个独立摄影样本。 Buffer A 用 hash22(uv*200+iTime*0.01) 生成亚像素抖动，用另一组散列经 bokeh() 生成半径 0.02 的光圈偏移；相机原点变了而焦向仍由目标点建立，因此不同帧既抗锯齿也采样景深。预览宏未启用时最多四次反弹；随机数包含 iTime，所以 Buffer B 能收到不同样本。若相机、分辨率或参数在累积期间改变，历史和当前样本不再属于同一积分，源码没有重置机制。

5. 结构属性驱动程序材质。 shade() 每次命中调用 voronoi3() 两次，每次遍历 3×3×3=27 个候选，共 54 个 Voronoi 候选；每个候选的 hash33() 又调用三次 hash31()。七层 fbm() 加一次独立 noise31()，共执行八次三维格点噪声，每次重建八个格点，因此一次完整 shade() 总计触发 54×3+8×8=226 次 hash31()。这里复用了离散 Voronoi 邻域搜索和多频信号叠加的骨架，但本例把结果与 edge、slice、cellt、uv 和材质编号结合：噪声负责粉霜与斑点，叶片属性负责这些颜色只出现在边缘、尖端或特定生长阶段。

6. 距离步进、法线和直接光。 主追踪复用SDF 光线步进与几何缓冲：每条射线最多 150 次 map()，距离小于 0.001 命中，累计长度达到主射线 15 或阴影射线 5 时标记天空。每个非天空反弹还用四面体方向执行四次 map() 求法线，并且只在 dot(n,l)>0 时发射太阳阴影射线。四次反弹的最坏调用链是四条主射线、四条阴影射线和四次法线，即最多 8×150+4×4=1216 次 map()；包围体和提前遇天通常会显著降低实际值。由于场是距离估计而 march 使用完整返回值，极端叶片参数可能破坏安全步长；循环耗尽时源码也没有把结果显式改成天空，这是它的数值边界。

7. Buffer B 保存累计和。 这条反馈符合反馈状态生命周期的“读取旧状态并写回”协议，但更新式仅为 S_n=S_{n-1}+C_n。通道 0 是当前帧 Buffer A 样本，通道 1 是上一帧自身，每像素固定两次 texelFetch；Image 再用 S_n/(iFrame+1) 求算术均值。它没有显式首帧清零或场景变化重置，依赖运行环境初始化与静态场景假设。

8. 显示变换只处理已经收敛的辐射值。 Image 每像素一次读取累计纹理，先乘 2，再向亮度值混合 25%，随后执行 lift/gain/gamma、pow(1/2.2) 近似显示伽马和 ACES 拟合。它不改变几何、反弹或采样概率，只压缩高亮并统一综合色调；因此低帧噪声不能靠 ACES 真正消除，只会被色调映射重新分布。

#### 难点效果怎样形成

- 莲座轮廓 = 球面叶序格 + 九邻格检索 + 单叶局部距离估计。 去掉 calcPhyllotaxis() 而直接把经纬角当规则网格，叶片会排成明显纬线；只保留中心格则候选叶片会在格界处突然切换，轮廓出现缺口。
- 单叶识别度 = slice 弯曲面 + 双楔形宽度 + 厚度 + pointy 混合。 把 leaf() 替换成椭球后，三团植物的位置仍在，但叶片会变成均匀颗粒，尖端、上卷和肉质边缘全部消失。
- 表皮层次 = 叶片结构属性 + Voronoi 斑点 + fBM 粉霜。 删除两次 Voronoi 只会消除细胞状斑点和边缘颗粒，莲座几何与大色块仍保留；删除 edge/cellt/uv 门控则噪声铺满整片叶，失去“边缘染色”和生长阶段差异。
- 摄影感 = 多次随机路径 + 光圈偏移 + 时间均值 + 后期映射。 关闭 Buffer B 自反馈后，几何、材质和直接光仍在，但每帧只显示一个高噪声样本；将光圈半径改为 0 会保留路径收敛和抗锯齿，却失去前后景散焦。
- 算法边界。 这里没有网格、骨骼或植物学模拟；它用角坐标邻域生成隐式叶片，再用近似距离追踪。所谓路径追踪也以固定太阳采样、漫反射反弹和经验后期为主，不等同完整生产级 BSDF/多重重要性采样器。

**独特亮点**

phyllotaxis 不必显式生成 mesh，角坐标 cell + 邻域遍历就能在 SDF 中排布叶片。；把“叶片几何参数”和“植物整体布局参数”分成 leaf 与 BloomSpec，便于生成多个品种。；Voronoi + fbm 适合做多肉叶片的斑点、粉霜、边缘染色。；用独立 buffer 累积路径追踪样本，再由 image pass 做摄影调色，是静态高质量 shader 的通用结构。；bokeh jitter 直接扰动相机原点，可以低成本制造景深。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#791 Path traced GI / 多 buffer path traced GI 实验、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...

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

#### 整体流程伪代码

```text
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区A(像素地址, 上一帧缓冲A通道2, 键盘通道3, 鼠标):
    上一状态 = f读取地址纹理(上一帧缓冲A通道2, 地址0到8)
    如果 帧号 < 10: 上一状态 = f初始化相机与激光射线()
    [1] 当前状态 = f按WASDQR鼠标更新相机速度姿态与移动标志(上一状态)
    如果 N键按下: 当前状态.激光射线 = f从相机生成激光射线(当前状态)
    f写地址纹理(当前缓冲A, 当前状态与上一帧相机鼠标)
函数 f解析最近事件(射线, 距离范围): [2] 返回 f比较平面方盒三球与指数体积事件的最近命中(射线, 距离范围)
函数 f追踪激光(当前缓冲A):
    波长 = f均匀随机(420, 750); 折射率 = f色散律(波长); 光谱通量 = f黑体乘XYZ响应(6000, 波长)
    激光射线 = f读取当前缓冲A的激光射线()
    对 路段号 从 0 到 7:
        路径端点[路段号] = 激光射线.起点
        事件 = f解析最近事件(激光射线, (0.001, 500))
        如果 事件.材质编号 <= 0: 激光射线.起点 = 事件.位置; 结束循环
        f按反射折射或体积散射更新路径(事件, 折射率, 激光射线)
    f记录激光路径尾点(路径端点, 激光射线.起点)
函数 f相机路径样本(像素, 激光路径, 光谱通量):
    相机射线 = f生成当前缓冲A相机射线(像素); 辐射 = 0; 通量 = 光谱通量
    对 反弹号 从 0 到 4:
        相机事件 = f解析最近事件(相机射线, (0.001, 500))
        [3] 激光段 = f按段长除以段间距加权选择(相机事件.射线段, 激光路径)
        连接点对 = f逆平方重要性采样两条线段(相机事件.射线段, 激光段)
        如果 f解析最近事件(连接射线, (0.001, 连接长度)).距离 >= 连接长度: 辐射 += 通量 / f保护距离(连接长度)
        f按材质处理事件并更新射线介质状态与通量(相机事件)
    返回 (辐射, 1)
函数 f缓冲区B(像素, 当前缓冲A通道2, 上一帧缓冲B通道0):
    f初始化随机数(像素, 帧号); f追踪激光(当前缓冲A通道2)
    当前三样本 = f求和(f三次调用相机路径样本(像素))
    [4] 累积 = f读取上一帧缓冲B通道0(像素) * (相机移动 ? 0.25 : 1) + f截断异常值(当前三样本)
    输出当前缓冲B = 累积
函数 f图像输出(像素, 当前缓冲B通道0):
    累积 = f读取当前缓冲B通道0(像素)
    [5] 输出颜色 = f颜色分级(fXYZ转sRGB(0.03 * 累积.rgb / 累积.a))
```

#### 逻辑梳理

1. Buffer A 把自己的上一帧通过 iChannel2 读回，并从 keyboard iChannel3、鼠标和时间更新地址 0 到 8 的相机位置/姿态/速度、上一帧相机鼠标及激光起点方向；Buffer B 随后读取的是当前帧 Buffer A。
2. 前 10 帧强制初始化控制状态；WASD 推动相机，Q/E 滚转，鼠标改姿态，N 把激光设到当前相机附近，R 或相机变化把 CamP.w 的移动标志置 1。
3. Buffer B 每像素随机选择 420–750 nm 波长，由波长同时得到 XYZ 光谱通量和折射率；从 Buffer A 的激光射线出发，最多走 8 次解析命中，命中平面/透明方盒/三球/随机体积事件后更新方向，未命中即停。
4. 同一波长下每像素生成 3 条相机样本，每条固定执行 5 个路径顶点；每个顶点都从已生成的激光路段中选一段、在两段上选连接点，并再发一条有限长度可见性射线。
5. 相机与激光的所有几何都在世界空间；worldhit 每次固定比较 1 平面、1 方盒、3 球和 1 次指数自由程体积事件，透明对象 ID 3 用波长相关 IOR 折射或全反射，ID 4 改为均匀球面散射。
6. Buffer B 的 iChannel0 是上一帧自身：静止时保存精确 RGB/alpha 和并加 3 个新样本；相机移动或 R 键时只把历史乘 0.25，并非清零。Image 读取当前帧 Buffer B，除以 alpha 样本权重后做 XYZ 到 sRGB、色调和伽马映射。
7. 元数据还给 Buffer B 声明 cubemap iChannel1 和 keyboard iChannel3，给 Image 声明 Buffer A iChannel2，但活动源码都未读取它们；最终画面完全来自程序解析几何、体积随机事件、反馈累积和显示变换。

#### 关键算法

1. 地址纹理控制器与历史有效性。 Buffer A 把一行 texel 当结构体：0–3 是当前相机状态，4–6 是上一帧相机/鼠标，7–8 是激光射线。它读取上一帧自身、写当前帧状态，Buffer B 再通过同帧通道读取。移动标志只比较姿态变化和速度，并允许 R 强制置位；Buffer B 对历史乘 0.25。这里接入公共逻辑：随机积分的跨帧累积与历史有效性，但本例是“静止时样本和、运动时衰减样本和”的混合协议，没有重投影，也没有彻底重置。

2. 解析几何与随机体积事件竞争最近距离。 worldhit 不是 raymarch：它依次做平面、方盒、3 个球的闭式求交，再从 -log(rand())/0.001 采样一次自由程，取距离范围内最近者。一次调用固定有 6 个候选测试。traceLaser 最多 8 次 worldhit；3 个相机样本各有 5*(主路径1次+连接可见性1次)=10 次，所以每像素每帧最多 38 次 worldhit，即 228 个几何/体积候选测试。Common 中的 MAX_STEPS=90、MIN_DIST 不参与这条解析链路。

3. 激光段选择与双向连接。 importanceSamplePath 先为每段累计 段长/两段最近距离，并按累计分数选段；随后 importanceSampleSegmentPoint 用反正切变换，让段上点按相对另一点的逆平方距离重要性分布。每个相机顶点还要做一次段对段最近点求解和一次可见性 worldhit；当 cpath=8 时，每个顶点最多 9 次最近线段对计算，3×5 个顶点最多 135 次。连接贡献源码只加 att/(td+1e-10)，没有除以选段/选点 PDF，也没有 BSDF、相位函数或几何项的完整配对，因此是面向细激光的启发式双向估计，不是无偏 BDPT。

4. 固定深度路径与跨帧累积。 相机路径接入公共逻辑：固定反弹随机路径积分与吞吐量更新，本例每样本固定 5 次且没有 miss 早停：表面 ID 1 以粗糙法线反射，透明 ID 3 在 inside=±1 间切换并按 ior^(-inside) 折射，失败则全反射，体积 ID 4 均匀改向。getMaterial 对所有 ID 都返回白色、零发光和粗糙度 0.3，所以通量颜色不随材质衰减，主要贡献来自激光光谱初值与连接距离。Buffer B 每帧加 3 个 alpha=1 样本；静止时 Image 的 rgb/a 是全历史均值，运动时 0.25 衰减形成有限记忆平均。

5. 单波长到显示颜色。 每像素每帧只抽一个波长，DispersionLaw=A+B/λ² 让短波获得更高 IOR，BlackBody(6000,λ)*WavelengthToXYZLinear(λ) 给出 XYZ 通量；多帧积累后才覆盖可见谱。Image 用 0.03*acc.rgb/acc.a 恢复均值，再经 XYZtosRGB 和非线性 ColorGrade 压入显示范围。因此短时间截图呈现彩色颗粒，长期才合成连续的彩虹折射。

#### 难点效果怎样形成

第一层是波长路径：同一个随机波长同时控制折射率和 XYZ 能量，色散发生在几何路径中；第二层是光源侧路径，traceLaser 先保存穿过玻璃和体积的细光路；第三层是相机侧连接，5 个路径顶点都尝试连到更可能接近自己的激光段；第四层是时间累积，单帧稀疏连接在静止画面中逐渐变成可见光柱和焦散；最后的 XYZ 转换与色调映射只负责显示。

可验证删层：删除 connectPath(res,col,att) 后，Buffer A 控制、激光路径追踪、相机的反射/折射/体积随机游走、反馈 alpha 累积和 Image 色调映射都会继续运行；由于材质发光全为零、processHit 只改路径和通量，活动代码几乎不再向 col 加入能量，激光柱、焦散和彩色散射贡献会消失，输出趋近黑色。这直接验证真正成像项是双向连接，不是 cubemap 或普通表面着色。

源码还有几个会影响稳定性的实现边界。traceLaser 若完整走满 8 次，循环后写的是 path[9]，而段选择会读取到未明确写入的 path[8]；若首段就 miss，cpath=0，选段函数没有候选也没有兜底。平行线段使 1-d1d2² 接近零、相交线段使权重除以近零距离，都缺少保护。相机 5 段也不检查 res.id<=0 就调用 processHit，未命中时法线可能未初始化。注释中的重投影整段停用，cubemap 与若干 Common 求交/光照常量也是死代码；这些边界说明它更适合研究采样思想，而非直接当作稳健生产渲染器。

**独特亮点**

对细激光这类低概率光源，缓存光源路径比盲目从相机路径采样更有效。；路径段重要性可结合段长度和到相机路径的距离来估算。；光谱转 RGB 能让折射/色散在路径追踪里自然出现。；控制器 buffer 与累积 buffer 分离，适合长期采样和交互相机。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#565 Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学...、#985 Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr...、#259 Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader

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

#### 整体流程伪代码

```text
引用 公共逻辑::随机积分的跨帧累积与历史有效性

函数 f查询肖像场(世界点):
    墙距离 = -世界点.z
    如果 abs(墙距离) < 0.01:
        墙距离 -= f重复纹理采样(世界点.xy * 0.125) * 0.0025
        墙距离 -= f重复纹理采样(世界点.xy * 0.25) * 0.0025
    多面体距离 = 正无穷
    如果 世界点位于肖像包围区:
        [1] 多面体距离 = f合并6个二十面体5个十二面体5个八面体(世界点, 硬编码位姿)
    返回 min(墙距离, 多面体距离)

函数 f球面追踪(起点, 方向, 命中阈值):
    距离 = 0
    循环 100 次:
        场值 = f查询肖像场(起点 + 方向 * 距离)
        距离 += 场值
        如果 abs(场值) < 命中阈值: 退出
    如果 abs(场值) >= 命中阈值: 返回 未命中, 场值
    命中点 = 起点 + 方向 * 距离
    [2] 法线 = f用中心值与三个正向偏移场值求梯度(命中点, 命中阈值)
    返回 命中, 命中点, 法线

函数 f生成单帧路径样本(相机射线, 随机状态):
    吞吐 = (1,1,1); 直接光 = (0,0,0)
    循环 最多5次反弹:
        命中 = f球面追踪(相机射线, 0.001)
        如果 命中:
            新方向 = f按法线余弦偏置采样半球()
            太阳方向 = f在锥内采样面积光方向()
            如果 法线朝向太阳 且 f球面追踪(阴影射线, 0.01)未命中:
                直接光 += 吞吐 * 余弦项 * (1,0,0)
            更新随机状态与相机射线
        否则如果 abs(末次场值) > 0.1: 返回 直接光 + f离散天空通道(方向)
        否则: 退出
    [3] 返回 无效样本

函数 f更新反馈Buffer(像素, 上一帧状态, 鼠标):
    抖动射线 = f像素抗锯齿与椭圆光圈景深射线(像素, 随机状态)
    当前样本 = f生成单帧路径样本(抖动射线, 随机状态)
    如果 鼠标按下: 上一帧状态 = (0,0,0,0)
    如果 当前样本有效:
        [4] 新状态 = 上一帧状态 + (当前样本.rgb, 1)
    否则: 新状态 = 上一帧状态
    返回 新状态

函数 f显示累积肖像(Buffer状态, 像素):
    线性均值 = Buffer状态.rgb / Buffer状态.a
    [5] 灰度 = dot(线性均值, normalize_sum(1.5, 0.2, 0.2))
    灰度 *= f暗角(像素)
    灰度 = f曝光指数映射Gamma与黑位提升(灰度)
    灰度 *= f右下角SDF标志遮罩(像素)
    返回 灰度
```

#### 逻辑梳理

1. shader.json 定义 Common、可自反馈的 Buffer A 和 Image；Buffer A 的 iChannel1 是 mipmap+repeat 的噪声纹理，iChannel0 是上一帧自身，Image 只读当前累积 Buffer。
2. 场景把 6 个二十面体、5 个十二面体、5 个八面体的硬编码位置、尺寸和两轴旋转，与 z=0 灰泥墙取并集；多面体只在 -2<x<6.5, |y|<5 内求值。
3. 每帧每像素只生成一个路径样本：先做亚像素 jitter 和椭圆光圈 DOF，再最多反弹 5 次；每个表面反弹还可能发出一条面积太阳阴影射线。
4. trace5 每条射线最多推进 100 次，以 abs(k)<EPS 命中；没有独立最远距离，未收敛时由末次 k 区分天空返回和无效样本。
5. 有效样本 RGB 与 alpha 计数直接加到上一帧；无效样本不增加计数，鼠标按下清零。相机和场景本身固定，因此同像素历史才可渐进收敛。
6. Image 用 alpha 除出算术均值，再把 RGB 三个离散光照类别按 1.5:0.2:0.2 合成灰度，最后叠加摄影式暗角、曝光、gamma、黑位和 logo。

#### 关键算法

1. 硬编码多面体是肖像数据。 primTransform 先减位置，再旋转 xy 和 yz；三种距离函数分别近似正二十、十二和八面体。一次 scene 最多执行 16 个多面体查询，数组参数不是通用拟合结果，而是离线手工/优化得到的特定肖像布局。

2. trace5 同时承担可见命中和阴影可见性。 主射线阈值是 0.001，阴影射线阈值是 0.01，两者都最多 100 轮。命中法线额外调用 4 次 scene：一次中心值和三次正轴偏移；这种前向梯度比六点中心差分便宜，但会有方向偏差。

3. 一帧是一个最多五反弹的随机估计。 trace2 在每次命中后按法线采样新方向，并对锥形太阳做一次显式可见性测试。最多可调用 5 次主 trace5 和 5 次阴影 trace5；代码中的 accum 始终为 (1)，没有材质衰减或 Russian roulette，五次仍未逃逸就返回 (-1) 并丢弃该样本。

4. Buffer 保存精确样本和与计数。 该协议对应随机积分的跨帧累积与历史有效性的 sum/count 分支：RGB 是样本和，alpha 是有效样本数，Image 必须且只需除一次。重置条件只有鼠标按下；若后来让相机、分辨率或几何随时间变化，现有同像素历史会失效并产生拖影。

5. RGB 是光照类别而非最终彩色材质。 sunColor=(1,0,0) 把直射写入红通道，sky 用阶跃测试把顶光写入绿、侧光写入蓝。Image 用归一化权重约 (0.789,0.105,0.105) 压成单色，红通道因此主导人物轮廓。

#### 难点效果怎样形成

- 肖像可辨识度首先来自 16 个多面体遮挡面积光后投到墙上的阴影，不来自输入照片。删除所有 primitive 只保留墙面，仍有灰泥和摄影后期，但人脸结构完全消失。
- 软阴影由锥内太阳采样和跨帧样本和共同收敛。把 sunSize 替换为零并固定太阳方向，阴影会更硬且更快稳定，肖像从柔和摄影变成锐利拼块。
- 灰泥质感只在 abs(-p.z)<0.01 时采两次纹理，避免每个远离墙面的场查询都付费。关闭这两次采样不改变人物阴影布局，只会让背景变成理想平面。
- 景深使用 vec2(1,2)*0.1 的椭圆光圈。去掉 bokehJitter 后几何边缘更清楚，模糊层次减少，但跨帧抗锯齿 jitter 和软阴影噪声仍存在。
- 关闭 Image 的暗角、曝光、gamma 与黑位后仍能看到由阴影编码的人脸，只是失去灰泥照片的明暗压缩和角落聚焦，这验证了主体机制位于 Buffer A。

**独特亮点**

用少量 SDF primitive 的位置/旋转/大小数组编码复杂视觉目标，比直接画图更适合 4k/exegfx 场景。；把多个光照方向或采样类别暂存在 RGB 通道，最终 pass 再按权重合成目标单色画面。；Buffer feedback 可用于渐进式 path tracing：每帧只加一个有抖动的低成本样本，长时间积累后得到柔和阴影。；墙面只需要非常弱的纹理扰动，就能让纯灰背景获得真实材料感。；最终灰度合成、暗角和黑位提升对“墙面肖像”观感很关键，可作为类似视觉的后处理模板。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#268 You Are Here / 程序化沙发静物场景、#791 Path traced GI / 多 buffer path traced GI 实验、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#245 RiverScape / 水体峡湾 progressive path tracer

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

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::规则网格DDA与体素边界遍历
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
函数 f主图像(像素坐标, 分辨率, 当前时间):
    屏幕坐标 = f换算到纵横比校正的负一到一坐标(像素坐标)
    像素颜色 = (0,0,0)
    循环 样本编号 = 0..7:
        [1] 样本时间 = 当前时间 + 样本编号 / (8 * 60)
        随机对 = f二维哈希(样本编号, 样本时间, 屏幕坐标)
        抖动坐标 = 屏幕坐标 + 随机对 / (0.5 * 分辨率)
        相机射线 = f构造运动相机射线(抖动坐标, 样本时间)
        相机射线 = f加入镜头孔径与焦距(相机射线, 随机对, 0.25, 17)
        [2] 路径颜色, 命中 = f场景求交(相机射线, 最大单元步数=20)
        反弹随机对 = f更新二维哈希(随机对, 样本时间)
        循环 3 次后续反弹:
            如果 命中.材质 != 背景:
                [3] 新方向 = f余弦加权半球方向(命中.法线, 反弹随机对)
                相机射线 = (命中.位置 + 0.001 * 新方向, 新方向)
                反弹随机对 = f更新反弹哈希(反弹随机对, 样本时间, 反弹编号)
                路径颜色 *= f场景求交(相机射线, 最大单元步数=2).颜色
        [4] 如果 最终材质 == 背景: 像素颜色 += f平方根(f钳制(路径颜色, 0, 1))
    [5] 输出颜色 = (像素颜色 / 8, 1)
    返回 输出颜色
函数 f场景求交(射线, 最大单元步数):
    最近命中 = f解析平面求交(射线, 高度=0, 最大距离=180)
    [6] DDA状态 = f初始化规则网格DDA(射线, 单元尺寸=8)
    最多循环 最大单元步数 次:
        如果 已命中球 或 f水平距离超出当前最近命中(DDA状态, 最近命中): 结束循环
        单元偏移 = f单元稳定哈希偏移(DDA状态.单元)
        [7] 候选甲 = f解析球体求交(射线, f运动球心(DDA状态.单元, -单元偏移, 样本时间), 半径=1)
        候选乙 = f解析球体求交(射线, f静态球心(DDA状态.单元, 单元偏移), 半径=1)
        最近命中 = f合并最近命中(最近命中, 候选甲, 候选乙)
        DDA状态 = f跨越最近网格面(DDA状态)
    返回 最近命中的颜色、位置、法线、距离与材质
```

#### 逻辑梳理

1. 这是单一 Image Pass，没有 Buffer、外部纹理或前后帧依赖；每帧独立计算 8 个样本并立刻平均。
2. 第 j 个样本使用 iTime+j/(8×60)，覆盖约 14.6 ms 的向前时间区间；同一随机对同时参与像素抖动和镜头孔径偏移，构成抗锯齿、景深和分层运动模糊。
3. 首段 trace 先求地面，再沿 8 单位规则网格最多走 20 个 cell；每个 cell 测一个下落球和一个静态球，返回世界空间交点、法线、材质和颜色。
4. 若命中地面或球体，路径最多再做 3 次余弦加权半球反弹；递归段每次只允许遍历 2 个 cell，起点沿新方向偏移 0.001。
5. 路径颜色是每段表面色/天空色的连乘。只有最终抵达背景的路径才加入像素和；仍停在表面的固定深度路径被丢弃，没有 Russian roulette 或终端补偿。
6. 每条路径先钳位再开方，8 条显示空间样本平均后直接输出，因此观众看到彩球、柔和间接色、景深和运动模糊，也会看到固定低样本噪声。

#### 关键算法

下文第 2 至 4 项把固定反弹随机路径积分与吞吐量更新改成每帧 8 条、每条最多 4 次求交且只接纳最终逃逸路径的单帧版本；它没有跨帧历史。

本节事实核对自本地 image.glsl 与 shader.json。

1. 运动模糊是 8 个确定性时间层，不是随机快门采样。 time=iTime+fj/(SAMPLES*TARGETFPS)，其中 SAMPLES=8、TARGETFPS=60，首末样本相差 7/480≈0.01458s。getMovingSpherePosition 再用 t=fract(14s+time/s*0.3) 和 y=s*MAXHEIGHT*abs(4t(1-t)) 生成周期下落/弹跳高度。增大时间跨度会拉长运动轨迹但更易重影；当前采样向未来偏置而非围绕快门中心对称。

2. 首段与后续段使用不同的空间预算。 第一次 trace(...,RAYCASTSTEPS=20) 负责找到可见表面，三次后续 trace(...,RAYCASTSTEPSRECURSIVE=2) 只检查很近的候选。每样本最多 4 次 trace，每像素固定 8 样本，因此是 32 次场景求交调用；路径遇到背景后，后续循环仍执行条件判断但不再调用 trace。

3. 余弦加权方向与有限深度共同决定间接色。 r=sqrt(u_y)、x=r cos(2πu_x)、y=r sin(2πu_x)、z=sqrt(1-u_y)，再投到法线局部基得到半球方向；这让样本集中在 Lambert 权重大的法线附近。每次 bounce 都令 colsample *= trace(...).color，但没有显式 PDF、Russian roulette 或能量补偿。三次后仍未到背景时整条样本不计入；这会压暗难以逃逸的路径，是固定终止带来的偏差。

4. 只累计逃逸路径，并在平均前做 gamma。 可执行条件是 if(material==0) col += sqrt(clamp(colsample,0,1))。因此环境 miss 是唯一终端辐亮度，场景没有独立灯光、阴影、AO、曲率或纹理查询；平方根发生在 8 样本求和之前，不等于对线性辐亮度平均后再 gamma，会进一步改变 Monte Carlo 估计。删除该条件会把未完成路径的表面色乘积误当终端光。

5. 单帧平均没有收敛历史。 col/=float(SAMPLES) 后直接写 fragColor，iFrame 只出现在 SAMPLES+min(0,iFrame) 中；合法帧号非负，所以表达式恒为 8。提高 SAMPLES 会线性增加场景求交成本并降低方差，但不会跨帧保留任何结果；相机运动也无需历史重置。

6. 网格推进是 XZ DDA 候选枚举，不是 SDF raymarch。 pos=floor(ro/8)*8，ri=1/rd，dis 保存到下一网格面的射线参数；mm=step(dis.xyz,dis.zyx) 的 XZ 分量在 X、Z 两个边界中选择较近者，而 Y 分量恒为 1。球心和哈希只读取 pos.xz，所以每步同步改变的 pos.y/dis.y 不参与场景结果，实际等价于规则网格DDA与体素边界遍历的二维 XZ 版本。当前实现没有用严格的 [tEnter,tExit] 约束球根，并在某 cell 命中球后于下一轮立即停止；这是依赖 cell 顺序的近似筛选。每样本最多访问 20+3×2=26 个 cell，每像素最多 208 个。

7. 每个 cell 做两个解析球测试，地面每次 trace 测一次。 intersectUnitSphere 使用解析射线基元求交与最近命中的判别式 h=b²-c 和近根 t=-b-sqrt(h)；它不接受内部出射远根。首段上限为 1 次平面 + 40 次球测试，三个递归段各为 1+4 次，总计每样本 56 次解析求交，每像素 448 次，其中球 416 次、平面 32 次。全局 time 和 rv2 会在样本/反弹间改写；CUBEMAPSIZE、normalcheck 以及背景函数的 ro 参数不进入结果。

#### 难点效果怎样形成

大量球体并不是一次全场遍历出来的：哈希把每个规则 cell 稳定映射成静态球、运动球和颜色，DDA 只枚举射线穿过的 cell，解析二次方程再给出球面精确交点。景深来自镜头起点偏移和焦平面重瞄，运动模糊来自 8 个不同时间层；柔和间接色则来自最多 3 次余弦半球反弹后的颜色连乘。四者共享样本预算，但不是同一种模糊。

可执行删层验证：去掉 getMovingSpherePosition 那次球求交后，静态彩球、地面、DDA、景深和多次反弹都保留，只有空中下落球及其时间拖影消失；若把 RAYCASTSTEPSRECURSIVE 改为 0，首交几何和相机景深仍清楚，但所有首交命中都无法在后续抵达天空，按 material==0 门槛会让大部分表面路径直接丢失，画面显著变暗。

**独特亮点**

对球和平面，解析求交比 raymarch 更简单也更准确。；网格分区可减少需要测试的球数量，是大量随机球体的基础优化。；DOF 通过镜头孔径随机偏移射线实现，motion blur 通过时间随机采样实现。；余弦加权半球采样是 diffuse path tracing 的基础模板。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#672 Traced Tunnel / 粗糙反射方形隧道 shader、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#791 Path traced GI / 多 buffer path traced GI 实验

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

#### 整体流程伪代码

```text
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
函数 f主图像(像素坐标):
    屏幕坐标 = f按宽高比居中归一化(像素坐标, 分辨率)
    全局时间 = f取模(iTime, 300); 累计颜色 = 0
    对 样本编号 = 0 .. 29:
        [1] 镜头偏移 = f二维哈希(屏幕坐标, 样本编号) * 2 - 1
        样本时间 = f节拍相机时间(全局时间 + 样本编号 * 0.05 / 30)
        射线起点 = (镜头偏移 * 0.02, -1)
        射线方向 = f归一化((-屏幕坐标 - 镜头偏移 * 0.004), 2)
        射线起点, 射线方向 = f摆动相机(射线起点, 射线方向, 样本时间)
        通量 = (1,1,1)
        对 反弹编号 = 0 .. 2:
            [2] 命中距离, 命中点, 墙面法线, 墙面坐标 = f解析求交XY走廊墙(射线起点, 射线方向, 半宽0.9)
            移动墙面坐标 = f加入前进时间并缩放(墙面坐标, 命中点, 样本时间, 3)
            单元编号 = f向下取整(移动墙面坐标)
            [3] 发光颜色 = f生成哈希面板与底部紫灯(移动墙面坐标, 命中点, 单元编号, 全局时间)
            累计颜色 += 通量 * 发光颜色
            [4] 通量 *= 0.9 * (1 - f最大值(0, f点积(墙面法线, 射线方向))) ^ 3
            镜面方向 = f反射(射线方向, 墙面法线)
            随机半球方向 = f朝向法线(f三维哈希(屏幕坐标, 样本编号, 反弹编号), 墙面法线)
            射线方向 = f归一化(f线性插值(随机半球方向, 镜面方向, 单元镜面度))
            射线起点 = 命中点
    [5] 平均颜色 = 累计颜色 / 30
    返回 f增亮S曲线与伽马(平均颜色)
```

#### 逻辑梳理

1. 单个 Image pass 把像素转成居中的屏幕坐标；没有外部纹理、Buffer 或上一帧反馈，所有随机数、墙面图案和运动都由当前像素、样本编号和时间程序生成。
2. 每像素固定生成 30 条子样本：二维哈希轻微移动镜头起点形成景深，同时把样本时间错开约 0.05 秒形成运动模糊；cam() 再同步旋转起点和方向。
3. 每条子样本固定反弹 3 次。场景只取 x=±0.9、y=±0.9 四面墙的解析交点，忽略 z 端面，因此在相机世界中是无限长走廊。
4. 命中点投到对应墙面的二维坐标后，沿 z 加入 t2*3 的前进量并整体乘 3；整数单元 ID 驱动哈希开关，连续坐标驱动橙色条纹和底部紫灯。
5. 当前命中的发光先乘路径通量加入颜色，再用三次方掠射因子衰减通量；下一方向是随机法线半球方向与纯反射方向的插值。
6. 30 条路径总共固定执行 90 次解析墙面求交，没有 miss、通量阈值或俄罗斯轮盘提前停止；平均后再做增亮、smoothstep S 曲线和 pow(0.4545) 显示变换。

#### 关键算法

1. 同一随机偏移同时构造景深与时间采样。 off 把射线起点移动 0.02，方向则补偿 off*0.02*(1/5)，对应一个简化薄透镜焦平面；camtime(time+j*0.05/steps) 为 30 个样本分配不同快门时间。camtime 又把线性时间和经过双重 smoothstep 的 tick 相加，所以前进速度带有节拍缓急，而非匀速模糊。全局 time 在 mainImage() 赋值并被灯光 curve() 间接读取，是本文件唯一执行顺序相关的全局状态。

2. 无限走廊把通用求交压缩成 x/y 两轴比较。 max((size-s)/r,(-size-s)/r) 分别得到射线离开轴对齐盒的远侧交点参数，min(box.x,box.y) 选择先碰到的侧墙；若 x 更近就用 p.yz，否则用 p.xz 作为墙面坐标。size.z=1000 和 box.z 从不参与最近面选择，所以 z 方向实际上没有端盖。循环固定 30 样本乘 3 反弹，完整调用链恰好 90 次解析求交，没有距离场查询或纹理采样。

3. 发光面板是连续条纹与离散单元门控的乘积。 cuv.y 的慢速正弦决定橙色基调，hash2(id) 与 curve(time+id偏移,0.3) 决定单元是否亮，sin(p2.x)*sin(p2.z*0.4) 再切出空间条带；底墙还按另一个哈希概率叠加紫灯。curve() 每次内部调用两个标量 hash()，所以灯光开关在时间段之间平滑但末端很陡，不会像逐帧白噪声那样闪烁。

4. 通量递推借用了路径积分结构，但方向权重是艺术化近似。 对照固定反弹随机路径积分与吞吐量更新，col += addcol*alpha 正确区分已累计辐射与后续通量，之后 alpha*=fre*0.9。但 fre=(1-max(0,n·r))^3 不是带折射率基线的 Schlick Fresnel，方向也只是 mix(random,pure,rough)，没有 BRDF、余弦项或 PDF 配对。变量 rough 实际位于 0.85..1 且越大越接近纯镜面，语义更接近“镜面度”而非粗糙度。

5. 固定低样本噪点在非线性后期中成为速度纹理。 30 个子样本平均后先乘 2，再经 smoothstep(0,1,col) 压缩，最后做近似 gamma；没有跨帧累积，所以噪点每帧都会变化。提高 steps 会按比例增加 3 次反弹、哈希和求交成本并降低噪点，减小则强化颗粒，但走廊几何和灯格尺度不变。

#### 难点效果怎样形成

高速赛博走廊由四层形成：无限解析侧墙保证推进时几何稳定，随 z 和时间移动的发光格提供速度参照，三次近镜面反弹把灯格复制到其他墙面，镜头与快门随机采样把这些副本拉成带噪的景深和运动模糊。这里没有真正的体积光、Bloom 或完整路径追踪；亮区扩散主要来自多样本方向差异和最终 S 曲线。

可验证删层是删除内层循环末尾的随机半球方向，直接令下一方向等于 pure=reflect(r,n)。走廊透视、30 次景深/运动时间采样、发光格颜色和三次镜面副本都会保留，但粗糙反射造成的宽散光与随机颗粒会明显收紧。若把反弹数从 3 改为 1，首个墙面的灯格和相机模糊仍在，跨墙面的二次、三次反射层会消失。

**独特亮点**

无限走廊可以只求 x/y 墙面交点，不必完整建模。；发光图案可由墙面 UV 的整数格 ID 哈希生成。；Fresnel 适合控制每次反射后的能量留存。；少量路径采样加 motion blur 能把噪点转化为速度感。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#672 Traced Tunnel / 粗糙反射方形隧道 shader、#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#411 More spheres / 简单但完整的彩球 path tracer、#791 Path traced GI / 多 buffer path traced GI 实验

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

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
函数 f主图像(像素坐标, 外部纹理零, 外部纹理一):
    屏幕坐标 = (像素坐标 - 分辨率 / 2) / 分辨率高度
    相机纵深 = f顿挫时间(当前时间)
    累计颜色 = 0
    循环 样本序号 = 0 .. 7:
        随机偏移 = f二维哈希(屏幕坐标, 样本序号) - 0.5
        [1] 射线 = f构造景深射线(屏幕坐标, 随机偏移, 孔径0.05, 焦距3)
        射线 = f相机摆动(射线, 当前时间, 相机纵深)
        路径权重 = 1; 首次命中距离 = 极大值
        循环 反弹序号 = 0 .. 2:
            四墙距离 = f分别求交四个内向平面(射线, 半宽1)
            [2] 命中 = f合并最近命中(四墙距离)
            如果 反弹序号 == 0: 首次命中距离 = 命中.距离
            墙面坐标, 法线 = f按命中墙选择二维基(命中点, 命中.墙编号)
            [3] 材质色 = f圆角砖格与方形极坐标双纹理(墙面坐标, 外部纹理零, 外部纹理一)
            光照色 = f漫反射高光与伪Fresnel(材质色, 法线, 射线.方向)
            累计颜色 += 路径权重 * 光照色 * f距离雾(首次命中距离)
            路径权重 *= 0.9
            镜面方向 = f反射(射线.方向, 法线)
            [4] 射线.方向 = f混合镜面与砖格哈希半球方向(镜面方向, 墙格编号, 首次命中距离)
            射线.起点 = 命中点 + 0.0011 * 法线
    输出颜色 = f伽马校正(累计颜色 / 8)
```

#### 逻辑梳理

1. 这是单 Image pass，没有 Buffer 或帧间反馈；iChannel0、iChannel1 是当帧读取的两张 repeat+mipmap 外部纹理。
2. 像素坐标先进入相机屏幕空间。当前编译开启 CAM_SWING 和 DEPTH_OF_FIELD，关闭 CAM_ROTATION、MOTION_BLUR 与 PURE_REFLECTION；8 个样本扰动镜头原点并让射线会聚在 3 单位焦平面，并未改变每个样本的时间。
3. 每个样本固定反弹 3 次，不设 miss 或能量提前停止。每次分别求射线与方管上下左右四个内向平面的正交点，取最近者并据此确定世界空间命中点、法线和墙面二维坐标。
4. 墙面坐标乘 12 后生成圆角砖格；世界命中点还被量化并映射为两套方形极坐标 UV，各采一张滚动纹理，组合成环绕四壁的明暗方块。
5. 每层加入点光漫反射、高光、强伪 Fresnel 和只由首跳距离决定的雾，再以 1,0.9,0.81 权重累加。下一方向把镜面反射与砖格哈希随机方向轻微混合并强制回到法线半球。
6. 8 个样本平均后直接做 0.4545 次幂显示。最终的“透明玻璃砖”错觉实际来自直角隧道的多跳粗糙反射、外部纹理和有限样本噪点，不存在折射或透明介质。

#### 关键算法

1. 当前 8 样本主要采样镜头孔径。 ro.xy += offs*0.05 与 r=normalize(vec3(uv-offs*0.05/3,1)) 让随机镜头点都看向 3 单位附近的焦平面。由于 DEPTH_OF_FIELD 开启，offs/iResolution.y 的亚像素路径没有编译；由于 MOTION_BLUR 关闭，8 个样本也都使用同一 iTime。因此这版确实有景深与随机积分，但不能把它写成同时启用运动模糊和标准亚像素 AA。

2. 四平面解析最近命中。 复用解析射线基元求交与最近命中。rayPlane 只接受 dot(rd,n)<0 的内向墙面，并筛选正距离；四个候选取最小值。8 样本 × 3 反弹 × 4 平面，固定执行 96 次平面求交。相机始终位于无限方管内，所以代码没有显式 miss 分支；9e-7 是避免近面伪影的经验偏移，不是稳健的平行线容差。

3. 方形极坐标和两张纹理共同定义砖面。 每次命中对 iChannel0、iChannel1 各采样一次，所以每像素固定 48 次外部纹理查询。第一套 UV 使用量化世界点、方形半径 max(abs(x),abs(y)) 与角度，第二套保留 20% 连续位置并加入纵深偏移；两纹理都先平方近似转线性，再经 smoothstep 放大对比。删掉任一纹理会保留砖格几何遮罩，但墙面色彩和跨墙连续流动明显变单薄。

4. 粗糙反射是启发式方向混合。 随机混合量为 h*0.1*sh*exp(-fogD*0.05)，其中 h 来自砖格编号与内部遮罩，最大扰动很小，随后用 dot(r,n)<0 ? -r : r 强制方向留在内半球。表达式中的 hash21(tuv)*0.0 是死项。贡献权重只是每跳乘 0.9，伪 Fresnel 1-abs(dot(r,n))*0.5 在正入射仍为 0.5；没有 BRDF/PDF 配对和能量守恒，因此这是固定三跳反射散射，不是无偏 path tracer。

#### 难点效果怎样形成

空间深度先由无限方管和顿挫前进的摆动相机构成；12 倍砖格与两套方形极坐标纹理让四面墙像同一层环绕材料；三次右角反射把其他墙面的颜色折回当前像素；轻微随机散射、8 个孔径样本和未收敛噪声再把镜面隧道变成粗糙玻璃砖观感。雾只记录第一跳距离，所以后续反射仍共享同一纵深衰减，这也稳定了隧道中心的暗洞。

可验证删层是启用 PURE_REFLECTION，即用纯 reflect 替换随机方向混合：方形隧道、砖格、双纹理、三跳倒影和景深全部保留，颗粒状磨砂反射与砖块间的粗糙度差异消失，画面更锐利、更像镜面瓷砖。若进一步把反弹数从 3 改为 1，首层墙面和焦外模糊仍在，但跨墙回映与“看似透明”的纵深层次消失。

**独特亮点**

对规则方形隧道，四个平面交点比通用盒体 SDF 更直接。；粗糙反射可以从 reflect 方向混入随机半球方向开始。；每像素少量时间采样可以同时承担抗锯齿、DOF 和 motion blur。；方形极坐标 UV 适合做“沿隧道环绕”的墙面图案。

**学习动作**

- 在源码中定位“固定反弹路径追踪与材质散射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#253 Raytraced Rolling Ball / 实时伪路径追踪走廊场景、#23 Corridor Travel / 低采样路径追踪风格的赛博走廊 shader、#411 More spheres / 简单但完整的彩球 path tracer、#791 Path traced GI / 多 buffer path traced GI 实验

**边界与注意**

- 随机散射采样数很少，噪点是风格和性能折中。
- 场景结构固定为方形隧道，不是通用 path tracer。
- 反射是启发式近似，不具备严格能量守恒。
