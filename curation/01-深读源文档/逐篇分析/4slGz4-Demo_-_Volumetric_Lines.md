# Demo - Volumetric Lines

```yaml
id: 4slGz4
name: Demo - Volumetric Lines
author: iq
source_url: https://www.shadertoy.com/view/4slGz4
local_folder: assets/love-top-1000/000406-4slGz4-Demo_-_Volumetric_Lines
thumbnail: assets/love-top-1000/000406-4slGz4-Demo_-_Volumetric_Lines/thumbnail.jpg
render_sample: artifacts/render-samples/4slGz4-Demo_-_Volumetric_Lines.png
deep_status: reviewed_visual_and_code_audio_volumetric_lines_restricted
```

## 简介

一个音乐同步的体积线 demo。它用一维噪声在三维空间生成连续折线，逐段计算视线到线段的解析距离，并用指数衰减把“离 ray 越近越亮”的关系累积成发光体积线。音乐 FFT 控制线宽、亮度和半径，`iChannelTime[0]` 的时间线开关控制相机速度、线条速度、曲率和淡入淡出。学习价值在于“用解析几何制造体积感”和“把音频时间线组织成 demo switchboard”。

## 视觉理解

缩略图是典型的黑场音乐 demo：几条蓝白和橙色的发光线在三维空间中穿过画面，亮点像沿线段移动的光源，周围有柔软光晕和很深的暗部。它的主体不是实体模型，而是“视线靠近发光折线时产生体积亮度”的积分效果。画面成立的关键是线段距离、指数衰减、音乐频谱和时间线切换。

本地截图是黑屏，只有 pass 标签。源码依赖 music 输入、FFT 纹理和 `iChannelTime[0]` 的段落同步，批量渲染环境若没有正确推进音乐时间，很容易截到 fade、低能量段或未初始化音频纹理。当前截图不能代表原效果。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，但结构很集中。`hash3` 和 `snoise3` 根据一维参数生成空间点，连续点之间构成一条由 128 段组成的折线。`usqdLineSegment(ro, rd, v0, v1)` 计算相机 ray 到某一段 3D 线段的最小平方距离，以及最近点在线段上的位置参数 `h`。这就是体积线渲染的核心：不需要 mesh，也不需要真正沿 ray 做密集体积步进，只要知道 ray 距离每段发光线有多近。

`castRay` 遍历 128 段折线。每一段根据段内位置生成颜色 `lcol`，从 music texture 读取局部能量 `m`，再用两层指数衰减 `exp(-k * width * distance)` 累积光线亮度。宽度不是常量，它会根据线段中部/端部位置、频谱和时间线变化；因此线条看起来有亮点、粗细变化和爆发感。

`mainImage` 先读取 16 个频段到 `freqs[16]`，然后用 `iChannelTime[0]` 的多个阈值切换速度、beat、相机速度、线条速度、画面曲率和淡入淡出。比如某些时间段 `isFast` 打开，相机速度从 1 变到 40，beat 又会让时间跳变；`linesSpeed` 控制折线噪声随音乐段落快速流动；`curve` 在特定段落扰动 ray 方向，造成屏幕弯曲感。

源码头部带有非常严格的作者使用限制。知识库可以把它作为 educational reference 来分析原理和链接原作，但不应把源码或改版效果当作可复用素材。

### 教学拆解

### 1. 体积线不一定要真实体积 marching

如果目标是发光线束，最直接的问题是：这条 camera ray 离某段线有多近？`usqdLineSegment` 给出 ray 到线段的最小平方距离。距离小就亮，距离大就暗，再用指数衰减控制边缘柔软程度。这样可以用 128 段解析距离近似出体积线，比在整个空间里采样密度场更轻。

### 2. 折线由一维噪声生成

`snoise3(64*h + speed*time)` 把线段序号 `h` 和时间映射成 3D 点，连续点连接起来就是一条弯曲空间路径。因为每段都来自同一条连续参数曲线，线不会随机散开，而是像被音乐推动的发光轨迹。`linesSpeed` 变化时，整条曲线会沿噪声场流动。

### 3. 指数衰减决定“发光体积”的质感

源码叠加了两层衰减：一层较宽，形成柔软光晕；一层更窄，形成明亮线芯。这个结构非常常见：core + glow。若只用一层宽衰减，线会糊；只用窄衰减，画面会像普通矢量线，没有体积感。

### 4. FFT 不只是改颜色

`freqs[16]` 来自 music texture。低频会影响基础半径，局部 music sample 会影响每段亮度，相机半径也会随频谱收缩。这样音频同时作用于空间、亮度和运动，而不是简单把颜色乘一个 beat。对音乐可视化来说，这是更高级的同步方式。

### 5. 时间线 switchboard 是 demo 的剪辑系统

`iChannelTime[0]` 的阈值控制 isFast、linesSpeed、curve、fade 等状态。它像一个手写剪辑表：到了 35.8 秒开启高速，61.8 秒关闭并进入曲率段，78 秒再切换，后面继续按音乐段落安排。学习这类 shader 时，要把时间线和音频文件视为作品结构的一部分。

### 6. 为什么静态截图特别容易误判

它有开场淡入、结尾淡出、低能量段和音乐时间依赖。没有真实音频或没有把 `iChannelTime[0]` 跳到合适时间，画面可能接近全黑。正确复查应固定 36s、62s、78s、140s、204s 等关键段落截图，并显示对应 FFT 状态。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：音频、鼠标、键盘与交互控制、相机射线与解析几何求交。难度 4，定位：进阶样本。

学习说明：

一个音乐同步的体积线 demo。它用一维噪声在三维空间生成连续折线，逐段计算视线到线段的解析距离，并用指数衰减把“离 ray 越近越亮”的关系累积成发光体积线。音乐 FFT 控制线宽、亮度和半径，`iChannelTime[0]` 的时间线开关控制相机速度、线条速度、曲率和淡入淡出。学习价值在于“用解析几何制造体积感”和“把音频时间线组织成 demo switchboard”。

学习要点：
- `usqdLineSegment` 解析计算 camera ray 到 3D 线段的最小平方距离，是体积线渲染的核心。
- 折线由一维噪声连续生成，128 段线段共同构成可随时间和音乐流动的空间轨迹，不需要 mesh 或粒子列表。
- `castRay` 对每段按距离做两层指数衰减：宽 glow 提供光晕，窄 core 提供明亮线芯。
- FFT 不只改颜色，还驱动线宽、亮度、半径、相机速度和画面曲率；`iChannelTime[0]` 阈值像手写剪辑表。
- 预览强依赖真实 music timeline，黑屏常来自音频/时间未初始化；源码使用限制严格，只做教学分析。

练习方向：
- 第一阶段实现 ray-line 解析距离。按 `usqdLineSegment()` 思路计算 camera ray 到单段 3D 线段的最小平方距离，调试最近点、段内参数、端点夹取和相机穿越时的距离变化。
- 第二阶段做一条体积线。用 `exp(-k*d)` 生成亮度，再拆成 core/glow 两层：core 控制锐利线芯，glow 控制软光晕。先做一条稳定线，不急着堆 128 段。
- 第三阶段生成连续折线。用一维噪声或 hash 生成空间轨迹，遍历多段线段累积亮度；先固定宽度和亮度，确认线段之间空间连续，再加入曲率、断裂和随机亮点。
- 第四阶段接 FFT 或模拟频段。让音频同时驱动线宽、亮度、曲率、半径和相机速度，分别比较“只乘颜色”和“改变几何/运动参数”的差异。后者更像真实音乐 demo。
- 第五阶段写时间线 switchboard。在固定时间点切换速度、密度、曲率、roll、fade 和相机运动，导出关键时间帧。缺真实 musicstream 时保留 synthetic audio 预览，但标明只能验证结构。
- 第六阶段写 restricted 边界。源码有严格使用限制，只做教学分析；迁移时复用 ray-line distance、core/glow 和 FFT 控制思路，不复用原时间线或原代码。
- 做解析距离验证图：把一段 3D 线投影到屏幕，同时显示最近点和 ray 到线段的最短距离颜色。体积线的核心公式必须先独立验证，再进入音乐 demo。
- 设计音频 fallback：低频、中频、高频三组合成曲线分别驱动线宽、亮度和相机速度，用于无真实 musicstream 时验证结构。fallback 的职责是教学，不是还原原作节奏。
- 做关键帧截图清单：36s、62s、78s、140s、204s 等时间点固定导出，旁边显示 FFT 强度和当前 switchboard 状态。音频 demo 的知识库预览不能只靠任意一帧。
- 增加 ray-line distance inspector。显示 camera ray、3D 线段端点、最近点、段内参数 `h`、最小平方距离和端点夹取状态。
- 做 core/glow 衰减面板。分别展示宽 glow、窄 core、两层指数衰减、每段颜色、累积亮度和线段数量对画面的影响。
- 建 FFT/timeline switchboard。显示 16 个频段、music texture 采样、`iChannelTime[0]` 阈值、isFast/linesSpeed/curve/fade/roll 状态和关键时间截图。
- 做预览失败诊断。对照真实 music、synthetic fallback、未初始化音频、fade 段、低能量段和黑屏本地截图，标清哪种证据能说明结构可用。
- 前端展示建议：提供 ray-line analytic-distance viewer、polyline segment accumulator、core/glow decay graph、FFT/timeline state panel、keyframe preview strip、restricted-reference badge 和“音乐同步体积线非通用粒子/可复用素材”提示。

## 其他信息

### 可复用技巧

- 视线到线段的解析距离是体积线渲染的核心。
- 多段折线可以当作发光体积，不必建 mesh。
- 发光线可分成窄 core 和宽 glow 两层指数衰减，画面会更有厚度。
- 音乐同步可以不只驱动颜色，还能驱动相机速度、线宽、半径和画面曲率。
- 音频 demo 应记录关键时间点，否则知识库预览无法表达作品真正节奏。

### 局限

- 源码包含非常严格的作者使用限制；知识库只做教学分析和原作链接，不把它当作可复用素材。
- 当前本地截图失败，需要带真实 music timeline 复核。
- 这类 demo 强依赖音乐段落，静态截图很难完整表达。
- 它是单 Image pass 的解析体积线，不是通用粒子系统或可编辑曲线工具。
- 迁移思路时应复用“ray-line distance + core/glow + FFT 控制”的方法，而不是复用原代码或原时间线。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：Top 200 深读、渲染受限、真实 music 输入、体积线/节奏同步技术和严格版权限制；需要明确这是“可分析但不可复用素材”的样本。
- Pass / 状态结构：单 Image pass。`freqs[16]` 从 music texture 的 FFT 行读取，`usqdLineSegment` 求 ray 到 3D 线段的最小平方距离和段内参数；`castRay` 迭代 128 段噪声折线，根据频段、线段位置和指数衰减累积发光体积线。主函数用 `iChannelTime[0]` 的 22.7、35.8、61.8、78、103、140、204、218 秒等阈值切换线速度、相机速度、beat、roll、curve 和 fade。
- 资源判断：没有模型资源；唯一核心资源是本地 mp3 music 输入，不是外部缺失流。效果严重依赖 FFT 频谱和音频时间轴，synthetic fallback 只能验证结构，不能还原节奏段落。
- 预览边界：黑屏多半来自 music timeline 未推进、音频纹理未初始化或截取时间落在 fade/低能量段，而不是源码本身没有画面。
- 教学定位：放入“音频可视化 / 体积线 / Ray-Line Distance / Demo Timeline Switchboard”章节，并标记为 restricted-reference；后续用真实 mp3 在 36s、62s、78s、140s、204s 固定时间截图。

### 质量审计记录

审计日期：2026-07-08

主分类保持“宇宙与科幻 / 能量场_激光_等离子”合理：缩略图主体是黑场中的发光线束、亮点和光晕。它是音乐 demo 中的体积线视觉，不是流体模拟、粒子系统或可复用素材库。

技术标签保留“音乐 FFT”“体积渲染”“曲线_线段距离”“Hash_随机 / 噪声折线”“Bloom_Glow”“依赖音频”“本地预览受限”。移除 simulation-fluid、粒子系统、次表面散射和 optimization-code-golf 误判：源码没有速度/压力/粒子状态，也不是 SSS 材质或代码高尔夫；`usqdLineSegment()` 的 ray-line 解析距离和两层 `exp()` 衰减才是核心。

资源与复用判断：核心资源是 music input 和 `iChannelTime[0]` 时间轴；本地黑屏来自音频时间/FFT 初始化限制。源码头部有严格使用限制，知识库只做教学分析和原作索引，前端应清楚标记 restricted reference。
