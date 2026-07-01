# Sea Creature

```yaml
id: csB3zy
name: Sea Creature
author: iq
source_url: https://www.shadertoy.com/view/csB3zy
local_folder: assets/love-top-1000/000237-csB3zy-Sea_Creature
render_sample: artifacts/render-samples/csB3zy-Sea_Creature.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深蓝背景中的半透明红白海洋生物，主体像带触手和绒毛边缘的浮游/水母状结构，周围有散落小颗粒。它有明显的次表面透光和柔软有机体积。

## 代码理解

`map(p,time)` 是递归/fractal SDF。它循环 20 次，每次旋转坐标、做 smooth mirror、平移和缩放，距离场在主体和最后一节 flagellum 之间变化；颜色随迭代层数、位置和 cosine 调制。`smin` 不只混合距离，也把颜色一起平滑混合。

主渲染先用包围球 `sphIntersect` 限制 raymarch 范围。在球内，外部用正距离步进，进入生物内部后改用 `-dis+0.002` 继续推进并按 `dt` 生成透明度，前向 alpha 累积颜色。着色中加入法线、AO、随距离衰减的主光、Fresnel 式 subsurface scattering 和遮蔽。另一个 `mapCITA/raycastCITA` 生成背景中的小颗粒/微生物。

## 重写简介

一个递归 SDF 海洋生物 shader。它通过重复旋转、镜像、缩放和 smooth min 生成触手/鞭毛状有机体，并在包围球内做半透明体积累积、AO 与次表面散射，得到柔软的红白浮游生物画面。

## 可复用技巧

- SDF 返回距离和颜色，可在 smooth min 中同时混合形状与材质。
- 包围球内的负距离步进适合渲染半透明有机体内部。
- Fresnel 项叠加暖色可快速模拟次表面透光。
- 递归缩放层数可以自然产生触手、绒毛和分形细节。

## 局限

- 源码有 IQ 严格声明：不能托管、分发、商用/非商用项目使用，也不能用于训练 AI 模型；本记录只做本地理解。
- 属于单个生物姿态，不是可控生物动画系统。
- 背景颗粒是辅助气氛，不是完整生态模拟。
