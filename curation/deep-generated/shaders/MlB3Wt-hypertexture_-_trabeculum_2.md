# hypertexture - trabeculum 2

```yaml
id: MlB3Wt
name: hypertexture - trabeculum 2
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/MlB3Wt
local_folder: assets/love-top-1000/000132-MlB3Wt-hypertexture_-_trabeculum_2
thumbnail: assets/love-top-1000/000132-MlB3Wt-hypertexture_-_trabeculum_2/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MlB3Wt-hypertexture_-_trabeculum_2.md
```

## 视觉判断

初步视觉判断：hypertexture - trabeculum 2 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：procedural, noise, perlin, hypertexture, trabeculum。

原始描述线索：Trabeculum pattern. (camera follow mouse). ( a variant from https://www.shadertoy.com/view/ltj3Dc )

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing。

- GLSL 行数：180
- GLSL 字节数：5654
- 主要函数名：`fbm`, `hash`, `hash13`, `hash31`, `hash33`, `mainImage`, `noise`, `shadedNormal`, `tweaknoise`, `worley`

- bufferReads: 0
- textureSamples: 0
- loops: 4
- noiseMentions: 28
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 3
- derivativeMentions: 3

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

hypertexture - trabeculum 2 是一个hypertexture - trabeculum 2 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、volumetric rendering、lighting / material shading、path tracing / ray tracing。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000132-MlB3Wt-hypertexture_-_trabeculum_2/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MlB3Wt-hypertexture_-_trabeculum_2.md`
- Local folder: `assets/love-top-1000/000132-MlB3Wt-hypertexture_-_trabeculum_2`
- Thumbnail: `assets/love-top-1000/000132-MlB3Wt-hypertexture_-_trabeculum_2/thumbnail.jpg`
