# Vein Melter

```yaml
id: Mtc3Dj
name: Vein Melter
author: cornusammonis
source_url: https://www.shadertoy.com/view/Mtc3Dj
local_folder: assets/love-top-1000/000134-Mtc3Dj-Vein_Melter
thumbnail: assets/love-top-1000/000134-Mtc3Dj-Vein_Melter/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Vein Melter 是一个 self-feedback 脉络/枝晶动力系统。Buffer A 把 `xy` 当作方向/流场、`z` 当作 divergence-like 标量，`advect` 从上一帧 3x3 邻域采样并计算 curl、div、laplacian 和 blur，再用多步循环形成暗红脉络纹理。鼠标可注入扰动，Space 从噪声纹理 reset。它适合作为 dendritic feedback、advection 和可视化动力系统入门案例。

## 视觉理解

这是一个 self-feedback 脉络/枝晶动力系统，核心是 buffer 中的方向场、divergence-like 标量、advection、curl、laplacian 和 blur 共同生成暗红色“vein”纹理。它应归入 dendritic feedback / 反应扩散邻近系统，不是未分类抽象纹理、普通后处理或音频 shader。

原始标签包括：diffusion, system, reaction, veins, dynamical, dendrites。

原始描述线索：A dendritic dynamical system. Click to paint.

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：116
- GLSL 字节数：3788
- 主要函数名：`advect`, `mainImage`, `normz`, `reset`, `rot`

- bufferReads: 0
- textureSamples: 5
- loops: 1
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png<br>3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

Vein Melter 是一个 self-feedback 脉络/枝晶动力系统。Buffer A 把 `xy` 当作方向/流场、`z` 当作 divergence-like 标量，`advect` 从上一帧 3x3 邻域采样并计算 curl、div、laplacian 和 blur，再用多步循环形成暗红脉络纹理。鼠标可注入扰动，Space 从噪声纹理 reset。它适合作为 dendritic feedback、advection 和可视化动力系统入门案例。

学习要点：
- `advect()` 一次性返回 curl、div、laplacian 和 blur，很适合拆成中间调试层观察。
- `xy` 保存方向/流场、`z` 保存 divergence-like 标量，用少量通道表达脉络动力系统。
- 鼠标注入方向扰动比直接画颜色更适合测试系统的自组织能力。
- Space reset 从噪声纹理重新初始化，便于比较不同初始状态下的枝晶演化。

练习方向：
- 第一阶段先看 Buffer A 状态。分别显示 `xy` 方向、方向长度、`z` divergence-like 标量、curl、div、laplacian 和 blur，先建立状态场直觉；最终暗红调色放到最后处理。
- 第二阶段单独实现 `advect()`。用 3x3 邻域采样一次性返回 curl/div/laplacian/blur，并用固定输入图案测试每个派生量：直线场、旋涡场、点源场和噪声场。
- 第三阶段拆 `STEPS=40` 循环。先只根据 curl 旋转 offset 并累计 blur，再逐项加入自放大、拉普拉斯、散度、归一化方向和边界缩放；每加一项都保存状态图，说明枝晶从哪里长出来。
- 第四阶段做输入扰动对照。比较自然演化、鼠标局部方向扰动、Space 噪声 reset 三种模式，记录 reset 后 1/10/60/300 帧的枝晶/脉络形成过程。
- 第五阶段调稳定区间。扫描 self-amplification、laplacian 权重、divergence 权重、blur 半径和 decay，记录系统何时爆白、死黑、碎成噪声或形成稳定脉络。
- 第六阶段把 Image pass 当可视化层。最后才读取 `xy` 长度做暗红染色、底纹混合、暗角和后期对比；明确核心学习对象是 self-feedback dendritic state，不是红色调色本身。
- 第七阶段与其他反馈模拟对照。把它和流体 solver、reaction-diffusion、Sinking feedback 星云放在一起，比较状态通道、邻域采样、外部输入和稳定性控制。
- 最后写边界说明：它是视觉动力系统，不是严格 reaction-diffusion、生物流体或真实脉络生长模型；复用应保留状态/导数/反馈分层，而不是只复制最终颜色。

### 学习拆解与前端展示补充

- 推荐学习定位：这是枝晶/脉络 self-feedback 的入门核心样本，比 Satin Flow 更短，适合先学状态通道、advect 派生量和鼠标扰动。
- 前端分层建议：显示 `xy` 方向场、`z` 标量、curl、div、laplacian、blur、40 步累积、鼠标注入和最终暗红调色。
- 交互展示重点：提供自然演化、鼠标绘制、Space reset 三段录制，让用户看到它不是静态纹理，而是反馈系统。
- 技术边界：它不是医学血管、生物生长或严格反应扩散，核心是视觉动力系统的邻域反馈。
- 前端展示建议：做成“Vein feedback 状态场页”，用状态通道 tabs 和稳定性参数表解释脉络如何生长。

## 其他信息

### 可复用技巧

- `advect()` 同时返回 curl、div、laplacian 和 blur，适合把反馈场拆成可观察的调试层。
- 用 `xy` 保存方向/流场、`z` 保存 divergence-like 标量，可以用很少通道表达脉络动力系统。
- 鼠标注入方向扰动比直接画颜色更适合测试系统的自组织能力。
- Space reset 从噪声纹理重新初始化，便于比较不同初始状态下的枝晶演化。

### 局限

- 这是视觉动力系统，不是严格 reaction-diffusion、生物流体或医学脉管模拟。
- Image pass 主要把 `xy` 长度染成暗红脉络，真正需要学习的是 Buffer A 状态更新而不是最终调色。
- 鼠标和 Space 只负责扰动/reset，不能把它当成完整交互绘画系统。
- 缩略图无法展示反馈场稳定过程，教学预览应包含 reset、鼠标注入和自然扩散三个阶段。

### 二次复查记录

复查日期：2026-07-03

这是一个 self-feedback dendritic / vein dynamical system。机器初稿里的 lighting、audio-reactive 判断不准确；源码没有音频输入，主要价值是 advection、curl/divergence、laplacian 和 gaussian blur 组合出的脉络状反应扩散纹理。

源码关键路径：

- Buf A 维护三通道状态：`xy` 是主要方向/流场，`z` 是 divergence-like 标量。
- `advect()` 从上一帧 buffer 反向采样 3x3 邻域，同时计算 `curl`、`div`、`lapl` 和 `blur`。
- 主循环 `STEPS=40`，每次根据 `curl` 旋转 offset，并累计模糊场 `ab`，形成长程脉络/枝晶结构。
- `tab = amp * ab.xy + ls * lapl.xy + norm * sp + uv.xy * ds * sd` 把自放大、拉普拉斯、散度和归一化方向混在一起更新。
- 鼠标按下会在局部注入方向扰动；Space reset 从噪声纹理重新初始化。
- Image pass 只读取 buffer 中 `xy` 的长度，再混合底部纹理和暗红色，得到“vein melter”的染色效果。

可学习点：

- 适合归入 reaction/advection/dendritic feedback，不适合按普通后处理或音频 shader 索引。
- `advect()` 一次性返回 curl/div/lapl/blur 的结构很适合拆解学习。
- 和 `Satin Flow` 同作者、同类反馈思想，但本条更短，更适合当入门版本。

### 质量审计记录

审计结论：这是 self-feedback 脉络/枝晶动力系统案例，源码没有明确统一许可证。它应放在 systems.simulation-fluid-particles / dendritic feedback 节点，而不是音频响应、普通后处理或未分类抽象纹理。

教学拆解应以 Buffer A 的状态更新为主：`xy` 保存主方向/流场，`z` 保存 divergence-like 标量；`advect` 从上一帧 3x3 邻域采样，同时产出 curl、div、laplacian 和 blur；`STEPS=40` 的循环根据 curl 旋转 offset 并累计模糊场，最后把自放大、拉普拉斯、散度、归一化方向和边界缩放混在一起更新。鼠标可注入方向扰动，Space 从噪声纹理 reset。

质量边界：这是视觉动力系统，不是严格 reaction-diffusion 或生物流体模型；Image pass 主要只是把 `xy` 长度染成暗红脉络。手册中应配 Buffer A 状态图，并与 Satin Flow、fluid solver 类反馈案例对照。
