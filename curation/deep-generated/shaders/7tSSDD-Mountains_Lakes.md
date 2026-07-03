# Mountains & Lakes

```yaml
id: 7tSSDD
name: Mountains & Lakes
author: xjorma
source_url: https://www.shadertoy.com/view/7tSSDD
local_folder: assets/love-top-1000/000135-7tSSDD-Mountains_Lakes
thumbnail: assets/love-top-1000/000135-7tSSDD-Mountains_Lakes/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/7tSSDD-Mountains_Lakes.md
```

## 视觉判断

初步视觉判断：Mountains & Lakes 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；terrain-nature: 地形 / 自然景观；abstract-pattern: 抽象图案 / 程序纹理；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：terrain, simulation, water, fluid, liquid, river, lake, mountain, diorama。

原始描述线索：Use the mouse to turn around! Super fast even on my slow Pixel 2! Water simulation inspired by this: https://hal.inria.fr/inria-00402079/document

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer renderer，复杂度为 high。

主要技术归类为：height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：502
- GLSL 字节数：13230
- 主要函数名：`Render`, `Terrain`, `applyFog`, `boxIntersection`, `boxNoise`, `computeOutFlowDir`, `getHeight`, `getNormal`, `hash12`, `hash13`, `mainImage`, `readHeight`, `readOutFlow`, `rot`, `setCamera`, `terrainColor`, `undergroundColor`, `vignette`

- bufferReads: 12
- textureSamples: 2
- loops: 4
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/8979352a182bde7c3c651ba2b2f4e0615de819585cc37b7175bcefbca15a6683.jpg<br>0:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer02.png<br>1:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 1:buffer /media/previz/buffer01.png<br>0:buffer /media/previz/buffer02.png | 0:XdfGR8 |

## 重写简介

Mountains & Lakes 是一个程序化水体或海面效果。代码结构属于 multi-buffer renderer，主要技术线索包括 height-field / terrain tracing、procedural noise / fbm、lighting / material shading、temporal feedback / accumulation。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000135-7tSSDD-Mountains_Lakes/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/7tSSDD-Mountains_Lakes.md`
- Local folder: `assets/love-top-1000/000135-7tSSDD-Mountains_Lakes`
- Thumbnail: `assets/love-top-1000/000135-7tSSDD-Mountains_Lakes/thumbnail.jpg`
