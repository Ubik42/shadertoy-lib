# Shadertoy 1000 深度教学手册

生成时间：2026-07-09T07:39:19.869Z

这套手册面向“真的学会怎么写和怎么改 shader”，不是简单列表。它把 1000 个 shader 放进学习路线，同时在每个章节里合并技术相近的案例，指出每个 shader 的做法、亮点、边界和适合对照阅读的对象。

## 阅读顺序

0. 如果没有 fragment shader / GLSL 基础，先读 [GLSL 零基础前置课](00-glsl-primer/README.md)。
1. 再读 [技术分布总览](00-technical-distribution.md)，建立全局地图。
2. 再看 [整理质量与二次审计路线](01-curation-quality.md)，了解初次深读覆盖、预览缺口和复杂技术的后续复核重点。
3. 进入对应学习阶段，按章节看“导学路线”和“技术簇与合并阅读”。
4. 每个 shader 先看“做法拆解”和“独特亮点”，再打开深读原文和 GLSL 源码。
5. 做练习时不要孤立看一个 shader，要顺着“对照阅读”比较同类实现。

## 零基础前置课

这组文档是手写稳定教程，不从 1000 个 shader 自动生成。它解释 fragment shader 的基本心智模型、GLSL 语法、坐标颜色、mask、纹理输入和调试读法。

| 章节 | 手册 |
|---|---|
| 每个像素都在独立算什么 | [打开](00-glsl-primer/01-fragment-mental-model.md) |
| GLSL 类型、函数和 swizzle | [打开](00-glsl-primer/02-types-functions-swizzle.md) |
| 坐标、颜色和时间 | [打开](00-glsl-primer/03-coordinates-color.md) |
| 形状、mask 和抗锯齿 | [打开](00-glsl-primer/04-shaping-masks-aa.md) |
| 纹理、音频、鼠标和键盘输入 | [打开](00-glsl-primer/05-texture-inputs.md) |
| 读代码、调试和拆 pass | [打开](00-glsl-primer/06-debugging-reading.md) |

## 推荐学习路径

| 目标 | 推荐顺序 | 读法 |
|---|---|---|
| 零基础写出第一批 shader | [GLSL 前置课](00-glsl-primer/README.md) -> [坐标与调色](01-foundation/01-coordinates-color.md) -> [2D 形状](01-foundation/02-shaping-2d.md) -> [噪声](01-foundation/03-hash-random-noise.md) -> [读代码调试](01-foundation/04-reading-debugging.md) | 先理解每个像素如何算颜色，再做最小复刻；每次只改一个参数维度：坐标、颜色、时间、mask 或噪声。 |
| 学 SDF / raymarching | [解析求交](02-geometry/01-ray-setup-intersections.md) -> [SDF 基元](02-geometry/02-sdf-primitives-composition.md) -> [空间折叠](02-geometry/03-space-repetition-folding.md) -> [体素遍历](02-geometry/05-voxel-grid.md) | 先区分解析命中、距离步进、cell traversal 三种求交思想，再看材质和雾。 |
| 学自然现象 | [高度场](02-geometry/04-heightfield-tracing.md) -> [水体](04-natural/01-water-ocean.md) -> [地形](04-natural/02-terrain-landscape.md) -> [体积云雾](04-natural/03-clouds-fog-volume.md) -> [火焰能量](04-natural/04-fire-energy.md) | 把自然效果拆成几何场、噪声场、光照/散射和后处理，不按题材孤立背代码。 |
| 学材质和真实感 | [法线阴影 AO](03-material/01-normals-shadows-ao.md) -> [反射折射 Fresnel](03-material/02-reflection-refraction-fresnel.md) -> [PBR/BRDF](03-material/03-pbr-brdf.md) -> [半透明 SSS](03-material/04-transparency-sss.md) -> [后处理](03-material/05-postprocess-color.md) | 先让几何读得出来，再进入光路、材质响应和屏幕空间修饰。 |
| 学状态系统 | [多 Pass 反馈](05-systems/01-multipass-feedback.md) -> [模拟系统](05-systems/02-simulation-fluid-particles.md) -> [音频交互](05-systems/03-audio-interaction.md) -> [纹理媒体](05-systems/04-texture-media.md) -> [UI/游戏/文字](05-systems/05-shader-app-game-ui.md) | 画 pass 图，标出每个 buffer 的状态含义，再读 Image pass 如何消费状态。 |
| 学完整作品和改写 | [风格化](06-composition/01-style-illustration.md) -> [大型场景组织](06-composition/02-large-scene-organization.md) -> [性能/短代码](06-composition/03-performance-codegolf.md) -> [复刻/Demoscene](06-composition/04-remake-demoscene.md) | 先拆模块、材质 ID、镜头和预算，再决定要复刻、替换还是改写。 |

## 技术簇规范

技术簇是介于章节和单个 shader 之间的学习层，用来合并比较相似案例，说明先读哪个、差异在哪里、常见误解是什么、前端应该展示哪些中间量。

已落盘技术簇：

| 主题 | 技术簇 |
|---|---|
| 水体与海面 | [打开](technical-clusters/water-ocean.md) |
| SDF 基元、布尔组合与 Raymarching | [打开](technical-clusters/sdf-composition.md) |
| 空间重复、镜像折叠与分形距离估计 | [打开](technical-clusters/space-repetition-folding.md) |
| 体素、DDA、网格遍历与离散空间 | [打开](technical-clusters/voxel-grid.md) |
| 反射、折射、Fresnel 与透明材质 | [打开](technical-clusters/reflection-refraction.md) |
| PBR、BRDF、面积光与路径采样 | [打开](technical-clusters/pbr-brdf.md) |
| Bloom、景深、运动模糊与风格化后期 | [打开](technical-clusters/postprocess-color.md) |
| 复古媒体管线、像素调色与 CRT/VHS 显示 | [打开](technical-clusters/retro-media-pipeline.md) |
| 音频、鼠标、键盘与交互 | [打开](technical-clusters/audio-interaction.md) |
| 输入通道、事件边沿与状态调试 | [打开](technical-clusters/input-state-controls.md) |
| 多 Pass、反馈 Buffer 与时间累积 | [打开](technical-clusters/multipass-feedback.md) |
| 纹理、Cubemap、视频、Volume 与外部媒体 | [打开](technical-clusters/texture-media.md) |
| 媒体输入依赖、资源语义与本地预览诊断 | [打开](technical-clusters/media-dependency-pipeline.md) |
| 流体、粒子、反应扩散与元胞自动机 | [打开](technical-clusters/simulation-fluid-particles.md) |
| Shader 内应用、小游戏、GUI 与文字系统 | [打开](technical-clusters/shader-app-game-ui.md) |
| Shader 内引擎工程、状态纹理与运行时架构 | [打开](technical-clusters/shader-engine-runtime.md) |
| 风格化插画、海报、笔触与非真实感渲染 | [打开](technical-clusters/style-illustration.md) |
| 大型场景组织、材质 ID、模块化与镜头 | [打开](technical-clusters/large-scene-organization.md) |
| CineShader、固定镜头与时间轴短片 | [打开](technical-clusters/cinematic-cues-fixed-camera.md) |
| 性能、压缩表达、Code Golf 与 Demoscene 技巧 | [打开](technical-clusters/performance-codegolf.md) |
| 短码展开训练、变量还原与可读改写 | [打开](technical-clusters/short-code-expansion-training.md) |
| 公式意象、密度积分与短码飞行隧道 | [打开](technical-clusters/formula-density-tunnels.md) |
| 复刻、致敬、完整 demo 与工程案例 | [打开](technical-clusters/remake-demoscene.md) |
| Hash、噪声、fBM 与域扭曲 | [打开](technical-clusters/noise-fbm-domain-warp.md) |
| 云、雾、烟与体积积分 | [打开](technical-clusters/clouds-volume.md) |
| 地形、高度场与自然场景 | [打开](technical-clusters/terrain-heightfield.md) |
| 程序星空、行星与宇宙背景 | [打开](technical-clusters/space-celestial-backgrounds.md) |

## 分阶段目录

### 1. 基础语言：坐标、形状、随机与读代码

让学习者能读懂单个 fragment 如何从坐标、时间和颜色函数生成画面。 样本数：118。

| 章节 | 样本数 | 手册 |
|---|---:|---|
| 坐标系统、时间驱动与调色 | 9 | [打开](01-foundation/01-coordinates-color.md) |
| 2D 形状函数、mask 与抗锯齿 | 58 | [打开](01-foundation/02-shaping-2d.md) |
| Hash、随机、噪声与 fBM | 46 | [打开](01-foundation/03-hash-random-noise.md) |
| 读 ShaderToy 工程、拆函数与调试 | 5 | [打开](01-foundation/04-reading-debugging.md) |

### 2. 程序几何：射线、SDF、高度场、体素与空间折叠

从二维图形进入三维程序场景，理解射线如何命中几何以及几何如何被程序生成。 样本数：233。

| 章节 | 样本数 | 手册 |
|---|---:|---|
| 相机射线与解析几何求交 | 18 | [打开](02-geometry/01-ray-setup-intersections.md) |
| SDF 基元、布尔组合与 Raymarching | 91 | [打开](02-geometry/02-sdf-primitives-composition.md) |
| 空间重复、镜像、折叠与分形距离估计 | 92 | [打开](02-geometry/03-space-repetition-folding.md) |
| 高度场追踪：海面、地形与单值表面 | 5 | [打开](02-geometry/04-heightfield-tracing.md) |
| 体素、网格遍历与离散空间 | 27 | [打开](02-geometry/05-voxel-grid.md) |

### 3. 材质与画面可信度：光照、透明、PBR 与后处理

理解画面从“有形体”变成“可信且好看”的关键公式。 样本数：138。

| 章节 | 样本数 | 手册 |
|---|---:|---|
| 法线、阴影、AO 与基础光照 | 15 | [打开](03-material/01-normals-shadows-ao.md) |
| 反射、折射、Fresnel 与玻璃/水/晶体 | 40 | [打开](03-material/02-reflection-refraction-fresnel.md) |
| PBR、BRDF、粗糙度与金属度 | 20 | [打开](03-material/03-pbr-brdf.md) |
| 半透明、次表面散射与有机材质 | 16 | [打开](03-material/04-transparency-sss.md) |
| Bloom、景深、运动模糊、色调映射与风格化后期 | 47 | [打开](03-material/05-postprocess-color.md) |

### 4. 自然与能量现象：水、地形、云、火焰、宇宙

把前面的几何、噪声和材质组合成可识别的自然/宇宙效果。 样本数：201。

| 章节 | 样本数 | 手册 |
|---|---:|---|
| 水体与海面 | 39 | [打开](04-natural/01-water-ocean.md) |
| 地形、山谷、沙漠与自然场景 | 34 | [打开](04-natural/02-terrain-landscape.md) |
| 云、雾、烟与体积积分 | 49 | [打开](04-natural/03-clouds-fog-volume.md) |
| 火焰、极光、闪电、等离子与能量线 | 39 | [打开](04-natural/04-fire-energy.md) |
| 星空、星云、行星与宇宙尺度 | 40 | [打开](04-natural/05-space-planet-nebula.md) |

### 5. 状态系统：多 Pass、反馈、模拟、音频与交互

理解 shader 不只是单帧公式，也可以变成小型实时系统。 样本数：176。

| 章节 | 样本数 | 手册 |
|---|---:|---|
| 多 Pass 管线、反馈 Buffer 与时间累积 | 11 | [打开](05-systems/01-multipass-feedback.md) |
| 流体、粒子、反应扩散与元胞自动机 | 60 | [打开](05-systems/02-simulation-fluid-particles.md) |
| 音频、鼠标、键盘与交互控制 | 28 | [打开](05-systems/03-audio-interaction.md) |
| 纹理、Cubemap、视频与外部媒体 | 18 | [打开](05-systems/04-texture-media.md) |
| Shader 内应用、小游戏、GUI 与文字系统 | 59 | [打开](05-systems/05-shader-app-game-ui.md) |

### 6. 完整作品：风格、工程组织、性能与改写

把单项技术整理成完整可读、可改、可复用的作品结构。 样本数：134。

| 章节 | 样本数 | 手册 |
|---|---:|---|
| 风格化插画、海报、笔触与非真实感渲染 | 38 | [打开](06-composition/01-style-illustration.md) |
| 大型场景组织、材质 ID、模块化与镜头 | 47 | [打开](06-composition/02-large-scene-organization.md) |
| 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 37 | [打开](06-composition/03-performance-codegolf.md) |
| 复刻、致敬、完整 demo 与工程案例 | 12 | [打开](06-composition/04-remake-demoscene.md) |
