# Pistons with Motion Blur

```yaml
id: 7lsGRf
name: Pistons with Motion Blur
author: bad_dreams_
source_url: https://www.shadertoy.com/view/7lsGRf
local_folder: assets/love-top-1000/000115-7lsGRf-Pistons_with_Motion_Blur
thumbnail: assets/love-top-1000/000115-7lsGRf-Pistons_with_Motion_Blur/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/7lsGRf-Pistons_with_Motion_Blur.md
```

## 视觉判断

初步视觉判断：Pistons with Motion Blur 主要归入 abstract-pattern: 抽象图案 / 程序纹理；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：sound, motionblur, piston。

原始描述线索：Click and drag to rotate the scene. It's fun to pause the animation and rotate around the motion blur in 3d.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + sound + common，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：416
- GLSL 字节数：14037
- 主要函数名：`bluenoise`, `boxDistance`, `boxIntersect`, `cameraRay`, `coordToUv`, `cylinderDistance`, `erot`, `getCamAngle`, `hash11`, `hash31`, `hejl`, `mainImage`, `mainSound`, `opSmoothIntersection`, `opSmoothSubtraction`, `opSmoothUnion`, `partDistance`, `rotate`, `roundConeDistance`, `sceneColor`, `sceneDistance`, `sceneNormal`, `sceneOcclusion`, `segmentDistance`, `skyColor`, `smoothCylinderDistance`, `temporalSample`

- bufferReads: 0
- textureSamples: 2
- loops: 5
- noiseMentions: 5
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 9
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap /media/a/793a105653fbdadabdc1325ca08675e1ce48ae5f12e37973829c87bea4be3232.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | - |
| Common | common | `common.glsl` | - | - |

## 重写简介

Pistons with Motion Blur 是一个图像后处理或屏幕滤镜效果。代码结构属于 image + sound + common，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lighting / material shading、path tracing / ray tracing。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-7lsGRf-Pistons_with_Motion_Blur/thumbnail.jpg
- contains sound pass; visual-only renderer will not fully validate it

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/7lsGRf-Pistons_with_Motion_Blur.md`
- Local folder: `assets/love-top-1000/000115-7lsGRf-Pistons_with_Motion_Blur`
- Thumbnail: `assets/love-top-1000/000115-7lsGRf-Pistons_with_Motion_Blur/thumbnail.jpg`
