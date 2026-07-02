# Realistic Eye

```yaml
id: XsfGWj
name: Realistic Eye
author: TekF
source_url: https://www.shadertoy.com/view/XsfGWj
local_folder: assets/love-top-1000/000150-XsfGWj-Realistic_Eye
thumbnail: assets/love-top-1000/000150-XsfGWj-Realistic_Eye/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XsfGWj-Realistic_Eye.md
```

## 视觉判断

初步视觉判断：Realistic Eye 主要归入 water-ocean: 水体 / 海面；abstract-pattern: 抽象图案 / 程序纹理；creature-character: 生物 / 角色 / 有机体。

原始标签包括：raytracing, raymarching, subsurfacescattering, eye。

原始描述线索：Eyeball R&D for Blitz Games Studios (which, sadly, closed today, hence me sharing this). Loosely based on Jorge Jimenez's Siggraph 2012 paper.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：597
- GLSL 字节数：17139
- 主要函数名：`ApplyEyeRotation`, `ComputeEyeRotation`, `GetEyelidMask`, `GetIrisPattern`, `GetNormal`, `GetRay`, `Isosurface`, `Noise`, `Noise2`, `ReadKey`, `Shading`, `SkyDome`, `ToGamma`, `ToLinear`, `Trace`, `mainImage`

- bufferReads: 0
- textureSamples: 3
- loops: 1
- noiseMentions: 11
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 42
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>3:keyboard /presets/tex00.jpg | - |

## 重写简介

Realistic Eye 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000150-XsfGWj-Realistic_Eye/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XsfGWj-Realistic_Eye.md`
- Local folder: `assets/love-top-1000/000150-XsfGWj-Realistic_Eye`
- Thumbnail: `assets/love-top-1000/000150-XsfGWj-Realistic_Eye/thumbnail.jpg`
