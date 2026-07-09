# 2d signed distance functions

```yaml
id: 4dfXDn
name: 2d signed distance functions
author: Maarten
source_url: https://www.shadertoy.com/view/4dfXDn
local_folder: assets/love-top-1000/000440-4dfXDn-2d_signed_distance_functions
render_sample: artifacts/render-samples/4dfXDn-2d_signed_distance_functions.png
deep_status: reviewed_visual_and_code_2d_sdf_soft_shadow_playground_quality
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

## 二次复查记录

这篇适合放在“2D SDF 基础库 / UI 与小游戏光照”的章节。它不是一个完整美术作品，而是把 2D 距离函数从形状、布尔组合、mask、AO 到软阴影完整串了一遍，是理解后面 2D 图案、文字、图标和小游戏 shader 的基础样本。

结构上先定义形状和组合，再定义场景。`circleDist()`、盒子、圆角盒、线段、三角形等函数返回 signed distance；`union`、`subtract`、`intersect`、`smoothMerge` 等函数只操作距离值。`sceneDist(p)` 把这些基本件摆成 playground，所以同一份距离场可以被后面的填充、边框、AO 和阴影反复使用。

`shadow()` 是教学重点。它从当前像素朝光源方向推进，每步查询 `sceneDist(p + dir*dt)`，用距离与前进距离的比例估计 cone shadow 的半影宽度。遇到 `sd < -radius` 时可以提前判定完全遮挡。这个算法说明 2D soft shadow 不一定需要阴影贴图，距离场本身就能给出安全步长和遮挡信息。

`sceneSmooth()` 和 AO 说明另一个复用点：对当前点周围若干方向采样距离，可以估计凹陷和接触暗部。虽然这个 AO 很粗糙，但对于 2D UI、图标、卡牌、小游戏物件，足以提供“贴地”和“有厚度”的感觉。

手册中应把它放在 `GLSL 2D Tutorials` 之后。前者讲坐标、mask 和 smoothstep；本篇则进入“距离函数统一表示形状”的阶段，并为后续 `Voronoi - distances`、Truchet、文字系统和 2D 游戏条目打基础。

## 后续复查重点

- 可抽一页 2D SDF 组合表：union/subtract/intersect/smooth merge。
- 可为 `shadow()` 画出 cone marching 示意。
- 前端源码重点跳转 `sceneDist()`、`shadow()`、`drawLight()`。

## 质量审计记录

这篇应归到“2D SDF 基础库 / 软阴影 playground”。它不是单个完成作品，而是一张把基础形状、布尔组合、mask、AO 和动态光源串起来的教学实验台。对于学习路径来说，它应承接坐标与 `smoothstep`，再引出 2D 游戏、UI 图形、图标和文字效果。

源码分层很适合教学：先是 `smoothMerge()`、`merge()`、`substract()`、`intersect()` 等距离组合函数；然后是 `circleDist()`、`boxDist()`、`lineDist()`、`triangleDist()` 等形状函数；`sceneDist()` 把这些形状摆成 playground；同一个距离场再被填充、内描边、AO、灯光和阴影复用。

`shadow()` 是核心技术点。它从像素到光源方向 cone marching，使用 `sceneDist(p + dir*dt)` 推进，并用 `sd/dt` 估计遮挡锥宽度；`drawLight()` 再结合距离衰减、软阴影和光源圆形实体。源码没有明确标准许可证声明，知识库中可学习算法分层和 2D 光照组织方式，复用代码时应谨慎处理来源。
