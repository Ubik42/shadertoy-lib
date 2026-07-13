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

## 简介

一个 raymarched 软管场景，用来展示距离场抗锯齿。它把射线近似为随距离扩大的 cone，在 march 中估计像素覆盖，减少细长 SDF 物体边缘和远景重复物的闪烁。

## 视觉理解

截图是密集的软管/虫状 SDF 场景，橙红、奶白和青白色管线从画面两侧穿过，远处层层叠叠。边缘相对柔和，没有普通低采样 raymarch 常见的锯齿破边。

这个条目的重点不是场景本身，而是用 cone tracing 思路改善 raymarch 几何边缘的抗锯齿。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`map` 用分格 id 构造大量 `sdSegment` 线段状距离场，返回距离和材质 id；`calcNormal`、`calcOcc` 和 `shade` 负责基础 SDF 着色。

`mainImage` 的 raymarch 循环不是只判断射线是否命中，而是把像素看成有宽度的 cone。源码注释明确提到把 ray 变成 cone 并检测它与像素覆盖的重叠程度；因此边缘可得到连续覆盖率，而不是单点命中/未命中的二值结果。

### 教学拆解建议

- 标签建议：SDF 抗锯齿、cone tracing、像素覆盖率、细线过滤、材质 ID、版权受限学习材料。
- 可在手册中给出 `threshold = pixel_world_size * t` 的几何解释。
- 应与普通多重采样对比：本方法少采样但近似，SSAA 更通用但更贵。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：参考样本。

学习说明：

一个 raymarched 软管场景，用来展示距离场抗锯齿。它把射线近似为随距离扩大的 cone，在 march 中估计像素覆盖，减少细长 SDF 物体边缘和远景重复物的闪烁。

学习要点：
- SDF 抗锯齿可从“像素覆盖范围”入手，而不是只靠超采样。
- cone tracing 对远处细线、管线、重复小物体尤其有价值。
- map 返回材质 id，方便在同一距离场中做多色线段。
- 适合作为 SDF AA 与传统 MSAA/SSAA 对比的教学条目。

练习方向：
- 用同一个细线/软管 SDF 做两版渲染：普通二值命中 raymarch 与 cone-coverage raymarch，观察远处细线、斜边和重复小物体的闪烁差异。
- 把像素宽度转换成世界空间半径 `px*t`，设置内层命中阈值和外层覆盖阈值；调试时输出当前射线距离、cone 半径和 SDF 距离，理解为什么远处像素覆盖范围更大。
- 在 march 中遇到部分覆盖时记录颜色、材质 ID 和覆盖率到 `tmp`，命中失败时仍可输出近似边缘颜色；这一步是它区别于普通“没命中就背景色”的关键。
- 做四张对照图：无 AA、2x/4x SSAA、cone coverage、SSAA + cone coverage。比较性能、边缘质量、远景稳定性和对细长重复几何的适用边界。
- 专门测试材质 ID：当 cone 覆盖的是红管边缘、蓝管边缘或交界区域时，记录应该混合哪个颜色；覆盖率方法不仅影响 alpha，也影响材质归因。
- 标清该方法是几何覆盖近似，不等于完整几何过滤；复杂曲面、多层遮挡、透明物体和高频材质纹理仍需要更通用的采样或后期方案。
- 把它和传统 MSAA/SSAA、SDF analytic AA、post AA 做一张比较表：成本、适用对象、是否需要距离场、是否能处理材质纹理。
- 权利标记含训练/再分发限制，学习库保留机制说明和截图，不把源码作为可复用模板；教学重点是 cone coverage 思路，而不是复制实现。

### 学习拆解与前端展示补充

- 学习入口应是“SDF 像素覆盖率抗锯齿”。场景里的软管只是测试几何，真正要学的是把像素 ray 近似成随距离扩大的 cone，并估计边缘覆盖。
- 前端应提供普通 raymarch 与 cone coverage 对照：无 AA、SSAA、cone coverage、SSAA+cone coverage 四张并排，显示远处细线、斜边和重复管线的稳定性差异。
- 调试图建议包括 SDF 距离、`px*t` cone 半径、内层命中阈值、外层覆盖阈值、partial coverage `tmp`、材质 id 归因、步数和最终混合权重。
- 可交互参数建议包括像素 cone 系数、内外阈值、步数、管线半径、远近距离、材质 id 显示和 SSAA 采样数。必须常驻显示 IQ 严格授权与“只做概念分析”。
- 前端展示建议：详情页做“AA 方法比较实验台”，左侧切换测试场景，右侧显示覆盖率调试曲线和采样成本表；代码区只保留机制说明和链接，不提供可复制实现。

## 其他信息

### 可复用技巧

- SDF 抗锯齿可从“像素覆盖范围”入手，而不是只靠超采样。
- cone tracing 对远处细线、管线、重复小物体尤其有价值。
- `map` 返回材质 id，方便在同一距离场中做多色线段。
- 适合作为 SDF AA 与传统 MSAA/SSAA 对比的教学条目。

### 局限

- 抗锯齿是近似覆盖，不等于完整几何过滤。
- 场景本身仍要 128 步 march，性能收益主要体现在减少额外采样。
- 权利标记含训练/再分发限制，知识库中应保留用途过滤信息。

### 二次复查记录

这条应作为“SDF 边缘覆盖率抗锯齿”重点案例。场景里的线束只是测试对象：`map` 在重复 xz 单元里生成三条随 y 摆动的 segment SDF，并返回距离、材质相位和线段参数。真正的主题是 `mainImage` 中把像素射线近似为随距离变宽的 cone，用 `px*t` 估计当前距离下一个像素覆盖的世界空间半径。

常规 raymarch 只关心 `h.x < threshold` 的命中二值判断；这里额外设置 `th2 = px*t*2`，当距离场进入更宽的外层范围且距离正在从上一轮变大时，就把这一段作为部分覆盖贡献累积到 `tmp`。最终颜色在硬命中结果和 `tmp` 的覆盖颜色之间混合，获得远处细管和斜边更连续的亮度。

教学里要强调它不是 SSAA，也不是完整曲面过滤。它是一种利用 SDF 距离信息估算像素覆盖的近似方法，特别适合细长、远景、重复线状几何。源码版权说明限制清楚，资料库应只保留概念讲解、链接和分析，不把实现当成可复制素材。

### 质量审计记录

审计结论：这篇应归入 restricted-source SDF cone-coverage antialiasing / thin-geometry filtering / IQ educational reference。场景中的软管是测试数据，真正知识点是用距离场估计像素覆盖率，而不是增加多次超采样。

教学手册中建议按普通 raymarch 和 cone raymarch 对比讲：普通版本只在 `h.x < th1` 时产生二值命中；这篇把像素宽度转换成世界空间半径 `px*t`，再设置 `th2 = px*t*2.0`。当距离场落入外层 cone 区间并且距离开始变大时，就把这一段作为边缘覆盖贡献写入 `tmp`，最后用 `tmp.w` 混合硬命中颜色。这样远处细管、斜边和重复线束不会只在单个采样点上忽明忽暗。

质量边界：源码头部是 IQ 的严格限制授权，允许链接、署名和未修改截图用于教学，但禁止托管、分发、项目使用、NFT 和 AI 训练。知识库只能做概念分析，不应抽取代码为可复用实现。
