# Music - Always With Me

```yaml
id: t3cfWf
name: Music - Always With Me
author: iq
source_url: https://www.shadertoy.com/view/t3cfWf
local_folder: assets/love-top-1000/000137-t3cfWf-Music_-_Always_With_Me
thumbnail: assets/love-top-1000/000137-t3cfWf-Music_-_Always_With_Me/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/t3cfWf-Music_-_Always_With_Me.md
```

## 视觉判断

初步视觉判断：Music - Always With Me 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：2d, sound, music, vectors, piano, movie, svg, ghibili。

原始描述线索：One of my favorite songs and films.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + sound，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；audio-reactive: audio / sound reactive。

- GLSL 行数：588
- GLSL 字节数：57420
- 主要函数名：`bezier`, `evalBezier`, `fm`, `getNode`, `line`, `mainImage`, `mainSound`, `note2freq`, `piano`, `play`, `rgb`, `sig`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 2
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | - |

## 重写简介

Music - Always With Me 是一个以程序几何为核心的三维 shader。代码结构属于 image + sound，主要技术线索包括 SDF / distance field、lighting / material shading、temporal feedback / accumulation、simulation / iterative state。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000137-t3cfWf-Music_-_Always_With_Me/thumbnail.jpg
- no external media dependency detected
- contains sound pass; visual-only renderer will not fully validate it

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/t3cfWf-Music_-_Always_With_Me.md`
- Local folder: `assets/love-top-1000/000137-t3cfWf-Music_-_Always_With_Me`
- Thumbnail: `assets/love-top-1000/000137-t3cfWf-Music_-_Always_With_Me/thumbnail.jpg`
