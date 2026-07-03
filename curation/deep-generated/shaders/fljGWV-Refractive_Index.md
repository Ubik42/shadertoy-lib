# Refractive Index

```yaml
id: fljGWV
name: Refractive Index
author: NuSan
source_url: https://www.shadertoy.com/view/fljGWV
local_folder: assets/love-top-1000/000142-fljGWV-Refractive_Index
thumbnail: assets/love-top-1000/000142-fljGWV-Refractive_Index/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/fljGWV-Refractive_Index.md
```

## 视觉判断

初步视觉判断：Refractive Index 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例；fire-energy: 火焰 / 能量 / 发光体。

原始标签包括：translucency, laser, live, chromab。

原始描述线索：Coded live during livecode.demozoo.org Release Party on https://www.twitch.tv/psenough

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：208
- GLSL 字节数：5269
- 主要函数名：`box`, `caps`, `mainImage`, `map`, `map2`, `rnd`, `rot`

- bufferReads: 0
- textureSamples: 2
- loops: 4
- noiseMentions: 3
- raymarchMentions: 1
- sdfMentions: 15
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Refractive Index 是一个火焰、能量或发光体效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、path tracing / ray tracing。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000142-fljGWV-Refractive_Index/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/fljGWV-Refractive_Index.md`
- Local folder: `assets/love-top-1000/000142-fljGWV-Refractive_Index`
- Thumbnail: `assets/love-top-1000/000142-fljGWV-Refractive_Index/thumbnail.jpg`
