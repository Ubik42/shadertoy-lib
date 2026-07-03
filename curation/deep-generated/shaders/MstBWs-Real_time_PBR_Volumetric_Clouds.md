# Real time PBR Volumetric Clouds

```yaml
id: MstBWs
name: Real time PBR Volumetric Clouds
author: robobo1221
source_url: https://www.shadertoy.com/view/MstBWs
local_folder: assets/love-top-1000/000142-MstBWs-Real_time_PBR_Volumetric_Clouds
thumbnail: assets/love-top-1000/000142-MstBWs-Real_time_PBR_Volumetric_Clouds/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MstBWs-Real_time_PBR_Volumetric_Clouds.md
```

## 视觉判断

初步视觉判断：Real time PBR Volumetric Clouds 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：volume, clouds, light, sky, volumetric, scattering, realtime, pbr, physicallybased, based, atmospheric, physically, cloudscape。

原始描述线索：First ever somewhat PBR effect I decided to work on. It uses the same algorithm to calculate the worldPosition as in: https://www.shadertoy.com/view/lstfR7 Feel free to fork and edit it. (Credit me please.) Hope you enjoy! (More updates might follow)

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：512
- GLSL 字节数：15026
- 主要函数名：`Get3DNoise`, `absorb`, `bayer2`, `calcAtmosphericScatter`, `calcAtmosphericScatterTop`, `calcParticleThickness`, `calcParticleThicknessConst`, `calcParticleThicknessH`, `calculateScatterIntergral`, `calculateVolumetricClouds`, `calculateVolumetricLight`, `calculateWorldSpacePosition`, `gatherPositions`, `getCloudShadow`, `getClouds`, `getHeightFogOD`, `getSunVisibility`, `getVolumetricCloudsScattering`, `getVolumetricLightScattering`, `hgPhase`, `mainImage`, `miePhaseSky`, `phase2Lobes`, `powder`, `rayleighPhase`, `robobo1221Tonemap`, `rotationMatrix`, `rsi`, `scatter`, `sphereToCart`

- bufferReads: 0
- textureSamples: 2
- loops: 4
- noiseMentions: 8
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png | 0:4dfGRr |

## 重写简介

Real time PBR Volumetric Clouds 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 height-field / terrain tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000142-MstBWs-Real_time_PBR_Volumetric_Clouds/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MstBWs-Real_time_PBR_Volumetric_Clouds.md`
- Local folder: `assets/love-top-1000/000142-MstBWs-Real_time_PBR_Volumetric_Clouds`
- Thumbnail: `assets/love-top-1000/000142-MstBWs-Real_time_PBR_Volumetric_Clouds/thumbnail.jpg`
