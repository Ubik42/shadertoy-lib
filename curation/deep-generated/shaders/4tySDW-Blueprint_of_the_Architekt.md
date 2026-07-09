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

## 视觉判断

截图像一张蓝色建筑/机械蓝图：背景有网格，中心是一个不断变化的白黄线稿结构，边缘有圆形/花形 KIFS 轮廓，也有类似房子、船、飞船、外壳轨道的图形暗示。它不像真实建筑图，而是把 raymarch 几何转成手绘线稿和剖面阴影的音乐可视化。

## 代码理解

Buffer A 的任务很窄，只是把外部 musicstream 音频 FFT 做时间平滑。新的频谱值上升时混合较快，下降时混合较慢，所以视觉不会因为音频瞬态突然跳动。

Image pass 才是主渲染。`map` 先根据时间打开/关闭 house、boat、spaceship、atmosphere 几个 SDF 小物体，然后再叠加一个 4 层 KIFS box 分形。KIFS 的旋转角和 offset 从平滑后的音频纹理读取，因此音频会改变分形构造。渲染时 `trace` 不只返回距离，也记录步数和最近距离，用来做线稿式 outline。最终颜色不是写实光照，而是蓝色网格背景、几何边缘、march 步数、AO、高光和斜向 hatch strokes 混合出的 blueprint 风格。

## 重写简介

一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。

## 可复用技巧

- 音频可先在 buffer 中做非对称平滑，上升快、下降慢，适合驱动几何参数。
- raymarch 过程中记录最小距离和步数，可以直接转化为 outline、轮廓和 hatch 明暗。
- SDF 小物体和 KIFS 分形混合，能做出“可识别物体被抽象结构吞并”的视觉。

## 局限

- 它是音乐可视化，静态截图只能看到某个时间点，无法完整体现音频驱动节奏。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 missing musicstream、multi-pass feedback、music FFT 驱动 KIFS、fractal/postprocess 主题和 preview capability gap；需要确认音频缺口对几何的影响。
- Pass / 状态结构：Buffer A 是音频平滑 pass，读取 musicstream ch0 和上一帧 Buffer A；新 FFT 上升时快混合、下降时慢衰减，输出稳定频谱。Image pass 用 `_house/_boat/_spaceship/_atmosphere` 时间窗控制可识别 SDF 小物体，再叠加 4 层 KIFS box 分形；`_kifsRot` 和 `_kifsOffset` 从平滑后的 `iChannel0` 读取。`trace` 同时记录步数和最近距离，用于 outline、edge、AO、grid、hatch strokes 和 blueprint 调色。
- 资源判断：没有模型或贴图资源；外部 musicstream 是核心视觉输入，缺失时 KIFS 的旋转/偏移和节奏会退化，不能只靠静态截图判断音乐可视化效果。
- 当前预览问题：静帧能验证蓝图风和 SDF/KIFS 结构，但不能验证真实音频节奏；需要 synthetic/真实 FFT 对照。
- 后续排查动作：导出无音频、synthetic FFT 和真实音频三组 KIFS 变化；知识库拆“asymmetric FFT smoothing buffer”“audio-driven KIFS architecture sketch”“raymarch distance-to-outline blueprint rendering”三个条目。

## 质量审计记录

审计结论：这篇应归入 audio-smoothed KIFS blueprint visualization / raymarch-to-linework rendering / musicstream-dependent shader。它不是静态分形图案，而是用平滑 FFT 控制 KIFS 参数，并把 raymarch 结果转成蓝图线稿的音乐可视化。

教学手册中建议按“音频状态、几何状态、线稿输出”拆解：Buffer A 读取 musicstream 与上一帧 Buffer A，新频谱上升时用 `.4` 快速跟随、下降时用 `.04` 慢速衰减，生成稳定频谱纹理；Image pass 用 `_house/_boat/_spaceship/_atmosphere` 的时间窗切换可识别 SDF 小物体，再叠加 4 层 KIFS box 分形，`_kifsRot` 与 `_kifsOffset` 从平滑后的音频纹理读取；`trace` 同时记录步数和最近距离，最终用网格背景、edge、outline、AO、march steps、specular 和斜向 hatch strokes 合成 blueprint 风格。

质量边界：源码未见明确许可证，musicstream 是核心输入。缺失音频时仍能看到蓝图图形，但 KIFS 的节奏、旋转和偏移会退化；前端和学习书中应标成“音频驱动核心案例”，并与普通 KIFS 分形、静态蓝图后处理区分。
