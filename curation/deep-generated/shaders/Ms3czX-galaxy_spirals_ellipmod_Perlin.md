# galaxy spirals: ellipmod +Perlin

```yaml
id: Ms3czX
name: galaxy spirals: ellipmod +Perlin
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/Ms3czX
local_folder: assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin
thumbnail: assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/Ms3czX-galaxy_spirals_ellipmod_Perlin.md
```

## 视觉判断

初步视觉判断：galaxy spirals: ellipmod +Perlin 主要归入 water-ocean: 水体 / 海面；space-astronomy: 太空 / 星云 / 行星；abstract-pattern: 抽象图案 / 程序纹理。

原始标签包括：galaxy, quadratic, ellipse, short, form。

原始描述线索：Theory of density wave as tilted bounding ellipses. cf [url]https://www.shadertoy.com/view/4dcyzX[/url] Playing with procedural noise. M: multiplicative vs additive Perlin noise. SPACE: signed, unsigned, abs, 1.-abs change density in exp(-O/d)

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；texture-sampling: texture / media sampling。

- GLSL 行数：86
- GLSL 字节数：3135
- 主要函数名：`T`, `mainImage`, `t`

- bufferReads: 3
- textureSamples: 1
- loops: 1
- noiseMentions: 7
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>3:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

galaxy spirals: ellipmod +Perlin 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 procedural noise / fbm、volumetric rendering、temporal feedback / accumulation、simulation / iterative state。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

这是一个程序星系密度波 shader，核心是用一组倾斜椭圆壳和噪声调制生成旋臂。它不是水体、烟雾或真实流体模拟；Buffer A 也不是画面反馈模拟，而是很小的键盘状态存储，用来切换纹理模式和噪声混合方式。

源码关键路径：

- Buffer A 把键盘状态写进 buffer：`O.x` 存 `TEX` 模式，`O.y` 存 `MUL` 模式。
- Space 会循环切换四种纹理解释方式，M 键切换 additive / multiplicative 噪声组合。
- Image pass 中的主循环从 `l=.1` 到 `l<3.` 逐层生成椭圆壳，每层都有局部旋转、半径和噪声扰动。
- 椭圆坐标里通过 `dot(V,V)` 得到壳层距离，再用 `smoothstep()` 把密度集中在壳边附近，形成星系旋臂的亮带。
- 噪声来自外部 noise texture，源码注释也提示它并不是真正的 Perlin，而是纹理噪声在椭圆局部坐标中的重复使用。
- 最终用 `exp(-O/2)` 或 `exp(-O/8)` 映射密度，让累积亮度带有星云/银河的柔和衰减。

可学习点：

- 可以把星系理解成“多层椭圆密度场 + 局部噪声扰动”，不需要 raymarch 或粒子系统。
- 键盘状态 buffer 是很轻量的 UI 状态保存方式，适合学习 Shadertoy 中跨帧保存模式开关。
- multiplicative noise 会强化局部结构，additive noise 更平滑，适合对比学习程序纹理的组合方式。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Ms3czX-galaxy_spirals_ellipmod_Perlin.md`
- Local folder: `assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin`
- Thumbnail: `assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin/thumbnail.jpg`
