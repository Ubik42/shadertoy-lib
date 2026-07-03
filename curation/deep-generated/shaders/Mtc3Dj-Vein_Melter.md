# Vein Melter

```yaml
id: Mtc3Dj
name: Vein Melter
author: cornusammonis
source_url: https://www.shadertoy.com/view/Mtc3Dj
local_folder: assets/love-top-1000/000134-Mtc3Dj-Vein_Melter
thumbnail: assets/love-top-1000/000134-Mtc3Dj-Vein_Melter/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Mtc3Dj-Vein_Melter.md
```

## 视觉判断

初步视觉判断：Vein Melter 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：diffusion, system, reaction, veins, dynamical, dendrites。

原始描述线索：A dendritic dynamical system. Click to paint.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：116
- GLSL 字节数：3788
- 主要函数名：`advect`, `mainImage`, `normz`, `reset`, `rot`

- bufferReads: 0
- textureSamples: 5
- loops: 1
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png<br>3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Vein Melter 是一个Vein Melter 相关的程序视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 lighting / material shading、simulation / iterative state、postprocess / screen filter、audio / sound reactive。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000134-Mtc3Dj-Vein_Melter/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Mtc3Dj-Vein_Melter.md`
- Local folder: `assets/love-top-1000/000134-Mtc3Dj-Vein_Melter`
- Thumbnail: `assets/love-top-1000/000134-Mtc3Dj-Vein_Melter/thumbnail.jpg`
