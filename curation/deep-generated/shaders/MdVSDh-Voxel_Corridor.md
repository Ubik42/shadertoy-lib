# Voxel Corridor

```yaml
id: MdVSDh
name: Voxel Corridor
author: Shane
source_url: https://www.shadertoy.com/view/MdVSDh
local_folder: assets/love-top-1000/000132-MdVSDh-Voxel_Corridor
thumbnail: assets/love-top-1000/000132-MdVSDh-Voxel_Corridor/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MdVSDh-Voxel_Corridor.md
```

## 视觉判断

初步视觉判断：Voxel Corridor 主要归入 architecture-city: 建筑 / 城市 / 室内。

原始标签包括：tunnel, raymarch, voxel, brick, corridor, passage。

原始描述线索：Utilizing fb39ca4's, IQ's, Reinder's, etc, voxel code to produce a very simple block work corridor.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；voronoi-cellular: Voronoi / cellular；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：441
- GLSL 字节数：14612
- 主要函数名：`brick`, `brickMorter`, `brickShade`, `bumpSurf3D`, `calcVoxAO`, `doBumpMap`, `mainImage`, `map`, `path`, `rot2`, `tex3D`, `voxShadow`, `voxelAO`, `voxelTrace`

- bufferReads: 0
- textureSamples: 0
- loops: 2
- noiseMentions: 1
- raymarchMentions: 1
- sdfMentions: 14
- lightingMentions: 20
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg | 0:4dfGRr |

## 重写简介

Voxel Corridor 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、Voronoi / cellular、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000132-MdVSDh-Voxel_Corridor/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MdVSDh-Voxel_Corridor.md`
- Local folder: `assets/love-top-1000/000132-MdVSDh-Voxel_Corridor`
- Thumbnail: `assets/love-top-1000/000132-MdVSDh-Voxel_Corridor/thumbnail.jpg`
