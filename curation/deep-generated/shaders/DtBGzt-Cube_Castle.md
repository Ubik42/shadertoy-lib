# Cube Castle

```yaml
id: DtBGzt
name: Cube Castle
author: mhnewman
source_url: https://www.shadertoy.com/view/DtBGzt
local_folder: assets/love-top-1000/000122-DtBGzt-Cube_Castle
thumbnail: assets/love-top-1000/000122-DtBGzt-Cube_Castle/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/DtBGzt-Cube_Castle.md
```

## 视觉判断

初步视觉判断：Cube Castle 主要归入 terrain-nature: 地形 / 自然景观；architecture-city: 建筑 / 城市 / 室内。

原始标签包括：procedural, cube, voxel, forest, castle, fantasy, worldbuilding。

原始描述线索：CLICK FOR MORE CASTLES! Each castle is randomly generated. Click on the image!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：413
- GLSL 字节数：14527
- 主要函数名：`buildWindow`, `castRay`, `hash1`, `hash2`, `hash4`, `mainImage`, `pass`, `run`, `runFlag`, `scene`, `setCamera`, `voxelColor`, `voxelHit`

- bufferReads: 0
- textureSamples: 13
- loops: 11
- noiseMentions: 11
- raymarchMentions: 3
- sdfMentions: 0
- lightingMentions: 7
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4sXGR8 |

## 重写简介

Cube Castle 是一个程序化自然地形或植被场景。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lighting / material shading、path tracing / ray tracing。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-DtBGzt-Cube_Castle/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/DtBGzt-Cube_Castle.md`
- Local folder: `assets/love-top-1000/000122-DtBGzt-Cube_Castle`
- Thumbnail: `assets/love-top-1000/000122-DtBGzt-Cube_Castle/thumbnail.jpg`
