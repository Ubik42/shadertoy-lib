# Quadratic Bezier - distance

```yaml
id: ldj3Wh
name: Quadratic Bezier - distance
author: iq
source_url: https://www.shadertoy.com/view/ldj3Wh
local_folder: assets/love-top-1000/000137-ldj3Wh-Quadratic_Bezier_-_distance
thumbnail: assets/love-top-1000/000137-ldj3Wh-Quadratic_Bezier_-_distance/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/ldj3Wh-Quadratic_Bezier_-_distance.md
```

## 视觉判断

初步视觉判断：Quadratic Bezier - distance 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：procedural, 3d, raymarching, distancefield, bezier, quadratic。

原始描述线索：Intersecting quadratic Bezier segments in 3D. Used Microsoft's paper as pointed out by tayholliday in https://www.shadertoy.com/view/XsX3zf. Since 3D quadratic Bezier segments are planar, the 2D version can be used to compute the distance to 3D curves.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：551
- GLSL 字节数：16095
- 主要函数名：`bezier`, `bezier_dx`, `bezier_dx_dx`, `calcAO`, `calcNormal`, `calcPxy`, `cos_acos_3`, `domeD`, `domeS`, `dot2`, `getuv`, `gridTexture`, `hash3`, `iBox`, `intersect`, `mainImage`, `mapB`, `mapD`, `mapD2`, `mapDUV`, `noise3`, `sdBezier`, `softshadow`

- bufferReads: 0
- textureSamples: 3
- loops: 7
- noiseMentions: 0
- raymarchMentions: 1
- sdfMentions: 8
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg | 0:4dfGRr |

## 重写简介

Quadratic Bezier - distance 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000137-ldj3Wh-Quadratic_Bezier_-_distance/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ldj3Wh-Quadratic_Bezier_-_distance.md`
- Local folder: `assets/love-top-1000/000137-ldj3Wh-Quadratic_Bezier_-_distance`
- Thumbnail: `assets/love-top-1000/000137-ldj3Wh-Quadratic_Bezier_-_distance/thumbnail.jpg`
