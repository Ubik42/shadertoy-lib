# Space Race

```yaml
id: XtfGzj
name: Space Race
author: Kali
source_url: https://www.shadertoy.com/view/XtfGzj
local_folder: assets/love-top-1000/000123-XtfGzj-Space_Race
thumbnail: assets/love-top-1000/000123-XtfGzj-Space_Race/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XtfGzj-Space_Race.md
```

## 视觉判断

初步视觉判断：Space Race 主要归入 space-astronomy: 太空 / 星云 / 行星；geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：space, race。

原始描述线索：A collab with effie who made the distance function for the car - Mouse enabled

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：632
- GLSL 字节数：20927
- 主要函数名：`Sphere`, `calcAO`, `carcarCE`, `carcarDE`, `de`, `lookat`, `mainImage`, `normal`, `path`, `raymarch`, `rot`, `shade`, `shadeplanet`, `shadow`, `showtrack`, `smin`, `tubes`, `tunnel`

- bufferReads: 0
- textureSamples: 4
- loops: 5
- noiseMentions: 1
- raymarchMentions: 3
- sdfMentions: 2
- lightingMentions: 22
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr |

## 重写简介

Space Race 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、fractal iteration / folding、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-XtfGzj-Space_Race/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XtfGzj-Space_Race.md`
- Local folder: `assets/love-top-1000/000123-XtfGzj-Space_Race`
- Thumbnail: `assets/love-top-1000/000123-XtfGzj-Space_Race/thumbnail.jpg`
