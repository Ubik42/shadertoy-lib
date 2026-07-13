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

## 简介

一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 `TUTORIAL` 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为 AI/人类学习 2D shader 基础概念的结构化样本。

## 视觉理解

本地截图可信。当前 `TUTORIAL 0` 显示欢迎页，画面是大号 “GLSL” 字样和图案背景。它不是一个单一视觉效果，而是一个把 28 个入门教程写在同一个 shader 文件里的交互式/可切换教学集合。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，三张 texture 输入只在后面的纹理教程中使用。文件顶部用 `#define TUTORIAL 0` 控制编译哪一节，随后用大量 `#if TUTORIAL == n` 分支定义 1 到 28 节。教程内容覆盖：

- 空屏、纯色、vec4/RGB、fragCoord 和 iResolution。
- 坐标归一化、居中坐标、宽高比修正、网格和线。
- disk、rectangle、函数封装、`step`、`clamp`、`smoothstep`、`mix`。
- 抗锯齿、函数绘制、颜色加减、旋转/缩放/连续变换。
- 时间动画、plasma、texture、mouse input、hash/randomness。

欢迎页本身也值得看：它用 `character` 函数把压缩数字编码成像素字体，再叠加纹理噪声和轻微扰动，说明“教程页”也在示范 shader 里如何画文字/图形。

### 教学拆解建议

- 可拆一份“GLSL 2D Tutorials 章节表”，把 1-28 节映射到手册基础概念。
- 前端若支持 shader 宏重编译，可把 `TUTORIAL` 做成下拉选择。
- 与 `Voronoi - distances`、`Tileable Water Caustic` 的章节建立前置关系。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 坐标系统、时间驱动与调色。辅助关联：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM。难度 1，定位：教程样本。

学习说明：

一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 `TUTORIAL` 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为 AI/人类学习 2D shader 基础概念的结构化样本。

学习要点：
- 这条是 2D shader 基础课程集合，不应按封面欢迎页视觉归类。
- `TUTORIAL` 宏把 28 节内容放在同一文件，覆盖颜色输出、坐标、形状、抗锯齿、变换、动画、纹理、鼠标和随机。
- 核心思想是每个像素独立根据 `fragCoord`、`iResolution`、时间、鼠标和纹理输入求值。
- 形状函数返回 mask、外层用 `mix` 决定颜色，是后续 2D 图案、UI 和 SDF 可组合性的基础。
- 欢迎页压缩字符编码、网格背景和纹理扰动也能作为“shader 内文字/封面”的小型示例。

练习方向：
- 给 1 到 28 节建立章节表，把每节映射到颜色输出、`fragCoord/iResolution`、坐标归一化、mask、抗锯齿、变换、动画、纹理、鼠标或 hash random 概念；这张表应成为教学手册基础章的索引。
- 复刻 disk、rectangle、line 三个 mask 函数，并用 `step`、`smoothstep`、`fwidth` 或手动像素宽度分别做硬边、软边和抗锯齿边；把 mask 输出和 `mix` 调色分开，建立“函数返回覆盖率”的基础习惯。
- 练习变换顺序：平移后旋转、旋转后平移、局部坐标内旋转、重复 cell 内旋转四种结果并排显示；这能直接服务后续读大量 `p -= center`、`p *= rot`、`p = mod(p,cell)-half` 的 Shadertoy 代码。
- 把时间动画、鼠标输入、texture 采样和 hash random 各做成一个最小示例，要求每个示例只展示一个概念；避免把入门教程直接变成复杂效果，保证它能作为新读者的基础词汇表。
- 如果前端支持宏重编译，把 `TUTORIAL` 做成可切换章节，而不是只展示封面截图；若暂不支持，就拆出 1 到 28 节的说明页和关键截图，让这篇真正承担“2D shader 基础课程集合”的用途。
- 建立错误案例库：缺少 aspect ratio 修正导致圆变椭圆、把 mask 当颜色直接相加导致边缘脏、没有 `fwidth` 导致细线闪烁、在全局坐标和局部坐标之间混用导致旋转中心错误。每个错误都要保留一张错误图和一张修正图。
- 把 28 节拆成前端课程卡片：每张卡片包含概念名、最小代码片段、关键截图、常见变量和可调参数。这样它可以作为全库学习前置课，而不是只能在单个 shader 文档里被动阅读。
- 在单概念练习后追加组合任务：用 disk、rectangle、line、旋转、重复和 `mix` 拼一个简单图标或 UI 装饰。目标是让学习者理解基础函数如何组合成可维护的 2D 图形语言。

### 学习拆解与前端展示补充

- 这篇应该成为前端学习体系里的“2D shader 基础课程集合”，而不是一个普通 shader 条目。前端要把 1 到 28 节拆成课程卡片，封面只是 `TUTORIAL 0`。
- 最重要的展示能力是 `TUTORIAL` 宏切换。若渲染器支持宏重编译，前端应提供章节下拉；若暂不支持，应生成每节的说明、关键截图、概念名和最小代码片段。
- 课程卡片建议按概念分组：颜色输出、坐标归一化、aspect ratio、shape mask、`step/smoothstep/mix`、抗锯齿、变换顺序、动画、texture、mouse、hash/random。这样它能作为所有高级 shader 的前置索引。
- 错误案例也要进入前端：圆变椭圆、mask 边缘闪烁、局部/全局坐标混用、变换顺序错误、没有抗锯齿。基础课最好配“错误图/修正图”。
- 前端展示建议：做成“GLSL 2D 基础课程页”，包含章节表、宏切换/截图 fallback、概念卡片、变量速查、错误案例库、组合练习和与 Voronoi/caustic/2D SDF 条目的前置关系。

## 其他信息

### 可复用技巧

- 用宏分支把系列教程放在同一文件中，便于对照概念演进。
- 形状函数返回 mask，再由外层决定颜色，是可组合 2D shader 的基础。
- 欢迎页的压缩字符编码可以作为 shader 内文字绘制的参考。
- 每节都用简单画面解释一个概念，非常适合做训练语料的教学标签。

### 局限

- 需要改 `TUTORIAL` 宏重新编译才能切换章节，不是运行时 UI。
- 主要覆盖 2D 基础，不涉及 raymarch、PBR、复杂反馈模拟。
- 代码是教程集合，分类时应标为“教学/基础概念”，而不是按欢迎页视觉分类。

### 二次复查记录

这篇应放在整本教学手册最前面的“2D shader 基础语言”章节。它不是一个普通视觉作品，而是一份直接写在 shader 里的课程目录：从 `fragColor`、`fragCoord`、`iResolution` 到坐标归一化、形状 mask、`smoothstep` 抗锯齿、变换、动画、纹理、鼠标和 hash 随机数，几乎覆盖了读 Shadertoy 前必须掌握的最小词汇表。

最重要的学习线索是“每个像素独立求值”。前几节反复强调 `mainImage()` 会为每个像素执行，当前像素只能依赖坐标、时间、鼠标和纹理输入。这一点是理解后面所有 SDF、raymarch、程序纹理的根：shader 不是命令式地“画一个圆”，而是对每个像素判断它是否落在某个解析区域内。

第 12 到 18 节是 2D 图形章节的核心。圆、矩形、线条先以 if 条件出现，然后被封装成返回 mask 的函数，最后用 `smoothstep` 把硬边界变成可混合的软边。这条路径很适合在手册里作为“mask 函数”概念：函数只负责返回覆盖率，颜色混合由外层 `mix()` 决定。

第 21 到 24 节讲坐标变换的顺序，应该和后面大量 shader 的 `p -= center`、`p *= rot`、`p = mod(p, cell)-half` 对照阅读。教程里明确展示了旋转和平移不交换，这能帮助理解为什么许多图案 shader 会先把局部坐标移到 cell 中心，再旋转，再画局部形状。

欢迎页本身也有教学价值。`character()` 把压缩数字拆成 4x5 像素字模，用 mask 画出 “GLSL”；背景用 `mod()` 和纹理噪声做运动图案。这说明即使是“封面”，也是坐标、mask、纹理和时间的组合。

手册中应把它作为入门索引，而不是单独按欢迎页分类。它还适合作为前端功能测试样本：如果未来支持宏切换或源码变体，`TUTORIAL` 可以变成 1 到 28 的交互章节选择器。

### 质量审计记录

这篇应固定为“基础/2D shader 教程集合”，不要按欢迎页视觉归入文字图形或抽象图案。预览只显示 `TUTORIAL 0` 封面，真正内容是 1 到 28 个宏分支组成的课程。

学习书中它适合做第一章索引：`fragCoord`、`iResolution`、坐标归一化、宽高比、disk/rectangle mask、`step`、`smoothstep`、`mix`、抗锯齿、函数绘制、变换顺序、时间动画、texture、mouse、hash/randomness 都在同一文件里。它最能说明 Shadertoy 的基本思维是“每个像素根据坐标和输入独立求值”。

源码未见明确许可证注释，不要在索引里自动标可复用授权。前端如果后续支持宏重编译，应该把 `TUTORIAL` 暴露成章节下拉，这会比只展示封面截图更符合它的教学价值。
