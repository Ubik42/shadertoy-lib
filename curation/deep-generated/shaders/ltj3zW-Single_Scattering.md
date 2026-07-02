# Single Scattering

```yaml
id: ltj3zW
name: Single Scattering
author: koiava
source_url: https://www.shadertoy.com/view/ltj3zW
local_folder: assets/love-top-1000/000149-ltj3zW-Single_Scattering
thumbnail: assets/love-top-1000/000149-ltj3zW-Single_Scattering/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/ltj3zW-Single_Scattering.md
```

## 视觉判断

初步视觉判断：Single Scattering 主要归入 fluid-smoke-particles: 流体 / 烟雾 / 粒子；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：volumetric, scattering, equangular。

原始描述线索：Example shows equiangular sampling technique for multiple spherical lights. features: Single scattering, Torrance-Sparrow illumination model for surfaces, Homogeneous Media, Depth of Field, camera and object Motion Blur.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：597
- GLSL 字节数：19072
- 主要函数名：`Radiance`, `UpdateMaterial`, `brdfEvalBrdfDiffuse`, `brdfEvalBrdfPhong`, `calcDirectLight`, `calcLightOnParticle`, `calcLightOnSurface`, `evalBRDF`, `ggx_eval`, `ggx_g1`, `ggx_sample`, `initCamera`, `initMaterialLibrary`, `initScene`, `localToWorld`, `mainImage`, `rayPlaneIntersection`, `raySceneIntersection`, `raySphereIntersection`, `rnd`, `sampleEquiAngular`, `sampleHemisphere`, `sampleHemisphereCosWeighted`, `sphericalToCartesian`, `uniformDirectionWithinCone`, `uniformPointWithinCircle`, `updateCamera`, `updateScene`

- bufferReads: 0
- textureSamples: 3
- loops: 4
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 25
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>0:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg | 0:4dfGRr |

## 重写简介

Single Scattering 是一个流体、烟雾或粒子类动态效果。代码结构属于 single image pass，主要技术线索包括 volumetric rendering、lighting / material shading、temporal feedback / accumulation、postprocess / screen filter。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000149-ltj3zW-Single_Scattering/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ltj3zW-Single_Scattering.md`
- Local folder: `assets/love-top-1000/000149-ltj3zW-Single_Scattering`
- Thumbnail: `assets/love-top-1000/000149-ltj3zW-Single_Scattering/thumbnail.jpg`
