# Veach 1997 Fig 9.4

```yaml
id: lsV3zV
name: Veach 1997 Fig 9.4
author: mplanck
source_url: https://www.shadertoy.com/view/lsV3zV
local_folder: assets/love-top-1000/000141-lsV3zV-Veach_1997_Fig_9.4
thumbnail: assets/love-top-1000/000141-lsV3zV-Veach_1997_Fig_9.4/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mis_teaching_sample
draft_source: curation/generated/shaders/lsV3zV-Veach_1997_Fig_9.4.md
```

## 视觉判断

缩略图是一个 Multiple Importance Sampling 教学测试板：四个球形光源悬在上方，下方是不同粗糙度的反射/半反射长条平面，用来对比 BRDF sampling、light sampling 和 MIS 的收敛差异。它不是太空、星云或行星视觉。

原始标签包括：raymarching, mis, progressive, pbrt。

原始描述线索：A playpen for understanding Veach's ground breaking paper on multiple importance sampling: https://graphics.stanford.edu/papers/veach_thesis/ with PBRT second edition as my bible. Use Keys 1,2,3,4 and Space

本地目前没有 render sample，但 thumbnail、原始描述和源码都非常明确：这是复现/学习 Veach 1997 Fig 9.4 的 GLSL 实验台，按 1/2/3/4/Space 切换采样策略和可视化模式。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：SDF / distance field 场景；直接光照；BRDF importance sampling；light importance sampling；multiple importance sampling；power heuristic；progressive accumulation；keyboard 模式切换。它不是体积渲染、星云、音频响应或媒体资源驱动样本。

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

Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampling 和 multiple importance sampling 之间切换并逐帧累积，Image pass 按帧数归一化输出。它适合作为“为什么 MIS 能稳定处理亮小光源与高光 BRDF”的最小可读案例。

## 可复用技巧

- 用单像素状态 buffer 管理采样模式，比把 UI 状态塞进主渲染 pass 更清晰。
- 同一场景同时实现 `sample_light()`、`sample_brdf()`、`light_pdf()`、`brdf_pdf()`，便于逐项对照。
- `power_heuristic()` 是 MIS 的核心观察点：它根据两个 pdf 的相对可信度调节样本贡献。
- 用 1/2/3 键切换 light/BRDF/MIS，可以直接观察不同采样策略在光源尺寸和粗糙度变化下的噪声差异。
- progressive accumulation 让采样策略差异更容易显现，Image pass 只负责除以帧数和 gamma。

## 局限

- 当前没有本地 render sample，前端预览应使用 thumbnail，并标记为 visual-only。
- 这是直接光照/MIS 教学样本，不是完整全局光照 path tracer。
- 场景视觉很朴素，学习价值主要在采样策略对照，而不是构图或材质复杂度。
- keyboard 模式切换对理解很关键，静态截图只能展示默认状态。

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

## 质量审计记录

审计日期：2026-07-08

主分类应进入“界面_游戏_教学 / 教程_技法图鉴”一类，而不是星云或宇宙科幻。它是 Veach / PBRT / MIS 概念的可视化实验台，画面里的球形光源和反射条板只是为了展示采样策略。

技术标签保留“SDF_Raymarching”“路径追踪/直接光采样”“PBR_BRDF”“时间累积”“反馈 Buffer”“键盘交互”。移除 volumetric rendering、space-energy 和 procedural-noise 误判：源码没有体积密度积分，hash 只用于采样随机数，背景也不是星空主题。

教学定位：它应该在路径追踪章节里紧跟 Disney BRDF / Spectral Path Tracer 之后，用来解释直接光采样和 BRDF 采样各自的失败模式，以及 `power_heuristic()` 如何把两个 estimator 合在一起。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsV3zV-Veach_1997_Fig_9.4.md`
- Local folder: `assets/love-top-1000/000141-lsV3zV-Veach_1997_Fig_9.4`
- Thumbnail: `assets/love-top-1000/000141-lsV3zV-Veach_1997_Fig_9.4/thumbnail.jpg`
