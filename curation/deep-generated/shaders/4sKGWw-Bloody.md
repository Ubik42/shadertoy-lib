# Bloody

```yaml
id: 4sKGWw
name: Bloody
author: huwb
source_url: https://www.shadertoy.com/view/4sKGWw
local_folder: assets/love-top-1000/000146-4sKGWw-Bloody
thumbnail: assets/love-top-1000/000146-4sKGWw-Bloody/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4sKGWw-Bloody.md
```

## 视觉判断

初步视觉判断：Bloody 主要归入 water-ocean: 水体 / 海面；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：fluid, blood, waveequation, jeanclaudevandamme。

原始描述线索：More of a remix of my last shader Msy3D1 than something new, but i thought the result came out pretty well and was worth sharing. Worth trying with a webcam too (change channel2, buf B).

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：283
- GLSL 字节数：7580
- 主要函数名：`DE`, `cam`, `h`, `mainImage`

- bufferReads: 0
- textureSamples: 14
- loops: 1
- noiseMentions: 0
- raymarchMentions: 4
- sdfMentions: 0
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buf B | buffer | `buffer_b.glsl` | 2:video /media/a/35c87bcb8d7af24c54d41122dadb619dd920646a0bd0e477e7bdc6d12876df17.webm<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 |

## 重写简介

Bloody 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、lighting / material shading、temporal feedback / accumulation。它还会采样 video 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000146-4sKGWw-Bloody/thumbnail.jpg
- preview support limited by video input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4sKGWw-Bloody.md`
- Local folder: `assets/love-top-1000/000146-4sKGWw-Bloody`
- Thumbnail: `assets/love-top-1000/000146-4sKGWw-Bloody/thumbnail.jpg`
