# Area lights

```yaml
id: ldfGWs
name: Area lights
author: ben
source_url: https://www.shadertoy.com/view/ldfGWs
local_folder: assets/love-top-1000/000115-ldfGWs-Area_lights
thumbnail: assets/love-top-1000/000115-ldfGWs-Area_lights/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/ldfGWs-Area_lights.md
```

## 视觉判断

初步视觉判断：Area lights 主要归入 geometry-sdf-demo: 程序几何 / SDF 示例。

原始标签包括：lighting。

原始描述线索：my first shader. yay! I have no idea what I'm doing. yaaay! area lights with glossy reflections and approximate energy conservation from Brian Karis's Siggraph talk. I'm not sure I've done the tube correctly. or the sphere. or anything else.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 low。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。

- GLSL 行数：275
- GLSL 字节数：7828
- 主要函数名：`areaLights`, `calcNormal`, `castRay`, `fresSchlickSmith`, `mainImage`, `map`, `render`, `rotPitch`, `rotYaw`, `specTrowbridgeReitz`, `sphereLight`, `tubeLight`, `updateLights`, `visSchlickSmithMod`

- bufferReads: 0
- textureSamples: 6
- loops: 1
- noiseMentions: 5
- raymarchMentions: 2
- sdfMentions: 6
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg<br>1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | - |

## 重写简介

Area lights 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-ldfGWs-Area_lights/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ldfGWs-Area_lights.md`
- Local folder: `assets/love-top-1000/000115-ldfGWs-Area_lights`
- Thumbnail: `assets/love-top-1000/000115-ldfGWs-Area_lights/thumbnail.jpg`
