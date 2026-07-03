# Drippy Room

```yaml
id: MstGWX
name: Drippy Room
author: fizzer
source_url: https://www.shadertoy.com/view/MstGWX
local_folder: assets/love-top-1000/000118-MstGWX-Drippy_Room
thumbnail: assets/love-top-1000/000118-MstGWX-Drippy_Room/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MstGWX-Drippy_Room.md
```

## 视觉判断

初步视觉判断：Drippy Room 主要归入 water-ocean: 水体 / 海面；geometry-sdf-demo: 程序几何 / SDF 示例；architecture-city: 建筑 / 城市 / 室内。

原始标签包括：water, spotlight, box, feedback, wooden。

原始描述线索：After finding out that multipass has finally been added to Shadertoy, I just had to use it for a 3D watery effect with an interacting object. Thank you for adding multipass to Shadertoy! Now it's even more amazing than it was before. :octopusballoon:

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：162
- GLSL 字节数：5491
- 主要函数名：`box1`, `box2`, `mainImage`, `rotation2D`, `textureBox1`, `textureBox2`

- bufferReads: 0
- textureSamples: 16
- loops: 1
- noiseMentions: 0
- raymarchMentions: 1
- sdfMentions: 0
- lightingMentions: 4
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg<br>2:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>1:texture /media/a/79520a3d3a0f4d3caa440802ef4362e99d54e12b1392973e4ea321840970a88a.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Drippy Room 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、volumetric rendering、lighting / material shading、simulation / iterative state。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000118-MstGWX-Drippy_Room/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MstGWX-Drippy_Room.md`
- Local folder: `assets/love-top-1000/000118-MstGWX-Drippy_Room`
- Thumbnail: `assets/love-top-1000/000118-MstGWX-Drippy_Room/thumbnail.jpg`
