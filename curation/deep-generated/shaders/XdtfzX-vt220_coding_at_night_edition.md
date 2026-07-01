# vt220 coding at night edition

```yaml
id: XdtfzX
name: vt220 coding at night edition
author: sprash3
source_url: https://www.shadertoy.com/view/XdtfzX
local_folder: assets/love-top-1000/000273-XdtfzX-vt220_coding_at_night_edition
render_sample: artifacts/render-samples/XdtfzX-vt220_coding_at_night_edition.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图能看出复古 CRT/VT220 终端的外壳和深色屏幕，但当前帧内容偏暗，文字不明显。整体目标是夜间编码氛围：黑暗房间里的老式终端、曲面屏幕、微弱反射和绿色/冷色屏幕光。

## 代码理解

这是一个终端怀旧场景。Buffer B 负责生成屏幕内容：`vt220Font`、`textLines` 和 `somePlasma` 一类函数把字符、文本行和背景动态写到纹理里。Image pass 再把这张屏幕内容贴到一个曲面 CRT 表面上。

Image 里 `CurvedSurface` 和 `crtCurve` 负责屏幕弯曲，后续分层处理屏幕玻璃、边框、机身外壳、反光和 glow。它不是简单的 2D 文本 shader，而是先做终端内容，再通过几何/光学层把内容“装进”一台老显示器。

## 重写简介

一个复古 VT220 夜间编码 shader。它先在缓冲里生成字符屏幕和动态内容，再在 Image pass 中把屏幕贴到弯曲 CRT 表面，并叠加外壳、反射、边缘和暗光，形成老式终端的实体感。

## 可复用技巧

- 文字内容和显示器外观应拆成不同 pass，便于分别控制排版与材质。
- CRT 质感可由曲面坐标、屏幕边缘衰减、反射和轻微 glow 组合。
- 自定义 bitmap font 函数能在无字体资源的 shader 中生成终端文本。
- 低亮度场景要在本地预览时多采样不同时间点，避免误判为空画面。

## 局限

- 当前本地截图内容偏暗，文档对屏幕文字的判断主要来自源码结构。
- 作品围绕固定终端构图，不是通用终端模拟器。
- 字体和文本布局硬编码，扩展内容需要改 GLSL。

