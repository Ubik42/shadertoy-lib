# 3D Audio Visualizer

```yaml
id: dtl3Dr
name: 3D Audio Visualizer
author: kishimisu
source_url: https://www.shadertoy.com/view/dtl3Dr
local_folder: assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer
thumbnail: assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/dtl3Dr-3D_Audio_Visualizer.md
```

## 视觉判断

这是一个真正依赖 musicstream FFT 的 3D 音频可视化 shader，音乐频谱会映射到重复 3D box grid 的亮度、颜色和深度分布。学习上应归入“音频特征提取 / FFT 驱动三维灯阵 / neon grid”，而不是普通火焰、UI 或后处理案例。

原始标签包括：raymarching, sound, interactive, music, pixel, light, bloom, visual, live, neon。

原始描述线索：Continuation of my attemps to extract audio features from a song

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。

- GLSL 行数：81
- GLSL 字节数：2674
- 主要函数名：`getPitch`, `getVol`, `hash13`, `logisticAmp`, `mainImage`, `sdBox`

- bufferReads: 1
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 3
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/blazerjacket/blazerjacket-x-neogarde-freedom-or-death | 0:4dfGRr |

## 重写简介

3D Audio Visualizer 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、temporal feedback / accumulation。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

这是一个真正的 3D 音频可视化 shader。音乐输入不是背景元数据，而是直接控制发光盒阵列的亮度、颜色和空间频段映射。当前本地如果没有可用 musicstream，会影响核心效果判断。

源码关键路径：

- `getLevel(x)` 从 `iChannel0` 的 FFT 纹理读取频谱 bin：`texelFetch(iChannel0, ivec2(int(x*512.),0),0).r`。
- `logisticAmp()` 对音量做压缩，避免频谱能量直接线性爆亮。
- `getPitch(freq, octave)` 把频率区间聚合成不同音高/八度响应。
- `getVol(samples)` 计算多个频谱采样点的平均音量，用于整体强度控制。
- 主渲染通过 raymarch 进入重复的 3D box grid，`sdBox` 负责盒子距离场。
- 每个格子的 `freq` 与深度、hash id 关联，形成“远处低频、近处高频”的灯光分布。
- `hasSound` 会依据 `iChannelTime[0]` 做保护；没有音频时画面仍可能有基础结构，但缺少真正节奏响应。

可学习点：

- 适合作为 Shadertoy 音频 FFT 接入模板：频谱读取、频段聚合、音量压缩、音高映射都比较集中。
- 三维空间不是随机闪烁，而是把频率和深度绑定，这一点适合学习“音频特征 -> 空间布局”的设计。
- 本地渲染器支持音频后，应优先用这条做回归测试。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dtl3Dr-3D_Audio_Visualizer.md`
- Local folder: `assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer`
- Thumbnail: `assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer/thumbnail.jpg`

## 质量审计记录

审计结论：这是真正依赖 musicstream FFT 的 3D 音频可视化案例，应放在 systems.audio-interaction / fft-driven 3d light grid 节点。机器初稿中的泛泛火焰/后处理分类应被覆盖；核心是音频频谱如何映射到重复 3D box grid 的亮度、颜色和深度分布。

教学拆解应围绕音频特征链：`getLevel(x)` 从 FFT texture 读取频谱 bin，`logisticAmp()` 压缩音量避免爆亮，`getPitch(freq,octave)` 聚合音高/八度响应，`getVol()` 计算整体音量。渲染侧用 `sdBox` 和重复空间形成 3D 盒阵列，每个格子的频率与深度、hash id 关联，形成远处低频、近处高频或分层灯光响应。`hasSound` 通过 `iChannelTime[0]` 判断音频是否可用。

质量边界：没有 musicstream 或 FFT 纹理时核心效果会退化，只能看到基础结构。手册中应把它作为本地音频支持回归样本，并明确音频特征到空间布局的映射。
