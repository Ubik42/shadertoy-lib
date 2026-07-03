# [4k] The vanishing of Ashlar

```yaml
id: 3sBBRK
name: [4k] The vanishing of Ashlar
author: NuSan
source_url: https://www.shadertoy.com/view/3sBBRK
local_folder: assets/love-top-1000/000124-3sBBRK-_4k_The_vanishing_of_Ashlar
thumbnail: assets/love-top-1000/000124-3sBBRK-_4k_The_vanishing_of_Ashlar/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/3sBBRK-_4k_The_vanishing_of_Ashlar.md
```

## 视觉判断

初步视觉判断：[4k] The vanishing of Ashlar 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：intro, 4k, outline。

原始描述线索：The vanishing of Ashlar by NuSan, PC 4k intro made for Outline Online 2020

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：426
- GLSL 字节数：12764
- 主要函数名：`box`, `frontocta`, `insidedist`, `mainImage`, `octaedge`, `rnd`, `rnd23`, `rnd31`, `rnd33`, `rot`, `sat`

- bufferReads: 0
- textureSamples: 2
- loops: 4
- noiseMentions: 2
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer00.png<br>2:musicstream https://soundcloud.com/nusan_fx/the-vanishing-of-ashlar | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

## 重写简介

[4k] The vanishing of Ashlar 是一个[4k] The vanishing of Ashlar 相关的程序视觉效果。代码结构属于 buffer + image，主要技术线索包括 lighting / material shading、path tracing / ray tracing、postprocess / screen filter、audio / sound reactive。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000124-3sBBRK-_4k_The_vanishing_of_Ashlar/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3sBBRK-_4k_The_vanishing_of_Ashlar.md`
- Local folder: `assets/love-top-1000/000124-3sBBRK-_4k_The_vanishing_of_Ashlar`
- Thumbnail: `assets/love-top-1000/000124-3sBBRK-_4k_The_vanishing_of_Ashlar/thumbnail.jpg`
