# Fast edge detection

```yaml
id: 4s2XRd
name: Fast edge detection
author: nimitz
source_url: https://www.shadertoy.com/view/4s2XRd
local_folder: assets/love-top-1000/000153-4s2XRd-Fast_edge_detection
render_sample: artifacts/render-samples/4s2XRd-Fast_edge_detection.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是俯视角的随机几何体场景，圆球/盒子混合分布在灰绿色背景上。物体边缘有黑色描边和 toon shading，橙色物体与灰色物体的轮廓都很清楚。

## 代码理解

单 Image pass。场景由周期网格中的随机物体组成：`map` 先把空间按 6 单位重复，hash cell id 后旋转局部坐标，再在 box SDF 和 shell sphere SDF 之间按随机值混合，返回距离和材质 id。

关键在 `march` 的边缘检测。普通 raymarch 记录当前步长 `h` 和总距离 `d.x`，同时维护最小距离 `md`。当 `h < EDGE_SIZE` 且当前真实距离开始变大时，说明 ray 刚越过一个距离场“折返/近切”的区域，代码把这一段标记为 edge distance `d.y`。最后如果触发了 edge，就用 `smoothstep` 把 `md` 转为描边强度；否则 edge 强度为 1。

着色部分仍然是常规 raymarch：命中后算四面体差分法线、漫反射、specular、fresnel、雾和暗角。最终 `col *= mix(rz.z,1.,smoothstep(30.,40.,rz.y))` 把边缘强度乘到颜色上，且远处描边逐渐随雾消失。

## 重写简介

一个基于 raymarch 步进历史的快速描边技术 demo。它不做屏幕空间 Sobel，而是在 march 时观察最小距离和步长变化，检测射线擦过 SDF 表面的地方，直接输出 toon 风格边缘。

## 可复用技巧

- 在 raymarch 循环里记录最小距离，可低成本捕捉轮廓/折线边缘。
- 描边距离与雾混合，可以避免远处黑线过密。
- 材质 id 可以直接来自 cell hash，配合周期场景快速形成大量随机物体。

## 局限

- 作者提醒该方法对退化或不连续 SDF 敏感，可能出现 false positive。
- `EDGE_SIZE` 和 `SMOOTH` 与场景尺度绑定，换场景需要调参。
- 对严格真实几何边缘和接触阴影没有区分，本质是风格化检测。
