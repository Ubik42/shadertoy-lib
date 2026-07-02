# [SIG15] Fight Club End Scene

```yaml
id: ltlXzl
name: [SIG15] Fight Club End Scene
author: movAX13h
source_url: https://www.shadertoy.com/view/ltlXzl
local_folder: assets/love-top-1000/000150-ltlXzl-_SIG15_Fight_Club_End_Scene
thumbnail: assets/love-top-1000/000150-ltlXzl-_SIG15_Fight_Club_End_Scene/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md
```

## 视觉判断

初步视觉判断：[SIG15] Fight Club End Scene 主要归入 fluid-smoke-particles: 流体 / 烟雾 / 粒子；architecture-city: 建筑 / 城市 / 室内；creature-character: 生物 / 角色 / 有机体；ui-text-game: 文字 / UI / 游戏。

原始标签包括：explosion, text, raymarcher, sig15。

原始描述线索：With your feet in the air and your head on the ground, try this trick and spin it, yeah. Partial making of (screen capture of movAX13h, 30 videos): http://bit.ly/1IC3exn

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + sound，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1217
- GLSL 字节数：34576
- 主要函数名：`ade`, `adsr`, `city`, `colorize`, `ctri`, `ctri2`, `ctriid`, `echochn`, `echos`, `edges`, `expl`, `explosion`, `explosions`, `explseq`, `gts`, `hpns`, `interior`, `letter`, `mainImage`, `mainSound`, `n2f`, `normal`, `nse`, `particleRain`, `pwm`, `riff`, `riffhp`, `rmax`, `rotate`, `rrect`, `sdBox`, `shns`, `silhouettes`, `sine`, `sub`, `tex1`, `tex2`, `tex2_msk`, `tex3`, `tex4`, `text`, `txt1`, `txt2`, `txt3`, `txt4`, `txt5`, `txtPixel`

- bufferReads: 0
- textureSamples: 17
- loops: 3
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 11
- lightingMentions: 5
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg<br>0:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg<br>1:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>2:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg | 0:4dfGRr |
| Sound | sound | `sound.glsl` | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:XsfGRr |

## 重写简介

[SIG15] Fight Club End Scene 是一个流体、烟雾或粒子类动态效果。代码结构属于 image + sound，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、fractal iteration / folding、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000150-ltlXzl-_SIG15_Fight_Club_End_Scene/thumbnail.jpg
- contains sound pass; visual-only renderer will not fully validate it
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md`
- Local folder: `assets/love-top-1000/000150-ltlXzl-_SIG15_Fight_Club_End_Scene`
- Thumbnail: `assets/love-top-1000/000150-ltlXzl-_SIG15_Fight_Club_End_Scene/thumbnail.jpg`
