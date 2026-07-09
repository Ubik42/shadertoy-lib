# Visualizing Curl Noise

```yaml
id: mlsSWH
name: Visualizing Curl Noise
author: Shane
source_url: https://www.shadertoy.com/view/mlsSWH
local_folder: assets/love-top-1000/000133-mlsSWH-Visualizing_Curl_Noise
thumbnail: assets/love-top-1000/000133-mlsSWH-Visualizing_Curl_Noise/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_feedback_simulation
draft_source: curation/generated/shaders/mlsSWH-Visualizing_Curl_Noise.md
```

## 视觉判断

Visualizing Curl Noise 是一个把 curl noise 明确可视化的反馈流纹效果。缩略图里能看到大量卷曲的橙蓝色丝带、浮雕边缘和类似金属/陶土表面的高光；它看起来像流体，但作者说明重点是展示 curl warp 的视觉呈现，不应当当成严格物理流体解算。

原始标签包括：noise, swirl, fluid, gradient, curl, warp, bump, flow, vortex。

原始描述线索：这是一个偏 presentation 的 curl noise demo，重点在涡旋、bump mapped warped noise 和彩色高光。

本地 pass 没有外部视频/音频依赖；Image 使用一张 blue-noise/随机纹理辅助采样偏移，核心动态来自 Buffer A 的上一帧反馈。

## 代码理解

代码结构为 self-feedback Buffer A + Image，复杂度为 medium。Buffer A 生成并积分被 curl 场扭曲的颜色纹理，Image 把该纹理当高度图做法线、曲率和电影式红蓝补光。

主要技术归类为：curl noise、procedural fBm、domain warping、feedback integration、height-to-normal bump mapping、curvature shading、blue-noise jittered sampling、colored rim/highlight lighting。

- GLSL 行数：387
- GLSL 字节数：13968
- 主要函数名：`fBm`, `flow`, `getHeight`, `hash33`, `mainImage`, `rot2`, `tetraNoise`, `tx2D`

- bufferReads: 0
- textureSamples: 9
- loops: 1
- noiseMentions: 34
- raymarchMentions: 1
- sdfMentions: 0
- lightingMentions: 3
- derivativeMentions: 5

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- Buffer A 的 `tetraNoise` 是简化版 3D simplex-like gradient noise，`fBm` 叠 3 层噪声，`flow(p)` 把二维屏幕坐标扩展为三维切片，并随时间推进 `p.z`。
- 在 `mainImage` 中用中心差分计算 `flow` 的梯度：`dx=df/dx`、`dy=df/dy`，再取二维 curl `vec2(dy, -dx)`。这个垂直于梯度的向量场会把坐标推向涡旋轨迹。
- Buffer A 用 `uv += curl*.006` 回溯/推进采样上一帧自身纹理，再把当前坐标生成的三角函数色彩图样与上一帧按 `1/nFrames` 混合。默认约 16 帧积累，`LONGER` 可扩展到 32 帧，让丝带更长。
- Buffer A 还用未被 curl 扭曲前的 `flow(p)` 调制明暗，形成像阴影一样的低频体积感。
- Image 读取 Buffer A 的颜色并转成高度 `getHeight`，用四邻域高度差构造法线 `sn`，再计算曲率 `curv=(height*4-neighborSum)`，让卷曲边缘产生浮雕凸起感。
- Image 的 `iChannel1` 是高频纹理，用亮度控制邻域采样距离，避免固定 offset 的机械噪声；红蓝高光来自一个方向上的高度差 `height2-height`。
- 最终颜色经过 directional diffuse、红蓝 highlight、curvature 乘法和 sqrt gamma，形成缩略图中的橙蓝金属浮雕观感。

## 重写简介

Visualizing Curl Noise 是一个“curl 场驱动坐标反馈”的视觉化样本。它不是 Navier-Stokes 流体，而是用 procedural noise 的二维 curl 推动上一帧纹理做 domain warp，再把结果当高度图打光。适合作为学习 curl noise、反馈积分、bump/curvature shading 的条目。

## 可复用技巧

- 对标量噪声场做中心差分，再用 `vec2(dy, -dx)` 得到二维 curl，可以快速得到涡旋式流向。
- 用 feedback buffer 积分坐标变形，比单帧 warp 更容易形成长丝带和历史轨迹。
- 把反馈纹理当高度图二次打光，可以把平面纹理做成浮雕材质。
- 用 blue-noise/随机纹理扰动高度采样距离，可以减少规则采样带来的条纹。
- 曲率项 `center*4-neighborSum` 是低成本强化沟壑/脊线的办法。

## 局限

- 视觉上像流体，但没有速度/压力守恒，不能当物理解算参考。
- 强依赖上一帧 feedback；静态首帧不能代表最终形态，需要运行若干帧后观察。
- Image 的随机纹理输入只是辅助采样抖动，不是主要视觉来源。
- 参数和光照是审美调参，迁移到别的场景时需要重新平衡 curl 步长、积累帧数和曲率强度。
- thumbnail: assets/love-top-1000/000133-mlsSWH-Visualizing_Curl_Noise/thumbnail.jpg

## 二次复查记录

Visualizing Curl Noise 应放在“curl 场反馈可视化 / 非物理流体视觉”的核心章节。它比 `strange fluid` 更有明确数学结构：先从标量噪声场求梯度，再把梯度旋转 90 度得到二维 curl 方向，用这个方向推动上一帧纹理坐标。

Buffer A 的关键代码就是 `dx = df/dx`、`dy = df/dy`、`curl = vec2(dy, -dx)`。随后 `uv += curl * .006` 读取上一帧自身纹理，把三角函数色彩图样不断卷曲积累。默认约 16 帧，`LONGER` 可加长历史。这里的“涡旋丝带”来自时间积分后的 domain warp，而不是单帧噪声图。

Image pass 把 Buffer A 当高度图再次解释。`getHeight` 从颜色取亮度，四邻域高度差生成 bump 法线，`center*4-neighborSum` 近似曲率，随机纹理只用于扰动采样距离，避免规则条纹。红蓝方向高光、曲率乘法和 gamma 让平面反馈纹理看起来像浮雕材质。

教学上它是解释 curl noise 的好入口：先展示标量 noise，接着展示梯度，接着展示 `vec2(dy,-dx)` 的旋转流向，最后展示 feedback 积分和 height shading。它应该明确标为“视觉流”，不应归为真实流体 solver。

## 后续复查重点

- 可在本地 viewer 中和流体模拟类区分标注为“curl feedback visualizer”。
- 适合放入 procedural-noise、multi-pass-feedback、simulation-fluid 交叉专题，但文案要说明它是视觉流而非真实 fluid solver。
- 如后续录屏，建议展示前几秒如何从初始纹理逐步卷曲成稳定丝带。
- 教学书中可与 `Noise Flow Lines` 对照：本条积分历史纹理，后者局部重建短线段。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/mlsSWH-Visualizing_Curl_Noise.md`
- Local folder: `assets/love-top-1000/000133-mlsSWH-Visualizing_Curl_Noise`
- Thumbnail: `assets/love-top-1000/000133-mlsSWH-Visualizing_Curl_Noise/thumbnail.jpg`

## 质量审计记录

审计结论：这是 curl noise 反馈可视化案例，应放在 foundation.hash-random-noise / curl-noise feedback 节点，并和真实流体 solver 明确区分。源码没有明确统一许可证。

教学拆解应从标量场开始：`flow/fBm` 生成二维标量噪声切片，中心差分得到 `dx/dy`，旋转成 `vec2(dy,-dx)` 后作为无散度感的涡旋方向；Buffer A 用这个 curl 方向推动上一帧纹理坐标，形成长丝带历史轨迹；Image 再把反馈颜色当高度图，计算法线、曲率、红蓝高光和浮雕感。这个链路清楚展示了“noise -> curl vector -> feedback integration -> bump shading”。

质量边界：它不保存速度/压力，也没有 Navier-Stokes 约束；视觉像流体，但本质是 domain-warp 历史纹理。手册中应和 `Noise Flow Lines` 对照：一个积分历史纹理，一个局部重建短流线。
