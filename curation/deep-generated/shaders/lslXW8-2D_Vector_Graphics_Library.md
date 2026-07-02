# 2D Vector Graphics Library

```yaml
id: lslXW8
name: 2D Vector Graphics Library
author: paniq
source_url: https://www.shadertoy.com/view/lslXW8
local_folder: assets/love-top-1000/000150-lslXW8-2D_Vector_Graphics_Library
thumbnail: assets/love-top-1000/000150-lslXW8-2D_Vector_Graphics_Library/thumbnail.jpg
render_sample: artifacts/render-samples/lslXW8-2D_Vector_Graphics_Library.png
deep_status: reviewed_visual_and_code_public_domain
draft_source: curation/generated/shaders/lslXW8-2D_Vector_Graphics_Library.md
```

## 视觉判断

本地截图是一个 2D 矢量绘图库 demo：蓝色网格背景上有曲线图、文字字母、渐变椭圆、圆环、发光五边形、半透明圆角矩形和盾牌贝塞尔曲线。它不是三维程序几何，而是 shader 内实现的 Cairo 风格 2D path drawing API。

应归入 shader-fundamentals、patterns-geometry、interaction-game-ui、texture-media 和 visual-composition。它对“怎么在 GLSL 里画 UI/图表/矢量形状”很有参考价值。

## 代码理解

Common tab 是库主体，开头列出公开 API：`set_source_*` 设置颜色、渐变或纹理源；`set_line_width`、`set_blur`、`premultiply_alpha`、`depth_test` 控制绘制状态；`circle`、`ellipse`、`rectangle`、`rounded_rectangle`、`grid`、`rings`、`move_to`、`line_to`、`curve_to`、`close_path` 负责 path 构造；`fill`、`stroke`、`stroke_isolines` 输出结果；`save/restore`、`translate/rotate/scale/transform` 提供上下文变换。

内部 `Context` 保存当前像素位置、query 位置、shape 距离、clip、scale、line width、blur、source、path 起点/终点、blend mode 和 depth。库通过 SDF/距离场方式累积当前路径，再根据 fill/stroke 的距离和像素宽度做抗锯齿。`in_fill` 和 `in_stroke` 让 demo 能根据鼠标/查询点改变颜色，形成 hover 式反馈。

Image tab 的 `paint` 是用法示例：清屏渐变、画 grid、画 1D/2D graph、填充椭圆和圆、描边、画模糊阴影、保存/恢复变换后绘制发光五边形、使用纹理和渐变填充圆角矩形、绘制盾牌形贝塞尔路径，最后用字体纹理画字母表。

## 重写简介

Cairo 风格 GLSL 2D 矢量绘图库。它在 fragment shader 中维护绘图上下文、路径距离场、渐变/纹理 source、抗锯齿 stroke/fill、变换栈和查询接口，用一个 demo 展示图表、文字、圆角矩形、曲线和发光形状。

## 可复用技巧

- 用 SDF/path distance 统一表示 fill、stroke、blur 和 hover 查询。
- 把绘制状态集中到 Context，GLSL 里也能模拟 retained drawing API。
- `save(ctx)` / `restore(ctx)` 宏能让局部变换不污染后续图形。
- 图表可以通过函数值和数值梯度转成距离场后直接 stroke/fill。
- 字体可作为纹理 atlas 输入，和矢量形状共用同一套 source/blend 管线。

## 局限

- 库作者声明主体发布到 public domain，但源码也说明部分 estimator 来自其他 shader，具体片段仍需按注释核对。
- 这是 immediate-style fragment 绘制库，不适合大量独立对象的复杂 UI 状态管理。
- 字体和纹理填充依赖外部 texture 输入。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/lslXW8-2D_Vector_Graphics_Library.png`
- 本地源码：`assets/love-top-1000/000150-lslXW8-2D_Vector_Graphics_Library/common.glsl`、`image.glsl`
- 输入资源：`texture` x2，本地预览可加载。
