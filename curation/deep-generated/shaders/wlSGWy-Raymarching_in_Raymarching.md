# Raymarching in Raymarching

```yaml
id: wlSGWy
name: Raymarching in Raymarching
author: kaneta
source_url: https://www.shadertoy.com/view/wlSGWy
local_folder: assets/love-top-1000/000304-wlSGWy-Raymarching_in_Raymarching
render_sample: artifacts/render-samples/wlSGWy-Raymarching_in_Raymarching.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张教学可视化场景：棋盘地面上有红绿蓝球和一个彩色屏幕/矩形，左下角用红色线段和绿色点展示相机/射线/视锥关系。它不是追求美术，而是在 3D 场景里解释 raymarching 如何一步步前进。

## 代码理解

单 Image pass。`sceneMap` 定义真实场景：几个球和地板；`sceneTrace` 对场景做普通 sphere tracing。`screenMap/screenTrace` 额外定义一个位于 `screenZ` 的屏幕平面，用来在 3D 世界中显示“屏幕/投影面”。这已经是第一层 raymarch。

第二层是 gizmo：`gizmoMarching` 在场景中构造表示 marching 步骤的球和线段。它从 ray origin 沿固定 ray 迭代，每次用 `sceneSpheres(pos).x` 作为半径/步长，画出当前步的球、路由线和命中点。`gizmoTrace` 又对这些可视化对象本身做 raymarch。`render` 按深度顺序先 trace 场景，再 trace 屏幕，再 trace marching radius/gizmo/ray direction 等辅助层，并用不同材质 shading 合成。

## 重写简介

一个把 raymarching 过程本身 raymarch 出来的教学 shader。它先渲染球体和地板场景，再在同一 3D 空间中构造屏幕平面、射线方向、步进圆球、步长半径和路径线段，并对这些教学 gizmo 再次 raymarch，从而可视化 sphere tracing 的每一步。

## 可复用技巧

- 教学可视化可以把算法状态也建成 SDF 几何，再用同一个 renderer 显示。
- `sceneTrace` 与 `gizmoTrace` 分离，可避免教学对象干扰真实场景命中。
- 对 raymarch 过程，用每一步的距离值作为球半径非常直观。
- 时间线函数可控制不同辅助层渐入，适合做分阶段解释动画。

## 局限

- 画面是教学演示，不是可直接复用的场景美术。
- 代码里维护大量 alpha/anim 全局变量，阅读成本主要在演示时间线。
- 如果用于后续 AI 技能库，应拆成“sphere tracing 教学可视化”独立类别。

