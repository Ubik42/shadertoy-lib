# Planet Shadertoy

```yaml
id: 4tjGRh
name: Planet Shadertoy
author: reinder
source_url: https://www.shadertoy.com/view/4tjGRh
local_folder: assets/love-top-1000/000481-4tjGRh-Planet_Shadertoy
render_sample: artifacts/render-samples/4tjGRh-Planet_Shadertoy.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图显示一个带环行星悬在星空中，能看到大气、星点和环带。局部有一条竖向黑色/接缝状瑕疵，像本地渲染环境或精度/质量宏带来的采样问题；不过主体仍能判断为“从太空飞向行星表面”的大型场景。

它不是单纯画一个 Saturn 图标。源码目标是从太空、环带、海面、地形、大气到声音的完整飞行体验。

## 代码理解

Image pass 超过 1400 行，Sound pass 生成风声。场景由多个成熟模块拼合：星空、行星球体、环带小行星、海面、地形、大气散射、镜头光斑和相机路径。

`cameraPath` 按时间段插值相机位置、目标和 up 向量。`mainImage` 先生成星空，再调用 `renderPlanet`，然后用 `renderAtmospheric` 叠大气。`renderPlanet` 根据相机是否接近表面切换细节：远处看球体和云/海/地形整体，近处调用 `renderTerrain` 或 `renderSea`。环带部分用 DDA 式体素遍历和 hash 分布小天体，不是贴一张环纹理。

## 重写简介

一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。

## 可复用技巧

- 大场景可以拆成独立求交模块，再由 `maxd` 控制遮挡顺序。
- 根据相机高度切换远景球体和近景地形，是行星 shader 的关键技巧。
- 环带可以用 hash + 体素步进生成小行星群，避免依赖模型资产。
- Sound pass 可用噪声生成风声，给飞行场景补足沉浸感。

## 局限

- 本地截图有接缝/黑带瑕疵，需要后续用更高质量宏或原站环境复核。
- 代码体量大且混合了多个作者技术，后续重用必须保留来源和许可证约束。
- 这类综合场景不适合直接作为“单一技巧”训练样本，应拆成行星、大气、海面、环带等子主题理解。

