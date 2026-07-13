# Lava blaster

```yaml
id: WdtXzs
name: Lava blaster
author: michael0884
source_url: https://www.shadertoy.com/view/WdtXzs
local_folder: assets/love-top-1000/000139-WdtXzs-Lava_blaster
thumbnail: assets/love-top-1000/000139-WdtXzs-Lava_blaster/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_lava_voronoi_particle_fluid
```

## 简介

Lava blaster 是一个 Voronoi particle tracking 驱动的熔岩/粒子流体 shader。它用 feedback buffer 传播粒子归属和速度，再从粒子场生成 Gaussian 密度、压力/散度辅助场和涡量可视化，最终把运动涡量渲染成高亮 lava blaster。

## 视觉理解

缩略图是橙黄熔岩/粒子喷射流，画面由大量发光颗粒、涡量边线和高亮喷射轨迹组成，整体像燃烧的 lava plume 或 Voronoi 粒子流体被中心力持续搅动。它不是雪地/冰面；之前雪地分类来自英文 `nice lava` 中的 `ice` 误命中。

原始标签包括：fast, fluid, particles, lava。

原始描述线索：Using the voronoi fluid to make nice lava. Playing with voronoi particle tracking

当前没有本地样张，视觉判断以缩略图、metadata 和源码为准。后续应补默认状态、调试显示和鼠标扰动状态截图。

## 代码理解与教学拆解

### 当前代码阅读

这是多 buffer feedback 的 2D Voronoi 粒子流体。Buffer A 保存每个像素当前归属的粒子位置 `U.xy` 和速度 `U.zw`；`Check()` 从 8 邻域复制离当前像素更近的粒子，实现 Voronoi 归属传播。如果当前位置离已有粒子太远，就生成新粒子。

粒子速度由压力梯度、鼠标扰动和中心 blaster 力共同更新。Buffer B/C/D 用 `pdensity()` 从粒子位置生成 Gaussian 密度/速度场，再通过邻域平均、divergence、blur 等中间量辅助压力和显示。

Image pass 读取密度和速度场，计算 vorticity，并把涡量和密度映射成红橙黄的 lava 发光图。按上箭头可切换密度/速度调试色。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer03.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer02.png | 0:XdfGR8 |

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、火焰、极光、闪电、等离子与能量线、云、雾、烟与体积积分。难度 5，定位：参考样本。

学习说明：

Lava blaster 是一个 Voronoi particle tracking 驱动的熔岩/粒子流体 shader。它用 feedback buffer 传播粒子归属和速度，再从粒子场生成 Gaussian 密度、压力/散度辅助场和涡量可视化，最终把运动涡量渲染成高亮 lava blaster。

学习要点：
- Voronoi 粒子归属可以通过邻域复制传播，不需要显式粒子列表。
- 粒子距离场转 Gaussian density，适合生成发光熔岩、喷流和细胞状流体纹理。
- 中心 blaster 力和鼠标扰动能给反馈系统持续注入能量。
- 用 vorticity 而不是纯 density 着色，能让熔岩边缘和卷曲轨迹更有力量。

练习方向：
- 第一阶段在 Buffer A 中保存粒子位置和速度。先只显示最近粒子 id、距离、局部速度和所属 Voronoi 区域，确认每个像素归属到哪个粒子，而不是直接显示熔岩颜色。
- 第二阶段用 8 邻域 `Check` 传播最近粒子归属，并在距离过远处生成新粒子。关闭速度更新时观察粒子场是否仍能自修复填满画面，理解 Voronoi particle tracking 的维护机制。
- 第三阶段从粒子位置生成 Gaussian density。再分 pass 累积速度、压力/散度、blur 和密度中间场，逐张显示离散粒子如何变成连续熔岩带和喷射结构。
- 第四阶段逐项加入动力来源。分别开启 pressure gradient、鼠标扰动和中心 blaster 力，比较它们对喷射方向、涡旋边界、粒子再生、密度拉丝和稳定性的影响。
- 第五阶段在 Image pass 中显示 density、velocity、divergence 和 vorticity 调试色，再把涡量映射成红橙黄发光熔岩，确认最终热感主要来自涡量着色与曝光，而不是单纯粒子密度。
- 最后写清定位：它是 2D Voronoi 粒子 + feedback 辅助场 + 熔岩调色，不是三维岩浆、真实热流体或物理火焰。动态演化和调试色比单帧截图更重要。
- 第六阶段做生命周期诊断。统计新生粒子数、被邻域传播保留的粒子数、速度过大丢失的粒子数和密度峰值，确认 feedback 系统长期运行稳定。
- 第七阶段做热色映射分层。density、vorticity、pressure、speed 分别接到红橙黄 palette，对比哪种场最像熔岩喷流，避免把任何亮色流场都叫 lava。
- 第八阶段做交互演示。鼠标扰动、中心喷射、无外力衰减三种模式分别录短序列，帮助前端展示这是动态状态系统，不是静态贴图。

## 其他信息

### 可复用技巧

- Voronoi 粒子归属可以通过邻域复制传播，不需要显式粒子列表。
- 粒子距离场转 Gaussian density，适合生成发光熔岩、喷流和细胞状流体纹理。
- 中心 blaster 力和鼠标扰动能给反馈系统持续注入能量。
- 用 vorticity 而不是纯 density 着色，能让熔岩边缘和卷曲轨迹更有力量。

### 局限

- 当前缺本地样张，需补默认熔岩、调试显示和鼠标扰动状态。
- 这是 2D 粒子/密度反馈近似，不是三维岩浆或真实热流体模拟。
- 多 buffer 状态对初始化和帧数敏感，单帧截图无法说明动态质量。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是 Voronoi particle tracking 驱动的 2D 熔岩/粒子流体，多 buffer feedback 结构。Buffer A 维护粒子位置和速度，Buffer B/C/D 做密度、速度、散度/模糊等中间场，Image pass 根据涡量和密度着色成 lava。
- 关键实现：Buffer A 的 `Check` 从 8 邻域复制离当前像素最近的粒子，实现 Voronoi 粒子归属传播；当当前位置离粒子过远时生成新粒子。随后用 pressure gradient、鼠标扰动和中心 blaster 力更新 `U.zw` 速度，再推进 `U.xy`。
- 流体与显示：`pdensity` 从粒子位置生成 Gaussian 密度，B/C/D 都用邻域平均和 divergence 累积速度/压力辅助场；Image pass 计算 vorticity，默认用红橙色涡量发光显示，按上箭头可切换到密度/速度调试色。
- 学习价值：适合作为“Voronoi 粒子 + 低成本流体感”的案例。后续做熔岩、喷射、细胞状流体、粒子归属传播和鼠标搅动效果时优先索引。

### 质量审计记录

- 审计日期：2026-07-08
- 视觉证据：缩略图是橙黄熔岩/粒子喷射流；雪地_冰面分类是英文 `nice lava` 被旧 `ice` 正则误命中导致，已在分类规则中修正。
- 分类结论：视觉主分类应是“宇宙与科幻 / 能量场_激光_等离子”或火焰/熔岩流体，学习主章节“流体、粒子、反应扩散与元胞自动机”正确。
- 源码证据：Buffer A 的 `Check()` 通过 8 邻域复制最近粒子实现 Voronoi 粒子追踪，并用 pressure gradient、mouse force 和 center blaster force 更新速度；B/C/D 用 `pdensity()` 生成 Gaussian 密度/速度场；Image 计算 vorticity 并映射成 lava 发光显示。
- 运行能力：依赖 keyboard、mouse 和多个 feedback buffer；没有模型、texture、sound、musicstream、video 或 volume。当前缺本地样张，应补动态演化和调试色截图。
