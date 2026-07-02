# Raymarching Antialiasing

```yaml
id: llXGR4
name: Raymarching Antialiasing
author: iq
source_url: https://www.shadertoy.com/view/llXGR4
local_folder: assets/love-top-1000/000189-llXGR4-Raymarching_Antialiasing
render_sample: artifacts/render-samples/llXGR4-Raymarching_Antialiasing.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是密集的软管/虫状 SDF 场景，橙红、奶白和青白色管线从画面两侧穿过，远处层层叠叠。边缘相对柔和，没有普通低采样 raymarch 常见的锯齿破边。

这个条目的重点不是场景本身，而是用 cone tracing 思路改善 raymarch 几何边缘的抗锯齿。

## 代码理解

单 Image pass。`map` 用分格 id 构造大量 `sdSegment` 线段状距离场，返回距离和材质 id；`calcNormal`、`calcOcc` 和 `shade` 负责基础 SDF 着色。

`mainImage` 的 raymarch 循环不是只判断射线是否命中，而是把像素看成有宽度的 cone。源码注释明确提到把 ray 变成 cone 并检测它与像素覆盖的重叠程度；因此边缘可得到连续覆盖率，而不是单点命中/未命中的二值结果。

## 重写简介

一个 raymarched 软管场景，用来展示距离场抗锯齿。它把射线近似为随距离扩大的 cone，在 march 中估计像素覆盖，减少细长 SDF 物体边缘和远景重复物的闪烁。

## 可复用技巧

- SDF 抗锯齿可从“像素覆盖范围”入手，而不是只靠超采样。
- cone tracing 对远处细线、管线、重复小物体尤其有价值。
- `map` 返回材质 id，方便在同一距离场中做多色线段。
- 适合作为 SDF AA 与传统 MSAA/SSAA 对比的教学条目。

## 局限

- 抗锯齿是近似覆盖，不等于完整几何过滤。
- 场景本身仍要 128 步 march，性能收益主要体现在减少额外采样。
- 权利标记含训练/再分发限制，知识库中应保留用途过滤信息。
