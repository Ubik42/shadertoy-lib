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
