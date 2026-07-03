# 2D SDF Quadtree Prisms

```yaml
id: mltyDX
name: 2D SDF Quadtree Prisms
author: Shane
source_url: https://www.shadertoy.com/view/mltyDX
local_folder: assets/love-top-1000/000122-mltyDX-2D_SDF_Quadtree_Prisms
thumbnail: assets/love-top-1000/000122-mltyDX-2D_SDF_Quadtree_Prisms/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/mltyDX-2D_SDF_Quadtree_Prisms.md
```

## 视觉判断

初步视觉判断：2D SDF Quadtree Prisms 主要归入 terrain-nature: 地形 / 自然景观；geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：raymarching, grid, voxel, square, quadtree, subdivide。

原始描述线索：Raymarching 2D SDF quadtree prisms using a quasi-traversal method.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：740
- GLSL 字节数：23064
- 主要函数名：`calcAO`, `cosDir`, `fbm`, `getGrid`, `getTex`, `hash21`, `hash23`, `hash31`, `hm`, `mainImage`, `map`, `n2D`, `normal`, `opExtrusion`, `rayMarch`, `render`, `rot2`, `sBoxS`, `softShadow`, `tex3D`

- bufferReads: 0
- textureSamples: 1
- loops: 5
- noiseMentions: 10
- raymarchMentions: 2
- sdfMentions: 22
- lightingMentions: 17
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>1:cubemap /media/a/94284d43be78f00eb6b298e6d78656a1b34e2b91b34940d02f1ca8b22310e8a0.png<br>2:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr |

## 重写简介

2D SDF Quadtree Prisms 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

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
- thumbnail: assets/love-top-1000/000122-mltyDX-2D_SDF_Quadtree_Prisms/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/mltyDX-2D_SDF_Quadtree_Prisms.md`
- Local folder: `assets/love-top-1000/000122-mltyDX-2D_SDF_Quadtree_Prisms`
- Thumbnail: `assets/love-top-1000/000122-mltyDX-2D_SDF_Quadtree_Prisms/thumbnail.jpg`
