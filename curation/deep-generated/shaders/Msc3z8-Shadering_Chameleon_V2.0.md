# Shadering Chameleon V2.0

```yaml
id: Msc3z8
name: Shadering Chameleon V2.0
author: iapafoto
source_url: https://www.shadertoy.com/view/Msc3z8
local_folder: assets/love-top-1000/000126-Msc3z8-Shadering_Chameleon_V2.0
thumbnail: assets/love-top-1000/000126-Msc3z8-Shadering_Chameleon_V2.0/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Msc3z8-Shadering_Chameleon_V2.0.md
```

## 视觉判断

初步视觉判断：Shadering Chameleon V2.0 主要归入 fractal-form: 分形形体；abstract-pattern: 抽象图案 / 程序纹理；creature-character: 生物 / 角色 / 有机体；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：cute, mandelbrot, spiral, antialiasing, checkerboard, animation, edge, chameleon。

原始描述线索：Antialiasing only on edges - use 2 technics to find inner and outter edge pixels Decomment "#define SHOW_EDGES" to see where antialiasing is applied

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：492
- GLSL 字节数：15661
- 主要函数名：`body`, `calcAO`, `calcNormal`, `castRay`, `doBumpMap`, `hash`, `head`, `intersectSphere`, `isGridLine`, `mainImage`, `mandelbrot`, `map`, `min2`, `render`, `screen`, `sdCapsule`, `smin`, `softshadow`, `spiralTail`, `support`, `tex3D`, `udRoundBox`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 4
- raymarchMentions: 2
- sdfMentions: 14
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Shadering Chameleon V2.0 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000126-Msc3z8-Shadering_Chameleon_V2.0/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Msc3z8-Shadering_Chameleon_V2.0.md`
- Local folder: `assets/love-top-1000/000126-Msc3z8-Shadering_Chameleon_V2.0`
- Thumbnail: `assets/love-top-1000/000126-Msc3z8-Shadering_Chameleon_V2.0/thumbnail.jpg`
