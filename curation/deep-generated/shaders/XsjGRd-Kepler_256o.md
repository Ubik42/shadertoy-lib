# Kepler 256o

```yaml
id: XsjGRd
name: Kepler 256o
author: otaviogood
source_url: https://www.shadertoy.com/view/XsjGRd
local_folder: assets/love-top-1000/000129-XsjGRd-Kepler_256o
thumbnail: assets/love-top-1000/000129-XsjGRd-Kepler_256o/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XsjGRd-Kepler_256o.md
```

## 视觉判断

初步视觉判断：Kepler 256o 主要归入 space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：earth, alienplanet。

原始描述线索：A planet in the habitable zone of a binary star system.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：316
- GLSL 字节数：12931
- 主要函数名：`GetSunColor`, `GetSunColorReflection`, `IntersectSphereAndRay`, `LensFlare`, `Spiral`, `mainImage`, `saturate`

- bufferReads: 0
- textureSamples: 17
- loops: 0
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 18
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg<br>0:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>2:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png | - |

## 重写简介

Kepler 256o 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 volumetric rendering、lighting / material shading、postprocess / screen filter、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000129-XsjGRd-Kepler_256o/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XsjGRd-Kepler_256o.md`
- Local folder: `assets/love-top-1000/000129-XsjGRd-Kepler_256o`
- Thumbnail: `assets/love-top-1000/000129-XsjGRd-Kepler_256o/thumbnail.jpg`
