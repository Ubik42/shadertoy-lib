# 2d signed distance functions

```yaml
id: 4dfXDn
name: 2d signed distance functions
author: Maarten
source_url: https://www.shadertoy.com/view/4dfXDn
local_folder: assets/love-top-1000/000440-4dfXDn-2d_signed_distance_functions
render_sample: artifacts/render-samples/4dfXDn-2d_signed_distance_functions.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张 2D SDF playground：灰色背景上摆着圆、盒子、圆角盒、线段、三角形、布尔组合形状，橙色填充带黑边，并有多个光源投下软阴影。它不是单一作品，而是距离函数和 2D 光照实验台。

## 代码理解

代码分得很清楚：先定义 smooth merge、union、subtract、intersect 等组合函数，再定义圆、三角、半圆、盒、线段等距离函数。`sceneDist` 把多个形状组合成测试场景，`sceneSmooth` 对周围采样做粗糙平滑，用于 AO。

`shadow` 是 2D cone marching：从像素向光源方向推进，用距离场估计遮挡和半影。`drawLight` 结合光源距离衰减、软阴影和光源实体圆。主函数先画背景/grid/AO，再叠加三盏光，最后根据距离场填充橙色物体。

## 重写简介

一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。

## 可复用技巧

- 2D soft shadow 可以用距离场沿光线 cone marching，不需要贴图阴影。
- 同一个 `sceneDist` 可同时服务填充、边框、AO 和阴影。
- 形状库和组合函数非常适合作为知识库基础条目。

## 局限

- 这是 playground，视觉目标不是单一完整作品。
- 像素坐标写死较多，响应式构图需要改造。
- 软阴影步数固定，复杂场景会有性能和精度取舍。

