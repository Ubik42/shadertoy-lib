# Anisotropic surface reconstruct

```yaml
id: csdfD2
name: Anisotropic surface reconstruct
author: michael0884
source_url: https://www.shadertoy.com/view/csdfD2
local_folder: assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct
thumbnail: assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md
```

## 视觉判断

初步视觉判断：Anisotropic surface reconstruct 主要归入 fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：particle, sph。

原始描述线索：https://cs.nyu.edu/exact/doc/anisotropic.pdf This is the method Nvidia used for their Physics liquid sims. Unfortunately my implementation is a bit janky and quite slow too. :sad:

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer renderer，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1370
- GLSL 字节数：34247
- 主要函数名：`AddDensity`, `ApplyForce`, `Background`, `BlendParticle`, `ClosestCluster`, `Clusterize`, `Density`, `FixScale`, `G_ggx`, `Gaussian`, `GaussianGrad`, `GaussianGrad2`, `InitGrid`, `IntegrateParticle`, `KernelPoly6`, `KernelPoly6Grad`, `KernelW`, `NDF_ggx`, `PBR`, `Pressure`, `SplitParticle`, `TraceCell`, `TraceCells`, `TraceDensity`, `TraceDensityMedium`, `UpdateC`, `UpdatePos`, `approx_givens_quat`, `approx_qr_givens_quat`, `axisAngleToQuaternion`, `border_grad`, `calcNormal`, `conj_q`, `cub`, `dim2from3`, `dim3from2`, `distance2border`, `fresnel`, `getCamera`, `getRay`, `hash21`, `hash23`, `hsv2rgb`, `iBox`, `iEllipsoid`, `isKeyPressed`, `m2q`, `mainImage`

- bufferReads: 1
- textureSamples: 1
- loops: 6
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 2
- lightingMentions: 23
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:cubemap /media/a/488bd40303a2e2b9a71987e48c66ef41f5e937174bf316d3ed0e86410784b919.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer02.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer00.png | 0:XdfGR8 |

## 重写简介

Anisotropic surface reconstruct 是一个流体、烟雾或粒子类动态效果。代码结构属于 multi-buffer renderer，主要技术线索包括 SDF / distance field、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 cubemap、keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md`
- Local folder: `assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct`
- Thumbnail: `assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct/thumbnail.jpg`
