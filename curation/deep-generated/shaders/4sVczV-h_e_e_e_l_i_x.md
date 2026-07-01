# h e e e l i x

```yaml
id: 4sVczV
name: h e e e l i x
author: tdhooper
source_url: https://www.shadertoy.com/view/4sVczV
local_folder: assets/love-top-1000/000313-4sVczV-h_e_e_e_l_i_x
render_sample: artifacts/render-samples/4sVczV-h_e_e_e_l_i_x.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个卡通/玩具质感的粗管螺旋，青紫色金属/车漆高光，黑色描边很明显，背景也是紫色调。形体像一根被卷成多圈的软管或螺旋弹簧，并且局部有“展开/解压”的动画意图。

## 代码理解

单 Image pass。核心不是普通 torus repetition，而是显式建立 helix 坐标系。`closestHelix` 把点转到极坐标，求它到重复螺旋线的最近点；`pModHelix` 再把世界点投影到沿螺旋的局部坐标 `(x,y,z)`，于是后续可以像画直管一样画螺旋管。

`unzip` 和 `addPipe` 控制动画：根据时间、螺旋方向和局部位置决定一段管子是方形截面、圆形截面还是过渡状态。`unzipHelixModel` 把点先变到 helix 坐标，再按 `anim(time, step)` 给不同层级做展开。`raymarch` 里还记录靠近但未命中的轮廓段，用 `shadeOutline` 生成黑描边，因此画面有 GIF/卡通竞赛作品的清晰边界。

## 重写简介

一个把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 helix shader。它求点到重复螺旋线的最近点，把螺旋展开为可绘制的管道坐标，再用时间控制管道截面从方形到圆形的“解压”动画，并叠加黑色轮廓和车漆式高光。

## 可复用技巧

- 对复杂路径建模时，先求最近路径点和局部切线/法线，比直接写全局 SDF 更清晰。
- 螺旋可以转成“沿路径长度 + 截面坐标”的局部空间，再复用普通管道/盒子 SDF。
- 在 raymarch 中检测 `currentDist > lastDist && currentDist < OUTLINE` 可做轮廓捕捉。
- `ANOTHER_LEVEL` 暗示这个结构可以递归深入，适合做螺旋内嵌螺旋的分形动画。

## 局限

- 视觉强依赖固定 camera matrix 和调参 GUI 变量，不是通用 helix 组件。
- 螺旋局部坐标的数学比普通 SDF primitive 更难直接迁移。
- 作为 GIF comp 作品，代码更偏效果和动画循环，不是严格物理模型。

