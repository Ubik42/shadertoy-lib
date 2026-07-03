# smoke rings

```yaml
id: 4dVXDt
name: smoke rings
author: mahalis
source_url: https://www.shadertoy.com/view/4dVXDt
local_folder: assets/love-top-1000/000118-4dVXDt-smoke_rings
thumbnail: assets/love-top-1000/000118-4dVXDt-smoke_rings/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4dVXDt-smoke_rings.md
```

## 视觉判断

初步视觉判断：smoke rings 主要归入 water-ocean: 水体 / 海面；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：procedural, 2d, ring, smoke, wisp。

原始描述线索：something a little calmer, heavily inspired by the beautiful work Anders Hoff (@inconvergent on Twitter) has been doing lately. happy Friday!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；texture-sampling: texture / media sampling。

- GLSL 行数：43
- GLSL 字节数：2342
- 主要函数名：`mainImage`, `ringMultiplier`, `waves`

- bufferReads: 0
- textureSamples: 2
- loops: 1
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr |

## 重写简介

smoke rings 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、temporal feedback / accumulation、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000118-4dVXDt-smoke_rings/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4dVXDt-smoke_rings.md`
- Local folder: `assets/love-top-1000/000118-4dVXDt-smoke_rings`
- Thumbnail: `assets/love-top-1000/000118-4dVXDt-smoke_rings/thumbnail.jpg`
