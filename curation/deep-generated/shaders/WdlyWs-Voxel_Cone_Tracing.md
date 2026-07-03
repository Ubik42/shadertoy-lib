# Voxel Cone Tracing

```yaml
id: WdlyWs
name: Voxel Cone Tracing
author: Mathis
source_url: https://www.shadertoy.com/view/WdlyWs
local_folder: assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing
thumbnail: assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/WdlyWs-Voxel_Cone_Tracing.md
```

## 视觉判断

初步视觉判断：Voxel Cone Tracing 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：global, illumination, light, voxel, cone, tracing。

原始描述线索：Voxel Cone Tracing

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 cubemap + buffer + image，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；texture-sampling: texture / media sampling。

- GLSL 行数：504
- GLSL 字节数：17937
- 主要函数名：`Box`, `BoxC`, `Cone`, `Cone60`, `Gradient`, `Line`, `MIN`, `Plane`, `Repeat`, `Rotate`, `RotatedBox`, `SMIN`, `SS`, `SampleMip0`, `SampleMip1`, `SampleMip2`, `SampleMip3`, `SampleMip4`, `SampleMip5`, `TBN`, `TraceRay`, `VTrace`, `VoxelFetch`, `VoxelFetch60`, `VoxelFetch60NC`, `acesFilm`, `box`, `boxfar`, `boxfar2`, `mainCubemap`, `mainImage`, `textureCube`

- bufferReads: 7
- textureSamples: 14
- loops: 4
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 10
- lightingMentions: 1
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:cubemap /media/a//media/previz/cubemap00.png<br>0:buffer /media/previz/buffer00.png<br>2:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Cube A | cubemap | `cubemap.glsl` | 3:cubemap /media/a//media/previz/cubemap00.png<br>0:buffer /media/previz/buffer00.png | 0:4dX3Rr |

## 重写简介

Voxel Cone Tracing 是一个以程序几何为核心的三维 shader。代码结构属于 cubemap + buffer + image，主要技术线索包括 SDF / distance field、lighting / material shading、temporal feedback / accumulation、texture / media sampling。它还会采样 cubemap、keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WdlyWs-Voxel_Cone_Tracing.md`
- Local folder: `assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing`
- Thumbnail: `assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing/thumbnail.jpg`
