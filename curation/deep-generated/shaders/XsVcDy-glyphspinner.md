# glyphspinner

```yaml
id: XsVcDy
name: glyphspinner
author: mattz
source_url: https://www.shadertoy.com/view/XsVcDy
local_folder: assets/love-top-1000/000224-XsVcDy-glyphspinner
render_sample: artifacts/render-samples/XsVcDy-glyphspinner.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图中央是一个巨大的紫色字母 D，边缘有橙黄和粉色轮廓，背景是青绿色的几何符号纹样。整体像 90 年代配色的转动字体/符号玩具。

## 代码理解

这个 shader 把字体纹理当作距离场来做 3D 化。`font_from_screen` 把局部屏幕坐标映射到 16x16 glyph atlas，`sample_dist_gaussian` 从纹理中采样近似字体距离。`approx_font_dist` 用 glyph atlas 和一个矩形外框估计字符距离，`map` 会在当前字母和相邻字母之间根据时间插值，形成从 A 到 Z 的旋转/切换。

`castRay` 是 IQ 风格的距离 marcher，用 `map(ro+rd*t)` 追踪字形表面。`shade` 对命中处上色，`scribble` 则生成背景手绘符号/涂鸦纹理。鼠标可沿字母表 zig-zag，左下点击回到自动动画。

## 重写简介

一个基于 glyph atlas 距离采样的 3D 字体旋转 shader。它把 2D 字形近似成可 raymarch 的距离场，在字母之间随时间插值，并用高饱和轮廓色和符号背景做成复古 glyph spinner。

## 可复用技巧

- 字体 atlas 可转成近似距离场，直接参与 raymarch。
- 在相邻字母距离场之间插值，可以做连续字形变形。
- 背景符号可复用同一 glyph atlas，保持视觉语言一致。
- 鼠标路径映射字母索引，适合做可玩 typography toy。

## 局限

- 源码中未看到明确许可声明。
- 依赖外部字体/符号纹理，字体来源也需要追踪。
- 近似字体距离不等于高质量 SDF 字体，边缘在极端视角下可能不稳定。
