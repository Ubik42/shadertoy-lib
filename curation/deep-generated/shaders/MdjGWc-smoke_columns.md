# smoke columns

```yaml
id: MdjGWc
name: smoke columns
author: Antonalog
source_url: https://www.shadertoy.com/view/MdjGWc
local_folder: assets/love-top-1000/000148-MdjGWc-smoke_columns
thumbnail: assets/love-top-1000/000148-MdjGWc-smoke_columns/thumbnail.png
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MdjGWc-smoke_columns.md
```

## 视觉判断

初步视觉判断：smoke columns 主要归入 abstract-pattern: 抽象图案 / 程序纹理；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：noise。

原始描述线索：Following along with Texturing & Modelling: A Procedural Approach, Chapter 9. Distort domain, raymarch density. And simplify, simplify, simplify!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。

- GLSL 行数：185
- GLSL 字节数：3891
- 主要函数名：`BlendUnder`, `Density`, `MakeViewRay`, `March`, `Noise`, `Noise2`, `PhaseShift2`, `Turbulence2`, `mainImage`

- bufferReads: 0
- textureSamples: 4
- loops: 2
- noiseMentions: 2
- raymarchMentions: 2
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg<br>1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | - |

## 重写简介

smoke columns 是一个流体、烟雾或粒子类动态效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000148-MdjGWc-smoke_columns/thumbnail.png

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MdjGWc-smoke_columns.md`
- Local folder: `assets/love-top-1000/000148-MdjGWc-smoke_columns`
- Thumbnail: `assets/love-top-1000/000148-MdjGWc-smoke_columns/thumbnail.png`
