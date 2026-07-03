# Volumetric 3D fluid

```yaml
id: wlG3RW
name: Volumetric 3D fluid
author: tmst
source_url: https://www.shadertoy.com/view/wlG3RW
local_folder: assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid
thumbnail: assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/wlG3RW-Volumetric_3D_fluid.md
```

## 视觉判断

初步视觉判断：Volumetric 3D fluid 主要归入 space-astronomy: 太空 / 星云 / 行星；fire-energy: 火焰 / 能量 / 发光体；fluid-smoke-particles: 流体 / 烟雾 / 粒子；architecture-city: 建筑 / 城市 / 室内。

原始标签包括：fire, fluid, volumetric, vorticity。

原始描述线索：- Single pass fluid simulation on 128x128x128 voxels (references: see top of "Cube A") - Hit space to clear the density, mouse drag to change viewing position - Not perfect, but I guess it's interesting as is!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 cubemap + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；texture-sampling: texture / media sampling。

- GLSL 行数：436
- GLSL 字节数：13517
- 主要函数名：`addSource`, `boxClip`, `boxFromLMN`, `colormapInferno`, `doPage1`, `doPage2`, `getClipToWorld`, `getCurlNearest`, `getDataInterp`, `getDataNearest`, `lmnFromVCube`, `lmnFromWorldPos`, `mainCubemap`, `mainImage`, `march`, `readCurlAtLMN`, `readLMN`, `skybox`, `unmix`, `vcubeFromLMN`

- bufferReads: 1
- textureSamples: 5
- loops: 1
- noiseMentions: 0
- raymarchMentions: 2
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Cube A | cubemap | `cubemap.glsl` | 1:keyboard /presets/tex00.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dX3Rr |

## 重写简介

Volumetric 3D fluid 是一个太空、星云或天体视觉效果。代码结构属于 cubemap + image，主要技术线索包括 raymarching / sphere tracing、volumetric rendering、lighting / material shading、temporal feedback / accumulation。它还会采样 cubemap、keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是用 cubemap 存 128x128x128 体素的 3D 流体模拟与体渲染。Cube A 是模拟 pass，Image pass 是体素 raymarch 渲染。
- 关键实现：Common 里 `vcubeFromLMN` / `lmnFromVCube` 把 128 个切片映射到 1024x1024 cubemap face，并把数据组织成多个 page。Cube A 的 page 1 存速度和密度，page 2 存 curl；`doPage1` 做密度平滑、对流、粘性、压力修正、vorticity confinement 和源注入，`doPage2` 用中心差分计算 curl。
- 渲染与交互：Image pass 用 `boxClip` 找体素盒入口，`march` 最多 800 步逐 voxel 前进，按速度/密度或 curl 选择 inferno colormap 并做前向 alpha 累积。Space 键清空密度，鼠标拖动改变观察角度。
- 学习价值：适合作为“把 3D 体素场塞进 cubemap feedback”的工程案例。后续研究 3D fluid、vorticity confinement、体素页映射、体渲染步进和交互相机时优先索引。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wlG3RW-Volumetric_3D_fluid.md`
- Local folder: `assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid`
- Thumbnail: `assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid/thumbnail.jpg`
