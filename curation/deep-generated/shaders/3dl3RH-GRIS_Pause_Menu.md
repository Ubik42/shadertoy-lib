# GRIS Pause Menu

```yaml
id: 3dl3RH
name: GRIS Pause Menu
author: glk7
source_url: https://www.shadertoy.com/view/3dl3RH
local_folder: assets/love-top-1000/000142-3dl3RH-GRIS_Pause_Menu
thumbnail: assets/love-top-1000/000142-3dl3RH-GRIS_Pause_Menu/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/3dl3RH-GRIS_Pause_Menu.md
```

## 视觉判断

初步视觉判断：GRIS Pause Menu 主要归入 ui-text-game: 文字 / UI / 游戏。

原始标签包括：menu, gris。

原始描述线索：My take on the GRIS (https://nomada.studio) game's pause menu. I'm not related in any way with the studio that made this beautiful game, just found the pause menu very shadertoyable. Arrow keys are enabled.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation。

- GLSL 行数：161
- GLSL 字节数：5138
- 主要函数名：`circle`, `dotted_circle`, `dotted_line`, `key_press`, `mainImage`, `point`, `rings`, `rings2`, `rot`

- bufferReads: 3
- textureSamples: 0
- loops: 0
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

GRIS Pause Menu 是一个文字、UI 或交互游戏类 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 lighting / material shading、temporal feedback / accumulation。它还会采样 keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000142-3dl3RH-GRIS_Pause_Menu/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3dl3RH-GRIS_Pause_Menu.md`
- Local folder: `assets/love-top-1000/000142-3dl3RH-GRIS_Pause_Menu`
- Thumbnail: `assets/love-top-1000/000142-3dl3RH-GRIS_Pause_Menu/thumbnail.jpg`
