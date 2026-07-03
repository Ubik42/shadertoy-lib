# Bim Boom Bam

```yaml
id: lcKGRc
name: Bim Boom Bam
author: leon
source_url: https://www.shadertoy.com/view/lcKGRc
local_folder: assets/love-top-1000/000123-lcKGRc-Bim_Boom_Bam
thumbnail: assets/love-top-1000/000123-lcKGRc-Bim_Boom_Bam/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lcKGRc-Bim_Boom_Bam.md
```

## 视觉判断

初步视觉判断：Bim Boom Bam 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：explosion, atlas。

原始描述线索：almost good enough explosion atlas generator

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。

- GLSL 行数：84
- GLSL 字节数：2141
- 主要函数名：`fbm`, `gyroid`, `hash12`, `mainImage`

- bufferReads: 0
- textureSamples: 1
- loops: 1
- noiseMentions: 7
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 3
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |

## 重写简介

Bim Boom Bam 是一个Bim Boom Bam 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-lcKGRc-Bim_Boom_Bam/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lcKGRc-Bim_Boom_Bam.md`
- Local folder: `assets/love-top-1000/000123-lcKGRc-Bim_Boom_Bam`
- Thumbnail: `assets/love-top-1000/000123-lcKGRc-Bim_Boom_Bam/thumbnail.jpg`
