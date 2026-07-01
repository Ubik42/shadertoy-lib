# Corridor Travel

```yaml
id: 3sXyRN
name: Corridor Travel
author: NuSan
source_url: https://www.shadertoy.com/view/3sXyRN
local_folder: assets/love-top-1000/000262-3sXyRN-Corridor_Travel
render_sample: artifacts/render-samples/3sXyRN-Corridor_Travel.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高速穿越发光走廊的画面，左侧大面积黑暗，右侧有橙色和紫蓝色发光方块、线条和强噪点。画面有明显运动模糊和粗糙反射，像赛博隧道里的低采样 path tracing。

## 代码理解

这是一个短小的 corridor path tracing 风格 shader。`cam` 让相机方向随时间摆动，`camtime` 和 `tick` 制造有节奏的推进；每帧有 `steps` 次采样，用随机 DOF offset 和时间偏移做景深与 motion blur。

内部 bounce 循环只处理盒形走廊的 x/y 墙面交点。命中后根据 `cuv` 网格 ID 生成发光块和线条，`curve` 与 `hash2` 决定哪些格子亮起。之后用 Fresnel 衰减更新 `alpha`，并把反射方向和随机方向按 `rough` 混合，形成粗糙反射的多次散射。它是后来许多反射隧道 shader 的简洁原型之一。

## 重写简介

一个低采样路径追踪风格的赛博走廊 shader。它用盒形墙面交点构造无限隧道，用哈希网格生成发光块，再通过三次粗糙反射 bounce、DOF 和 motion blur 制造高速穿梭的反射空间。

## 可复用技巧

- 无限走廊可以只求 x/y 墙面交点，不必完整建模。
- 发光图案可由墙面 UV 的整数格 ID 哈希生成。
- Fresnel 适合控制每次反射后的能量留存。
- 少量路径采样加 motion blur 能把噪点转化为速度感。

## 局限

- 视觉噪点明显，属于低采样风格的一部分。
- 场景结构固定为盒形走廊。
- 光照是启发式累积，不是严格物理路径追踪。

