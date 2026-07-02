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
