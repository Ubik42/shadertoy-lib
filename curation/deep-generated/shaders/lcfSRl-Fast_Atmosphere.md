# Fast Atmosphere

```yaml
id: lcfSRl
name: Fast Atmosphere
author: Fewes
source_url: https://www.shadertoy.com/view/lcfSRl
local_folder: assets/love-top-1000/000137-lcfSRl-Fast_Atmosphere
thumbnail: assets/love-top-1000/000137-lcfSRl-Fast_Atmosphere/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lcfSRl-Fast_Atmosphere.md
```

## 视觉判断

初步视觉判断：Fast Atmosphere 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；terrain-nature: 地形 / 自然景观；space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：clouds, sky, approximation, scattering, atmosphericscattering, atmosphere, mit, approximate, atmospheric。

原始描述线索：Fast (analytic), semi-physical atmospheric scattering with planet view and aerial perspective + space view. The shader is significantly faster if extra features are disabled (clouds, terrain, etc), but should run well regardless.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：1487
- GLSL 字节数：46691
- 主要函数名：`Cloud`, `CloudShape`, `ExpandPackedNormal`, `GetCamera`, `GetCloudShadow`, `GetFogWeight`, `GetRayleighMie`, `GetTemporalStability`, `GetTerrain`, `GetUV`, `Height`, `Lum`, `MarchTerrain`, `Noise`, `Noised`, `PhaseM`, `PhaseR`, `Random`, `Render`, `ResolveClouds`, `Terrain`, `TerrainNormal`, `TonemapACES`, `fxaa`, `hash11`, `hash12`, `hash14`, `hash21`, `hash32`, `mainImage`, `pow4`, `pow8`, `remap01`, `saturate`, `sq`, `tex`

- bufferReads: 0
- textureSamples: 33
- loops: 12
- noiseMentions: 8
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 30
- derivativeMentions: 3

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer03.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>2:buffer /media/previz/buffer00.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>3:buffer /media/previz/buffer02.png<br>2:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png<br>3:buffer /media/previz/buffer00.png<br>2:buffer /media/previz/buffer02.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:XdfGR8 |

## 重写简介

Fast Atmosphere 是一个自然景观场景，包含地形、天空或云层。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000137-lcfSRl-Fast_Atmosphere/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lcfSRl-Fast_Atmosphere.md`
- Local folder: `assets/love-top-1000/000137-lcfSRl-Fast_Atmosphere`
- Thumbnail: `assets/love-top-1000/000137-lcfSRl-Fast_Atmosphere/thumbnail.jpg`
