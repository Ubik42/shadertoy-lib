# liquid warp

```yaml
id: wtXXD2
name: liquid warp
author: whoadrian
source_url: https://www.shadertoy.com/view/wtXXD2
local_folder: assets/love-top-1000/000125-wtXXD2-liquid_warp
thumbnail: assets/love-top-1000/000125-wtXXD2-liquid_warp/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/wtXXD2-liquid_warp.md
```

## 视觉判断

初步视觉判断：liquid warp 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：noise, fbm, warping, animation, trippy, liquid。

原始描述线索：domain warping based on the master's notes at https://iquilezles.org/articles/warp/warp.htm

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：82
- GLSL 字节数：2689
- 主要函数名：`fbm`, `hash2`, `mainImage`, `noise`, `pattern`

- bufferReads: 0
- textureSamples: 4
- loops: 0
- noiseMentions: 25
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr |

## 重写简介

liquid warp 是一个liquid warp 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、postprocess / screen filter、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-wtXXD2-liquid_warp/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wtXXD2-liquid_warp.md`
- Local folder: `assets/love-top-1000/000125-wtXXD2-liquid_warp`
- Thumbnail: `assets/love-top-1000/000125-wtXXD2-liquid_warp/thumbnail.jpg`
