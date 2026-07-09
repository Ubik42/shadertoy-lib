# 2D Vector Field Flow

```yaml
id: 4s23DG
name: 2D Vector Field Flow
author: morgan3d
source_url: https://www.shadertoy.com/view/4s23DG
local_folder: assets/love-top-1000/000141-4s23DG-2D_Vector_Field_Flow
thumbnail: assets/love-top-1000/000141-4s23DG-2D_Vector_Field_Flow/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_vector_field_visualization
draft_source: curation/generated/shaders/4s23DG-2D_Vector_Field_Flow.md
```

## 视觉判断

画面是二维矢量场可视化：背景颜色编码局部向量方向/强度，上面按网格绘制黑色抗锯齿箭头，类似流场、速度 buffer、流体调试图或 quiver plot。

原始标签包括：visualization, flow, vector, antialiased, velocity, arrow, quiverplot。原始描述明确说它用于展示 water flow map 或 screen-space velocity buffer。

## 代码理解

这是单 Image pass 的 2D 调试/可视化 shader。`field(pos)` 当前用 cos 函数生成一个随时间变化的示例向量场，源码里还保留了从纹理读取 flow map / velocity buffer 的替代写法。

箭头绘制由 `arrowTileCenterCoord()` 和 `arrow()` 完成。每个 `ARROW_TILE_SIZE` 大小的格子只采样一次中心向量，把向量长度 clamp 到可见范围，再通过 signed-distance 风格的线段和箭头头部隐式形状生成抗锯齿 mask。`ARROW_LINE_STYLE` 画出带杆箭头，另一个分支可画 V 形箭头。`mainImage()` 用 `1.0 - arrow(...)` 把箭头压成黑色，再乘以 `field(fragCoord)*0.5+0.5` 形成彩色背景。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg` | 0:4dfGRr |

## 重写简介

一个矢量场/速度场可视化工具。它按固定 tile 采样向量，用隐式距离绘制抗锯齿箭头，同时把逐像素向量映射成背景颜色，适合调试流体、光流、速度 buffer 或 flow map。

## 可复用技巧

- 向量场可视化应分离“每 tile 的箭头采样”和“逐像素背景编码”。
- 箭头可以用 SDF/implicit shape 画，不必准备贴图。
- 对向量长度做最小值和最大值 clamp，可以避免静止区域看不见或高速区域穿格。
- 把 `field()` 替换为纹理采样，就能接入真实 flow map。

## 局限

- 当前示例函数是程序生成，不是实际水流或模拟结果。
- 输入纹理在当前源码中只是备用示例，没有参与默认输出。
- 箭头密度固定为 64px tile，缩放到移动端或高 DPI 时需要参数化。

## 后续复查重点

- 做一个前端调试模式：把任意 buffer 的 RG 通道用本 shader 画成箭头。
- 增加不同 tile size 和颜色编码方式的对比截图。
- 与流体模拟条目交叉引用，作为“如何看懂速度场”的基础工具。

## 二次复查记录

这条应放在“调试可视化工具”章节。它的价值不是最终视觉，而是把二维向量场转成人能读懂的图：`field(pos)` 当前生成示例向量，但也可以替换成 flow map、velocity buffer 或光流纹理；背景逐像素显示 `field*0.5+0.5` 的方向/强度编码，箭头则按 tile 中心采样，避免每个像素都画一个方向。

`arrowTileCenterCoord` 和 `arrow` 是核心。每个 64px tile 只取一个中心向量，长度 clamp 后用隐式线段和箭头头部距离构造抗锯齿 mask。`ARROW_LINE_STYLE` 让箭头有杆和头，另一个分支可以画 V 形方向符号。这个结构很适合前端/渲染器调试：既能看连续背景，又能看到离散方向。

教学手册里应把它列为“如何看懂速度场”的基础工具。它可以服务后续 fluid、motion vector、flow map、屏幕空间速度 buffer 等条目。边界也明确：默认 `field` 只是 cos 示例，输入纹理没有参与默认输出；如果要做真实工具，应把 tile size、颜色编码、向量尺度和数据源做成可调参数。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4s23DG-2D_Vector_Field_Flow.md`
- Local folder: `assets/love-top-1000/000141-4s23DG-2D_Vector_Field_Flow`
- Thumbnail: `assets/love-top-1000/000141-4s23DG-2D_Vector_Field_Flow/thumbnail.jpg`

## 质量审计记录

审计结论：这是二维向量场/速度场的调试可视化工具案例，适合放在 foundation.reading-debugging / buffer 可视化节点。它的教学目标不是做最终美术效果，而是让学习者读懂 flow map、velocity buffer、光流或流体速度场。

教学拆解应强调两种尺度：背景逐像素把 `field(pos)` 映射成方向/强度颜色，箭头层则按固定 tile 中心采样一次向量，用隐式线段和箭头头部距离生成抗锯齿黑色箭头。`arrowTileCenterCoord` 负责稳定采样位置，长度 clamp 保证低速区域可见、高速区域不穿出格子。把 `field()` 换成真实纹理采样后，它就能成为调试工具。

质量边界：默认场是程序 cos 示例，输入纹理没有参与默认输出；tile size、颜色编码、向量尺度和数据源都应参数化。手册中应把它作为“怎样检查一个向量 buffer”的基础章节，而不是独立视觉风格。
