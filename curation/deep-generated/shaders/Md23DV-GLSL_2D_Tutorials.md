# GLSL 2D Tutorials

```yaml
id: Md23DV
name: GLSL 2D Tutorials
author: vug
source_url: https://www.shadertoy.com/view/Md23DV
local_folder: assets/love-top-1000/000622-Md23DV-GLSL_2D_Tutorials
render_sample: artifacts/render-samples/Md23DV-GLSL_2D_Tutorials.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。当前 `TUTORIAL 0` 显示欢迎页，画面是大号 “GLSL” 字样和图案背景。它不是一个单一视觉效果，而是一个把 28 个入门教程写在同一个 shader 文件里的交互式/可切换教学集合。

## 代码理解

单 Image pass，三张 texture 输入只在后面的纹理教程中使用。文件顶部用 `#define TUTORIAL 0` 控制编译哪一节，随后用大量 `#if TUTORIAL == n` 分支定义 1 到 28 节。教程内容覆盖：

- 空屏、纯色、vec4/RGB、fragCoord 和 iResolution。
- 坐标归一化、居中坐标、宽高比修正、网格和线。
- disk、rectangle、函数封装、`step`、`clamp`、`smoothstep`、`mix`。
- 抗锯齿、函数绘制、颜色加减、旋转/缩放/连续变换。
- 时间动画、plasma、texture、mouse input、hash/randomness。

欢迎页本身也值得看：它用 `character` 函数把压缩数字编码成像素字体，再叠加纹理噪声和轻微扰动，说明“教程页”也在示范 shader 里如何画文字/图形。

## 重写简介

一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 `TUTORIAL` 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为 AI/人类学习 2D shader 基础概念的结构化样本。

## 可复用技巧

- 用宏分支把系列教程放在同一文件中，便于对照概念演进。
- 形状函数返回 mask，再由外层决定颜色，是可组合 2D shader 的基础。
- 欢迎页的压缩字符编码可以作为 shader 内文字绘制的参考。
- 每节都用简单画面解释一个概念，非常适合做训练语料的教学标签。

## 局限

- 需要改 `TUTORIAL` 宏重新编译才能切换章节，不是运行时 UI。
- 主要覆盖 2D 基础，不涉及 raymarch、PBR、复杂反馈模拟。
- 代码是教程集合，分类时应标为“教学/基础概念”，而不是按欢迎页视觉分类。
