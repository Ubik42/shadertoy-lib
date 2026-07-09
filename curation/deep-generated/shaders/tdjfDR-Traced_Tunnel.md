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

## 二次复查记录

这个 shader 适合放在“受限场景里的手写 ray tracing”章节。它没有构建通用 BVH 或复杂 SDF，而是把场景限制成无限方形隧道：每次 bounce 只求射线与上下左右四个平面的交点，取最近的那个，再根据命中的平面选择法线和墙面 UV。场景限制越强，代码越能把精力放在材质、反射和相机效果上。

`rayPlane` 的实现很朴素，但读起来很有教学价值：只有当 `dot(rd,n)<0` 时才考虑朝向该平面的命中，返回正的最近距离；主循环用四个 `rayPlane` 结果决定当前命中墙。命中后，`tuv` 被放大成网格坐标，`floor(tuv)` 成为 tile id，局部坐标用 `udBox` 画圆角方块；`uvShape(max(abs(p.x),abs(p.y)))` 则把方形隧道做成类似“方形极坐标”的环绕纹理映射。

反射部分是它的视觉核心。每个样本做 3 次 bounce，命中墙面后先计算 diffuse/specular/Fresnel 和雾，再把贡献累积到 `col`。下一跳不是严格镜面，而是先取 `reflect(r,n)`，再根据 tile hash、图案边缘、明暗和雾距离混入随机方向，让墙面看起来有粗糙玻璃砖式的散射。少量随机采样会保留噪点，但这种噪点正好强化了 pseudo path traced 的质感。

相机层也值得学习：外层 8 次采样同时承担抗锯齿、景深和运动模糊，`offs` 既抖动像素，也在启用 DOF 时扰动 ray origin；`tickTime` 给相机沿 Z 方向的推进加入轻微顿挫。迁移时可以保留“四平面隧道 + tile id 材质 + 粗糙反射 bounce”的结构，替换墙面纹理、tile 规则或相机路径；如果目标是物理正确渲染，则需要更多样本、更明确的 BRDF 和能量守恒处理。

## 质量审计记录

审计结论：这篇应归入受限规则场景中的粗糙反射追踪。截图的“透明玻璃砖隧道”不是体积透明，而是方形隧道四个平面多次反射、tile 随机 roughness、Fresnel 和少量随机散射叠出的 pseudo path traced 观感。

教学重点应放在“简化场景换来可读的反射算法”。`rayPlane` 分别求上下左右墙面交点，避免通用 SDF 或 BVH；每次命中后用方形极坐标 UV 和 tile id 生成墙面图案，再做 3 次 bounce。反射方向从 `reflect` 混入随机向量，既让表面有粗糙感，也解释了为什么画面保留噪点。

复用边界：它不是物理严格 path tracer，也没有能量守恒 BRDF；8 个样本和 3 次 bounce 是风格/性能折中。教学书中可把它和 Corridor Travel、Glossy Reflections 对照，作为“如何在固定几何中手写反射散射”的案例。
