# Voxel Pac-Man

```yaml
id: MlfGR4
name: Voxel Pac-Man
author: Nrx
source_url: https://www.shadertoy.com/view/MlfGR4
local_folder: assets/love-top-1000/000127-MlfGR4-Voxel_Pac-Man
thumbnail: assets/love-top-1000/000127-MlfGR4-Voxel_Pac-Man/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MlfGR4-Voxel_Pac-Man.md
```

## 视觉判断

初步视觉判断：Voxel Pac-Man 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：voxel, pacman。

原始描述线索：An attempt to do something like [url=https://upload.wikimedia.org/wikipedia/en/f/f0/PixelsOfficialPoster.jpg]this[/url]... Use the mouse to rotate when in 3D :). A slightly different version is [url=https://www.shadertoy.com/view/ltGyWz]there[/url]...

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；simulation: simulation / iterative state；postprocess: postprocess / screen filter。

- GLSL 行数：298
- GLSL 字节数：9620
- 主要函数名：`dist`, `distScene`, `distVoxel`, `hsv2rgb`, `mainImage`, `normal`, `rand`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 22
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Voxel Pac-Man 是一个Voxel Pac-Man 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、simulation / iterative state、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000127-MlfGR4-Voxel_Pac-Man/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MlfGR4-Voxel_Pac-Man.md`
- Local folder: `assets/love-top-1000/000127-MlfGR4-Voxel_Pac-Man`
- Thumbnail: `assets/love-top-1000/000127-MlfGR4-Voxel_Pac-Man/thumbnail.jpg`
