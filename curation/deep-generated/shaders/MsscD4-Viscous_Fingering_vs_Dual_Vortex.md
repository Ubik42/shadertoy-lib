# Viscous Fingering vs Dual Vortex

```yaml
id: MsscD4
name: Viscous Fingering vs Dual Vortex
author: Flexi
source_url: https://www.shadertoy.com/view/MsscD4
local_folder: assets/love-top-1000/000116-MsscD4-Viscous_Fingering_vs_Dual_Vortex
thumbnail: assets/love-top-1000/000116-MsscD4-Viscous_Fingering_vs_Dual_Vortex/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md
```

## 视觉判断

初步视觉判断：Viscous Fingering vs Dual Vortex 主要归入 abstract-pattern: 抽象图案 / 程序纹理；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：fader, finger, smear。

原始描述线索：Fluid-like continuous cellular automata, waiting for a dual vortex texture warp gesture that goes like a drag with the mouse. Fork from https://www.shadertoy.com/view/Xst3Dj including the suggested recoloring. Cornus Ammonis is so good, this is a tribute

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：voronoi-cellular: Voronoi / cellular；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；texture-sampling: texture / media sampling。

- GLSL 行数：210
- GLSL 字节数：7220
- 主要函数名：`circle`, `complex_div`, `complex_mul`, `conetip`, `mainImage`, `mouseDelta`, `sigmoid`, `smoothcircle`, `spiralzoom`, `vortex_pair_warp`, `vortex_warp`, `warpFilter`

- bufferReads: 0
- textureSamples: 13
- loops: 0
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 3
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>0:buffer /media/previz/buffer00.png<br>2:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buf D | buffer | `buffer_d.glsl` | - | 0:XdfGR8 |

## 重写简介

Viscous Fingering vs Dual Vortex 是一个流体、烟雾或粒子类动态效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 Voronoi / cellular、lighting / material shading、temporal feedback / accumulation、simulation / iterative state。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-MsscD4-Viscous_Fingering_vs_Dual_Vortex/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md`
- Local folder: `assets/love-top-1000/000116-MsscD4-Viscous_Fingering_vs_Dual_Vortex`
- Thumbnail: `assets/love-top-1000/000116-MsscD4-Viscous_Fingering_vs_Dual_Vortex/thumbnail.jpg`
