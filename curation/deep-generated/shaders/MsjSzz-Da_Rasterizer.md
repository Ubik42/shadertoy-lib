# Da Rasterizer

```yaml
id: MsjSzz
name: Da Rasterizer
author: TDM
source_url: https://www.shadertoy.com/view/MsjSzz
local_folder: assets/love-top-1000/000194-MsjSzz-Da_Rasterizer
render_sample: artifacts/render-samples/MsjSzz-Da_Rasterizer.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一组橙红色线框立方体和圆形叠在灰褐背景上，有远近、旋转和透明重叠关系。它看起来像在片元 shader 中手写了一个极简 3D 线框渲染器，而不是 raymarch 或三维引擎输出。

## 代码理解

函数名直接说明结构：`getRotMatrix`、`getPosMatrix` 做物体变换，`line` 和 `circle` 做屏幕空间平滑光栅化，`fragment` 负责把几何投影后的线段/圆形转换成像素颜色。`mix3` 处理颜色混合。

这类 shader 的学习价值在于“软件 rasterizer 思路”：在 fragment shader 中手动完成模型变换、投影、线段距离和抗锯齿，适合讲解 3D pipeline 的最小实现。

## 重写简介

一个手写极简 rasterizer shader。它在 GLSL 里完成旋转/平移矩阵、投影、线段和圆的平滑光栅化，绘出一组透明线框方块和圆形，是理解 3D pipeline 与屏幕空间距离绘制的好样例。

## 可复用技巧

- 线段和圆可以用屏幕空间距离场实现平滑抗锯齿。
- 手写矩阵和投影有助于把传统 3D pipeline 拆成 shader 内部步骤。
- 透明线框适合调试排序、深度感和几何关系。
- 简单 rasterizer 可以作为教学工具，解释比效果更重要。

## 局限

- 它不是完整三角形 rasterizer，没有通用网格、深度缓存或裁剪。
- 视觉目标偏教学，艺术表现比较克制。
- 复杂模型需要大量额外数据结构，不适合直接扩展成完整引擎。

## 二次复查记录

这条应放在“最小软件渲染管线”章节，而不是普通 2D 线框章节。它把传统图形管线拆成非常可见的几步：先手写旋转和平移矩阵，再把 18 个 cube instance 的 8 个顶点变换到相机空间，随后用 `1/z` 完成透视投影，最后用屏幕空间 `line` 距离函数把 12 条边累加到当前像素。

它的独特价值在于“讲解用的可见性”。`line` 函数不是在画真实三角形，而是对每个片元求它到线段最近点的距离，并用反比和平方把距离变成柔和亮度；后半段的 `circle` pipeline 又把 8 个立方体角点作为投影圆来画，半径和深度相关。这样读者能直接看见顶点处理、primitive assembly、投影和片元覆盖之间的关系。

教学时要明确它和完整 rasterizer 的差异。这里没有 z-buffer、背面剔除、裁剪和透视正确属性插值，颜色也是按实例顶点深度和 `fragment` 函数做叠加，因此它更像“点线 primitive 的软件投影器”。正因为功能少，它适合作为进入 `Rasterizer - Object` 之前的预备案例。

## 后续复查重点

- 标签建议：软件光栅化、线段距离场、透视投影、instance 阵列、点线 primitive、渲染管线入门。
- 手册中应把它与 `Rasterizer - Object` 连续讲解：本条负责点线可视化，后者负责三角形填充和插值。
- 可补一张管线图，按 input assembly、vertex transform、perspective divide、screen-space distance rasterization 展开。

## 质量审计记录

审计结论：这篇应归入 minimal software rasterizer / screen-space line distance / pipeline teaching precursor。它不是完整三角形 rasterizer，而是把 input assembly、顶点变换、透视投影和点线覆盖拆给读者看的入门样本。

教学手册中建议沿代码注释顺序讲：`getRotMatrix`、`getPosMatrix` 构造模型/相机变换；每个 cube instance 重建 8 个顶点，执行 `vec4(vert,1)*mat` 后用 `1/z` 做 perspective divide；12 条边通过 `line(uv,p0,p1,width)` 转成屏幕空间距离亮度；后半段再把 8 个角点作为圆 primitive，用 `circle` 画出随深度变化的点。`fragment` 用顶点深度和 sin 相位调色，形成透明线框叠加。

质量边界：源码未见明确许可证。这里没有 z-buffer、裁剪、背面剔除、三角形填充或透视正确插值；学习书中应把它放在 `Rasterizer - Object` 之前，作为点线 primitive 和软件管线术语的可视化预备课。
