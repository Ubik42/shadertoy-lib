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
```

## 简介

3D Audio Visualizer 是一个真正依赖 musicstream FFT 的 3D 音频可视化 shader。`getLevel`、`logisticAmp`、`getPitch` 和 `getVol` 从频谱中提取音量、频段和音高响应，再把这些特征映射到重复 3D box grid 的亮度、颜色和深度分布。没有音频纹理时核心效果会退化，因此它适合作为本地音频支持和 FFT 到空间布局映射的回归样本。

## 视觉理解

这是一个真正依赖 musicstream FFT 的 3D 音频可视化 shader，音乐频谱会映射到重复 3D box grid 的亮度、颜色和深度分布。学习上应归入“音频特征提取 / FFT 驱动三维灯阵 / neon grid”，而不是普通火焰、UI 或后处理案例。

原始标签包括：raymarching, sound, interactive, music, pixel, light, bloom, visual, live, neon。

原始描述线索：Continuation of my attemps to extract audio features from a song

## 代码理解与教学拆解

### 当前代码阅读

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

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：火焰、极光、闪电、等离子与能量线、SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

3D Audio Visualizer 是一个真正依赖 musicstream FFT 的 3D 音频可视化 shader。`getLevel`、`logisticAmp`、`getPitch` 和 `getVol` 从频谱中提取音量、频段和音高响应，再把这些特征映射到重复 3D box grid 的亮度、颜色和深度分布。没有音频纹理时核心效果会退化，因此它适合作为本地音频支持和 FFT 到空间布局映射的回归样本。

学习要点：
- `getLevel` 从 musicstream FFT texture 读取频谱 bin，是画面成立的核心输入。
- `logisticAmp` 可把大动态范围音量压缩成可控灯光强度，避免低频直接爆亮。
- `getPitch/getVol` 把频率区间聚合成音高、八度和整体音量，用于驱动 3D box grid。
- 将频率与深度、格子 id 绑定，能把音频特征映射成有空间结构的霓虹灯阵。

练习方向：
- 第一阶段先验证音频输入链路。读取 musicstream FFT texture 的低频、中频、高频几个固定 bin，画成 2D debug bars，同时显示 `iChannelTime[0]`、bin index、采样坐标和 `hasSound` 状态。这个样本应作为本地音频支持的基础回归。
- 第二阶段理解 FFT 动态范围。对同一组 bin 分别做线性映射、sqrt 映射、log 映射和 `logisticAmp` 压缩，保存同一段音乐下的对比视频。重点观察低频爆亮、弱音不可见、强拍过饱和和静音噪声底的问题。
- 第三阶段提取音乐特征。实现 `getVol` 的整体音量、`getPitch` 的 octave 聚合、低中高频能量和瞬时峰值保持，分别画成 2D 仪表。学习者应先知道 shader 里可用的音乐量是什么，再把它们映射到 3D 场景。
- 第四阶段搭建重复 3D box grid。先用固定亮度显示空间结构，再把每个格子的深度、hash id、octave 分组或径向距离映射到不同频段。目标是验证“音频特征 -> 空间位置”的可读性，而不是单纯让所有盒子跟着节拍闪。
- 第五阶段比较映射策略。把 octave 聚合结果分别映射到颜色、亮度、box 尺寸、z 方向偏移、emissive bloom 和雾强度，记录哪种映射最容易被观众读出节奏、音高或低频冲击。不同音乐类型应分别测试。
- 第六阶段处理时间平滑。加入 attack/release、峰值保持和短时平均，比较无平滑、过度平滑和合适平滑下的运动质感。音频可视化的关键不是“实时采样”，而是把音乐变化变成视觉上可读的节奏。
- 第七阶段测试无音频 fallback。模拟无权限、未加载、静音、暂停和浏览器限制，验证画面是否降级为可理解的空间结构，并在前端标记 live FFT、fallback 或静音状态。这个练习直接服务当前工程的音频通道质量。
- 第八阶段形成可迁移模板。把音频输入、特征提取、动态范围压缩、空间映射、时间平滑和无音频 fallback 分成六个模块；未来可迁移到粒子喷发、隧道、体积光、UI 仪表和音乐交互装置。

### 学习拆解与前端展示补充

- 增加 FFT-input monitor。显示 `iChannelTime[0]`、hasSound、低/中/高频 bin、FFT texture row、采样坐标和 musicstream 加载状态。
- 做 feature-extraction panel。拆出 `getLevel`、`getVol`、`getPitch`、octave 聚合、瞬时峰值、平滑前后值和 `logisticAmp` 压缩曲线。
- 建 3D-grid mapping debugger。显示重复 box grid 的 cell id、depth、hash frequency assignment、对应 FFT bin、亮度、颜色和 bloom 贡献。
- 做 audio-fallback lab。对比 live musicstream、静音、未授权/未加载、冻结音频、synthetic spectrum 和 fallback 空间结构，作为本地音频支持回归。
- 前端展示建议：提供 live FFT bars、frequency-to-depth mapping overlay、logistic compression curve、box-grid cell inspector、audio status badge、fallback switch、musicstream source link 和“真音频驱动 3D 霓虹灯阵非普通随机闪烁”提示。

## 其他信息

### 可复用技巧

- 用 `texelFetch` 或稳定坐标读取 FFT bin，避免频段采样在分辨率变化时漂移。
- `logisticAmp()` 这类压缩函数适合把大动态范围音量映射到灯光亮度，避免低频爆亮。
- 将频率、octave、深度和格子 id 绑定，可以让 3D 灯阵有明确的空间频谱结构。
- 用 `hasSound` 检测音频通道可用性，有助于本地查看器在缺 musicstream 时走 fallback。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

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

### 质量审计记录

审计结论：这是真正依赖 musicstream FFT 的 3D 音频可视化案例，应放在 systems.audio-interaction / fft-driven 3d light grid 节点。机器初稿中的泛泛火焰/后处理分类应被覆盖；核心是音频频谱如何映射到重复 3D box grid 的亮度、颜色和深度分布。

教学拆解应围绕音频特征链：`getLevel(x)` 从 FFT texture 读取频谱 bin，`logisticAmp()` 压缩音量避免爆亮，`getPitch(freq,octave)` 聚合音高/八度响应，`getVol()` 计算整体音量。渲染侧用 `sdBox` 和重复空间形成 3D 盒阵列，每个格子的频率与深度、hash id 关联，形成远处低频、近处高频或分层灯光响应。`hasSound` 通过 `iChannelTime[0]` 判断音频是否可用。

质量边界：没有 musicstream 或 FFT 纹理时核心效果会退化，只能看到基础结构。手册中应把它作为本地音频支持回归样本，并明确音频特征到空间布局的映射。
