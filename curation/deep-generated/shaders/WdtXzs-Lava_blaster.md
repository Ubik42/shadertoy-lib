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
draft_source: curation/generated/shaders/WdtXzs-Lava_blaster.md
```

## 视觉判断

缩略图是橙黄熔岩/粒子喷射流，画面由大量发光颗粒、涡量边线和高亮喷射轨迹组成，整体像燃烧的 lava plume 或 Voronoi 粒子流体被中心力持续搅动。它不是雪地/冰面；之前雪地分类来自英文 `nice lava` 中的 `ice` 误命中。

原始标签包括：fast, fluid, particles, lava。

原始描述线索：Using the voronoi fluid to make nice lava. Playing with voronoi particle tracking

当前没有本地 render sample，视觉判断以缩略图、metadata 和源码为准。后续应补默认状态、调试显示和鼠标扰动状态截图。

## 代码理解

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

## 重写简介

Lava blaster 是一个 Voronoi particle tracking 驱动的熔岩/粒子流体 shader。它用 feedback buffer 传播粒子归属和速度，再从粒子场生成 Gaussian 密度、压力/散度辅助场和涡量可视化，最终把运动涡量渲染成高亮 lava blaster。

## 可复用技巧

- Voronoi 粒子归属可以通过邻域复制传播，不需要显式粒子列表。
- 粒子距离场转 Gaussian density，适合生成发光熔岩、喷流和细胞状流体纹理。
- 中心 blaster 力和鼠标扰动能给反馈系统持续注入能量。
- 用 vorticity 而不是纯 density 着色，能让熔岩边缘和卷曲轨迹更有力量。

## 局限

- 当前缺本地 render sample，需补默认熔岩、调试显示和鼠标扰动状态。
- 这是 2D 粒子/密度反馈近似，不是三维岩浆或真实热流体模拟。
- 多 buffer 状态对初始化和帧数敏感，单帧截图无法说明动态质量。
- thumbnail: assets/love-top-1000/000139-WdtXzs-Lava_blaster/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是 Voronoi particle tracking 驱动的 2D 熔岩/粒子流体，多 buffer feedback 结构。Buffer A 维护粒子位置和速度，Buffer B/C/D 做密度、速度、散度/模糊等中间场，Image pass 根据涡量和密度着色成 lava。
- 关键实现：Buffer A 的 `Check` 从 8 邻域复制离当前像素最近的粒子，实现 Voronoi 粒子归属传播；当当前位置离粒子过远时生成新粒子。随后用 pressure gradient、鼠标扰动和中心 blaster 力更新 `U.zw` 速度，再推进 `U.xy`。
- 流体与显示：`pdensity` 从粒子位置生成 Gaussian 密度，B/C/D 都用邻域平均和 divergence 累积速度/压力辅助场；Image pass 计算 vorticity，默认用红橙色涡量发光显示，按上箭头可切换到密度/速度调试色。
- 学习价值：适合作为“Voronoi 粒子 + 低成本流体感”的案例。后续做熔岩、喷射、细胞状流体、粒子归属传播和鼠标搅动效果时优先索引。

## 质量审计记录

- 审计日期：2026-07-08
- 视觉证据：缩略图是橙黄熔岩/粒子喷射流；雪地_冰面分类是英文 `nice lava` 被旧 `ice` 正则误命中导致，已在分类规则中修正。
- 分类结论：视觉主分类应是“宇宙与科幻 / 能量场_激光_等离子”或火焰/熔岩流体，学习主章节“流体、粒子、反应扩散与元胞自动机”正确。
- 源码证据：Buffer A 的 `Check()` 通过 8 邻域复制最近粒子实现 Voronoi 粒子追踪，并用 pressure gradient、mouse force 和 center blaster force 更新速度；B/C/D 用 `pdensity()` 生成 Gaussian 密度/速度场；Image 计算 vorticity 并映射成 lava 发光显示。
- 运行能力：依赖 keyboard、mouse 和多个 feedback buffer；没有模型、texture、sound、musicstream、video 或 volume。当前缺本地 render sample，应补动态演化和调试色截图。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WdtXzs-Lava_blaster.md`
- Local folder: `assets/love-top-1000/000139-WdtXzs-Lava_blaster`
- Thumbnail: `assets/love-top-1000/000139-WdtXzs-Lava_blaster/thumbnail.jpg`
