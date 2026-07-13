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

## 简介

一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真实的金属怀表。

## 视觉理解

截图是一只放在木桌上的老怀表，后面有一支铅笔和表链。表壳是金属，表面有玻璃反射，表盘刻度和指针清楚，桌面有木纹。它是这一批里最偏“产品级静物渲染”的 shader。

## 代码理解与教学拆解

### 当前代码阅读

多 pass。Common 里定义大量 SDF primitive、材质 id、表盘/指针/表链/铅笔/桌面的距离场和材质属性。`map` 里先放 table，再按是否在 watch/pencil bounding 区域内细化求距离，避免每次都评估所有细节。表链由沿 z 分布的 torus 交替组成，怀表由圆柱、torus、指针、刻度和玻璃层组合。

Image pass 做 PBR/IBL。`lighting` 使用 `FresnelSchlickRoughness`、metallic/roughness、diffuse irradiance、prefiltered specular 和 BRDF LUT。Buffer B 预计算 BRDF integration map，Buffer A 负责表盘纹理/文字等辅助贴图。作者也说明环境贴图不是严格预过滤 HDR，只是用 cubemap lod 做近似。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：综合案例。

学习说明：

一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真实的金属怀表。

学习要点：
- 复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。
- SDF map 中用 bounding/条件开关可减少无关细节评估。
- PBR IBL 的基本结构是 diffuse irradiance + prefiltered specular + BRDF integration。
- 玻璃可以单独 raycast 一层，再用 Fresnel 与环境反射混合。

练习方向：
- 第一阶段只看 SDF 静物结构。在 Common 中只渲染 table、watch bounding、pencil bounding、表链、表壳和表盘 material id，验证复杂静物能先靠对象分件读清楚。
- 第二阶段加入条件求值。对比全量评估和 bounding/条件开关评估的 march 成本、漏细节风险和材质 ID 稳定性，记录复杂 SDF 静物为什么需要局部细节开关。
- 第三阶段导出辅助 pass。Buffer A 生成表盘 albedo、玻璃 roughness、刻度或脏污辅助纹理，Buffer B 生成 BRDF integration LUT，分别导出中间图并标注用途。
- 第四阶段逐项搭建 `lighting()`。依次接入 diffuse irradiance、cubemap LOD specular、BRDF LUT、AO、metallic/roughness、Fresnel roughness，每次只开一个项，观察金属表壳如何从灰色 SDF 变成可读材质。
- 第五阶段单独实现玻璃薄层。写 `castRayGlass()`，先找玻璃命中，再用 Fresnel、roughness 和 IBL specular 覆盖到实体怀表颜色上；对比无玻璃、透明玻璃、强反射玻璃。
- 第六阶段调材质矩阵。横向改变表壳 roughness 噪声、纵向改变玻璃 roughness，再加入木桌材质和表链金属度，形成一组静物 PBR 参数学习图。
- 第七阶段评估 IBL 近似。调整 cubemap LOD、specular 强度和 BRDF LUT，和真实预过滤 IBL 的预期效果做文字对照，说明这个 shader 的 IBL 是可学习近似而不是完整工业管线。
- 第八阶段写可迁移结构。总结 Common 几何/材质、Buffer A 辅助贴图、Buffer B BRDF LUT、Image pass PBR 合成这四层，迁移时保留数据流而不是怀表几何本身。

### 学习拆解与前端展示补充

- 学习入口应是“PBR/IBL 静物渲染数据流”。这篇不应只按怀表建模看，而要拆 Common 几何/材质、Buffer A 辅助贴图、Buffer B BRDF LUT、Image pass IBL lighting 和玻璃薄层。
- 前端应提供 pass inspector：Common material id、Buffer A 表盘/玻璃 roughness、Buffer B BRDF LUT、Image diffuse irradiance、specular IBL、Fresnel、AO、玻璃覆盖层和最终图。PBR 价值必须通过中间数据展示。
- 调试图建议包括 albedo、roughness、metallic、AO、normal、NdotV、Fresnel、prefiltered specular LOD、BRDF LUT lookup、玻璃命中和最终 tonemap 前后。这样能把“像金属”拆成可学习变量。
- 可交互参数建议包括表壳 roughness、metallic、玻璃 roughness、Fresnel 强度、cubemap LOD、BRDF LUT 开关、AO、表盘脏污和 bounding 条件求值开关。另需常驻显示 CC BY-NC-SA 4.0 授权。
- 前端展示建议：详情页做“静物 PBR 管线”面板，左侧最终怀表，右侧按 geometry/material/IBL/glass 四组开关；点击任一材质区域时显示对应 matID 和 PBR 参数。

## 其他信息

### 可复用技巧

- 复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。
- SDF map 中用 bounding/条件开关可减少无关细节评估。
- PBR IBL 的基本结构是 diffuse irradiance + prefiltered specular + BRDF integration。
- 玻璃可以单独 raycast 一层，再用 Fresnel 与环境反射混合。

### 局限

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License。
- 环境贴图预过滤是近似做法，作者明确说明不是严格符合 UE4 IBL 流程。
- 几何和材质都为怀表静物定制，泛化到其他产品需要大量重建。

### 二次复查记录

这篇适合放在“PBR/IBL 静物渲染”的章节，是和纯 SDF 造型类 shader 区分开的材质学习样本。它的核心不是怀表几何有多复杂，而是把 SDF 场景接到相对完整的 metallic/roughness IBL 管线上：diffuse irradiance、prefiltered specular、BRDF integration map、Fresnel roughness 和玻璃层反射都在。

Common 负责几何和材质 ID。`map()` 先放 table，再根据 watch/pencil bounding 判断是否进入细节求值，避免每个采样点都评估怀表、表链、铅笔的全部 SDF。表链由交替 torus 组成，怀表由圆柱、torus、表盘、指针、刻度和玻璃层组合。`getMaterialProperties()` 根据 matID 输出 albedo、AO、roughness、metallic，并对金属加入噪声粗糙度，防止表壳像完美镜面。

Buffer A 预计算表盘相关信息：红通道是 dial albedo，绿通道是 glass roughness。Buffer B 预计算 BRDF integration map，代码里有 `ImportanceSampleGGX()`、`GeometryGGX_Smith()` 和 `IntegrateBRDF()`。Image pass 的 `lighting()` 才是最终 IBL：`FresnelSchlickRoughness()` 得到 F，`getSpecularLightColor(R, roughness)` 从 cubemap LOD 取近似 prefiltered specular，`texture(iChannel3, vec2(NdotV, roughness))` 查 BRDF LUT，再加 diffuse irradiance。

玻璃层单独 `castRayGlass()`，如果玻璃命中比实体更近，就计算玻璃法线、玻璃 roughness、Fresnel 和 IBL specular，把它混到已有颜色上。这种“实体先渲染，透明/反射薄层后覆盖”的结构很适合产品静物。局限是 cubemap 预过滤并不严格，且所有几何都为怀表构图定制；但作为学习 PBR shader pass 分工，它很有价值。

### 质量审计记录

审计结论：这篇应作为 PBR/IBL 静物渲染的重点案例，而不是普通 SDF 造型。截图中的金属表壳、玻璃反射、木桌、铅笔和表链，分别对应到 Common 的材质 ID、Buffer A/B 的辅助贴图与 BRDF LUT、Image pass 的 IBL lighting 和玻璃覆盖层。

教学手册应强调它的 pass 架构：Common 负责几何和材质参数；Buffer A 生成表盘/玻璃相关纹理；Buffer B 做 BRDF integration；Image pass 组合 diffuse irradiance、近似 prefiltered specular、Fresnel roughness、AO、metallic/roughness 和玻璃反射。这种分层比单个公式更接近真实渲染管线。

质量边界也需要写清：它使用 cubemap LOD 近似预过滤环境光，不是严格的 UE4/Filament 级 IBL；几何是为怀表静物定制的 SDF 场景。对学习者来说，最有价值的是 PBR 数据流和多 pass 组织方式，而不是直接迁移怀表模型。
