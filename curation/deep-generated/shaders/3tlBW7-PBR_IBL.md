# PBR + IBL

```yaml
id: 3tlBW7
name: PBR + IBL
author: alro
source_url: https://www.shadertoy.com/view/3tlBW7
local_folder: assets/love-top-1000/000138-3tlBW7-PBR_IBL
thumbnail: assets/love-top-1000/000138-3tlBW7-PBR_IBL/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/3tlBW7-PBR_IBL.md
```

## 视觉判断

初步视觉判断：PBR + IBL 主要归入 fire-energy: 火焰 / 能量 / 发光体。

原始标签包括：lighting, triplanar, specular, convolution, normal, metal, brdf, diffuse, material, ibl, pbr, dielectric, energy, roughness。

原始描述线索：Use mouse to move camera. Change cubemap in BufferB to change lighting.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1433
- GLSL 字节数：50788
- 主要函数名：`ACESFilm`, `BRDF`, `distanceToScene`, `distribution`, `distributionAnisotropic`, `dot_c`, `fresnel`, `fresnelSchlickRoughness`, `gamma`, `geometry`, `getAlbedo`, `getBRDFIntegrationMap`, `getDetailExtrusion`, `getDetailNormal`, `getEnvironment`, `getIndex`, `getIrradiance`, `getLightPosition`, `getLightSDF`, `getMetalness`, `getNormal`, `getPreFilteredColour`, `getRadiance`, `getReflectedVector`, `getRoughness`, `getSDF`, `getSHIrradiance`, `getTriplanar`, `hammersley`, `importanceSampleGGX`, `integrateBRDF`, `inv_gamma`, `lookAt`, `mainImage`, `modulo`, `pixarONB`, `radicalInverse`, `rayDirection`, `rotateToNormal`, `saturate`, `smithShadowing`, `smiths`, `smithsAnisotropic`, `softShadow`, `sphereSDF`

- bufferReads: 24
- textureSamples: 15
- loops: 8
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 77
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 2:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4sXGR8 |

## 重写简介

PBR + IBL 是一个火焰、能量或发光体效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 fractal iteration / folding、volumetric rendering、lighting / material shading、path tracing / ray tracing。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000138-3tlBW7-PBR_IBL/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3tlBW7-PBR_IBL.md`
- Local folder: `assets/love-top-1000/000138-3tlBW7-PBR_IBL`
- Thumbnail: `assets/love-top-1000/000138-3tlBW7-PBR_IBL/thumbnail.jpg`
