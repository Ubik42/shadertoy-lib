# Crystal Drops

```yaml
id: XlSBRW
name: Crystal Drops
author: spolsh
source_url: https://www.shadertoy.com/view/XlSBRW
local_folder: assets/love-top-1000/000146-XlSBRW-Crystal_Drops
thumbnail: assets/love-top-1000/000146-XlSBRW-Crystal_Drops/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XlSBRW-Crystal_Drops.md
```

## 视觉判断

初步视觉判断：Crystal Drops 主要归入 space-astronomy: 太空 / 星云 / 行星；fire-energy: 火焰 / 能量 / 发光体；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：3d, raymarching, metaballs, dof, bokeh, chromatic, aberration, pulfrich, sharpen, multipass, tonemaper, klos。

原始描述线索：Inspired by UE4 Protostar demo and Liquid Carbon by Virgill. Mouse enabled. Tested on GTX970 at 1920x1200 on Chrome, Firefox and Opera. Feel free to feedback how to improve performance and code :)

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：412
- GLSL 字节数：11718
- 主要函数名：`Hash22`, `PrintInt`, `SampleDigit`, `barrelDistortion`, `bokeh`, `calcNormal`, `calcTime`, `depthToMask`, `env`, `filmGrainColor`, `hash41`, `mainImage`, `map`, `nrand`, `setCamera`, `sharpen`, `smin`, `spline`, `tonemapping`

- bufferReads: 0
- textureSamples: 13
- loops: 5
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 7
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:cubemap /media/a/488bd40303a2e2b9a71987e48c66ef41f5e937174bf316d3ed0e86410784b919.jpg | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

## 重写简介

Crystal Drops 是一个太空、星云或天体视觉效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、lighting / material shading、temporal feedback / accumulation、postprocess / screen filter。它还会采样 cubemap 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000146-XlSBRW-Crystal_Drops/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XlSBRW-Crystal_Drops.md`
- Local folder: `assets/love-top-1000/000146-XlSBRW-Crystal_Drops`
- Thumbnail: `assets/love-top-1000/000146-XlSBRW-Crystal_Drops/thumbnail.jpg`
