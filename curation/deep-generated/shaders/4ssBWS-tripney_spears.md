# tripney spears

```yaml
id: 4ssBWS
name: tripney spears
author: flockaroo
source_url: https://www.shadertoy.com/view/4ssBWS
local_folder: assets/love-top-1000/000145-4ssBWS-tripney_spears
thumbnail: assets/love-top-1000/000145-4ssBWS-tripney_spears/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4ssBWS-tripney_spears.md
```

## 视觉判断

初步视觉判断：tripney spears 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：halftone, truchet, crosshatch, outlines, layers。

原始描述线索：trippy halftone experiment + outlines + shading towards the edges

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：342
- GLSL 字节数：10015
- 主要函数名：`TC`, `dist`, `gauss`, `getCol`, `getRand`, `getRandN`, `getReflection`, `getTri`, `getVal`, `htPattern`, `mainImage`, `quantize`, `sFloor`, `sFloorOld`, `squantize`, `sstep`, `tr`, `tr_i`, `tri01`

- bufferReads: 0
- textureSamples: 7
- loops: 3
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 6
- derivativeMentions: 3

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:cubemap /media/a/0681c014f6c88c356cf9c0394ffe015acc94ec1474924855f45d22c3e70b5785.png<br>1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>2:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:video /media/a/e81e818ac76a8983d746784b423178ee9f6cdcdf7f8e8d719341a6fe2d2ab303.webm | 0:4dXGR8 |
| Buf B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

## 重写简介

tripney spears 是一个tripney spears 相关的程序视觉效果。代码结构属于 buffer + image，主要技术线索包括 lighting / material shading、postprocess / screen filter、texture / media sampling。它还会采样 cubemap、texture、video 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000145-4ssBWS-tripney_spears/thumbnail.jpg
- preview support limited by video input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4ssBWS-tripney_spears.md`
- Local folder: `assets/love-top-1000/000145-4ssBWS-tripney_spears`
- Thumbnail: `assets/love-top-1000/000145-4ssBWS-tripney_spears/thumbnail.jpg`
