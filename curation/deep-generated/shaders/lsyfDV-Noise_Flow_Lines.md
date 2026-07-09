# Noise Flow Lines

```yaml
id: lsyfDV
name: Noise Flow Lines
author: Shane
source_url: https://www.shadertoy.com/view/lsyfDV
local_folder: assets/love-top-1000/000139-lsyfDV-Noise_Flow_Lines
thumbnail: assets/love-top-1000/000139-lsyfDV-Noise_Flow_Lines/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_noise_flow_lines_feedback
draft_source: curation/generated/shaders/lsyfDV-Noise_Flow_Lines.md
```

## 视觉判断

画面是密集的彩色噪声流线，像风场、纤维、毛发或 Perlin noise field 的线积分可视化。线条方向连续但局部有随机扰动，颜色由噪声调色产生，整体是二维程序流场条目。

原始标签包括：noise, line, hair, fur, flow, field, fiber。原始描述是 realtime 渲染 noise flow field lines。

## 代码理解

这是 Common + Buffer A + Image 的结构。Common 定义 `distLine()`、`hash22()`、`hash22G()`、`gradN2D()` 和 `fBm()`；其中 `gTime` 是为了绕过 Shadertoy Common tab 不识别 `iTime` 的 workaround。

Buffer A 预计算噪声贴图。它把 `uv` 输入到 `fBm(uv, 6., iTime/1.5)` 得到主流场噪声，把 `(c - .5) * 6.2831 * 2.` 写入 R 通道作为角度；另外用更高尺度的静态 fBm 写入 B/G 相关颜色噪声。作者注释说明某些噪声值会被访问约 300 次，所以预计算很必要。

Image pass 读取 Buffer A 来画线。屏幕先被映射到 `scale = 72 * pow(iResY/450, .333)` 的网格；每个像素只遍历附近 7x7 个 cell，因为每条 strand 会跨多个 cell。每个 cell 有随机偏移 `hash22(o + ip, 64.)*.25`，再连续画 6 段短线：每段从 Buffer A 采样角度，转成 `vec2(cos(a), sin(a))*rl`，用 `distLine()` 得到线段距离，并用 smoothstep 生成细线 alpha。颜色来自额外噪声和 IQ cosine palette，段内用 max blend 减少接缝，cell 间再 additive 累加。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer `/media/previz/buffer00.png` | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer `/media/previz/buffer00.png` | 0:4dXGR8 |

## 重写简介

一个二维噪声流线实时近似方案。它没有真正维护粒子数组，而是用网格 cell 局部重建短线段，并把昂贵的流场角度噪声预先写入 buffer，从而在片元 shader 中画出类似风场纤维的效果。

## 可复用技巧

- 如果一个噪声值会被多次访问，先做 buffer 预计算，Image pass 只采样结果。
- 画跨 cell 的线段时，遍历邻近 cell 比遍历全局粒子便宜得多。
- 短线段连续推进可以模拟流线积分，但成本固定且易控。
- 对线段层使用 max blend，再对 cell 累加，可以减少连接处过亮或断裂。

## 局限

- 它是网格近似，不是真正的粒子追踪或高精度 LIC，近看会有局部重复和网格感。
- Buffer A 虽然是自输入结构，但主要用途是预计算当前噪声，不是传统时间反馈积累。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

## 二次复查记录

Noise Flow Lines 应放在“流场线条渲染 / 预计算噪声角度图”的分支。它不是粒子模拟，也不是严格 line integral convolution；它在每个 cell 局部重建短流线段，并把昂贵的 fBm 角度场提前写到 Buffer A，换取 Image pass 的实时性。

Buffer A 把 `fBm(uv, 6., iTime/1.5)` 转成角度写入 R 通道，同时把更高尺度的静态 fBm 作为颜色噪声写入其他通道。Image pass 把屏幕映射到约 72 格的网格，每个像素只检查附近 7x7 cell。每个 cell 取随机 offset 后，连续 6 次读取角度、转成方向 `vec2(cos(a), sin(a))`，用 `distLine` 把短线段画出来。

这条最适合教“固定预算近似流线”。真正的粒子积分会维护粒子状态，LIC 会沿向量场做较长积分；这里每个像素只看邻近 cell 和固定段数，因此成本稳定、实现短，但会有局部重复和网格结构。对毛发、风场、纤维背景、抽象流线图，它是很实用的近似。

## 后续复查重点

- 生成一张“Buffer A 角度图 vs 最终流线图”的对照截图。
- 与 2D Vector Field Flow 交叉引用：一个画箭头，一个画流线。
- 在前端索引中加入 `flow field`, `fiber`, `line rendering`, `precomputed noise buffer`。
- 教学书中和 `Visualizing Curl Noise` 对比：一个画静态重建流线，一个用 curl feedback 积分历史纹理。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsyfDV-Noise_Flow_Lines.md`
- Local folder: `assets/love-top-1000/000139-lsyfDV-Noise_Flow_Lines`
- Thumbnail: `assets/love-top-1000/000139-lsyfDV-Noise_Flow_Lines/thumbnail.jpg`

## 质量审计记录

审计结论：这是预计算噪声角度场并在 Image pass 中局部重建短流线的二维流场线条案例，源码没有明确统一许可证。它应放在 foundation.hash-random-noise / flow line rendering 节点，而不是粒子模拟或严格 LIC。

教学拆解应按缓存和绘制两层讲：Buffer A 把昂贵 fBm 结果转成方向角和颜色噪声，避免 Image pass 对同一噪声重复计算；Image pass 把屏幕分成 cell，只遍历附近 7x7 个 cell，每个 cell 从随机偏移开始连续采样 6 段方向，用 `distLine` 绘制短线段，并用 max/additive 混合组织线段和 cell 间亮度。它适合讲“固定预算近似流线”。

质量边界：它不是维护粒子状态的流体，也不是沿向量场长积分的 LIC，近看会有网格与局部重复。手册中应和 `2D Vector Field Flow` 对照：一个画箭头，一个画流线。
