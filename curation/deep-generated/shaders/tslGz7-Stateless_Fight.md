# Stateless Fight

```yaml
id: tslGz7
name: Stateless Fight
author: iq
source_url: https://www.shadertoy.com/view/tslGz7
local_folder: assets/love-top-1000/000123-tslGz7-Stateless_Fight
thumbnail: assets/love-top-1000/000123-tslGz7-Stateless_Fight/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/tslGz7-Stateless_Fight.md
```

## 视觉判断

初步视觉判断：Stateless Fight 主要归入 postprocess-image: 后处理 / 图像滤镜。

原始标签包括：3d, collision, spheres。

原始描述线索：No simulation or history used, all instant and pure procedural. It's really a remix of [url=https://www.shadertoy.com/view/XdjXWK]Repelling[/url], but doing the collisions in their own pass and adding motion blur.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 medium。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。

- GLSL 行数：287
- GLSL 字节数：7778
- 主要函数名：`getSphere`, `hash1`, `hash3`, `linesTextureGradBox`, `mainImage`, `occlusion`, `sphIntersect`, `sphNormal`, `sphOcclusion`, `trace`

- bufferReads: 3
- textureSamples: 0
- loops: 8
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 3
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

Stateless Fight 是一个图像后处理或屏幕滤镜效果。代码结构属于 buffer + image，主要技术线索包括 procedural noise / fbm、lighting / material shading、temporal feedback / accumulation、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-tslGz7-Stateless_Fight/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tslGz7-Stateless_Fight.md`
- Local folder: `assets/love-top-1000/000123-tslGz7-Stateless_Fight`
- Thumbnail: `assets/love-top-1000/000123-tslGz7-Stateless_Fight/thumbnail.jpg`
