# [4k] The vanishing of Ashlar

```yaml
id: 3sBBRK
name: [4k] The vanishing of Ashlar
author: NuSan
source_url: https://www.shadertoy.com/view/3sBBRK
local_folder: assets/love-top-1000/000124-3sBBRK-_4k_The_vanishing_of_Ashlar
thumbnail: assets/love-top-1000/000124-3sBBRK-_4k_The_vanishing_of_Ashlar/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

[4k] The vanishing of Ashlar 是一个 PC 4k intro 风格的路径追踪/解析几何演出案例。Buffer A 用多次 bounce path tracing 和 `box`、`frontocta`、`octaedge`、`insidedist` 组合 Ashlar 几何空间，Image pass 负责 bloom、调色和淡入淡出。它适合作为 demoscene 短代码、解析几何构造、音乐时间同步和演出节奏控制的学习样本。

## 视觉理解

这是一个 PC 4k intro 风格的路径追踪/解析几何演出案例，核心是小体积代码中的 Ashlar 几何重构、bounce path tracing、bloom 后处理和音乐时间同步。它更适合放在 demoscene / code-size / 演出节奏专题中学习，而不是普通 SDF 示例或音频可视化。

原始标签包括：intro, 4k, outline。

原始描述线索：The vanishing of Ashlar by NuSan, PC 4k intro made for Outline Online 2020

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：426
- GLSL 字节数：12764
- 主要函数名：`box`, `frontocta`, `insidedist`, `mainImage`, `octaedge`, `rnd`, `rnd23`, `rnd31`, `rnd33`, `rot`, `sat`

- bufferReads: 0
- textureSamples: 2
- loops: 4
- noiseMentions: 2
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer00.png<br>2:musicstream https://soundcloud.com/nusan_fx/the-vanishing-of-ashlar | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、PBR、BRDF、粗糙度与金属度。难度 5，定位：参考样本。

学习说明：

[4k] The vanishing of Ashlar 是一个 PC 4k intro 风格的路径追踪/解析几何演出案例。Buffer A 用多次 bounce path tracing 和 `box`、`frontocta`、`octaedge`、`insidedist` 组合 Ashlar 几何空间，Image pass 负责 bloom、调色和淡入淡出。它适合作为 demoscene 短代码、解析几何构造、音乐时间同步和演出节奏控制的学习样本。

学习要点：
- Buffer A 是主渲染 pass，`SAMPLE_COUNT=30` 并做多 bounce path tracing；Image pass 只负责 bloom、调色、淡入淡出和最终演出包装。
- `box/frontocta/octaedge/insidedist` 等少量解析几何函数组合出 Ashlar 的盒体/八面体空间，体现 4k intro 用极少 primitive 建立识别度的方式。
- 固定几何、固定镜头和固定段落节奏让路径追踪代码可以大幅压缩，不需要完整通用材质系统。
- SoundCloud 主要负责在线版本时间同步，原始 GPU synth 不可移植；它不是 FFT 频谱驱动视觉。
- 学习时应把“解析几何重构”“bounce path tracing”“Image pass bloom 后期”“音乐时间轴演出”拆成四层。

练习方向：
- 第一阶段只保留核心解析几何。用 `box`、`frontocta`、`octaedge`、`insidedist` 做灰模 Ashlar 空间，输出当前命中 primitive 类型、距离和法线；先看几何，不看 bloom。
- 第二阶段拆 Buffer A path tracing。把 bounce 数设为 1、2、4，对比固定镜头下多次反射对空间深度、亮面互相照亮、噪声和代码成本的贡献。
- 第三阶段关闭 Image pass 包装。先只看 Buffer A 原始 path tracing 结果，再逐步恢复 bloom、fade、调色和淡入淡出；区分渲染本体和演出后期。
- 第四阶段抽时间线关键帧。按音乐/演出时间抽 5-8 个关键时刻，标注几何重构、消失、镜头状态、fade 段落和亮度变化；理解 4k intro 不是单帧场景。
- 第五阶段整理 demoscene 压缩策略。记录哪些几何被复用、哪些材质被固定、哪些镜头被硬编码，说明固定镜头/固定段落如何让 path tracing 代码大幅压缩。
- 第六阶段独立说明音乐同步。SoundCloud/音乐时间主要提供在线同步，不是 FFT 频谱驱动；视觉变化主要由演出时间控制，不能误分类为音频可视化。
- 第七阶段做原创 mini intro。用自有 primitive 重做一个 20 秒短演出，复用 Common、Buffer A、Image pass 分工、bounce path tracing 和时间线结构，不复用原题材。
- 最后把它归入 demoscene path traced intro：学习解析几何、bounce 渲染、Image 后期和演出节奏，不按普通 SDF 场景整理。

- 增加 pass 演出结构面板。显示 Common、Buffer A path tracing、Image bloom/fade、SoundCloud 时间同步的职责和数据流，避免把它误读成单 pass 几何 shader。
- 做 Ashlar 解析几何 inspector。分别展示 `box`、`frontocta`、`octaedge`、`insidedist` 的命中区域、法线、primitive 类型和组合后的几何重构状态。
- 建 bounce path tracing 对照。比较 1/2/4 bounce、`SAMPLE_COUNT=30` 原始结果、噪声、间接照明、反射深度和代码体积取舍，说明 4k intro 如何靠固定场景压缩渲染器。
- 做时间线关键帧 strip。按演出时间抽几何重构、消失、亮度爆发、fade 段落和镜头状态，把音乐同步作为导演时间轴，而不是 FFT 频谱驱动。
- 前端展示建议：提供 demoscene-pass graph、Ashlar-primitive inspector、bounce-count comparison、raw-vs-bloom/fade toggle、timeline keyframe strip、musicstream sync badge 和“PC4k 路径追踪 intro 非普通 SDF 场景”提示。

## 其他信息

### 可复用技巧

- 用极少的解析 primitive 组合出可反复重构的空间，适合 4k intro 和短代码演出。
- Buffer A 负责高成本 path tracing，Image pass 只做 bloom、调色和淡入淡出，pass 分工清晰。
- 多次 bounce 不一定要完整通用材质系统，固定几何和固定演出镜头可以大幅压缩代码。
- SoundCloud 在在线版本里主要承担配乐/同步，学习时应把几何与时间轴先拆出来。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是 PC 4k intro 风格的多 pass shader。Buffer A 是主路径追踪 pass，Image pass 读取 Buffer A 做 bloom、色调和淡入淡出；Common pass 提供共享定义。
- 关键实现：Buffer A 里 `SAMPLE_COUNT` 为 30，并在主循环中做多次 bounce；`box`、`frontocta`、`octaedge`、`insidedist` 组合出盒体与八面体相关的解析求交/距离逻辑，形成不断消失或重构的 Ashlar 几何空间。
- 资源与同步：Image pass 使用 buffer 做后处理，同时 metadata 中带 SoundCloud `musicstream`。源码注释说明原始 GPU synth 无法移植，当前在线版本依赖 SoundCloud 同步；本地学习时应把它看作“音乐时间同步的 demoscene 场景”，而不是普通音频频谱可视化。
- 学习价值：适合作为“极小体积代码中的路径追踪、解析几何和演出节奏控制”样本。后续研究 4k intro、低代码量几何构造、bloom 后处理时优先索引。

### 质量审计记录

审计结论：这是 PC 4k intro 风格的路径追踪/解析几何演出案例，应放在 composition.performance-codegolf / demoscene path traced intro 节点。机器初稿中的泛泛 SDF 或音频可视化分类应被覆盖；它的核心是小体积代码里的解析几何、bounce path tracing、bloom 后处理和音乐时间同步。

教学拆解应按 pass 讲：Buffer A 是主渲染 pass，`SAMPLE_COUNT=30` 并做多次 bounce；`box/frontocta/octaedge/insidedist` 等函数组合出盒体与八面体相关的几何空间，形成 Ashlar 几何的消失/重构；Image pass 读取 Buffer A 做 bloom、调色、淡入淡出。SoundCloud 主要用于在线版本时间同步，原始 GPU synth 无法移植，不应把它误归为 FFT 音频可视化。

质量边界：4k intro 代码通常高度压缩，学习应提炼演出结构和解析几何思路。手册中应把它和常规 raymarch 场景分开，归入 demoscene/code-size/演出节奏专题。
