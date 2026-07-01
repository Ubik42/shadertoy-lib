# Shader Art Coding Introduction

```yaml
id: mtyGWy
name: Shader Art Coding Introduction
author: kishimisu
source_url: https://www.shadertoy.com/view/mtyGWy
local_folder: assets/love-top-1000/001070-mtyGWy-Shader_Art_Coding_Introduction
render_sample: artifacts/render-samples/mtyGWy-Shader_Art_Coding_Introduction.png
deep_status: reviewed_visual_and_code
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

