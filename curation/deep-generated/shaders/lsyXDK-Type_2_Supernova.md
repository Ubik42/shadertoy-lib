# Type 2 Supernova

```yaml
id: lsyXDK
name: Type 2 Supernova
author: Duke
source_url: https://www.shadertoy.com/view/lsyXDK
local_folder: assets/love-top-1000/000143-lsyXDK-Type_2_Supernova
thumbnail: assets/love-top-1000/000143-lsyXDK-Type_2_Supernova/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lsyXDK-Type_2_Supernova.md
```

## 视觉判断

初步视觉判断：Type 2 Supernova 主要归入 cloud-sky-atmosphere: 云 / 天空 / 大气；space-astronomy: 太空 / 星云 / 行星；geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：cloud, explosion, volumetric, nebula, supernova, dust, remnant, filament。

原始描述线索：Finally I found the time to finish this shader. It is a combination of [url=https://www.shadertoy.com/view/MdKXzc]Supernova remnant[/url] and [url=https://www.shadertoy.com/view/lsySzd]Volumetric explosion[/url] shaders.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：255
- GLSL 字节数：7436
- 主要函数名：`RaySphereIntersect`, `Sphere`, `SpiralNoiseC`, `ToneMapFilmicALU`, `VolumetricExplosion`, `computeColor`, `fbm`, `mainImage`, `map`, `noise`

- bufferReads: 0
- textureSamples: 5
- loops: 2
- noiseMentions: 15
- raymarchMentions: 1
- sdfMentions: 2
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png<br>0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>1:keyboard /presets/tex00.jpg | 0:4dfGRr |

## 重写简介

Type 2 Supernova 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000143-lsyXDK-Type_2_Supernova/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的超新星/星云体积渲染，视觉分类以 space、volumetric、explosion、nebula、filament 为主。
- 关键实现：`VolumetricExplosion` 把球体距离、3D noise 和 `SpiralNoiseC` 组合成爆炸密度场；`RaySphereIntersect` 先限制射线只在爆炸包围球内行进，然后主循环沿射线采样 `map(pos)`，把密度、发光、吸收和颜色逐步累积。
- 纹理与交互：`noise` 使用 iChannel0 纹理，循环中还用 iChannel2 给碎片/尘埃边缘做扰动；iChannel1 是 keyboard，1/2/3 会修改 `key`，用于调节视角/状态强度。末尾 `ToneMapFilmicALU` 做 filmic tone mapping，并叠加星空噪声。
- 学习价值：适合作为“球形边界内体积爆炸”的标准参考。后续做超新星、爆炸尘埃、星云 remnant、filament 亮边和 volumetric glow 时优先索引。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsyXDK-Type_2_Supernova.md`
- Local folder: `assets/love-top-1000/000143-lsyXDK-Type_2_Supernova`
- Thumbnail: `assets/love-top-1000/000143-lsyXDK-Type_2_Supernova/thumbnail.jpg`
