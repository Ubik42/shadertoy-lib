# Extruded Bauhaus Truchet Pattern

```yaml
id: dl2fzz
name: Extruded Bauhaus Truchet Pattern
author: Shane
source_url: https://www.shadertoy.com/view/dl2fzz
local_folder: assets/love-top-1000/000135-dl2fzz-Extruded_Bauhaus_Truchet_Pattern
thumbnail: assets/love-top-1000/000135-dl2fzz-Extruded_Bauhaus_Truchet_Pattern/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md
```

## 视觉判断

初步视觉判断：Extruded Bauhaus Truchet Pattern 主要归入 abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：raymarch, truchet, brdf, cook, torrance, traversal, bdrf, bauhaus。

原始描述线索：An extruded Bauhaus Truchet pattern with a simplistic Cook-Torrance diffuse and specular lighting scheme applied to give the vague appearance of hard ceramic and metal tiles.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；height-field: height-field / terrain tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：962
- GLSL 字节数：31424
- 主要函数名：`BRDF`, `D_GGX`, `DpthFld`, `G1_GGX_Schlick`, `G_Smith`, `calcAO`, `hash21`, `hash23`, `hm3`, `m`, `mainImage`, `nr`, `opExtrusion`, `rot2`, `softShadow`, `tex3D`, `tr`

- bufferReads: 0
- textureSamples: 3
- loops: 5
- noiseMentions: 5
- raymarchMentions: 1
- sdfMentions: 3
- lightingMentions: 32
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>2:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Extruded Bauhaus Truchet Pattern 是一个以程序几何为核心的三维 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、height-field / terrain tracing、fractal iteration / folding。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000135-dl2fzz-Extruded_Bauhaus_Truchet_Pattern/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md`
- Local folder: `assets/love-top-1000/000135-dl2fzz-Extruded_Bauhaus_Truchet_Pattern`
- Thumbnail: `assets/love-top-1000/000135-dl2fzz-Extruded_Bauhaus_Truchet_Pattern/thumbnail.jpg`
