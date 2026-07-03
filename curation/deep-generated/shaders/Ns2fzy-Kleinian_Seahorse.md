# Kleinian Seahorse

```yaml
id: Ns2fzy
name: Kleinian Seahorse
author: tdhooper
source_url: https://www.shadertoy.com/view/Ns2fzy
local_folder: assets/love-top-1000/000123-Ns2fzy-Kleinian_Seahorse
thumbnail: assets/love-top-1000/000123-Ns2fzy-Kleinian_Seahorse/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Ns2fzy-Kleinian_Seahorse.md
```

## 视觉判断

初步视觉判断：Kleinian Seahorse 主要归入 fractal-form: 分形形体；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：fractal, pathtrace, kleinian。

原始描述线索：Path tracing the kleinian fractal from Jos Leys & Knighty [url]https://www.shadertoy.com/view/XlVXzh[/url] I've attempted 'focus stacking' to widen the focal plane, so objects near the camera stay in focus, but allowing a large blur in the background.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。

- GLSL 行数：412
- GLSL 字节数：10855
- 主要函数名：`JosKleinian`, `TransA`, `aces`, `calcNormal`, `draw`, `env`, `getConeSample`, `getSampleBiased`, `hash12`, `hash22`, `mainImage`, `ortho`, `pal`, `rndunit2`, `sampleDirect`, `spectrum`, `wrap`

- bufferReads: 2
- textureSamples: 0
- loops: 3
- noiseMentions: 0
- raymarchMentions: 7
- sdfMentions: 8
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Kleinian Seahorse 是一个分形结构或迭代形体效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading、path tracing / ray tracing。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-Ns2fzy-Kleinian_Seahorse/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Ns2fzy-Kleinian_Seahorse.md`
- Local folder: `assets/love-top-1000/000123-Ns2fzy-Kleinian_Seahorse`
- Thumbnail: `assets/love-top-1000/000123-Ns2fzy-Kleinian_Seahorse/thumbnail.jpg`
