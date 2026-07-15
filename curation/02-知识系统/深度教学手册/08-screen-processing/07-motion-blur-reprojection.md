# 8.7 运动模糊、重投影与时域屏幕效果

[返回教学手册目录](../说明.md)

所属阶段：08 纹理采样与屏幕空间处理

根据运动代理、相机路径或历史 UV 聚合时间样本。

## 学习定位

### 要掌握的概念

- 运动模糊、重投影与时域屏幕效果
- 根据运动代理、相机路径或历史 UV 聚合时间样本。

### 练习目标

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #667 Reservoir sampling / 神庙廊柱场景中的储层采样环境遮蔽案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_reservoir_ao） | 神庙廊柱场景中的储层采样环境遮蔽案例。它先用 SDF/raycast 生成建筑几何和 G-buffer，再把 AO 可见性方向编码成 reservoir，通过时间重投影和空间邻域合并复用方向，最后用分屏方式比较朴素少样本 AO 与 res… | [doc](../../../01-深读源文档/逐篇分析/stVfWc-Reservoir_sampling.md) |
| #7 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted） | Sphere FBM Terrain 的核心不是“噪声高度地形”，而是“由随机球体构成的多尺度 SDF 地形”。它展示了 SDF fBm 可以避免传统高度场在悬垂、凹洞、遮挡处的 marching artifact；同时也展示了在高成本 … | [doc](../../../01-深读源文档/逐篇分析/3dGSWR-Sphere_FBM_Terrain.md) |
| #251 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI... | 已深读，已有二次复查记录（reviewed_visual_and_code_screen_space_horizon_gi） | 一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 32-bit bitmask 累积可见 horizon 角度贡献，最后通过重投影、双边/自适应空间滤波和时域累积… | [doc](../../../01-深读源文档/逐篇分析/dsGBzW-Screen_Space_Horizon_GI.md) |
| #533 ValleyRace / 面向速度感的多 pass 程序场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_texture_input_motion_blur） | ValleyRace 是一个面向速度感的多 pass 程序场景。它把峡谷地形、UFO SDF、相机追逐路径和 motion blur 拆成主渲染/模糊/后处理三层。相比“单张峡谷图”，它更值得学习的是镜头编排和后处理如何放大飞行速度。 | [doc](../../../01-深读源文档/逐篇分析/MlKGWK-ValleyRace.md) |
| #572 LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”... | 已深读，已有二次复查记录（reviewed_visual_and_code_sdf_volume_denoising_pipeline） | 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”结合起来的高级案例。它先把由程序 primitive 和 brick 列表描述的 LEGO 房间注入 cubemap SDF volume，再用 primary ray 生成 … | [doc](../../../01-深读源文档/逐篇分析/msG3zG-LEGO_Denoising.md) |
| #951 Volcanic / 外星火山地形 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted_volcanic_flythrough_motionblur_quality） | 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 | [doc](../../../01-深读源文档/逐篇分析/XsX3RB-Volcanic.md) |
| #865 Motion Blur Visualization / 极简 motion blur 教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个极简 motion blur 教学 shader。它把同一个运动圆盘分成六列，分别展示不同帧率下的离散采样和时间积分结果，用 32 次历史采样近似曝光时间内的模糊。 | [doc](../../../01-深读源文档/逐篇分析/XdXXz4-Motion_Blur_Visualization.md) |
| #885 [SH16B] valley flight / 山谷飞行 raymarch | 已深读，已有二次复查记录（reviewed_visual_and_code_valley_flight_motionblur） | 一个山谷飞行 raymarch。Buffer A 用纹理高度场和 Voronoi 云生成峡谷/天空，并把距离写入 alpha；Image pass 根据相机运动方向和深度做方向性 motion blur，形成贴地高速飞行的冲击感。 | [doc](../../../01-深读源文档/逐篇分析/XldGR7-_SH16B_valley_flight.md) |

### 横向比较顺序

- 屏幕空间过滤与后处理：4 个。先读 #865 Motion Blur Visualization / 极简 motion blur 教学 shader、#828 The Eye / 极坐标重复盒子加时间采样模糊的 2D shader、#885 [SH16B] valley flight / 山谷飞行 raymarch，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。
- 解析射线求交：3 个。先读 #503 Analytic Motionblur 2D / 解析 2D 运动模糊示例、#462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...、#568 Reprojection II / cubemap 重投影实验，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- 随机采样与跨帧时间积分：2 个。先读 #667 Reservoir sampling / 神庙廊柱场景中的储层采样环境遮蔽案例、#7 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 完整场景与异构模块组织：2 个。先读 #533 ValleyRace / 面向速度感的多 pass 程序场景、#283 English Lane / 无限英式乡间小路场景系统，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- SDF 表面查询与光线步进：2 个。先读 #850 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo、#251 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

本章学习目标：根据运动代理、相机路径或历史 UV 聚合时间样本。

## 本章技术分布

- Shader 数量：17
- 难度范围：2-5
- 角色结构：参考 4，封顶 4，核心 4，案例 3，教程 2
- 预览能力：完整可预览 15，视觉可预览 2
- 整理质量：初次深读 17，二次复查 17，二次审计候选 17

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 程序地形、LOD 与大尺度景观 | 5 |
| 扭曲、弯曲、位移与非严格距离场 | 3 |
| 随机采样、跨帧累积与历史有效性 | 3 |
| 云、烟、雾的多尺度密度场 | 3 |
| Buffer 管线、反馈初始化与状态生命周期 | 3 |
| 材质载荷、对象装配与复杂 Map 查询 | 2 |
| 曝光、Tone Mapping、Gamma 与调色 | 2 |
| 球、平面、盒与解析最近命中 | 2 |
| Shaping、阈值、Mask 与图层混合 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 1 |
| 二维 SDF 基元、布尔组合与轮廓 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 屏幕空间过滤与后处理（4）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 程序地形、LOD 与大尺度景观、平铺、极坐标、对称与重复图案、曝光、Tone Mapping、Gamma 与调色。 本章目标仍然是：根据运动代理、相机路径或历史 UV 聚合时间样本。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #865 Motion Blur Visualization / 极简 motion blur 教学 shader | 2 | 教程 | 教学 shader 可以把多个条件并排画在同一屏，减少文字解释。；时间量化能模拟低帧率抖动，不需要真的降低渲染帧率。；运动模糊的本质是曝光窗口积分；用多次 scene(uv, t… |
| #828 The Eye / 极坐标重复盒子加时间采样模糊的 2D shader | 2 | 案例 | 极坐标适合制作眼睛、隧道、雷达、唱片、虫洞等径向图案。；ring id 加 hash 可以让每圈拥有独立速度和重复数。；max(角向距离, 径向距离) 能得到盒状环格，而不是单纯… |
| #885 [SH16B] valley flight / 山谷飞行 raymarch | 4 | 核心 | 地形主渲染和运动模糊后处理拆 pass，可以保留深度信息用于 blur 强度。；高度纹理加程序 valley mask 是低成本峡谷生成方式。；云体可用单独 SDF 逻辑在 mi… |
| #494 Cloudy Terrain / 体积树林和云层的地形飞行场景 | 5 | 封顶 | 远景树林可用体积密度层表示，不必实例化树模型。；地形、树林、云层可以分成不同 raymarch 阶段叠加。；在 alpha/速度通道编码 motion vector，可给昂贵场景… |

### 解析射线求交（3）

合并读法：这一组先把相机射线和解析命中公式读清楚。解析求交通常没有步进误差，适合球、盒、平面、圆柱和简单二次曲面。 共享技术主要是 球、平面、盒与解析最近命中、景深、CoC、Bokeh 与镜头采样、镜面反射、环境贴图与二次射线。 本章目标仍然是：根据运动代理、相机路径或历史 UV 聚合时间样本。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #503 Analytic Motionblur 2D / 解析 2D 运动模糊示例 | 3 | 教程 | 运动模糊可转化为“像素与 swept shape 的时间覆盖率”，不一定需要 temporal supersampling。；若位置函数可微，最好显式写 getVelocity，… |
| #462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting... | 4 | 案例 | 纤维/管线不一定要建真实圆柱，可以用“平面命中 + 曲线截面”近似。；把 motion blur 与 DOF 放在同一个外层采样循环里，适合 demoscene 快速出效果。；用… |
| #568 Reprojection II / cubemap 重投影实验 | 4 | 核心 | 对照片或 cubemap 做粗几何代理，可以得到比平面贴图更强的空间感。；解析 trace 比通用 SDF 更适合柱子、地面、墙面这类规则建筑。；一张清晰 cubemap 负责投… |

### 随机采样与跨帧时间积分（2）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 随机采样、跨帧累积与历史有效性、材质载荷、对象装配与复杂 Map 查询、程序地形、LOD 与大尺度景观。 本章目标仍然是：根据运动代理、相机路径或历史 UV 聚合时间样本。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #667 Reservoir sampling / 神庙廊柱场景中的储层采样环境遮蔽案例 | 5 | 参考 | Reservoir 的最小形式可以只保存候选、权重和样本数；先理解这个结构，再扩展到 direct lighting、visibility 或 importance sampli… |
| #7 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 5 | 参考 | 用球体 SDF 的多尺度 smooth min/max 叠加，可以生成比 heightmap 更具体积感的岩石地形。；把湖面当作同一 map 的另一个距离对象，并通过命中 id … |

### 完整场景与异构模块组织（2）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 包围代理、分层查询与混合加速、材质载荷、对象装配与复杂 Map 查询、程序地形、LOD 与大尺度景观。 本章目标仍然是：根据运动代理、相机路径或历史 UV 聚合时间样本。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #533 ValleyRace / 面向速度感的多 pass 程序场景 | 5 | 参考 | 高速飞行场景可以先写 getPathOffset，让地形、相机和目标物都围绕同一条路径同步。；飞船这类小物体可用包围盒先裁剪，再做局部 SDF raymarch，成本比全场景高精… |
| #283 English Lane / 无限英式乡间小路场景系统 | 5 | 封顶 | 场景可以围绕“曲线路径距离场”组织，路、墙、草、树都从同一套最近路径关系派生。；多帧/子像素重投影能让超重场景在 Shadertoy 限制下保持可运行。；行走/飞行相机不仅移动位… |

### SDF 表面查询与光线步进（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 Buffer 管线、反馈初始化与状态生命周期、Shaping、阈值、Mask 与图层混合。 本章目标仍然是：根据运动代理、相机路径或历史 UV 聚合时间样本。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #850 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo | 3 | 核心 | 简单 box proxy geometry 就能解释一部分照片透视，用于图像空间重建演示。；命中函数除了距离，还可以返回 object id 和局部参数，方便不同面使用不同 UV… |
| #251 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI... | 5 | 参考 | 屏幕空间 GI 可以把 horizon 可见性压缩成 bitmask，降低重复遮挡计算。；G-buffer、horizon trace、temporal accumulation… |

### 外部媒体与紧凑数据解码（2）

合并读法：这一组要把纹理当作数据接口读：采样坐标、导数、mipmap、atlas/cubemap 打包和缺资源时的降级路径都要记录。 共享技术主要是 二维 SDF 基元、布尔组合与轮廓、扭曲、弯曲、位移与非严格距离场、纹理坐标、过滤、LOD 与重采样。 本章目标仍然是：根据运动代理、相机路径或历史 UV 聚合时间样本。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #872 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader | 2 | 案例 | 屏幕空间 segment 可以模拟柱面结构，不必真的建 3D 圆柱。；对纹理坐标做极坐标扭曲是 tunnel、twister、spiral 的常用套路。；抗锯齿和 motion … |
| #835 Tissue / 把二维纹理堆叠成组织隧道的 shader | 3 | 核心 | 2D 纹理高度场可以通过多层扫描伪装成体积隧道。；length + atan 的圆柱映射适合把平面纹理卷成管腔。；深度层 uv.z 可同时控制遮挡、颜色和雾化。；少量随机采样能减… |

## 案例详解

### #667 Reservoir sampling / 神庙廊柱场景中的储层采样环境遮蔽案例

- 原站：https://www.shadertoy.com/view/stVfWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/stVfWc-Reservoir_sampling.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_reservoir_ao）
- 技术标签：光学界面、折射、Fresnel 与全反射、随机采样、跨帧累积与历史有效性、Buffer 管线、反馈初始化与状态生命周期、环境遮蔽、接触探针与步进派生轮廓、Monte Carlo 方向采样与重要性分布
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 9，texture 4；预览 完整可预览

**为什么读它**

神庙廊柱场景中的储层采样环境遮蔽案例。它先用 SDF/raycast 生成建筑几何和 G-buffer，再把 AO 可见性方向编码成 reservoir，通过时间重投影和空间邻域合并复用方向，最后用分屏方式比较朴素少样本 AO 与 reservoir AO 的噪声差异。适合学习 ReSTIR/Reservoir 思想在 Shadertoy RGBA buffer 限制下的简化实现。

**做法拆解**

### 当前代码阅读 这是一个多 Buffer 的 reservoir ambient occlusion 实验。作者说明它是对 ReSTIR 中 reservoir 部分的宽松实现，没有实现 PDF resampling；因此它更适合作为“sample reuse 思路入门”，不是严格论文复现。 核心数据结构在 Common 中：Reservoir 保存 y、wsum、m。y 不是三维向量，而是把半球/球面方向量化到 Fibonacci sphere 后得到的 float ID；wsum 是累计权重；m 是参与合并的样本数量。combineReservoirs 用 frand()*(a.wsum+b.wsum)<=a.wsum 在两个 reservoir 的候选方向之间按权重抽一个，同时累加权重和样本数。这就是整套 shader 的最小 reservoir 核心。 Pass 结构可以按数据流读： - Common：定义随机数、cosine hemisphere sampling、Fibonacci 方向编码/解码、场景 SDF、法线、相机、G-buffer 打包与解包。 - Buffer A：渲染当前帧 G-buffer，并对每个命中像素发射 1 条随机 AO/visibility ray。它把方向 nor_to_id(dir)、是否无遮挡 sha、法线 ID、物体/距离数据打进 RGBA。 - Buffer B：时间复用。它重建当前像素的世界坐标，用上一帧相机矩阵投影回历史屏幕位置，读取上一帧 reservoir；如果物体 ID 仍匹配，就和当前 reservoir 合并，并对历史 m 做上限 clamp。 -…

**独特亮点**

Reservoir 的最小形式可以只保存候选、权重和样本数；先理解这个结构，再扩展到 direct lighting、visibility 或 importance sampling。；空间复用必须有有效性检查。至少要比较深度、法线和材质/物体 ID，否则会把不同表面的采样方向错误传播。；时间复用要能从当前世界点投影回历史屏幕位置，并保存历史相机信息；这比简单读取上一帧同屏幕像素可靠。；在 buffer 通道紧张时，可以把单位方向量化成 Fibonacci sphere ID，用一个 float 存储，再解码回近似方向。；教学演示中使用左右分屏对比非常有效，可以直接说明“同样 ray 数下 reservoir 更干净，但也可能引入偏差”。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#572 LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”...、#7 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”、#533 ValleyRace / 面向速度感的多 pass 程序场景、#951 Volcanic / 外星火山地形 shader

**边界与注意**

- 作者明确说明这不是严格 ReSTIR 实现，没有做 PDF resampling，数学上可能有偏差。
- UNBIASED 关闭时直接使用 r.wsum/r.m 会更干净但不严格；打开后重新 raycast 更合理但噪声更明显。
- 空间合并只用经验性的深度/法线阈值，不适合直接当生产级 sample validation。

### #7 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”

- 原站：https://www.shadertoy.com/view/3dGSWR
- 深读：[doc](../../../01-深读源文档/逐篇分析/3dGSWR-Sphere_FBM_Terrain.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：随机采样、跨帧累积与历史有效性、程序地形、LOD 与大尺度景观、fBM、Ridged 与多频分形信号、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

Sphere FBM Terrain 的核心不是“噪声高度地形”，而是“由随机球体构成的多尺度 SDF 地形”。它展示了 SDF fBm 可以避免传统高度场在悬垂、凹洞、遮挡处的 marching artifact；同时也展示了在高成本 raymarching 中用 ray differentials 和 temporal reprojection 稳定画面的工程做法。

**做法拆解**

### Pass 与数据流 代码结构为 Buffer A 渲染/积累 + Image 调色后处理，复杂度为 high。Buffer A 是核心渲染 pass，Image 只做读取、调色、暗角和轻微 dithering。 主要技术归类为：restricted educational reference、sphere SDF terrain、volumetric SDF fBm、raymarching、ray differentials filtering、temporal reprojection、terrain/lake material split、soft shadow/AO、fog、texture-assisted material detail。 - GLSL 行数：614 - GLSL 字节数：17665 - 主要函数名：calcDpDxy, calcNormal, calcOcclusion, calcSoftShadow, calcSoftShadow2, fbm, fog, mainImage, map, raycast, refVector, sceneSetup, sdBase, sdFbm, setCamera, smax, smin, sph, sphIntersect - bufferReads: 1 - textureSamples: 10 - loops: 6 - noiseMentions: 7 - raymarchMentions: 1 - sdfMentions: 8 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下：…

**独特亮点**

用球体 SDF 的多尺度 smooth min/max 叠加，可以生成比 heightmap 更具体积感的岩石地形。；把湖面当作同一 map 的另一个距离对象，并通过命中 id 切换材质，能避免另写一套求交。；对 raymarched 命中点使用 ray differentials，再用 textureGrad 采样地表纹理，是减少远景闪烁的高价值技巧。；temporal reprojection 不一定要完整 motion vector；把上一帧相机矩阵存进 buffer 顶部像素，也能做低成本颜色积累。；先由核心 SDF 产出形体，再用少量纹理做材质细节，是“程序几何 + 素材纹理”的实用组合。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#283 English Lane / 无限英式乡间小路场景系统、#951 Volcanic / 外星火山地形 shader、#494 Cloudy Terrain / 体积树林和云层的地形飞行场景、#533 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 源码头部明确声明禁止托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；知识库只保留机制学习、链接和截图级引用。
- 512 步 raymarch + 阴影/AO + reprojection 对性能要求高，不适合作为实时网页默认效果直接复刻。
- 相机、光照和湖面高度由 sceneSetup 写死，适合电影镜头，不是可交互地形编辑器。

### #251 Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI...

- 原站：https://www.shadertoy.com/view/dsGBzW
- 深读：[doc](../../../01-深读源文档/逐篇分析/dsGBzW-Screen_Space_Horizon_GI.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_screen_space_horizon_gi）
- 技术标签：Shaping、阈值、Mask 与图层混合、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 12，keyboard 1；预览 视觉可预览

**为什么读它**

一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 32-bit bitmask 累积可见 horizon 角度贡献，最后通过重投影、双边/自适应空间滤波和时域累积降噪，在动态室内场景中展示彩色间接光。学习价值在于“如何从屏幕空间 G-buffer 近似可见性积分”，以及这种方法为什么快、为什么有屏幕外信息缺失。

**做法拆解**

### Pass 与数据流 这是 screen-space GI 路线的锚点案例。它不像 Radiance Cascades 3D 那样在几何表面上缓存 probe，也不像 Light Propagation Volume 那样在 3D voxel 中传播 SH；它先把当前屏幕可见世界写成 G-buffer，再只沿屏幕方向做 horizon integral，最后用历史帧和空间滤波稳定结果。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 2:Buffer C / accumulated GI；meta 也声明 0/1 但当前 GLSL 只采 iChannel2 | 0:4dfGRr tone mapped final | | Common | common | common.glsl | - | Trace() 场景、pack/unpack、TBN、盒体求交和天空函数 | | Buffer A | buffer | buffer_a.glsl | 0:Buffer A self/history；1:keyboard；2:Buffer C history GI | 0:4dXGR8 G-buffer + camera state | | Buffer B | buffer | buffer_b.glsl | 0:Buffer A G-buffer；1:Buffer B self 在 meta 中声明但当前 GLSL 没有采样 | 0:XsXGR8 单帧 horizon GI …

**独特亮点**

屏幕空间 GI 可以把 horizon 可见性压缩成 bitmask，降低重复遮挡计算。；G-buffer、horizon trace、temporal accumulation、display 的 pass 分工很清晰。；重投影采样需要同时比较深度/位置和法线，避免把旧帧混错。；暗场景加彩色发光面适合验证多次反弹是否生效。；用穿孔墙、彩色发光面和薄物体可以快速暴露屏幕空间 GI 的漏光、遮挡和 history 问题。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#572 LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”...、#667 Reservoir sampling / 神庙廊柱场景中的储层采样环境遮蔽案例、#835 Tissue / 把二维纹理堆叠成组织隧道的 shader、#533 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 屏幕空间方法看不到屏幕外几何，遮挡和间接光有天然缺失。
- 注释也说明动态场景需要更好的 denoiser，当前只是简单时域累积。
- 本地截图偏暗，适合作为算法验证，不适合作为最终视觉风格样本。

### #533 ValleyRace / 面向速度感的多 pass 程序场景

- 原站：https://www.shadertoy.com/view/MlKGWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlKGWK-ValleyRace.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input_motion_blur）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、完整 Demo 的模块、镜头与叙事组织
- Pass/Input：pass buffer 2，image 1；input buffer 4，texture 2，cubemap 1；预览 完整可预览

**为什么读它**

ValleyRace 是一个面向速度感的多 pass 程序场景。它把峡谷地形、UFO SDF、相机追逐路径和 motion blur 拆成主渲染/模糊/后处理三层。相比“单张峡谷图”，它更值得学习的是镜头编排和后处理如何放大飞行速度。

**做法拆解**

### 当前代码阅读 代码结构为 Buffer A 主渲染 + Buffer B 运动模糊/稳定 + Image 调色，复杂度为 medium-high。Buffer A 负责场景几何、相机、天空和部分运动数据；Buffer B 根据上一帧/当前相机方向做多点采样；Image 做 smoothstep、噪声和 gamma。 主要技术归类为：procedural canyon terrain、SDF spaceship、raymarching/height-field hybrid、texture-driven fbm terrain、triplanar texture、cubemap reflection、camera path choreography、motion blur buffer、postprocess grading。 - GLSL 行数：886 - GLSL 字节数：24839 - 主要函数名：_mapEnv, checkCamStill, doEnv, doShip, doSky, fbm, fbmHI, fbmLO, getCamCurvature, getCamDirection, getCamPos, getCamRotation, getCurvature, getMapHeight, getPathOffset, getShipDirection, getShipPos, getShipRoll, getShipRotation, getShipVelocity, getTexColor, grad, gradEnv, groundDetail, lobe, lookat, mainIm…

**独特亮点**

高速飞行场景可以先写 getPathOffset，让地形、相机和目标物都围绕同一条路径同步。；飞船这类小物体可用包围盒先裁剪，再做局部 SDF raymarch，成本比全场景高精度 SDF 低。；极坐标重复适合做圆盘/UFO/涡轮等径向重复形体。；用 Buffer A 的少量像素存相机方向/矩阵，再让 Buffer B 做屏幕空间采样，是 Shadertoy 风格 motion blur 的实用模式。；三平面贴图 + 纹理 fbm + 层纹可以快速做出峡谷岩壁，不需要真实 mesh。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#951 Volcanic / 外星火山地形 shader、#572 LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”...、#7 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”、#494 Cloudy Terrain / 体积树林和云层的地形飞行场景

**边界与注意**

- 地形高度和飞船路径是程序写死的镜头演出，不是通用飞行游戏物理。
- 依赖纹理和 cubemap 输入；缺少这些资源时地形噪声、飞船磨损和反射都会变弱。
- motion blur 依赖 Buffer A 底部像素存储相机数据，本地渲染器需要保留这些特殊像素，不能随意裁剪。

### #572 LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”...

- 原站：https://www.shadertoy.com/view/msG3zG
- 深读：[doc](../../../01-深读源文档/逐篇分析/msG3zG-LEGO_Denoising.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sdf_volume_denoising_pipeline）
- 技术标签：随机采样、跨帧累积与历史有效性、预计算缓存、昂贵查询复用与加速层、曝光、Tone Mapping、Gamma 与调色、固定反弹路径追踪与材质散射、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，common 1，cubemap 1，image 1；input buffer 14，cubemap 4，keyboard 1；预览 视觉可预览

**为什么读它**

这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”结合起来的高级案例。它先把由程序 primitive 和 brick 列表描述的 LEGO 房间注入 cubemap SDF volume，再用 primary ray 生成 G-buffer、间接光、阴影和反射的 noisy 估计，之后通过历史重投影、SVGF、wavelet filter、TAA 和 ACES tone mapping 输出干净画面。它的学习价值在于完整展示：复杂几何加速、采样噪声来源、几何感知滤波和最终合成如何在 Shadertoy 多 pass 里协作。

**做法拆解**

### 当前代码阅读 这是一个完整的 SDF 体积加降噪渲染管线，pass 关系比普通 raymarch 复杂： - Common：定义相机、采样、Fresnel、编码/解码、LEGO SDF primitive、brick 列表和颜色表。 - Cube A：构建 SDF volume，并把 TAA 历史也存进 cubemap。 - Buffer A：维护相机/太阳状态，做 primary ray、G-buffer、间接 diffuse 初始采样和历史重投影。 - Buffer B：追踪 noisy reflections 和 soft shadows，并做第一层 SVGF/大半径滤波。 - Buffer C：继续对反射、阴影和间接 diffuse 做 wavelet/SVGF 风格过滤。 - Buffer D：最后一层降噪与 composition，输出最终光照并更新 moments。 - Image：从 cubemap TAA 区域读取最终颜色，做 ACES filmic 和 gamma。 Common 的 LEGO 几何非常值得学习。DFBrick 不是一个简单 box：它包含圆形 stud、底部空洞、内部支撑线等细节；还有 DFPanel、DFDoor、DFHandle、DFGrip、DFDisk、斜坡、圆砖和墙板等部件。场景不是导入模型，而是 BrickArray0/1 中的 BRICK 数据驱动：每个 brick 有位置、方向、颜色索引和部件类型，Cube A 根据类型调用不同 SDF 函数。 Cube A 是性能关键。它把 3D 场景映射到 cubemap 的二维展开区域，按 BuildFrames=…

**独特亮点**

复杂程序 SDF 可以先写入 volume/cubemap，加速后续 sphere tracing。；用固定 texel 保存相机、太阳和历史相机状态，能支撑重投影和交互移动。；Denoiser 必须依赖 G-buffer 属性：深度、法线、材质/颜色和 motion/reprojection。；间接光适合 SVGF/moments/variance，反射和软阴影适合按 cone/hit distance 的 wavelet filter。；TAA 需要 neighborhood clamp，否则重投影历史容易在遮挡变化处拖影。；把 Image pass 保持为 tone mapping，有助于逐层调试复杂 pipeline。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#667 Reservoir sampling / 神庙廊柱场景中的储层采样环境遮蔽案例、#951 Volcanic / 外星火山地形 shader、#533 ValleyRace / 面向速度感的多 pass 程序场景、#7 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”

**边界与注意**

- 当前本地预览失败，需要跑完 Cube A BuildFrames、cubemap 兼容和多 buffer 历史才能验证最终画面。
- SDF volume 是近似加速结构，带来几何质量下降、颜色 bleeding 和 LEGO logo 缺失。
- 透明窗没有完整实现，蓝色面板并非真正物理透明。

### #951 Volcanic / 外星火山地形 shader

- 原站：https://www.shadertoy.com/view/XsX3RB
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsX3RB-Volcanic.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：5 / 封顶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_volcanic_flythrough_motionblur_quality）
- 技术标签：程序地形、LOD 与大尺度景观、高度场步进、割线与单值表面求根、差分凹凸、Triplanar 与无 UV 纹理投影、云、烟、雾的多尺度密度场、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 1；预览 完整可预览

**为什么读它**

一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。

**做法拆解**

### 当前代码阅读 Buffer A 渲染主画面，Image 输出。noise/fbm4 由 2D texture 派生 3D 噪声；displacement 生成岩石地形，mapTerrain 是高度场距离；raymarchTerrain 找地表，calcNormal 和 softshadow 做法线与阴影。lava 在 xz 平面生成熔岩图案，混入地表颜色和高亮。 mapClouds/raymarchClouds 在地形前后叠加烟云/尘雾；path/moveCamera/setCamera 定义飞行相机。后面还计算旧相机并重投影，做运动模糊/temporal 处理。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、火焰、极光、闪电、等离子与能量线、云、雾、烟与体积积分。难度 5，定位：综合案例。 学习说明： 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 学习要点： - Buffer A 负责地形、云烟、材质、相机和速度编码，Image pass 再用重投影速度做运动模糊；它是完整 flythrough 管线。 - noise(vec3) 用 2D texture 坐标组合和 z 插值模拟 3D 噪声，驱动地形 displacement 与云烟密度。 - mapTerrain/raymarchTerrain 生成高…

**独特亮点**

2D 纹理可以通过坐标组合模拟 3D 噪声。；terrain 与 clouds 分开 raymarch，能控制遮挡和大气层次。；熔岩可作为 mask 混入高亮材质，而不必真实流动。；相机重投影是给 flythrough 增加速度感的好办法。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#494 Cloudy Terrain / 体积树林和云层的地形飞行场景、#283 English Lane / 无限英式乡间小路场景系统、#7 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”、#533 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 地形仍是高度场，不支持洞穴或悬空复杂拓扑。
- 火山/熔岩是视觉材质，不是物理热流模拟。
- IQ 版权注释通常较严格，文档用途应限于本地理解。

### #865 Motion Blur Visualization / 极简 motion blur 教学 shader

- 原站：https://www.shadertoy.com/view/XdXXz4
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdXXz4-Motion_Blur_Visualization.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：2 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 motion blur 教学 shader。它把同一个运动圆盘分成六列，分别展示不同帧率下的离散采样和时间积分结果，用 32 次历史采样近似曝光时间内的模糊。

**做法拆解**

### 当前代码阅读 单 Image pass。画面被 iResolution.xy / vec2(6,1) 切成六个横向 view，每个 view 对应 60、30、15 FPS 的 sharp / blur 对比。scene 只画一个按时间在 y 方向振荡的圆，circle 用 smoothstep 生成带 alpha 的红色圆盘。 mainImage 先把时间量化到当前 view 的模拟帧率，再画 sharp mainCol。Blur 版本在一个 1/15 秒窗口内最多采样 32 次历史 scene，不同 view 通过条件限制采样数，再归一化叠加。鼠标点击可隐藏某类列，方便对比。 ### 教学拆解建议 - 标签建议：motion blur、时间积分、帧率量化、教学可视化、曝光窗口、2D scene sampling。 - 手册中应把 scene(uv,t-dt) 多次叠加解释成 shutter integration。 - 可补充说明该例没有遮挡顺序和深度问题，不能直接代表 3D velocity blur。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：教程样本。 学习说明： 一个极简 motion blur 教学 shader。它把同一个运动圆盘分成六列，分别展示不同帧率下的离散采样和时间积分结果，用 32 次历史采样近似曝光时间内的模糊。 学习要点： - 这篇把同一个红色圆盘拆成六列对比，说明教学 s…

**独特亮点**

教学 shader 可以把多个条件并排画在同一屏，减少文字解释。；时间量化能模拟低帧率抖动，不需要真的降低渲染帧率。；运动模糊的本质是曝光窗口积分；用多次 scene(uv, t；dt) 叠加最直观。；鼠标隐藏对比列是很轻量的交互检查方式。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#572 LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”...、#503 Analytic Motionblur 2D / 解析 2D 运动模糊示例、#533 ValleyRace / 面向速度感的多 pass 程序场景、#872 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader

**边界与注意**

- 这里只处理 2D 形状的时间采样，不涉及深度、遮挡或 velocity buffer。
- 32 次采样是教学近似，真实实时渲染通常会用更便宜的屏幕空间速度模糊。
- Shadertoy 必须接近 60 FPS，低性能环境会影响原描述中的帧率比较。

### #885 [SH16B] valley flight / 山谷飞行 raymarch

- 原站：https://www.shadertoy.com/view/XldGR7
- 深读：[doc](../../../01-深读源文档/逐篇分析/XldGR7-_SH16B_valley_flight.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_valley_flight_motionblur）
- 技术标签：Voronoi、Worley 与最近特征点搜索、程序地形、LOD 与大尺度景观
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 1；预览 完整可预览

**为什么读它**

一个山谷飞行 raymarch。Buffer A 用纹理高度场和 Voronoi 云生成峡谷/天空，并把距离写入 alpha；Image pass 根据相机运动方向和深度做方向性 motion blur，形成贴地高速飞行的冲击感。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的两 pass。Buffer A 负责真实场景渲染：heightmap() 和 bump() 从两张纹理采样出地形大形与细节，scene(point) 把山谷写成高度场距离，并混合 bump、heightmap 和沿 z 方向蜿蜒的 valley mask。天空的 sky(point) 使用 3D Voronoi 噪声构造云体 SDF。 主循环分两段：先用 256 步 raymarch 地形；如果没有命中，就用 96 步 raymarch 云层。地形命中后计算差分法线、soft shadow、漫反射、高光、雾和天空色。Buffer A 的 alpha 写入 totalDistance，供后处理判断运动模糊强度。 Image pass 读取 Buffer A，并重新构造当前相机方向。它按视线方向估算屏幕空间 blur direction，用 alpha 距离推出 dist，再做 8 次采样的方向性 motion blur，最后 Reinhard tonemapping 和 gamma。iChannel1 的噪声纹理用于 dither 模糊采样位置。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:texture /media/a/85a6d68622b36995ccb98a89bbb119edf167c914660e4450d313de049320005c.png<br>0:buffer B…

**独特亮点**

地形主渲染和运动模糊后处理拆 pass，可以保留深度信息用于 blur 强度。；高度纹理加程序 valley mask 是低成本峡谷生成方式。；云体可用单独 SDF 逻辑在 miss terrain 时才采样，节省主路径成本。；blur 方向由相机 ray 估算，比固定屏幕径向模糊更贴近飞行方向。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#951 Volcanic / 外星火山地形 shader、#7 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”、#494 Cloudy Terrain / 体积树林和云层的地形飞行场景、#283 English Lane / 无限英式乡间小路场景系统

**边界与注意**

- 依赖两张纹理资源，缺失时地形和噪声都会变味。
- 地形和云的 raymarch 步数较高，移动端压力大。
- 后处理 motion blur 是屏幕空间近似，不能处理真实遮挡重投影。

### #283 English Lane / 无限英式乡间小路场景系统

- 原站：https://www.shadertoy.com/view/fsXXzX
- 深读：[doc](../../../01-深读源文档/逐篇分析/fsXXzX-English_Lane.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_path_driven_large_scene_reprojection_quality）
- 技术标签：程序地形、LOD 与大尺度景观、材质载荷、对象装配与复杂 Map 查询、云、烟、雾的多尺度密度场、包围代理、分层查询与混合加速、Quadtree、Octree 与层次格网查询
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 6；预览 完整可预览

**为什么读它**

一个无限英式乡间小路场景系统。它用可导的蜿蜒 lane 曲线生成道路和地块边界，在路径周围程序放置草、树篱、灌木、松树和墙体，并通过行走到飞行的相机循环、球壳云层、阴影和多帧重投影合成出可漫游的乡村景观。

**做法拆解**

### 当前代码阅读 这是大型多 pass 工程。Image、Buffer A、Buffer B 只是宏入口，几乎所有逻辑都在近 3000 行 Common 中。它采用双 buffer 的重投影模式：Buffer A 按子像素象限渲染当前帧局部，Buffer B 保存相机数据，Image 用最近几帧重投影合成，降低完整场景 raymarch 的成本。 场景结构由路径系统驱动。wavyLaneFuncAndDerivative 生成每条 lane 的曲线和导数，sdWavyLane/EvalClosestPath 找到当前点到最近小路/地块边界的距离。AddContributionPath 添加地面小路并沿曲线局部坐标做位移；AddContributionGrass 加草地；AddContributionTrees 在网格点和路径带附近放置树、松树和灌木。pine_tree_cross_section/sdRevolutionPine 用旋转截面生成松树形体。 天空不是简单渐变，cloudDensity 在球壳高度带中定义云密度，traceClouds 预烘/采样云层。walkAndFlyCamera 让相机沿 lane 行走，再在一个约 50 秒循环中飞起并切换到下一条 lane。mainScene 统一做视线、阴影 pass、材质、天空和后处理。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。 学习说明： 一个无限英式乡间小路场…

**独特亮点**

场景可以围绕“曲线路径距离场”组织，路、墙、草、树都从同一套最近路径关系派生。；多帧/子像素重投影能让超重场景在 Shadertoy 限制下保持可运行。；行走/飞行相机不仅移动位置，还要混合路径切线、高度和鼠标观察，才能保持舒服的漫游感。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#951 Volcanic / 外星火山地形 shader、#494 Cloudy Terrain / 体积树林和云层的地形飞行场景、#7 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”、#533 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 源码采用 CC BY-NC-SA；适合作本地学习分析，公开复用或训练分发需要按授权处理。
- Common 极大且宏很多，后续应拆成路径系统、植被系统、云层、重投影四个独立文档。
- 本地截图是某一时刻，不能完整展示 50 秒行走到飞行再切 lane 的循环。

### #494 Cloudy Terrain / 体积树林和云层的地形飞行场景

- 原站：https://www.shadertoy.com/view/MdlGW7
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdlGW7-Cloudy_Terrain.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_volume_forest_cloud_motion_vector_quality）
- 技术标签：程序地形、LOD 与大尺度景观、云、烟、雾的多尺度密度场
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 2；预览 完整可预览

**为什么读它**

一个体积树林和云层的地形飞行场景。它用高度场生成地表，用体积密度模拟成片树冠，用另一个体积层生成低云，并在后处理里用速度向量做运动模糊，形成高速掠过森林和湖区的朦胧自然景观。

**做法拆解**

### 当前代码阅读 Buffer A 是主渲染，Image pass 做运动模糊和暗角。envelope 用纹理决定地形/植被高度和湖区，mapTerrain 是高度场距离，raymarchTerrain 命中地形。mapTrees 把 0 到 1 高度范围内的密度解释成树林，并根据高度比例、纹理、法线和湖区 mask 生成颜色/密度。 raymarchTrees 从地形命中附近开始向前体积合成树林，mapClouds/raymarchClouds 再对上方云层做线性体积 marching。Image pass 读取 Buffer A 里的速度编码，对当前帧沿速度方向采 32 次形成 motion blur。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。 学习说明： 一个体积树林和云层的地形飞行场景。它用高度场生成地表，用体积密度模拟成片树冠，用另一个体积层生成低云，并在后处理里用速度向量做运动模糊，形成高速掠过森林和湖区的朦胧自然景观。 学习要点： - 这是分层体积自然场景：高度场地表、体积树林、平面湖面、低云层和 motion blur 后处理各司其职。 - 远景树林可以用地表上方 0..1 高度范围内的密度层表示，不必实例化单棵树模型。 - 地形、树林、云层、湖面适合分阶段求交/合成，而不是强行塞进一个统一距离场。 - Buffer A 把速度向量压进 alpha，再由 Image pass 沿速度采 32 次，是昂贵飞行场景做速度感…

**独特亮点**

远景树林可用体积密度层表示，不必实例化树模型。；地形、树林、云层可以分成不同 raymarch 阶段叠加。；在 alpha/速度通道编码 motion vector，可给昂贵场景加速度感。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#951 Volcanic / 外星火山地形 shader、#283 English Lane / 无限英式乡间小路场景系统、#7 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”、#885 [SH16B] valley flight / 山谷飞行 raymarch

**边界与注意**

- 源码有明确严格限制；本地学习可以，公开/训练/复用必须过滤。
- 树木是体积错觉，近距离不会成立。
- 本地截图偏糊，这是 motion blur 和体积采样共同结果。

### #503 Analytic Motionblur 2D / 解析 2D 运动模糊示例

- 原站：https://www.shadertoy.com/view/MdSGDm
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdSGDm-Analytic_Motionblur_2D.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit_analytic_2d_motionblur_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析 2D 运动模糊示例。它不靠多次时间采样，而是把线性移动圆盘对像素的扫掠覆盖写成二次方程，直接求出一帧快门内该像素被圆盘覆盖的时间比例，并用这个比例混合出平滑的运动拖影。

**做法拆解**

### 当前代码阅读 单 Image pass，MIT license。diskWithMotionBlur 是核心：把像素点 puv 和一个线性移动圆盘的位置/半径 dpr、速度 dv 代入 swept disk 判断。圆盘在一帧快门时间内经过像素的覆盖条件会变成二次方程，h=b*b-a*c 是判别式；若有交点，就算出进入/离开时间 ta/tb，以 tb-ta 作为覆盖率混合颜色。 getPosition 和 getVelocity 用同一组正弦轨道公式生成圆盘当前位置与解析速度，避免数值差分。主循环生成 16 个不同半径/颜色的 disk，每个用 diskWithMotionBlur 叠到背景上。最后做 gamma 和少量噪声。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。 学习说明： 一个解析 2D 运动模糊示例。它不靠多次时间采样，而是把线性移动圆盘对像素的扫掠覆盖写成二次方程，直接求出一帧快门内该像素被圆盘覆盖的时间比例，并用这个比例混合出平滑的运动拖影。 学习要点： - 运动模糊可转化为“像素与 swept shape 的时间覆盖率”，不一定需要 temporal supersampling。 - 若位置函数可微，最好显式写 getVelocity，避免帧间差分误差。 - 对圆盘/胶囊类 2D 物体，解析 blur 非常便宜且干净。 - MIT license 让它适合作为算法教学/复用样本。 练习方向： - 先推导单个线性移动圆盘：把 d…

**独特亮点**

运动模糊可转化为“像素与 swept shape 的时间覆盖率”，不一定需要 temporal supersampling。；若位置函数可微，最好显式写 getVelocity，避免帧间差分误差。；对圆盘/胶囊类 2D 物体，解析 blur 非常便宜且干净。；MIT license 让它适合作为算法教学/复用样本。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#568 Reprojection II / cubemap 重投影实验、#872 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader、#865 Motion Blur Visualization / 极简 motion blur 教学 shader、#533 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 当前只覆盖线性移动 disk，复杂形状或旋转物体需要重新推导。
- 多个物体的遮挡关系只是顺序混色，不是严格透明/深度合成。
- 这是 2D 技法，不适用于一般 3D raymarch 场景的全局运动模糊。

### #568 Reprojection II / cubemap 重投影实验

- 原站：https://www.shadertoy.com/view/Msf3z4
- 深读：[doc](../../../01-深读源文档/逐篇分析/Msf3z4-Reprojection_II.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：球、平面、盒与解析最近命中、镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input cubemap 2；预览 完整可预览

**为什么读它**

一个 cubemap 重投影实验。它用解析几何搭出室内庭院的柱子、楼层和地面，再把 cubemap 投射回这些表面，并用模糊环境图做反射，让一张环境图获得近似 3D 视差。

**做法拆解**

### 当前代码阅读 核心是把 cubemap 当作场景材质与反射来源。TraceFloor、TraceColumn、TracePillar、TraceBuildingSide、TraceScene 用解析几何追踪地面、柱体、楼板和建筑面；Project 与 SceneColor 把 cubemap 图像投射到命中的 3D 表面，再用另一张模糊 cubemap 做反射或近似环境光。 这类作品的重点不是生成新几何，而是“把已有全景图变成可移动相机下的近似 3D 场景”。点击显示网格的功能也说明作者关心投影误差和几何对齐。 ### 教学拆解建议 - 标签建议：cubemap 重投影、代理几何、image-based rendering、解析 trace、模糊环境反射、调试网格。 - 教学中应明确它解决的是“单张环境图的近似 3D 视差”，不是完整 3D 重建。 - 可与 parallax mapping、skybox projection、photogrammetry proxy geometry 关联。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个 cubemap 重投影实验。它用解析几何搭出室内庭院的柱子、楼层和地面，再把 cubemap 投射回这些表面，并用模糊环境图做反射，让一张环境图获得近似 3D 视差。 学习要点： - 对照片或 cubemap 做粗几何代理，可以得到比平面贴图更强的空间感。 - 解析 t…

**独特亮点**

对照片或 cubemap 做粗几何代理，可以得到比平面贴图更强的空间感。；解析 trace 比通用 SDF 更适合柱子、地面、墙面这类规则建筑。；一张清晰 cubemap 负责投影材质，另一张模糊 cubemap 负责反射/环境。；调试网格对重投影类 shader 很重要，可以暴露投影拉伸和接缝。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#572 LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”...、#951 Volcanic / 外星火山地形 shader、#850 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo、#835 Tissue / 把二维纹理堆叠成组织隧道的 shader

**边界与注意**

- 真实几何只是近似代理，视角变化太大时会露出错位。
- 依赖 cubemap 资源，不是完全程序生成。
- 本地截图中部分柱廊较暗，细节仍受输入贴图质量限制。

### #850 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo

- 原站：https://www.shadertoy.com/view/XdlGzH
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdlGzH-Reprojection.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 图像到 3D proxy 场景的重投影 demo。它用 raymarch 命中简单建筑/路面距离场，再根据命中点和对象参数从原始街景纹理取样，让平面照片呈现出可转视角的三维断裂和投影关系。

**做法拆解**

### 当前代码阅读 GetDistanceScene 定义了若干 box/墙面/路面组成的简单距离场，并返回对象 id 以及可能的局部参数。Raymarch 从相机射线求交，GetCameraRayLookat 构造看向兴趣点的相机。GetColor 命中场景后，根据命中位置、物体 id 和投影坐标从输入 texture 中采样。 描述里说“Click in window to see grid over 3d scene”，说明它还支持点击显示网格，帮助检查投影在几何上的落点。截图中的街景来自外部纹理，shader 的价值在于 reprojection 过程：把 2D 图像重新映射到 raymarched 3D proxy geometry 上。 ### 教学拆解建议 - 教学书中可作为“投影纹理/重投影”小节开篇，与屏幕空间 reprojection 和 temporal reprojection 区分。 - 可补一张从相机原点投射到 proxy geometry 的示意图。 - 前端标签建议补 image-reprojection、proxy-geometry、projective-texturing、external-texture。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交。难度 3，定位：核心样本。 学习说明： 一个 2D 图像到 3D proxy 场景的重投影 demo。它用 raymarch 命中简单建筑/路面距离场，再根据命中点和…

**独特亮点**

简单 box proxy geometry 就能解释一部分照片透视，用于图像空间重建演示。；命中函数除了距离，还可以返回 object id 和局部参数，方便不同面使用不同 UV。；网格 overlay 是调试 reprojection 是否稳定的好办法。；这类 shader 适合做图像到粗 3D 的教学样例。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#568 Reprojection II / cubemap 重投影实验、#835 Tissue / 把二维纹理堆叠成组织隧道的 shader、#872 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader、#572 LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”...

**边界与注意**

- 源码中未看到明确许可声明，且输入街景纹理来源需要单独追踪。
- 场景几何只是近似 proxy，不是完整城市模型。
- 分类时应标为 image reprojection / proxy geometry / raymarch mapping。

### #462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...

- 原站：https://www.shadertoy.com/view/md2GWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/md2GWW-_In_rcia_2022_Glowing_Fibers.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、景深、CoC、Bokeh 与镜头采样、球、平面、盒与解析最近命中
- Pass/Input：pass common 1，image 1；input music 1；预览 完整可预览

**为什么读它**

一个 live coding 风格的发光纤维 raycasting shader。它把空间中的许多局部平面当作纤维截面，沿时间函数弯曲纤维曲线，并用多次时间/焦距采样制造运动模糊和景深，最终得到灰阶发光丝束。

**做法拆解**

### 当前代码阅读 Image pass 引入 music 输入，但主图像代码主要使用 iTime、BPM 修正时间和随机种子驱动，没有直接采样音频频谱。hash12、perlin1d、stepNoise 和 fiberShape 负责生成纤维沿长度方向的周期性弯曲轮廓。 核心循环分两层：外层 nS 次采样用于 motion blur 和 DOF，内层最多 50 次把空间切成一系列纤维平面并做 raycasting。命中后根据 fiberShape 的梯度调整法线，用视线、伪光照、随机 ID 和沿线滚动的亮点叠加强发光。common.glsl 中保留了相近的 live coding 版本，image.glsl 是整理后的主实现。 ### 教学拆解建议 - 标签建议：live coding、平面求交、光纤、motion blur、DOF、BPM 时间、非频谱音乐语境。 - 手册中应说明“音频元数据存在”和“代码未直接 FFT 响应”的区别。 - 可补一张截面图，说明平面交点如何被 fiberShape 转成弯曲细管。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：案例样本。 学习说明： 一个 live coding 风格的发光纤维 raycasting shader。它把空间中的许多局部平面当作纤维截面，沿时间函数弯曲纤维曲线，并用多次时间/焦距采样制造运动模糊和景深，最终得到灰阶发…

**独特亮点**

纤维/管线不一定要建真实圆柱，可以用“平面命中 + 曲线截面”近似。；把 motion blur 与 DOF 放在同一个外层采样循环里，适合 demoscene 快速出效果。；用曲线函数差分得到局部梯度，可为非 SDF 形状补一个可用法线。；live coding 作品整理时应区分 common 中的草稿/备份和 image 中的最终主逻辑。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#951 Volcanic / 外星火山地形 shader、#872 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader、#568 Reprojection II / cubemap 重投影实验、#533 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 50 个平面乘多次采样成本较高，画质强依赖采样数。
- 图像 pass 虽有 music 输入元数据，但当前源码没有明确 FFT 驱动，不能当作音频响应 shader 归类。
- 灰阶强噪声是风格的一部分，批量截图的单帧不一定代表动效最佳时刻。

### #828 The Eye / 极坐标重复盒子加时间采样模糊的 2D shader

- 原站：https://www.shadertoy.com/view/Xd2XDm
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xd2XDm-The_Eye.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：2 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_polar_box_motion_blur_eye_deep）
- 技术标签：平铺、极坐标、对称与重复图案、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标重复盒子加时间采样模糊的 2D shader。它把屏幕坐标转成角度和半径，用 triangle wave 在角向和径向切出矩形环格；每个 ring 的旋转速度、重复数和宽度由 hash 决定；20 次时间抖动采样形成 motion blur，再加 RGB 位置错采、闪白脉冲和径向衰减，得到迷幻眼状 tunnel 图案。 在学习地图里，它是“极坐标图案如何做动态”的案例。它说明强烈运动感不一定需要 3D，相位、ring id、hash 和时间多采样就足够。

**做法拆解**

### 当前代码阅读 基础波形是 tri(float x, float s)： 它把输入坐标折成三角波，适合做周期条纹。pix(vec2 p, float t, float s) 先根据时间更新种子，再把点转极坐标： id 是径向 ring 编号。每个 ring 用 hash 决定角速度、角向重复数量和条纹厚度： 真正的图案距离由两个方向取最大值：角向 triangle wave 负责放射扇区，径向 triangle wave 负责圆环格线： * pol.y 让角向线宽随半径变化，否则靠中心角度线会过密。smoothstep 把距离转成白色块。 pix2 叠了三层： 第一层是主图案，第二层做差挖掉一部分，第三层低频大结构让画面不只是一圈硬格子。 blur(vec2 p) 是运动模糊。它循环 20 次，用 hash2 对时间做微小随机抖动： 这不是屏幕后处理读取历史帧，而是在单帧内多次评估不同时间相位，近似 temporal blur。随后加一个随时间指数衰减的闪白脉冲： 主函数还做了三件风格化：屏幕整体随机抖动；RGB 三通道从略微不同位置采样 blur，形成色差；最后用不同 gamma、径向衰减和 sRGB gamma 让中心亮块更像复古发光图案。 ### 教学拆解 建议按五步读： 1. 先读 tri，理解周期三角波如何生成条纹。 2. 再读 pol = vec2(atan,length)，理解眼状图案来自极坐标。 3. 再读 id = floor(radius*scl)，理解每个圆环如何获得独立随机参数。 4. 再读 max(angular, radial)，理解矩形/窗格是两组条纹交集。 5. 最后读 blu…

**独特亮点**

极坐标适合制作眼睛、隧道、雷达、唱片、虫洞等径向图案。；ring id 加 hash 可以让每圈拥有独立速度和重复数。；max(角向距离, 径向距离) 能得到盒状环格，而不是单纯射线或圆环。；单帧多次评估不同时间相位，可以近似 motion blur。；RGB 通道错位采样是低成本复古色散。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#872 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader、#572 LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”...、#951 Volcanic / 外星火山地形 shader、#462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...

**边界与注意**

- 它是 2D 图案，不是写实眼球材质或虹膜结构。
- 20 次 blur 采样会提高成本，移动端需要降低次数。
- 图案完全由 hash 控制，局部形状难以像手工设计那样精确。

### #835 Tissue / 把二维纹理堆叠成组织隧道的 shader

- 原站：https://www.shadertoy.com/view/XdBSzd
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdBSzd-Tissue.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、纹理坐标、过滤、LOD 与重采样、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把二维纹理堆叠成组织隧道的 shader。它将屏幕坐标卷成圆柱，再沿深度扫描 128 层纹理高度场，结合时间/空间采样、纹理差分光照和粉色调色，形成穿行在柔软 tissue 管道中的画面。

**做法拆解**

### 当前代码阅读 这是 2D 平面变形和层叠纹理实验。主函数先做 per-pixel 随机和 8 次时间/空间 supersampling，再把屏幕坐标 q 转成圆柱坐标 r = vec2(length(q), angle)，相当于把平面图案卷进一个管道。 每个样本内部有 HSAMPLES=128 层深度扫描：uv.z 表示层深，uv.xy 根据半径和深度变换后去采样纹理；当纹理高度小于当前层深时停止，相当于在纹理高度场里找表面。后面用相邻纹理差分估计 diffuse，并混合多次纹理颜色、深度衰减和中心雾化，得到柔软组织隧道。 ### 教学拆解建议 - 教学书中和 Storm、Clouds 类体渲染对比：一个是纹理切片命中，一个是密度积分。 - 可补“2D texture height threshold -> pseudo volume surface”的图解。 - 前端标签建议补 texture-volume、cylindrical-mapping、restricted-iq-reference。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：相机射线与解析几何求交、云、雾、烟与体积积分。难度 3，定位：核心样本。 学习说明： 一个把二维纹理堆叠成组织隧道的 shader。它将屏幕坐标卷成圆柱，再沿深度扫描 128 层纹理高度场，结合时间/空间采样、纹理差分光照和粉色调色，形成穿行在柔软 tissue 管道中的画面。 学习要点： - 这篇是 texture-driven pseudo volume：没有真实体素数据，而…

**独特亮点**

2D 纹理高度场可以通过多层扫描伪装成体积隧道。；length + atan 的圆柱映射适合把平面纹理卷成管腔。；深度层 uv.z 可同时控制遮挡、颜色和雾化。；少量随机采样能减少层叠纹理的规则 banding。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#572 LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”...、#951 Volcanic / 外星火山地形 shader、#568 Reprojection II / cubemap 重投影实验、#850 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo

**边界与注意**

- 源码头部明确禁止再分发和 AI 训练；这里只能作为本地理解资料。
- 它是艺术化组织质感，不是解剖或医学模拟。
- 层扫描成本高，且依赖输入纹理质量。

### #872 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader

- 原站：https://www.shadertoy.com/view/Xl2GRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xl2GRc-Twisted_Columns.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 运动模糊、重投影与时域屏幕效果
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 纹理扭曲/柱阵旋涡 shader。它把屏幕分成可抗锯齿的柱状 segment，对纹理坐标施加旋转和运动模糊，生成复古 demo 风格的 Twisted Columns 效果。

**做法拆解**

### 当前代码阅读 代码只有一个 image pass，核心函数 segment 把屏幕空间拆成多段柱状/环状区域，然后对采样坐标做旋转、扭曲、抗锯齿和 motion blur。原描述提到基于 Ring Twister，且可以取消注释看 columns，说明它本质是 2D texture coordinate warp。 这个 shader 的价值在于“低成本复古扭曲”：用少量几何分段和纹理采样就能得到厚重的旋涡柱面，不需要 raymarch 或真实圆柱建模。 ### 教学拆解建议 - 标签建议：复古 demo、twister、极坐标纹理扭曲、segment alpha、motion blur、纹理滤波。 - 教学中应明确：视觉“柱体”来自屏幕空间分段，不是真实 3D 圆柱。 - 可与 tunnel、log-polar Truchet、Pretty Hip 一起放在 2D 坐标变换路径。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：案例样本。 学习说明： 一个 2D 纹理扭曲/柱阵旋涡 shader。它把屏幕分成可抗锯齿的柱状 segment，对纹理坐标施加旋转和运动模糊，生成复古 demo 风格的 Twisted Columns 效果。 学习要点： - 这条是复古 2D 坐标扭曲/twister 案例，不是真实 3D 柱体或 raymarch 场景。 - 屏幕坐标先转为极坐标 st=(length, atan)，半径分环…

**独特亮点**

屏幕空间 segment 可以模拟柱面结构，不必真的建 3D 圆柱。；对纹理坐标做极坐标扭曲是 tunnel、twister、spiral 的常用套路。；抗锯齿和 motion blur 能让简单 2D trick 看起来更高级。；纹理图案的方向性会显著增强扭转感。

**学习动作**

- 在源码中定位“运动模糊、重投影与时域屏幕效果”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#951 Volcanic / 外星火山地形 shader、#462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...、#572 LEGO Denoising / 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”...、#568 Reprojection II / cubemap 重投影实验

**边界与注意**

- 效果强依赖输入纹理，换图后风格会明显变化。
- 不是物理柱体，无法提供真实遮挡或空间导航。
- 视觉目标很单一，更适合作为 postprocess/retro trick 模块。
