# Dynamical Flame

```yaml
id: lld3z8
name: Dynamical Flame
author: cornusammonis
source_url: https://www.shadertoy.com/view/lld3z8
local_folder: assets/love-top-1000/000116-lld3z8-Dynamical_Flame
thumbnail: assets/love-top-1000/000116-lld3z8-Dynamical_Flame/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lld3z8-Dynamical_Flame.md
```

## 视觉判断

初步视觉判断：Dynamical Flame 主要归入 space-astronomy: 太空 / 星云 / 行星；fire-energy: 火焰 / 能量 / 发光体；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：flame, diffusion, advection, reaction。

原始描述线索：A flaming dynamical system. Click to interact, press spacebar to reset.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：221
- GLSL 字节数：7545
- 主要函数名：`advect`, `contrast`, `diagH`, `diagV`, `gaussian`, `mainImage`, `nl`, `normz`, `reset`

- bufferReads: 0
- textureSamples: 31
- loops: 1
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png<br>3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Dynamical Flame 是一个太空、星云或天体视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 lighting / material shading、simulation / iterative state、postprocess / screen filter、audio / sound reactive。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-lld3z8-Dynamical_Flame/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

这不是太空星云类 shader，而是一个 self-feedback 反应-扩散 / 动力系统火焰。核心状态存在 Buf A 中，Image pass 只是把这个二维位移/速度场转成纹理折射和火焰色。后续检索时应优先标记为“动态火焰”“反馈模拟”“advection/reaction”，而不是按缩略图颜色误归到 astronomy。

源码关键路径：

- Buf A 维护反馈场，主要函数是 `nl`、`gaussian`、`advect`、`diagH`、`diagV` 和 `mainImage`。
- `reset()` 读取 keyboard 输入，Space 会把状态重置到初始纹理驱动的场。
- `advect()` 从上一帧 buffer 采样，并结合邻域高斯模糊做场的迁移。
- 主循环把相邻向量差送入 `nl()` 非线性函数，再通过 `diagH()` / `diagV()` 组合对角方向传播，形成五步左右的 advection/reaction 迭代。
- 鼠标按下时会把鼠标位置附近的位移注入 `du`，因此画面可被交互扰动。
- Image pass 从 buffer 读取场，用它偏移底图采样，再用红橙混合、sigmoid/contrast 之类的后处理生成火焰亮部。

可学习点：

- 用一个 RGBA buffer 同时存位移和速度，适合学习“图像空间状态场”如何被反馈驱动。
- 火焰不是粒子系统，而是通过非线性场、邻域传播和纹理折射生成，适合作为程序火焰的轻量参考。
- 交互输入没有直接绘制图形，而是修改动力系统状态，这类写法更适合做“可扰动流体/火焰/能量场”。
- 本条不应归为音频响应；自动分类里的 audio-reactive 是误判。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lld3z8-Dynamical_Flame.md`
- Local folder: `assets/love-top-1000/000116-lld3z8-Dynamical_Flame`
- Thumbnail: `assets/love-top-1000/000116-lld3z8-Dynamical_Flame/thumbnail.jpg`
