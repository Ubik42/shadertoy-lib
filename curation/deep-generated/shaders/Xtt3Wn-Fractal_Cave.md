# Fractal Cave

```yaml
id: Xtt3Wn
name: Fractal Cave
author: iq
source_url: https://www.shadertoy.com/view/Xtt3Wn
local_folder: assets/love-top-1000/000133-Xtt3Wn-Fractal_Cave
thumbnail: assets/love-top-1000/000133-Xtt3Wn-Fractal_Cave/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Xtt3Wn-Fractal_Cave.md
```

## 视觉判断

初步视觉判断：Fractal Cave 主要归入 fractal-form: 分形形体。

原始标签包括：3d, fractal, menger, pathtracing, montecarlo。

原始描述线索：A variation of [url]https://www.shadertoy.com/view/MsdGzl[/url], which is pretty much a distorted Manger fractal: [url]https://www.shadertoy.com/view/4sX3Rn[/url]. Most of the lighting is indirect, so it takes a while to converge.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；texture-sampling: texture / media sampling。

- GLSL 行数：289
- GLSL 字节数：8639
- 主要函数名：`calcNormal`, `calculateColor`, `cosineDirection`, `hash`, `intersect`, `mainImage`, `map`, `sdBox`, `setCamera`, `shadow`, `texcube`, `uniformVector`

- bufferReads: 2
- textureSamples: 0
- loops: 5
- noiseMentions: 10
- raymarchMentions: 0
- sdfMentions: 4
- lightingMentions: 6
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/8979352a182bde7c3c651ba2b2f4e0615de819585cc37b7175bcefbca15a6683.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Fractal Cave 是一个分形结构或迭代形体效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、procedural noise / fbm、fractal iteration / folding、volumetric rendering。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-Xtt3Wn-Fractal_Cave/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xtt3Wn-Fractal_Cave.md`
- Local folder: `assets/love-top-1000/000133-Xtt3Wn-Fractal_Cave`
- Thumbnail: `assets/love-top-1000/000133-Xtt3Wn-Fractal_Cave/thumbnail.jpg`
