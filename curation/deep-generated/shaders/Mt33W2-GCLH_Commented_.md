# GCLH [Commented]

```yaml
id: Mt33W2
name: GCLH [Commented]
author: Yusef28
source_url: https://www.shadertoy.com/view/Mt33W2
local_folder: assets/love-top-1000/000133-Mt33W2-GCLH_Commented_
thumbnail: assets/love-top-1000/000133-Mt33W2-GCLH_Commented_/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Mt33W2-GCLH_Commented_.md
```

## 视觉判断

初步视觉判断：GCLH [Commented] 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：plane, helix, tiling, tile, ground, dna。

原始描述线索：Tiled floor, camera and lighting practice with the DNA from other shaders added The shader will "run out of color" at around 5 - 10 minutes. Haven't figured that part out yet, maybe it's the noise function.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + common，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：602
- GLSL 字节数：16469
- 主要函数名：`calculateAO`, `helix`, `lighting`, `mainImage`, `map`, `normal`, `path`, `plane`, `rnd`, `rot`, `rot2`, `roundBox`, `rtrace`, `stripes`, `tile`, `trace`

- bufferReads: 0
- textureSamples: 6
- loops: 6
- noiseMentions: 0
- raymarchMentions: 1
- sdfMentions: 20
- lightingMentions: 33
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap /media/a/488bd40303a2e2b9a71987e48c66ef41f5e937174bf316d3ed0e86410784b919.jpg | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

## 重写简介

GCLH [Commented] 是一个以程序几何为核心的三维 shader。代码结构属于 image + common，主要技术线索包括 raymarching / sphere tracing、lighting / material shading、postprocess / screen filter、audio / sound reactive。它还会采样 cubemap 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-Mt33W2-GCLH_Commented_/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Mt33W2-GCLH_Commented_.md`
- Local folder: `assets/love-top-1000/000133-Mt33W2-GCLH_Commented_`
- Thumbnail: `assets/love-top-1000/000133-Mt33W2-GCLH_Commented_/thumbnail.jpg`
