# My First Shader Sound

```yaml
id: MtGSWc
name: My First Shader Sound
author: keim
source_url: https://www.shadertoy.com/view/MtGSWc
local_folder: assets/love-top-1000/000117-MtGSWc-My_First_Shader_Sound
thumbnail: assets/love-top-1000/000117-MtGSWc-My_First_Shader_Sound/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MtGSWc-My_First_Shader_Sound.md
```

## 视觉判断

初步视觉判断：My First Shader Sound 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：sound。

原始描述线索：GPGPU sound test

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + sound，复杂度为 high。

主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。

- GLSL 行数：301
- GLSL 字节数：7724
- 主要函数名：`_lit`, `_mat3`, `_pos`, `_rgb`, `_sMat`, `adsr`, `bd`, `bs`, `calcNormal`, `cym`, `fBox`, `fHex`, `fPlane`, `gamma`, `gi`, `hh`, `lighting`, `mainImage`, `mainSound`, `n2f`, `noiz`, `pd`, `render`, `repXZ`, `rev`, `rr`, `sn`, `sq`, `ss`, `ssaw`, `ssin`

- bufferReads: 0
- textureSamples: 0
- loops: 3
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 8
- lightingMentions: 3
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | 0:XsfGRr |

## 重写简介

My First Shader Sound 是一个My First Shader Sound 相关的程序视觉效果。代码结构属于 image + sound，主要技术线索包括 lighting / material shading、path tracing / ray tracing、postprocess / screen filter、audio / sound reactive。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000117-MtGSWc-My_First_Shader_Sound/thumbnail.jpg
- no external media dependency detected
- contains sound pass; visual-only renderer will not fully validate it

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MtGSWc-My_First_Shader_Sound.md`
- Local folder: `assets/love-top-1000/000117-MtGSWc-My_First_Shader_Sound`
- Thumbnail: `assets/love-top-1000/000117-MtGSWc-My_First_Shader_Sound/thumbnail.jpg`
