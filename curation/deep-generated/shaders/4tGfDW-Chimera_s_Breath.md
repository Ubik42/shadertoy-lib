# Chimera's Breath

```yaml
id: 4tGfDW
name: "Chimera's Breath"
author: nimitz
source_url: https://www.shadertoy.com/view/4tGfDW
local_folder: assets/love-top-1000/000489-4tGfDW-Chimera_s_Breath
render_sample: artifacts/render-samples/4tGfDW-Chimera_s_Breath.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是黑底上的两团流体烟雾：左侧黄橙色 plume 向右上翻卷，右侧蓝紫色 plume 向左上扩散，中间相互靠近但颜色仍分离。

## 代码理解

Common 注释非常明确：主要兴趣是加入 vorticity confinement，并把 curl 存在 alpha 通道。`solveFluid` 是模拟核心：从上一帧速度场回采做 advection，加入两个自动运动源 `point1/point2` 和鼠标力，再计算邻域 curl/vorticity。定义 `USE_VORTICITY_CONFINEMENT` 后，代码根据 curl 梯度给速度补旋转能量，避免烟雾过快扩散成死水。

Buffer A/B/C 是 ping-pong/copy 结构，用于让单步模拟在多 buffer 中稳定传播；Buffer D 根据速度/颜色场做颜色 advection，并在两个源点注入不同 palette 的烟色。Image 只显示 Buffer D。

## 重写简介

一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vorticity、ping-pong buffer 和烟雾上色。

## 可复用技巧

- curl 存 alpha 通道，可以在同一个速度 buffer 中携带旋度信息。
- vorticity confinement 能让低分辨率流体保持卷曲边缘。
- 模拟和颜色 advection 分开，便于替换 palette。
- 自动源点加鼠标交互，既能无人运行也能手动注入。

## 局限

- 是视觉 Navier-Stokes 近似，不是严格物理求解。
- 多 buffer 反馈对初始化和渲染顺序敏感。
- 自动截图只显示当前时间的两股 plume，交互分支未覆盖。
