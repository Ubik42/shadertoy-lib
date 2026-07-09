# Truchet + Kaleidoscope FTW

```yaml
id: 7lKSWW
name: Truchet + Kaleidoscope FTW
author: mrange
source_url: https://www.shadertoy.com/view/7lKSWW
local_folder: assets/love-top-1000/000273-7lKSWW-Truchet_Kaleidoscope_FTW
render_sample: artifacts/render-samples/7lKSWW-Truchet_Kaleidoscope_FTW.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白灰的万花筒图案：大量弧线、直线和块面围绕中心形成径向对称，近似装饰画或曼陀罗。图案既有 Truchet tile 的局部路径感，也有 kaleidoscope 折叠后的整体对称。

## 代码理解

核心函数是 `smoothKaleidoscope`、`truchet_df`、`plane` 和 `color`。`smoothKaleidoscope` 先把二维坐标转成极坐标，通过角度折叠和 `modMirror1` 形成平滑径向镜像；`truchet_df` 在网格单元中根据 hash 选择弧线、直线或连接方式，输出距离场。

`plane` 会为每一层设置随机旋转、重复尺度和 kaleidoscope 参数，再计算 Truchet 距离。`color` 从远到近混合多层平面，并用距离场控制黑白线条、灰度填充和透明度。最终画面不是单层 tile，而是多个被折叠的 Truchet 图案叠加。

## 重写简介

一个把 Truchet tile 和万花筒折叠结合的装饰 shader。它先在网格里生成随机连接的弧线/直线距离场，再对坐标做平滑径向镜像，并把多个平面层按深度混合成黑白灰曼陀罗图案。

## 可复用技巧

- Truchet tile 适合生成“局部随机但整体连续”的路径图案。
- kaleidoscope 折叠可以把普通二维图案转换成强中心构图。
- 多层平面混合比单层图案更有深度和复杂度。
- 距离场线条可同时控制描边、填充和透明边缘。

## 局限

- 源码声明主作品为 CC0，但包含若干来自其他作者的辅助函数并带有各自许可注释；复用时需要分别检查。
- 图案偏抽象装饰，不对应真实物体。
- 黑白灰风格很统一，若要做彩色版本需要重新设计层间配色。

## 二次复查记录

Truchet + Kaleidoscope FTW 是“局部随机图案如何变成中心对称装饰”的好样本。它把 Truchet tile 的局部路径连续性，和 kaleidoscope 的全局径向镜像结合起来，再用多层 plane marching 叠出深度。教学时应放在图案生成/装饰构图章节。

`smoothKaleidoscope` 先把坐标转极坐标，对角度做 mirror repeat，再用平滑绝对值让镜像边界不那么硬。`truchet_df` 在网格 cell 中用 hash 选择圆弧、直线或混合连接，输出距离场。单独看 Truchet 是局部随机；经过 kaleidoscope 折叠后，它会围绕中心形成曼陀罗式秩序。

`plane` 为每一层设置不同随机旋转、重复数、尺度和 Truchet 半径；`color` 沿 z 方向取 6 个平面，从近到远做 alpha 合成，并根据路径导数构建相机。这样画面不是一张平贴图，而像穿过多层半透明装饰纸片。

复用时要注意许可来源：主作品标 CC0，但源码里若干 helper 函数标注 unknown、MIT 或 MIT/CC-BY-NC-4.0，工程模板不能只看顶部声明。教学手册可以把结构讲清楚，实际复用时应替换或重新实现 helper。

## 后续复查重点

- 教学书中和 Triangle Grid Contouring、Hexagonal Maze Flow 组成 2D tiling/contour/Truchet 专题。
- 可补“Truchet tile -> kaleidoscope -> layered planes”的流程图。
- 前端标签建议增加 truchet、kaleidoscope、layered-pattern、license-mixed-helper。

## 质量审计记录

审计结论：这篇应作为 Truchet 图案与万花筒坐标折叠的装饰构图案例。截图中的黑白曼陀罗并非单张平面纹理，而是局部 Truchet 路径、径向镜像折叠和多层 plane alpha 合成的结果。

教学重点应放在流程链：`truchet_df` 在网格里产生局部随机但连续的线/弧距离场；`smoothKaleidoscope` 把普通二维图案折成径向镜像；`plane` 给每层设置随机旋转、重复和尺度；`color` 沿路径取多个平面并合成。这个顺序能解释为什么它既有局部路径逻辑，又有强中心对称。

许可边界需要细分：作品描述为 CC0，但源码中的 alphaBlend/hash/tanh helper 标注 unknown，另有 IQ MIT、Mercury MIT 或 CC-BY-NC-4.0 片段。教学手册可以讲方法；如果工程复用，要替换未知来源 helper 或逐段确认许可。
