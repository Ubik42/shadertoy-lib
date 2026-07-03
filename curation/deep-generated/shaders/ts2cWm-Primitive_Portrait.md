# Primitive Portrait

```yaml
id: ts2cWm
name: Primitive Portrait
author: yx
source_url: https://www.shadertoy.com/view/ts2cWm
local_folder: assets/love-top-1000/000140-ts2cWm-Primitive_Portrait
thumbnail: assets/love-top-1000/000140-ts2cWm-Primitive_Portrait/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/ts2cWm-Primitive_Portrait.md
```

## 视觉判断

初步视觉判断：Primitive Portrait 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；geometry-sdf-demo: 程序几何 / SDF 示例；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：exegfx。

原始描述线索：Released in the 4k Executable Graphics compo at Revision 2020. Placed 6th of 16 entries. Download the executable version here: [url]https://www.pouet.net/prod.php?which=85265[/url] Note: All comments on how to minify the shader further will be deleted.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：384
- GLSL 字节数：9100
- 主要函数名：`bokeh`, `getConeSample`, `getSampleBiased`, `hash2`, `mainImage`, `ortho`, `primTransform`, `rotate`, `scene`, `sdDodecahedron`, `sdIcosahedron`, `sdOctahedron`, `sdRect`, `sdf`, `sky`, `trace2`, `trace5`

- bufferReads: 2
- textureSamples: 2
- loops: 5
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 15
- lightingMentions: 2
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

Primitive Portrait 是一个图像后处理或屏幕滤镜效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、procedural noise / fbm、fractal iteration / folding、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-ts2cWm-Primitive_Portrait/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ts2cWm-Primitive_Portrait.md`
- Local folder: `assets/love-top-1000/000140-ts2cWm-Primitive_Portrait`
- Thumbnail: `assets/love-top-1000/000140-ts2cWm-Primitive_Portrait/thumbnail.jpg`
