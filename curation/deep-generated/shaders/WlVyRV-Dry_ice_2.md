# Dry ice 2

```yaml
id: WlVyRV
name: Dry ice 2
author: xjorma
source_url: https://www.shadertoy.com/view/WlVyRV
local_folder: assets/love-top-1000/000476-WlVyRV-Dry_ice_2
render_sample: artifacts/render-samples/WlVyRV-Dry_ice_2.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个灰白色雾面/烟雾平铺在地面上，几颗红白小球在雾中作为光源和扰动源。雾面有真实的卷曲和厚薄变化，不像单纯噪声贴图；它更接近“流体场被 3D 体积积分渲染出来”的效果。

本地渲染读到了多 pass 状态，画面稳定且能看出烟雾模拟层。

## 代码理解

这是六个 pass 的流体/体积组合。Buffer A 保存速度和密度，先从压力场减去梯度，再做 Euler advection，并加入噪声扰动和小球运动造成的注入/排开。Buffer B 计算速度散度。Buffer C 和 Buffer D 是压力求解器，用预生成的大核权重在有限 pass 中近似多轮 pressure solve。Common 放几何相交、小球轨迹和 hash。

Image pass 不是直接显示密度，而是把密度场当作地面上的雾高度：`sampleFog` 从 Buffer A 取密度，`Render` 沿视线切片积分雾，并从小球光源方向再做 shadow integration，所以雾会遮光、发亮、投影。

## 重写简介

一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。

## 可复用技巧

- 复杂流体可以拆成速度/密度、散度、压力、渲染四类 pass。
- 二维流体密度能作为三维体积雾高度来渲染，性价比很高。
- 小球既能作为视觉物体，也能作为流体扰动源和光源。
- 预生成大核权重可以在 Shadertoy pass 数有限时模拟多轮 pressure solve。

## 局限

- 依赖多 buffer 反馈，单帧截图不能代表最终状态。
- 压力求解是近似方案，不适合作为精确 CFD 教程。
- 计算成本高，后续批量渲染需要较长 settle time。

