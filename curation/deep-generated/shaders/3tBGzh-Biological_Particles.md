# Biological Particles

```yaml
id: 3tBGzh
name: Biological Particles
author: wyatt
source_url: https://www.shadertoy.com/view/3tBGzh
local_folder: assets/love-top-1000/000140-3tBGzh-Biological_Particles
thumbnail: assets/love-top-1000/000140-3tBGzh-Biological_Particles/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/3tBGzh-Biological_Particles.md
```

## 视觉判断

初步视觉判断：Biological Particles 主要归入 fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：fluid, particles, dynamics, naturalselection。

原始描述线索：From free particles emerged all things.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：149
- GLSL 字节数：4227
- 主要函数名：`T`, `hash`, `mainImage`, `swap`

- bufferReads: 0
- textureSamples: 6
- loops: 2
- noiseMentions: 7
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:XdfGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

Biological Particles 是一个流体、烟雾或粒子类动态效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 procedural noise / fbm、Voronoi / cellular、temporal feedback / accumulation、simulation / iterative state。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-3tBGzh-Biological_Particles/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3tBGzh-Biological_Particles.md`
- Local folder: `assets/love-top-1000/000140-3tBGzh-Biological_Particles`
- Thumbnail: `assets/love-top-1000/000140-3tBGzh-Biological_Particles/thumbnail.jpg`
