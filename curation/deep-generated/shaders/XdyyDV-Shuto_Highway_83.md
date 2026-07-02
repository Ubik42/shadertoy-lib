# Shuto Highway 83

```yaml
id: XdyyDV
name: Shuto Highway 83
author: blackjero
source_url: https://www.shadertoy.com/view/XdyyDV
local_folder: assets/love-top-1000/000151-XdyyDV-Shuto_Highway_83
thumbnail: assets/love-top-1000/000151-XdyyDV-Shuto_Highway_83/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XdyyDV-Shuto_Highway_83.md
```

## 视觉判断

初步视觉判断：Shuto Highway 83 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；abstract-pattern: 抽象图案 / 程序纹理；architecture-city: 建筑 / 城市 / 室内；creature-character: 生物 / 角色 / 有机体。

原始标签包括：sky, city, japan, highway, airliners, squids, atm, cineshader。

原始描述线索：An attempt at a city shader. Mouse to look around, 7 cameras, a bit more than a couple of minutes. The roof top coffee break (?) camera has a special look down camera control when standing next to the roof border.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：2686
- GLSL 字节数：120035
- 主要函数名：`D_GGX`, `F_none`, `F_schlick`, `G_kelemen`, `add_light_contrib`, `argminv`, `biexp2`, `bound_Split4b_xxx`, `bound_Split4b_xxy`, `bound_Split4b_xyx`, `bound_Split4b_xyy`, `calc_angle`, `catmullrom`, `contrast`, `cosbump`, `crochet`, `curved_max_vfunc_hard_bevel`, `curved_max_vfunc_round_bevel`, `curved_max_vfunc_weld_quadric`, `dda_point`, `dda_step_infinite`, `dda_step_segment`, `exp_bell`, `exp_decay`, `fbm`, `fold`, `fractions`, `g2l`, `gamma_correction`, `gamma_correction_itu`, `getCamera`, `getLogSpiralCameraFlyPos`, `getRoofLocalX`, `getRoofLocalY`, `getRoofTopCoffeeBreakCameraPos`, `getStraightFlightCameraPos`, `get_airliner`, `get_building_palette`, `get_sky`, `hard_waves`, `hash11`, `hash22_`, `hash24_`, `hash32`, `hash42_`, `hash44_`, `heart`, `heart_grid`

- bufferReads: 0
- textureSamples: 1
- loops: 10
- noiseMentions: 9
- raymarchMentions: 7
- sdfMentions: 10
- lightingMentions: 30
- derivativeMentions: 14

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Shuto Highway 83 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、height-field / terrain tracing、procedural noise / fbm。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000151-XdyyDV-Shuto_Highway_83/thumbnail.jpg
- no external media dependency detected
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XdyyDV-Shuto_Highway_83.md`
- Local folder: `assets/love-top-1000/000151-XdyyDV-Shuto_Highway_83`
- Thumbnail: `assets/love-top-1000/000151-XdyyDV-Shuto_Highway_83/thumbnail.jpg`
