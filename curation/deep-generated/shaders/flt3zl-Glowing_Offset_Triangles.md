# Glowing Offset Triangles

```yaml
id: flt3zl
name: Glowing Offset Triangles
author: Shane
source_url: https://www.shadertoy.com/view/flt3zl
local_folder: assets/love-top-1000/000115-flt3zl-Glowing_Offset_Triangles
thumbnail: assets/love-top-1000/000115-flt3zl-Glowing_Offset_Triangles/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/flt3zl-Glowing_Offset_Triangles.md
```

## 视觉判断

初步视觉判断：Glowing Offset Triangles 主要归入 fire-energy: 火焰 / 能量 / 发光体。

原始标签包括：grid, triangle, light, glow, skew。

原始描述线索：Using an offset triangle grid to produce some randomly glowing markings on some irregular triangles.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：560
- GLSL 字节数：18406
- 主要函数名：`fBm`, `hash21`, `hash22B`, `hash22C`, `inCentRad`, `mainImage`, `n2D3G`, `rot2`, `sdTri`, `sdTriR`, `skewXY`, `unskewXY`

- bufferReads: 0
- textureSamples: 2
- loops: 2
- noiseMentions: 11
- raymarchMentions: 0
- sdfMentions: 11
- lightingMentions: 5
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg | 0:4dfGRr |

## 重写简介

Glowing Offset Triangles 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 SDF / distance field、procedural noise / fbm、lighting / material shading、path tracing / ray tracing。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-flt3zl-Glowing_Offset_Triangles/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/flt3zl-Glowing_Offset_Triangles.md`
- Local folder: `assets/love-top-1000/000115-flt3zl-Glowing_Offset_Triangles`
- Thumbnail: `assets/love-top-1000/000115-flt3zl-Glowing_Offset_Triangles/thumbnail.jpg`
