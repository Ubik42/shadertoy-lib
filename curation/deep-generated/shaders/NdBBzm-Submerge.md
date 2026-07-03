# Submerge

```yaml
id: NdBBzm
name: Submerge
author: Xor
source_url: https://www.shadertoy.com/view/NdBBzm
local_folder: assets/love-top-1000/000115-NdBBzm-Submerge
thumbnail: assets/love-top-1000/000115-NdBBzm-Submerge/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/NdBBzm-Submerge.md
```

## 视觉判断

初步视觉判断：Submerge 主要归入 water-ocean: 水体 / 海面。

原始标签包括：underwater。

原始描述线索：A shader experiment

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer renderer，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：165
- GLSL 字节数：4061
- 主要函数名：`dist`, `fibonacci_blur`, `hash`, `hash2`, `mainImage`, `mainSound`, `normal`, `value`

- bufferReads: 0
- textureSamples: 4
- loops: 3
- noiseMentions: 8
- raymarchMentions: 0
- sdfMentions: 2
- lightingMentions: 2
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Sound | sound | `sound.glsl` | 0:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | - |

## 重写简介

Submerge 是一个程序化水体或海面效果。代码结构属于 multi-buffer renderer，主要技术线索包括 SDF / distance field、procedural noise / fbm、fractal iteration / folding、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-NdBBzm-Submerge/thumbnail.jpg
- contains sound pass; visual-only renderer will not fully validate it

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/NdBBzm-Submerge.md`
- Local folder: `assets/love-top-1000/000115-NdBBzm-Submerge`
- Thumbnail: `assets/love-top-1000/000115-NdBBzm-Submerge/thumbnail.jpg`
