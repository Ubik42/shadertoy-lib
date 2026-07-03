# Jump Flooding

```yaml
id: 4syGWK
name: Jump Flooding
author: paniq
source_url: https://www.shadertoy.com/view/4syGWK
local_folder: assets/love-top-1000/000144-4syGWK-Jump_Flooding
thumbnail: assets/love-top-1000/000144-4syGWK-Jump_Flooding/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4syGWK-Jump_Flooding.md
```

## 视觉判断

初步视觉判断：Jump Flooding 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：jump, flooding, jfa。

原始描述线索：demonstrating distance transform of images using Jump Flooding as described in http://www.comp.nus.edu.sg/~tants/jfa/i3d06.pdf. also good way to look at SDF ground truth. drag mouse to see gradient / distance information.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；texture-sampling: texture / media sampling。

- GLSL 行数：132
- GLSL 字节数：3693
- 主要函数名：`load0`, `load1`, `mainImage`, `store`

- bufferReads: 0
- textureSamples: 6
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:texture /media/a/cbcbb5a6cfb55c36f8f021fbb0e3f69ac96339a39fa85cd96f2017a2192821b5.png<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buf B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |

## 重写简介

Jump Flooding 是一个以程序几何为核心的三维 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、lighting / material shading、temporal feedback / accumulation、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000144-4syGWK-Jump_Flooding/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4syGWK-Jump_Flooding.md`
- Local folder: `assets/love-top-1000/000144-4syGWK-Jump_Flooding`
- Thumbnail: `assets/love-top-1000/000144-4syGWK-Jump_Flooding/thumbnail.jpg`
