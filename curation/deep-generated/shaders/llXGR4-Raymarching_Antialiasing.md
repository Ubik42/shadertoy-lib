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

## 二次复查记录

这条应作为“SDF 边缘覆盖率抗锯齿”重点案例。场景里的线束只是测试对象：`map` 在重复 xz 单元里生成三条随 y 摆动的 segment SDF，并返回距离、材质相位和线段参数。真正的主题是 `mainImage` 中把像素射线近似为随距离变宽的 cone，用 `px*t` 估计当前距离下一个像素覆盖的世界空间半径。

常规 raymarch 只关心 `h.x < threshold` 的命中二值判断；这里额外设置 `th2 = px*t*2`，当距离场进入更宽的外层范围且距离正在从上一轮变大时，就把这一段作为部分覆盖贡献累积到 `tmp`。最终颜色在硬命中结果和 `tmp` 的覆盖颜色之间混合，获得远处细管和斜边更连续的亮度。

教学里要强调它不是 SSAA，也不是完整曲面过滤。它是一种利用 SDF 距离信息估算像素覆盖的近似方法，特别适合细长、远景、重复线状几何。源码版权说明限制清楚，资料库应只保留概念讲解、链接和分析，不把实现当成可复制素材。

## 后续复查重点

- 标签建议：SDF 抗锯齿、cone tracing、像素覆盖率、细线过滤、材质 ID、版权受限学习材料。
- 可在手册中给出 `threshold = pixel_world_size * t` 的几何解释。
- 应与普通多重采样对比：本方法少采样但近似，SSAA 更通用但更贵。

## 质量审计记录

审计结论：这篇应归入 restricted-source SDF cone-coverage antialiasing / thin-geometry filtering / IQ educational reference。场景中的软管是测试数据，真正知识点是用距离场估计像素覆盖率，而不是增加多次超采样。

教学手册中建议按普通 raymarch 和 cone raymarch 对比讲：普通版本只在 `h.x < th1` 时产生二值命中；这篇把像素宽度转换成世界空间半径 `px*t`，再设置 `th2 = px*t*2.0`。当距离场落入外层 cone 区间并且距离开始变大时，就把这一段作为边缘覆盖贡献写入 `tmp`，最后用 `tmp.w` 混合硬命中颜色。这样远处细管、斜边和重复线束不会只在单个采样点上忽明忽暗。

质量边界：源码头部是 IQ 的严格限制授权，允许链接、署名和未修改截图用于教学，但禁止托管、分发、项目使用、NFT 和 AI 训练。知识库只能做概念分析，不应抽取代码为可复用实现。
