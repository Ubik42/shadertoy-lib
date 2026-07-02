# Bacterium

```yaml
id: MdBSDt
name: Bacterium
author: vgs
source_url: https://www.shadertoy.com/view/MdBSDt
local_folder: assets/love-top-1000/000149-MdBSDt-Bacterium
thumbnail: assets/love-top-1000/000149-MdBSDt-Bacterium/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MdBSDt-Bacterium.md
```

## 视觉判断

初步视觉判断：Bacterium 主要归入 postprocess-image: 后处理 / 图像滤镜。

原始标签包括：raymarch, antialiasing, antialias, bacteria。

原始描述线索：Bacterium, bacteria, bacterias... My first try at anti-aliasing thanks to eiffie and his shader AA methods.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：raymarching: raymarching / sphere tracing；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。

- GLSL 行数：132
- GLSL 字节数：4004
- 主要函数名：`bumpMap`, `capsules`, `cubeMap`, `lookat`, `mainImage`, `map`, `normal`, `rep`, `shade`, `smin`, `spikedBall`

- bufferReads: 0
- textureSamples: 3
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 9
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
|  | image | `image.glsl` | 0:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg | - |

## 重写简介

Bacterium 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000149-MdBSDt-Bacterium/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MdBSDt-Bacterium.md`
- Local folder: `assets/love-top-1000/000149-MdBSDt-Bacterium`
- Thumbnail: `assets/love-top-1000/000149-MdBSDt-Bacterium/thumbnail.jpg`
