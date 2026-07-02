# Alien cocoons

```yaml
id: MsdGz2
name: Alien cocoons
author: XT95
source_url: https://www.shadertoy.com/view/MsdGz2
local_folder: assets/love-top-1000/000149-MsdGz2-Alien_cocoons
thumbnail: assets/love-top-1000/000149-MsdGz2-Alien_cocoons/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MsdGz2-Alien_cocoons.md
```

## 视觉判断

初步视觉判断：Alien cocoons 主要归入 water-ocean: 水体 / 海面；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：sss, scattering, translucency, subsurface。

原始描述线索：Trying to implement "Approximating Translucency for a Fast, Cheap and Convincing Subsurface Scattering Look" by Colin BarrÃ© Brisebois!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：251
- GLSL 字节数：7398
- 主要函数名：`ambientOcclusion`, `hash`, `lookat`, `mainImage`, `map`, `noise`, `normal`, `randomHemisphereDir`, `randomSphereDir`, `raymarche`, `rotate`, `shade`, `skyColor`, `smin`, `thickness`

- bufferReads: 0
- textureSamples: 6
- loops: 3
- noiseMentions: 8
- raymarchMentions: 0
- sdfMentions: 8
- lightingMentions: 6
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png<br>1:musicstream https://soundcloud.com/pandadubarchives/2007-2008-panda-dub-02 | 0:4dfGRr |

## 重写简介

Alien cocoons 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 musicstream、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000149-MsdGz2-Alien_cocoons/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MsdGz2-Alien_cocoons.md`
- Local folder: `assets/love-top-1000/000149-MsdGz2-Alien_cocoons`
- Thumbnail: `assets/love-top-1000/000149-MsdGz2-Alien_cocoons/thumbnail.jpg`
