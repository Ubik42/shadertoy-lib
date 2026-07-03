# Rubik's Ball

```yaml
id: tslfWs
name: Rubik's Ball
author: tdhooper
source_url: https://www.shadertoy.com/view/tslfWs
local_folder: assets/love-top-1000/000136-tslfWs-Rubik_s_Ball
thumbnail: assets/love-top-1000/000136-tslfWs-Rubik_s_Ball/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/tslfWs-Rubik_s_Ball.md
```

## 视觉判断

初步视觉判断：Rubik's Ball 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：sound, animation, momentum, rubiks。

原始描述线索：Looping sequence of moves on a 2x2 Rubik's cube, with some follow through animation and sound. I've jumbled the parts so it looks a little more interesting. Uncomment '#define AA' if it's running slow

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + common + sound，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。

- GLSL 行数：528
- GLSL 字节数：13119
- 主要函数名：`almostIdentity`, `applyMomentum`, `applyMove`, `calcLookAtMatrix`, `calcNormal`, `circularOut`, `erot`, `fBox`, `iSphere`, `mainImage`, `mainSound`, `map`, `mapBox`, `momentum`, `momentumLoop`, `pR`, `pal`, `q_conj`, `q_slerp`, `qmul`, `rand`, `range`, `render`, `rotate_angle_axis`, `rotate_vector`, `smax`, `smin`, `softshadow`, `spectrum`, `srand`, `vmax`, `vmin`, `vmul`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 0
- raymarchMentions: 1
- sdfMentions: 3
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Sound | sound | `sound.glsl` | - | - |

## 重写简介

Rubik's Ball 是一个以程序几何为核心的三维 shader。代码结构属于 image + common + sound，主要技术线索包括 raymarching / sphere tracing、volumetric rendering、lighting / material shading、temporal feedback / accumulation。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000136-tslfWs-Rubik_s_Ball/thumbnail.jpg
- no external media dependency detected
- contains sound pass; visual-only renderer will not fully validate it

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tslfWs-Rubik_s_Ball.md`
- Local folder: `assets/love-top-1000/000136-tslfWs-Rubik_s_Ball`
- Thumbnail: `assets/love-top-1000/000136-tslfWs-Rubik_s_Ball/thumbnail.jpg`
