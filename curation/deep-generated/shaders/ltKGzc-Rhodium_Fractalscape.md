# Rhodium Fractalscape

```yaml
id: ltKGzc
name: Rhodium Fractalscape
author: Virgill
source_url: https://www.shadertoy.com/view/ltKGzc
local_folder: assets/love-top-1000/000143-ltKGzc-Rhodium_Fractalscape
thumbnail: assets/love-top-1000/000143-ltKGzc-Rhodium_Fractalscape/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/ltKGzc-Rhodium_Fractalscape.md
```

## 视觉判断

初步视觉判断：Rhodium Fractalscape 主要归入 fractal-form: 分形形体；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：demoscene, dof, spheretracing, kifs, colorsplit, crystal。

原始描述线索：Fractalscape effect from Rhodium 4k Intro 4kb executable: http://www.pouet.net/prod.php?which=68239 https://www.youtube.com/watch?v=YK7fbtQw3ZU

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：266
- GLSL 字节数：6916
- 主要函数名：`calcNormal`, `castRayx`, `dof`, `kifs`, `mainImage`, `map`, `noise`, `pR`, `refr`, `softshadow`

- bufferReads: 0
- textureSamples: 1
- loops: 6
- noiseMentions: 5
- raymarchMentions: 0
- sdfMentions: 11
- lightingMentions: 4
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:musicstream https://soundcloud.com/virgill/4klang-rhodium | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

## 重写简介

Rhodium Fractalscape 是一个分形结构或迭代形体效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、fractal iteration / folding、volumetric rendering。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000143-ltKGzc-Rhodium_Fractalscape/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

- 复查日期：2026-07-03
- 复查结论：这是一个 4k intro 风格的 KIFS crystal/fractalscape。核心视觉不依赖外部模型，主要由 Buffer A 里的 `kifs()`、`map()`、`castRayx()`、`calcNormal()`、`softshadow()` 和 `refr()` 生成，Image pass 再做 DOF 和开合式遮罩。
- Pass 分工：Buffer A 负责分形距离场、内外 sphere tracing、软阴影、彩色折射和体积雾强度，并把景深半径写进 alpha；Image pass 用 Dave Hoskins 风格的 80 次旋转采样 `dof()` 读取 Buffer A，叠加节奏化开合遮罩。
- 预览缺口：metadata 里有 SoundCloud `musicstream` 输入，因此进入 missing-media 队列；但本地源码中 Image/Buffer A 的主路径没有实际采样 `iChannel1`，缺音乐更像演示同步缺口，不是几何/材质渲染的硬依赖。
- 可复用价值：适合作为“少 pass 分形 + chromatic refraction + DOF 后处理”的紧凑参考。AI 复用时可先保留 KIFS 折叠和三通道折射，再把 DOF、开场遮罩、音乐同步做成可选后处理层。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ltKGzc-Rhodium_Fractalscape.md`
- Local folder: `assets/love-top-1000/000143-ltKGzc-Rhodium_Fractalscape`
- Thumbnail: `assets/love-top-1000/000143-ltKGzc-Rhodium_Fractalscape/thumbnail.jpg`
