# Raymarched Reflections

```yaml
id: 4dt3zn
name: Raymarched Reflections
author: Shane
source_url: https://www.shadertoy.com/view/4dt3zn
local_folder: assets/love-top-1000/000198-4dt3zn-Raymarched_Reflections
render_sample: artifacts/render-samples/4dt3zn-Raymarched_Reflections.png
deep_status: reviewed_visual_and_code
```

## 简介

一个清晰的 raymarch 反射教学场景。它在重复空间中生成随机偏移的圆角盒子，先追踪主射线并计算阴影，再从命中点发出一次反射射线，用较低精度得到二次命中颜色并混入主材质，展示 SDF 场景中镜面反射的基本流程。

## 视觉理解

截图像从高处俯视一片由圆角盒子组成的抽象城市。白色和紫色块体在黑暗环境中反射，画面中心有道路/缝隙般的暗色通道，表面有明显镜面反射和雾化。

## 代码理解与教学拆解

### 当前代码阅读

这是一个专门教学 raymarched reflection 的单 pass。`map` 把空间重复到单位 cell，每个 cell 里放一个圆角球形 box，并用 cell ID 生成微小随机偏移，避免排列太死。主 `trace` 用 96 步较高精度 marching；反射用 `traceRef`，步数降到 48 且阈值放宽，因为反射细节可以稍微粗糙。

渲染流程很清楚：第一束 ray 命中后计算 normal、对象颜色、点光照和软阴影；随后把 ray 按 normal `reflect`，从命中点稍微偏移后继续第二次 marching，得到反射命中的颜色，再按 35% 加回主颜色。阴影只算第一跳，作者有意保留这种成本权衡。对象颜色由 3D cell 的 checker/随机调色得到。

### 教学拆解建议

- 标签建议：SDF 反射、二次 raymarch、圆角盒重复、反射成本控制、soft shadow、教学示例。
- 教学中应明确 normal 偏移防止自相交，这是反射 ray 的关键细节。
- 可与 PBR 反射、屏幕空间反射、path tracing 反射章节互相连接。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching。难度 3，定位：教程样本。

学习说明：

一个清晰的 raymarch 反射教学场景。它在重复空间中生成随机偏移的圆角盒子，先追踪主射线并计算阴影，再从命中点发出一次反射射线，用较低精度得到二次命中颜色并混入主材质，展示 SDF 场景中镜面反射的基本流程。

学习要点：
- 这篇把 SDF 镜面反射拆得很干净：第一跳命中主表面并计算阴影，第二跳从命中点沿 `reflect(rd,n)` 继续 march。
- 反射 ray 必须从命中点沿 normal 微偏移，否则很容易再次命中自身，产生黑斑、闪烁或错误反射。
- 主 `trace` 和反射 `traceRef` 使用不同步数和阈值，说明反射细节可以比主视图更粗，以换取稳定性能。
- 阴影只计算第一跳，反射点不继续算阴影、粗糙度和 Fresnel；这让它成为“先学路径，再学物理完整性”的入门案例。
- 重复圆角盒场景提供大量可见反射方向，几何复杂度足够展示算法，同时不会掩盖反射流程。

练习方向：
- 在一个球和地面的 SDF 场景里实现单次反射 ray，把第一跳颜色、第二跳颜色、反射方向和混合结果分屏显示。先用最小场景看清“命中主表面 -> 算法线 -> 反射方向 -> 第二次 march -> 混色”的路径，再迁移到重复圆角盒场景。
- 给反射 ray 做 normal bias，故意设为 0、过小、合适三档，观察自相交黑斑、闪烁和错误命中。反射射线如果从命中点原地出发，很容易再次命中同一表面；沿 normal 微偏移是 SDF 二次射线里必须掌握的工程细节。
- 把反射步数从主 ray 的 100% 降到 50%、25%，并放宽命中阈值，比较画面质量、性能和反射边缘稳定性。反射画面通常不需要和主视图同等精度，尤其是小面积、高对比、运动中的反射；这条练习能说明质量和成本的可控取舍。
- 在重复圆角盒场景里加入一次 soft shadow，只对第一跳计算，明确这是有意的成本取舍。第一跳负责主材质和阴影，第二跳只取简化颜色，不继续计算阴影、Fresnel、粗糙度和能量守恒。这样结构清晰，适合作为入门。
- 在基础反射上再补 Fresnel 权重或粗糙模糊采样，作为从镜面反射走向材质反射、SSR 和 path tracing 的下一步。Fresnel 让掠射角更亮，粗糙模糊让反射不再像完美镜子；二者是从“会反射”到“像材质”的关键过渡。
- 标注它只做一次反射且反射点不再完整计算阴影/能量，价值在路径结构教学，不在物理准确性。它应作为 SDF single-bounce reflection 的清晰教材，而不是完整 PBR 或多 bounce renderer。
- 增加 single-bounce path viewer。显示主 ray 命中点、normal、反射方向、normal bias 起点、反射命中点和最终混色比例。
- 做 self-intersection 诊断。normal bias 为 0、过小、合适、过大四档对照，标出黑斑、自命中、漏反射和表面脱离。
- 建 trace cost profiler。主 `trace` 与 `traceRef` 的步数、阈值、命中距离、失败率和耗时估计并排，解释反射低精度为什么可接受。
- 做材质进阶开关。基础 35% 混合、Fresnel 权重、粗糙多采样、反射阴影四版逐步打开，形成从教学反射到材质反射的路线。
- 前端展示建议：提供 reflection-ray stepper、normal-bias sandbox、trace-vs-traceRef profiler、single-bounce layer peel、Fresnel extension toggle 和“非完整 PBR/非多 bounce”提示。

## 其他信息

### 可复用技巧

- 反射射线可以使用更少步数和更松阈值，把成本控制住。
- 从命中点发反射 ray 时必须沿 normal 轻微偏移，避免再次命中自身。
- 教学 shader 适合把成本取舍写得直白，后续归档时很有解释价值。

### 局限

- 只做一次反射，而且反射点不再计算阴影，物理准确性有限。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

这条应作为“SDF 反射射线最小完整流程”的教学案例。源码注释非常明确：先 march 到主命中点，取法线和颜色；再把 view ray 用 `reflect(rd, sn)` 反射，从命中点沿 normal 微偏移 `sn*.003` 后继续第二次 march；得到反射命中颜色后按 35% 加回主颜色。它故意保持简单，方便读者看懂反射路径。

几何也服务于这个目标。`map` 把空间 `fract` 成重复 cell，每个 cell 用 hash 产生小随机 offset，再用 `max(abs(p)) - 0.25 + dot(p,p)*0.5` 做近似圆角盒。圆角盒和随机偏移能提供足够多的方向变化，让反射可见，但不会像复杂场景那样掩盖算法流程。

成本取舍是重点。主 `trace` 96 步、阈值更严；反射 `traceRef` 48 步、阈值更松；阴影只在第一跳计算，反射点不再做阴影。教学中可以把这条作为“先实现一次反射，再谈多次反射、粗糙反射、反射阴影和能量守恒”的起点。

### 质量审计记录

审计结论：这篇应归入 SDF raymarched reflection tutorial / single-bounce reflected ray / repeated rounded-box teaching scene。它是反射流程教材，不是完整 PBR 或多次反射渲染器。

教学手册中建议照源码流程讲：`map` 把空间 `fract` 成重复 cell，用 `floor(p)` hash 产生随机偏移，再用近似圆角盒距离提供大量可见反射面；第一跳 `trace` 用 96 步和更严阈值命中主表面，计算 normal、cell color、点光和 soft shadow；第二跳把 view ray 用 `reflect(rd,sn)` 反射，从 `ro + sn*.003` 微偏移后进入 `traceRef`，只用 48 步和更松阈值取得反射命中颜色，再按 35% 加回主颜色。阴影只算第一跳，是这篇有意展示的成本取舍。

质量边界：源码未见明确许可证。反射只有一次，反射命中点不算阴影、粗糙度、能量守恒或 Fresnel；学习书中应把它作为 SDF 反射入门，再连接到粗糙反射、SSR、PBR 和 path tracing。
