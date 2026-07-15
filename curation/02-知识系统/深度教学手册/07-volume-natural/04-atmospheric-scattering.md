# 7.4 光学深度、大气散射与行星天空

[返回教学手册目录](../说明.md)

所属阶段：07 体积场与自然现象

理解视线/光线双积分、Rayleigh/Mie 和行星壳层。

## 学习定位

### 要掌握的概念

- 光学深度、大气散射与行星天空
- 理解视线/光线双积分、Rayleigh/Mie 和行星壳层。

### 练习目标

- 在源码中定位“光学深度、大气散射与行星天空”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先分清主体来自表面、噪声还是体积积分，再看光照、消光和步长如何形成自然现象；相机、曝光和调色通常也是算法的一部分。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | Fast Atmosphere 是一个面向实时用途的半物理大气散射 shader。它把昂贵的大气积分压缩为 GetAtmosphere 近似函数，再用多 buffer 缓存地形、云层和遮挡，最终得到日落地表、空中透视和太空视角都可用的行星… | [doc](../../../01-深读源文档/逐篇分析/lcfSRl-Fast_Atmosphere.md) |
| #680 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_raymarch） | Overcast Cloud 可作为“高成本大气云层镜头”的综合案例。复刻时不要直接照搬 1800 行，而是拆成四层：云高度缓存、云层距离/密度函数、大气散射积分、前景窗口和镜头 flare 合成。 | [doc](../../../01-深读源文档/逐篇分析/tl33Rn-Overcast_Cloud.md) |
| #759 Atmospheric scattering explained / MIT 许可的大气散射教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | MIT 许可的大气散射教学 shader。它用行星球壳、Rayleigh/Mie 系数、臭氧吸收和双层积分计算视线上的天空颜色，代码注释直接解释 optical depth、phase function、scale height 和 li… | [doc](../../../01-深读源文档/逐篇分析/wlBXWK-Atmospheric_scattering_explained.md) |
| #110 Orbital Flights / 单 Image pass 的地球轨道飞行 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_orbital_atmosphere_camera_paths） | Orbital Flights 是一个单 Image pass 的地球轨道飞行 shader。它把地球、大气层、云层、太阳/月球遮挡和 8 条慢速镜头路径放进同一套空间尺度里，通过 Rayleigh/Mie 相位函数、云层贴图和 Kepl… | [doc](../../../01-深读源文档/逐篇分析/4lVGRy-Orbital_Flights.md) |
| #598 Real time PBR Volumetric Clouds / 实时体积云学习案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_clouds） | 一个实时体积云学习案例。它把云层建成地球周围的球壳，在球壳内采 packed 3D noise 得到密度，再分别对视线散射、太阳可见性、体积光和大气散射做低步数积分，通过 Bayer dither 和 tone mapping 获得可实时… | [doc](../../../01-深读源文档/逐篇分析/MstBWs-Real_time_PBR_Volumetric_Clouds.md) |
| #224 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个把多个 Shadertoy 天气/天空/海面技巧拼成单 pass 的环境系统。当前画面是海面日出，但代码内部实际包含大气散射、云层、海面反射、月亮、星空、极光、彩虹、雨雪和烟花等模块。 | [doc](../../../01-深读源文档/逐篇分析/cdlyWr-Imposter_Syndrome.md) |
| #393 Atmospheric Scattering Sample / 大气散射教学样本 | 已深读，已有二次复查记录（reviewed_visual_and_code_atmospheric_rayleigh_mie_scattering_quality） | 一个大气散射教学样本。它把行星和大气建成同心球壳，沿视线积分 Rayleigh/Mie 密度，并沿太阳方向估算光学厚度，从而得到行星边缘的蓝色外晕和红橙色地平线辉光。 | [doc](../../../01-深读源文档/逐篇分析/lslXDr-Atmospheric_Scattering_Sample.md) |
| #964 Atmosphere system test / 真实尺度参数的大气散射测试 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个真实尺度参数的大气散射测试。它把地球和大气都建成球体，先求射线穿过大气的区间，再沿视线和太阳方向双重积分 Rayleigh/Mie 密度，得到行星边缘和天空透射色。 | [doc](../../../01-深读源文档/逐篇分析/XtBXDz-Atmosphere_system_test.md) |

### 横向比较顺序

- 光学深度与大气散射：6 个。先读 #393 Atmospheric Scattering Sample / 大气散射教学样本、#323 doski canady / 球形大气散射和反射云海 shader、#759 Atmospheric scattering explained / MIT 许可的大气散射教学 shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 密度场采样与体积积分：3 个。先读 #964 Atmosphere system test / 真实尺度参数的大气散射测试、#598 Real time PBR Volumetric Clouds / 实时体积云学习案例、#287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- Hash、噪声与多频程序信号：1 个。先读 #110 Orbital Flights / 单 Image pass 的地球轨道飞行 shader，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。

本章学习目标：理解视线/光线双积分、Rayleigh/Mie 和行星壳层。

## 本章技术分布

- Shader 数量：10
- 难度范围：4-5
- 角色结构：参考 4，进阶 4，封顶 1，核心 1
- 预览能力：完整可预览 9，视觉可预览 1
- 整理质量：初次深读 10，二次复查 10，二次审计候选 10

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 云、烟、雾的多尺度密度场 | 7 |
| 星空、星云、行星与弯曲射线路径 | 6 |
| 波面、海洋、水滴与水面光学 | 3 |
| 闪电、极光、霓虹与发光能量线 | 2 |
| 厚度、背光与次表面散射近似 | 1 |
| 曝光、Tone Mapping、Gamma 与调色 | 1 |
| 球、平面、盒与解析最近命中 | 1 |
| 随机采样、跨帧累积与历史有效性 | 1 |
| Dithering、量化与抗色带噪声 | 1 |
| fBM、Ridged 与多频分形信号 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 光学深度与大气散射（6）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 星空、星云、行星与弯曲射线路径、云、烟、雾的多尺度密度场、波面、海洋、水滴与水面光学。 本章目标仍然是：理解视线/光线双积分、Rayleigh/Mie 和行星壳层。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #393 Atmospheric Scattering Sample / 大气散射教学样本 | 4 | 进阶 | 行星大气可以拆成内球遮挡和外球采样范围。；视线积分加太阳方向二次积分，是体积散射的标准简化框架。；Rayleigh/Mie 相函数分开累积，便于调蓝天、霞光和前向散射。 |
| #323 doski canady / 球形大气散射和反射云海 shader | 4 | 核心 | 把云密度并入 Mie 项，可以用同一套散射积分处理天空和云。；低成本水面反射可通过翻转射线 y 分量并加入噪声扰动实现。；鼠标控制太阳方向适合快速调试不同日照角度。；物理尺度常量… |
| #759 Atmospheric scattering explained / MIT 许可的大气散射教学 shader | 4 | 进阶 | 把大气层视为外球壳，先求 ray 进入/离开区间，再只在该区间积分。；同时维护 view optical depth 和 light optical depth，才能解释天光颜色… |
| #675 The sun, the sky and the clouds / 天空现象混合实验 shader | 4 | 参考 | 天空 shader 可以同时保留物理积分和屏幕空间近似，根据时段混合使用。；鼠标太阳位置能让天空颜色、云亮度和水面反射快速联动。；将星空、极光、雨滴做成可选模块，便于同一框架覆盖… |
| #224 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas... | 5 | 参考 | 把 Rayleigh/Mie 密度函数和云密度统一到 densities，后续散射积分就能同时处理天空和云。；视线 8 步、光线 4 步的低步数散射可以在单 pass 中保持可用… |
| #680 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例 | 5 | 封顶 | 将云高度缓存转成 cloud_start/cloud_end 之间的密度带，再在限定 trace range 内积分，是这篇云海成立的核心。；用 buffer 缓存云高度贴图，能… |

### 密度场采样与体积积分（3）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 星空、星云、行星与弯曲射线路径、云、烟、雾的多尺度密度场、曝光、Tone Mapping、Gamma 与调色。 本章目标仍然是：理解视线/光线双积分、Rayleigh/Mie 和行星壳层。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #964 Atmosphere system test / 真实尺度参数的大气散射测试 | 4 | 进阶 | 大气渲染先解球体求交，再只在大气段内积分，可避免无效采样。；主视线采样乘以太阳光方向采样，是单散射模型的最小骨架。；Rayleigh 与 Mie 相函数分开保留，便于之后调天空蓝… |
| #598 Real time PBR Volumetric Clouds / 实时体积云学习案例 | 4 | 进阶 | 2D 噪声贴图可以按 z slice 偏移模拟 3D noise，适合 WebGL 体积效果。；云层用球壳而不是平板，远景地平线更自然。；主视线积分和太阳方向 shadowing… |
| #287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader | 5 | 参考 | 把大气散射封装成单个 GetAtmosphere 函数，调用端只传相机、ray、距离、光向、光色、fog 和 occlusion，便于迁移到游戏或 Three.js 场景。；地形… |

## 案例详解

### #287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader

- 原站：https://www.shadertoy.com/view/lcfSRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/lcfSRl-Fast_Atmosphere.md)
- 学习位置：07 体积场与自然现象 / 光学深度、大气散射与行星天空
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：云、烟、雾的多尺度密度场、星空、星云、行星与弯曲射线路径、随机采样、跨帧累积与历史有效性
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 11，texture 6；预览 完整可预览

**为什么读它**

Fast Atmosphere 是一个面向实时用途的半物理大气散射 shader。它把昂贵的大气积分压缩为 GetAtmosphere 近似函数，再用多 buffer 缓存地形、云层和遮挡，最终得到日落地表、空中透视和太空视角都可用的行星大气效果。知识库中它适合作为“快速大气散射参考实现”和“多 pass 缓存式自然场景 renderer”的重点样本。

**做法拆解**

### 当前代码阅读 代码结构为 multi-buffer cached renderer，复杂度为 high。它不是普通反馈动画，而是把地形、遮挡、云和最终合成分到多个 buffer 中缓存/复用，再由 Image pass 做 FXAA 和抖动输出。 主要技术归类应收敛为：analytic atmospheric scattering、Rayleigh/Mie approximation、aerial perspective、terrain depth cache、cloud layer raymarching、god rays and occlusion buffer、planet intersection、multi-pass compositing、FXAA/dither postprocess。 - GLSL 行数：1487 - GLSL 字节数：46691 - 主要函数名：Cloud, CloudShape, ExpandPackedNormal, GetCamera, GetCloudShadow, GetFogWeight, GetRayleighMie, GetTemporalStability, GetTerrain, GetUV, Height, Lum, MarchTerrain, Noise, Noised, PhaseM, PhaseR, Random, Render, ResolveClouds, Terrain, TerrainNormal, TonemapACES, fxaa, hash11, hash12, hash14, hash21, hash32, mainImage, …

**独特亮点**

把大气散射封装成单个 GetAtmosphere 函数，调用端只传相机、ray、距离、光向、光色、fog 和 occlusion，便于迁移到游戏或 Three.js 场景。；地形深度、阴影/遮挡、云层和最终合成分 pass 缓存，比在一个 shader 中重复求所有信息更容易调试和优化。；用地形 depth buffer 沿光源方向重投影采样，可快速近似 god rays、地形阴影和空气遮挡。；云层可以作为单独体积层输出颜色/alpha/depth，最终再由大气散射统一合成，避免云和地形光照互相纠缠。；Image pass 只负责 FXAA/dither，让核心 renderer 和显示后处理保持分离。

**学习动作**

- 在源码中定位“光学深度、大气散射与行星天空”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#675 The sun, the sky and the clouds / 天空现象混合实验 shader、#224 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas...、#680 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#759 Atmospheric scattering explained / MIT 许可的大气散射教学 shader

**边界与注意**

- 它是 semi-physical/analytic approximation，不是完整多重散射物理模拟；很多常量是为视觉匹配调过的经验值。
- 云层仍有体积步进成本，关闭 clouds/terrain 等 feature 才能获得更高速度。
- 多 pass 和大量宏开关会增加迁移成本；工程复用时建议先移植 GetAtmosphere，再逐步接入 terrain/cloud/occlusion。

### #680 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例

- 原站：https://www.shadertoy.com/view/tl33Rn
- 深读：[doc](../../../01-深读源文档/逐篇分析/tl33Rn-Overcast_Cloud.md)
- 学习位置：07 体积场与自然现象 / 光学深度、大气散射与行星天空
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_raymarch）
- 技术标签：云、烟、雾的多尺度密度场
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 6；预览 完整可预览

**为什么读它**

Overcast Cloud 可作为“高成本大气云层镜头”的综合案例。复刻时不要直接照搬 1800 行，而是拆成四层：云高度缓存、云层距离/密度函数、大气散射积分、前景窗口和镜头 flare 合成。

**做法拆解**

### 当前代码阅读 代码结构是 common 宏入口驱动的 cloud cache + downsampled sky/cloud buffer + final composite，复杂度为 very high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：1803 - GLSL 字节数：69962 - 主要函数名：ApproximateSGIntegral, CloudPhaseFunction, CornetteSingleScatteringPhaseFu…

**独特亮点**

将云高度缓存转成 cloud_start/cloud_end 之间的密度带，再在限定 trace range 内积分，是这篇云海成立的核心。；用 buffer 缓存云高度贴图，能把昂贵噪声从每次采样中移出去。；用球壳求交先给云层限定 trace range，是大气/云场性能优化的核心。；云 phase function 可以不只用单一 HG；手工加入 fogbow / glory 波纹能显著增强真实摄影感。；先低分辨率算 sky/cloud，再在 final pass clamp 上采样，是复杂云层 shader 的实用折中。；近景舷窗 SDF 能让大尺度云海有“人眼所在位置”的空间叙事。

**学习动作**

- 在源码中定位“光学深度、大气散射与行星天空”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#675 The sun, the sky and the clouds / 天空现象混合实验 shader、#598 Real time PBR Volumetric Clouds / 实时体积云学习案例、#759 Atmospheric scattering explained / MIT 许可的大气散射教学 shader

**边界与注意**

- 作者在注释里说明云层不是完整球面体积，而是按当前垂直相机位置参数化的 flat band，因此物理泛化能力有限。
- 成本很高，源码也写明总体开销 prohibitive；工程复用时需要降采样、缓存、减少积分步数或拆到 compute。
- 当前没有建模飞机对 glory 的投影阴影，高太阳高度下颜色也可能偏白/米色。

### #759 Atmospheric scattering explained / MIT 许可的大气散射教学 shader

- 原站：https://www.shadertoy.com/view/wlBXWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/wlBXWK-Atmospheric_scattering_explained.md)
- 学习位置：07 体积场与自然现象 / 光学深度、大气散射与行星天空
- 难度与角色：4 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：星空、星云、行星与弯曲射线路径
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

MIT 许可的大气散射教学 shader。它用行星球壳、Rayleigh/Mie 系数、臭氧吸收和双层积分计算视线上的天空颜色，代码注释直接解释 optical depth、phase function、scale height 和 light ray sampling，适合作为天空/大气实现的基础参考。

**做法拆解**

### 当前代码阅读 这是 single image pass 的大气散射教程，源码顶部包含 MIT License 和详细更新日志。核心是 calculate_scattering()：沿视线采样大气，再从每个视线采样点沿太阳方向采样光路，计算光学深度、Rayleigh/Mie/absorption 的衰减和入射散射。 关键路径： - 常量区定义行星半径、气层半径、Rayleigh/Mie 系数、臭氧吸收系数、Mie 相函数参数 G、尺度高度和采样步数。 - calculate_scattering() 先求 ray 与大气球的进入/退出距离，再进行 primary ray integration。 - 每个 primary sample 计算海拔高度、Rayleigh/Mie 指数密度、臭氧吸收分布，并累积 view ray 的 optical depth。 - 内层 light ray loop 从采样点往太阳方向积分，得到该点能接收到多少太阳光。 - 相函数由 phase_ray 和 phase_mie 表示，最终与 beta_ray/beta_mie/attn 合成散射光，再用 opacity 混合 scene color。 - ray_sphere_intersect() 只保留给行星本体求交；大气求交已内联在 calculate_scattering() 中。 - skylight() 额外沿表面法线采样大气，用于给行星暗面补一点 sky light。 - mainImage() 选择 camera mode，读取鼠标或时间决定太阳方向，渲染行星和大气。 这个样本适合当作“物理参数可解释的大气散射骨架…

**独特亮点**

把大气层视为外球壳，先求 ray 进入/离开区间，再只在该区间积分。；同时维护 view optical depth 和 light optical depth，才能解释天光颜色和地平线衰减。；Rayleigh、Mie、absorption 分开命名，便于调参和教学。；HW_PERFORMANCE 控制采样步数，可在移动端和桌面端保留同一公式但不同质量。

**学习动作**

- 在源码中定位“光学深度、大气散射与行星天空”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#393 Atmospheric Scattering Sample / 大气散射教学样本、#680 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#675 The sun, the sky and the clouds / 天空现象混合实验 shader

**边界与注意**

- 这是教程级实现，不含多重散射、云、地表材质、大气透视缓存或 LUT 优化。
- 当前截图只验证默认 camera mode 和时间驱动太阳方向；没有抽检鼠标改变昼夜。
- 源码为 MIT License，复用时保留版权与许可文本。

### #110 Orbital Flights / 单 Image pass 的地球轨道飞行 shader

- 原站：https://www.shadertoy.com/view/4lVGRy
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lVGRy-Orbital_Flights.md)
- 学习位置：07 体积场与自然现象 / 光学深度、大气散射与行星天空
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_orbital_atmosphere_camera_paths）
- 技术标签：云、烟、雾的多尺度密度场、球、平面、盒与解析最近命中、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

Orbital Flights 是一个单 Image pass 的地球轨道飞行 shader。它把地球、大气层、云层、太阳/月球遮挡和 8 条慢速镜头路径放进同一套空间尺度里，通过 Rayleigh/Mie 相位函数、云层贴图和 Kepler 轨道相机营造近地轨道电影感。

**做法拆解**

### 当前代码阅读 代码结构初判为 single image pass，复杂度为 high。 主要技术归类为：planet-atmosphere: analytic sphere / atmosphere scattering；volumetric-rendering: cloud layer / atmospheric integration；lighting-materials: Rayleigh/Mie phase functions, shadowing and exposure；camera-paths: Kepler orbit and cinematic path scheduling；texture-sampling: cloud/noise texture sampling；interaction: keyboard fast-forward and mouse look offset。 - GLSL 行数：1342 - GLSL 字节数：45786 - 主要函数名：CornetteSingleScatteringPhaseFunction, HenyeyGreensteinPhaseFunction, Ie_ie_params_init, RayleighScattering, add_vec6, bounce_time, calcFallOff, calc_Fr_m, calc_Fr_r, calc_Ie_shaderfunc, calc_Iv, calc_angle, calc_rho, cloudMap, cloudSphereMap, contrast, earthShader, fb…

**独特亮点**

用解析球体交点、大气层高度和云层高度组织行星级空间尺度。；把 Rayleigh/Mie 相位函数、地影/月影和云影拆开，分别控制蓝边大气、日辉和云层遮挡。；用 Kepler orbit 和手写 look-at path 生成慢速轨道镜头，比自由相机更适合展示大尺度景观。；用键盘快进只改变时间推进，不破坏慢速镜头本身的构图节奏。；单 Image pass brute force 可以保留清晰结构，但如果工程化应考虑把大气或云层缓存到 buffer。

**学习动作**

- 在源码中定位“光学深度、大气散射与行星天空”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#675 The sun, the sky and the clouds / 天空现象混合实验 shader、#680 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#598 Real time PBR Volumetric Clouds / 实时体积云学习案例

**边界与注意**

- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 mainImage 线性阅读。

### #598 Real time PBR Volumetric Clouds / 实时体积云学习案例

- 原站：https://www.shadertoy.com/view/MstBWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/MstBWs-Real_time_PBR_Volumetric_Clouds.md)
- 学习位置：07 体积场与自然现象 / 光学深度、大气散射与行星天空
- 难度与角色：4 / 进阶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_clouds）
- 技术标签：云、烟、雾的多尺度密度场、Dithering、量化与抗色带噪声、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个实时体积云学习案例。它把云层建成地球周围的球壳，在球壳内采 packed 3D noise 得到密度，再分别对视线散射、太阳可见性、体积光和大气散射做低步数积分，通过 Bayer dither 和 tone mapping 获得可实时运行的云海效果。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的体积云和大气散射 shader。gatherPositions() 从屏幕坐标和鼠标生成视线、太阳方向和世界方向；rsi() 用 ray-sphere intersection 找云层上下边界，把地球半径、云底 cloudHeight 和云厚 cloudThickness 当成球壳处理。 云密度由 getClouds() 生成：Get3DNoise() 把一张 2D 噪声纹理当作 packed 3D noise 分层采样，然后叠加 1x、2x、7x、16x 四个频率，并用高度阈值让云只存在于云层中部。calculateVolumetricClouds() 沿视线做 16 步积分，累积 scattering，并用 transmittance 做 Beer 式衰减；getSunVisibility() 沿太阳方向做 12 步 shadowing，让云体内部有明暗遮挡。 大气部分由 calcAtmosphericScatter() 和 calcAtmosphericScatterTop() 计算 Rayleigh/Mie 近似，calculateVolumetricLight() 还会沿视线对高度雾做 8 步体积光积分，并通过 getCloudShadow() 让云影响光束。最后使用 robobo1221Tonemap() 和 gamma 输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:text…

**独特亮点**

2D 噪声贴图可以按 z slice 偏移模拟 3D noise，适合 WebGL 体积效果。；云层用球壳而不是平板，远景地平线更自然。；主视线积分和太阳方向 shadowing 分离，成本可控且光照层次明显。；Bayer dither 能减少低步数体积积分的 banding。；Rayleigh/Mie 相位函数和 powder 项是体积云光照的核心检索关键词。

**学习动作**

- 在源码中定位“光学深度、大气散射与行星天空”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#675 The sun, the sky and the clouds / 天空现象混合实验 shader、#287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#680 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#110 Orbital Flights / 单 Image pass 的地球轨道飞行 shader

**边界与注意**

- 注释也说明物理参数并不严格，属于视觉近似的 PBR/cloudscape。
- 步数较低，静帧可能有颗粒；提高质量会明显增加成本。
- 云形主要由单张噪声纹理和阈值控制，缺少天气图、coverage map 或多层风场。

### #224 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas...

- 原站：https://www.shadertoy.com/view/cdlyWr
- 深读：[doc](../../../01-深读源文档/逐篇分析/cdlyWr-Imposter_Syndrome.md)
- 学习位置：07 体积场与自然现象 / 光学深度、大气散射与行星天空
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线、波面、海洋、水滴与水面光学、星空、星云、行星与弯曲射线路径、云、烟、雾的多尺度密度场
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个把多个 Shadertoy 天气/天空/海面技巧拼成单 pass 的环境系统。当前画面是海面日出，但代码内部实际包含大气散射、云层、海面反射、月亮、星空、极光、彩虹、雨雪和烟花等模块。

**做法拆解**

### 当前代码阅读 单 Image pass，但代码是一个组合天气系统。前半部分定义大量宏开关和参数：云密度、rain/snow/fireworks、Rayleigh/Mie 散射、海面、月亮、太阳、aurora 等。densities 在大气高度 h=length(pos-C)-R0 上返回 Rayleigh 和 Mie 密度，并在 mincloudheight/maxcloudheight 之间把 cloud(pos+wind,t) 加入 Mie；rain/high-cloud 也作为额外密度项合入。 scatter 是天空主积分：先用 escape 求射线离开大气球的距离，再走 8 步视线积分，每步又用 4 步朝光源做 optical depth，累积 Rayleigh、Mie、太阳/月亮和 aurora 相关项。stars、meteorstorm、fireworks、lensFlare 等屏幕/方向空间函数随后叠加到颜色里。海面部分来自 Seascape 风格高度场：seaMap/seaMapHigh 叠加多 octave choppy wave，seaheightMapTracing 用二分式 height map tracing 找水面，seaGetNormal 算法线，getSeaColor 用 Fresnel、sky reflection、specular 和月光高光生成水色。最后主函数根据鼠标/默认太阳位置调参，混合天空和 getPixel 返回的海面颜色，再做 saturation、vibrance 和 hue shift。 ### 教学拆解建议 - 标签建议：大气散射、天气合集、云密度、Se…

**独特亮点**

把 Rayleigh/Mie 密度函数和云密度统一到 densities，后续散射积分就能同时处理天空和云。；视线 8 步、光线 4 步的低步数散射可以在单 pass 中保持可用帧率。；海面单独作为 height-field tracing，再和天空颜色按视线方向混合，是环境 shader 的常见拆法。；用宏开关保留多个天气模块，适合作为实验合集，但需要文档化默认组合。

**学习动作**

- 在源码中定位“光学深度、大气散射与行星天空”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#675 The sun, the sky and the clouds / 天空现象混合实验 shader、#287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#323 doski canady / 球形大气散射和反射云海 shader、#680 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例

**边界与注意**

- 代码主要是多来源 shader 的整合，参数耦合很强，维护和移植成本高。
- 大量宏默认关闭，单帧截图不能代表全部功能。
- 物理量和美术调参混在一起，调太阳高度会连带影响散射、海面和星空可见度。

### #393 Atmospheric Scattering Sample / 大气散射教学样本

- 原站：https://www.shadertoy.com/view/lslXDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/lslXDr-Atmospheric_Scattering_Sample.md)
- 学习位置：07 体积场与自然现象 / 光学深度、大气散射与行星天空
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_atmospheric_rayleigh_mie_scattering_quality）
- 技术标签：厚度、背光与次表面散射近似、星空、星云、行星与弯曲射线路径
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个大气散射教学样本。它把行星和大气建成同心球壳，沿视线积分 Rayleigh/Mie 密度，并沿太阳方向估算光学厚度，从而得到行星边缘的蓝色外晕和红橙色地平线辉光。

**做法拆解**

### 当前代码阅读 单 Image pass，是 GPU Gems 2 大气散射公式的教学实现。ray_vs_sphere 求视线和内外两个球壳的交点；density 用高度指数衰减表示大气密度；optic 沿一段路径积分光学厚度。 in_scatter 是主积分：沿相机视线采样 80 次，分别累积 Rayleigh 和 Mie 密度，并对每个采样点再沿太阳方向做 8 次 optic 估计外散射遮挡。phase_ray 和 phase_mie 决定不同散射相函数，k_ray、k_mie、k_mie_ex 控制波长依赖和消光。最后相机绕行星旋转，射线只在外层大气球和内层行星球之间积分。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：星空、星云、行星与宇宙尺度、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。 学习说明： 一个大气散射教学样本。它把行星和大气建成同心球壳，沿视线积分 Rayleigh/Mie 密度，并沿太阳方向估算光学厚度，从而得到行星边缘的蓝色外晕和红橙色地平线辉光。 学习要点： - 行星大气首先是同心球壳问题：内球负责遮挡地表，外球定义可积分的大气边界，射线只在两者之间采样。 - 高度指数衰减决定空气密度随海拔快速降低，这是大气边缘从厚红到薄蓝变化的基础。 - 主视线积分加太阳方向光学厚度估计，是单次散射的核心框架；每个采样点都要考虑太阳光到达那里时已经损失了多少。 - Rayleigh 和 Mie 要分开看：前者负责蓝色短波散射，后者负责尘埃/气溶胶式前向散射和地平线霞光。 - 这不是完整天空系统；缺少地表、云、多重散射…

**独特亮点**

行星大气可以拆成内球遮挡和外球采样范围。；视线积分加太阳方向二次积分，是体积散射的标准简化框架。；Rayleigh/Mie 相函数分开累积，便于调蓝天、霞光和前向散射。

**学习动作**

- 在源码中定位“光学深度、大气散射与行星天空”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#675 The sun, the sky and the clouds / 天空现象混合实验 shader、#759 Atmospheric scattering explained / MIT 许可的大气散射教学 shader、#287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#224 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas...

**边界与注意**

- 这是公式样本，没有地表、云层、阴影地形或真实单位标定。
- 步数固定，近地平线区域可能有采样带或精度限制。
- 只表现外太空视角的大气环，不是完整天空渲染器。

### #964 Atmosphere system test / 真实尺度参数的大气散射测试

- 原站：https://www.shadertoy.com/view/XtBXDz
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtBXDz-Atmosphere_system_test.md)
- 学习位置：07 体积场与自然现象 / 光学深度、大气散射与行星天空
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与弯曲射线路径
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个真实尺度参数的大气散射测试。它把地球和大气都建成球体，先求射线穿过大气的区间，再沿视线和太阳方向双重积分 Rayleigh/Mie 密度，得到行星边缘和天空透射色。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。代码定义地球半径 6360e3、大气半径 6420e3，isect_sphere 求射线与球体交点。get_incident_light 沿视线做 16 次主采样，get_sun_light 对每个采样点朝太阳方向再做 8 次积分，用高度指数衰减估算 optical depth。 散射相函数包括 rayleigh_phase_func、henyey_greenstein_phase_func 和 Schlick 近似。mainImage 根据鼠标状态切换视角；无鼠标时用随时间绕 x 轴旋转的太空视角，鼠标交互可切到接近地表的观察模式。 ### 教学拆解建议 - 标签建议：大气散射、Rayleigh、Mie、optical depth、单散射、双重积分、真实尺度。 - 手册中应把 get_incident_light 与 get_sun_light 分别画成视线路径和太阳路径。 - 可与廉价天空渐变 shader 对比，说明物理模型的成本和可控性差异。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：星空、星云、行星与宇宙尺度。难度 4，定位：进阶样本。 学习说明： 一个真实尺度参数的大气散射测试。它把地球和大气都建成球体，先求射线穿过大气的区间，再沿视线和太阳方向双重积分 Rayleigh/Mie 密度，得到行星边缘和天空透射色。 学习要点： - 大气渲染先解球体求交，再只在大气段内积分，可避免无效采样，并清楚区分行星球体和大气壳。 - 主视线采样乘以太阳光方向采样，是单散射模型的最小骨架：…

**独特亮点**

大气渲染先解球体求交，再只在大气段内积分，可避免无效采样。；主视线采样乘以太阳光方向采样，是单散射模型的最小骨架。；Rayleigh 与 Mie 相函数分开保留，便于之后调天空蓝、日落红和雾霾感。；鼠标切换地表/太空视角对验证散射模型很有帮助。

**学习动作**

- 在源码中定位“光学深度、大气散射与行星天空”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#759 Atmospheric scattering explained / MIT 许可的大气散射教学 shader、#393 Atmospheric Scattering Sample / 大气散射教学样本、#675 The sun, the sky and the clouds / 天空现象混合实验 shader、#287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader

**边界与注意**

- 只有单散射和固定采样数，厚大气、多次散射和地面反照都很简化。
- 默认截图偏暗，若作为图库条目需要补一张地表视角或提高曝光。
- 真实尺度数值对精度敏感，移植到半精度环境要复查。

### #323 doski canady / 球形大气散射和反射云海 shader

- 原站：https://www.shadertoy.com/view/ldS3Wm
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldS3Wm-doski_canady.md)
- 学习位置：07 体积场与自然现象 / 光学深度、大气散射与行星天空
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：云、烟、雾的多尺度密度场、波面、海洋、水滴与水面光学
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个球形大气散射和反射云海 shader。它把 Rayleigh/Mie 密度、有限高度云层和太阳方向二次积分组合起来，再用水平面反射与噪声扰动生成金色日落云层在水面上的镜像。

**做法拆解**

### 当前代码阅读 这是单 pass 大气散射与云层反射。源码用地球半径 R0、大气半径 Ra、Rayleigh 高度 Hr 和 Mie 高度 Hm 建立球形大气。densities 根据采样点高度计算 Rayleigh/Mie 密度，并在 5km 到 10km 的高度带加入 cloud 噪声，让云成为 Mie 密度的一部分。scatter 沿视线积分 128 步，并在每个采样点沿太阳方向再积分 8 步估计透射。 地面/水面反射很简洁：当视线向下时，代码求与水平面的交点，然后把 D.y 反转，并用噪声扰动反射方向。鼠标可以改变太阳方向 Ds，所以同一套散射积分能产生不同太阳位置下的金色云景。 ### 教学拆解建议 - 教学书中和 Seascape、云层、大气天空条目对照，区分海面几何和天空散射主导的水面错觉。 - 可补 Rayleigh/Mie/云密度三者在 densities 中的分工说明。 - 前端标签建议补 atmospheric-scattering、mie-cloud-layer、water-reflected-sky、cc-by。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：水体与海面、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个球形大气散射和反射云海 shader。它把 Rayleigh/Mie 密度、有限高度云层和太阳方向二次积分组合起来，再用水平面反射与噪声扰动生成金色日落云层在水面上的镜像。 学习要点： - 这篇的核心是球形大气散射，不是海浪；地球半径、大气半径、Rayleigh…

**独特亮点**

把云密度并入 Mie 项，可以用同一套散射积分处理天空和云。；低成本水面反射可通过翻转射线 y 分量并加入噪声扰动实现。；鼠标控制太阳方向适合快速调试不同日照角度。；物理尺度常量能让天空颜色变化更可解释。

**学习动作**

- 在源码中定位“光学深度、大气散射与行星天空”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#675 The sun, the sky and the clouds / 天空现象混合实验 shader、#224 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas...、#287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#680 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例

**边界与注意**

- 源码标注 License: CC BY 4.0。
- 这是大气/云层近似，不包含真实海浪几何。
- 名称没有语义描述，分类时应按 atmosphere scattering / reflected cloudscape 处理。

### #675 The sun, the sky and the clouds / 天空现象混合实验 shader

- 原站：https://www.shadertoy.com/view/tdSXzD
- 深读：[doc](../../../01-深读源文档/逐篇分析/tdSXzD-The_sun_the_sky_and_the_clouds.md)
- 学习位置：07 体积场与自然现象 / 光学深度、大气散射与行星天空
- 难度与角色：4 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线、星空、星云、行星与弯曲射线路径、波面、海洋、水滴与水面光学、云、烟、雾的多尺度密度场
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个天空现象混合实验 shader。它把大气散射、云层、太阳吸收、海面反射、星空、极光和雨滴效果放进同一套可鼠标调太阳位置的画面，用来探索一天中不同天空/云/水面光照状态。

**做法拆解**

### 当前代码阅读 源码开头明确说是许多 shader 的 mash up，并列出 day/night sky、weather 等感谢来源。它把多套天空技术揉在一个 Image pass 里：scatter/densities 做球形大气和云密度积分，getAtmosphericScattering 是另一套基于屏幕空间的太阳/天空吸收模型，aurora、stars 和 GetDrops 分别处理夜间极光、星空和可选雨滴。 鼠标位置控制太阳。主函数根据视线是否看向地面决定是否反射/扰动方向，从而生成水面倒影。不同功能由宏和条件组合，白天时主要看到大气散射、云层和海面反射；夜晚或鼠标位置变化时会混入星空、极光等组件。 ### 教学拆解建议 - 教学书中和 doski canady 对照：一个更像散射实验，一个是多天气天空系统 mashup。 - 可补“哪些宏默认关闭”的运行能力注释，防止前端误以为雨滴/极光一定显示。 - 前端标签建议补 sky-system-mashup、atmospheric-scattering、aurora-stars-rain-modules、water-reflection-hack。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：水体与海面、星空、星云、行星与宇宙尺度、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：参考样本。 学习说明： 一个天空现象混合实验 shader。它把大气散射、云层、太阳吸收、海面反射、星空、极光和雨滴效果放进同一套可鼠标调太阳位置的画面，用来探索一天中不同天空/云/水面光照状…

**独特亮点**

天空 shader 可以同时保留物理积分和屏幕空间近似，根据时段混合使用。；鼠标太阳位置能让天空颜色、云亮度和水面反射快速联动。；将星空、极光、雨滴做成可选模块，便于同一框架覆盖昼夜天气。；大量来源混合时，文档化出处比代码优雅更重要。

**学习动作**

- 在源码中定位“光学深度、大气散射与行星天空”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#224 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas...、#287 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#323 doski canady / 球形大气散射和反射云海 shader、#680 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例

**边界与注意**

- 源码中未看到统一明确许可声明，且作者说明它是多 shader mash up。
- 代码较杂，适合做效果集合参考，不适合作为单一干净架构模板。
- 分类时应标为 sky system / atmospheric scattering mashup / weather and reflection。
