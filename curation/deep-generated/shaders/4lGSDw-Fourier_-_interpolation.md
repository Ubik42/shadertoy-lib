# Fourier - interpolation

```yaml
id: 4lGSDw
name: Fourier - interpolation
author: iq
source_url: https://www.shadertoy.com/view/4lGSDw
local_folder: assets/love-top-1000/000127-4lGSDw-Fourier_-_interpolation
thumbnail: assets/love-top-1000/000127-4lGSDw-Fourier_-_interpolation/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_fourier_interpolation_mit
draft_source: curation/generated/shaders/4lGSDw-Fourier_-_interpolation.md
```

## 视觉判断

画面是白底上的单线条兔子/涂鸦轮廓，红点标出原始采样点，黑线是 Fourier 反变换插值出来的连续路径。它是数学可视化和 2D 曲线插值示例，不是 3D 几何。

原始标签包括：2d, fourier。原始描述说明用 DFT 对 38 个点进行插值，并链接 iq 的 Fourier 文章。

## 代码理解

这是单 Image pass，源码为 MIT License。核心数据是 `kPath[38]`，一组 2D 点坐标。

前半段用 `sdSegmentSq()` 和 `sdPointSq()` 绘制原始折线和红色采样点。随后在每个像素里计算路径的离散 Fourier 变换：对 `k=0..19`，遍历 38 个点，把 x 和 y 坐标分别投影到复指数 `vec2(cos(an), sin(an))` 上，得到 `fcsX[k]` 和 `fcsY[k]` 两组复系数。

反变换部分按时间 `ani` 控制进度，在 256 个插值点上求和 20 个频率项：`q.x/q.y += w*dot(fcsX/Y[k], ex)/NUM`。每个新点和上一个点组成线段，用 `sdSegmentSq()` 判断当前像素离插值曲线的距离并绘制黑线。最后加轻微 vignette。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个很适合作教学的 DFT 曲线插值 shader。它把离散点路径拆成 Fourier 系数，再在片元里重建连续曲线，显示“有限点集如何变成平滑周期曲线”。

## 可复用技巧

- 2D 点可以把 x/y 分开做 DFT，再用同一组频率反变换重建路径。
- 对小点集，直接在 shader 中计算 Fourier 系数可读性很高，适合教学。
- 用距离到线段的 signed-distance 风格测试，可以无贴图绘制细线。
- 动画只需控制反变换采样上限，就能展示曲线逐步绘制过程。

## 局限

- 每像素都重新计算 DFT，性能上不是生产写法；真实工具应预计算系数。
- 曲线是周期闭合插值，处理开放路径或尖锐转角时会有 Fourier 过冲。
- 授权为 MIT，可复用时保留版权和许可文本。

## 后续复查重点

- 归入 `math-visualization`、`fourier`、`line-rendering` 主题。
- 和 epicycle / Fourier drawing 类条目建立关联。
- 可在前端加一张原始点、折线、插值线的对比说明。

## 二次复查记录

这条应作为“数学可视化：DFT 曲线插值”的基础案例。它把 `kPath[38]` 这组 2D 离散点当成周期信号，x 坐标和 y 坐标分别做 DFT：对每个频率 `k`，遍历 38 个点并投影到 `vec2(cos(an), sin(an))`，得到 `fcsX[k]` 和 `fcsY[k]` 两组复系数。学习时可以把它理解为“用一组正弦/余弦频率描述路径”。

反变换部分在每个像素里重建 256 个路径采样点。对每个参数 `h`，循环 20 个频率项，把 x/y 系数分别 dot 回复指数，得到当前曲线点 `q`，再用 `sdSegmentSq(p,q,oq)` 画出连续线段。`ani` 控制重建进度，所以曲线会随时间逐渐被描出来。

它的教学价值很高，但也要说明性能边界：每个像素都重新计算 DFT 和 256 段距离，完全是小数据教学写法；生产工具应预计算 Fourier 系数，再只做反变换或直接画 polyline。它适合和 epicycle 类 shader、字体/路径插值、线段 SDF 绘制放在一起讲，帮助学习者理解“数学变换如何变成可视曲线”。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4lGSDw-Fourier_-_interpolation.md`
- Local folder: `assets/love-top-1000/000127-4lGSDw-Fourier_-_interpolation`
- Thumbnail: `assets/love-top-1000/000127-4lGSDw-Fourier_-_interpolation/thumbnail.jpg`

## 质量审计记录

审计结论：这是 MIT 授权的 DFT 曲线插值教学样本，应放在 foundation.shaping-2d / Fourier curve reconstruction 节点。它把离散 2D 点路径拆成频率系数，再反变换成连续可绘制曲线，适合作为数学可视化和路径绘制基础。

教学拆解应按“点集 -> 频率 -> 曲线”讲：`kPath[38]` 是原始点，x/y 坐标分别对 20 个频率做 DFT，得到 `fcsX/fcsY` 两组复系数；反变换阶段在 256 个参数点上求和频率项，重建曲线点 `q`，再用 `sdSegmentSq` 绘制黑色连续线。红点和原始折线用于对照，`ani` 控制曲线逐步绘制。

质量边界：每个像素都重新计算 DFT 和线段距离，是小数据教学写法，不是生产级路径渲染。手册中应把它和 epicycle、字体路径、线段 SDF 绘制放在同一小节，并保留 MIT 许可。
