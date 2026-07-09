# Everflow

```yaml
id: ttBcWm
name: Everflow
author: michael0884
source_url: https://www.shadertoy.com/view/ttBcWm
local_folder: assets/love-top-1000/000133-ttBcWm-Everflow
thumbnail: assets/love-top-1000/000133-ttBcWm-Everflow/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_conservative_sph_like_fluid_musicstream_metadata
draft_source: curation/generated/shaders/ttBcWm-Everflow.md
```

## 视觉判断

这是一个保守粒子重积分 / SPH-like 流体案例，蓝橙液体带来自多 buffer 粒子质量、速度、density 场和 cubemap 高光。它应作为“GLSL 中做保守 advection / 粒子流体状态编码”的系统案例学习，不是普通海面、太空背景或体积云。

原始标签包括：particles, ca。

原始描述线索：Water flowing infinitely inside a looped space without gravity I think this shows the fully conservative nature of the algorithm quite well

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer renderer，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：380
- GLSL 字节数：8941
- 主要函数名：`Dir`, `G`, `G0`, `Pf`, `Reintegration`, `Rot`, `Simulation`, `V`, `bN`, `border`, `decode`, `distribution`, `encode`, `hash32`, `hsv2rgb`, `mainImage`, `mixN`, `saveParticle`, `sdBox`, `unpack`

- bufferReads: 0
- textureSamples: 1
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 4
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap /media/a/550a8cce1bf403869fde66dddf6028dd171f1852f4a704a465e1b80d23955663.png<br>2:buffer /media/previz/buffer01.png<br>1:buffer /media/previz/buffer02.png<br>3:musicstream https://soundcloud.com/stellardrone/stellardrone-eternity | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png | 0:4sXGR8 |

## 重写简介

Everflow 是一个程序化水体或海面效果。代码结构属于 multi-buffer renderer，主要技术线索包括 SDF / distance field、volumetric rendering、lighting / material shading、temporal feedback / accumulation。它还会采样 cubemap、musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-ttBcWm-Everflow/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

- 复查日期：2026-07-03
- 复查结论：这是一个保守粒子/流体模拟，不是普通水面 shading。它 fork 自 Paint streams，但核心更偏“粒子状态在 buffer 中重积分 + 压力/边界约束 + 密度渲染”。
- Pass 分工：Common 定义 `particle`，用 `pack/unpack`、`encode/decode` 把位置和速度压进 float；Buffer A 执行 `Reintegration()`，把上一阶段邻域粒子的分布重新沉积到当前像素；Buffer B 执行 `Simulation()`，根据 `Pf()`、邻域压力、速度和边界 SDF 更新粒子；Buffer C 汇总邻域质量/速度生成 density buffer；Image pass 从 density 计算法线、折射感和 cubemap 高光。
- 预览缺口：metadata 中有 musicstream，导致 missing-media；当前源码未采样 `iChannel3` / `ch3`，主要依赖多 buffer 迭代稳定。真正的预览风险是帧数不足、buffer 顺序错误或分辨率变化导致粒子状态无法稳定循环。
- 可复用价值：适合作为“GLSL 中做保守 advection / SPH-like fluid”的教学案例。AI 复用时应保留 state encode/decode、reintegration/simulation/density 三阶段，而不是只拷贝最终 Image pass 的颜色混合。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为保守粒子重积分 / SPH-like 流体案例，不是普通水面、raymarch 场景或体积云。缩略图中的蓝橙液体带来自粒子质量/颜色场和 cubemap 高光，当前没有本地 render sample，需要用长帧反馈验证稳定循环。
- 技术定位：Common 用 `pack()` / `unpack()` / `encode()` / `decode()` 把粒子局部位置和速度压进 float；Buffer A 的 `Reintegration()` 把邻域粒子沿速度推进后按 overlap distribution 重新沉积，保持质量守恒；Buffer B 的 `Simulation()` 用 `Pf()`、邻域压力、边界法线和鼠标力更新速度；Buffer C 汇总邻域质量/速度生成 density；Image 根据 density 梯度算法线、采 cubemap 做反射高光，并用 `rho.w` 在橙/蓝之间着色。
- 运行依赖判断：shader.json 声明了 musicstream ch3，但源码没有采样 `iChannel3` / `ch3`；音乐不是模拟或渲染依赖。真正依赖的是 Buffer A/B/C 的反馈顺序、足够帧数和 cubemap 反射资源。
- 学习拆解建议：分别可视化 Buffer A reintegration 后的 `P.M.x` 质量、Buffer B 速度方向、Buffer C density 和 Image 最终高光；练习时先关闭边界 SDF 或鼠标力，观察保守重积分如何维持流体连续性。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ttBcWm-Everflow.md`
- Local folder: `assets/love-top-1000/000133-ttBcWm-Everflow`
- Thumbnail: `assets/love-top-1000/000133-ttBcWm-Everflow/thumbnail.jpg`
