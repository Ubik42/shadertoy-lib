# Flying into digital tunnel

```yaml
id: wsGSRz
name: Flying into digital tunnel
author: jaszunio15
source_url: https://www.shadertoy.com/view/wsGSRz
local_folder: assets/love-top-1000/000123-wsGSRz-Flying_into_digital_tunnel
thumbnail: assets/love-top-1000/000123-wsGSRz-Flying_into_digital_tunnel/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/wsGSRz-Flying_into_digital_tunnel.md
```

## 视觉判断

初步视觉判断：Flying into digital tunnel 主要归入 space-astronomy: 太空 / 星云 / 行星；geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：sdf, digital, tunel, stockchallenge。

原始描述线索：Shutterstock challenge! It has some bugs, but I'm happy with the result :) Coding timelapse: https://youtu.be/QPWSkuW53Qs Stock video: https://www.shutterstock.com/pl/video/clip-1026647174-motion-graphic-4k-seamless-loop-flying-into

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + common，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；simulation: simulation / iterative state；postprocess: postprocess / screen filter。

- GLSL 行数：198
- GLSL 字节数：6010
- 主要函数名：`boxSDF`, `castPlanePoint`, `cylinderSDF`, `hash12`, `hash22`, `hash33`, `mainImage`, `multiplyObjects`, `objectSDF`, `planeSDF`, `rayMarch`, `repeatBoxSDF`, `spaceBounding`

- bufferReads: 0
- textureSamples: 0
- loops: 4
- noiseMentions: 2
- raymarchMentions: 2
- sdfMentions: 12
- lightingMentions: 3
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

## 重写简介

Flying into digital tunnel 是一个太空、星云或天体视觉效果。代码结构属于 image + common，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、fractal iteration / folding、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-wsGSRz-Flying_into_digital_tunnel/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wsGSRz-Flying_into_digital_tunnel.md`
- Local folder: `assets/love-top-1000/000123-wsGSRz-Flying_into_digital_tunnel`
- Thumbnail: `assets/love-top-1000/000123-wsGSRz-Flying_into_digital_tunnel/thumbnail.jpg`
