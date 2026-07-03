# 80's raymarching

```yaml
id: lsVSRt
name: 80's raymarching
author: villedieumorgan
source_url: https://www.shadertoy.com/view/lsVSRt
local_folder: assets/love-top-1000/000116-lsVSRt-80_s_raymarching
thumbnail: assets/love-top-1000/000116-lsVSRt-80_s_raymarching/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lsVSRt-80_s_raymarching.md
```

## 视觉判断

初步视觉判断：80's raymarching 主要归入 postprocess-image: 后处理 / 图像滤镜。

原始标签包括：raymarching, 80s, eighties。

原始描述线索：First iteration, wanted to learn some more about raymarching. A car and some obstacle could be added in the future.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：423
- GLSL 字节数：10630
- 主要函数名：`Normal`, `Rotate`, `Scene`, `Shade`, `displace`, `dither`, `mainImage`, `normpdf`, `opS`, `opU`, `rand`, `rgbShift`, `sdBox`, `sdColumn`, `sdOct`, `sdPlane`, `sdSphere`

- bufferReads: 0
- textureSamples: 10
- loops: 1
- noiseMentions: 0
- raymarchMentions: 2
- sdfMentions: 13
- lightingMentions: 8
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 2:music /media/a/a6a1cf7a09adfed8c362492c88c30d74fb3d2f4f7ba180ba34b98556660fada1.mp3<br>1:texture /media/a/85a6d68622b36995ccb98a89bbb119edf167c914660e4450d313de049320005c.png<br>0:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png | 0:4dXGR8 |

## 重写简介

80's raymarching 是一个图像后处理或屏幕滤镜效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、fractal iteration / folding、lighting / material shading。它还会采样 music、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-lsVSRt-80_s_raymarching/thumbnail.jpg
- preview support limited by music input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsVSRt-80_s_raymarching.md`
- Local folder: `assets/love-top-1000/000116-lsVSRt-80_s_raymarching`
- Thumbnail: `assets/love-top-1000/000116-lsVSRt-80_s_raymarching/thumbnail.jpg`
