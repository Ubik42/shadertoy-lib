# Buffer pass bloom

```yaml
id: lsBfRc
name: Buffer pass bloom
author: robobo1221
source_url: https://www.shadertoy.com/view/lsBfRc
local_folder: assets/love-top-1000/000154-lsBfRc-Buffer_pass_bloom
render_sample: artifacts/render-samples/lsBfRc-Buffer_pass_bloom.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑色背景上的三个高亮几何体：左侧橙色圆、中央绿色三角、右侧蓝色方块。每个形状周围都有明显的彩色 bloom，蓝色方块的扩散半径最大。

## 代码理解

这是三 pass bloom 演示。Buffer A 先生成 HDR 源图：`getSquare`、`getCircle`、`getTriangle` 按屏幕比例画三个基础形状，并给它们远高于 1 的 RGB 强度。输出前用 `pow(color, 1/2.2) / colorRange` 把高动态范围折进 buffer。

Buffer B 负责模糊。`makeBloom` 接收 lod 和 tile offset，从 Buffer A 的指定 mip 层读取一个 10x10 核，权重是基于距离的高次衰减。它把不同 lod 的模糊结果分别写入一个贴图 atlas 的不同位置，等于手工构造多尺度 bloom 金字塔。

最终 Image pass 通过 `bloomTile` 从 Buffer B 的不同 atlas tile 取回 lod 2 到 lod 6 的模糊结果，远层权重更高。原始颜色和 bloom 都转回线性空间后相加，再 gamma 回来，并用 Jodie Reinhard tonemap 压缩亮度。

## 重写简介

一个 buffer atlas 版 bloom pipeline：先生成高亮几何源图，再按多个 mip/lod 做模糊并存进 tile，最后把多尺度 bloom 与原图合成并 tonemap。

## 可复用技巧

- 把不同 lod 的 bloom 存进同一个 Buffer atlas，可以在 Shadertoy 限制下模拟多级模糊链。
- 源图用 `colorRange` 折叠 HDR，合成时再还原，是在 LDR buffer 中保留亮度范围的常见技巧。
- 远 lod 权重更高可扩大光晕半径，同时保留近处清晰边缘。

## 局限

- Tile offset 和 lod 权重都是硬编码，换分辨率或换布局需要同步修改。
- 这个 demo 的源形状非常干净；真实场景还需要亮部阈值、曝光和抗闪烁策略。
- gamma/linear 转换分散在多个 pass 中，移植时容易重复或漏做。

## 二次复查记录

这个 shader 是学习 bloom 管线的好基准，因为它几乎把真实引擎里的 bloom 拆成了 Shadertoy 能承载的最小版本：HDR 源图、模糊金字塔、多尺度合成、tonemap。和 `GLOW TUTORIAL` 相比，它的发光不是解析距离函数，而是从已经画好的高亮几何体扩散出来。学习时应把它归在“屏幕后处理/多 pass 图像处理”，不是单纯的图案 shader。

Buffer A 的关键是用 `colorRange` 在 LDR buffer 中存下超出 1 的高亮信息。Buffer B 的关键是 atlas：不同 lod 的 blur 被摆在同一张 buffer 的不同区域里，避免 Shadertoy 没法自由创建多张 mip 链的限制。Image pass 再从这些 tile 采回多个尺度，并把小半径和大半径 glow 累加。这个设计很适合说明“工程限制会改变算法表达形式”，也就是在 Shadertoy 里用 atlas 手工模拟引擎资源。

这篇还可以用于讲颜色空间。源图和 bloom 合成都在做 gamma/linear 的来回转换，最后用 Jodie Reinhard tonemap 收束亮度。教学时需要提醒：如果只复制模糊核但忽略线性空间和曝光，bloom 往往会变脏、发灰或过曝。

## 后续复查重点

- 和 `3s3GDn` 做一页并列案例，标出“解析辉光”和“后处理 bloom”的流程差异。
- 拆出 bloom atlas 布局示意，解释每个 lod tile 的位置和权重。
- 复查是否能在本地查看器里展示 Buffer A、Buffer B、Final 三个阶段截图。

## 质量审计记录

审计结论：这是一个 Shadertoy 约束下的多 pass bloom 管线样本，源码没有明确统一许可证。它适合紧接解析 glow 之后讲，让学习者看到从公式光晕到屏幕后处理扩散的工程差异。

教学拆解应按 Buffer A、Buffer B、Image 三层走：Buffer A 生成压缩进 LDR buffer 的 HDR 源图，Buffer B 用 atlas 存不同 lod 的模糊结果，Image pass 再采回多尺度 bloom、线性合成并 tonemap。重点不只是模糊核，而是资源布局、颜色空间和曝光收束。

质量边界：tile 位置、lod 权重和颜色范围都是 demo 级硬编码；真实项目还需要亮部阈值、稳定曝光和抗闪烁。手册中应补 atlas 示意图，并和 `3s3GDn` 做流程对照。
