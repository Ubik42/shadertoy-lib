# FFT Fluid

```yaml
id: wdBGWG
name: FFT Fluid
author: rory618
source_url: https://www.shadertoy.com/view/wdBGWG
local_folder: assets/love-top-1000/000145-wdBGWG-FFT_Fluid
thumbnail: assets/love-top-1000/000145-wdBGWG-FFT_Fluid/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/wdBGWG-FFT_Fluid.md
```

## 视觉判断

初步视觉判断：FFT Fluid 主要归入 space-astronomy: 太空 / 星云 / 行星；fluid-smoke-particles: 流体 / 烟雾 / 粒子。

原始标签包括：fluid, diffusion, advection, fourier, greyscale, multipass, multipass。

原始描述线索：see http://www.dgp.toronto.edu/people/stam/reality/Research/pdf/jgt01.pdf Doing diffusion and conservation of mass in frequency, and only advection in the spatial domain. Only running at 30 fps since I used all the buffers twice. Space to toggle FFT view

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：219
- GLSL 字节数：5908
- 主要函数名：`Hash`, `IHash`, `cexp`, `cis`, `cprod`, `dot2`, `factor`, `inp`, `mainImage`, `rand2`, `randn`, `setRadix`

- bufferReads: 7
- textureSamples: 2
- loops: 2
- noiseMentions: 3
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:keyboard /presets/tex00.jpg<br>3:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 2:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer02.png<br>1:buffer /media/previz/buffer03.png | 0:XdfGR8 |

## 重写简介

FFT Fluid 是一个太空、星云或天体视觉效果。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 procedural noise / fbm、lighting / material shading、temporal feedback / accumulation、simulation / iterative state。它还会采样 keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000145-wdBGWG-FFT_Fluid/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wdBGWG-FFT_Fluid.md`
- Local folder: `assets/love-top-1000/000145-wdBGWG-FFT_Fluid`
- Thumbnail: `assets/love-top-1000/000145-wdBGWG-FFT_Fluid/thumbnail.jpg`
