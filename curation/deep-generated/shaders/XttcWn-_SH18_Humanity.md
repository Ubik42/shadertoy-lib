# [SH18] Humanity

```yaml
id: XttcWn
name: [SH18] Humanity
author: davidar
source_url: https://www.shadertoy.com/view/XttcWn
local_folder: assets/love-top-1000/000120-XttcWn-_SH18_Humanity
thumbnail: assets/love-top-1000/000120-XttcWn-_SH18_Humanity/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XttcWn-_SH18_Humanity.md
```

## 视觉判断

初步视觉判断：[SH18] Humanity 主要归入 water-ocean: 水体 / 海面；space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理；architecture-city: 建筑 / 城市 / 室内；creature-character: 生物 / 角色 / 有机体；ui-text-game: 文字 / UI / 游戏；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：game, simulation, global, earth, wind, human, erosion, predator, prey, ecology, climate, sh18, tectonic。

原始描述线索：A short story about humanity, from a global perspective. Followed by a minigame in the spirit of SimEarth (see below to enable). Restart to sync music. Read the comment at the top of the code for commentary and instructions.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1465
- GLSL 字节数：48668
- 主要函数名：`FBM`, `Noise`, `background`, `climate`, `craters`, `density`, `edge`, `fromlatlon`, `getPosition`, `getVelocity`, `hash11`, `hash12`, `hash13`, `hash21`, `hash22`, `hash23`, `hash31`, `hash32`, `hash33`, `hash41`, `hash42`, `hash43`, `hash44`, `in_scatter`, `mainImage`, `map`, `map_co2`, `map_flow`, `map_land`, `map_life`, `map_night`, `map_plates`, `map_rivers`, `map_sat`, `map_temp`, `marble`, `move`, `mslp`, `network`, `normpdf`, `ocean_depth`, `offset`, `optic`, `pass1`, `pass2`, `pass3`, `pass4`, `phase_mie`

- bufferReads: 3
- textureSamples: 25
- loops: 14
- noiseMentions: 28
- raymarchMentions: 0
- sdfMentions: 19
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:musicstream https://soundcloud.com/john-murphy-composer/adagio-in-d-minor-2014 | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:XdfGR8 |

## 重写简介

[SH18] Humanity 是一个程序化水体或海面效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 procedural noise / fbm、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 keyboard、musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000120-XttcWn-_SH18_Humanity/thumbnail.jpg
- preview support limited by musicstream input
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

- 复查日期：2026-07-03
- 复查结论：自动副标题把它归成水体不够准确；它本质是全球尺度生态/气候叙事模拟，后段还带 SimEarth 风格 minigame。水体只是地球系统的一层。
- Pass 分工：Buffer A 是 plate tectonics + hydraulic erosion，维护 plate id、uplift、height、flow accumulation；Buffer B 在四个 quadrant 中实现 `pass1` 到 `pass4`，计算海平面气压、温度、季节变化和风场；Buffer C 做 wind advection、水汽、降水和 CO2 污染迁移；Buffer D 做 soil moisture、vegetation、prey、predator 与 human colonisation；Image pass 根据时间线在 unwrap/map/rewrap/marble 之间切换，并用键盘切换 CO2、wind、life、river、plates 等可视化层。
- 预览缺口：P0 合理。它依赖外部 musicstream 做叙事同步，依赖 keyboard/mouse 进入或操作 minigame，还用长时间反馈演化展现人类扩张、变暖和恢复；默认短时截图只能看到故事片段。
- 可复用价值：适合作为“把科学可视化叙事做成多 buffer CA/场模拟”的参考。AI 复用时应把地形演化、气候场、生态场和最终地图/球体渲染分层描述，不要把它当普通海面 shader。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XttcWn-_SH18_Humanity.md`
- Local folder: `assets/love-top-1000/000120-XttcWn-_SH18_Humanity`
- Thumbnail: `assets/love-top-1000/000120-XttcWn-_SH18_Humanity/thumbnail.jpg`
