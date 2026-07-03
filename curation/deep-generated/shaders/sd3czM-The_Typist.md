# The Typist

```yaml
id: sd3czM
name: The Typist
author: Xor
source_url: https://www.shadertoy.com/view/sd3czM
local_folder: assets/love-top-1000/000146-sd3czM-The_Typist
thumbnail: assets/love-top-1000/000146-sd3czM-The_Typist/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/sd3czM-The_Typist.md
```

## 视觉判断

初步视觉判断：The Typist 主要归入 postprocess-image: 后处理 / 图像滤镜。

原始标签包括：3d, bokeh, letters, lcd, golf。

原始描述线索：A new piece of shader art. I like how this one turned out

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + common，复杂度为 medium。

主要技术归类为：fractal-iteration: fractal iteration / folding；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：103
- GLSL 字节数：3151
- 主要函数名：`mainImage`

- bufferReads: 0
- textureSamples: 4
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

## 重写简介

The Typist 是一个图像后处理或屏幕滤镜效果。代码结构属于 image + common，主要技术线索包括 fractal iteration / folding、postprocess / screen filter、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000146-sd3czM-The_Typist/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/sd3czM-The_Typist.md`
- Local folder: `assets/love-top-1000/000146-sd3czM-The_Typist`
- Thumbnail: `assets/love-top-1000/000146-sd3czM-The_Typist/thumbnail.jpg`
