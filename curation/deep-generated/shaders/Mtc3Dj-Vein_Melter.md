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
draft_source: curation/generated/shaders/Mtc3Dj-Vein_Melter.md
```

## 视觉判断

这是一个 self-feedback 脉络/枝晶动力系统，核心是 buffer 中的方向场、divergence-like 标量、advection、curl、laplacian 和 blur 共同生成暗红色“vein”纹理。它应归入 dendritic feedback / 反应扩散邻近系统，不是未分类抽象纹理、普通后处理或音频 shader。

原始标签包括：diffusion, system, reaction, veins, dynamical, dendrites。

原始描述线索：A dendritic dynamical system. Click to paint.

## 代码理解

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

## 重写简介

Vein Melter 是一个 self-feedback 脉络/枝晶动力系统。Buffer A 把 `xy` 当作方向/流场、`z` 当作 divergence-like 标量，`advect` 从上一帧 3x3 邻域采样并计算 curl、div、laplacian 和 blur，再用多步循环形成暗红脉络纹理。鼠标可注入扰动，Space 从噪声纹理 reset。它适合作为 dendritic feedback、advection 和可视化动力系统入门案例。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这是视觉动力系统，不是严格 reaction-diffusion、生物流体或医学脉管模拟。
- Image pass 主要把 `xy` 长度染成暗红脉络，真正需要学习的是 Buffer A 状态更新而不是最终调色。
- 鼠标和 Space 只负责扰动/reset，不能把它当成完整交互绘画系统。
- 缩略图无法展示反馈场稳定过程，教学预览应包含 reset、鼠标注入和自然扩散三个阶段。
- thumbnail: assets/love-top-1000/000134-Mtc3Dj-Vein_Melter/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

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

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Mtc3Dj-Vein_Melter.md`
- Local folder: `assets/love-top-1000/000134-Mtc3Dj-Vein_Melter`
- Thumbnail: `assets/love-top-1000/000134-Mtc3Dj-Vein_Melter/thumbnail.jpg`

## 质量审计记录

审计结论：这是 self-feedback 脉络/枝晶动力系统案例，源码没有明确统一许可证。它应放在 systems.simulation-fluid-particles / dendritic feedback 节点，而不是音频响应、普通后处理或未分类抽象纹理。

教学拆解应以 Buffer A 的状态更新为主：`xy` 保存主方向/流场，`z` 保存 divergence-like 标量；`advect` 从上一帧 3x3 邻域采样，同时产出 curl、div、laplacian 和 blur；`STEPS=40` 的循环根据 curl 旋转 offset 并累计模糊场，最后把自放大、拉普拉斯、散度、归一化方向和边界缩放混在一起更新。鼠标可注入方向扰动，Space 从噪声纹理 reset。

质量边界：这是视觉动力系统，不是严格 reaction-diffusion 或生物流体模型；Image pass 主要只是把 `xy` 长度染成暗红脉络。手册中应配 Buffer A 状态图，并与 Satin Flow、fluid solver 类反馈案例对照。
