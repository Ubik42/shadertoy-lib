# Triangulated Heightfield Trick 2

```yaml
id: tlXSzB
name: Triangulated Heightfield Trick 2
author: fizzer
source_url: https://www.shadertoy.com/view/tlXSzB
local_folder: assets/love-top-1000/000139-tlXSzB-Triangulated_Heightfield_Trick_2
thumbnail: assets/love-top-1000/000139-tlXSzB-Triangulated_Heightfield_Trick_2/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md
```

## 视觉判断

初步视觉判断：Triangulated Heightfield Trick 2 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：raytracing, heightfield, polygonal。

原始描述线索：I revisited [url=https://www.shadertoy.com/view/XlcBRX]this[/url] idea of raytracing a triangulated heightfield with only 1 heightfield sample per step. This time the logic is a lot simpler, because I've used a regular equilateral triangle tiling grid.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + common，复杂度为 medium。

主要技术归类为：height-field: height-field / terrain tracing；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：280
- GLSL 字节数：8192
- 主要函数名：`area`, `mainImage`, `rfunc`, `rotX`, `rotY`, `rotZ`, `sampleHeightfield`, `trace`

- bufferReads: 0
- textureSamples: 2
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 3
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

## 重写简介

Triangulated Heightfield Trick 2 是一个Triangulated Heightfield Trick 2 相关的程序视觉效果。代码结构属于 image + common，主要技术线索包括 height-field / terrain tracing、lighting / material shading、path tracing / ray tracing、temporal feedback / accumulation。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用高度场求交和法线估计构造地形、水面或海面。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000139-tlXSzB-Triangulated_Heightfield_Trick_2/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md`
- Local folder: `assets/love-top-1000/000139-tlXSzB-Triangulated_Heightfield_Trick_2`
- Thumbnail: `assets/love-top-1000/000139-tlXSzB-Triangulated_Heightfield_Trick_2/thumbnail.jpg`
