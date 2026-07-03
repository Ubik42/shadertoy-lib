# ValleyRace

```yaml
id: MlKGWK
name: ValleyRace
author: kuvkar
source_url: https://www.shadertoy.com/view/MlKGWK
local_folder: assets/love-top-1000/000140-MlKGWK-ValleyRace
thumbnail: assets/love-top-1000/000140-MlKGWK-ValleyRace/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/MlKGWK-ValleyRace.md
```

## 视觉判断

初步视觉判断：ValleyRace 主要归入 space-astronomy: 太空 / 星云 / 行星；architecture-city: 建筑 / 城市 / 室内。

原始标签包括：ufo, valley。

原始描述线索：Star-wars inspired valley racing scene. There's still some aliasing I might fix but I don't think it's too bad.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：886
- GLSL 字节数：24839
- 主要函数名：`_mapEnv`, `checkCamStill`, `doEnv`, `doShip`, `doSky`, `fbm`, `fbmHI`, `fbmLO`, `getCamCurvature`, `getCamDirection`, `getCamPos`, `getCamRotation`, `getCurvature`, `getMapHeight`, `getPathOffset`, `getShipDirection`, `getShipPos`, `getShipRoll`, `getShipRotation`, `getShipVelocity`, `getTexColor`, `grad`, `gradEnv`, `groundDetail`, `lobe`, `lookat`, `mainImage`, `map`, `mapEnv`, `mapEnvLO`, `pmin`, `polar`, `rand`, `repeatPolarAngle`, `rotx`, `roty`, `rotz`, `sdBox`, `shadowEnv`, `smin`, `tex3D`, `traceBox`, `traceQuad`, `traceShip`, `transpose`

- bufferReads: 0
- textureSamples: 18
- loops: 6
- noiseMentions: 5
- raymarchMentions: 0
- sdfMentions: 14
- lightingMentions: 2
- derivativeMentions: 5

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 2:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png<br>3:cubemap /media/a/94284d43be78f00eb6b298e6d78656a1b34e2b91b34940d02f1ca8b22310e8a0.png<br>1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buf B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

## 重写简介

ValleyRace 是一个太空、星云或天体视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、height-field / terrain tracing、procedural noise / fbm、fractal iteration / folding。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-MlKGWK-ValleyRace/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MlKGWK-ValleyRace.md`
- Local folder: `assets/love-top-1000/000140-MlKGWK-ValleyRace`
- Thumbnail: `assets/love-top-1000/000140-MlKGWK-ValleyRace/thumbnail.jpg`
