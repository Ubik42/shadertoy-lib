# One Way Trip

```yaml
id: WlSSWV
name: One Way Trip
author: PVM
source_url: https://www.shadertoy.com/view/WlSSWV
local_folder: assets/love-top-1000/000138-WlSSWV-One_Way_Trip
thumbnail: assets/love-top-1000/000138-WlSSWV-One_Way_Trip/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

One Way Trip 是一个单 pass 4k intro / demoscene 分形旅程 shader。核心距离估计器 `de` 结合 `pitpath`、Mandelbox/Amazing Surface 风格 folding 和缩放生成隧道空间，`march/normal/ao/shadow/shade` 提供可见性和材质，`campath` 与 `logo` 组织镜头路径和片头片尾段落。它适合学习短代码分形、演出时间轴和配乐同步。

## 视觉理解

这是一个单 pass 4k intro / demoscene 分形旅程案例，核心是 Mandelbox/Amazing Surface 风格 folding、隧道式 `pitpath`、时间轴镜头和片头片尾段落调度。它应归入 performance-codegolf / demoscene journey，不是简单太空背景或音频可视化。

原始标签包括：intro, 4k, demoscene。

原始描述线索："One Way Trip" by PVM Ranked 2nd in the 4 kbytes compo at Evoke 2019, Germany. Code: Kali, Music: Uctumi You can download Windows 4kbyte executable from: http://pungas.space/releases/pvm-owtr.zip +PVM Info: http://pungas.space

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive。

- GLSL 行数：356
- GLSL 字节数：13467
- 主要函数名：`ao`, `campath`, `de`, `logo`, `lookat`, `mainImage`, `march`, `normal`, `pitpath`, `rect`, `rot2D`, `rot2Ddeg`, `shade`, `shadow`, `tri`

- bufferReads: 0
- textureSamples: 0
- loops: 6
- noiseMentions: 0
- raymarchMentions: 2
- sdfMentions: 4
- lightingMentions: 16
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:musicstream https://soundcloud.com/pablo-andrioli/uctumi-alien-reefs-wip | 0:4dfGRr |

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：空间重复、镜像、折叠与分形距离估计、音频、鼠标、键盘与交互控制、星空、星云、行星与宇宙尺度。难度 5，定位：参考样本。

学习说明：

One Way Trip 是一个单 pass 4k intro / demoscene 分形旅程 shader。核心距离估计器 `de` 结合 `pitpath`、Mandelbox/Amazing Surface 风格 folding 和缩放生成隧道空间，`march/normal/ao/shadow/shade` 提供可见性和材质，`campath` 与 `logo` 组织镜头路径和片头片尾段落。它适合学习短代码分形、演出时间轴和配乐同步。

学习要点：
- `de` 是单 pass 分形旅程的核心入口：`pitpath` 决定隧道/旅程空间，Mandelbox/Amazing Surface 风格 folding 和缩放提供高密度结构。
- `march/normal/ao/shadow/shade` 组成可见性和材质链路，代码虽短但仍能拆成标准 raymarch 阅读层。
- `campath` 负责镜头运动，`logo` 负责片头/片尾段落，几何效果始终服务 demoscene 演出结构。
- musicstream 更像配乐和同步线索，源码没有典型 FFT 频谱采样；视觉主线仍是固定时间轴驱动。
- 这类 4k intro 不适合作为通用框架直接复用，应拆成距离估计、镜头路径、段落调度、配乐同步四个入口。

练习方向：
- 第一阶段把 `de` 展开成“路径偏移、folding、缩放、最终距离”四段伪代码。先把距离估计器从压缩表达里还原出来，再观察每段对隧道/旅程空间的贡献。
- 第二阶段为 `de` 做局部切片和法线色预览，固定相机不动只看几何结构。短代码分形旅程很容易被镜头速度掩盖核心距离估计。
- 第三阶段固定 `campath` 到几个关键时间点，分别记录相机位置、目标点、速度感和画面段落。demoscene 作品的几何往往服务时间轴，不能只截一个时间点理解。
- 第四阶段关闭 `logo`/片头片尾，只保留中段分形旅程，看核心几何是否仍成立。再反过来只看 `logo` 段，理解片头片尾和主效果如何在同一个 pass 中切换。
- 第五阶段分别禁用 AO、shadow、shade 中的某一项，整理短代码材质链路的贡献。4k intro 代码短，但仍包含可见性、遮蔽、阴影、调色等标准 raymarch 层。
- 第六阶段对照 musicstream 元数据和源码采样路径，确认它更像配乐/演出同步线索，而不是 FFT 驱动几何。文档里要避免把它误标为音频响应 shader。
- 第七阶段画出 0-60 秒时间轴：logo、分形旅程、镜头加速、转场、片尾分别标记。把 shader 当作演出作品读，而不是当一个静态场景读。
- 第八阶段做一个 30 秒原创 mini intro：一个 `de`、一个 `campath`、一个 logo reveal，复用“距离估计 + 镜头路径 + 段落调度”的结构，不复用原题材和视觉表达。

## 其他信息

### 可复用技巧

- `de()` 将 path、folding 和缩放合在一起，是短代码分形旅程的核心入口。
- `campath` 可以把固定镜头、速度感和段落切换绑在同一条时间轴上。
- `logo` / 片头片尾逻辑适合学习 demoscene 中“效果段落”如何服务演出结构。
- 单 pass 4k intro 代码高度压缩，复用前应先展开 distance estimator、march、shading 和 timeline。
- musicstream 更像配乐或同步线索，不是 FFT 驱动的视觉输入。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的 4k intro / demoscene shader，视觉由时间轴驱动，没有额外 buffer 管线。
- 关键实现：`de()` 是核心距离估计器，结合 `pitpath` 做隧道/旅程式空间路径，内部有 Mandelbox / Amazing Surface 风格的 folding 和缩放；`march()` 负责 raymarch，`normal`、`ao`、`shadow`、`shade` 负责法线、环境遮蔽、阴影和材质，`campath` 与 `logo` 控制镜头运动和片头/片尾视觉段落。
- 资源与同步：metadata 里挂了 SoundCloud `musicstream`，用途更接近演出时间同步；源码主视觉路径没有体现典型 FFT 频谱采样。当前本地预览应优先保证固定时间轴播放，再考虑音频同步。
- 学习价值：适合作为“单 pass 分形旅程 + demoscene 编排”的样本。后续如果要生成隧道、旅程、Logo reveal 或音乐同步 intro，可以把它拆成距离估计、镜头路径、段落调度三类知识点。

### 质量审计记录

审计结论：这是单 pass 4k intro / demoscene 分形旅程案例，源码授权需要单独确认。它应放在 composition.performance-codegolf / demoscene journey 节点，而不是简单太空背景或音频可视化。

教学拆解应按演出结构讲：`de` 结合 `pitpath`、folding 和缩放生成隧道式分形空间，`march/normal/ao/shadow/shade` 提供主可见性与材质，`campath` 组织镜头路径，`logo` 负责片头/片尾段落。musicstream 更像演出配乐或时间同步线索，源码没有典型 FFT 频谱采样，因此视觉主线仍是时间轴驱动的分形旅程。

质量边界：这类 4k intro 的代码通常高度压缩、段落调度紧耦合，适合拆概念，不适合直接当通用 raymarch 框架。手册中应把它拆成距离估计、镜头路径、段落调度、配乐同步四个阅读入口。
