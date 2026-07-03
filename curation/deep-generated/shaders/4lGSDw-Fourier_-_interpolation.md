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

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4lGSDw-Fourier_-_interpolation.md`
- Local folder: `assets/love-top-1000/000127-4lGSDw-Fourier_-_interpolation`
- Thumbnail: `assets/love-top-1000/000127-4lGSDw-Fourier_-_interpolation/thumbnail.jpg`
