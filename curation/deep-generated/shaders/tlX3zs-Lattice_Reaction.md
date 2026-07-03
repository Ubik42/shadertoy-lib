# Lattice Reaction

```yaml
id: tlX3zs
name: Lattice Reaction
author: wyatt
source_url: https://www.shadertoy.com/view/tlX3zs
local_folder: assets/love-top-1000/000130-tlX3zs-Lattice_Reaction
thumbnail: assets/love-top-1000/000130-tlX3zs-Lattice_Reaction/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/tlX3zs-Lattice_Reaction.md
```

## 视觉判断

初步视觉判断：Lattice Reaction 主要归入 abstract-pattern: 抽象图案 / 程序纹理；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：diffusion, advection, reaction。

原始描述线索：Its amazing how many different systems produce the same patterns... I made this after hours of experimenting. not sure what it is. It involves advection along gradients and reaction diffusion

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer renderer，复杂度为 high。

主要技术归类为：lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；texture-sampling: texture / media sampling。

- GLSL 行数：166
- GLSL 字节数：4692
- 主要函数名：`A`, `ln`, `mainImage`

- bufferReads: 0
- textureSamples: 5
- loops: 6
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer02.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer00.png | 0:XdfGR8 |

## 重写简介

Lattice Reaction 是一个流体、烟雾或粒子类动态效果。代码结构属于 multi-buffer renderer，主要技术线索包括 lighting / material shading、temporal feedback / accumulation、simulation / iterative state、texture / media sampling。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用上一帧 buffer 做时间积累、反馈或稳定采样。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000130-tlX3zs-Lattice_Reaction/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tlX3zs-Lattice_Reaction.md`
- Local folder: `assets/love-top-1000/000130-tlX3zs-Lattice_Reaction`
- Thumbnail: `assets/love-top-1000/000130-tlX3zs-Lattice_Reaction/thumbnail.jpg`
