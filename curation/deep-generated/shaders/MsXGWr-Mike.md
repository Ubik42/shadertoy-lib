# Mike

```yaml
id: MsXGWr
name: Mike
author: iq
source_url: https://www.shadertoy.com/view/MsXGWr
local_folder: assets/love-top-1000/000142-MsXGWr-Mike
thumbnail: assets/love-top-1000/000142-MsXGWr-Mike/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MsXGWr-Mike.md
```

## 视觉判断

初步视觉判断：Mike 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：3d, raymarching, distancefield。

原始描述线索：Raymarching (a simplified version of) Mike's procedural distance field. Modeling and shading are pretty arbitrary, and made after the first picture you get in google image when you type his name. You can see him in 3D if you uncomment line 9.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：438
- GLSL 字节数：12669
- 主要函数名：`calcNormal`, `fbm`, `hash`, `intersect`, `mainImage`, `map`, `noise`, `opS`, `sdEllipsoid`, `sdSegment`, `smin`, `softshadow`, `texturize`

- bufferReads: 0
- textureSamples: 0
- loops: 3
- noiseMentions: 16
- raymarchMentions: 1
- sdfMentions: 26
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png | 0:4dfGRr |

## 重写简介

Mike 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000142-MsXGWr-Mike/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MsXGWr-Mike.md`
- Local folder: `assets/love-top-1000/000142-MsXGWr-Mike`
- Thumbnail: `assets/love-top-1000/000142-MsXGWr-Mike/thumbnail.jpg`
