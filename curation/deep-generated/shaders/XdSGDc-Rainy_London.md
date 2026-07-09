# Rainy London

```yaml
id: XdSGDc
name: Rainy London
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/XdSGDc
local_folder: assets/love-top-1000/000124-XdSGDc-Rainy_London
thumbnail: assets/love-top-1000/000124-XdSGDc-Rainy_London/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/XdSGDc-Rainy_London.md
```

## 视觉判断

初步视觉判断：Rainy London 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：3d, raymarch, rain, rainylondon, soundcloud, raining。

原始描述线索：Thanks to P_Malin for doing the model locations. I've re-used quite a lot of that code to start this, and added some furniture. Uses rain sheets that catch the light sources, note the orange rain when near the bollard. Plus distance blurring of texture.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：356
- GLSL 字节数：11102
- 主要函数名：`GetCameraRay`, `GetCameraRayLookat`, `GetDistanceBox`, `Hash`, `MapToScene`, `Noise`, `Normal`, `Raymarch`, `Render`, `RotateY`, `RoundBox`, `mainImage`, `sMin`

- bufferReads: 0
- textureSamples: 6
- loops: 6
- noiseMentions: 10
- raymarchMentions: 3
- sdfMentions: 0
- lightingMentions: 11
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/8de3a3924cb95bd0e95a443fff0326c869f9d4979cd1d5b6e94e2a01f5be53e9.jpg<br>3:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>1:musicstream https://soundcloud.com/j_lofi/rainy-night-in-london | 0:4dfGRr |

## 重写简介

Rainy London 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lighting / material shading、temporal feedback / accumulation。它还会采样 musicstream、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000124-XdSGDc-Rainy_London/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的雨夜伦敦街景，不是太空或星云类效果。核心由 SDF/raymarch 城市模型、投影纹理、湿地反射、雨幕和多光源叠加组成。
- 关键实现：`MapToScene` 用 floor、建筑圆弧、bollard、fence、cab、bus、bus shelter、railings、pavement 等 SDF/box 组合出街道模型；`Raymarch` 最多 50 步求交，`Normal` 用中心差分估算法线，`Render` 做基于视角投影的 3x3 纹理模糊和 11 个灯光贡献。
- 雨与反射：命中地面且法线朝上时会反射二次 raymarch，并用 `Noise` 扰动反射方向模拟湿路面；随后沿原始视线叠加 12 层 rain sheets，使用噪声纹理生成雨丝，并让雨幕拾取路灯、车灯、Underground 标志和 bollard 附近的彩色光。
- 资源与预览：Image pass 需要两张纹理和一个 SoundCloud `musicstream`。源码没有把 musicstream 纳入主要视觉公式，雨声更像背景音；当前本地预览如果缺音频，仍可分析雨幕、灯光和反射主体。
- 学习价值：适合作为“低多边形城市 SDF + 纹理投影 + 雨幕光照”的案例。后续做雨夜街道、车灯湿路、城市橱窗反射时优先索引。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XdSGDc-Rainy_London.md`
- Local folder: `assets/love-top-1000/000124-XdSGDc-Rainy_London`
- Thumbnail: `assets/love-top-1000/000124-XdSGDc-Rainy_London/thumbnail.jpg`

## 质量审计记录

审计结论：这是单 pass 雨夜伦敦街景案例，应放在 composition.large-scene-organization / rainy urban SDF scene 节点。机器初稿中的太空/云/抽象分类应被覆盖；核心是 SDF 城市模型、纹理投影、湿地二次反射、雨幕拾光和多光源叠加。

教学拆解应按场景层级讲：`MapToScene()` 用 box/round box 和若干对象函数组合 pavement、bollard、fence、cab、bus、bus shelter、railings 等街道模型；`Raymarch()` 找首交，`Render()` 使用视角投影 3x3 纹理模糊给墙面/地面补细节，并累积 11 个路灯/车灯贡献。地面朝上时会发二次 raymarch 反射，并用噪声扰动方向模拟湿路面；随后沿视线叠 12 层 rain sheets，让雨丝拾取路灯、车灯、Underground 标志和 bollard 的彩色光。

质量边界：musicstream 更像雨声背景，不是主要视觉驱动；模型和家具高度手写。手册中应把它作为“雨夜城市氛围如何由反射、雨幕和局部灯光组成”的案例。
