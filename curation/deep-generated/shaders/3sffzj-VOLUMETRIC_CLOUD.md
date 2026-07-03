# VOLUMETRIC CLOUD

```yaml
id: 3sffzj
name: VOLUMETRIC CLOUD
author: alro
source_url: https://www.shadertoy.com/view/3sffzj
local_folder: assets/love-top-1000/000135-3sffzj-VOLUMETRIC_CLOUD
thumbnail: assets/love-top-1000/000135-3sffzj-VOLUMETRIC_CLOUD/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md
```

## 视觉判断

初步视觉判断：VOLUMETRIC CLOUD 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；abstract-pattern: 抽象图案 / 程序纹理；fire-energy: 火焰 / 能量 / 发光体。

原始标签包括：raymarching, noise, cloud, lighting, perlin, volumetric, worley, phase, density, beerlambert。

原始描述线索：Use mouse to look around.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：908
- GLSL 字节数：30121
- 主要函数名：`ACESFilm`, `HenyeyGreenstein`, `circularOut`, `clouds`, `fade`, `get3Dfrom2D`, `getCloudIntersection`, `getCloudMap`, `getGlow`, `getPerlinNoise`, `getPerlinWorleyNoise`, `getSkyColour`, `getTextureForPoint`, `gradientNoise`, `hash`, `insideAABB`, `intersectAABB`, `lightRay`, `lookAt`, `mainImage`, `mainRay`, `modulo`, `multipleOctaves`, `rayDirection`, `remap`, `saturate`, `sphereIntersections`, `worley`

- bufferReads: 8
- textureSamples: 4
- loops: 7
- noiseMentions: 42
- raymarchMentions: 1
- sdfMentions: 0
- lightingMentions: 4
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png<br>1:buffer /media/previz/buffer02.png | 0:4sXGR8 |

## 重写简介

VOLUMETRIC CLOUD 是一个火焰、能量或发光体效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、volumetric rendering。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000135-3sffzj-VOLUMETRIC_CLOUD/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md`
- Local folder: `assets/love-top-1000/000135-3sffzj-VOLUMETRIC_CLOUD`
- Thumbnail: `assets/love-top-1000/000135-3sffzj-VOLUMETRIC_CLOUD/thumbnail.jpg`
