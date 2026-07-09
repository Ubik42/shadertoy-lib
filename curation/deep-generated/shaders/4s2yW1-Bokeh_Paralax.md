# Bokeh Paralax

```yaml
id: 4s2yW1
name: Bokeh Paralax
author: knarkowicz
source_url: https://www.shadertoy.com/view/4s2yW1
local_folder: assets/love-top-1000/000187-4s2yW1-Bokeh_Paralax
render_sample: artifacts/render-samples/4s2yW1-Bokeh_Paralax.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝紫渐变背景上的大量柔焦圆斑，粉色、紫色、暖白和橙色 bokeh 以不同大小和透明度漂浮。画面没有真实景深输入，而是程序生成的抽象散景。

标题里的 Paralax 体现在多层圆斑以不同速度和旋转方向移动，产生前后层次感。

## 代码理解

单 Image pass，无外部资源。`Circle` 是圆形 SDF，`Rand` 为 cell 生成稳定随机，`BokehLayer` 在网格 cell 内决定圆斑位置、半径、亮度和颜色。`mainImage` 先给背景调渐变，再对同一个坐标连续 `Rotate` 并调用多次 `BokehLayer`。

每一层都有不同时间偏移、移动速度和颜色权重，因此无需真实 3D，也能得到类似景深散景的分层运动。

## 重写简介

一个程序化 2D bokeh 背景。它在随机网格中画柔边圆斑，多次旋转和时间平移叠加不同颜色层，形成带视差的抽象柔焦光点。

## 可复用技巧

- Bokeh 背景可用 cell 随机圆形 SDF 实现，不需要输入照片。
- 多层速度差比单层随机点更容易产生空间感。
- `Circle` 输出可直接作为 alpha/亮度曲线，适合调节柔边。
- 可作为 UI 背景或过渡动画素材，但需要控制亮度避免抢主体。

## 局限

- 是程序散景，不是从真实景深图卷积出来的 bokeh。
- 圆点分布有网格基础，极端参数下会露出重复感。
- 文件名保留原拼写 `Paralax`，检索时要注意和 `Parallax` 的拼写差异。

## 二次复查记录

这条应放在“2D 程序背景与层级视差”章节。`BokehLayer` 以 450 像素为 cell 尺寸，并对奇偶行做半格错位，减少直线网格感。每个 cell 用 `Rand(cell)` 决定颜色强度、半径和轻微椭圆缩放，再用 `Circle` 的 SDF 生成软圆核和指数 glow。

视差不是来自真实深度图，而是来自多层坐标变换。`mainImage` 连续旋转同一个坐标系，并以不同速度、偏移和颜色调用 5 次 `BokehLayer`。大圆、小圆、快层、慢层叠在一起，形成类似镜头外散景漂浮的前后关系。

教学时应明确它是“程序散景背景”，不是 DOF 后处理。优点是无需输入图像、稳定可控、适合 UI 或转场氛围；缺点是圆点只是一种图形层，不能表达真实场景遮挡、景深卷积或镜头光阑形状。

## 后续复查重点

- 标签建议：程序 bokeh、cell random、圆形 SDF、指数 glow、2D 视差层、UI 背景。
- 可与真实 bokeh blur/DOF shader 对比，区分生成光斑和模糊已有图像。
- 前端搜索同义词里应补 `Parallax`，避免原文件拼写影响检索。

## 质量审计记录

审计结论：这篇应归入 procedural 2D bokeh layer system / cell-random glow circles / faux-parallax UI background。它不是 DOF 后处理，而是直接生成柔焦光斑背景。

教学手册中建议以 `BokehLayer` 为核心讲：450 像素 cell 提供稳定网格，奇偶行半格错位降低直线感；`Rand(cell)` 决定半径、亮度、颜色和椭圆比例；`Circle` 的 SDF 经 `smoothstep` 生成软圆核，`exp(-sdf*0.025)` 生成外圈 glow。`mainImage` 对同一坐标连续旋转，并用不同速度、偏移和颜色调用 5 层 `BokehLayer`，因此没有真实深度也能获得前后漂浮感。

质量边界：源码未见明确许可证，无外部资源。标题原拼写是 `Paralax`，知识库和前端检索应同时收录 `Parallax`。它适合 UI/过场背景，但不能表达真实景深遮挡、镜头光阑形状或已有图像的 bokeh blur。
