# Path tracing cornellbox with MIS

```yaml
id: 4lfcDr
name: Path tracing cornellbox with MIS
author: cschied
source_url: https://www.shadertoy.com/view/4lfcDr
local_folder: assets/love-top-1000/000149-4lfcDr-Path_tracing_cornellbox_with_MIS
thumbnail: assets/love-top-1000/000149-4lfcDr-Path_tracing_cornellbox_with_MIS/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md
```

## 视觉判断

初步视觉判断：Path tracing cornellbox with MIS 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：cornellbox, pathtracing, mis。

原始描述线索：path tracing in the cornell box

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing。

- GLSL 行数：455
- GLSL 字节数：9290
- 主要函数名：`construct_ONB_frisvad`, `encrypt_tea`, `get_random`, `intersect`, `intersect_aabb`, `intersect_box`, `intersect_light`, `intersect_plane`, `mainImage`, `pt_mis`, `ray_at`, `rotate_y`, `sample_cos_hemisphere`, `sample_disk`, `sample_light`, `test_visibility`

- bufferReads: 0
- textureSamples: 0
- loops: 3
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 37
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Path tracing cornellbox with MIS 是一个Path tracing cornellbox with MIS 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、path tracing / ray tracing。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000149-4lfcDr-Path_tracing_cornellbox_with_MIS/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md`
- Local folder: `assets/love-top-1000/000149-4lfcDr-Path_tracing_cornellbox_with_MIS`
- Thumbnail: `assets/love-top-1000/000149-4lfcDr-Path_tracing_cornellbox_with_MIS/thumbnail.jpg`
