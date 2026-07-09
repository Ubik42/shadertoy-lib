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

## 视觉判断

截图像从高处俯视一片由圆角盒子组成的抽象城市。白色和紫色块体在黑暗环境中反射，画面中心有道路/缝隙般的暗色通道，表面有明显镜面反射和雾化。

## 代码理解

这是一个专门教学 raymarched reflection 的单 pass。`map` 把空间重复到单位 cell，每个 cell 里放一个圆角球形 box，并用 cell ID 生成微小随机偏移，避免排列太死。主 `trace` 用 96 步较高精度 marching；反射用 `traceRef`，步数降到 48 且阈值放宽，因为反射细节可以稍微粗糙。

渲染流程很清楚：第一束 ray 命中后计算 normal、对象颜色、点光照和软阴影；随后把 ray 按 normal `reflect`，从命中点稍微偏移后继续第二次 marching，得到反射命中的颜色，再按 35% 加回主颜色。阴影只算第一跳，作者有意保留这种成本权衡。对象颜色由 3D cell 的 checker/随机调色得到。

## 重写简介

一个清晰的 raymarch 反射教学场景。它在重复空间中生成随机偏移的圆角盒子，先追踪主射线并计算阴影，再从命中点发出一次反射射线，用较低精度得到二次命中颜色并混入主材质，展示 SDF 场景中镜面反射的基本流程。

## 可复用技巧

- 反射射线可以使用更少步数和更松阈值，把成本控制住。
- 从命中点发反射 ray 时必须沿 normal 轻微偏移，避免再次命中自身。
- 教学 shader 适合把成本取舍写得直白，后续归档时很有解释价值。

## 局限

- 只做一次反射，而且反射点不再计算阴影，物理准确性有限。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这条应作为“SDF 反射射线最小完整流程”的教学案例。源码注释非常明确：先 march 到主命中点，取法线和颜色；再把 view ray 用 `reflect(rd, sn)` 反射，从命中点沿 normal 微偏移 `sn*.003` 后继续第二次 march；得到反射命中颜色后按 35% 加回主颜色。它故意保持简单，方便读者看懂反射路径。

几何也服务于这个目标。`map` 把空间 `fract` 成重复 cell，每个 cell 用 hash 产生小随机 offset，再用 `max(abs(p)) - 0.25 + dot(p,p)*0.5` 做近似圆角盒。圆角盒和随机偏移能提供足够多的方向变化，让反射可见，但不会像复杂场景那样掩盖算法流程。

成本取舍是重点。主 `trace` 96 步、阈值更严；反射 `traceRef` 48 步、阈值更松；阴影只在第一跳计算，反射点不再做阴影。教学中可以把这条作为“先实现一次反射，再谈多次反射、粗糙反射、反射阴影和能量守恒”的起点。

## 后续复查重点

- 标签建议：SDF 反射、二次 raymarch、圆角盒重复、反射成本控制、soft shadow、教学示例。
- 教学中应明确 normal 偏移防止自相交，这是反射 ray 的关键细节。
- 可与 PBR 反射、屏幕空间反射、path tracing 反射章节互相连接。

## 质量审计记录

审计结论：这篇应归入 SDF raymarched reflection tutorial / single-bounce reflected ray / repeated rounded-box teaching scene。它是反射流程教材，不是完整 PBR 或多次反射渲染器。

教学手册中建议照源码流程讲：`map` 把空间 `fract` 成重复 cell，用 `floor(p)` hash 产生随机偏移，再用近似圆角盒距离提供大量可见反射面；第一跳 `trace` 用 96 步和更严阈值命中主表面，计算 normal、cell color、点光和 soft shadow；第二跳把 view ray 用 `reflect(rd,sn)` 反射，从 `ro + sn*.003` 微偏移后进入 `traceRef`，只用 48 步和更松阈值取得反射命中颜色，再按 35% 加回主颜色。阴影只算第一跳，是这篇有意展示的成本取舍。

质量边界：源码未见明确许可证。反射只有一次，反射命中点不算阴影、粗糙度、能量守恒或 Fresnel；学习书中应把它作为 SDF 反射入门，再连接到粗糙反射、SSR、PBR 和 path tracing。
