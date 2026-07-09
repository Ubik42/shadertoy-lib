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
draft_source: curation/generated/shaders/WlSSWV-One_Way_Trip.md
```

## 视觉判断

这是一个单 pass 4k intro / demoscene 分形旅程案例，核心是 Mandelbox/Amazing Surface 风格 folding、隧道式 `pitpath`、时间轴镜头和片头片尾段落调度。它应归入 performance-codegolf / demoscene journey，不是简单太空背景或音频可视化。

原始标签包括：intro, 4k, demoscene。

原始描述线索："One Way Trip" by PVM Ranked 2nd in the 4 kbytes compo at Evoke 2019, Germany. Code: Kali, Music: Uctumi You can download Windows 4kbyte executable from: http://pungas.space/releases/pvm-owtr.zip +PVM Info: http://pungas.space

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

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

## 重写简介

One Way Trip 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、fractal iteration / folding、lighting / material shading。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000138-WlSSWV-One_Way_Trip/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的 4k intro / demoscene shader，视觉由时间轴驱动，没有额外 buffer 管线。
- 关键实现：`de()` 是核心距离估计器，结合 `pitpath` 做隧道/旅程式空间路径，内部有 Mandelbox / Amazing Surface 风格的 folding 和缩放；`march()` 负责 raymarch，`normal`、`ao`、`shadow`、`shade` 负责法线、环境遮蔽、阴影和材质，`campath` 与 `logo` 控制镜头运动和片头/片尾视觉段落。
- 资源与同步：metadata 里挂了 SoundCloud `musicstream`，用途更接近演出时间同步；源码主视觉路径没有体现典型 FFT 频谱采样。当前本地预览应优先保证固定时间轴播放，再考虑音频同步。
- 学习价值：适合作为“单 pass 分形旅程 + demoscene 编排”的样本。后续如果要生成隧道、旅程、Logo reveal 或音乐同步 intro，可以把它拆成距离估计、镜头路径、段落调度三类知识点。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WlSSWV-One_Way_Trip.md`
- Local folder: `assets/love-top-1000/000138-WlSSWV-One_Way_Trip`
- Thumbnail: `assets/love-top-1000/000138-WlSSWV-One_Way_Trip/thumbnail.jpg`

## 质量审计记录

审计结论：这是单 pass 4k intro / demoscene 分形旅程案例，源码授权需要单独确认。它应放在 composition.performance-codegolf / demoscene journey 节点，而不是简单太空背景或音频可视化。

教学拆解应按演出结构讲：`de` 结合 `pitpath`、folding 和缩放生成隧道式分形空间，`march/normal/ao/shadow/shade` 提供主可见性与材质，`campath` 组织镜头路径，`logo` 负责片头/片尾段落。musicstream 更像演出配乐或时间同步线索，源码没有典型 FFT 频谱采样，因此视觉主线仍是时间轴驱动的分形旅程。

质量边界：这类 4k intro 的代码通常高度压缩、段落调度紧耦合，适合拆概念，不适合直接当通用 raymarch 框架。手册中应把它拆成距离估计、镜头路径、段落调度、配乐同步四个阅读入口。
