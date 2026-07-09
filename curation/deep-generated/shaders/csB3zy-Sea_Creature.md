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

## 二次复查记录

Sea Creature 是“递归有机 SDF + 半透明体积累积”的高质量参考。它的主体像水母/浮游生物，但技术上不是 mesh、粒子或贴图，而是 20 次 KIFS 风格的旋转、smooth mirror、缩放和 smooth min，把一串球状/鞭毛结构融合成一个透明有机体。教学时应放在 organic fractal SDF / translucent volume，而不是普通 opaque raymarch。

`map(p,time)` 同时返回距离和颜色。每轮先按 `sc` 和时间项旋转 xz/yz，`p.x = sabs(p.x, 0.0001*sc) - 0.22*sc` 做平滑镜像与平移；非最后一轮使用 `length(p) - (0.1*sc + 微小高频)` 生成柔毛状球节，最后一轮用 `length(p*vec3(1,1,.1))-0.1*sc` 拉成长鞭毛。`smin(vec4 distance,color)` 同时混合几何与颜色，所以颜色随着距离融合自然过渡。

渲染侧先用 `sphIntersect(ro,rd,1.2)` 限制计算范围。进入包围球后，外部距离为正时用 `dis*0.8+0.001` 前进；内部距离为负时用 `-dis+0.002` 小步穿过体内，并把 `20*dt` 当 alpha。每个内部采样点都会算法线、AO、主光衰减、Fresnel 次表面透光和前向 alpha 合成，直到 alpha 足够高。这就是柔软半透明的来源。

背景 CITA 是另一个小系统：`mapCITA` 在 1.5 间距的 3D grid 中只查 8 个邻近 cell，放置抖动小球；`raycastCITA` 在主生物前方追这些颗粒，用 fog 和法线方向淡入。它强化水中微生物/悬浮颗粒的尺度感。授权边界非常严格：IQ 明确禁止托管、分发、改作、项目使用和 AI 训练，本知识库只能做学习分析和链接引用。

## 后续复查重点

- 教学书中和 Robin、Undulating Urchin、Tissue 对比：SDF 生物、极坐标有机体、纹理体积组织。
- 可补“正距离外部步进 / 负距离内部透明累积”的流程图。
- 前端标签建议补 translucent-organic-sdf、kifs-creature、restricted-iq-reference。
## 质量审计记录

审计结论：这篇应归入 translucent organic SDF / KIFS creature / restricted IQ reference。它不是普通不透明 raymarch，也不是粒子水母；主体由递归旋转、smooth mirror、smooth min 和内部透明累积形成。

教学手册中建议重点讲 `vec4 map` 的设计：距离和颜色一起返回，`smin(vec4)` 同时融合形体与材质；20 层迭代用 `sabs` 平滑镜像和平移生成球节，最后一层拉成长鞭毛；主循环先用 `sphIntersect` 限定范围，外部按正距离前进，进入内部后按 `-dis+0.002` 小步穿透，并用 `min(20*dt,1)` 做前向 alpha 累积。`mapCITA/raycastCITA` 的 8-cell 小颗粒系统则提供水中尺度感。

质量边界：源码头部明确禁止托管、分发、改作、项目使用、NFT 和 AI 训练，只允许教育链接或带署名的未修改截图。本知识库只能保留算法分析和链接引用，不能把它做成可复用模板。
