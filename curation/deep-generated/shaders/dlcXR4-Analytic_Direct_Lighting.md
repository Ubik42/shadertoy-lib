# Analytic Direct Lighting

```yaml
id: dlcXR4
name: Analytic Direct Lighting
author: fad
source_url: https://www.shadertoy.com/view/dlcXR4
local_folder: assets/love-top-1000/000132-dlcXR4-Analytic_Direct_Lighting
thumbnail: assets/love-top-1000/000132-dlcXR4-Analytic_Direct_Lighting/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/dlcXR4-Analytic_Direct_Lighting.md
```

## 视觉判断

初步视觉判断：Analytic Direct Lighting 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；geometry-sdf-demo: 程序几何 / SDF 示例；ui-text-game: 文字 / UI / 游戏。

原始标签包括：2d, lighting, shadows, area, penumbra, soft, analytic, direct。

原始描述线索：Analytic direct lighting in 2D. Sky integral taken from https://www.shadertoy.com/view/NttSW7 but otherwise made from scratch. It's interactive! Try dragging around the end points of the line segments. It doesn't handle intersecting lines properly.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；texture-sampling: texture / media sampling。

- GLSL 行数：260
- GLSL 字节数：7043
- 主要函数名：`blendOver`, `calculateFluence`, `drawSDF`, `findIndex`, `getPoint`, `getPointData`, `integrateRadiance`, `integrateSkyRadiance`, `integrateSkyRadiance_`, `mainImage`, `sdf`, `sortAngles`

- bufferReads: 2
- textureSamples: 0
- loops: 8
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 4
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

Analytic Direct Lighting 是一个文字、UI 或交互游戏类 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、volumetric rendering、lighting / material shading、temporal feedback / accumulation。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000132-dlcXR4-Analytic_Direct_Lighting/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dlcXR4-Analytic_Direct_Lighting.md`
- Local folder: `assets/love-top-1000/000132-dlcXR4-Analytic_Direct_Lighting`
- Thumbnail: `assets/love-top-1000/000132-dlcXR4-Analytic_Direct_Lighting/thumbnail.jpg`
