# [SH18] BabyToy

```yaml
id: lldyWn
name: [SH18] BabyToy
author: BigWIngs
source_url: https://www.shadertoy.com/view/lldyWn
local_folder: assets/love-top-1000/000151-lldyWn-_SH18_BabyToy
thumbnail: assets/love-top-1000/000151-lldyWn-_SH18_BabyToy/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lldyWn-_SH18_BabyToy.md
```

## 视觉判断

初步视觉判断：[SH18] BabyToy 主要归入 abstract-pattern: 抽象图案 / 程序纹理；creature-character: 生物 / 角色 / 有机体。

原始标签包括：baby, human, boy, sh18, fetus, womb。

原始描述线索：My entry for the 2018 ShaderToy competition. Mouse X&Y = rotate & light See comments for details.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：650
- GLSL 字节数：19398
- 主要函数名：`Background`, `Capsule`, `GetNormal`, `GetRay`, `LayerNoise`, `LayerNoise3`, `Map`, `N2`, `N23`, `RaySphere`, `Render`, `SmoothNoise`, `SmoothNoise3`, `ToeCaps`, `calcAO`, `dBody`, `dCord`, `dEllipsoid`, `dFoot`, `dHand`, `dHead`, `mainImage`, `sdCapsule`, `sdCylinder`, `sdTorus`, `smin`

- bufferReads: 0
- textureSamples: 2
- loops: 3
- noiseMentions: 3
- raymarchMentions: 4
- sdfMentions: 19
- lightingMentions: 9
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>2:musicstream https://soundcloud.com/thyveils/mountain-and-cloud | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

[SH18] BabyToy 是一个以程序几何为核心的三维 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000151-lldyWn-_SH18_BabyToy/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lldyWn-_SH18_BabyToy.md`
- Local folder: `assets/love-top-1000/000151-lldyWn-_SH18_BabyToy`
- Thumbnail: `assets/love-top-1000/000151-lldyWn-_SH18_BabyToy/thumbnail.jpg`
