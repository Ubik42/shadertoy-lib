# Voxel Terrain Minmax Traversal

```yaml
id: csscD4
name: Voxel Terrain Minmax Traversal
author: gelami
source_url: https://www.shadertoy.com/view/csscD4
local_folder: assets/love-top-1000/000140-csscD4-Voxel_Terrain_Minmax_Traversal
thumbnail: assets/love-top-1000/000140-csscD4-Voxel_Terrain_Minmax_Traversal/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/csscD4-Voxel_Terrain_Minmax_Traversal.md
```

## 视觉判断

初步视觉判断：Voxel Terrain Minmax Traversal 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；terrain-nature: 地形 / 自然景观；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：3d, raytracing, terrain, voxel, quadtree, traversal, minmax。

原始描述线索：Rendering voxel terrain using minmax mipmaps/quadtree displacement mapping Mouse drag to look around

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 cubemap + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1102
- GLSL 字节数：29339
- 主要函数名：`ACESFilm`, `CatmullRomSpline`, `ReinhardExtLuma`, `SampleCubemapLod`, `SampleCubemapLodNearest`, `asign`, `cubeID`, `cubeIntersect`, `cubeNearest`, `cubePosToUV`, `cubeUVToPos`, `getCamPath`, `getCameraMatrix`, `getClouds`, `getLodSize`, `getVoxel`, `grad`, `hash11`, `hash12`, `hash13`, `hash22`, `hash23`, `hash33`, `henyeyGreenstein`, `intersectObject`, `linearTosRGB`, `luminance`, `mainCubemap`, `mainImage`, `map`, `noise`, `palette`, `rot2D`, `sRGBToLinear`, `safeacos`, `saturate`, `shade`, `smax`, `smin`, `sphereIntersection`, `sqr`, `trace`, `turbo`, `vertexAo`, `voxelAo`

- bufferReads: 0
- textureSamples: 17
- loops: 4
- noiseMentions: 6
- raymarchMentions: 0
- sdfMentions: 5
- lightingMentions: 15
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>2:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>3:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Cube A | cubemap | `cubemap.glsl` | 1:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png<br>2:texture /media/a/8979352a182bde7c3c651ba2b2f4e0615de819585cc37b7175bcefbca15a6683.jpg | 0:4dX3Rr |

## 重写简介

Voxel Terrain Minmax Traversal 是一个自然景观场景，包含地形、天空或云层。代码结构属于 cubemap + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、Voronoi / cellular。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-csscD4-Voxel_Terrain_Minmax_Traversal/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/csscD4-Voxel_Terrain_Minmax_Traversal.md`
- Local folder: `assets/love-top-1000/000140-csscD4-Voxel_Terrain_Minmax_Traversal`
- Thumbnail: `assets/love-top-1000/000140-csscD4-Voxel_Terrain_Minmax_Traversal/thumbnail.jpg`
