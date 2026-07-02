# [SH17C] Let's Make A Ray Marcher

```yaml
id: MdBfRK
name: [SH17C] Let's Make A Ray Marcher
author: TekF
source_url: https://www.shadertoy.com/view/MdBfRK
local_folder: assets/love-top-1000/000148-MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher
thumbnail: assets/love-top-1000/000148-MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md
```

## 视觉判断

初步视觉判断：[SH17C] Let's Make A Ray Marcher 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例；ui-text-game: 文字 / UI / 游戏。

原始标签包括：raymarching, tutorial, text。

原始描述线索：A guide to writing a ray marcher. Aimed at people who have done a little programming, and want to learn how to draw 3D scenes in Shadertoy. You interact with the tutorial by writing code in ShaderToy's editor.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；texture-sampling: texture / media sampling。

- GLSL 行数：765
- GLSL 字节数：40110
- 主要函数名：`Button`, `Circle`, `Hash`, `Line`, `PrintCharacterInternal`, `RayLaunchDiagram`, `Rotate`, `Scene`, `ShadowMarch`, `Sphere`, `SphereMarchDiagram`, `Superellipsoid`, `WallOfText`, `_mainImage`, `mainImage`

- bufferReads: 6
- textureSamples: 2
- loops: 4
- noiseMentions: 3
- raymarchMentions: 0
- sdfMentions: 5
- lightingMentions: 10
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

[SH17C] Let's Make A Ray Marcher 是一个文字、UI 或交互游戏类 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000148-MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md`
- Local folder: `assets/love-top-1000/000148-MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher`
- Thumbnail: `assets/love-top-1000/000148-MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher/thumbnail.jpg`
