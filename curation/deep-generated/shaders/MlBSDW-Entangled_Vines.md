# Entangled Vines

```yaml
id: MlBSDW
name: Entangled Vines
author: Shane
source_url: https://www.shadertoy.com/view/MlBSDW
local_folder: assets/love-top-1000/000148-MlBSDW-Entangled_Vines
thumbnail: assets/love-top-1000/000148-MlBSDW-Entangled_Vines/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MlBSDW-Entangled_Vines.md
```

## 视觉判断

初步视觉判断：Entangled Vines 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；abstract-pattern: 抽象图案 / 程序纹理；fire-energy: 火焰 / 能量 / 发光体。

原始标签包括：raymarching, bisection, lattice, log, vine。

原始描述线索：Flying through an entangled vine structure at dusk.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；texture-sampling: texture / media sampling。

- GLSL 行数：489
- GLSL 字节数：19703
- 主要函数名：`calculateAO`, `doBumpMap`, `firePalette`, `getGrey`, `getMist`, `getNormal`, `hash31`, `hash33`, `logBisectTrace`, `mainImage`, `map`, `rot`, `sminP`, `softShadow`, `tex3D`, `trig3`, `trigNoise3D`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 7
- raymarchMentions: 0
- sdfMentions: 11
- lightingMentions: 13
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
|  | image | `image.glsl` | 0:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg | - |

## 重写简介

Entangled Vines 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000148-MlBSDW-Entangled_Vines/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MlBSDW-Entangled_Vines.md`
- Local folder: `assets/love-top-1000/000148-MlBSDW-Entangled_Vines`
- Thumbnail: `assets/love-top-1000/000148-MlBSDW-Entangled_Vines/thumbnail.jpg`
