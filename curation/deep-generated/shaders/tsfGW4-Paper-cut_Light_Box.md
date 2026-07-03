# Paper-cut Light Box

```yaml
id: tsfGW4
name: Paper-cut Light Box
author: morimea
source_url: https://www.shadertoy.com/view/tsfGW4
local_folder: assets/love-top-1000/000116-tsfGW4-Paper-cut_Light_Box
thumbnail: assets/love-top-1000/000116-tsfGW4-Paper-cut_Light_Box/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/tsfGW4-Paper-cut_Light_Box.md
```

## 视觉判断

初步视觉判断：Paper-cut Light Box 主要归入 terrain-nature: 地形 / 自然景观；geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：intersection。

原始描述线索：saw it on youtube three Buffers (B C D) to make it compile fast on Angle :) all layers in single shader 2d [url]https://www.shadertoy.com/view/3dl3Dn[/url]

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：1482
- GLSL 字节数：43282
- 主要函数名：`AddBranch`, `CalcNumSegments`, `Cursor`, `DistToLine`, `DrawSegment`, `Factorial`, `GroundIntersectMin`, `LineTaper`, `Noise`, `ParallelogramIntersect`, `ParallelogramIntersectMin`, `PlaneIntersect`, `Push`, `Rotate`, `Sharpen`, `StepValue`, `Tree`, `anim_col`, `anim_col2`, `anim_col3`, `bborders`, `bborders2`, `bluenoise`, `calcColorg`, `calcColorg1`, `calcColorg2`, `calcColortb`, `calcColortx`, `calcFinalColor`, `gen_grass`, `getUV`, `grass`, `hash11`, `init_globals`, `layer1`, `layer10`, `layer11`, `layer12`, `layer2`, `layer3`, `layer4`, `layer5`, `layer6`, `layer7`, `layer8`, `layer9`, `mainImage`, `main_c`

- bufferReads: 14
- textureSamples: 24
- loops: 16
- noiseMentions: 4
- raymarchMentions: 2
- sdfMentions: 28
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg<br>0:buffer /media/previz/buffer01.png<br>1:buffer /media/previz/buffer02.png<br>2:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer02.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png<br>3:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:XdfGR8 |

## 重写简介

Paper-cut Light Box 是一个程序化自然地形或植被场景。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-tsfGW4-Paper-cut_Light_Box/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tsfGW4-Paper-cut_Light_Box.md`
- Local folder: `assets/love-top-1000/000116-tsfGW4-Paper-cut_Light_Box`
- Thumbnail: `assets/love-top-1000/000116-tsfGW4-Paper-cut_Light_Box/thumbnail.jpg`
