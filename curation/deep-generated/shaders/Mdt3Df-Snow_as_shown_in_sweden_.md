# Snow (as shown in sweden)

```yaml
id: Mdt3Df
name: Snow (as shown in sweden)
author: Emil
source_url: https://www.shadertoy.com/view/Mdt3Df
local_folder: assets/love-top-1000/000139-Mdt3Df-Snow_as_shown_in_sweden_
thumbnail: assets/love-top-1000/000139-Mdt3Df-Snow_as_shown_in_sweden_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_parallax_snow_particles_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是蓝灰色天空中的大雪。画面里有大量大小不同、亮度不同的雪点，近处雪粒更大更亮，远处雪粒更小更密，背景还有很轻的随机颗粒和自上而下的冷色渐变。它没有地面、建筑或真实风场，重点是雪粒本身的层次和运动感。

这是一个很短的 2D 程序雪 shader，原始描述也说作者是看窗外雪景后的第一次尝试。它的形状并不复杂，很多雪点仍像对称 blob，但正因为代码短，适合作为“如何用 cell hash 和多层尺度做粒子降雪”的入门案例。

它适合放在“2D 粒子/自然小效果”章节。相比需要 buffer 的粒子系统，这个 shader 每帧都从坐标和时间直接生成雪点，不保存状态，属于 stateless procedural particles。

## 代码理解

源码只有一个 `mainImage`。背景先由两个量构成：

- `gradient = (1.0 - fragCoord.y / iResolution.x) * 0.4` 给画面加入从上到下的蓝色渐变。
- `random = fract(sin(dot(fragCoord.xy,...))*43758.5453)` 给每个像素一点噪声颗粒。

雪粒来自双层循环：

```glsl
for(int k=0;k<6;k++)
for(int i=0;i<12;i++)
```

可以把 `k` 理解成随机种子层，把 `i` 理解成尺度层。`cellSize = 2.0 + float(i)*3.0` 让不同层使用不同网格密度：小 `cellSize` 的格子大，雪粒更稀更大；大 `cellSize` 的格子小，雪粒更密更细。

每层的 `uv` 会随时间向下移动，并带有水平摆动：

```glsl
uv = fragCoord.xy / iResolution.x
   + vec2(horizontal_sin, downSpeed * (iTime + seed) * (1.0/float(i)));
```

这里的 `1.0/float(i)` 让不同尺度层下落速度不同，形成近远层差异。代码里 `i=0` 时会出现除以 0 的风险，但在很多 GLSL 实现中实际视觉仍能跑；移植时应从 1 开始或单独处理。

`uvStep = ceil(uv*cellSize - vec2(0.5))/cellSize` 把连续坐标量化到网格中心。随后用两组 sin-dot hash 为每个 cell 生成随机 `x/y` 偏移，让雪点不在网格中心。`randomMagnitude1/2` 又随时间轻微变化，让雪点形状或位置产生抖动。

距离项：

```glsl
d = 5.0 * distance(randomized_cell_center, uv);
```

决定当前像素离该雪点中心有多远。`omiVal < 0.08` 表示只有少量 cell 真正生成雪粒，否则画面会被填满。雪粒亮度 `newd` 使用 `clamp(1.9 - d * ... , 0, 1)` 形成从中心向外衰减的 blob，并受随机 `x` 和 `cellSize` 影响大小。

最终输出是 `vec4(snow) + gradient*vec4(0.4,0.8,1.0,0.0) + random*0.01`：白色雪层加蓝色背景渐变和少量噪声。

## 重写简介

一个无状态的 2D 多层降雪 shader。它用多组 cell grid 和 hash 在不同尺度上生成雪点，每个 cell 随时间整体下落并带有横向摆动；只有少量随机 cell 被激活成雪粒，雪粒亮度由到随机中心的距离衰减得到。多层不同 cellSize 和速度叠加后，形成近大远小、密度丰富的雪景。

在学习地图里，它适合作为“最小雪粒系统”的案例：不用 buffer，不存粒子，只靠坐标量化、hash 和时间偏移就能生成持续运动的自然小效果。

## 教学拆解

建议按五步读：

1. 先读背景渐变和 per-pixel random，确认背景不是纹理。
2. 再读 `cellSize`。它解释了为什么雪粒有多种大小和密度。
3. 再读 `uv` 的时间偏移。垂直下落和水平摆动都在这里。
4. 再读 `uvStep` 和 hash。每个网格 cell 通过随机偏移获得一个候选雪点。
5. 最后读 `omiVal < 0.08` 和 `newd`。前者控制稀疏度，后者控制雪粒形状和亮度。

练习时可以把循环改成只保留一个 `i` 层，观察单层雪；再逐步增加层数；最后把激活概率从 0.08 改到 0.2，对比小雪和暴雪密度。

## 可复用技巧

- 无状态粒子可以由 cell hash 每帧重建，适合雪、星点、灰尘、火花等背景效果。
- 多个 cellSize 层叠能模拟视差和深度，不一定需要真实 3D。
- 用少量像素噪声叠在背景上，可以让空白天空不显得过于干净。
- 激活概率和距离衰减分开控制，便于独立调节雪量和雪粒大小。

## 局限

- 源码里 `1.0/float(i)` 在 `i=0` 时有除零风险，移植时需要修正。
- 作者自己也提到运动和形状还不够真实，雪点偏对称 blob。
- 没有风场、景深、地面遮挡或真实粒子生命周期。
- 源码未看到明确许可声明，复用需要做授权过滤。

## 二次复查记录

这条适合放在“无状态程序粒子”的入门节点。它没有 buffer，也不保存粒子状态，而是每帧根据 cell grid、hash 和时间偏移重建雪点。外层 `k` 提供多组随机种子，内层 `i` 提供不同 `cellSize`，因此同一屏幕上能同时出现近大远小、密度不同的雪层。

核心流程很清楚：背景先做蓝色渐变和 per-pixel 噪声；每个 cell 用 hash 生成随机偏移，`omiVal < 0.08` 决定是否激活雪粒；`newd` 根据当前像素到雪粒中心的距离衰减得到白色 blob。`uv` 的竖直时间偏移和横向 `sin` 摆动负责下落感，不需要真实粒子生命周期。

教学里要明确源码的坑：`i=0` 时出现 `1.0/float(i)` 和 `5.0/float(i)` 除零，移植版本应该让内层从 1 开始或单独处理第 0 层。它适合讲雪、灰尘、星点、花粉这类轻量背景粒子，但不是风场、碰撞或真实雪花模拟。

## 质量审计记录

审计结论：这是无状态 2D 程序降雪粒子案例，源码没有明确统一许可证。它应放在 foundation.shaping-2d / stateless procedural particles 节点，而不是真实天气、粒子 buffer 或流体模拟。

教学拆解应围绕 cell hash：不同 `cellSize` 层模拟近大远小的视差雪粒，每个 cell 通过 hash 生成随机中心和激活概率，`uv` 的竖直时间偏移与横向正弦摆动提供下落感，`newd` 根据像素到雪粒中心的距离生成白色 blob。背景渐变和 per-pixel random 则让空天空更有颗粒感。

质量边界：源码内层从 `i=0` 开始导致除零风险，移植时必须修正；雪粒偏对称，没有风场、生命周期、碰撞或景深。手册中应把它作为雪、灰尘、星点等轻量背景粒子的最小结构。
