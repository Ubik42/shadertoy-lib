# Production Sky Rendering

```yaml
id: slSXRW
name: Production Sky Rendering
author: AndrewHelmer
source_url: https://www.shadertoy.com/view/slSXRW
local_folder: assets/love-top-1000/000147-slSXRW-Production_Sky_Rendering
thumbnail: assets/love-top-1000/000147-slSXRW-Production_Sky_Rendering/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/slSXRW-Production_Sky_Rendering.md
```

## 视觉判断

初步视觉判断：Production Sky Rendering 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气。

原始标签包括：sun, sky, atmosphere, physical。

原始描述线索：Sky implementation of "A Scalable and Production Ready Sky and Atmosphere Rendering Technique", Hillaire (2020), with multiple scattering approximation. Doesn't implement aerial perspective froxels.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer renderer，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：485
- GLSL 字节数：18533
- 主要函数名：`getMiePhase`, `getMulScattValues`, `getRayleighPhase`, `getScatteringValues`, `getSphericalDir`, `getSunAltitude`, `getSunDir`, `getSunTransmittance`, `getValFromMultiScattLUT`, `getValFromSkyLUT`, `getValFromTLUT`, `jodieReinhardTonemap`, `mainImage`, `rayIntersectSphere`, `raymarchScattering`, `safeacos`, `sunWithBloom`

- bufferReads: 0
- textureSamples: 1
- loops: 5
- noiseMentions: 0
- raymarchMentions: 1
- sdfMentions: 1
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4sXGR8 |

## 重写简介

Production Sky Rendering 是一个以程序几何为核心的三维 shader。代码结构属于 multi-buffer renderer，主要技术线索包括 raymarching / sphere tracing、volumetric rendering、lighting / material shading、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000147-slSXRW-Production_Sky_Rendering/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/slSXRW-Production_Sky_Rendering.md`
- Local folder: `assets/love-top-1000/000147-slSXRW-Production_Sky_Rendering`
- Thumbnail: `assets/love-top-1000/000147-slSXRW-Production_Sky_Rendering/thumbnail.jpg`
