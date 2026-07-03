# Hangman+Alphabet Recognizer CNN

```yaml
id: mtKGDw
name: Hangman+Alphabet Recognizer CNN
author: kishimisu
source_url: https://www.shadertoy.com/view/mtKGDw
local_folder: assets/love-top-1000/000117-mtKGDw-Hangman_Alphabet_Recognizer_CNN
thumbnail: assets/love-top-1000/000117-mtKGDw-Hangman_Alphabet_Recognizer_CNN/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md
```

## 视觉判断

初步视觉判断：Hangman+Alphabet Recognizer CNN 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：number, convolution, learning, digit, linear, model, ai, machine, neural, recognition, network, convolutional, prediction, ml。

原始描述线索：This is my second attempt; the first attempt had 9,062 parameters and 12 feature maps for each layer, but seemed to crash shadertoy. I hope this smaller version is gentler for your machines! Please tell me if something isn't working!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；texture-sampling: texture / media sampling。

- GLSL 行数：1180
- GLSL 字节数：168875
- 主要函数名：`char`, `displayFeatureMaps`, `drawHangman`, `func_name`, `getCurrentWordLength`, `hash11`, `i`, `isCharAtPos`, `isCharInWord`, `isGameWon`, `mainImage`, `pal`, `rect`, `seg`

- bufferReads: 28
- textureSamples: 4
- loops: 4
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png<br>0:buffer /media/previz/buffer01.png<br>1:buffer /media/previz/buffer02.png<br>2:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png<br>1:buffer /media/previz/buffer02.png | 0:4sXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer02.png<br>1:buffer /media/previz/buffer03.png | 0:XdfGR8 |

## 重写简介

Hangman+Alphabet Recognizer CNN 是一个Hangman+Alphabet Recognizer CNN 相关的程序视觉效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 lighting / material shading、temporal feedback / accumulation、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000117-mtKGDw-Hangman_Alphabet_Recognizer_CNN/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md`
- Local folder: `assets/love-top-1000/000117-mtKGDw-Hangman_Alphabet_Recognizer_CNN`
- Thumbnail: `assets/love-top-1000/000117-mtKGDw-Hangman_Alphabet_Recognizer_CNN/thumbnail.jpg`
