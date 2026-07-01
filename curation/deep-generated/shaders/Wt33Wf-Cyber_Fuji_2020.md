# Cyber Fuji 2020

```yaml
id: Wt33Wf
name: Cyber Fuji 2020
author: kaiware007
source_url: https://www.shadertoy.com/view/Wt33Wf
local_folder: assets/love-top-1000/000460-Wt33Wf-Cyber_Fuji_2020
render_sample: artifacts/render-samples/Wt33Wf-Cyber_Fuji_2020.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是非常明确的 synthwave/80s 复古海报：前景粉色透视网格，左侧条纹落日，右侧富士山和雪顶，中景是蓝白霓虹云线。画面平面化、干净、图标感强。

它不是复杂 3D 场景，而是用 SDF 和屏幕空间变换搭出的动态图形设计。

## 代码理解

单 Image pass。下半屏先把 `uv.y` 反比变换成透视网格坐标，`grid` 函数画出向地平线收敛的粉色网格和雾。上半屏分别用 `sun` 画横向切条太阳，用 `sdTrapezoid`/`sdLine`/`sdBox`/`opSmoothUnion` 组合富士山轮廓、雪顶和云线。

变量 `battery` 在代码里固定为 1.0，但注释显示原本可用鼠标控制构图强度。整体调色靠大面积黑蓝底、粉紫网格和白色雪顶形成复古电子感。

## 重写简介

一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。

## 可复用技巧

- 复古网格可以用屏幕坐标反比变换模拟透视，不必建 3D 地面。
- 海报式场景适合用多个简单 SDF 图形分层组合。
- 大色块 + glow 线条比复杂噪声更适合 synthwave 主题。

## 局限

- 主要是图形设计，不包含真实山体或体积光照。
- 构图固定，作为素材更适合“风格/海报/图标化场景”分类。
- 若用于生成任务，需要把“富士山、落日、霓虹网格、复古色彩”拆成可控语义。

