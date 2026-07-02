# International Shipping

```yaml
id: tlXyzr
name: International Shipping
author: blackle
source_url: https://www.shadertoy.com/view/tlXyzr
local_folder: assets/love-top-1000/000147-tlXyzr-International_Shipping
thumbnail: assets/love-top-1000/000147-tlXyzr-International_Shipping/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/tlXyzr-International_Shipping.md
```

## 视觉判断

初步视觉判断：International Shipping 主要归入 water-ocean: 水体 / 海面。

原始标签包括：boat, origami, revision2019。

原始描述线索：International shipping, ported to shadertoy! complete with the correct water heightmap and multisampling. Takes about 2 seconds at 60 fps for the water heightmap to finish computing and multisampling to begin. watch the loading bar.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：377
- GLSL 字节数：13067
- 主要函数名：`addToQueue`, `castRay`, `dot2`, `erot`, `feed`, `getFloat`, `getVec3`, `hash`, `heightmap`, `heightmapNormal`, `mainImage`, `phillips_spectrum`, `rand_float`, `rand_gauss`, `recursivelyRender`, `scene`, `sceneGrad`, `shadeBoat`, `skyDomeShade`, `stepState`, `udTriangle`, `wake`

- bufferReads: 3
- textureSamples: 1
- loops: 5
- noiseMentions: 4
- raymarchMentions: 2
- sdfMentions: 0
- lightingMentions: 12
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

International Shipping 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000147-tlXyzr-International_Shipping/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tlXyzr-International_Shipping.md`
- Local folder: `assets/love-top-1000/000147-tlXyzr-International_Shipping`
- Thumbnail: `assets/love-top-1000/000147-tlXyzr-International_Shipping/thumbnail.jpg`
