# Pseudo Realtime Path Tracing

```yaml
id: ssycDR
name: Pseudo Realtime Path Tracing
author: Shane
source_url: https://www.shadertoy.com/view/ssycDR
local_folder: assets/love-top-1000/000143-ssycDR-Pseudo_Realtime_Path_Tracing
thumbnail: assets/love-top-1000/000143-ssycDR-Pseudo_Realtime_Path_Tracing/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/ssycDR-Pseudo_Realtime_Path_Tracing.md
```

## 视觉判断

初步视觉判断：Pseudo Realtime Path Tracing 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：global, illumination, tracing, realtime, path, quad, faux, emissive。

原始描述线索：Using a pseudo path tracing technique to produce a simple realtime scene lit up with multiple emitters.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：694
- GLSL 字节数：24367
- 主要函数名：`boxIntersect`, `cosDir`, `distField`, `getNorm`, `hash21`, `hash22`, `hash23`, `intersect`, `mainImage`, `rot`, `rot2`, `sBox`, `sBoxS`, `sphereIntersect`, `sphereNorm`

- bufferReads: 1
- textureSamples: 5
- loops: 4
- noiseMentions: 4
- raymarchMentions: 0
- sdfMentions: 5
- lightingMentions: 9
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Pseudo Realtime Path Tracing 是一个以程序几何为核心的三维 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、lighting / material shading、path tracing / ray tracing、temporal feedback / accumulation。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000143-ssycDR-Pseudo_Realtime_Path_Tracing/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ssycDR-Pseudo_Realtime_Path_Tracing.md`
- Local folder: `assets/love-top-1000/000143-ssycDR-Pseudo_Realtime_Path_Tracing`
- Thumbnail: `assets/love-top-1000/000143-ssycDR-Pseudo_Realtime_Path_Tracing/thumbnail.jpg`
