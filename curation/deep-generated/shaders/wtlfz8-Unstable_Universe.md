# Unstable Universe

```yaml
id: wtlfz8
name: Unstable Universe
author: julianlumia
source_url: https://www.shadertoy.com/view/wtlfz8
local_folder: assets/love-top-1000/000140-wtlfz8-Unstable_Universe
thumbnail: assets/love-top-1000/000140-wtlfz8-Unstable_Universe/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/wtlfz8-Unstable_Universe.md
```

## 视觉判断

初步视觉判断：Unstable Universe 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：dofvisual。

原始描述线索：The shader compiles perfectly on one computer but when i checked on another macbook using the same browser (brave) I only see a black screen.. anybody have any idea as to why?

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer renderer，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：502
- GLSL 字节数：12681
- 主要函数名：`GetDist`, `GetLight`, `GetNormal`, `R`, `RayMarch`, `Rot`, `ambientOcclusion`, `condmin`, `displacement`, `getCoC`, `hash`, `mainImage`, `rand2d`, `randomHemisphereDir`, `randomSphereDir`, `rotate`, `sdBox`, `sdCapsule`, `sdOctahedron`, `sdSphere`, `setCamera`, `shadow`, `smin`, `traceRef`

- bufferReads: 1
- textureSamples: 6
- loops: 9
- noiseMentions: 5
- raymarchMentions: 3
- sdfMentions: 10
- lightingMentions: 9
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer01.png | 0:XdfGR8 |

## 重写简介

Unstable Universe 是一个以程序几何为核心的三维 shader。代码结构属于 multi-buffer renderer，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-wtlfz8-Unstable_Universe/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wtlfz8-Unstable_Universe.md`
- Local folder: `assets/love-top-1000/000140-wtlfz8-Unstable_Universe`
- Thumbnail: `assets/love-top-1000/000140-wtlfz8-Unstable_Universe/thumbnail.jpg`
