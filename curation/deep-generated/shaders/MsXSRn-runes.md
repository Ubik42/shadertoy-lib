# runes

```yaml
id: MsXSRn
name: runes
author: otaviogood
source_url: https://www.shadertoy.com/view/MsXSRn
local_folder: assets/love-top-1000/000130-MsXSRn-runes
thumbnail: assets/love-top-1000/000130-MsXSRn-runes/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MsXSRn-runes.md
```

## 视觉判断

初步视觉判断：runes 主要归入 ui-text-game: 文字 / UI / 游戏。

原始标签包括：procedural, font, letters, runes。

原始描述线索：This is just the rune generator from my "Solstice" shader. I tried my best to make the random numbers consistent across GPUs so I could pick seeds that look like actual letters, but something tells me it's only 90%ish.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：87
- GLSL 字节数：3642
- 主要函数名：`Rune`, `ThickLine`, `mainImage`

- bufferReads: 0
- textureSamples: 4
- loops: 1
- noiseMentions: 3
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 3

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>0:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png | - |

## 重写简介

runes 是一个文字、UI 或交互游戏类 shader。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、postprocess / screen filter、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000130-MsXSRn-runes/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MsXSRn-runes.md`
- Local folder: `assets/love-top-1000/000130-MsXSRn-runes`
- Thumbnail: `assets/love-top-1000/000130-MsXSRn-runes/thumbnail.jpg`
