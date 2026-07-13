# Blueprint of the Architekt

```yaml
id: 4tySDW
name: Blueprint of the Architekt
author: s23b
source_url: https://www.shadertoy.com/view/4tySDW
local_folder: assets/love-top-1000/000205-4tySDW-Blueprint_of_the_Architekt
render_sample: artifacts/render-samples/4tySDW-Blueprint_of_the_Architekt.png
deep_status: reviewed_visual_and_code
```

## 简介

一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。

## 视觉理解

截图像一张蓝色建筑/机械蓝图：背景有网格，中心是一个不断变化的白黄线稿结构，边缘有圆形/花形 KIFS 轮廓，也有类似房子、船、飞船、外壳轨道的图形暗示。它不像真实建筑图，而是把 raymarch 几何转成手绘线稿和剖面阴影的音乐可视化。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 的任务很窄，只是把外部 musicstream 音频 FFT 做时间平滑。新的频谱值上升时混合较快，下降时混合较慢，所以视觉不会因为音频瞬态突然跳动。

Image pass 才是主渲染。`map` 先根据时间打开/关闭 house、boat、spaceship、atmosphere 几个 SDF 小物体，然后再叠加一个 4 层 KIFS box 分形。KIFS 的旋转角和 offset 从平滑后的音频纹理读取，因此音频会改变分形构造。渲染时 `trace` 不只返回距离，也记录步数和最近距离，用来做线稿式 outline。最终颜色不是写实光照，而是蓝色网格背景、几何边缘、march 步数、AO、高光和斜向 hatch strokes 混合出的 blueprint 风格。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：音频、鼠标、键盘与交互控制、空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。

学习要点：
- 这条是 musicstream 驱动的蓝图风 raymarch，静态截图只能说明线稿风格，不能覆盖核心节奏变化。
- Buffer A 把 FFT 做非对称平滑：新值上升时快速跟随，下降时慢速衰减，适合驱动几何而不抖。
- Image pass 用时间窗切换 house、boat、spaceship、atmosphere 等 SDF 小物体，再叠加 4 层 KIFS box 分形。
- `_kifsRot` 和 `_kifsOffset` 从平滑频谱读取，让音频改变分形旋转、偏移和结构张力。
- `trace` 记录步数与最近距离，最终转成网格、outline、edge、AO、specular 和斜向 hatch 的 blueprint 输出。

练习方向：
- 做一个 Buffer A 音频平滑小实验，用 synthetic FFT 比较上升快/下降慢与普通线性平滑的差异；先输出原始频谱、平滑频谱和衰减曲线，确认音频状态稳定。
- 用 2 到 3 个简单 SDF 物体加一个 KIFS 分形，观察“可识别主体被抽象结构包裹”的视觉关系；主体负责叙事，KIFS 负责复杂结构张力。
- 将 `_kifsRot`、`_kifsOffset` 等音频驱动参数单独显示或打印成曲线，理解频谱如何进入几何旋转、偏移和形态变化，而不只是控制亮度。
- 在 raymarch 中输出步数、最小距离和命中距离三张调试图，再转成线稿、轮廓、明暗 hatch；蓝图风输出依赖 trace 中间数据，不是单纯边缘滤镜。
- 分别渲染无音频、假音频和真实 musicstream 三版，记录 KIFS 参数和画面节奏差异；缺音频时仍能看到线稿，但核心节奏会退化。
- 把网格背景、蓝图色板、斜向 hatch、outline、edge、AO 和高光量化拆开成独立开关，理解风格化输出的构成。
- 做一个静态截图与短动画对照：截图验证蓝图线稿质量，动画验证音频驱动节奏。这个案例不能只凭单帧评价。
- 标清 musicstream 是核心输入；前端资源状态、音频平滑 Buffer 和 Image pass 几何都要一起检查，才算完整复现。
- 做音频缺失矩阵：无音频、合成低频脉冲、合成高频脉冲、真实 musicstream 四种输入下记录 `_kifsRot`、`_kifsOffset` 和最终图形变化。这样能客观说明缺音频时退化到什么程度。
- 输出 Buffer A 平滑曲线：原始 FFT、上升快平滑、下降慢衰减和上一帧残留同时显示。音频驱动几何前必须先理解平滑状态。
- 建立线稿贡献图：march steps、最小距离、normal/AO、outline、hatch、grid、specular 分开显示，再合成 blueprint。这个案例的风格不是屏幕后处理滤镜，而是 raymarch 中间量转线稿。
- 做可识别物体时间窗表：house、boat、spaceship、atmosphere 在哪些时间出现，和 KIFS 分形如何交叠。否则学习者只会看到抽象蓝图，不知道主体对象何时进入。
- 前端学习视图建议同时播放短动画、频谱曲线和 KIFS 参数曲线。音乐可视化核心是“声音如何进几何”，单张静帧只能作为线稿风格证明。

### 学习拆解与前端展示补充

- 增加 audio-smoothing buffer viewer。显示 musicstream 原始 FFT、Buffer A 上一帧、上升快/下降慢非对称平滑、`_kifsRot`、`_kifsOffset` 和合成/真实音频输入差异。
- 做 KIFS-object timeline。列出 house、boat、spaceship、atmosphere 时间窗，显示 SDF 小物体如何与 4 层 KIFS box 分形交叠。
- 建 raymarch-to-linework inspector。输出命中距离、步数、最小距离、AO、normal、edge、outline、hatch strokes、grid 和最终 blueprint 调色。
- 做 audio-missing matrix。比较无音频、合成低频脉冲、合成高频脉冲、真实 musicstream 四种输入下的分形旋转、偏移和线稿节奏。
- 前端展示建议：提供 FFT smoothing graph、KIFS parameter curves、object time-window scrubber、trace-to-outline layer switches、blueprint style controls、musicstream/fallback monitor、license-unknown badge 和“音频驱动蓝图风 raymarch 非静态分形图案”提示。

## 其他信息

### 可复用技巧

- 音频可先在 buffer 中做非对称平滑，上升快、下降慢，适合驱动几何参数。
- raymarch 过程中记录最小距离和步数，可以直接转化为 outline、轮廓和 hatch 明暗。
- SDF 小物体和 KIFS 分形混合，能做出“可识别物体被抽象结构吞并”的视觉。

### 局限

- 它是音乐可视化，静态截图只能看到某个时间点，无法完整体现音频驱动节奏。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括缺少音乐流、多 pass 反馈、music FFT 驱动 KIFS、fractal/postprocess 主题和预览能力缺口；需要确认音频缺口对几何的影响。
- Pass / 状态结构：Buffer A 是音频平滑 pass，读取 musicstream ch0 和上一帧 Buffer A；新 FFT 上升时快混合、下降时慢衰减，输出稳定频谱。Image pass 用 `_house/_boat/_spaceship/_atmosphere` 时间窗控制可识别 SDF 小物体，再叠加 4 层 KIFS box 分形；`_kifsRot` 和 `_kifsOffset` 从平滑后的 `iChannel0` 读取。`trace` 同时记录步数和最近距离，用于 outline、edge、AO、grid、hatch strokes 和 blueprint 调色。
- 资源判断：没有模型或贴图资源；外部 musicstream 是核心视觉输入，缺失时 KIFS 的旋转/偏移和节奏会退化，不能只靠静态截图判断音乐可视化效果。
- 预览边界：静帧能验证蓝图风和 SDF/KIFS 结构，但不能验证真实音频节奏；需要 synthetic/真实 FFT 对照。
- 调试建议：导出无音频、synthetic FFT 和真实音频三组 KIFS 变化；知识库拆“asymmetric FFT smoothing buffer”“audio-driven KIFS architecture sketch”“raymarch distance-to-outline blueprint rendering”三个条目。

### 质量审计记录

审计结论：这篇应归入 audio-smoothed KIFS blueprint visualization / raymarch-to-linework rendering / musicstream-dependent shader。它不是静态分形图案，而是用平滑 FFT 控制 KIFS 参数，并把 raymarch 结果转成蓝图线稿的音乐可视化。

教学手册中建议按“音频状态、几何状态、线稿输出”拆解：Buffer A 读取 musicstream 与上一帧 Buffer A，新频谱上升时用 `.4` 快速跟随、下降时用 `.04` 慢速衰减，生成稳定频谱纹理；Image pass 用 `_house/_boat/_spaceship/_atmosphere` 的时间窗切换可识别 SDF 小物体，再叠加 4 层 KIFS box 分形，`_kifsRot` 与 `_kifsOffset` 从平滑后的音频纹理读取；`trace` 同时记录步数和最近距离，最终用网格背景、edge、outline、AO、march steps、specular 和斜向 hatch strokes 合成 blueprint 风格。

质量边界：源码未见明确许可证，musicstream 是核心输入。缺失音频时仍能看到蓝图图形，但 KIFS 的节奏、旋转和偏移会退化；前端和学习书中应标成“音频驱动核心案例”，并与普通 KIFS 分形、静态蓝图后处理区分。
