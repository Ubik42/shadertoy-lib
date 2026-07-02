# Weaved 3D Truchet

```yaml
id: 4lSBzm
name: Weaved 3D Truchet
author: Shane
source_url: https://www.shadertoy.com/view/4lSBzm
local_folder: assets/love-top-1000/000149-4lSBzm-Weaved_3D_Truchet
thumbnail: assets/love-top-1000/000149-4lSBzm-Weaved_3D_Truchet/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4lSBzm-Weaved_3D_Truchet.md
```

## 视觉判断

初步视觉判断：Weaved 3D Truchet 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：3d, raymarching, truchet, bump, weave。

原始描述线索：Mapping a square Truchet pattern onto an overlapping, interwoven hexagonal Truchet object.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：940
- GLSL 字节数：31765
- 主要函数名：`Truchet`, `bumpFunc`, `cAO`, `doBumpMap`, `eMap`, `getHex`, `hash`, `hash21`, `hash22`, `m`, `m2`, `mainImage`, `n3D`, `nr`, `path`, `polDist`, `r2`, `rotHue`, `sTruchet`, `shad`, `smax`, `tex3D`, `torDist`

- bufferReads: 0
- textureSamples: 0
- loops: 3
- noiseMentions: 13
- raymarchMentions: 2
- sdfMentions: 5
- lightingMentions: 14
- derivativeMentions: 3

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg | 0:4dfGRr |

## 重写简介

Weaved 3D Truchet 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000149-4lSBzm-Weaved_3D_Truchet/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4lSBzm-Weaved_3D_Truchet.md`
- Local folder: `assets/love-top-1000/000149-4lSBzm-Weaved_3D_Truchet`
- Thumbnail: `assets/love-top-1000/000149-4lSBzm-Weaved_3D_Truchet/thumbnail.jpg`
