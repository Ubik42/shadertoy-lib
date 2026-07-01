# Warping - procedural 2

```yaml
id: lsl3RH
name: Warping - procedural 2
author: iq
source_url: https://www.shadertoy.com/view/lsl3RH
local_folder: assets/love-top-1000/000585-lsl3RH-Warping_-_procedural_2
render_sample: artifacts/render-samples/lsl3RH-Warping_-_procedural_2.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是棕、灰、青绿色的流体/大理石纹理，局部像被旋涡拉伸的颜料。它没有粒子或反馈历史，而是纯程序域扭曲的静态场随时间缓慢变化。

## 代码理解

单 Image pass，无输入。`noise` 故意很简单，只是 `sin(p.x)*sin(p.y)`；复杂度来自多层 fbm 和 domain warping。`func` 先给坐标加轻微时间扰动，再用 `fbm4_2` 得到第一层 offset `o`，之后用 `fbm6_2(3.0*o)` 得到第二层扭曲 `n`，最后在 `1.8*q + 6.0*n` 上采样 fbm 并根据 `n.x` 调整对比度。

着色不是直接显示 f：它根据 f、`on.zw` 的长度和 `on.y` 混合多组颜色，再手动计算导数法线，用一盏斜向光给纹理加凹凸感，最后反相和平方增强柔和亮部。

## 重写简介

一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。

## 可复用技巧

- 简单噪声也能通过多级 domain warp 变复杂。
- 把中间 warp 向量保留下来，可以同时用于颜色分区和结构判断。
- 手动差分法线比直接 `dFdx/dFdy` 慢，但质量更稳定。
- 反相和平方可以把暗纹理变成柔和纸面/液体感。

## 局限

- 作者注释声明了严格教育用途限制，本地文档只用于理解。
- 不是真实流体模拟，不保存速度/压力状态。
- 输出是抽象纹理，语义对象弱。
