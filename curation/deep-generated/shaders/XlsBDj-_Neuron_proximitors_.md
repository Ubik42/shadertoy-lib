# ♫ Neuron proximitors 

```yaml
id: XlsBDj
name: ♫ Neuron proximitors 
author: patu
source_url: https://www.shadertoy.com/view/XlsBDj
local_folder: assets/love-top-1000/000128-XlsBDj-_Neuron_proximitors_
thumbnail: assets/love-top-1000/000128-XlsBDj-_Neuron_proximitors_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_audio_nearest_neighbor_points
draft_source: curation/generated/shaders/XlsBDj-_Neuron_proximitors_.md
```

## 视觉判断

这是一个音频驱动的 GPU 点状态网络：Buffer A 保存点的位置、速度、最近邻目标和音量采样，Image pass 把点与最近邻线段画成随音乐触发的发光关系图。它应作为“buffer 存粒子状态 + 音频控制拓扑连接”学习，不是云雾、体积场或真实几何场景。

原始标签包括：points, buffer。

原始描述线索：Evolution of my "Buffer computed points". https://shadertoy.com/view/XllBRj

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构为 self-feedback buffer + image，复杂度为 medium-high。

主要技术归类为：temporal-feedback: temporal feedback / accumulation；particle-state: GPU buffer point state；audio-reactive: audio / sound reactive；curve-segment: nearest-neighbor line rendering。

- GLSL 行数：127
- GLSL 字节数：3857
- 主要函数名：`SqDistancePtSegment`, `hash12`, `mainImage`

- bufferReads: 8
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:musicstream https://soundcloud.com/talayotiksound-recording/humanon-charade | 0:4dXGR8 |

## 重写简介

♫ Neuron proximitors 是一个音频驱动的 GPU 点状态网络。Buffer A 用前 64 行维护点的位置、速度、最近邻目标和音量采样；Image pass 读取这些状态，把点和最近邻线段画成会随音乐触发的发光关系图。它适合作为“buffer 存粒子状态 + 音频控制拓扑连接”的学习案例。

## 可复用技巧

- 用上一帧 buffer 保存点的位置、速度和触发强度，让 fragment shader 形成小型状态系统。
- 用音频频谱/波形改变连接阈值和发光强度，得到节拍驱动的拓扑变化。
- 用点到线段距离函数把最近邻关系渲染为细线，比直接画粒子更容易读出结构。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000128-XlsBDj-_Neuron_proximitors_/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是音频驱动的 self-feedback points shader。Buffer A 在前 64 行中维护点数据，Image pass 只负责把这些点和最近邻线段画出来。
- 关键实现：Buffer A 第 0 列保存点的位置和速度，第 1 列保存最近邻点位置和触发强度，第 2 列复制 musicstream 中的音量采样；每帧从上一帧 buffer 读回点状态并推进位置。第 1 列会遍历 64 个点，用 `distance` 找最近邻，并用音量 `vol` 改变连接阈值和触发状态。
- 绘制方式：Image pass 遍历 64 个点，读取两列点数据和第 2 列音量，用 `SqDistancePtSegment` 把最近邻连接画成细线，同时叠加点的光斑和颜色。它不是体积渲染，而是“buffer computed points + audio reactive nearest-neighbor graph”。
- 学习价值：适合作为“GPU buffer 存点状态、用音频控制拓扑连接”的小型案例。后续可复用到神经网络视觉、粒子关系图、节拍驱动线段生长等效果。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“多 pass 反馈 / 粒子状态 / 音频响应 / 线段距离渲染”。不归入 raymarching、SDF、体积云或材质光照案例；旧草稿里的 volumetric 判断来自机器误判。
- 源码证据：Buffer A 的第 0 列保存点位置和速度，第 1 列保存最近邻点与触发衰减，第 2 列复制 `musicstream` 采样。最近邻搜索只遍历 64 个点，核心控制是 `d < 1. - vol`，所以音量越高，连接阈值和触发状态越明显改变。
- 预览要求：需要连续帧让 Buffer A 状态稳定；音频通道可用 WebAudio/synthetic fallback 生成 FFT/waveform 纹理，但精确听感取决于原 SoundCloud 流是否可用。
- 教学拆法：先把 Buffer A 当成 64x3 的小数据表讲清楚，再看 Image pass 如何用 `SqDistancePtSegment` 把“数据关系”变成线段视觉。这个例子比大规模粒子系统更适合入门理解“buffer 即状态表”。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XlsBDj-_Neuron_proximitors_.md`
- Local folder: `assets/love-top-1000/000128-XlsBDj-_Neuron_proximitors_`
- Thumbnail: `assets/love-top-1000/000128-XlsBDj-_Neuron_proximitors_/thumbnail.jpg`
