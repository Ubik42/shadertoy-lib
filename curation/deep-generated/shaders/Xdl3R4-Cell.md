# Cell

```yaml
id: Xdl3R4
name: Cell
author: iq
source_url: https://www.shadertoy.com/view/Xdl3R4
local_folder: assets/love-top-1000/000119-Xdl3R4-Cell
thumbnail: assets/love-top-1000/000119-Xdl3R4-Cell/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Xdl3R4-Cell.md
```

## 视觉判断

初步视觉判断：Cell 主要归入 water-ocean: 水体 / 海面；geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理；creature-character: 生物 / 角色 / 有机体。

原始标签包括：procedural, 3d, distancefield, sound, reactive, music, rayarching。

原始描述线索：Raymarched line segments, distorted and shaded to look like some sort of cells. Some (fakeish, thickness based) Subsurface Scattering happening too.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：235
- GLSL 字节数：6252
- 主要函数名：`calcAO`, `calcNormal`, `calcSSS`, `doBumpMap`, `fbm`, `hash3`, `mainImage`, `map`, `raycast`, `render`, `sdSegment`, `snoise3`

- bufferReads: 0
- textureSamples: 6
- loops: 5
- noiseMentions: 6
- raymarchMentions: 0
- sdfMentions: 8
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg<br>0:music /media/a/ec8a6ea755d34600547a5353f21f0a453f9f55ff95514383b2d80b8d71283eda.mp3<br>1:cubemap /media/a/94284d43be78f00eb6b298e6d78656a1b34e2b91b34940d02f1ca8b22310e8a0.png<br>2:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr |

## 重写简介

Cell 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 cubemap、music、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-Xdl3R4-Cell/thumbnail.jpg
- preview support limited by music input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xdl3R4-Cell.md`
- Local folder: `assets/love-top-1000/000119-Xdl3R4-Cell`
- Thumbnail: `assets/love-top-1000/000119-Xdl3R4-Cell/thumbnail.jpg`
