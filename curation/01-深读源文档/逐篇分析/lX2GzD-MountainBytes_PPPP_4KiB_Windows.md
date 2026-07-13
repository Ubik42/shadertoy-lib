# MountainBytes: PPPP 4KiB Windows

```yaml
id: lX2GzD
name: "MountainBytes: PPPP 4KiB Windows"
author: mrange
source_url: https://www.shadertoy.com/view/lX2GzD
local_folder: assets/love-top-1000/000160-lX2GzD-MountainBytes_PPPP_4KiB_Windows
render_sample: artifacts/render-samples/lX2GzD-MountainBytes_PPPP_4KiB_Windows.png
deep_status: reviewed_visual_and_code_cc0
```

## 简介

一个 4KiB intro 风格的紫色霓虹山脉飞行 shader。它先在两个 buffer 中缓存不同尺度的 fbm，再在 Image pass 里按音乐时间线渲染高度场山脉、网格地面、太阳、行星、城市和内侧发光山体。

## 视觉理解

截图是紫色 synthwave 山脉飞行场景：底部有霓虹网格/道路，中景是发光山体和内侧亮面，天空里有大行星与渐变天光。画面明显来自 4k intro 风格，强调音乐时间线、闪光和强色彩。

## 代码理解与教学拆解

### 当前代码阅读

这是多 pass 4KiB intro 移植。Common 提供旋转、hash、value noise 和 `fbm`。Buffer A 输出高分辨率 fbm，用于山体高度和法线；Buffer B 输出低分辨率 fbm，用于雪线、内侧发光山体和较粗尺度的折射/透明效果。Image pass 读取两张 fbm 缓存，完成场景时间线和最终合成。

Image 中有明确音乐/part 时间结构：`ibpm`、`per`、`g_part`、`g_beat` 控制 intro 段落。`cam_path(z)` 给相机沿 z 方向的路径，导数用于朝向和倾斜。`hf(sampler,p)` 是高度函数，会根据相机偏移和当前 part 从 fbm 纹理取样，并通过翻转/平铺让有限缓存表现为连续山脉。

地形渲染用 `rayMarch` 对高度场前进，并在命中附近回退/缩步。`skyRender` 生成条纹太阳、城市地平线、巨大行星和后段出现的火箭；`groundRender` 生成霓虹网格、道路、高光和 bike flash。`sceneRender` 把天空反射、地面、山体、雪线和内侧发光混合到一起。

山体最有意思的部分是透明/内发光处理：外层高分辨率山体给结构和法线，低分辨率 fbm 负责内部山脉的 glow 和吸收色，通过 `exp(absorbCol)` 近似带颜色的透射/吸收。最后用 `tanh`/sqrt、fade 和可选 flash 做 demo-scene 风格的强对比输出。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制。难度 5，定位：参考样本。

学习说明：

一个 4KiB intro 风格的紫色霓虹山脉飞行 shader。它先在两个 buffer 中缓存不同尺度的 fbm，再在 Image pass 里按音乐时间线渲染高度场山脉、网格地面、太阳、行星、城市和内侧发光山体。

学习要点：
- 这篇应按 4KiB intro 架构学习：多 pass fbm 缓存、音乐时间线、synthwave 高度场和场景合成。
- Buffer A/B 分别缓存高/低分辨率 fbm，高分辨率服务山体细节与法线，低分辨率服务雪线、内发光和大尺度透射。
- Image pass 用 `hf()` 从两个 buffer 采样高度，再用 `rayMarch()` 渲染山体高度场。
- `ibpm/per/g_part/g_beat` 管理 intro 段落、flash 和视觉元素出现，是 demoscene 时间线的核心。
- `cam_path()` 及其导数同时控制相机位置、朝向和倾斜，保证飞行镜头贴合山脉路径。
- `skyRender/groundRender/sceneRender` 分别组织天空行星/城市、霓虹地面网格、山体反射和内发光。
- musicstream 缺失会影响完整 part/beat 体验，但不会改变视觉主体的程序结构。

练习方向：
- 第一阶段画 pass 数据流图。Common -> Buffer A/B fBM 缓存 -> Image 高度场/天空/地面合成，并标注每个 pass 的分辨率、采样方式和用途。
- 第二阶段只做一个 fBM buffer。用单缓冲渲染基础高度场，再加入低分辨率 buffer，比较细节法线、大尺度雪线、内发光和透射结构的分工。
- 第三阶段拆高度场飞行。实现 `hf()`、`rayMarch()` 和 `cam_path()` 的最小版本，输出高度、法线、步数和相机导数，确认飞行镜头贴合山脉路径。
- 第四阶段制作时间线 storyboard。固定几个 `g_part/g_beat` 时间点采样，观察 4KiB intro 段落、flash、相机路径、行星/城市/火箭等元素如何切换。
- 第五阶段逐层合成场景。单独实现 `skyRender`、`groundRender`、`sceneRender` 三层，并逐层叠加，理解天空行星/城市、霓虹地面和山体反射各自贡献。
- 第六阶段写无 musicstream fallback。用固定时间、手动 part 或 synthetic beat 控制，便于本地教学预览和前端多时间点截图。
- 第七阶段写定位边界。标注 musicstream 缺失影响完整节拍体验但不改变视觉主体；高度场适合山脉飞行，不适合任意封闭几何，也不应拆成通用山体算法。
- 增加 buffer 差分视图。把 Buffer A 高分辨率 fbm、Buffer B 低分辨率 fbm、二者采样到 `hf()` 后的高度/法线/内发光贡献分开显示，说明两个噪声缓存不是重复 pass。
- 做 beat timeline 面板。即使没有 musicstream，也用手动 `g_part/g_beat` 选择 intro、主飞行、flash、行星/城市/火箭等关键帧，前端可以直接跳到段落学习。
- 建相机路径剖面图。显示 `cam_path(z)`、导数方向、roll/tilt 和高度场剖面，解释飞行感来自相机路径与山脉采样坐标同步，而不是普通平移贴图。
- 做透明山体分解。分别输出外层高度命中、低频内山、absorb/glow、反射和最终 tone map，帮助读者理解紫色发光山体的“内侧”是合成出来的。
- 前端展示建议：提供 pass 数据流、buffer 预览、timeline storyboard、camera path、scene layer stack 和无音乐 fallback 控件，把它作为 demoscene 工程案例。

## 其他信息

### 可复用技巧

- 把昂贵 fbm 预渲染到 buffer，可为主 pass 留出更多预算做场景合成。
- 高/低分辨率噪声缓存可以分别承担细节法线和大尺度内部结构。
- 4k intro 的时间线可直接用 part/beat 变量驱动画面段落。
- 高度场 raymarch 加天空/地面反射，是 synthwave 山地飞行的高效架构。

### 局限

- 画面强依赖作者调好的时间线和配色，拆出来单独复用需要重调。
- 高度场渲染适合山脉，不适合任意封闭几何。
- 本地预览没有音乐同步，只验证了视觉帧和源码结构。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括资源缺口、媒体运行时审计、多 pass 反馈和预览能力缺口；需要把 4KiB intro 时间线、fbm 缓存和音乐流缺口明确标注。
- Pass / 状态结构：Common 提供 hash、旋转、fbm 和工具函数。Buffer A 输出高分辨率 fbm 缓存；Buffer B 输出低分辨率 fbm 缓存；Image 读取两张噪声缓存和 SoundCloud musicstream，按 intro 时间线渲染山脉飞行、天空、地面、行星和内发光山体。
- 核心算法：`ibpm`、`per`、`g_part`、`g_beat` 管理音乐段落；`cam_path()`/导数控制飞行相机和倾斜。`hf()` 从高/低 fbm texture 采样高度，`rayMarch()` 对高度场前进；`skyRender()` 生成太阳、城市、行星和火箭段落，`groundRender()` 生成霓虹网格/道路，`sceneRender()` 混合山体反射、内发光和 `exp(absorbCol)` 式透射。
- 资源判断：缺口是 Virgill SoundCloud musicstream；没有模型、视频、Sound pass 或 volume。视觉主体和 CC0/MIT 注释链路已在源码中，适合作为可学习 demo 架构。
- 预览边界：没有音乐同步时只能验证视觉帧，不能还原 part/beat 对 flash 和段落变化的完整驱动；前端应允许按时间点采样。
- 知识库用途：适合作为“4KiB intro shader 架构”“高低 fbm buffer 缓存”“音乐时间线驱动画面段落”“synthwave 高度场山脉飞行”的案例。

### 质量审计记录

审计结论：这是 CC0 的 4KiB intro 移植/复刻风格案例，视觉主体依赖高低分辨率 fbm buffer 缓存、音乐时间线和 synthwave 高度场山脉。它适合放在 demoscene/多 pass 场景组织章节。

教学拆解应先讲数据流：Buffer A/B 分别缓存不同尺度 fbm，Image pass 用 `hf` 采样高度、用 `rayMarch` 渲染山脉。再讲时间线：`ibpm/per/g_part/g_beat` 控制段落、flash、行星/火箭等元素出现。最后讲 `skyRender`、`groundRender`、`sceneRender` 如何把天空、地面网格、山体反射和内发光组合在一起。

质量边界：musicstream 缺失会影响 part/beat 的完整体验；视觉强依赖作者调好的配色和时间点。手册中应把它作为 4KiB intro 架构研究，不要拆成通用山体算法。
