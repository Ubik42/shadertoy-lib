# Hyperbolic Poincare Weave

```yaml
id: tljyRR
name: Hyperbolic Poincare Weave
author: Shane
source_url: https://www.shadertoy.com/view/tljyRR
local_folder: assets/love-top-1000/000146-tljyRR-Hyperbolic_Poincare_Weave
thumbnail: assets/love-top-1000/000146-tljyRR-Hyperbolic_Poincare_Weave/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_hyperbolic_poincare_weave
draft_source: curation/generated/shaders/tljyRR-Hyperbolic_Poincare_Weave.md
```

## 视觉判断

缩略图是黑白线稿为主的 Poincare 圆盘织纹，中心有黄蓝色曲线，外侧有装饰性圆环。整体像 Escher 风格的双曲编织图案，既有数学折叠感，也有版画/图腾式装饰感。

视觉重点是双曲空间的圆盘折叠、Truchet 曲线配对和层次化描边。它适合作为“Poincare disk”“双曲 tiling”“程序曲线织纹”的参考。

## 代码理解

单 Image pass，无外部输入。代码默认使用 `N=3`、`Q=8` 定义双曲域，也提供 pentagon 和 half-plane 等可选宏。

`initDomain` 根据 N/Q 计算 Poincare 圆盘中的基础反射圆。`transform` 对点做圆反演/双曲反射，主流程会多次折叠点，把任意位置映射回基础域。鼠标位置也可通过 `mouseInversion` 被反演到圆盘中，并参与时间旋转。

`Polygon` 是图案绘制核心。它构造基础多边形顶点、边中点和法线，再用 hash 做随机边配对。`doSeg` 在配对边之间绘制二次 Bezier 曲线，并通过多层 stroke、drop shadow、颜色线、内侧细线和外圈 ring blend 形成织纹层次。圆盘外还绘制黑白边界环和刻度式装饰。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个 Poincare 圆盘里的双曲 Truchet 织纹。代码把屏幕点反复反演回基础双曲域，在每个域内随机配对边并画 Bezier 连接线，再用多层描边和外圈装饰做出 Escher 式编织图案。

## 可复用技巧

- 双曲图案可以先通过反射/圆反演把点折回基础域，再只在基础多边形里写一次局部绘制逻辑。
- 边中点配对 + Bezier 连接，是构造 Truchet weave 的通用方法。
- 同一条曲线用阴影、粗描边、彩色主线和细内线分层绘制，会比单线条更像真实编织物。
- 外圈 ring blend 能把数学圆盘边界变成装饰边框，而不是硬裁切。

## 局限

- 双曲几何参数和绘制逻辑耦合较深，改 N/Q 后需要复查局部曲线是否仍然美观。
- 当前是 2D 图案 shader，不适合作为三维场景 raymarch 参考。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

## 后续复查重点

- 记录 `N`、`Q`、`PENTAGON`、`HALF_PLANE` 组合的视觉变化。
- 把圆反演折叠流程整理成数学笔记，供 AI 生成双曲图案时调用。
- 检查鼠标交互在本地查看器中的可用性。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tljyRR-Hyperbolic_Poincare_Weave.md`
- Local folder: `assets/love-top-1000/000146-tljyRR-Hyperbolic_Poincare_Weave`
- Thumbnail: `assets/love-top-1000/000146-tljyRR-Hyperbolic_Poincare_Weave/thumbnail.jpg`
