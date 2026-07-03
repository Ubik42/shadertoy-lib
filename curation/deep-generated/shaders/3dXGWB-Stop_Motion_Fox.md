# Stop Motion Fox

```yaml
id: 3dXGWB
name: Stop Motion Fox
author: iq
source_url: https://www.shadertoy.com/view/3dXGWB
local_folder: assets/love-top-1000/000129-3dXGWB-Stop_Motion_Fox
thumbnail: assets/love-top-1000/000129-3dXGWB-Stop_Motion_Fox/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/3dXGWB-Stop_Motion_Fox.md
```

## 视觉判断

初步视觉判断：Stop Motion Fox 主要归入 terrain-nature: 地形 / 自然景观。

原始标签包括：3d。

原始描述线索：For once, I decided to use other people's talent to mix something together quickly: * Terrain raytracer by Fizzer: [url]https://www.shadertoy.com/view/XlcBRX[/url] * Fox model by pixelmannen: [url]https://opengameart.org/content/fox-and-shiba[/url]

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：679
- GLSL 字节数：25147
- 主要函数名：`animate`, `boxIntersect`, `getVertex`, `hash1`, `height`, `intersectMesh`, `intersectShadowMesh`, `intersectTerrain`, `mainImage`, `setCamera`, `triIntersect`

- bufferReads: 1
- textureSamples: 4
- loops: 7
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>1:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

Stop Motion Fox 是一个程序化自然地形或植被场景。代码结构属于 buffer + image，主要技术线索包括 procedural noise / fbm、lighting / material shading、path tracing / ray tracing、temporal feedback / accumulation。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000129-3dXGWB-Stop_Motion_Fox/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3dXGWB-Stop_Motion_Fox.md`
- Local folder: `assets/love-top-1000/000129-3dXGWB-Stop_Motion_Fox`
- Thumbnail: `assets/love-top-1000/000129-3dXGWB-Stop_Motion_Fox/thumbnail.jpg`
