# 20240331_Brainfiller

```yaml
id: lctGRB
name: 20240331_Brainfiller
author: 0b5vr
source_url: https://www.shadertoy.com/view/lctGRB
local_folder: assets/love-top-1000/000143-lctGRB-20240331_Brainfiller
thumbnail: assets/love-top-1000/000143-lctGRB-20240331_Brainfiller/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lctGRB-20240331_Brainfiller.md
```

## 视觉判断

初步视觉判断：20240331_Brainfiller 主要归入 terrain-nature: 地形 / 自然景观；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：3d, pathtracing, quadtree。

原始描述线索：The shadertoy port of "Brainfiller", my Windows 4kb intro https://www.pouet.net/prod.php?which=96542

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：789
- GLSL 字节数：23575
- 主要函数名：`cheapFilterSaw`, `cheapnoise`, `cis`, `cyclicNoise`, `hash3f`, `isectBox`, `isectSphere`, `ladderLPF`, `mainImage`, `mainSound`, `orthBas`, `quant`, `rotate2D`, `shotgun`, `swing`, `twoPoleHPF`, `unswing`

- bufferReads: 0
- textureSamples: 2
- loops: 7
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 4
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Sound | sound | `sound.glsl` | - | - |

## 重写简介

20240331_Brainfiller 是一个程序化自然地形或植被场景。代码结构属于 self-feedback buffer + image，主要技术线索包括 procedural noise / fbm、lighting / material shading、path tracing / ray tracing、audio / sound reactive。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000143-lctGRB-20240331_Brainfiller/thumbnail.jpg
- no external media dependency detected
- contains sound pass; visual-only renderer will not fully validate it

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lctGRB-20240331_Brainfiller.md`
- Local folder: `assets/love-top-1000/000143-lctGRB-20240331_Brainfiller`
- Thumbnail: `assets/love-top-1000/000143-lctGRB-20240331_Brainfiller/thumbnail.jpg`
