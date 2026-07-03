# Warp Speed 2

```yaml
id: 4tjSDt
name: Warp Speed 2
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4tjSDt
local_folder: assets/love-top-1000/000140-4tjSDt-Warp_Speed_2
thumbnail: assets/love-top-1000/000140-4tjSDt-Warp_Speed_2/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4tjSDt-Warp_Speed_2.md
```

## 视觉判断

初步视觉判断：Warp Speed 2 主要归入 space-astronomy: 太空 / 星云 / 行星。

原始标签包括：3d, effect, warp, starfield, speed。

原始描述线索：Warp Speed 2 Fork of:- https://www.shadertoy.com/view/Msl3WH I had another look at an old shader.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：fractal-iteration: fractal iteration / folding。

- GLSL 行数：29
- GLSL 字节数：999
- 主要函数名：`mainImage`

- bufferReads: 0
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/jeanmicheljarre/zero-gravity-album-version-preview | - |

## 重写简介

Warp Speed 2 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-4tjSDt-Warp_Speed_2/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4tjSDt-Warp_Speed_2.md`
- Local folder: `assets/love-top-1000/000140-4tjSDt-Warp_Speed_2`
- Thumbnail: `assets/love-top-1000/000140-4tjSDt-Warp_Speed_2/thumbnail.jpg`
