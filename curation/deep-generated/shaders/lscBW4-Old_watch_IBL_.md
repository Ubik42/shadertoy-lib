# Old watch (IBL)

```yaml
id: lscBW4
name: Old watch (IBL)
author: reinder
source_url: https://www.shadertoy.com/view/lscBW4
local_folder: assets/love-top-1000/000283-lscBW4-Old_watch_IBL_
render_sample: artifacts/render-samples/lscBW4-Old_watch_IBL_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一只放在木桌上的老怀表，后面有一支铅笔和表链。表壳是金属，表面有玻璃反射，表盘刻度和指针清楚，桌面有木纹。它是这一批里最偏“产品级静物渲染”的 shader。

## 代码理解

多 pass。Common 里定义大量 SDF primitive、材质 id、表盘/指针/表链/铅笔/桌面的距离场和材质属性。`map` 里先放 table，再按是否在 watch/pencil bounding 区域内细化求距离，避免每次都评估所有细节。表链由沿 z 分布的 torus 交替组成，怀表由圆柱、torus、指针、刻度和玻璃层组合。

Image pass 做 PBR/IBL。`lighting` 使用 `FresnelSchlickRoughness`、metallic/roughness、diffuse irradiance、prefiltered specular 和 BRDF LUT。Buffer B 预计算 BRDF integration map，Buffer A 负责表盘纹理/文字等辅助贴图。作者也说明环境贴图不是严格预过滤 HDR，只是用 cubemap lod 做近似。

## 重写简介

一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真实的金属怀表。

## 可复用技巧

- 复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。
- SDF map 中用 bounding/条件开关可减少无关细节评估。
- PBR IBL 的基本结构是 diffuse irradiance + prefiltered specular + BRDF integration。
- 玻璃可以单独 raycast 一层，再用 Fresnel 与环境反射混合。

## 局限

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License。
- 环境贴图预过滤是近似做法，作者明确说明不是严格符合 UE4 IBL 流程。
- 几何和材质都为怀表静物定制，泛化到其他产品需要大量重建。

