# Plasma Waves

```yaml
id: ltXczj
name: Plasma Waves
author: scarletshark
source_url: https://www.shadertoy.com/view/ltXczj
local_folder: assets/love-top-1000/000165-ltXczj-Plasma_Waves
render_sample: artifacts/render-samples/ltXczj-Plasma_Waves.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑蓝背景上的多条发光蓝色曲线，像 PS3/PS4 动态壁纸或音频示波线。画面没有几何深度，重点是曲线群的流动、宽窄变化和叠加辉光。

## 代码理解

单 Image pass。代码先把屏幕转成 `space` 坐标，并用 `horizontalFade`、`verticalFade` 控制边缘淡出。`random(t)` 不是随机表，而是三个余弦频率叠加，作为平滑的 Fourier 风格伪随机函数。

`space` 先经过两次非线性扰动：y 方向按 x 和时间扭曲，x 方向再按 y 和时间扭曲，形成风/湍流感。随后循环 `linesPerGroup=16` 条线，每条线用不同的 offset、宽度和 `getPlasmaY` 曲线位置。`drawSmoothLine` 负责宽的柔和能量带，`drawCrispLine` 负责中心亮线，小圆点沿曲线移动增加粒子感。

背景是两种蓝色横向渐变再乘以垂直淡出，最后把所有线按随机强度叠加到背景上。注释中保留了网格调试函数，但最终没有启用。

## 重写简介

一个纯 2D 的发光曲线壁纸 shader。它用余弦叠加当平滑随机源，驱动多条不同宽度的曲线、空间扭曲和移动亮点，得到流动的 plasma wave 效果。

## 可复用技巧

- 用少量余弦叠加可以得到连续、可动画的伪随机控制量，适合线条和波形。
- 线束效果可以拆成柔和宽线加中心锐线，比单一 smoothstep 更有发光层次。
- 边缘 fade 先乘背景再乘曲线强度，能让壁纸类画面自然收进暗部。

## 局限

- 这是屏幕空间曲线合成，不适合表达真实流体或三维能量场。
- 颜色和构图比较单一，主要价值在低成本动态线束的实现。

## 二次复查记录

这条应放进“屏幕空间图形合成：波形、辉光线束与动态壁纸”章节。它没有真实几何，也不做后处理 bloom，而是在单个片元里把坐标扰动、曲线距离和颜色累加做成发光线束。`random(t)` 用多频余弦当连续伪随机源，保证动画平滑而不是跳变。

结构上很适合教学拆解：先用 `horizontalFade` 和 `verticalFade` 控制边缘收束，再对 `space.x/y` 做两次互相依赖的 warp，随后循环 `linesPerGroup=16` 条线。每条线由 `getPlasmaY` 给出中心位置，`drawSmoothLine` 生成宽能量带，`drawCrispLine` 叠中心亮线，移动小圆点再提供节奏感。

它的亮点是“廉价但稳定”的层次：一条线被拆成软边、硬芯和粒子点，十几条线通过不同 offset/width 混成 plasma wave。手册中可用它说明 2D shader 也需要信号设计、边缘 fade 和层级叠加，而不是只画一条 `sin` 曲线。

## 后续复查重点

- 标签建议：screen-space line、cosine random、coordinate warp、soft line、crisp line、animated wallpaper。
- 手册中建议列出单条线的三层构成：宽线、中心线、移动亮点。
- 前端可标注“非物理流体”，避免和体积云、流体模拟混在一起。

## 质量审计记录

审计结论：这是一个 CC BY-NC-SA 3.0 授权的屏幕空间线束/动态壁纸案例。它的学习价值在于用连续信号、坐标 warp 和多层线条绘制做出发光流动感，而不是模拟 plasma 物理或后处理 bloom。

教学拆解应先讲 `random(t)` 的多频余弦伪随机，它提供平滑可动画的控制量；再讲 `space` 的双向扭曲如何让直线坐标产生流动感；最后拆单条线的三层：`drawSmoothLine` 宽能量带、`drawCrispLine` 中心亮线、沿线移动的小亮点。多条线的 offset/width 差异是画面丰富度来源。

质量边界：没有几何深度、流体求解、体积光或真实 bloom；颜色主调比较单一。它应作为“2D 信号合成与线条层级”的教学例，不应归到自然等离子体或流体模拟。
