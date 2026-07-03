# Everything's A Caustic

```yaml
id: WdBGDm
name: Everything's A Caustic
author: wyatt
source_url: https://www.shadertoy.com/view/WdBGDm
local_folder: assets/love-top-1000/000137-WdBGDm-Everything_s_A_Caustic
thumbnail: assets/love-top-1000/000137-WdBGDm-Everything_s_A_Caustic/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/WdBGDm-Everything_s_A_Caustic.md
```

## 视觉判断

初步视觉判断：Everything's A Caustic 主要归入 water-ocean: 水体 / 海面。

原始标签包括：physics, caustic。

原始描述线索：As I gaze upon the splendor around me, I realize that I can only see the songs of electrons as they dance in imperfect harmony.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：194
- GLSL 字节数：5383
- 主要函数名：`A`, `B`, `C`, `I`, `S`, `T`, `X`, `dI`, `hash31`, `ln`, `mainImage`, `mainSound`

- bufferReads: 0
- textureSamples: 12
- loops: 6
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>3:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer03.png | 0:XdfGR8 |
| Sound | sound | `sound.glsl` | - | - |

## 重写简介

Everything's A Caustic 是一个程序化水体或海面效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 lighting / material shading、temporal feedback / accumulation、simulation / iterative state、audio / sound reactive。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用上一帧 buffer 做时间积累、反馈或稳定采样。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000137-WdBGDm-Everything_s_A_Caustic/thumbnail.jpg
- no external media dependency detected
- contains sound pass; visual-only renderer will not fully validate it

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WdBGDm-Everything_s_A_Caustic.md`
- Local folder: `assets/love-top-1000/000137-WdBGDm-Everything_s_A_Caustic`
- Thumbnail: `assets/love-top-1000/000137-WdBGDm-Everything_s_A_Caustic/thumbnail.jpg`
