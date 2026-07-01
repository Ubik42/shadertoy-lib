# Zippy Zaps [394 Chars]

```yaml
id: XXyGzh
name: Zippy Zaps [394 Chars]
author: SnoopethDuckDuck
source_url: https://www.shadertoy.com/view/XXyGzh
local_folder: assets/love-top-1000/000638-XXyGzh-Zippy_Zaps_394_Chars_
render_sample: artifacts/render-samples/XXyGzh-Zippy_Zaps_394_Chars_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是蓝色雾状背景中的多条电弧和亮斑，局部有青色、白色、粉紫色高能点，看起来像压缩代码生成的闪电/魔法电流。它没有清晰物体，主要是动态场的亮度积分。

## 代码理解

Image pass 只有一个高度压缩的 `mainImage`，Common 只提供一个安全版 `stanh`，当前主代码实际使用内建 `tanh`。它的主体是 19 次循环，每次根据当前 uv、时间和累积颜色 `o` 更新坐标，再把 `(1 + cos(z+t)) / length(...)` 加到颜色中。

这个写法有几个关键点：

- 坐标先归一到以屏幕中心为原点的小范围。
- 循环中不断用旋转矩阵、`tanh(dot(u,u)*cos(...))` 和指数/余弦项扭曲 uv。
- 分母里有 `length(sin(...))`，当场函数接近零时亮度爆发，形成细电弧。
- 最后用一个有理式压缩 `o`，避免亮度无限爆掉，同时保留高光。

它是 code-golf/压缩 shader 风格，理解时不能按传统“几何、材质、灯光”拆，而要按“迭代坐标变形 + 奇异亮度场”看。

## 重写简介

一个 394 字符级别的压缩闪电 shader。它在短循环中反复扭曲屏幕坐标，并在三角函数场接近奇异点的位置累积高亮，形成蓝白粉色电弧和发光云雾。适合学习 code golf shader、迭代域变形和用数学奇异性制造能量线条。

## 可复用技巧

- 亮线不一定要显式画线，可以来自距离/三角函数分母的尖峰。
- 累积颜色参与下一步坐标扰动，会让画面更有反馈感。
- 最后做亮度压缩，能让强高光和雾化背景同时存在。
- 短 shader 的变量命名和控制流高度压缩，适合单独转写成可读版本再学习。

## 局限

- 可读性很低，不适合作为教学源码直接扩展。
- 没有可控的几何对象，参数微调可能导致整体风格突变。
- 视觉主题靠数学场涌现，难以精确指定电弧位置。
