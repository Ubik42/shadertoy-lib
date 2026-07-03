# Direct Light using MIS

```yaml
id: 4sSXWt
name: Direct Light using MIS
author: koiava
source_url: https://www.shadertoy.com/view/4sSXWt
local_folder: assets/love-top-1000/000132-4sSXWt-Direct_Light_using_MIS
thumbnail: assets/love-top-1000/000132-4sSXWt-Direct_Light_using_MIS/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4sSXWt-Direct_Light_using_MIS.md
```

## 视觉判断

初步视觉判断：Direct Light using MIS 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：mis, rendering, realtime, directlight, unbiased。

原始描述线索：Left - BSDF sampling Right - Light sampling Center - Combination those strategies using [b][url=https://graphics.stanford.edu/courses/cs348b-03/papers/veach-chapter9.pdf]MIS[/url][/b](E. Veach, and L. Guibas)

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：1053
- GLSL 字节数：34172
- 主要函数名：`PdfAtoW`, `PdfWtoA`, `Radiance`, `basis`, `chooseOneLight`, `evaluateBlinn`, `evaluateLambertian`, `getLightInfo`, `hsv2rgb`, `initCamera`, `initMaterialLibrary`, `initSamplingTechnique`, `initScene`, `is_point_on_B`, `is_point_on_BRDF`, `is_point_on_D`, `is_point_on_F`, `is_point_on_G`, `is_point_on_H`, `is_point_on_I`, `is_point_on_L`, `is_point_on_LIGHT`, `is_point_on_M`, `is_point_on_MIS`, `is_point_on_R`, `is_point_on_S`, `is_point_on_T`, `lightChoosingPdf`, `localToWorld`, `mainImage`, `misWeight`, `misWeightBalance`, `misWeightPower`, `pdfBlinn`, `pdfLambertian`, `pointInBox`, `pointInDisk`, `randomDirection`, `rayPlaneIntersection`, `raySceneIntersection`, `raySphereIntersection`, `rnd`, `sampleBSDF`, `sampleBlinn`, `sampleHemisphereCosWeighted`, `sampleLambertian`, `sampleLight`, `sampleSphericalLight`

- bufferReads: 0
- textureSamples: 0
- loops: 13
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 3
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Direct Light using MIS 是一个Direct Light using MIS 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、path tracing / ray tracing、temporal feedback / accumulation、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000132-4sSXWt-Direct_Light_using_MIS/thumbnail.jpg
- no external media dependency detected
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4sSXWt-Direct_Light_using_MIS.md`
- Local folder: `assets/love-top-1000/000132-4sSXWt-Direct_Light_using_MIS`
- Thumbnail: `assets/love-top-1000/000132-4sSXWt-Direct_Light_using_MIS/thumbnail.jpg`
