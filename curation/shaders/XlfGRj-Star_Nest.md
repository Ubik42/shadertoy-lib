# Star Nest（历史整理卡）

```yaml
id: XlfGRj
name: Star Nest
author: Kali
source_url: https://www.shadertoy.com/view/XlfGRj
local_folder: assets/love-top-1000/001172-XlfGRj-Star_Nest
render_sample: artifacts/render-samples/XlfGRj-Star_Nest.png
current_deep_note: curation/deep-generated/shaders/XlfGRj-Star_Nest.md
rights_notes: 源码注释提到 MIT；复用时保留作者署名。
needs_deep_dive: true
```

这是一张早期手写知识卡，保留用于追溯最初的整理方式。当前权威版本请看 `curation/deep-generated/shaders/XlfGRj-Star_Nest.md`。

## 重写简介

这是一个单 pass 的体积分形星场，看起来像深空星云：画面里有大量星尘、彩色星点和蓝白色高亮星团。它沿视线做固定步数采样，在每个采样点上把空间折叠到平铺单元里，再反复执行绝对值和反演形式的分形迭代，把迭代过程中的长度变化当作密度/亮度线索累积起来。

## 视觉分类

- 分形星云
- 深空星场
- 体积化星尘
- 缓慢相机漂移
- 鼠标可旋转视角

## 技术分类

- 单 Image pass
- 迭代分形折叠
- 固定步数体积累积
- 平铺空间变换
- 距离衰减
- 基于射线距离的颜色分层

## 代码在做什么

shader 先从屏幕坐标构造视线，并用时间和鼠标输入旋转视角。之后它沿射线向前走固定步数。

每一步里，采样点会被折叠进一个重复空间单元，再经过多轮绝对值反演公式。每轮迭代产生的长度变化会被累加成类似密度的指标，然后按距离衰减、按亮度放大，叠进最终颜色。颜色不是物理星体渲染，而是把标量密度映射成暖色、蓝色和白色星云层。

## 可复用做法

- 用空间折叠让一小段公式看起来像无限星云。
- 用迭代长度变化当作密度代理。
- 用固定体积步进配合远距离衰减控制成本。
- 把标量密度直接累积成星云颜色，不追求真实天文学。

## 适合学习什么

适合学习“分形公式如何变成体积星云”。同样结构可以改成魔法粒子、晶体雾、抽象隧道或能量背景；如果目标是真实恒星、行星或物理星云，这个案例只能当艺术化参考。

## 本地渲染复查

本地预览得到高密度星场截图，能看到彩色尘埃和亮星团，符合该 shader 的视觉身份。
