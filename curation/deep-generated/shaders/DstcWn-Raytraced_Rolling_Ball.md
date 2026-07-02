# Raytraced Rolling Ball

```yaml
id: DstcWn
name: Raytraced Rolling Ball
author: Shane
source_url: https://www.shadertoy.com/view/DstcWn
local_folder: assets/love-top-1000/000151-DstcWn-Raytraced_Rolling_Ball
thumbnail: assets/love-top-1000/000151-DstcWn-Raytraced_Rolling_Ball/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/DstcWn-Raytraced_Rolling_Ball.md
```

## 视觉判断

初步视觉判断：Raytraced Rolling Ball 主要归入 postprocess-image: 后处理 / 图像滤镜。

原始标签包括：global, illumination, ball, tracing, realtime, path, quad, rolling, faux, emissive。

原始描述线索：Using a pseudo path tracing technique to produce a simple realtime scene lit up with multiple emitters.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：962
- GLSL 字节数：32924
- 主要函数名：`DpthFld`, `bokeh`, `boxIntersect`, `cosDir`, `cubeMap`, `distField`, `distField2`, `getNorm`, `hash11B`, `hash21`, `hash22`, `hash23`, `hash31`, `intersect`, `mainImage`, `rot`, `rot2`, `sBox`, `sBoxS`, `sphereIntersect`, `sphereNorm`

- bufferReads: 1
- textureSamples: 9
- loops: 6
- noiseMentions: 9
- raymarchMentions: 0
- sdfMentions: 6
- lightingMentions: 9
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Raytraced Rolling Ball 是一个图像后处理或屏幕滤镜效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、volumetric rendering、lighting / material shading、path tracing / ray tracing。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000151-DstcWn-Raytraced_Rolling_Ball/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/DstcWn-Raytraced_Rolling_Ball.md`
- Local folder: `assets/love-top-1000/000151-DstcWn-Raytraced_Rolling_Ball`
- Thumbnail: `assets/love-top-1000/000151-DstcWn-Raytraced_Rolling_Ball/thumbnail.jpg`
