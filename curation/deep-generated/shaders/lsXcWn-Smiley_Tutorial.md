# Smiley Tutorial

```yaml
id: lsXcWn
name: Smiley Tutorial
author: BigWIngs
source_url: https://www.shadertoy.com/view/lsXcWn
local_folder: assets/love-top-1000/000251-lsXcWn-Smiley_Tutorial
render_sample: artifacts/render-samples/lsXcWn-Smiley_Tutorial.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑色背景上的卡通笑脸：黄色圆脸、大眼睛、眉毛、腮红和嘴部都由干净的渐变与边缘遮罩组成。它明显是教程型 shader，目标是把 2D 形状组合讲清楚。

## 代码理解

代码按面部组件拆分：`Head` 画头部圆形、阴影和高光，`Eye` 画眼白/瞳孔/高光，`Brow` 画眉毛，`Mouth` 画嘴形，`Smiley` 负责把这些部件组合并镜像左右眼。辅助函数 `remap`、`remap01`、`within` 用来把局部坐标和数值范围转成方便调的 0 到 1 mask。

这不是基于距离场 primitive 的极简拼图，而是大量使用 smoothstep、局部坐标、渐变和条件 mask 来画卡通部件。鼠标位置可影响表情/视线，使教程从静态图标扩展到简单交互。

## 重写简介

一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。

## 可复用技巧

- 卡通 UI/表情 shader 很适合按语义部件拆函数。
- `remap` 和 `within` 这类小工具能让局部形状参数更好调。
- 左右对称部件可以通过坐标镜像复用同一函数。
- smoothstep mask 加渐变，比硬圆形更接近插画质感。

## 局限

- 源码标注 CC BY-NC-SA 3.0。
- 这是教学示例，功能集中在一个表情，不是完整表情库。
- 适合 2D 图标/教程，不提供 3D 光照或真实材质。
