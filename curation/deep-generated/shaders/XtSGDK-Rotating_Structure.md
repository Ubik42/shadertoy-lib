# Rotating Structure

```yaml
id: XtSGDK
name: Rotating Structure
author: iq
source_url: https://www.shadertoy.com/view/XtSGDK
local_folder: assets/love-top-1000/000127-XtSGDK-Rotating_Structure
thumbnail: assets/love-top-1000/000127-XtSGDK-Rotating_Structure/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XtSGDK-Rotating_Structure.md
```

## 视觉判断

初步视觉判断：Rotating Structure 主要归入 space-astronomy: 太空 / 星云 / 行星；fractal-form: 分形形体；geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：procedural, 3d, raymarching, distancefield。

原始描述线索：Another space flipping experiment, similar to [url]https://www.shadertoy.com/view/Xdf3Rn[/url], [url]https://www.shadertoy.com/view/MsXGRf[/url] and [url]https://www.shadertoy.com/view/4dsGD7[/url]. I used an infinite grid like Kali's Inversion Machine.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。

- GLSL 行数：242
- GLSL 字节数：6342
- 主要函数名：`calcAO`, `calcNormal`, `calcNormal2`, `deform`, `hash1`, `intersect`, `mainImage`, `map`, `render`, `setCamera`, `shade`, `shape`, `softshadow`, `texcube`, `udRoundBox`

- bufferReads: 0
- textureSamples: 1
- loops: 5
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 1
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png | - |

## 重写简介

Rotating Structure 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000127-XtSGDK-Rotating_Structure/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XtSGDK-Rotating_Structure.md`
- Local folder: `assets/love-top-1000/000127-XtSGDK-Rotating_Structure`
- Thumbnail: `assets/love-top-1000/000127-XtSGDK-Rotating_Structure/thumbnail.jpg`
