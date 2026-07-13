# Turn n' Burn

```yaml
id: MlscWX
name: "Turn n' Burn"
author: "ingagard"
source_url: https://www.shadertoy.com/view/MlscWX
local_folder: assets/love-top-1000/000236-MlscWX-Turn_n_Burn
thumbnail: assets/love-top-1000/000236-MlscWX-Turn_n_Burn/thumbnail.jpg
likes: 236
views: 25164
pass_pattern: "multi-buffer feedback renderer"
complexity: high
cluster_key: "water-ocean / raymarching / buffered"
code_hash: 60a471e9456db435
needs_deep_dive: true
```

## 重写简介

Turn n' Burn 是一个程序化水体或海面效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 cubemap、keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 视觉分类

- water-ocean: 水体 / 海面
- cloud-sky-atmosphere: 云 / 天空 / 大气
- terrain-nature: 地形 / 自然景观
- fire-energy: 火焰 / 能量 / 发光体
- fluid-smoke-particles: 流体 / 烟雾 / 粒子

## 技术分类

- raymarching: raymarching / sphere tracing
- sdf-distance-field: SDF / distance field
- procedural-noise-fbm: procedural noise / fbm
- volumetric-rendering: volumetric rendering
- lighting-materials: lighting / material shading
- path-ray-tracing: path tracing / ray tracing
- temporal-feedback: temporal feedback / accumulation
- simulation: simulation / iterative state
- postprocess: postprocess / screen filter
- texture-sampling: texture / media sampling

## Pass 与资源

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg<br>1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>0:buffer /media/previz/buffer00.png<br>2:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 3:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png<br>0:keyboard /presets/tex00.jpg<br>2:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buf B | buffer | `buffer_b.glsl` | 3:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png<br>0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>2:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buf C | buffer | `buffer_c.glsl` | 1:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png<br>3:cubemap /media/a/0681c014f6c88c356cf9c0394ffe015acc94ec1474924855f45d22c3e70b5785.png<br>2:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:4sXGR8 |

- Pass 数：4
- Pass 类型：buffer x3, image x1
- 输入类型：buffer x6, cubemap x1, keyboard x1, texture x8

## 代码阅读摘要

- GLSL 行数：2811
- GLSL 字节数：89298
- 主要函数名：`AddLetters`, `AntiAliasing`, `ApplyFog`, `CalculateExplosionFlare`, `CalculateSunFlare`, `DrawExplosion`, `GetCloudHeight`, `GetCloudHeightBelow`, `GetExplosionColor`, `GetExplosionIntensity`, `GetExplosionLight`, `GetHorizon`, `GetMaterial`, `GetMissileLightning`, `GetReflectionMap`, `GetSceneLight`, `GetSceneLightWater`, `GetScreenPos`, `GetSkyColor`, `GetStoneHeight`, `GetTerrainHeight`, `GetTreeHeight`, `LaunchMissile`, `MapCloud`, `MapEsmPod`, `MapExplosion`, `MapFlare`, `MapFlyingMissile`, `MapFrontWing`, `MapLights`, `MapMissile`, `MapPlane`, `MapRearWing`, `MapSmokeTrail`, `MapTailFlap`, `MapTerrain`, `MapTerrainSimple`, `MapTopWing`, `MapTree`, `NoTreeZone`, `SoftShadow`, `SoftShadowMissile`, `ToggleEffects`, `TraceClouds`, `TraceCloudsBelow`, `TraceEngineFlare`, `TraceLights`, `TraceSmoketrail`

- bufferReads: 10
- textureSamples: 34
- loops: 18
- noiseMentions: 57
- raymarchMentions: 2
- sdfMentions: 90
- lightingMentions: 77
- derivativeMentions: 1

## 可复用模式

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 渲染与复查备注

- thumbnail: assets/love-top-1000/000236-MlscWX-Turn_n_Burn/thumbnail.jpg
- large shader; manual follow-up recommended

## 权利与用途标记

- commercial-use-restricted
- copyright-noted
- creative-commons-mentioned

这些标记只用于后续训练、公开数据集、再分发或商业派生流程过滤；本项目当前阶段仍可做本地 AI 辅助阅读、归纳和个人理解笔记。

## 原始描述

Please read description in the top of Image for information about controls and optimizations. Use the mouse while holding down the left mouse button to control the camera. Enjoy!

## 原始标签

- 3d
- terrain
- raymarch
- raycast
- cloud
- explosion
- texture
- light
- camera
- sky
- raytrace
- plane
- air
- missile
- highmap

## 代码文件

| Pass | Type | File | Lines | Bytes | Read status |
|---|---|---|---:|---:|---|
| Image | image | `assets/love-top-1000/000236-MlscWX-Turn_n_Burn/image.glsl` | 320 | 10253 | ok |
| Buf A | buffer | `assets/love-top-1000/000236-MlscWX-Turn_n_Burn/buffer_a.glsl` | 417 | 14083 | ok |
| Buf B | buffer | `assets/love-top-1000/000236-MlscWX-Turn_n_Burn/buffer_b.glsl` | 1140 | 34083 | ok |
| Buf C | buffer | `assets/love-top-1000/000236-MlscWX-Turn_n_Burn/buffer_c.glsl` | 934 | 30879 | ok |

<!-- generated by scripts/curate-shader-corpus.ts -->
