# Circle & Polygon Lens Flare 

```yaml
id: Xlc3D2
name: Circle & Polygon Lens Flare 
author: Yusef28
source_url: https://www.shadertoy.com/view/Xlc3D2
local_folder: assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_
thumbnail: assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Xlc3D2-Circle_Polygon_Lens_Flare_.md
```

## 视觉判断

初步视觉判断：Circle & Polygon Lens Flare  主要归入 postprocess-image: 后处理 / 图像滤镜。

原始标签包括：sun, lens, lighting, light, flare, lensflare。

原始描述线索：Inspired by Mu6ks and Nimitz's awesome lens flares and pics online I tried and came out with this. Feedback welcome. Interesting is the function for making polygons which can make any regular polygon. I left a link in a comment above that function.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：basic-fragment-shader: 基础片元着色。

- GLSL 行数：110
- GLSL 字节数：3678
- 主要函数名：`circle`, `mainImage`, `regShape`, `rnd`, `sun`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/zongo-1/09-hitori-bocchi-1b?in=zongo-1/sets/serial-experiments-lain-bootleg | 0:4dfGRr |

## 重写简介

Circle & Polygon Lens Flare  是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xlc3D2-Circle_Polygon_Lens_Flare_.md`
- Local folder: `assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_`
- Thumbnail: `assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_/thumbnail.jpg`
