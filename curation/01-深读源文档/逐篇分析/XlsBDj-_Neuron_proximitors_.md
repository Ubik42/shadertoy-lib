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
```

## 简介

♫ Neuron proximitors 是一个音频驱动的 GPU 点状态网络。Buffer A 用前 64 行维护点的位置、速度、最近邻目标和音量采样；Image pass 读取这些状态，把点和最近邻线段画成会随音乐触发的发光关系图。它适合作为“buffer 存粒子状态 + 音频控制拓扑连接”的学习案例。

## 视觉理解

这是一个音频驱动的 GPU 点状态网络：Buffer A 保存点的位置、速度、最近邻目标和音量采样，Image pass 把点与最近邻线段画成随音乐触发的发光关系图。它应作为“buffer 存粒子状态 + 音频控制拓扑连接”学习，不是云雾、体积场或真实几何场景。

原始标签包括：points, buffer。

原始描述线索：Evolution of my "Buffer computed points". https://shadertoy.com/view/XllBRj

## 代码理解与教学拆解

### 当前代码阅读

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

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：音频、鼠标、键盘与交互控制、流体、粒子、反应扩散与元胞自动机、云、雾、烟与体积积分。难度 4，定位：核心样本。

学习说明：

♫ Neuron proximitors 是一个音频驱动的 GPU 点状态网络。Buffer A 用前 64 行维护点的位置、速度、最近邻目标和音量采样；Image pass 读取这些状态，把点和最近邻线段画成会随音乐触发的发光关系图。它适合作为“buffer 存粒子状态 + 音频控制拓扑连接”的学习案例。

学习要点：
- 用上一帧 buffer 保存点的位置、速度和触发强度，让 fragment shader 形成小型状态系统。
- 用音频频谱/波形改变连接阈值和发光强度，得到节拍驱动的拓扑变化。
- 用点到线段距离函数把最近邻关系渲染为细线，比直接画粒子更容易读出结构。
- Buffer A 前 64 行的固定列布局就是状态表：第 0 列点运动，第 1 列最近邻/触发，第 2 列音量采样。

练习方向：
- 把 Buffer A 当作 64x3 状态表显示：第 0 列点位置/速度，第 1 列最近邻/触发，第 2 列音量采样。这个案例适合从“纹理就是数据表”入手，而不是先看最终发光网络。每个像素列都有固定语义，上一帧输出会成为下一帧状态。
- 先不用音乐，只用固定阈值更新最近邻连接，确认 64 个点之间的 nearest-neighbor graph 如何形成。让点慢慢移动，观察最近邻目标如何切换、连接线如何重组。这个阶段能把拓扑逻辑和音频输入分离，避免把所有变化都误归因于音乐。
- 加入 musicstream 或合成音量，让音量控制连接阈值和触发强度，对比直接把音量乘颜色和改变拓扑结构的视觉差异。前者只是亮度随音乐跳，后者会让哪些点相连也随音乐变化，画面结构会更有生命感和节拍响应。
- 在 Image pass 中用 `SqDistancePtSegment` 渲染点到最近邻的线段，再叠加点光斑，理解“数据关系 -> 图形线段”的转换。最近邻关系本身只是 Buffer A 里的索引/坐标数据，真正被看见是因为 Image pass 把点到线段距离转成 mask 和 glow。
- 做一个 debug view，分别显示点位置、最近邻目标、触发衰减和音量纹理，训练用 buffer 固定列管理小型状态系统。这个调试视图应长期保留，因为一旦反馈 buffer 出现清屏、采样或初始化错误，最终图像只会表现为随机断线，很难直接定位问题。
- 增加状态纹理表格视图。把 64 行点按索引列出位置、速度、最近邻坐标、触发值和音量样本，允许点击某个点高亮它的连接边。
- 做最近邻搜索 stepper。逐个候选点显示距离比较、当前最小值和最终目标，帮助读者理解这不是神经网络模型推理，而是小规模 brute-force 拓扑更新。
- 建音频映射 A/B。固定阈值、音量乘颜色、音量改连接阈值三版并排，说明真正有结构变化的是拓扑阈值，而不仅是发光强度。
- 做反馈初始化诊断。显示第 0 帧 hash 初始化、上一帧读回、边界反弹/速度更新和触发衰减，方便排查 buffer feedback 黑屏或随机抖动。
- 前端展示建议：提供 state texture viewer、nearest-neighbor inspector、audio mapping compare、selected point focus 和 musicstream fallback 状态。

## 其他信息

### 可复用技巧

- 用上一帧 buffer 保存点的位置、速度和触发强度，让 fragment shader 形成小型状态系统。
- 用音频频谱/波形改变连接阈值和发光强度，得到节拍驱动的拓扑变化。
- 用点到线段距离函数把最近邻关系渲染为细线，比直接画粒子更容易读出结构。
- 将点状态、最近邻目标和音量采样分别放在固定列里，调试时可以单独显示每个状态通道。
- 音量越高连接阈值越明显变化，这类映射比直接把音量乘到颜色上更有结构感。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是音频驱动的 self-feedback points shader。Buffer A 在前 64 行中维护点数据，Image pass 只负责把这些点和最近邻线段画出来。
- 关键实现：Buffer A 第 0 列保存点的位置和速度，第 1 列保存最近邻点位置和触发强度，第 2 列复制 musicstream 中的音量采样；每帧从上一帧 buffer 读回点状态并推进位置。第 1 列会遍历 64 个点，用 `distance` 找最近邻，并用音量 `vol` 改变连接阈值和触发状态。
- 绘制方式：Image pass 遍历 64 个点，读取两列点数据和第 2 列音量，用 `SqDistancePtSegment` 把最近邻连接画成细线，同时叠加点的光斑和颜色。它不是体积渲染，而是“buffer computed points + audio reactive nearest-neighbor graph”。
- 学习价值：适合作为“GPU buffer 存点状态、用音频控制拓扑连接”的小型案例。后续可复用到神经网络视觉、粒子关系图、节拍驱动线段生长等效果。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“多 pass 反馈 / 粒子状态 / 音频响应 / 线段距离渲染”。不归入 raymarching、SDF、体积云或材质光照案例；旧草稿里的 volumetric 判断来自机器误判。
- 源码证据：Buffer A 的第 0 列保存点位置和速度，第 1 列保存最近邻点与触发衰减，第 2 列复制 `musicstream` 采样。最近邻搜索只遍历 64 个点，核心控制是 `d < 1. - vol`，所以音量越高，连接阈值和触发状态越明显改变。
- 预览要求：需要连续帧让 Buffer A 状态稳定；音频通道可用 WebAudio/synthetic fallback 生成 FFT/waveform 纹理，但精确听感取决于原 SoundCloud 流是否可用。
- 教学拆法：先把 Buffer A 当成 64x3 的小数据表讲清楚，再看 Image pass 如何用 `SqDistancePtSegment` 把“数据关系”变成线段视觉。这个例子比大规模粒子系统更适合入门理解“buffer 即状态表”。
