# Veach 1997 Fig 9.4

```yaml
id: lsV3zV
name: Veach 1997 Fig 9.4
author: mplanck
source_url: https://www.shadertoy.com/view/lsV3zV
local_folder: assets/love-top-1000/000141-lsV3zV-Veach_1997_Fig_9.4
thumbnail: assets/love-top-1000/000141-lsV3zV-Veach_1997_Fig_9.4/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lsV3zV-Veach_1997_Fig_9.4.md
```

## 视觉判断

初步视觉判断：Veach 1997 Fig 9.4 主要归入 space-astronomy: 太空 / 星云 / 行星。

原始标签包括：raymarching, mis, progressive, pbrt。

原始描述线索：A playpen for understanding Veach's ground breaking paper on multiple importance sampling: https://graphics.stanford.edu/papers/veach_thesis/ with PBRT second edition as my bible. Use Keys 1,2,3,4 and Space

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：825
- GLSL 字节数：24487
- 主要函数名：`brdf`, `brdf_pdf`, `calc_binormals`, `calc_normal`, `calc_pixelColor`, `calc_visibility`, `dist_squared`, `envsphere_df`, `get_light`, `hash12`, `hash21`, `integrate_lighting`, `intersect_sphere`, `light_emission`, `light_pdf`, `mainImage`, `map`, `polar_to_cartesian`, `power_heuristic`, `process_inputs`, `rotate_xaxis`, `rotate_yaxis`, `roundbox_df`, `sample_brdf`, `sample_light`, `setup_globals`, `sphere_df`, `this_pixel_is_being_rendered`, `this_pixel_is_in_the_range`, `uniform_sample_cone`, `union_obj`

- bufferReads: 0
- textureSamples: 10
- loops: 3
- noiseMentions: 0
- raymarchMentions: 1
- sdfMentions: 8
- lightingMentions: 26
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 |

## 重写简介

Veach 1997 Fig 9.4 是一个太空、星云或天体视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、volumetric rendering、lighting / material shading。它还会采样 keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000141-lsV3zV-Veach_1997_Fig_9.4/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是 Multiple Importance Sampling 教学/实验 shader，不是太空类视觉。Buffer A 只用一个像素保存交互状态和采样模式，Buffer B 做实际采样与累积，Image pass 按累计帧数归一化并做 gamma 输出。
- 关键实现：Buffer A 读取 keyboard，1/2/3 分别切换 BRDF importance、light importance、MIS，4 打开采样来源着色，Space 重置。Buffer B 里 `sample_light`、`sample_brdf`、`light_pdf`、`brdf_pdf`、`power_heuristic` 和 `integrate_lighting` 对 Veach 1997 Fig 9.4 的多光源/多粗糙度场景做直接对照。
- 场景与累积：`map` 构造四个不同粗糙度的反射/半反射平面、背景和四个球形光源；每帧用 hash 抖动采样并累加到 Buffer B，Image pass 用 `g_frame` 做 progressive resolve。
- 学习价值：适合作为“shader 里实现 MIS 的最小可读实验台”。后续研究路径追踪、直接光采样、BRDF 采样、power heuristic、progressive accumulation 时应优先索引。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsV3zV-Veach_1997_Fig_9.4.md`
- Local folder: `assets/love-top-1000/000141-lsV3zV-Veach_1997_Fig_9.4`
- Thumbnail: `assets/love-top-1000/000141-lsV3zV-Veach_1997_Fig_9.4/thumbnail.jpg`
