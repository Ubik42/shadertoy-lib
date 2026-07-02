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
