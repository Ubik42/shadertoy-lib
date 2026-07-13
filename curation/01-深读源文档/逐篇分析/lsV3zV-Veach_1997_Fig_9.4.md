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
```

## 简介

Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampling 和 multiple importance sampling 之间切换并逐帧累积，Image pass 按帧数归一化输出。它适合作为“为什么 MIS 能稳定处理亮小光源与高光 BRDF”的最小可读案例。

## 视觉理解

缩略图是一个 Multiple Importance Sampling 教学测试板：四个球形光源悬在上方，下方是不同粗糙度的反射/半反射长条平面，用来对比 BRDF sampling、light sampling 和 MIS 的收敛差异。它不是太空、星云或行星视觉。

原始标签包括：raymarching, mis, progressive, pbrt。

原始描述线索：A playpen for understanding Veach's ground breaking paper on multiple importance sampling: https://graphics.stanford.edu/papers/veach_thesis/ with PBRT second edition as my bible. Use Keys 1,2,3,4 and Space

本地目前没有 本地样张，但 thumbnail、原始描述和源码都非常明确：这是复现/学习 Veach 1997 Fig 9.4 的 GLSL 实验台，按 1/2/3/4/Space 切换采样策略和可视化模式。

## 代码理解与教学拆解

### 当前代码阅读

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

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampling 和 multiple importance sampling 之间切换并逐帧累积，Image pass 按帧数归一化输出。它适合作为“为什么 MIS 能稳定处理亮小光源与高光 BRDF”的最小可读案例。

学习要点：
- 用单像素状态 buffer 管理采样模式，比把 UI 状态塞进主渲染 pass 更清晰。
- 同一场景同时实现 sample_light()、sample_brdf()、light_pdf()、brdf_pdf()，便于逐项对照。
- power_heuristic() 是 MIS 的核心观察点：它根据两个 pdf 的相对可信度调节样本贡献。
- 用 1/2/3 键切换 light/BRDF/MIS，可以直接观察不同采样策略在光源尺寸和粗糙度变化下的噪声差异。

练习方向：
- 第一阶段复现测试板，而不是先写 MIS。搭出四个球形光源和四条不同粗糙度的反射/半反射平面，用材质色、roughness 色和光源编号色确认场景结构接近 Veach Fig 9.4。这个场景的价值在于同时包含亮小光源、较大光源、粗糙 BRDF 和高光 BRDF。
- 第二阶段建立交互状态 pass。Buffer A 只用少量像素保存采样模式、帧数和 debug 开关，实现 1/2/3/4/Space 键切换与重置。这样可以把 UI 状态、progressive accumulation 状态和真实采样计算分开，后续阅读会清楚很多。
- 第三阶段在 Buffer B 中独立实现四个函数：`sample_light()` 负责从光源采样，`sample_brdf()` 负责从 BRDF 采样，`light_pdf()` 和 `brdf_pdf()` 负责计算对方策略下的概率密度。每完成一个函数都输出采样方向和 pdf 热力图，避免只看到最终噪声却不知道样本从哪里来。
- 第四阶段实现 `power_heuristic()`，并做三组对照：light-only、BRDF-only、MIS。重点观察亮小光源在 BRDF-only 下为什么很难命中，高光反射在 light-only 下为什么会浪费样本，以及 MIS 如何根据两个 pdf 的相对可信度调整贡献。
- 第五阶段做 progressive accumulation 实验。固定相机后分别观察 1、16、64、256、1024 帧的收敛状态，同时保留“采样来源着色”模式，用不同颜色标出 light sample 和 BRDF sample。这个模式对解释失败路径比最终彩色图更有教学价值。
- 最后把它写成路径追踪采样策略章节的实验台。它的画面朴素是有意的，学习目标是直接光采样、BRDF 采样、pdf 转换、power heuristic 和反馈累积；不要按太空、体积、噪声图案或构图作品来学习。

### 学习拆解与前端展示补充

- 这篇应该作为采样策略教学实验台来展示，视觉朴素是它的优点。用户需要看到同一个场景在 light sampling、BRDF sampling 和 MIS 下如何失败或收敛，而不是只看最终渲染图。
- 前端应把 pass 结构可视化：Buffer A 保存键盘模式与重置状态，Buffer B 做 progressive sampling 与累计，Image pass 做除帧数和 gamma。这样能解释为什么按键切换和帧累积会影响输出，也能帮助用户理解 feedback buffer 在教学 shader 里的用途。
- 核心调试视图建议包括：采样策略模式、当前样本来源、light pdf、BRDF pdf、power heuristic 权重、visibility、单帧贡献、累计帧数。尤其是 bright small light 和 glossy BRDF 的失败模式，需要通过 pdf/权重图解释。
- 教学书里应把它放在路径追踪/直接光采样章节，而不是 PBR 外观章节。学习顺序是先搭测试板，再实现两套 sampler 和两套 pdf，最后才加 `power_heuristic()` 与 progressive accumulation。
- 前端展示建议：做成“Veach MIS 对照实验台”，上方并排显示 light-only、BRDF-only、MIS 和 sample-source debug，下方显示帧数收敛曲线、pdf/weight 热力图、键盘模式状态与重置按钮。

## 其他信息

### 可复用技巧

- 用单像素状态 buffer 管理采样模式，比把 UI 状态塞进主渲染 pass 更清晰。
- 同一场景同时实现 `sample_light()`、`sample_brdf()`、`light_pdf()`、`brdf_pdf()`，便于逐项对照。
- `power_heuristic()` 是 MIS 的核心观察点：它根据两个 pdf 的相对可信度调节样本贡献。
- 用 1/2/3 键切换 light/BRDF/MIS，可以直接观察不同采样策略在光源尺寸和粗糙度变化下的噪声差异。
- progressive accumulation 让采样策略差异更容易显现，Image pass 只负责除以帧数和 gamma。

### 局限

- 当前没有本地样张，前端预览应使用 thumbnail，并标记为 visual-only。
- 这是直接光照/MIS 教学样本，不是完整全局光照 path tracer。
- 场景视觉很朴素，学习价值主要在采样策略对照，而不是构图或材质复杂度。
- keyboard 模式切换对理解很关键，静态截图只能展示默认状态。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是 Multiple Importance Sampling 教学/实验 shader，不是太空类视觉。Buffer A 只用一个像素保存交互状态和采样模式，Buffer B 做实际采样与累积，Image pass 按累计帧数归一化并做 gamma 输出。
- 关键实现：Buffer A 读取 keyboard，1/2/3 分别切换 BRDF importance、light importance、MIS，4 打开采样来源着色，Space 重置。Buffer B 里 `sample_light`、`sample_brdf`、`light_pdf`、`brdf_pdf`、`power_heuristic` 和 `integrate_lighting` 对 Veach 1997 Fig 9.4 的多光源/多粗糙度场景做直接对照。
- 场景与累积：`map` 构造四个不同粗糙度的反射/半反射平面、背景和四个球形光源；每帧用 hash 抖动采样并累加到 Buffer B，Image pass 用 `g_frame` 做 progressive resolve。
- 学习价值：适合作为“shader 里实现 MIS 的最小可读实验台”。后续研究路径追踪、直接光采样、BRDF 采样、power heuristic、progressive accumulation 时应优先索引。

### 质量审计记录

审计日期：2026-07-08

主分类应进入“界面_游戏_教学 / 教程_技法图鉴”一类，而不是星云或宇宙科幻。它是 Veach / PBRT / MIS 概念的可视化实验台，画面里的球形光源和反射条板只是为了展示采样策略。

技术标签保留“SDF_Raymarching”“路径追踪/直接光采样”“PBR_BRDF”“时间累积”“反馈 Buffer”“键盘交互”。移除 volumetric rendering、space-energy 和 procedural-noise 误判：源码没有体积密度积分，hash 只用于采样随机数，背景也不是星空主题。

教学定位：它应该在路径追踪章节里紧跟 Disney BRDF / Spectral Path Tracer 之后，用来解释直接光采样和 BRDF 采样各自的失败模式，以及 `power_heuristic()` 如何把两个 estimator 合在一起。
