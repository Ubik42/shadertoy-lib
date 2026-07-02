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
