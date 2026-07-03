# Creation Stone

```yaml
id: XdcyDM
name: Creation Stone
author: mmerchante
source_url: https://www.shadertoy.com/view/XdcyDM
local_folder: assets/love-top-1000/000122-XdcyDM-Creation_Stone
thumbnail: assets/love-top-1000/000122-XdcyDM-Creation_Stone/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XdcyDM-Creation_Stone.md
```

## 视觉判断

初步视觉判断：Creation Stone 主要归入 terrain-nature: 地形 / 自然景观；geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：raymarching, terrain, snow, rock, density, crystal, jewelry。

原始描述线索：Reference: a jewelry piece I found online. Pretty hard to get right, unfortunately :(

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：434
- GLSL 字节数：10769
- 主要函数名：`Render`, `curv`, `density`, `dot2`, `hash13`, `hash33`, `mainImage`, `sdf`, `sdfNormal`, `terrain`, `triplanar`, `worley`

- bufferReads: 0
- textureSamples: 8
- loops: 5
- noiseMentions: 0
- raymarchMentions: 2
- sdfMentions: 23
- lightingMentions: 14
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap /media/a/0681c014f6c88c356cf9c0394ffe015acc94ec1474924855f45d22c3e70b5785.png<br>1:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png<br>2:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg | 0:4dXGR8 |

## 重写简介

Creation Stone 是一个程序化自然地形或植被场景。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、volumetric rendering、lighting / material shading。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-XdcyDM-Creation_Stone/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XdcyDM-Creation_Stone.md`
- Local folder: `assets/love-top-1000/000122-XdcyDM-Creation_Stone`
- Thumbnail: `assets/love-top-1000/000122-XdcyDM-Creation_Stone/thumbnail.jpg`
