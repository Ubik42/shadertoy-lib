# GLSL 2D Tutorials

```yaml
id: Md23DV
name: GLSL 2D Tutorials
author: vug
source_url: https://www.shadertoy.com/view/Md23DV
local_folder: assets/love-top-1000/000622-Md23DV-GLSL_2D_Tutorials
render_sample: artifacts/render-samples/Md23DV-GLSL_2D_Tutorials.png
deep_status: reviewed_visual_and_code_2d_tutorial_collection_quality
```

## 视觉判断

本地截图可信。当前 `TUTORIAL 0` 显示欢迎页，画面是大号 “GLSL” 字样和图案背景。它不是一个单一视觉效果，而是一个把 28 个入门教程写在同一个 shader 文件里的交互式/可切换教学集合。

## 代码理解

单 Image pass，三张 texture 输入只在后面的纹理教程中使用。文件顶部用 `#define TUTORIAL 0` 控制编译哪一节，随后用大量 `#if TUTORIAL == n` 分支定义 1 到 28 节。教程内容覆盖：

- 空屏、纯色、vec4/RGB、fragCoord 和 iResolution。
- 坐标归一化、居中坐标、宽高比修正、网格和线。
- disk、rectangle、函数封装、`step`、`clamp`、`smoothstep`、`mix`。
- 抗锯齿、函数绘制、颜色加减、旋转/缩放/连续变换。
- 时间动画、plasma、texture、mouse input、hash/randomness。

欢迎页本身也值得看：它用 `character` 函数把压缩数字编码成像素字体，再叠加纹理噪声和轻微扰动，说明“教程页”也在示范 shader 里如何画文字/图形。

## 重写简介

一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 `TUTORIAL` 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为 AI/人类学习 2D shader 基础概念的结构化样本。

## 可复用技巧

- 用宏分支把系列教程放在同一文件中，便于对照概念演进。
- 形状函数返回 mask，再由外层决定颜色，是可组合 2D shader 的基础。
- 欢迎页的压缩字符编码可以作为 shader 内文字绘制的参考。
- 每节都用简单画面解释一个概念，非常适合做训练语料的教学标签。

## 局限

- 需要改 `TUTORIAL` 宏重新编译才能切换章节，不是运行时 UI。
- 主要覆盖 2D 基础，不涉及 raymarch、PBR、复杂反馈模拟。
- 代码是教程集合，分类时应标为“教学/基础概念”，而不是按欢迎页视觉分类。

## 二次复查记录

这篇应放在整本教学手册最前面的“2D shader 基础语言”章节。它不是一个普通视觉作品，而是一份直接写在 shader 里的课程目录：从 `fragColor`、`fragCoord`、`iResolution` 到坐标归一化、形状 mask、`smoothstep` 抗锯齿、变换、动画、纹理、鼠标和 hash 随机数，几乎覆盖了读 Shadertoy 前必须掌握的最小词汇表。

最重要的学习线索是“每个像素独立求值”。前几节反复强调 `mainImage()` 会为每个像素执行，当前像素只能依赖坐标、时间、鼠标和纹理输入。这一点是理解后面所有 SDF、raymarch、程序纹理的根：shader 不是命令式地“画一个圆”，而是对每个像素判断它是否落在某个解析区域内。

第 12 到 18 节是 2D 图形章节的核心。圆、矩形、线条先以 if 条件出现，然后被封装成返回 mask 的函数，最后用 `smoothstep` 把硬边界变成可混合的软边。这条路径很适合在手册里作为“mask 函数”概念：函数只负责返回覆盖率，颜色混合由外层 `mix()` 决定。

第 21 到 24 节讲坐标变换的顺序，应该和后面大量 shader 的 `p -= center`、`p *= rot`、`p = mod(p, cell)-half` 对照阅读。教程里明确展示了旋转和平移不交换，这能帮助理解为什么许多图案 shader 会先把局部坐标移到 cell 中心，再旋转，再画局部形状。

欢迎页本身也有教学价值。`character()` 把压缩数字拆成 4x5 像素字模，用 mask 画出 “GLSL”；背景用 `mod()` 和纹理噪声做运动图案。这说明即使是“封面”，也是坐标、mask、纹理和时间的组合。

手册中应把它作为入门索引，而不是单独按欢迎页分类。它还适合作为前端功能测试样本：如果未来支持宏切换或源码变体，`TUTORIAL` 可以变成 1 到 28 的交互章节选择器。

## 后续复查重点

- 可拆一份“GLSL 2D Tutorials 章节表”，把 1-28 节映射到手册基础概念。
- 前端若支持 shader 宏重编译，可把 `TUTORIAL` 做成下拉选择。
- 与 `Voronoi - distances`、`Tileable Water Caustic` 的章节建立前置关系。

## 质量审计记录

这篇应固定为“基础/2D shader 教程集合”，不要按欢迎页视觉归入文字图形或抽象图案。预览只显示 `TUTORIAL 0` 封面，真正内容是 1 到 28 个宏分支组成的课程。

学习书中它适合做第一章索引：`fragCoord`、`iResolution`、坐标归一化、宽高比、disk/rectangle mask、`step`、`smoothstep`、`mix`、抗锯齿、函数绘制、变换顺序、时间动画、texture、mouse、hash/randomness 都在同一文件里。它最能说明 Shadertoy 的基本思维是“每个像素根据坐标和输入独立求值”。

源码未见明确许可证注释，不要在索引里自动标可复用授权。前端如果后续支持宏重编译，应该把 `TUTORIAL` 暴露成章节下拉，这会比只展示封面截图更符合它的教学价值。
