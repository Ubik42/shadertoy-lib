# 3D Water Box

```yaml
id: dscfRf
name: 3D Water Box
author: michael0884
source_url: https://www.shadertoy.com/view/dscfRf
local_folder: assets/love-top-1000/000120-dscfRf-3D_Water_Box
thumbnail: assets/love-top-1000/000120-dscfRf-3D_Water_Box/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/dscfRf-3D_Water_Box.md
```

## 视觉判断

初步视觉判断：3D Water Box 主要归入 water-ocean: 水体 / 海面；geometry-sdf-demo: 程序几何 / SDF 示例；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：particle, sph。

原始描述线索：Tried to actually finalize the render somewhat, and use proper SPH kernels. Turns out gaussian wins in terms of smoothness, oh well.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer renderer，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：955
- GLSL 字节数：24260
- 主要函数名：`AddDensity`, `ApplyForce`, `Background`, `BlendParticle`, `ClosestCluster`, `Clusterize`, `DE`, `Density`, `Gaussian`, `GaussianGrad`, `GaussianGrad2`, `InitGrid`, `IntegrateParticle`, `KernelPoly6`, `KernelPoly6Grad`, `ParticleDensity`, `ParticleGradient`, `Pressure`, `Shadow`, `SplitParticle`, `TraceCell`, `TraceCells`, `TraceDensity`, `TraceIsoSurface`, `border_grad`, `calcNormal`, `cub`, `dim2from3`, `dim3from2`, `distance2border`, `getCamera`, `getRay`, `hash21`, `hash23`, `hsv2rgb`, `iBox`, `iSphere`, `isKeyPressed`, `mainImage`, `maxv`, `minv`, `packParticles`, `pixel`, `sdBox`, `sqr`, `trilinear`, `udir`, `unpackMassPos`

- bufferReads: 1
- textureSamples: 1
- loops: 5
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 2
- lightingMentions: 19
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:cubemap /media/a/94284d43be78f00eb6b298e6d78656a1b34e2b91b34940d02f1ca8b22310e8a0.png<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer02.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4sXGR8 |

## 重写简介

3D Water Box 是一个程序化水体或海面效果。代码结构属于 multi-buffer renderer，主要技术线索包括 SDF / distance field、volumetric rendering、lighting / material shading、temporal feedback / accumulation。它还会采样 cubemap、keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000120-dscfRf-3D_Water_Box/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dscfRf-3D_Water_Box.md`
- Local folder: `assets/love-top-1000/000120-dscfRf-3D_Water_Box`
- Thumbnail: `assets/love-top-1000/000120-dscfRf-3D_Water_Box/thumbnail.jpg`
