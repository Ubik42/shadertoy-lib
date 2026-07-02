# 2D Vector Graphics Library

```yaml
id: lslXW8
name: 2D Vector Graphics Library
author: paniq
source_url: https://www.shadertoy.com/view/lslXW8
local_folder: assets/love-top-1000/000150-lslXW8-2D_Vector_Graphics_Library
thumbnail: assets/love-top-1000/000150-lslXW8-2D_Vector_Graphics_Library/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lslXW8-2D_Vector_Graphics_Library.md
```

## 视觉判断

初步视觉判断：2D Vector Graphics Library 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：2d, vector, library, graphics。

原始描述线索：anti-aliased 2D shape drawing lib inspired by the Cairo API, with documented interface & example (see paint())

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + common，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：1091
- GLSL 字节数：29125
- 主要函数名：`add_clip`, `add_field`, `bezier`, `bezier_sign`, `bezier_solve`, `blit`, `calc_aa_blur`, `circle`, `circle_px`, `clear`, `close_path`, `curve_to`, `debug_clip_gradient`, `debug_gradient`, `depth_test`, `det`, `dot2`, `ellipse`, `fill`, `fill_preserve`, `get_gradient_eps`, `get_origin`, `get_query`, `graph`, `grid`, `hsl`, `hue`, `identity_matrix`, `in_fill`, `in_stroke`, `init`, `length2`, `letter`, `line_to`, `main`, `mainImage`, `mat2x3_invert`, `min_uniform_scale`, `move_to`, `myf`, `myf2`, `new_path`, `paint`, `premultiply_alpha`, `rectangle`, `restore`, `rings`, `rotate`

- bufferReads: 0
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 4
- lightingMentions: 0
- derivativeMentions: 5

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/10eb4fe0ac8a7dc348a2cc282ca5df1759ab8bf680117e4047728100969e7b43.jpg<br>1:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png | - |
| Common | common | `common.glsl` | - | - |

## 重写简介

2D Vector Graphics Library 是一个以程序几何为核心的三维 shader。代码结构属于 image + common，主要技术线索包括 SDF / distance field、lighting / material shading、postprocess / screen filter、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000150-lslXW8-2D_Vector_Graphics_Library/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lslXW8-2D_Vector_Graphics_Library.md`
- Local folder: `assets/love-top-1000/000150-lslXW8-2D_Vector_Graphics_Library`
- Thumbnail: `assets/love-top-1000/000150-lslXW8-2D_Vector_Graphics_Library/thumbnail.jpg`
