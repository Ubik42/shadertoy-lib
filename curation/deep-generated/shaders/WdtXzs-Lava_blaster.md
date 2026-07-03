# Lava blaster

```yaml
id: WdtXzs
name: Lava blaster
author: michael0884
source_url: https://www.shadertoy.com/view/WdtXzs
local_folder: assets/love-top-1000/000139-WdtXzs-Lava_blaster
thumbnail: assets/love-top-1000/000139-WdtXzs-Lava_blaster/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/WdtXzs-Lava_blaster.md
```

## 视觉判断

初步视觉判断：Lava blaster 主要归入 abstract-pattern: 抽象图案 / 程序纹理；fire-energy: 火焰 / 能量 / 发光体；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：fast, fluid, particles, lava。

原始描述线索：Using the voronoi fluid to make nice lava. Playing with voronoi particle tracking

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：voronoi-cellular: Voronoi / cellular；volumetric-rendering: volumetric rendering；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。

- GLSL 行数：237
- GLSL 字节数：6440
- 主要函数名：`B`, `Check`, `gauss`, `mainImage`, `pdensity`

- bufferReads: 1
- textureSamples: 0
- loops: 0
- noiseMentions: 2
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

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

Lava blaster 是一个流体、烟雾或粒子类动态效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 Voronoi / cellular、volumetric rendering、temporal feedback / accumulation、simulation / iterative state。它还会采样 keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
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

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WdtXzs-Lava_blaster.md`
- Local folder: `assets/love-top-1000/000139-WdtXzs-Lava_blaster`
- Thumbnail: `assets/love-top-1000/000139-WdtXzs-Lava_blaster/thumbnail.jpg`
