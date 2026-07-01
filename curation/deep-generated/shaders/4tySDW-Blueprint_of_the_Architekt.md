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

Buffer A 的任务很窄，只是把 SoundCloud 音频 FFT 做时间平滑。新的频谱值上升时混合较快，下降时混合较慢，所以视觉不会因为音频瞬态突然跳动。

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
