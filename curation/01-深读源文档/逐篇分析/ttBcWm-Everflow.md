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
```

## 简介

Everflow 是一个保守粒子重积分 / SPH-like 流体案例。Common 用 `pack/unpack`、`encode/decode` 把粒子局部位置和速度压进 float；Buffer A 做 reintegration，Buffer B 根据压力、边界和鼠标力更新速度，Buffer C 汇总 density，Image pass 根据 density 梯度、cubemap 高光和颜色场渲染蓝橙液体。它适合学习 GLSL 中的状态编码、质量守恒和多 pass 流体管线。

## 视觉理解

这是一个保守粒子重积分 / SPH-like 流体案例，蓝橙液体带来自多 buffer 粒子质量、速度、density 场和 cubemap 高光。它应作为“GLSL 中做保守 advection / 粒子流体状态编码”的系统案例学习，不是普通海面、太空背景或体积云。

原始标签包括：particles, ca。

原始描述线索：Water flowing infinitely inside a looped space without gravity I think this shows the fully conservative nature of the algorithm quite well

## 代码理解与教学拆解

### 当前代码阅读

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

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Everflow 是一个保守粒子重积分 / SPH-like 流体案例。Common 用 `pack/unpack`、`encode/decode` 把粒子局部位置和速度压进 float；Buffer A 做 reintegration，Buffer B 根据压力、边界和鼠标力更新速度，Buffer C 汇总 density，Image pass 根据 density 梯度、cubemap 高光和颜色场渲染蓝橙液体。它适合学习 GLSL 中的状态编码、质量守恒和多 pass 流体管线。

学习要点：
- `pack/unpack` 和 `encode/decode` 可把粒子局部位置、速度和质量压进普通 float buffer。
- Reintegration pass 先把邻域粒子沿速度推进再按 overlap distribution 重沉积，是保持质量连续性的核心。
- Simulation pass 中把压力、边界法线和鼠标力分开处理，便于单独调试流体行为。
- Density pass 单独汇总质量/速度，让最终渲染只关心密度梯度、法线和 cubemap 高光。

练习方向：
- 第一阶段实现最小状态编码。把粒子局部位置、速度和质量编码进 RGBA/float，先写 `pack/unpack`、`encode/decode` 调试视图，并循环 300 帧检查数值漂移、溢出和边界跳变。
- 第二阶段做初始化和重置规则。明确第一帧、分辨率变化、鼠标重置时状态如何生成，输出粒子分布、质量和速度三张图，避免后续流体问题其实来自初始化。
- 第三阶段单独实现 reintegration pass。把邻域粒子沿速度推进后按 overlap distribution 重新沉积，并显示每个像素的输入质量、输出质量和质量差，验证保守性来自重沉积。
- 第四阶段实现 simulation pass。分别加入压力项、邻域速度、边界 SDF 法线和鼠标力，每次只开一个力，用速度方向/长度调试图观察它对流场的贡献。
- 第五阶段建立边界与交互。用简单圆形或盒形 SDF 替代复杂边界，检查压力在边界附近的反弹、堆积和漏液，再加入鼠标力测试局部扰动。
- 第六阶段做 density 汇总。Buffer C 单独汇总邻域质量和速度，输出 density、gradient、速度方向和颜色标记；Image pass 只根据这些场算法线、折射感、cubemap 高光和蓝橙调色。
- 第七阶段测试反馈顺序。故意交换 Buffer A/B/C 顺序、减少反馈帧数、清空历史状态，观察流体断裂、质量丢失和高光不稳定，建立多 pass 状态依赖的直觉。
- 第八阶段做关闭项对照。无边界、无鼠标、无 cubemap、低帧数、低精度编码五种版本分别截图；结论写清 musicstream 元数据不是视觉依赖，关键是状态编码、反馈顺序、保守重积分和足够帧数。

## 其他信息

### 可复用技巧

- `pack/unpack` 和 `encode/decode` 可把粒子局部位置、速度和质量压进普通 float buffer。
- Reintegration pass 先把邻域粒子沿速度推进再按 overlap distribution 重沉积，是保持质量连续性的核心。
- Simulation pass 中把压力、边界法线和鼠标力分开处理，便于单独调试流体行为。
- Density pass 单独汇总质量/速度，让最终渲染只关心密度梯度、法线和 cubemap 高光。
- musicstream 声明没有进入源码采样，真正依赖的是多 buffer 顺序、足够帧数和 cubemap。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

- 复查日期：2026-07-03
- 复查结论：这是一个保守粒子/流体模拟，不是普通水面 shading。它 fork 自 Paint streams，但核心更偏“粒子状态在 buffer 中重积分 + 压力/边界约束 + 密度渲染”。
- Pass 分工：Common 定义 `particle`，用 `pack/unpack`、`encode/decode` 把位置和速度压进 float；Buffer A 执行 `Reintegration()`，把上一阶段邻域粒子的分布重新沉积到当前像素；Buffer B 执行 `Simulation()`，根据 `Pf()`、邻域压力、速度和边界 SDF 更新粒子；Buffer C 汇总邻域质量/速度生成 density buffer；Image pass 从 density 计算法线、折射感和 cubemap 高光。
- 预览缺口：metadata 中有 musicstream，导致 资源缺口；当前源码未采样 `iChannel3` / `ch3`，主要依赖多 buffer 迭代稳定。真正的预览风险是帧数不足、buffer 顺序错误或分辨率变化导致粒子状态无法稳定循环。
- 可复用价值：适合作为“GLSL 中做保守 advection / SPH-like fluid”的教学案例。AI 复用时应保留 state encode/decode、reintegration/simulation/density 三阶段，而不是只拷贝最终 Image pass 的颜色混合。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为保守粒子重积分 / SPH-like 流体案例，不是普通水面、raymarch 场景或体积云。缩略图中的蓝橙液体带来自粒子质量/颜色场和 cubemap 高光，当前没有本地样张，需要用长帧反馈验证稳定循环。
- 技术定位：Common 用 `pack()` / `unpack()` / `encode()` / `decode()` 把粒子局部位置和速度压进 float；Buffer A 的 `Reintegration()` 把邻域粒子沿速度推进后按 overlap distribution 重新沉积，保持质量守恒；Buffer B 的 `Simulation()` 用 `Pf()`、邻域压力、边界法线和鼠标力更新速度；Buffer C 汇总邻域质量/速度生成 density；Image 根据 density 梯度算法线、采 cubemap 做反射高光，并用 `rho.w` 在橙/蓝之间着色。
- 运行依赖判断：shader.json 声明了 musicstream ch3，但源码没有采样 `iChannel3` / `ch3`；音乐不是模拟或渲染依赖。真正依赖的是 Buffer A/B/C 的反馈顺序、足够帧数和 cubemap 反射资源。
- 学习拆解建议：分别可视化 Buffer A reintegration 后的 `P.M.x` 质量、Buffer B 速度方向、Buffer C density 和 Image 最终高光；练习时先关闭边界 SDF 或鼠标力，观察保守重积分如何维持流体连续性。
