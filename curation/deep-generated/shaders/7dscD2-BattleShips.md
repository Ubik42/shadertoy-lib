# BattleShips

```yaml
id: 7dscD2
name: BattleShips
author: skaplun
source_url: https://www.shadertoy.com/view/7dscD2
local_folder: assets/love-top-1000/000116-7dscD2-BattleShips
thumbnail: assets/love-top-1000/000116-7dscD2-BattleShips/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/7dscD2-BattleShips.md
```

## 视觉判断

初步视觉判断：BattleShips 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；fractal-form: 分形形体；geometry-sdf-demo: 程序几何 / SDF 示例；ui-text-game: 文字 / UI / 游戏。

原始标签包括：game, raymarch, interactive, sdf。

原始描述线索：Classic battleship game! Many code snippets was taken all over the shadertoy. Its a bit raw, but I need your help so decided to post it. PLEASE REPORT BUGS IN COMMENTS. APPERECIATE IMPROVEMENT SUGGESTIONS.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；texture-sampling: texture / media sampling。

- GLSL 行数：2871
- GLSL 字节数：112488
- 主要函数名：`ASCIIskull`, `ShadeOcean`, `Sky`, `albedo`, `allHit`, `allInsideGameField`, `alreadyHit`, `b2`, `blend`, `boat1`, `boat2`, `boat3`, `boat4`, `boatAllCellsHit`, `boatOffsetsFromPos`, `boatRotationFromId`, `boatSpanFromId`, `boats`, `box_hit`, `bullsEye`, `button3d`, `buttonClicked`, `buttons`, `calcPosition`, `calcRotation`, `camera`, `canDropHere`, `certainBoat`, `constructWorld`, `countDamageLine`, `cylinderHit`, `distanceToBoat`, `dot2`, `easeInBounce`, `easeInExpo`, `easeInOutBounce`, `easeOutBounce`, `easeOutElastic`, `easeOutExpo`, `explosion`, `fractalPerlin`, `funcName`, `gameField`, `gameScene`, `gameState`, `hash`, `hash41`, `hsv2rgb`

- bufferReads: 74
- textureSamples: 2
- loops: 22
- noiseMentions: 21
- raymarchMentions: 2
- sdfMentions: 157
- lightingMentions: 10
- derivativeMentions: 4

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>3:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png<br>0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

BattleShips 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-7dscD2-BattleShips/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/7dscD2-BattleShips.md`
- Local folder: `assets/love-top-1000/000116-7dscD2-BattleShips`
- Thumbnail: `assets/love-top-1000/000116-7dscD2-BattleShips/thumbnail.jpg`
