# Traced Tunnel

```yaml
id: tdjfDR
name: Traced Tunnel
author: Shane
source_url: https://www.shadertoy.com/view/tdjfDR
local_folder: assets/love-top-1000/000271-tdjfDR-Traced_Tunnel
render_sample: artifacts/render-samples/tdjfDR-Traced_Tunnel.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一条方形反射隧道，墙面像由瓷砖、玻璃砖或发光小方块组成。画面中心通向黑色深处，左右和上下墙面有蓝白、红色反光，整体带有噪点、运动模糊和景深，像粗糙反射材质里的路径追踪示例。

## 代码理解

这是一个反射射线散射演示。作者注释里明确把它放在 W23 的 `Path Racer` 和 NuSan 的 `Corridor Travel` 语境下，但实现是自己写的。`rayPlane` 分别求射线与方形隧道四个平面的交点，避免用复杂盒体公式；`uvShape` 把墙面坐标做方形极坐标映射，用纹理生成一圈圈小方块和网格。

`mainImage` 先做 8 次时间/像素采样，用于抗锯齿、运动模糊和 DOF。每个样本内部再做 3 次反射 bounce：命中墙面后计算纹理颜色、specular、Fresnel 和雾化，然后把射线按 `reflect` 得到镜面方向，再混入随机向量模拟粗糙表面的反射散射。画面里的“透明深隧道”感正是多次右角墙面反射叠加出来的。

## 重写简介

一个粗糙反射方形隧道 shader。它用四个平面构成无限方管，给墙面做方形极坐标纹理和发光格子，再用多次反射 bounce、随机散射、运动模糊和景深制造出类似 path tracing 的玻璃砖隧道。

## 可复用技巧

- 对规则方形隧道，四个平面交点比通用盒体 SDF 更直接。
- 粗糙反射可以从 `reflect` 方向混入随机半球方向开始。
- 每像素少量时间采样可以同时承担抗锯齿、DOF 和 motion blur。
- 方形极坐标 UV 适合做“沿隧道环绕”的墙面图案。

## 局限

- 随机散射采样数很少，噪点是风格和性能折中。
- 场景结构固定为方形隧道，不是通用 path tracer。
- 反射是启发式近似，不具备严格能量守恒。

