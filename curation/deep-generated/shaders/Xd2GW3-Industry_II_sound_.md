# Industry II (sound)

```yaml
id: Xd2GW3
name: Industry II (sound)
author: srtuss
source_url: https://www.shadertoy.com/view/Xd2GW3
local_folder: assets/love-top-1000/000136-Xd2GW3-Industry_II_sound_
thumbnail: assets/love-top-1000/000136-Xd2GW3-Industry_II_sound_/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Xd2GW3-Industry_II_sound_.md
```

## 视觉判断

初步视觉判断：Industry II (sound) 主要归入 abstract-pattern: 抽象图案 / 程序纹理；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：tech, art, comic, industry。

原始描述线索：Somewhere in Europe, 1892 - secret underground bases and steam-powered mechs! A fun idea that was going to be the followup to my shader "Industry", I made back in 2014 - It never got past the "draft"-stage.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + sound，复杂度为 medium。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；lighting-materials: lighting / material shading；audio-reactive: audio / sound reactive。

- GLSL 行数：654
- GLSL 字节数：15237
- 主要函数名：`circuit`, `echo`, `engine1`, `f1`, `gear`, `guy`, `hash`, `invk`, `layerA`, `layerB`, `layerC`, `layerD`, `mainImage`, `mainSound`, `mech`, `nse`, `phase`, `pip1`, `pip2`, `pip3`, `pipeset`, `plane`, `quan`, `rand11`, `rand22`, `res`, `rotate`, `s`, `sig`, `sig2`, `tri`, `voronoi`, `walkw`, `wf2`, `wlk`

- bufferReads: 0
- textureSamples: 0
- loops: 3
- noiseMentions: 7
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |
| Sound | sound | `sound.glsl` | - | - |

## 重写简介

Industry II (sound) 是一个流体、烟雾或粒子类动态效果。代码结构属于 image + sound，主要技术线索包括 procedural noise / fbm、Voronoi / cellular、lighting / material shading、audio / sound reactive。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000136-Xd2GW3-Industry_II_sound_/thumbnail.jpg
- no external media dependency detected
- contains sound pass; visual-only renderer will not fully validate it

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xd2GW3-Industry_II_sound_.md`
- Local folder: `assets/love-top-1000/000136-Xd2GW3-Industry_II_sound_`
- Thumbnail: `assets/love-top-1000/000136-Xd2GW3-Industry_II_sound_/thumbnail.jpg`
