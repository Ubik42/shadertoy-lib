# Path Tracing (Disney BSDF)

```yaml
id: Dtl3WS
name: Path Tracing (Disney BSDF)
author: XT95
source_url: https://www.shadertoy.com/view/Dtl3WS
local_folder: assets/love-top-1000/000147-Dtl3WS-Path_Tracing_Disney_BSDF_
thumbnail: assets/love-top-1000/000147-Dtl3WS-Path_Tracing_Disney_BSDF_/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Dtl3WS-Path_Tracing_Disney_BSDF_.md
```

## 视觉判断

初步视觉判断：Path Tracing (Disney BSDF) 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：pathtracing, pbr, ggx, disney, bsdf。

原始描述线索：Tea time!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1022
- GLSL 字节数：26956
- 主要函数名：`ACES`, `D_GTR`, `F_Schlick`, `Fresnel`, `GGXVNDFPdf`, `GeometryTerm`, `RGBToYCoCg`, `SampleGGXVNDF`, `SmithG`, `YCoCgToRGB`, `basis`, `bowl`, `box`, `boxLight`, `bumpMapping`, `cosineSampleHemisphere`, `evalDisneyDiffuse`, `evalDisneySpecularReflection`, `evalDisneySpecularRefraction`, `frand`, `frand2`, `frand3`, `hash3`, `lookat`, `luma`, `mainImage`, `map`, `normal`, `pathtrace`, `rand`, `readData1`, `readData3`, `readData4`, `rot`, `sampleDisneyBSDF`, `smax`, `smin`, `srand`, `tea`, `teapot`, `teapot2`, `tex3D`, `toLocal`, `toWorld`, `trace`, `writeData`

- bufferReads: 3
- textureSamples: 8
- loops: 6
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 9
- lightingMentions: 9
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 2:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg<br>3:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 2:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 |

## 重写简介

Path Tracing (Disney BSDF) 是一个以程序几何为核心的三维 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、procedural noise / fbm、lighting / material shading、path tracing / ray tracing。它还会采样 cubemap、keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000147-Dtl3WS-Path_Tracing_Disney_BSDF_/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Dtl3WS-Path_Tracing_Disney_BSDF_.md`
- Local folder: `assets/love-top-1000/000147-Dtl3WS-Path_Tracing_Disney_BSDF_`
- Thumbnail: `assets/love-top-1000/000147-Dtl3WS-Path_Tracing_Disney_BSDF_/thumbnail.jpg`
