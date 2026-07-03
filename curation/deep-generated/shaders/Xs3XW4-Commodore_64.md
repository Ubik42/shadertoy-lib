# Commodore 64

```yaml
id: Xs3XW4
name: Commodore 64
author: hubbe
source_url: https://www.shadertoy.com/view/Xs3XW4
local_folder: assets/love-top-1000/000134-Xs3XW4-Commodore_64
thumbnail: assets/love-top-1000/000134-Xs3XW4-Commodore_64/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Xs3XW4-Commodore_64.md
```

## 视觉判断

初步视觉判断：Commodore 64 主要归入 ui-text-game: 文字 / UI / 游戏。

原始标签包括：basic, interactive, c64, commodore, 8bit。

原始描述线索：10 PRINT "HELLO WORLD!" 20 GOTO 10 LIST RUN

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：temporal-feedback: temporal feedback / accumulation；texture-sampling: texture / media sampling。

- GLSL 行数：596
- GLSL 字节数：22038
- 主要函数名：`NL`, `colors`, `copy`, `font`, `font2`, `getchar`, `init_screen`, `itoa`, `list`, `mainImage`, `memcpy`, `parse`, `peek`, `print`, `putc`, `screen_pos`, `skipnum`, `skipwhite`, `strtod`, `vec4pick`, `vec4tochar`, `vec4toint`

- bufferReads: 1
- textureSamples: 6
- loops: 6
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Commodore 64 是一个文字、UI 或交互游戏类 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 temporal feedback / accumulation、texture / media sampling。它还会采样 keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000134-Xs3XW4-Commodore_64/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xs3XW4-Commodore_64.md`
- Local folder: `assets/love-top-1000/000134-Xs3XW4-Commodore_64`
- Thumbnail: `assets/love-top-1000/000134-Xs3XW4-Commodore_64/thumbnail.jpg`
