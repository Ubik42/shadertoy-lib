# Raytraced Swept BSpline Surfaces

```yaml
id: wlBcWc
name: Raytraced Swept BSpline Surfaces
author: fizzer
source_url: https://www.shadertoy.com/view/wlBcWc
local_folder: assets/love-top-1000/000120-wlBcWc-Raytraced_Swept_BSpline_Surfaces
thumbnail: assets/love-top-1000/000120-wlBcWc-Raytraced_Swept_BSpline_Surfaces/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md
```

## 视觉判断

初步视觉判断：Raytraced Swept BSpline Surfaces 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：raytrace, spline, quadratic, quartic。

原始描述线索：Raytracing a surface-of-revolution defined by a 1D quadratic uniform B-spline. This involves the solving of a quartic equation. I used Shane's generalised quartic solver and added some tricks on top to improve the precision and numerical stability.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：620
- GLSL 字节数：19022
- 主要函数名：`absmax`, `applyCoeffs`, `box`, `coeffsForCP`, `intersectCylinder`, `intersectSection`, `mainImage`, `render`, `rotX`, `rotY`, `rotZ`, `sampleEnv`, `solve_cubic`, `solve_quadric`, `solve_quartic`, `traceScene`, `traceSurface`

- bufferReads: 1
- textureSamples: 5
- loops: 4
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 28
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg<br>0:cubemap /media/a/94284d43be78f00eb6b298e6d78656a1b34e2b91b34940d02f1ca8b22310e8a0.png<br>2:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |

## 重写简介

Raytraced Swept BSpline Surfaces 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading、path tracing / ray tracing。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000120-wlBcWc-Raytraced_Swept_BSpline_Surfaces/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md`
- Local folder: `assets/love-top-1000/000120-wlBcWc-Raytraced_Swept_BSpline_Surfaces`
- Thumbnail: `assets/love-top-1000/000120-wlBcWc-Raytraced_Swept_BSpline_Surfaces/thumbnail.jpg`
