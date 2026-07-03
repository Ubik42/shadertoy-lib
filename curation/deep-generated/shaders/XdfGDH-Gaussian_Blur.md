# Gaussian Blur

```yaml
id: XdfGDH
name: Gaussian Blur
author: mrharicot
source_url: https://www.shadertoy.com/view/XdfGDH
local_folder: assets/love-top-1000/000141-XdfGDH-Gaussian_Blur
thumbnail: assets/love-top-1000/000141-XdfGDH-Gaussian_Blur/thumbnail.png
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XdfGDH-Gaussian_Blur.md
```

## 视觉判断

初步视觉判断：Gaussian Blur 主要归入 postprocess-image: 后处理 / 图像滤镜。

原始标签包括：gaussianblur。

原始描述线索：Could be faster with two passes

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：55
- GLSL 字节数：1175
- 主要函数名：`mainImage`, `normpdf`

- bufferReads: 0
- textureSamples: 2
- loops: 4
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
|  | image | `image.glsl` | 0:video /media/a/c3a071ecf273428bc72fc72b2dd972671de8da420a2d4f917b75d20e1c24b34c.ogv | - |

## 重写简介

Gaussian Blur 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、postprocess / screen filter、texture / media sampling。它还会采样 video 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000141-XdfGDH-Gaussian_Blur/thumbnail.png
- preview support limited by video input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XdfGDH-Gaussian_Blur.md`
- Local folder: `assets/love-top-1000/000141-XdfGDH-Gaussian_Blur`
- Thumbnail: `assets/love-top-1000/000141-XdfGDH-Gaussian_Blur/thumbnail.png`
