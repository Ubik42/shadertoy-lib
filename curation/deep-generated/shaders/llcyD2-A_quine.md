# A quine

```yaml
id: llcyD2
name: A quine
author: reinder
source_url: https://www.shadertoy.com/view/llcyD2
local_folder: assets/love-top-1000/000165-llcyD2-A_quine
render_sample: artifacts/render-samples/llcyD2-A_quine.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是在黑底左上角显示一大块细小灰白文字。它不是普通文字 demo，而是 quine：shader 试图把自身源码内容以像素字体方式画出来。

## 代码理解

单 Image pass，代码被压缩到很短。核心数据是 `uint[] c`，前半存 5x8 字符字形或字形索引，后半存被编码后的源码文本。全局 `d` 是当前像素在字形内部的局部坐标，`y` 是由屏幕坐标映射出的字符/源码位置。

`e(b)` 从 `c[b]` 中按 `d.x*6+d.y` 取一个 bit，判断当前像素是否属于字形。`v(a,b,f)` 用于从编码表中取某段文字或字符，`n()` 则负责中间长源码区域的布局：按 12 列模式输出标点、空白和编码数据。`mainImage` 翻转 y 后，把屏幕切成 5x8 字符格，只在左侧 480 像素范围内绘制 `v(0,35,56)+n()+v(1847,431,64)` 的组合。

## 重写简介

一个 shader quine。它把字符字形和源码文本压缩进 `uint` 数组，再用位提取和固定字符网格把自己的源码画到屏幕上。

## 可复用技巧

- 小字体可把每个字符压缩成 bitfield，片元着色时按局部像素坐标取 bit。
- Quine 类 shader 的难点不在视觉，而在源码文本、编码表和绘制逻辑互相一致。
- 固定字符网格比 SDF 字体更适合极短代码和自打印实验。

## 局限

- 可读性极低，源码主要是压缩编码，适合作为技巧收藏而不是通用文本渲染模板。
- 本地截图受分辨率影响，文字较小，人工阅读不方便。

## 二次复查记录

这条应放进“代码高尔夫、位图字体与自指 shader”章节。它不是视觉材质案例，而是 quine：shader 把能画出自身源码所需的字形和文本编码压进 `uint[] c`，运行时再按固定字符网格把这些内容还原到屏幕上。

技术上核心是 bitfield 字体和布局编码。全局 `d` 保存当前像素在 5x8 字符格里的局部坐标，`y` 把屏幕位置映射成源码字符序号；`e(b)` 从整数字形里取 bit，`v(...)` 和 `n()` 负责把压缩文本、标点和数组数据按源码格式展开。画面朴素，但源码、编码表和输出文本必须彼此闭合。

教学手册里应把它当成“shader 也能处理离散文本/编码”的边栏案例。它能帮助理解字体 bit packing、整数位操作和自指程序的约束，但不适合作为常规 UI 文本渲染或可维护代码模板。

## 后续复查重点

- 标签建议：quine、bitfield font、uint packing、code golf、fixed grid text、self-referential program。
- 手册中建议作为技巧附录，而不是放进材质或几何主线章节。
- 前端可标注“视觉弱、概念强”，帮助学习者理解它为什么值得收录。
