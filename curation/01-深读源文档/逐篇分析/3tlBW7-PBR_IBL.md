# PBR + IBL

```yaml
id: 3tlBW7
name: PBR + IBL
author: alro
source_url: https://www.shadertoy.com/view/3tlBW7
local_folder: assets/love-top-1000/000138-3tlBW7-PBR_IBL
thumbnail: assets/love-top-1000/000138-3tlBW7-PBR_IBL/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mit
```

## 简介

PBR + IBL 是一个在 Shadertoy 中实现完整 PBR/image-based lighting 管线的材质实验。它用 BufferB 预计算 diffuse spherical harmonics，用 BufferC 预计算 specular prefiltered environment maps 和 BRDF integration LUT，再在 Image pass 中渲染一组不同材质球。知识库里应把它作为“如何在 shader toy 环境里拆分 PBR 预计算 pass”的高价值工程案例。

## 视觉理解

本地缩略图是一个 PBR/IBL 材质测试场景：多个球体排列在环境贴图照明下，不同球展示金属、介质、粗糙度、法线细节和各向异性高光。它不是火焰/能量视觉，而是 physically based rendering、image based lighting、BRDF integration、environment prefiltering 的教学型 shader。

原始标签包括：lighting, triplanar, specular, convolution, normal, metal, brdf, diffuse, material, ibl, pbr, dielectric, energy, roughness。

原始描述线索：Use mouse to move camera. Change cubemap in BufferB to change lighting. 这说明 BufferB 的 cubemap 是整个照明系统的入口。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 multi-buffer feedback renderer，复杂度为 high。它不是为了反馈动画，而是用多个 buffer 缓存相机状态、漫反射 SH、环境贴图投影、specular prefilter atlas 和 BRDF LUT。

主要技术归类应收敛为：PBR、image based lighting、spherical harmonics diffuse irradiance、GGX importance sampling、split-sum specular IBL、BRDF integration LUT、environment prefiltering、triplanar normal detail、SDF/raymarched sphere scene。

- GLSL 行数：1433
- GLSL 字节数：50788
- 主要函数名：`ACESFilm`, `BRDF`, `distanceToScene`, `distribution`, `distributionAnisotropic`, `dot_c`, `fresnel`, `fresnelSchlickRoughness`, `gamma`, `geometry`, `getAlbedo`, `getBRDFIntegrationMap`, `getDetailExtrusion`, `getDetailNormal`, `getEnvironment`, `getIndex`, `getIrradiance`, `getLightPosition`, `getLightSDF`, `getMetalness`, `getNormal`, `getPreFilteredColour`, `getRadiance`, `getReflectedVector`, `getRoughness`, `getSDF`, `getSHIrradiance`, `getTriplanar`, `hammersley`, `importanceSampleGGX`, `integrateBRDF`, `inv_gamma`, `lookAt`, `mainImage`, `modulo`, `pixarONB`, `radicalInverse`, `rayDirection`, `rotateToNormal`, `saturate`, `smithShadowing`, `smiths`, `smithsAnisotropic`, `softShadow`, `sphereSDF`

- bufferReads: 24
- textureSamples: 15
- loops: 8
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 77
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 2:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4sXGR8 |

核心链路：

- `common.glsl` 提供 gamma/linear 转换、采样数常量、Pixar ONB、Hammersley/GGX 采样等 PBR 预计算基础。
- `buffer_a.glsl` 保存鼠标、相机角度、相机位置和分辨率变化标记，供其他 pass 判断是否需要复用或重算。
- `buffer_b.glsl` 从 cubemap 采样环境光，把它投影成 equirectangular map，并在少量像素中存储 RGB 三组 spherical harmonics 矩阵，用于 diffuse IBL。
- `buffer_c.glsl` 基于 BufferB 的环境贴图生成 specular IBL atlas：不同 roughness 对应不同预滤波环境图，同时生成 split-sum IBL 需要的二通道 BRDF integration map。
- `image.glsl` 渲染球体阵列，`getIrradiance` 同时组合直接光、SH 漫反射、prefiltered specular、BRDF LUT、Fresnel、多重散射补偿、粗糙度/金属度/各向异性和三平面法线细节。
- 更换 BufferB 的 cubemap 会触发后续 pass 重新生成照明缓存，这也是这个 shader 的核心工程结构。

### 教学拆解建议

- 截图保存 BufferB 的 environment/SH 输出和 BufferC 的 specular atlas/BRDF LUT，作为 PBR 预计算教学材料。
- 用不同 cubemap 输入验证照明缓存是否正确刷新。
- 把 `BufferB -> BufferC -> Image.getIrradiance` 的数据依赖整理成图，方便 AI 检索时理解 pass 角色。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

PBR + IBL 是一个在 Shadertoy 中实现完整 PBR/image-based lighting 管线的材质实验。它用 BufferB 预计算 diffuse spherical harmonics，用 BufferC 预计算 specular prefiltered environment maps 和 BRDF integration LUT，再在 Image pass 中渲染一组不同材质球。知识库里应把它作为“如何在 shader toy 环境里拆分 PBR 预计算 pass”的高价值工程案例。

学习要点：
- 把 diffuse IBL 和 specular IBL 预计算拆进独立 buffer，可避免 Image pass 每帧重复昂贵积分。
- spherical harmonics 适合缓存低频漫反射环境光；prefilter atlas + BRDF LUT 适合缓存不同 roughness 下的高频镜面反射。
- BufferB 同时保存 equirectangular environment map 和 SH 数据，BufferC 再基于它生成 specular 数据，是一个清晰的多 pass 数据依赖示例。
- 在 Shadertoy 里可以用少量像素存全局矩阵/状态，用整张 buffer 的其他区域存 atlas 或 LUT。

练习方向：
- 第一阶段只实现直接光 `BRDF()`，把 GGX `distribution()`、Smith `geometry()` 和 `fresnelSchlickRoughness()` 分别可视化。先确认 NdotV、NdotL、roughness、metallic 的基础行为。
- 第二阶段在 Buffer B 中从 cubemap 生成 equirectangular 环境图，并把 diffuse spherical harmonics 写入少量状态像素。单独显示环境图和 SH 系数像素，理解 buffer 同时可存图像和全局数据。
- 第三阶段在 Buffer C 中用 Hammersley + `importanceSampleGGX()` 生成 roughness prefilter atlas，同时生成 split-sum `integrateBRDF()` LUT。把不同 roughness 行/块单独放大检查 seam。
- 第四阶段 Image pass 的 `getIrradiance()` 逐步接入直接光、SH diffuse、prefiltered specular、BRDF LUT、energy compensation 和 tone mapping。每接一层保存材质球对照。
- 第五阶段做材质矩阵：dielectric、metal、rough plastic、mirror、anisotropic 五类球，每类单独显示 direct/IBL diffuse/IBL specular 三个贡献。
- 第六阶段替换 cubemap 并触发重算，检查 BufferB/BufferC 缓存刷新、roughness atlas seam 和非 HDR cubemap 的亮度补偿。
- 第七阶段把 Shadertoy 状态像素/atlas 布局和常规引擎的 irradiance map、prefilter map、BRDF LUT 对照。说明这是同一管线在受限环境里的打包方式。
- 第八阶段保留 MIT 来源和工程边界：cubemap 非 HDR、atlas 布局特定、状态像素特定；教学重点是 split-sum IBL 数据依赖，不是照搬成通用渲染 API。

- 增加 PBR 预计算数据流图。显示 Buffer A 相机/重算标记、Buffer B equirectangular env + SH pixels、Buffer C prefilter atlas + BRDF LUT、Image `getIrradiance` 的依赖链。
- 做直接光 BRDF inspector。分别显示 GGX NDF、Smith geometry、Fresnel、NdotV/NdotL、roughness、metallic、F0 和 Cook-Torrance 直接光贡献。
- 建 IBL 缓存查看器。放大 Buffer B 的环境投影、SH 系数状态像素、Buffer C 的不同 roughness prefilter atlas、BRDF integration LUT 和 atlas seam。
- 做材质贡献矩阵。对 dielectric、metal、rough plastic、mirror、anisotropic 五类球分别显示 direct、SH diffuse、prefiltered specular、BRDF LUT、energy compensation 和 tone-mapped final。
- 前端展示建议：提供 PBR-pass dependency graph、BRDF-term visualizer、SH/prefilter/LUT atlas viewer、material-contribution matrix、cubemap-change recompute indicator、MIT badge 和“Shadertoy 打包版 IBL 管线非通用引擎 API”提示。

## 其他信息

### 可复用技巧

- 把 diffuse IBL 和 specular IBL 预计算拆进独立 buffer，可避免 Image pass 每帧重复昂贵积分。
- spherical harmonics 适合缓存低频漫反射环境光；prefilter atlas + BRDF LUT 适合缓存不同 roughness 下的高频镜面反射。
- BufferB 同时保存 equirectangular environment map 和 SH 数据，BufferC 再基于它生成 specular 数据，是一个清晰的多 pass 数据依赖示例。
- 在 Shadertoy 里可以用少量像素存全局矩阵/状态，用整张 buffer 的其他区域存 atlas 或 LUT。
- 三平面贴图和细节法线能让简单球体具备材质层次，适合做材质教学和 debug。

### 局限

- 作者注释提到 Shadertoy cubemap 不是 HDR，漫反射 irradiance 可能偏暗，因此代码中有人工强度补偿。
- BufferC 使用 texture atlas 存不同 roughness 的预滤波图，分辨率变化或 atlas 边界可能产生 seam artifacts。
- 这是教学/实验型 PBR 管线，不等同于完整引擎 renderer；迁移时应优先复用算法结构，而不是逐行照搬 Shadertoy buffer 布局。
- License 为 MIT，适合后续作为工程参考，但仍应保留作者和来源信息。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是目前库里最适合讲“Shadertoy 如何临时搭出完整 PBR/IBL 预计算管线”的样本。它的重点不是球体几何，而是把引擎里通常离线或启动时完成的 irradiance / prefilter / BRDF LUT 拆进 BufferB、BufferC，再由 Image pass 做材质评估。

教学拆解建议按三层讲：

- 第一层是直接光 PBR。`BRDF()` 负责 Cook-Torrance 主体，`distribution()` / `smiths()` / `fresnelSchlickRoughness()` 分别对应 GGX NDF、几何遮蔽和 Fresnel；金属度通过 `F0 = mix(vec3(0.04), tintColour, metalness)` 把介质和金属分开。
- 第二层是 diffuse IBL。BufferB 从 cubemap 生成 equirectangular projection，并在左上角少量像素写入 R/G/B 三组 spherical harmonics 矩阵；Image pass 的 `getSHIrradiance()` 直接用法线二次型查询低频环境漫反射。
- 第三层是 specular IBL。BufferC 用 Hammersley + `importanceSampleGGX()` 对环境图按 roughness 卷积，打包成 5 级 roughness atlas，同时生成 split-sum 需要的二通道 `integrateBRDF()` LUT；Image pass 再用 `getEnvironment()` 和 `getBRDFIntegrationMap()` 合成镜面环境反射。

源码复核补充：

- BufferA 只存鼠标、相机和分辨率变化标记，是全管线的状态页，不参与 PBR 计算。
- BufferB 的 `run = iFrame == 0 || cubemapChangedFlag` 说明 SH 和环境投影只在首帧或 cubemap 变化时重算；左上角 `(4.5, 4.5)` 像素保存 cubemap sample color 用于检测变化。
- BufferC 同样用 cubemap change flag 控制重算，并把 roughness 0、0.25、0.5、0.75、1.0 分别布局到不同 atlas 区域；roughness 0 直接使用环境图，粗糙级别才做昂贵 prefilter。
- Image pass 的 `getIrradiance()` 是最终教学入口：它先取 albedo/metalness/roughness/detail normal，再组合直接光、SH diffuse、prefiltered specular、BRDF LUT、energy compensation、tone mapping。

学习定位：

- 适合放在“PBR 管线拆解”而不是“漂亮材质球”章节；它能讲清楚实时渲染里为什么需要预积分和缓存。
- 对 AI 检索很有价值的关键词是：split-sum IBL、spherical harmonics irradiance、GGX prefilter、BRDF integration LUT、roughness atlas、anisotropic BRDF、triplanar detail normal。
- 迁移到引擎时应保留算法结构，重写资源布局；Shadertoy 版 atlas 和左上角状态像素是环境约束下的工程技巧，不是通用 API 设计。

### 质量审计记录

审计结论：这是 MIT 授权的完整 PBR/IBL 预计算管线样本，是材质教学手册的核心工程条目。它应放在 material.pbr-brdf / split-sum IBL 节点，而不是普通材质球或单一光照 demo。

教学拆解应按数据依赖讲：Buffer A 保存相机和重算标记；Buffer B 从 cubemap 生成 equirectangular 环境图并把 diffuse spherical harmonics 写进少量状态像素；Buffer C 根据环境图生成 roughness prefilter atlas 和 BRDF integration LUT；Image pass 的 `getIrradiance` 再组合直接光、SH diffuse、prefiltered specular、BRDF LUT、Fresnel、金属度、粗糙度、各向异性和 triplanar detail normal。这样能解释引擎里为什么需要 irradiance、prefilter 和 LUT，而不是每帧硬算积分。

质量边界：Shadertoy cubemap 非 HDR，代码有亮度补偿；atlas 布局和左上角状态像素是 Shadertoy 工程约束下的实现，不是通用 API。手册中应配 BufferB/BufferC/最终材质球截图，并保留 MIT 作者来源。
