# Bubble Buckey Balls

```yaml
id: lslSRf
name: Bubble Buckey Balls
author: mplanck
source_url: https://www.shadertoy.com/view/lslSRf
local_folder: assets/love-top-1000/000125-lslSRf-Bubble_Buckey_Balls
thumbnail: assets/love-top-1000/000125-lslSRf-Bubble_Buckey_Balls/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lslSRf-Bubble_Buckey_Balls.md
```

## 视觉判断

初步视觉判断：Bubble Buckey Balls 主要归入 uncategorized: 未归类视觉效果。

原始标签包括：distancemarching, buckey, plausibleshading。

原始描述线索：Smells like bubble gum. In need of some optimization...

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：609
- GLSL 字节数：18389
- 主要函数名：`animateGlobals`, `buckeyballsobj`, `calcAO`, `calcNormal`, `calcSoftShadow`, `cartesianToPolar`, `chamberobj`, `distmarch`, `integrateDirLight`, `integrateEnvLight`, `mainImage`, `material`, `mergeobjs`, `pow5`, `rotateAroundXAxis`, `rotateAroundYAxis`, `sampleEnvLight`, `scenedf`, `segmentdf`, `shadeSurface`, `spheredf`

- bufferReads: 0
- textureSamples: 2
- loops: 3
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 24
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
|  | image | `image.glsl` | 0:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>1:cubemap /media/a/793a105653fbdadabdc1325ca08675e1ce48ae5f12e37973829c87bea4be3232.png | - |

## 重写简介

Bubble Buckey Balls 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、volumetric rendering、lighting / material shading。它还会采样 cubemap 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-lslSRf-Bubble_Buckey_Balls/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lslSRf-Bubble_Buckey_Balls.md`
- Local folder: `assets/love-top-1000/000125-lslSRf-Bubble_Buckey_Balls`
- Thumbnail: `assets/love-top-1000/000125-lslSRf-Bubble_Buckey_Balls/thumbnail.jpg`
