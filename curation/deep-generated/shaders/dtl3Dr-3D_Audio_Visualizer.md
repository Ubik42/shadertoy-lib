# 3D Audio Visualizer

```yaml
id: dtl3Dr
name: 3D Audio Visualizer
author: kishimisu
source_url: https://www.shadertoy.com/view/dtl3Dr
local_folder: assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer
thumbnail: assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/dtl3Dr-3D_Audio_Visualizer.md
```

## 视觉判断

初步视觉判断：3D Audio Visualizer 主要归入 fire-energy: 火焰 / 能量 / 发光体；ui-text-game: 文字 / UI / 游戏；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：raymarching, sound, interactive, music, pixel, light, bloom, visual, live, neon。

原始描述线索：Continuation of my attemps to extract audio features from a song

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。

- GLSL 行数：81
- GLSL 字节数：2674
- 主要函数名：`getPitch`, `getVol`, `hash13`, `logisticAmp`, `mainImage`, `sdBox`

- bufferReads: 1
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 3
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/blazerjacket/blazerjacket-x-neogarde-freedom-or-death | 0:4dfGRr |

## 重写简介

3D Audio Visualizer 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、temporal feedback / accumulation。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dtl3Dr-3D_Audio_Visualizer.md`
- Local folder: `assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer`
- Thumbnail: `assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer/thumbnail.jpg`
