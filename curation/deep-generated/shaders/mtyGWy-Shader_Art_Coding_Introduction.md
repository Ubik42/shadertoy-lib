# Shader Art Coding Introduction

```yaml
id: mtyGWy
name: Shader Art Coding Introduction
author: kishimisu
source_url: https://www.shadertoy.com/view/mtyGWy
local_folder: assets/love-top-1000/001070-mtyGWy-Shader_Art_Coding_Introduction
render_sample: artifacts/render-samples/mtyGWy-Shader_Art_Coding_Introduction.png
deep_status: reviewed_visual_and_code_shader_art_intro_quality
```

## 视觉判断

截图是发光的对称线稿图案：中心有类似花纹/徽章的白蓝橙线条，外层是重复的点阵和柔和光晕。它很适合作为 shader 入门样例，因为画面明确展示了坐标重复、距离线条、颜色 palette 和 glow。

## 代码理解

单 Image pass，无外部输入。代码非常短，重点是教学：

- 把屏幕坐标归一化。
- 用循环制造多层重复结构。
- 用 `sin`/`length`/`fract` 类操作形成线条距离。
- `palette` 函数产生随时间或距离变化的颜色。
- 最终用亮度叠加形成发光线稿。

它不是复杂分形，而是用简单数学重复构成漂亮图案。

## 重写简介

一个 shader art 入门型发光图案。它用规范化坐标、重复空间、距离线条和调色板函数构造对称的霓虹徽章。适合学习如何从一个片元坐标出发，逐步得到重复图形、颜色变化和 glow，而不是学习复杂 3D 或物理渲染。

## 可复用技巧

- 入门教学应优先选择可解释的 2D 坐标变换。
- `palette` 是生成丰富颜色变化的关键小工具。
- 先做距离线条，再用倒数/指数增强亮度，可快速得到 glow。

## 局限

- 技术范围集中在 2D shader art，不涉及场景、材质或多 pass。
- 视觉很依赖参数调味，换比例后构图会明显变化。

## 二次复查记录

复查日期：2026-07-08

复查结论保持：这是非常好的“第一支 shader art”教学样本。它的价值不是技术复杂，而是几乎每一行都能对应一个入门概念：归一化坐标、保存原始坐标、空间重复、距离场线条、调色板、时间动画和 glow 叠加。

教学拆解建议按代码顺序讲：

- `uv = (fragCoord * 2.0 - iResolution.xy) / iResolution.y` 把屏幕中心设为原点，并用高度归一化，避免宽屏时图案被拉伸。
- `uv0 = uv` 保存全局坐标，后面重复空间会不断改写 `uv`，但颜色和衰减仍然需要知道像素离画面中心的原始距离。
- `for (float i = 0.0; i < 4.0; i++)` 不是普通性能循环，而是四层图案叠加；每层复用同一套距离公式，只通过颜色相位和重复后的坐标产生复杂度。
- `uv = fract(uv * 1.5) - 0.5` 是核心空间重复。它把坐标切成 1.5 倍密度的网格，每个格子重新映射到 `[-0.5, 0.5]`，所以一个简单圆形距离能变成重复花纹。
- `d = length(uv) * exp(-length(uv0))` 把局部格子的圆形距离和全局中心衰减相乘，使中心更亮、外圈逐渐弱。
- `palette(length(uv0) + i*.4 + iTime*.4)` 使用 iq 余弦调色板，把距离、层编号和时间变成连续颜色。
- `sin(d*8. + iTime)` 把距离场变成环状波纹，`abs` 让负半波也可见，`pow(0.01 / d, 1.2)` 把靠近零距离的地方拉成高亮线条和 glow。

学习定位：

- 适合放在“坐标、重复与发光线条”的第一组案例，而不是归为复杂分形。
- 对 AI 检索很有价值的关键词是：normalized coordinates、domain repetition、fract tiling、cosine palette、distance line、glow by inverse distance、layered shader art。
- 后续教学页可以把这篇拆成 7 个可运行小步骤：坐标灰度图、单圆距离、重复网格、指数中心衰减、palette、sin 波纹、glow 叠加。

## 质量审计记录

本条应作为“第一支 shader art”的入门教程，而不是后处理或复杂分形。它的每一步都能转成可运行小练习：坐标归一化、保存全局坐标、`fract` 重复空间、局部距离、中心衰减、余弦 palette、正弦波纹和倒数 glow。

教学书中建议把它放在基础阶段最前面，紧接 `fragCoord/iResolution` 和 `smoothstep` 练习之后。它比很多漂亮短代码更适合初学者，因为变量名清楚，公式少，画面反馈明显。读者改 `1.5`、循环层数、`exp(-length(uv0))`、`sin(d*8.)`、`pow(0.01/d, 1.2)` 时能马上看出几何和亮度变化。

视觉树应归到“教程_技法图鉴”或“发光抽象”，但主学习属性必须是“坐标系统、时间驱动与调色”。不要把它当作风格化后处理，因为它不是处理输入图像，而是从零生成图案。

这条可以拆进教学手册的逐步章节，作为前端演示中最适合做“逐行开关”的样本。
