# Polar Grid Raymarch Traversal

```yaml
id: XXscRs
name: Polar Grid Raymarch Traversal
author: Shane
source_url: https://www.shadertoy.com/view/XXscRs
local_folder: assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal
thumbnail: assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md
```

## 视觉判断

初步视觉判断：Polar Grid Raymarch Traversal 主要归入 postprocess-image: 后处理 / 图像滤镜。

原始标签包括：raymarching, grid, bokeh, geometry, polar, traversal。

原始描述线索：Combining raymarching and traversal methods to produce an extruded radial animation.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1108
- GLSL 字节数：36650
- 主要函数名：`BRDF`, `D_GGX`, `DpthFld`, `G1_GGX_Schlick`, `G_Smith`, `bokeh`, `calcAO`, `circleIntersect`, `cosDir`, `getGrid`, `hash11B`, `hash21`, `hash23`, `hash31`, `hm`, `mainImage`, `map`, `normal`, `opExtrusion`, `rayLine`, `rayMarch`, `render`, `rot2`, `sBoxS`, `sign2`, `smax`, `smin`, `softShadow`, `tex3D`

- bufferReads: 0
- textureSamples: 3
- loops: 6
- noiseMentions: 7
- raymarchMentions: 8
- sdfMentions: 15
- lightingMentions: 28
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>2:cubemap /media/a/488bd40303a2e2b9a71987e48c66ef41f5e937174bf316d3ed0e86410784b919.jpg<br>1:texture /media/a/8979352a182bde7c3c651ba2b2f4e0615de819585cc37b7175bcefbca15a6683.jpg | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

Polar Grid Raymarch Traversal 是一个图像后处理或屏幕滤镜效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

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
- thumbnail: assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

这是一个 raymarch 与 polar grid traversal 结合的技术演示。Buffer A 不是时间反馈模拟，而是把主渲染结果和深度写进 buffer；Image pass 再用深度通道做 bokeh / depth-of-field 后处理。应归为“polar traversal / SDF raymarch / microfacet shading / depth postprocess”。

源码关键路径：

- Common 实现 Cook-Torrance / GGX 风格 BRDF，供 Buffer A 的材质光照使用。
- Buffer A 的 `getGrid()`、`rayLine()`、`rayCircle()` 负责极坐标格子的直线边界与圆形边界求交。
- `map()` 不只是普通 SDF，它还计算当前 ray 到下一个 polar cell wall 的距离 `gCD`，让 raymarch 步长可以被格子边界裁剪。
- `rayMarch()` 每步使用 `t += min(d*.9, gCD)`，这是“距离场推进 + cell traversal 约束”的关键。
- 表面高度来自 `hm()` 和纹理采样，格子块被 `opExtrusion()` 拉成不同高度的径向柱块。
- Buffer A 最终输出 `vec4(col, t)`，alpha/w 通道保存场景距离。
- Image pass 的 `bokeh()` / `DpthFld()` 读取深度，做多样本焦外模糊。

可学习点：

- 这条适合学习非笛卡尔网格 traversal：极坐标 cell 有两条径向线边界和两条圆边界。
- raymarch 与 traversal 并不是互斥关系；这里用 SDF 负责表面，用 cell boundary 控制安全步长。
- 深度写入 buffer 再后处理，是 Shadertoy 里实现 DOF 的常见工程结构。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md`
- Local folder: `assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal`
- Thumbnail: `assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal/thumbnail.jpg`
