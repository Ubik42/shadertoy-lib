# Wythoff explorer

```yaml
id: Md3yRB
name: Wythoff explorer
author: mattz
source_url: https://www.shadertoy.com/view/Md3yRB
local_folder: assets/love-top-1000/000345-Md3yRB-Wythoff_explorer
render_sample: artifacts/render-samples/Md3yRB-Wythoff_explorer.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个可交互几何探索器：左侧是按钮、数字和球面图示，右侧是彩色多面体/球杆结构。主体像半球状的 uniform polyhedron 或 Wythoff 构造结果，面片、边和顶点用不同颜色和材质区分。

## 代码理解

多 pass 交互工具。Common 定义球面三角、投影、GUI 布局和 Wythoff 构造基础。`setup_triangle` 根据 p/q/r 三个角参数构造球面三角的边平面、顶点和投影矩阵。`mirror` 和 `tile_sphere` 把任意球面点通过反射折叠进基本球面三角，这是对称群平铺的核心。

Buffer A 保存 GUI 状态和鼠标交互：p/q/r spinner、顶点位置、距离函数、装饰开关等都会写进状态纹理。Buffer B 做真正的距离场渲染：`construct` 先把采样点折叠到基本三角，再计算到 polyhedron 顶点、边、面和装饰元素的距离；`castRay` march；`shade` 根据材质和面 id 上色。Image pass 从 Buffer B 取渲染结果并叠加 GUI、球面 inset、文字和抗锯齿。

## 重写简介

一个 Wythoff 构造交互探索器。它用 p/q/r 球面三角和反射折叠生成对称多面体，把顶点、边、面和球杆/面片距离函数组合成可 raymarch 的模型，并用多 pass 状态纹理实现可点击 GUI、参数调节和球面图示。

## 可复用技巧

- 球面反射折叠可以把对称几何的复杂重复压缩到一个基本三角里计算。
- Shadertoy 里可以用 buffer 像素保存 GUI 状态，形成小型交互应用。
- 几何工具类 shader 应单独分类为“interactive explorer/tool”，不要只按截图里的模型分类。

## 局限

- 源码标注 CC BY-NC-SA，公开复用或训练分发需要遵守授权。
- 代码是完整工具，文档后续应拆成球面折叠、距离函数、GUI 状态三份。
- 截图只展示一个默认构造，无法覆盖左侧所有可交互参数空间。

