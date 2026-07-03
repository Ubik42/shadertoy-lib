# Storm in a teacup

```yaml
id: tsVcWt
name: Storm in a teacup
author: dean_the_coder
source_url: https://www.shadertoy.com/view/tsVcWt
local_folder: assets/love-top-1000/000115-tsVcWt-Storm_in_a_teacup
thumbnail: assets/love-top-1000/000115-tsVcWt-Storm_in_a_teacup/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/tsVcWt-Storm_in_a_teacup.md
```

## 视觉判断

初步视觉判断：Storm in a teacup 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：3d, raymarching, water, cineshader。

原始描述线索：This started with me trying to work out how to make a cloud, and then developed from there. The sea and plane are deliberately voxel-y, partly to keep the frame rate up and partly coz I just like it. No airplanes were harmed in the making of this shader.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter。

- GLSL 行数：278
- GLSL 字节数：7559
- 主要函数名：`ao`, `applyLighting`, `calcNormal`, `calcShadow`, `cloudAo`, `cloudLighting`, `cloudNormal`, `getRayDir`, `getSceneColor`, `mainImage`, `noise`, `rot`, `sdBox`, `sdCappedCylinder`, `sdCloud`, `sdSaucer`, `smin`, `vignette`

- bufferReads: 0
- textureSamples: 0
- loops: 4
- noiseMentions: 7
- raymarchMentions: 1
- sdfMentions: 34
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Storm in a teacup 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-tsVcWt-Storm_in_a_teacup/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tsVcWt-Storm_in_a_teacup.md`
- Local folder: `assets/love-top-1000/000115-tsVcWt-Storm_in_a_teacup`
- Thumbnail: `assets/love-top-1000/000115-tsVcWt-Storm_in_a_teacup/thumbnail.jpg`
