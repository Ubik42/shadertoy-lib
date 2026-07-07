# 5.1 多 Pass 管线、反馈 Buffer 与时间累积

[返回教学手册目录](../README.md)

所属阶段：状态系统：多 Pass、反馈、模拟、音频与交互

掌握 Buffer A/B/C/D、上一帧反馈、历史累积、重投影和 pass 分工。

## 学习定位

### 要掌握的概念

- Buffer pass
- feedback
- iFrame
- temporal accumulation
- history buffer
- reprojection

### 练习目标

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、Image pass 如何显示。状态系统不要只看最终画面，要看初始化、更新、衰减和交互输入。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #421 Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad... | 已深读，可直接学习（reviewed_visual_and_code_preview_limited_radiance_cascades） | 一个把 Radiance Cascades 论文思路塞进 Shadertoy 的交互式 2D GI demo。它用 Buffer A/B 保存鼠标绘制的遮挡和发光 SDF，用 cubemap pass 存储多级 cascade radia… | [doc](../../../deep-generated/shaders/mtlBzX-Radiance_Cascades.md) |
| #423 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 已深读，可直接学习（reviewed_visual_and_code_preview_limited_lpv） | 一个 Shadertoy 版 32^3 Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB … | [doc](../../../deep-generated/shaders/XdtSRn-Light_Propagation_Volume.md) |
| #683 Jump Flooding / 多 buffer 的 2D 距离场生成演示 | 已深读，可直接学习（reviewed_visual_and_code_jfa_distance_transform） | Jump Flooding 是一个多 buffer 的 2D 距离场生成演示。它把输入像素图中的轮廓点初始化为种子坐标，再通过 12 轮 3x3 大步长传播快速得到每个像素的最近种子点，最终可视化为方向场或彩虹距离场。适合学习 JFA、图… | [doc](../../../deep-generated/shaders/4syGWK-Jump_Flooding.md) |
| #518 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器 | 已深读，可直接学习（reviewed_visual_and_code） | 一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。 | [doc](../../../deep-generated/shaders/MdV3Wz-Fractal_Explorer_Multi-res.md) |
| #692 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r... | 已深读，可直接学习（reviewed_visual_and_code_cubemap_precompute） | Desert Passage II 是一个把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 raymarch demo。它对 AI 检索的价值不只是沙漠视觉，而是展示 Shadertoy 多 pass 中如何用 cubemap … | [doc](../../../deep-generated/shaders/WdGcDt-Desert_Passage_II.md) |
| #539 Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader | 已深读，可直接学习（reviewed_visual_and_code_mit） | 一个把小型 FFHQ 生成器完整写进 GLSL 的 shader。它用多 pass 纹理保存中间特征图，将 32 维潜变量经过 dense、三层上采样卷积和 1x1 RGB 卷积，生成一格格 32x32 人脸。 | [doc](../../../deep-generated/shaders/WtXfDs-Face_Generator_.md) |
| #562 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个反馈驱动的蓝绿色星云/下沉空间 shader。它把多层 hash 星点、扭曲 UV、中心放射光和上一帧反馈叠加起来，再用距离相关 mip 采样让边缘漂移模糊。 | [doc](../../../deep-generated/shaders/MsVfWy-Sinking.md) |
| #827 ♫ Neuron proximitors / ♫ Neuron proximitors 是一个♫ Neuro... | 已深读，可直接学习（reviewed_visual_and_code） | ♫ Neuron proximitors 是一个♫ Neuron proximitors 相关的程序视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 volumetric renderin… | [doc](../../../deep-generated/shaders/XlsBDj-_Neuron_proximitors_.md) |

### 横向比较顺序

- 法线、阴影、AO 与基础光照：3 个。先读 #421 Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad...、#423 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#404 LEGO Denoising / 大型 LEGO 场景 denoising pipeline，比较它们的几何入口、材质项、pass 分工和性能取舍。
- PBR、BRDF、粗糙度与金属度：1 个。先读 #942 Reservoir sampling / 以程序几何为核心的三维 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 2D 形状函数、mask 与抗锯齿：1 个。先读 #683 Jump Flooding / 多 buffer 的 2D 距离场生成演示，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 地形、山谷、沙漠与自然场景：1 个。先读 #692 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Shader 内应用、小游戏、GUI 与文字系统：1 个。先读 #518 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #942 Reservoir sampling / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Reservoir sampling 是一个以程序几何为核心的三维 shader。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 SDF / distance field、procedural… | [doc](../../../deep-generated/shaders/stVfWc-Reservoir_sampling.md) |
| #404 LEGO Denoising / 大型 LEGO 场景 denoising pipeline | 生成记录，待确认深度（reviewed_code_preview_limited） | 一个大型 LEGO 场景 denoising pipeline。它用 SDF volume 表达积木几何，主 buffer 生成 noisy path tracing/GI/反射/阴影数据，再通过 SVGF 和专门的反射、软阴影滤波 pa… | [doc](../../../deep-generated/shaders/msG3zG-LEGO_Denoising.md) |
| #76 Liquid Toy / 反馈式假液体高度场 | 生成记录，待确认深度（reviewed_code_render_limited） | 一个反馈式假液体高度场。它在 buffer 中保存会衰减的灰度“液体表面”，用鼠标/自动轨迹注入圆形扰动，再用高度梯度和噪声流场推进上一帧；最终把灰度差分成法线，渲染出油膜、液体、颜料一样的高光和彩色边缘。 | [doc](../../../deep-generated/shaders/fljBWc-Liquid_Toy.md) |

本章学习目标：掌握 Buffer A/B/C/D、上一帧反馈、历史累积、重投影和 pass 分工。

## 本章技术分布

- Shader 数量：11
- 难度范围：3-5
- 角色结构：参考 6，核心 2，封顶 1，教程 1，进阶 1
- 预览能力：完整可预览 7，媒体缺失 2，视觉可预览 2
- 整理质量：已深读 8，结构化草稿 1，其他生成/未知 2

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/状态与模拟/多 Pass 管线 | 11 |
| 技术实现/运行能力/依赖外部媒体 | 9 |
| 技术实现/几何生成/SDF_Raymarching | 8 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 7 |
| 技术实现/后处理/色调映射 | 7 |
| 技术实现/渲染与材质/法线_阴影_AO | 7 |
| 技术实现/渲染与材质/体积渲染 | 7 |
| 技术实现/运行能力/可完整预览 | 7 |
| 技术实现/状态与模拟/反馈 Buffer | 7 |
| 技术实现/程序信号/Hash_随机 | 6 |
| 技术实现/音视频与输入/纹理采样 | 6 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 5 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 法线、阴影、AO 与基础光照（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/后处理/色调映射、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/反射_折射_Fresnel。 本章目标仍然是：掌握 Buffer A/B/C/D、上一帧反馈、历史累积、重投影和 pass 分工。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #421 Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad... | 5 | 参考 | Shadertoy 没有通用 storage buffer 时，可以把 cubemap 当作多层结构化数据存储。；交互绘制应拆成“鼠标平滑”和“SDF/材质累积”两个 buffe… |
| #423 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 5 | 参考 | 3D 体素数据可以打包到 2D buffer，需要明确 pack/unpack 规则和 channel layout。；LPV 文档要分清 geometry volume、alb… |
| #404 LEGO Denoising / 大型 LEGO 场景 denoising pipeline | 5 | 封顶 | 复杂 SDF 场景可先预计算成 volume/cubemap，换取主 raymarch 性能。；降噪文档要区分 G-buffer、历史重投影、SVGF、wavelet pass … |

## 案例详解

### #421 Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad...

- 原站：https://www.shadertoy.com/view/mtlBzX
- 深读：[doc](../../../deep-generated/shaders/mtlBzX-Radiance_Cascades.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_preview_limited_radiance_cascades）
- 技术标签：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、Shader 内应用、小游戏、GUI 与文字系统、曲线_线段距离、SDF_Raymarching、Cubemap、键盘、鼠标
- Pass/Input：pass buffer 2，common 1，cubemap 1，image 1；input buffer 5，keyboard 3，cubemap 2；预览 视觉可预览

**为什么读它**

一个把 Radiance Cascades 论文思路塞进 Shadertoy 的交互式 2D GI demo。它用 Buffer A/B 保存鼠标绘制的遮挡和发光 SDF，用 cubemap pass 存储多级 cascade radiance interval，在方向和空间层级之间合并辐射，最后把 cascade 0 的 fluence 插值显示成彩色全局光照。

**做法拆解**

这是把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D GI 工程。它的核心难点是 Shadertoy 没有通用 storage buffer，因此作者把 cascade 数据打包进 cubemap pass，并用多 pass 历史来逐帧推进。 Pass 结构可以这样读： - Common 定义全局布局和工具：c_dRes = 16 表示 cascade 0 的方向数，nCascades = 5 表示层级数，cubemapUsage 控制 cubemap 可用像素比例，cascadeFetch 把 cubemap texel 重新解释成某个 cascade 的某个空间点和方向区间。 - Buffer A 是 lazy brush。它把鼠标轨迹做平滑，保存最近几帧的鼠标点，让绘制线段不抖。 - Buffer B 是绘制结果。.r 保存 signed distance，.gba 保存 emissivity；连续笔刷由 quadratic Bezier SDF 连接，空格切换发光/非发光，数字键可切临时光源。 - Cube A 是核心光照缓存。mainCubemap 将 cubemap 像素映射到 cascade 层、空间格点和方向区间；radiance 沿 SDF drawing 发射一条 2D ray，命中发光线段则返回 radiance，否则返回 visibility；每层 cascade 再和上层 cascade 或 sky integral 合并。 - Image pass 从 cascade 0 取四邻域做双线性插值，得到 fluence，再叠加原始 SDF 边缘并做简单…

**独特亮点**

Shadertoy 没有通用 storage buffer 时，可以把 cubemap 当作多层结构化数据存储。；交互绘制应拆成“鼠标平滑”和“SDF/材质累积”两个 buffer，方便调试。；Radiance Cascades 的文档要明确空间分辨率、方向分辨率和层级合并关系，否则很难判断 bug 是寻址错还是算法错。；SDF drawing 是非常适合 2D GI demo 的输入形式：可直接 raymarch，又能用 distance 修正最终边缘。；对论文算法做 Shadertoy 移植时，时间延迟可能来自平台 pass 调度，而不是算法本身。

**学习动作**

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

**对照阅读**

#423 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#518 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器、#404 LEGO Denoising / 大型 LEGO 场景 denoising pipeline、#683 Jump Flooding / 多 buffer 的 2D 距离场生成演示

**边界与注意**

- 当前本地渲染受限，预览黑屏；此文档主要基于源码、metadata 和原缩略图。
- 依赖 keyboard、cubemap feedback、buffer history 和交互绘制，普通离线 renderer 需要额外适配 samplerCube、通道尺寸和默认鼠标轨迹。
- 这是 2D GI 演示，不是 3D 生产级全局光照；复杂遮挡、材质粗糙度和动态稳定性都被简化。

### #423 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...

- 原站：https://www.shadertoy.com/view/XdtSRn
- 深读：[doc](../../../deep-generated/shaders/XdtSRn-Light_Propagation_Volume.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_preview_limited_lpv）
- 技术标签：法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、体素_网格遍历、色调映射、法线_阴影_AO、路径追踪
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个 Shadertoy 版 32^3 Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB 光通量，最终 raymarch 场景时从 LPV 中采样低频间接光和雾光。

**做法拆解**

这是参考 CryEngine 3 Light Propagation Volumes 的 Shadertoy 实现，目标是用一个 32^3 体素网格近似 diffuse GI、遮蔽和无限反弹。源码把三件事放在一个工程里：SDF 场景、LPV 数据生成/传播、最终 raymarch 渲染。 Pass 结构： - Common 定义 lpvsizei = ivec3(32)，并提供 2D/3D pack/unpack。packfragcoord3 把 3D voxel 坐标线性化，unpackfragcoord2 再映射到 2D buffer 坐标。这里是读懂全工程的入口。 - Common 也定义 SDF 场景 doModel、材质 doMaterial、法线 calcNormal、球谐投影/点积/着色 sh_project、sh_dot、shade_probe，以及 ACES tonemap。 - Buffer A 是 geometry volume。它遍历 32^3 voxel，采样 SDF，靠近表面时写入 sh_project(normal) * opacity，相当于把几何遮蔽方向压成低阶球谐。 - Buffer B 是 albedo volume。它在同样的 voxel 位置调用 doMaterial，存储后续 bounce 使用的反照率。 - Buffer C 是迭代传播 pass。它把 LPV 的 RGB 三个颜色通道分别分段写入同一张 2D buffer；fetch_lpv 会用 channel * numvoxels 找到 R/G/B 对应的 SH 系数段。sample_neighbors 从六个方…

**独特亮点**

3D 体素数据可以打包到 2D buffer，需要明确 pack/unpack 规则和 channel layout。；LPV 文档要分清 geometry volume、albedo volume、radiance volume 三类数据。；球谐系数适合存低频漫反射光照，比存大量方向采样数组更省。；复杂 GI shader 的截图验证必须等待足够帧数，并确认 pass 历史没有被重置。；用同一个 SDF 场景同时生成体素缓存和最终 raymarch 画面，可以避免 mesh 资产和 UV 展开。

**学习动作**

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

**对照阅读**

#421 Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad...、#692 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#404 LEGO Denoising / 大型 LEGO 场景 denoising pipeline、#942 Reservoir sampling / 以程序几何为核心的三维 shader

**边界与注意**

- 当前本地样本黑屏，后续需单独调试多 buffer 历史、32^3 打包尺寸和 Buffer C 传播帧数。
- LPV 是低频 diffuse GI，不能表达锐利阴影、镜面反射或高频间接光。
- 光泄漏、体素分辨率不足和边界稳定性是 LPV 的天然问题，不能把它当 path tracing 结果。

### #942 Reservoir sampling / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/stVfWc
- 深读：[doc](../../../deep-generated/shaders/stVfWc-Reservoir_sampling.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积
- 难度与角色：5 / 参考，优先级 96
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：PBR、BRDF、粗糙度与金属度、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、抗锯齿、Bloom_Glow
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 9，texture 4；预览 完整可预览

**为什么读它**

Reservoir sampling 是一个以程序几何为核心的三维 shader。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 SDF / distance field、procedural noise / fbm、lighting / material shading、temporal feedback / accumulation。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 calcNormal、camera_to_raster、cosineDirection、float_to_tm、frand 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。 主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。 - GLSL 行数：822 - GLSL 字节数：26532 - 主要函数名：calcNormal, camera_to_raster, cosineDirection, float_to_tm, frand, hash1, iBox, id_to_nor, madfrac, mainImage, map, ndot, nor_to_id, opExtrussion, opRepLim, rand, raster_to_camera, raycast, read_gbuffer, sdBox, sdRhombus, setCamera, srand, store_gbuffer, tm_to_float - bufferReads: 19 - textureSamples: 0 - loops: 13 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 18 - lightingMentions: 18 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|-…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

**对照阅读**

#692 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#423 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#683 Jump Flooding / 多 buffer 的 2D 距离场生成演示、#404 LEGO Denoising / 大型 LEGO 场景 denoising pipeline

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000118-stVfWc-Reservoir_sampling/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 calcNormal、camera_to_raster、cosineDirection、float_to_tm、frand、hash1 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/抗锯齿 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #683 Jump Flooding / 多 buffer 的 2D 距离场生成演示

- 原站：https://www.shadertoy.com/view/4syGWK
- 深读：[doc](../../../deep-generated/shaders/4syGWK-Jump_Flooding.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积
- 难度与角色：4 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_jfa_distance_transform）
- 技术标签：2D 形状函数、mask 与抗锯齿、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、2D SDF 图形、鼠标、纹理采样、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 2，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

Jump Flooding 是一个多 buffer 的 2D 距离场生成演示。它把输入像素图中的轮廓点初始化为种子坐标，再通过 12 轮 3x3 大步长传播快速得到每个像素的最近种子点，最终可视化为方向场或彩虹距离场。适合学习 JFA、图像 SDF 预计算和 shader feedback buffer 的算法结构。

**做法拆解**

代码结构为 Buf A + Buf B + Image，复杂度 medium。Buf A 是核心 JFA 迭代 buffer，自读上一帧；Buf B 根据当前演示阶段保存某一步快照；Image 把最近种子坐标转换成方向或距离颜色。 主要技术归类为：jump flooding algorithm、distance transform、2D SDF ground truth、self-feedback buffer、nearest seed propagation、gradient visualization、distance ring visualization。 - GLSL 行数：132 - GLSL 字节数：3693 - 主要函数名：load0, load1, store, mainImage - bufferReads: 0 - textureSamples: 6 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr | | Buf A | buffer | …

**独特亮点**

距离变换 buffer 不必直接存距离，存最近种子坐标更容易后续算方向、距离和轮廓。；JFA 的步长从大到小指数递减，少量 pass/帧就能覆盖大分辨率。；用第二个 buffer 保存某一步快照，适合做算法教学动画。；Image pass 只负责展示，可在同一最近点数据上切换梯度、距离环、边界等多种可视化。

**学习动作**

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

**对照阅读**

#423 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#692 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#942 Reservoir sampling / 以程序几何为核心的三维 shader、#421 Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad...

**边界与注意**

- JFA 是近似最近点传播，不等同严格 EDT；对某些几何可能有局部误差。
- 算法依赖帧序和 feedback buffer，静态截图要等迭代稳定。
- 当前 demo 使用输入 sprite atlas，不是通用 UI 工具；换图需要改输入资源或初始化逻辑。

### #404 LEGO Denoising / 大型 LEGO 场景 denoising pipeline

- 原站：https://www.shadertoy.com/view/msG3zG
- 深读：[doc](../../../deep-generated/shaders/msG3zG-LEGO_Denoising.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：生成记录，待确认深度（reviewed_code_preview_limited）
- 技术标签：法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、Cubemap、键盘、麦克风_摄像头、抗锯齿
- Pass/Input：pass buffer 4，common 1，cubemap 1，image 1；input buffer 14，cubemap 4，keyboard 1；预览 视觉可预览

**为什么读它**

一个大型 LEGO 场景 denoising pipeline。它用 SDF volume 表达积木几何，主 buffer 生成 noisy path tracing/GI/反射/阴影数据，再通过 SVGF 和专门的反射、软阴影滤波 pass 逐步清理，最终做 ACES 输出；当前本地预览未成功呈现画面。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

结构包括 Common、四个 Buffer、Cube A 和 Image。Common 定义天空采样、TBN、随机半球采样、Schlick Fresnel，以及大量 LEGO 距离函数：DFBrick、DFStud、DFPanel、DFDoor 等。Cube pass 构建/采样 SDF volume，把 LEGO 场景压入可查询结构以提高性能。 Buffer A/B 负责主采样、G-buffer、SDF tracing、间接光、反射和阴影初始估计；Buffer C/D 继续做 SVGF 与 wavelet 风格的多轮滤波。Image pass 只读取最终颜色，应用 ACES filmic tone mapping 和 gamma。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/键盘 是否真的构成画面主体；结合本地预览能力“视觉可预览”补截图判断。

**独特亮点**

复杂 SDF 场景可先预计算成 volume/cubemap，换取主 raymarch 性能。；降噪文档要区分 G-buffer、历史重投影、SVGF、wavelet pass 和最终合成。；LEGO 积木是 SDF primitive 组合教学的好案例：brick、stud、panel 都可拆成小距离函数。；Image pass 保持薄层，只负责 tone mapping，有利于分析前面 buffer。

**学习动作**

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

**对照阅读**

#423 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#421 Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad...、#518 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器、#942 Reservoir sampling / 以程序几何为核心的三维 shader

**边界与注意**

- 当前 render sample 不可信，需要更长时间、多帧历史或修复 cubemap 资源后复查。
- 代码规模大，单篇只能整理架构，不能覆盖所有 denoiser 权重细节。
- 依赖历史 buffer 与高分辨率限制，自动批量截图容易失败。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/键盘 是否真的构成画面主体；结合本地预览能力“视觉可预览”补截图判断。

### #518 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器

- 原站：https://www.shadertoy.com/view/MdV3Wz
- 深读：[doc](../../../deep-generated/shaders/MdV3Wz-Fractal_Explorer_Multi-res.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、键盘、鼠标、音乐 FFT、纹理采样
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，keyboard 1，musicstream 1，texture 1；预览 媒体缺失

**为什么读它**

一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。

**做法拆解**

四段结构：Common、Buffer A、Buffer B、Image。Common 定义 Mandalay/Mandelbox 变体距离估计。Map 先做 Mandelbox box fold，再用 DBFoldParallel 对三个轴应用定制折叠，随后进行 sphere fold、scale/shift，并把 orbitTrap 写成颜色依据。 Buffer A 是相机状态缓冲。它在第 0 行少量像素里保存 camera position、rotation、base rotation、velocity 和时间。键盘通道读取 WASD/方向键/Shift/Space，速度带衰减和最大速度限制；相机位移前用 Map(camPos)<0.002 做碰撞回退。鼠标拖拽更新旋转。 Buffer B 是多分辨率加速的关键。它只在屏幕左下 1/4 区域运行，把当前相机和 ray 对应的粗略距离写到 buffer，SphereRadius(t) 随分辨率调整命中半径。Image pass 读取 iChannel1 的低分辨率距离 recDis，把它作为精细 Scene 的起点继续 raymarch，从而减少全分辨率起步距离估计成本。 Image pass 负责最终光照：用 noise texture 生成雾状 sky，Shadow 做少步软阴影，GetNormal 用距离估计法线，DoLighting 混合太阳光、背光、specular 和 ambient。材质颜色由 orbitTrap 的 x/y/z/r2 四个分量加权组合，最后做雾化、太阳散射、gamma、vignette 和开场 fade。

**独特亮点**

复杂 raymarch 可以先在低分辨率 buffer 中估计距离，再在 Image pass 从该距离附近细化。；相机状态适合存到固定像素，键鼠输入、速度、碰撞和旋转都能在 shader 内维护。；Orbit trap 不只可用于分形逃逸图，也可作为 3D 分形表面的材质调色信号。

**学习动作**

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

**对照阅读**

#421 Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad...、#404 LEGO Denoising / 大型 LEGO 场景 denoising pipeline、#562 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader、#827 ♫ Neuron proximitors / ♫ Neuron proximitors 是一个♫ Neuro...

**边界与注意**

- 本地渲染只验证默认视角，键鼠浏览和音乐输入没有在截图里体现。
- 这条素材在 Windows 下原索引把文件夹写成尾随点号，本批已修正为实际目录名 _。

### #692 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...

- 原站：https://www.shadertoy.com/view/WdGcDt
- 深读：[doc](../../../deep-generated/shaders/WdGcDt-Desert_Passage_II.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cubemap_precompute）
- 技术标签：地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、体素_网格遍历、Cubemap、纹理采样、fBM_多层噪声
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2；预览 完整可预览

**为什么读它**

Desert Passage II 是一个把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 raymarch demo。它对 AI 检索的价值不只是沙漠视觉，而是展示 Shadertoy 多 pass 中如何用 cubemap face 模拟体素/函数缓存，用额外显存换 Image pass 运行速度。

**做法拆解**

代码结构为 Common + Cube A 预计算 + Image raymarch，复杂度为 high。Cube A 负责把函数值打包到 cubemap，Image 负责沿通道 raymarch、取样 cubemap、做沙纹 bump、岩壁 grunge、天空和雾。 主要技术归类为：cubemap precompute、packed voxel/function texture、raymarching、height/SDF hybrid tunnel、Voronoi/cellular surface、procedural sand pattern、manual interpolation、soft shadow/AO、sky/cloud/fog、texture memory tradeoff。 - GLSL 行数：1741 - GLSL 字节数：63199 - 主要函数名：CubeFaceCoords, GrungeTex, Voronoi, bumpSurf3D, calcAO, convert2DTo3D, dist, distMetric, doBumpMap, fBm, funcFace0, funcFace1, getSky, grad, gradN2D, hash, hash21, hash22, hash33, hash33G, hash41, hash41T, mainCubemap, mainImage, map, n2D, n3D, n3DT, normal, opExtrusion, path, rot, rot2, sBoxS, sBoxSU, sFract, sand, sandL, s…

**独特亮点**

Cubemap face 不只能做环境贴图，也可以当多张 2D 存储面，用来存体素函数、LUT 或预计算噪声。；把相邻函数值打包进 RGBA 通道，可以把平滑插值的采样次数从多次 texture lookup 降下来。；path(z) 同时驱动相机和距离场中心线，是隧道/峡谷 flythrough 保持运动一致性的关键。；沙纹可先作为高度/bump 层处理，再混进材质颜色；远处用距离衰减压低高频，避免 Moire。；岩壁主形体、沙层、天空云和雾都分层写，比把所有噪声堆在一个 map 里更容易改写。

**学习动作**

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

**对照阅读**

#423 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#942 Reservoir sampling / 以程序几何为核心的三维 shader、#683 Jump Flooding / 多 buffer 的 2D 距离场生成演示、#539 Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader

**边界与注意**

- 代码体量大，预计算、打包、解包和渲染耦合较重；学习时应先拆出 cubemap precompute -> surfFunc -> map -> trace。
- 依赖 cubemap feedback/precompute；本地渲染器必须正确支持 cubemap pass 和 cubemap 作为输入。
- 对纹理内存和采样稳定性敏感；降低 cubemap 分辨率会直接影响岩壁细节和插值质量。

### #539 Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader

- 原站：https://www.shadertoy.com/view/WtXfDs
- 深读：[doc](../../../deep-generated/shaders/WtXfDs-Face_Generator_.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：纹理、Cubemap、视频与外部媒体、性能、压缩表达、Code Golf 与 Demoscene 技巧、Blur_Gaussian_Bokeh、色调映射、Hash_随机、可完整预览、多 Pass 管线
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个把小型 FFHQ 生成器完整写进 GLSL 的 shader。它用多 pass 纹理保存中间特征图，将 32 维潜变量经过 dense、三层上采样卷积和 1x1 RGB 卷积，生成一格格 32x32 人脸。

**做法拆解**

多 pass，MIT。Image 注释直接说明这是训练在 FFHQ downsampled 到 32x32 上的 generator。网络结构是：32 维正态潜变量，dense 到 64，reshape 为 4x4x4，然后三次 2x upscale + 3x3 conv + leaky ReLU，最后 1x1 conv 输出 RGB。 Common 里放了通用卷积和所有权重。conv2d(in_coord,b,w,upscale) 对输入纹理做 3x3 采样，每次输出 4 个通道。skip 和 _skip 用当前层级 l 把屏幕切成许多小 tile：每个 tile 的有效区域是 2^l 大小，外加间隔；g_coord 是网格中第几张脸，l_coord 是该脸内部坐标。 Buffer B 是 dense 层。gaussian_rand 先用 hash 生成两个随机数，再按秒插值，并通过 inv_error_function 近似转为高斯分布。每个 tile 对应一个 32 维 z，随后归一化到固定长度。根据 l_coord.x + 4*l_coord.y 选择 16 组 dense 权重，把 z 映射到 4x4x4 特征图并做 leaky ReLU。 Buffer C 对 Buffer B 做第一层 2x 上采样卷积，层级从 4x4 到 8x8。Buffer D 对 Buffer C 做第二层，上到 16x16。Image pass 再对 Buffer D 做第三层，上到 32x32，并使用 to_rgb 和 to_rgb_bias 做最后的 1x1 RGB 输出。 最终 fragCoord.y = iResolu…

**独特亮点**

小神经网络可以拆成多个 buffer pass，把每层特征图写进纹理再给下一层读取。；skip 式 tile 管理能在同一屏同时运行许多独立 latent sample。；用逆误差函数把 hash 均匀随机数近似映射到正态分布，适合 shader 内生成 latent。

**学习动作**

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

**对照阅读**

#692 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#423 Light Propagation Volume / Shadertoy 版 32^3 Light Propagat...、#942 Reservoir sampling / 以程序几何为核心的三维 shader、#421 Radiance Cascades / 把 Radiance Cascades 论文思路塞进 Shad...

**边界与注意**

- 输出只有 32x32，人脸细节主要靠训练权重先验，放大后会明显模糊。
- 权重大量内嵌在 GLSL 常量数组中，可读性和手工维护成本都很高。

### #562 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader

- 原站：https://www.shadertoy.com/view/MsVfWy
- 深读：[doc](../../../deep-generated/shaders/MsVfWy-Sinking.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、Bloom、景深、运动模糊、色调映射与风格化后期、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

一个反馈驱动的蓝绿色星云/下沉空间 shader。它把多层 hash 星点、扭曲 UV、中心放射光和上一帧反馈叠加起来，再用距离相关 mip 采样让边缘漂移模糊。

**做法拆解**

三文件结构：Common 放 hash、旋转和 CalculateUv，Buffer A 生成主要反馈画面，Image pass 做最终采样和 gamma。CalculateUv(coord,time) 对 UV 做旋转、平移和扭曲，是整幅画不断下沉/旋涡化的基础。 Buffer A 中 star/starField 先在网格 cell 内生成动画星点。每个 cell 用 hash 决定局部偏移、颜色和闪烁，颜色偏青绿蓝。主循环叠 15 层，层尺度从大到小变化，时间 t=iTime*-0.075 让层级像朝深处移动。每层同时叠加 star field 和噪声纹理，形成从远到近的粒子云。 中心光源使用扭曲后的 distuv 计算圆形 glow，并从 iChannel2 取角向/径向噪声增强放射光。最后把当前帧颜色 c 与上一帧 old*0.85 相加，形成反馈残影。反馈让粒子和中心光线不只是当前帧图案，而是留下持续漂移的轨迹。 Image pass 从 Buffer A 读取颜色，mip level 随离中心距离增加而变大，边缘更模糊。最终 pow(col,2) 提高对比和发光感。

**独特亮点**

feedback buffer 很适合做拖影、下沉、流体感和能量残留。；多层 star field 可用尺度/时间错位模拟深度移动。；中心光源可叠加角向噪声，避免圆形 glow 太机械。；距离中心越远使用更高 mip level，是廉价径向模糊手段。

**学习动作**

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

**对照阅读**

#518 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器、#692 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#76 Liquid Toy / 反馈式假液体高度场、#827 ♫ Neuron proximitors / ♫ Neuron proximitors 是一个♫ Neuro...

**边界与注意**

- 视觉严重依赖反馈历史，单帧初始化阶段不代表稳定效果。
- 需要噪声输入通道配合，输入缺失会明显改变画面。
- 不是真实粒子系统，粒子位置由屏幕空间函数近似。

### #827 ♫ Neuron proximitors / ♫ Neuron proximitors 是一个♫ Neuro...

- 原站：https://www.shadertoy.com/view/XlsBDj
- 深读：[doc](../../../deep-generated/shaders/XlsBDj-_Neuron_proximitors_.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：音频、鼠标、键盘与交互控制、流体、粒子、反应扩散与元胞自动机、云、雾、烟与体积积分、曲线_线段距离、SDF_Raymarching、音乐 FFT、视频输入、Hash_随机
- Pass/Input：pass buffer 1，image 1；input buffer 2，musicstream 1；预览 媒体缺失

**为什么读它**

♫ Neuron proximitors 是一个♫ Neuron proximitors 相关的程序视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 volumetric rendering、temporal feedback / accumulation、audio / sound reactive。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 self-feedback buffer + image，复杂度为 high。 主要技术归类为：volumetric-rendering: volumetric rendering；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive。 - GLSL 行数：127 - GLSL 字节数：3857 - 主要函数名：SqDistancePtSegment, hash12, mainImage - bufferReads: 8 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buf A | buffer | buffer_a.glsl | 0:buffer /media/previz/buffer00.png<br>1:musicstream https://soundcloud.com/talayotiksound-recording/humanon-…

**独特亮点**

用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

**对照阅读**

#76 Liquid Toy / 反馈式假液体高度场、#518 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器、#692 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#562 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000128-XlsBDj-_Neuron_proximitors_/thumbnail.jpg

### #76 Liquid Toy / 反馈式假液体高度场

- 原站：https://www.shadertoy.com/view/fljBWc
- 深读：[doc](../../../deep-generated/shaders/fljBWc-Liquid_Toy.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：生成记录，待确认深度（reviewed_code_render_limited）
- 技术标签：流体、粒子、反应扩散与元胞自动机、反射、折射、Fresnel 与玻璃/水/晶体、高度场追踪、鼠标、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 1，volume 1；预览 完整可预览

**为什么读它**

一个反馈式假液体高度场。它在 buffer 中保存会衰减的灰度“液体表面”，用鼠标/自动轨迹注入圆形扰动，再用高度梯度和噪声流场推进上一帧；最终把灰度差分成法线，渲染出油膜、液体、颜料一样的高光和彩色边缘。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

它有 Image、Buffer A 和 Common。Buffer A 是反馈高度场：fbm 从 volume/噪声输入取多尺度扰动，当前帧在鼠标位置或自动圆周轨迹上画一个圆，随后根据上一帧灰度高度的梯度推开 UV，再叠加湍流偏移，最后用 temporal fading 让旧痕迹慢慢消失。 Image pass 读取 Buffer A 的灰度，把 TEX(uv +/- unit) 差分成法线。然后用背光、specular、rainbow 和 dither 给这个 fake fluid heightmap 上色。Common 只定义纹理采样和 smoothstep 快捷宏。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/高度场追踪、技术实现/音视频与输入/鼠标、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用单通道高度场做 fake liquid，比完整流体模拟更轻。；反馈 buffer + 梯度 UV 偏移可以制造扩散和推挤感。；Image pass 中把灰度转法线，是很多“液体/凝胶/油膜”效果的关键。

**学习动作**

- 做一个拖尾反馈
- 把场景和后期拆成两个 pass
- 写一个简单 TAA/累积 buffer

**对照阅读**

#827 ♫ Neuron proximitors / ♫ Neuron proximitors 是一个♫ Neuro...、#518 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器、#692 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#562 Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader

**边界与注意**

- 当前本地渲染失败，需要后续修正 WebGL/volume texture 兼容性后复核画面。
- 效果依赖反馈时间，单帧初始状态意义不大。
- 不是物理流体，适合交互玩具和纹理生成。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/高度场追踪、技术实现/音视频与输入/鼠标、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。
