# Moana Water Shader

```yaml
id: wlsyzH
name: Moana Water Shader
author: suyoku
source_url: https://www.shadertoy.com/view/wlsyzH
local_folder: assets/love-top-1000/000150-wlsyzH-Moana_Water_Shader
thumbnail: assets/love-top-1000/000150-wlsyzH-Moana_Water_Shader/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/wlsyzH-Moana_Water_Shader.md
```

## 视觉判断

初步视觉判断：Moana Water Shader 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：refraction, water, moana。

原始描述线索：Water shader inspired by Moana Controls: r - Reset settings to default q/a - Lower/Raise absorption s/w - Lower/Raise the index of refraction e/d - Lower/Raise turbulence Water Color h/y - Lower/Raise red j/u - Lower/Raise green k/i - Lower/Raise blue

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：1058
- GLSL 字节数：34283
- 主要函数名：`BeerLambert`, `CalculateLighting`, `DecodeWaterColor`, `Diffuse`, `EncodeWaterColor`, `FresnelFactor`, `GammaCorrect`, `GetAmbientShadowColor`, `GetAmbientSkyColor`, `GetApproximateIntersect`, `GetApproximateShadowFactor`, `GetBaseSkyColor`, `GetCloudColor`, `GetCloudDenity`, `GetOpaqueNormal`, `GetRotationFactor`, `GetShadowFactor`, `GetSkyColor`, `GetSphere`, `GetSunLightColor`, `GetSunLightDirection`, `GetViewMatrix`, `GetVolumeNormal`, `GetWaterNoise`, `GetWaterWavesDisplacement`, `IntersectOpaqueScene`, `IntersectVolumetric`, `IsInputThread`, `KeyDown`, `LoadConstants`, `PlaneIntersection`, `ProcessInput`, `QueryOceanDistanceField`, `QueryOpaqueDistanceField`, `QueryVolumetricDistanceField`, `Render`, `SandHeightMap`, `SandParallaxOcclusionMapping`, `Specular`, `SphereIntersection`, `UpdateIfIntersected`, `fbm`, `fbm_4`, `hash1`, `mainImage`, `noise`, `rand`, `sdPlane`

- bufferReads: 2
- textureSamples: 1
- loops: 14
- noiseMentions: 11
- raymarchMentions: 0
- sdfMentions: 41
- lightingMentions: 27
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Moana Water Shader 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、height-field / terrain tracing、procedural noise / fbm、Voronoi / cellular。它还会采样 keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000150-wlsyzH-Moana_Water_Shader/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wlsyzH-Moana_Water_Shader.md`
- Local folder: `assets/love-top-1000/000150-wlsyzH-Moana_Water_Shader`
- Thumbnail: `assets/love-top-1000/000150-wlsyzH-Moana_Water_Shader/thumbnail.jpg`
