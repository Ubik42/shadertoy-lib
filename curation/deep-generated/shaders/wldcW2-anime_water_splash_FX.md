# anime water splash FX

```yaml
id: wldcW2
name: anime water splash FX
author: morimea
source_url: https://www.shadertoy.com/view/wldcW2
local_folder: assets/love-top-1000/000115-wldcW2-anime_water_splash_FX
thumbnail: assets/love-top-1000/000115-wldcW2-anime_water_splash_FX/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/wldcW2-anime_water_splash_FX.md
```

## 视觉判断

初步视觉判断：anime water splash FX 主要归入 water-ocean: 水体 / 海面；cloud-sky-atmosphere: 云 / 天空 / 大气；geometry-sdf-demo: 程序几何 / SDF 示例；abstract-pattern: 抽象图案 / 程序纹理；fluid-smoke-particles: 流体 / 烟雾 / 粒子；ui-text-game: 文字 / UI / 游戏。

原始标签包括：water, anime, splash。

原始描述线索：just following video Tutorial: Advanced anime water splash FX in blender [url]https://youtu.be/zZsfr5f273c[/url] control - [b]Mouse left click[/b] to rotate camera, [b]Keyboard arrows[/b] to move camera

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：719
- GLSL 字节数：20139
- 主要函数名：`CameraDirInput`, `Collision_floor`, `CylinderIntersect`, `CylinderIntersectMin`, `GroundIntersectMin`, `KeyboardInput`, `PlaneIntersect`, `SetCamera`, `SphereIntersect`, `SphereIntersectMin`, `ToPolar`, `fbm`, `get_colorCylinder`, `get_colorSphere`, `get_color_floor`, `get_rings`, `get_voronoi_texture`, `hash13`, `hash22`, `key`, `load`, `mainImage`, `materialCloud`, `minDist`, `noise2`, `noise3`, `render`, `sdf`, `store`, `voronoi`

- bufferReads: 1
- textureSamples: 0
- loops: 6
- noiseMentions: 15
- raymarchMentions: 0
- sdfMentions: 4
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

anime water splash FX 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、procedural noise / fbm、Voronoi / cellular、lighting / material shading。它还会采样 keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-wldcW2-anime_water_splash_FX/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

这是一个风格化动画水花场景，不是普通水面 shader。Buffer A 的职责主要是持久化相机状态；真正的视觉主体在 Image pass：地面水纹、环形水花、圆柱/球体/体积状水雾通过解析相交和程序纹理组合出来。

源码关键路径：

- Common 提供 `ToPolar`、`hash22`、`voronoi`、`noise2`、`noise3`、`fbm` 等基础程序纹理函数。
- Buffer A 存 `POSITION`、`TARGET`、`VMOUSE`、`PMOUSE`、`RES_LAST` 等相机和输入状态。
- 键盘箭头 / WASD 控制相机移动，鼠标拖动会影响观察方向，因此交互重点是视角控制。
- Image pass 用 `get_voronoi_texture()` 和 `get_rings()` 生成偏漫画风的水面纹理、环形溅射线条和地面图案。
- 场景几何由 `PlaneIntersect`、`SphereIntersect`、`CylinderIntersect` 等解析相交函数构成，中心水花/水团再结合 `sdf` 和 `materialCloud` 做体积感。
- `get_color_floor`、`get_colorCylinder`、`get_colorSphere` 分别负责地面、水柱和水球/水雾的色彩风格。

可学习点：

- 适合学习“动漫水花”的图形语言：极简色块、Voronoi 破碎边、极坐标环线、局部阴影。
- Buffer 不是都等于模拟；本条 Buffer A 是相机状态机，值得作为 Shadertoy 交互相机模板收藏。
- 与真实流体相比，本条更适合做效果参考：用解析几何和纹理规律模拟水花观感，而不是做物理水解算。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wldcW2-anime_water_splash_FX.md`
- Local folder: `assets/love-top-1000/000115-wldcW2-anime_water_splash_FX`
- Thumbnail: `assets/love-top-1000/000115-wldcW2-anime_water_splash_FX/thumbnail.jpg`
