# Terrian

```yaml
id: Xd3fR7
name: Terrian
author: EvilRyu
source_url: https://www.shadertoy.com/view/Xd3fR7
local_folder: assets/love-top-1000/000120-Xd3fR7-Terrian
thumbnail: assets/love-top-1000/000120-Xd3fR7-Terrian/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Xd3fR7-Terrian.md
```

## 视觉判断

初步视觉判断：Terrian 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：fbm, cloud, water, terrian。

原始描述线索：Nothing special, but I have to write some description.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：453
- GLSL 字节数：10874
- 主要函数名：`bump`, `bump_mapping`, `camera`, `cloud`, `hash1`, `hash2`, `intersect_water`, `mainImage`, `march_terrian`, `noise`, `render_sky`, `render_terrian`, `render_water`, `scene`, `terrian`, `terrian_material`, `terrian_normal`, `terrian_shadow`, `texcube`, `tonemap`, `water`, `water_normal`

- bufferReads: 0
- textureSamples: 5
- loops: 6
- noiseMentions: 4
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Terrian 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lighting / material shading、temporal feedback / accumulation。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000120-Xd3fR7-Terrian/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xd3fR7-Terrian.md`
- Local folder: `assets/love-top-1000/000120-Xd3fR7-Terrian`
- Thumbnail: `assets/love-top-1000/000120-Xd3fR7-Terrian/thumbnail.jpg`
