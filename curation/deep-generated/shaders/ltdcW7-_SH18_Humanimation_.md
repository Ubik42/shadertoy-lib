# [SH18]  Humanimation 

```yaml
id: ltdcW7
name: [SH18]  Humanimation 
author: pellicus
source_url: https://www.shadertoy.com/view/ltdcW7
local_folder: assets/love-top-1000/000122-ltdcW7-_SH18_Humanimation_
thumbnail: assets/love-top-1000/000122-ltdcW7-_SH18_Humanimation_/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/ltdcW7-_SH18_Humanimation_.md
```

## 视觉判断

初步视觉判断：[SH18]  Humanimation  主要归入 abstract-pattern: 抽象图案 / 程序纹理；fire-energy: 火焰 / 能量 / 发光体；architecture-city: 建筑 / 城市 / 室内；creature-character: 生物 / 角色 / 有机体。

原始标签包括：disco, human, mocap, sh18, mixamo, samba。

原始描述线索：Imho, the animation is what defines a human-like thing :D. a mixamo anim exported to code :D. I was in holydays during all the time of the compo... too many ideas, too few minutes per day.. but thanks to my wife and my daughters i did somehitng! :D

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1304
- GLSL 字节数：50820
- 主要函数名：`AO`, `BleepyBlocks`, `Circle`, `EvaluateMaterials`, `GetNormal`, `LittleBloom`, `LittleGlow`, `RadialBlur`, `Raymarcher`, `SetCamera`, `TraceScene`, `UpdateCamera`, `bituni`, `cos01`, `dec`, `faceted_normal`, `getUV`, `hash`, `hueGradient`, `lOff`, `mainImage`, `oB`, `oB2`, `oMix`, `oS`, `oU`, `pins`, `plasma`, `plasma_noise3`, `qu`, `quickblur`, `quickblur_sample`, `rAABB`, `rSphere`, `sdCap`, `sdCap2`, `sdCap2Original`, `sdFat`, `sdHuman`, `sdRoom`, `sdScene`, `sdSph`, `sdTrail`, `smin`, `softshadow`

- bufferReads: 4
- textureSamples: 28
- loops: 8
- noiseMentions: 7
- raymarchMentions: 0
- sdfMentions: 49
- lightingMentions: 1
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 1:texture /media/a/85a6d68622b36995ccb98a89bbb119edf167c914660e4450d313de049320005c.png<br>2:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png<br>0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

## 重写简介

[SH18]  Humanimation  是一个火焰、能量或发光体效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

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
- thumbnail: assets/love-top-1000/000122-ltdcW7-_SH18_Humanimation_/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ltdcW7-_SH18_Humanimation_.md`
- Local folder: `assets/love-top-1000/000122-ltdcW7-_SH18_Humanimation_`
- Thumbnail: `assets/love-top-1000/000122-ltdcW7-_SH18_Humanimation_/thumbnail.jpg`
