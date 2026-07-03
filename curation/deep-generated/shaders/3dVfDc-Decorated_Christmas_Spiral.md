# Decorated Christmas Spiral

```yaml
id: 3dVfDc
name: Decorated Christmas Spiral
author: sylvain69780
source_url: https://www.shadertoy.com/view/3dVfDc
local_folder: assets/love-top-1000/000115-3dVfDc-Decorated_Christmas_Spiral
thumbnail: assets/love-top-1000/000115-3dVfDc-Decorated_Christmas_Spiral/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/3dVfDc-Decorated_Christmas_Spiral.md
```

## 视觉判断

初步视觉判断：Decorated Christmas Spiral 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：christmas, spiral, archimed。

原始描述线索：It's Christmas time for Math's lovers ! [url=https://www.shadertoy.com/view/stB3WK]SDF for Archimedean Spiral[/url]

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。

- GLSL 行数：411
- GLSL 字节数：12665
- 主要函数名：`GetDist`, `GetMat`, `GetNormal`, `GetRayDir`, `Hash21`, `RayMarch`, `arclength`, `balls`, `braids`, `calcOcclusion`, `calcSoftshadow`, `carvings`, `decoratedStick`, `mainImage`, `rot`, `sdBox`, `sdHexagram`, `sdSegment`, `sdVerticalCapsule`, `smax`, `spiralLength`, `spiralUV2`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 0
- raymarchMentions: 2
- sdfMentions: 11
- lightingMentions: 0
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Decorated Christmas Spiral 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-3dVfDc-Decorated_Christmas_Spiral/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3dVfDc-Decorated_Christmas_Spiral.md`
- Local folder: `assets/love-top-1000/000115-3dVfDc-Decorated_Christmas_Spiral`
- Thumbnail: `assets/love-top-1000/000115-3dVfDc-Decorated_Christmas_Spiral/thumbnail.jpg`
