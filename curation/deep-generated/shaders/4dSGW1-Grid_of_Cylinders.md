# Grid of Cylinders

```yaml
id: 4dSGW1
name: Grid of Cylinders
author: iq
source_url: https://www.shadertoy.com/view/4dSGW1
local_folder: assets/love-top-1000/000241-4dSGW1-Grid_of_Cylinders
render_sample: artifacts/render-samples/4dSGW1-Grid_of_Cylinders.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一片由无数圆柱构成的地形，像木桩/蜂巢/柱状山谷。每个柱子有不同高度和纹理色，远处形成连绵起伏的地貌，画面有清晰光照、阴影、景深/抗锯齿和雾化。

## 代码理解

这不是对所有圆柱逐个 brute force。`map(vec2 p)` 从纹理高度图和噪声纹理得到当前网格单元的柱高。`raycast(ro, rd)` 先在 xz 平面上做 DDA 网格遍历，每到一个 cell，只测试这个 cell 内的 capped cylinder：侧面用圆柱二次方程相交，顶盖用平面相交。找到第一个有效命中后立即停止。

阴影 `castShadowRay` 也用同样的 2D 网格遍历，只是步数更少。`render` 根据命中是侧面还是顶盖计算法线，用 `texcyl` 做圆柱纹理投影，再用邻近柱高估计 occlusion、直射光、背光、rim 和雾。相机沿 `cameraPath` 在无限柱阵上方飞行。

## 重写简介

一个用 2D regular grid 作为加速结构的无限圆柱地形 raytracer。它沿射线在 xz 网格中 DDA 前进，每格只与当前柱体求交，首次命中即停止，从而高效渲染大量高度不同的圆柱阵列。

## 可复用技巧

- 对规则重复物体，可先在 2D 网格中遍历 cell，再只测试当前 cell 的局部几何。
- 顶盖/侧面命中类型可以直接驱动法线和材质差异。
- 邻近高度差能便宜地估算柱阵的局部遮蔽。
- 同一加速结构可复用于主射线和阴影射线。

## 局限

- 源码有非常严格的作者声明：不能托管、分发、商用或非商用项目使用，也不能用于训练 AI 模型；本记录只做本地理解和技法说明。
- 适用于规则网格里的局部几何，不适合任意散乱物体。
- 高度来自纹理输入，换数据后画面语义会完全变化。
