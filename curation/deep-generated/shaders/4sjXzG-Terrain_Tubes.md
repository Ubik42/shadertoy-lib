# Terrain Tubes

```yaml
id: 4sjXzG
name: Terrain Tubes
author: iq
source_url: https://www.shadertoy.com/view/4sjXzG
local_folder: assets/love-top-1000/000130-4sjXzG-Terrain_Tubes
thumbnail: assets/love-top-1000/000130-4sjXzG-Terrain_Tubes/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4sjXzG-Terrain_Tubes.md
```

## 视觉判断

初步视觉判断：Terrain Tubes 主要归入 terrain-nature: 地形 / 自然景观；geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：procedural, 3d, distancefield, terrain。

原始描述线索：Testing some super cheap cosine-based noise, and some random ideas on tubes.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；height-field: height-field / terrain tracing；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：363
- GLSL 字节数：10198
- 主要函数名：`calcNormalHigh`, `calcNormalMed`, `calcShadow`, `camPath`, `dome`, `interesct`, `mainImage`, `map`, `mapH`, `noi`, `setCamera`, `terrainHigh`, `terrainLow`, `terrainMed`, `tubes`, `tubesH`

- bufferReads: 0
- textureSamples: 14
- loops: 4
- noiseMentions: 0
- raymarchMentions: 1
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg<br>3:texture /media/a/bd6464771e47eed832c5eb2cd85cdc0bfc697786b903bfd30f890f9d4fc36657.jpg<br>1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr |

## 重写简介

Terrain Tubes 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、height-field / terrain tracing、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000130-4sjXzG-Terrain_Tubes/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4sjXzG-Terrain_Tubes.md`
- Local folder: `assets/love-top-1000/000130-4sjXzG-Terrain_Tubes`
- Thumbnail: `assets/love-top-1000/000130-4sjXzG-Terrain_Tubes/thumbnail.jpg`
