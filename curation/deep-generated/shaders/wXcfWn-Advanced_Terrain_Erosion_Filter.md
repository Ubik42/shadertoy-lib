# Advanced Terrain Erosion Filter

```yaml
id: wXcfWn
name: Advanced Terrain Erosion Filter
author: runevision
source_url: https://www.shadertoy.com/view/wXcfWn
local_folder: assets/love-top-1000/000144-wXcfWn-Advanced_Terrain_Erosion_Filter
thumbnail: assets/love-top-1000/000144-wXcfWn-Advanced_Terrain_Erosion_Filter/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/wXcfWn-Advanced_Terrain_Erosion_Filter.md
```

## 视觉判断

初步视觉判断：Advanced Terrain Erosion Filter 主要归入 water-ocean: 水体 / 海面；terrain-nature: 地形 / 自然景观；space-astronomy: 太空 / 星云 / 行星；fractal-form: 分形形体；abstract-pattern: 抽象图案 / 程序纹理；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：terrain, landscape, erosion。

原始描述线索：Advanced terrain erosion filter based on stacked faded gullies, with controls for erosion strength, detail, ridge and crease rounding, and with a ridge map for e.g. water drainage. https://blog.runevision.com/2026/03/fast-and-gorgeous-erosion-filter.html

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1411
- GLSL 字节数：52544
- 主要函数名：`AnimateLoHi`, `AnimateTo`, `AnimateWaveTo`, `CameraRay`, `CameraRotation`, `D_GGX`, `ErosionFilter`, `F_Schlick`, `Fd_Burley`, `Fd_Lambert`, `FractalNoise`, `GetChannel0`, `GetChannel0Data`, `GetChannel1`, `GetMouseWorldPos`, `GetRay`, `GetReflection`, `GetTreesAmount`, `GetUV`, `Heightmap`, `PhacelleNoise`, `PhaseMie`, `PhaseRayleigh`, `Shade`, `SkyColor`, `Tonemap_ACES`, `V_SmithGGXCorrelated`, `boxIntersection`, `ease_out`, `hash`, `mainImage`, `map`, `mapHeight`, `march`, `noised`, `pack4`, `pow5`, `pow_inv`, `safe_normalize`, `smooth_start`, `unpack4`

- bufferReads: 5
- textureSamples: 3
- loops: 7
- noiseMentions: 23
- raymarchMentions: 5
- sdfMentions: 3
- lightingMentions: 42
- derivativeMentions: 8

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard /presets/tex00.jpg | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | - | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

Advanced Terrain Erosion Filter 是一个程序化水体或海面效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、Voronoi / cellular。它还会采样 keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用高度场求交和法线估计构造地形、水面或海面。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000144-wXcfWn-Advanced_Terrain_Erosion_Filter/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是地形侵蚀算法演示，不是水体或星云类效果。Buffer A 生成高度图和侵蚀数据，Buffer B 生成补充噪声/detail texture，Image pass 读取两者做高度场 raymarch、材质、树、排水/ridge map、水面和调试视图。
- 关键实现：`ErosionFilter` 是核心，基于 Phacelle Noise 叠加多层 faded gullies，并输出 height delta、slope delta、erosion magnitude 和 ridge map；`Heightmap` 把基础 FBM 高度场、侵蚀强度、gully weight、detail、ridge/crease rounding、onset、cell scale 等参数组合起来，最后用 `pack4` 把侵蚀偏移、ridge map、trees、debug 打包到 Buffer A。
- 交互与演示：Enter 键可关闭侵蚀对比，Common 里还保留 `SHOW_RIDGEMAP`、`SHOW_BUFFER`、`SHOW_NORMALS` 等调试宏；相机默认绕地形自动运动，鼠标按下可控制 orbit 角度。
- 学习价值：适合作为“程序地形后处理滤镜”的高价值样本。后续生成山谷、沟壑、排水纹、侵蚀地貌时，应优先索引它的多 octave gully、ridge map、packed data 和 height-field renderer 拆分。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wXcfWn-Advanced_Terrain_Erosion_Filter.md`
- Local folder: `assets/love-top-1000/000144-wXcfWn-Advanced_Terrain_Erosion_Filter`
- Thumbnail: `assets/love-top-1000/000144-wXcfWn-Advanced_Terrain_Erosion_Filter/thumbnail.jpg`
