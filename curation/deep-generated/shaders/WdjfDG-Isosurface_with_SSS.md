# Isosurface with SSS

```yaml
id: WdjfDG
name: Isosurface with SSS
author: tmst
source_url: https://www.shadertoy.com/view/WdjfDG
local_folder: assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS
thumbnail: assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/WdjfDG-Isosurface_with_SSS.md
```

## 视觉判断

初步视觉判断：Isosurface with SSS 主要归入 water-ocean: 水体 / 海面；fractal-form: 分形形体。

原始标签包括：sss, mandelbulb, voxel, volumetric, scattering, subsurface。

原始描述线索：- Subsurface scattering (SSS) through any level surface (see fDensity in Common) - First pass computes light penetration to each voxel; second pass hits level surface and emits that light - Inputs: Mouse, ASDF (SSS debug, disable SSS, normal debug, depth)

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 cubemap + buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：593
- GLSL 字节数：17009
- 主要函数名：`blendOnto`, `blurH`, `blurV`, `boxClip`, `colormap`, `distanceEstimation`, `doPage1`, `doPage2`, `fDensity`, `getLightInterp`, `getNormalInterp`, `getPage1`, `hash12`, `hitSurface`, `len3Inf`, `lmnFromVCube`, `lmnFromWorldPos`, `mainCubemap`, `mainImage`, `mainRender`, `march`, `nvCamDirFromClip`, `skybox`, `unmix`, `vcubeFromLMN`, `worldPosFromLMN`

- bufferReads: 0
- textureSamples: 0
- loops: 4
- noiseMentions: 2
- raymarchMentions: 2
- sdfMentions: 0
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:cubemap /media/a/550a8cce1bf403869fde66dddf6028dd171f1852f4a704a465e1b80d23955663.png<br>0:cubemap /media/a//media/previz/cubemap00.png<br>2:buffer /media/previz/buffer00.png<br>3:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Cube A | cubemap | `cubemap.glsl` | 0:cubemap /media/a//media/previz/cubemap00.png | 0:4dX3Rr |
| Buffer A | buffer | `buffer_a.glsl` | 2:cubemap /media/a/550a8cce1bf403869fde66dddf6028dd171f1852f4a704a465e1b80d23955663.png<br>1:keyboard /presets/tex00.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

## 重写简介

Isosurface with SSS 是一个程序化水体或海面效果。代码结构属于 cubemap + buffer + image，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 cubemap、keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WdjfDG-Isosurface_with_SSS.md`
- Local folder: `assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS`
- Thumbnail: `assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS/thumbnail.jpg`
