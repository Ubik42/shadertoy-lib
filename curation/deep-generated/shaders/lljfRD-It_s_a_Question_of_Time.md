# It's a Question of Time

```yaml
id: lljfRD
name: It's a Question of Time
author: rigel
source_url: https://www.shadertoy.com/view/lljfRD
local_folder: assets/love-top-1000/000172-lljfRD-It_s_a_Question_of_Time
render_sample: artifacts/render-samples/lljfRD-It_s_a_Question_of_Time.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深蓝背景上的一组彩色圆形钟表和齿轮，大小层级像 Apollonian gasket。大圆里有刻度和指针，小圆逐渐变成齿轮和螺丝，整体是数学圆堆叠与时间主题的装饰图案。

## 代码理解

单 Image pass，无外部输入。主体函数 `apollonian` 使用 Descartes configuration 来寻找当前点所属的 Apollonian circle。初始配置来自对称 Steiner chain：一个负 bend 的外圆和三个相切内圆。随后最多 7 次迭代，每次找离采样点最远的圆，把它替换成 Descartes 新解，直到找到包含该点的圆或半径过小。

`scene` 根据返回的局部圆坐标和半径决定画什么。半径大于 `.3` 时画 clock：圆盘、外圈、小时/分钟刻度、两根随时间旋转的指针和中心点。半径 `.05-.3` 之间画 gear，用角度 modulo 生成齿；更小的圆画 screw。鼠标按下时可对 UV 做 circle inversion，改变 packing 的映射位置。

## 重写简介

一个用 Descartes configuration 生成 Apollonian circle packing 的 2D shader。它把不同半径层级映射成钟表、齿轮和螺丝，并用 SDF fill/stroke 和时间旋转指针强化“时间机器”主题。

## 可复用技巧

- Apollonian packing 不一定要显式生成所有圆，可以按当前点局部迭代找到所属圆。
- 半径层级可以直接驱动语义绘制：大圆画主体，小圆画装饰。
- `stroke`、`fill`、`sdfRect`、`sdfCircle` 组合足够画复杂 2D 图标。
- circle inversion 是给 2D packing 增加交互变化的有效方式。

## 局限

- 迭代深度固定，极小圆层级会被截断。
- 图案是局部判定绘制，不保留全局圆对象列表，做选择或编号不方便。
- 色彩和主题强绑定钟表装饰，作为通用 packing 可视化还要重写绘制层。

## 二次复查记录

这条应放进“圆反演、Apollonian packing 与语义绘制”章节。`apollonian` 不预生成全局圆列表，而是对当前像素局部求所属圆。初始四圆来自 Descartes configuration，一个外圆使用负 bend，三个内圆构成对称 Steiner chain；之后最多 7 次迭代，每次替换离当前点最远的圆，求 Descartes 新解。

绘制层的设计很值得学习。`apollonian` 返回的是当前点在所属圆局部坐标中的 `uvApo.xy` 和半径 `uvApo.z`，`scene` 再按半径分级：大圆画钟表，包含外圈、刻度、小时/分钟指针；中圆用角度 modulo 做齿轮；小圆画螺丝。这是“数学结构只提供层级和局部坐标，主题图案由后续语义层决定”的好例子。

鼠标交互通过 `inversion(uv, cos(radians(60.)))` 做 circle inversion，改变 packing 在平面上的映射。手册中应把它和普通 tiling 区分：这里的重复来自相切圆递归和反演几何，不是 `mod` 网格。

## 后续复查重点

- 标签建议：Apollonian packing、Descartes configuration、circle inversion、钟表、齿轮、2D SDF 绘制。
- 手册中应画出 bend、外圆负曲率、替换最远圆的迭代思路。
- 可作为数学图案如何转成语义插画的案例。

## 质量审计记录

审计结论：这条应归入“数学结构到语义图案”的 2D SDF 案例。它不是简单圆形装饰，而是用 Descartes configuration 局部求 Apollonian packing，再把半径层级映射成钟表、齿轮和螺丝。

教学拆解应先讲 bend。`apollonian` 使用四个相切圆的配置，外圆带负曲率，内圆由对称 Steiner chain 初始化；每次迭代找离当前像素最远的圆，把它替换为 Descartes 新解。它不需要生成全局圆列表，而是对每个像素求“我属于哪个圆”，这对 fragment shader 很重要。

绘制层应作为第二个重点。`uvApo.xy` 是点在所属圆内的局部坐标，`uvApo.z` 是半径；大圆用 `stroke/fill/sdfRect/sdfCircle` 画钟盘、刻度和指针，中圆用角度 modulo 画齿轮，小圆画螺丝。鼠标触发的 `inversion` 则演示 circle inversion 如何改变 packing 映射。

质量边界：源码标注 CC BY 4.0，可在署名条件下引用和改写。算法里对负 bend 圆的距离排序有经验性缩放，作者源码也标了疑问；教学时要说明这是面向视觉稳定的实现，不是严谨数学库。手册中可把它和普通 `mod` tiling 区分开。
