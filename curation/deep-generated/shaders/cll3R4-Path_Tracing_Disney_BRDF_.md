# Path Tracing (Disney BRDF)

```yaml
id: cll3R4
name: Path Tracing (Disney BRDF)
author: XT95
source_url: https://www.shadertoy.com/view/cll3R4
local_folder: assets/love-top-1000/000114-cll3R4-Path_Tracing_Disney_BRDF_
thumbnail: assets/love-top-1000/000114-cll3R4-Path_Tracing_Disney_BRDF_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_disney_brdf_path_tracer
draft_source: curation/generated/shaders/cll3R4-Path_Tracing_Disney_BRDF_.md
```

## 视觉判断

缩略图显示的是一组材质球阵列：不同球体在同一平面和天空光环境下呈现金属、粗糙、镜面、半暗彩色和少量自发光材质。画面有明显路径追踪噪声，但噪声不是主体；主体是 PBR/BRDF 材质响应的对比展示。

原始标签包括：pathtracing, brdf, pbr, ggx, disney。

原始描述线索：What's better than writing a pathtracer! Next stop : BSDF!

本地索引目前没有生成 render sample，因此前端只能用缩略图作为视觉证据。源码与缩略图一致：Common 负责随机数、SDF 场景、天空和相机状态编码，Buffer A 生成单帧 path tracing 样本，Buffer B 渐进累积，Image 做 ACES 和 gamma。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：SDF / distance field 场景；Disney diffuse + isotropic specular BRDF；GGX VNDF microfacet 采样；Monte Carlo path tracing；progressive accumulation；ACES tonemapping。它有 keyboard 输入用于相机/刷新控制，但不是音频响应，也不依赖外部模型或贴图资源。

- GLSL 行数：899
- GLSL 字节数：23826
- 主要函数名：`ACES`, `D_GTR`, `F_Schlick`, `GGXVNDFPdf`, `GeometryTerm`, `RGBToYCoCg`, `SampleGGXVNDF`, `SmithG`, `YCoCgToRGB`, `basis`, `box`, `cosineSampleHemisphere`, `evalDisneyDiffuse`, `evalDisneySpecular`, `frand`, `frand2`, `frand3`, `hash3`, `iSphere`, `lookat`, `luma`, `mainImage`, `map`, `normal`, `pathtrace`, `rand`, `readData1`, `readData3`, `readData4`, `rot`, `sampleDisneyBRDF`, `skyColor`, `srand`, `toLocal`, `toWorld`, `trace`, `writeData`

- bufferReads: 3
- textureSamples: 6
- loops: 8
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 9
- lightingMentions: 6
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 2:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 |

## 重写简介

Path Tracing (Disney BRDF) 是一个教育向 PBR 路径追踪 shader。它用 SDF 写出一组重复球体和平面，再给每个球分配不同 albedo、metallic、roughness 和 emissive 参数。Buffer A 对每个像素做随机采样和最多 6 次 bounce，按 Disney diffuse/specular 在 diffuse lobe 与 GGX specular lobe 之间抽样；Buffer B 把连续帧平均起来降低噪声；Image pass 负责 ACES tonemapping。它适合作为“实时 shader 里如何组织 path tracer + BRDF sampling + progressive accumulation”的教学样本。

## 教学拆解

### 1. 为什么它不是普通 SDF 几何展示

SDF 在这里主要承担“可求交场景”的职责：`map()` 写出球阵列、box 版本和地面，`trace()` 通过 sphere tracing 找到首个命中点，`normal()` 从距离场差分出法线。真正的学习核心不在几何造型，而在命中点之后如何选择材质、采样 BRDF、更新 throughput，并把多次 bounce 累积成全局光照近似。

### 2. Disney BRDF 在这个 shader 里的简化版本

源码只实现了 diffuse 和 isotropic specular 两个部分。diffuse 使用 Disney diffuse 形式，通过 `F_Schlick()` 给 grazing angle 做增强；specular 使用 GGX microfacet，`D_GTR()` 负责法线分布，`GeometryTerm()` 处理遮蔽/遮挡，`F_Schlick()` 给 Fresnel。它没有完整 Disney principled BSDF 的 clearcoat、sheen、anisotropy、subsurface 等参数，因此更适合当作入门版 BRDF 采样骨架。

### 3. `sampleDisneyBRDF()` 的关键结构

`sampleDisneyBRDF()` 先用 `SampleGGXVNDF()` 按可见法线分布采样 microfacet normal，再按 metallic 与 Fresnel 估算 diffuse/specular 两个 lobe 的抽样概率。抽到 diffuse 时走 cosine hemisphere；抽到 specular 时用 microfacet normal 反射视线。返回值的 `rgb` 是当前样本贡献，`a` 存 pdf，后续 `pathtrace()` 用 `brdf.rgb / brdf.a` 更新 throughput，这是理解 Monte Carlo importance sampling 的核心。

### 4. Buffer B 为什么重要

单帧 path tracing 必然噪声很大。Buffer B 默认 `MODE 1`，把当前 raw frame 与上一帧累积结果按样本数加权平均；相机移动、鼠标操作、W/S 缩放或 Space 会触发 refresh，让累积从新视角重新开始。源码还保留了 temporal reprojection 方案，包含 world position 重建、旧相机投影、深度 rejection 和 YCoCg 颜色夹取，适合继续学习实时降噪和 TAA 的边界。

## 可复用技巧

- 用 SDF 提供轻量可求交场景，再把主要复杂度放在材质和采样策略上。
- 把 BRDF 采样函数设计成“返回贡献 + pdf”，方便 path tracer 用统一的 throughput 更新方式。
- 用 GGX VNDF 采样 specular lobe，可以比直接采法线分布更贴近可见微表面。
- 用独立 buffer 做 progressive accumulation，让单帧随机噪声随时间收敛。
- 在累积 buffer 里保存相机状态和 refresh 时间，是实时 path tracing shader 常见的工程结构。

## 局限

- 当前没有本地 render sample，前端预览应使用 thumbnail，并标记为 visual-only。
- BRDF 只覆盖 Disney diffuse + isotropic GGX specular，不是完整 Disney principled BSDF。
- 默认场景更像材质采样测试台，不追求复杂构图或造型。
- Buffer B 的 temporal reprojection 代码不是默认模式，学习时应先理解 progressive accumulation，再看 reprojection 分支。

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

这是一个很明确的教育向 path tracer：Buffer A 做单帧路径追踪，Buffer B 做渐进累积和相机状态管理，Image pass 做 ACES tonemapping/gamma。核心价值是 Disney diffuse + isotropic specular 的 BRDF 采样，而不是单纯 SDF 场景展示。

源码关键路径：

- Common 里包含随机数、hash、SDF `map()`、`trace()`、天空模拟、数据读写和相机状态编码。
- `SampleGGXVNDF()` / `GGXVNDFPdf()` 是 specular 采样核心，使用 GGX visible normal distribution。
- Buffer A 的 `evalDisneyDiffuse()`、`evalDisneySpecular()`、`sampleDisneyBRDF()` 负责 BRDF 评估与采样。
- `sampleDisneyBRDF()` 根据 metallic / Fresnel 权重在 diffuse 和 specular lobe 之间选择；diffuse 用 cosine hemisphere，specular 用 microfacet normal 反射。
- `pathtrace()` 最多 6 次 bounce，miss 时返回 skyColor，命中时累积 emission，并用 `brdf.rgb / brdf.a` 更新 throughput。
- Buffer B 默认做 progressive accumulation；源码里也保留了 temporal reprojection 模式代码。
- 相机控制、旧相机参数、刷新时间和鼠标状态写在首行数据区，Space / 鼠标 / W/S 都会触发或影响累积刷新。

可学习点：

- 适合放入“路径追踪 / PBR / BRDF 采样”知识库，不应只按画面风格归为几何 demo。
- `brdf.a` 作为 pdf 通道返回，再用于 throughput，是学习 Monte Carlo path tracing 的关键结构。
- Buffer B 的累积逻辑适合复用到其他低噪声实时 path tracing shader。

## 质量审计记录

审计日期：2026-07-08

主分类应归入“材质物体 / 金属_PBR”或同级 PBR 材质展示，而不是“抽象与图案 / 噪声纹理”。缩略图主体是多种 roughness、metallic、emissive 和 albedo 的材质球；随机噪声只是 path tracing 未完全收敛的采样噪声，不是程序噪声纹理效果。

技术标签保留“路径追踪”“PBR_BRDF”“SDF_Raymarching”“时间累积”“多 Pass 管线”“键盘/鼠标交互”“色调映射”。移除“流体模拟”“空间能量”“体积云/体积渲染”等误判；源码里的 skyColor 是环境光和雾化背景，不是星空/星云主题，也不是画面核心的体积效果。Buffer B 的累积不是流体反馈，画面里的随机颗粒是 path tracing 采样噪声，不是 procedural noise / value noise / Perlin noise 效果。

资源判断：没有模型资源；没有 texture/media 主体输入；keyboard 只用于 W/S、Space 和相机刷新控制。本地预览能力仍是 visual-only，因为 `render_sample` 为空，但源码、thumbnail 和 pass 结构足以支撑技术审计。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/cll3R4-Path_Tracing_Disney_BRDF_.md`
- Local folder: `assets/love-top-1000/000114-cll3R4-Path_Tracing_Disney_BRDF_`
- Thumbnail: `assets/love-top-1000/000114-cll3R4-Path_Tracing_Disney_BRDF_/thumbnail.jpg`
