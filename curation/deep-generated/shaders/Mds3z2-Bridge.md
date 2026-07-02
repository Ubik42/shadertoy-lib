# Bridge

```yaml
id: Mds3z2
name: Bridge
author: iq
source_url: https://www.shadertoy.com/view/Mds3z2
local_folder: assets/love-top-1000/000150-Mds3z2-Bridge
thumbnail: assets/love-top-1000/000150-Mds3z2-Bridge/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Mds3z2-Bridge.md
```

## 视觉判断

初步视觉判断：Bridge 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；terrain-nature: 地形 / 自然景观；geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：3d, raymarching, distancefield, procedueal。

原始描述线索：Reused an old bridge model I had and made an environment for it ("first snot of the season" sort of environment). As usual, it's all pretty rushed and certainly very hacked.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：476
- GLSL 字节数：12979
- 主要函数名：`bridge`, `calcNormal`, `calcOcc`, `cloudShadow`, `mainImage`, `map`, `noise`, `raycast`, `sdBox`, `sdCone`, `sdSphere`, `shade`, `smin`, `softshadow`, `terrain`, `texturize`, `trees`

- bufferReads: 2
- textureSamples: 12
- loops: 5
- noiseMentions: 2
- raymarchMentions: 1
- sdfMentions: 13
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/10eb4fe0ac8a7dc348a2cc282ca5df1759ab8bf680117e4047728100969e7b43.jpg<br>1:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg<br>2:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr |

## 重写简介

Bridge 是一个自然景观场景，包含地形、天空或云层。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000150-Mds3z2-Bridge/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Mds3z2-Bridge.md`
- Local folder: `assets/love-top-1000/000150-Mds3z2-Bridge`
- Thumbnail: `assets/love-top-1000/000150-Mds3z2-Bridge/thumbnail.jpg`
