# Abstract Glassy Field

```yaml
id: 4ttGDH
name: Abstract Glassy Field
author: Shane
source_url: https://www.shadertoy.com/view/4ttGDH
local_folder: assets/love-top-1000/000357-4ttGDH-Abstract_Glassy_Field
render_sample: artifacts/render-samples/4ttGDH-Abstract_Glassy_Field.png
deep_status: reviewed_visual_and_code_fake_glassy_field
```

## 简介

一个发热玻璃 blob 通道。它用路径引导的三维正弦场构造有机团块，用 raymarch 命中表面并在接近表面时累积 glow，再以伪环境映射、反射折射、高光和红紫配色做出热熔玻璃般的抽象空间。

## 视觉理解

截图是红紫色的玻璃状有机隧道。近处有大块半透明紫色团块，远处是红橙热熔背景，边缘带强烈蓝白高光，整体像在发热的玻璃/胶质结构中穿行。它的视觉主体是抽象玻璃材质和折射反射近似，不是液体模拟。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`camPath` 生成随 z 前进的弯曲相机路径，`map` 把空间点相对路径平移后，使用 `cos` 和 `sin` 的三维组合变形，再取长度形成“球化”的 blob 距离场。作者也在注释里说明这是廉价的假场，不是真实材料模型。

`trace` 是基础 raymarch，同时在接近表面时积累 `accum` 作为 glow。命中后通过法线、AO、阴影、环境贴图和反射/折射近似生成玻璃质感；`envMap` 从纹理三平面采样做伪环境映射。相机沿路径前进，光源跟随相机前方，镜头还有轻微畸变。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：火焰、极光、闪电、等离子与能量线、SDF 基元、布尔组合与 Raymarching。难度 4，定位：进阶样本。

学习说明：

一个发热玻璃 blob 通道。它用路径引导的三维正弦场构造有机团块，用 raymarch 命中表面并在接近表面时累积 glow，再以伪环境映射、反射折射、高光和红紫配色做出热熔玻璃般的抽象空间。

学习要点：
- 三维正弦场取长度可以快速生成连续 blob 结构。
- raymarch 中的接近度累积能廉价模拟内部发光。
- 相机路径与距离场共用同一 camPath，能避免穿模并引导镜头穿过结构。
- 反射/折射方向查环境纹理、Fresnel 混合和 bump normal 可以组合成实时假玻璃。

练习方向：
- 第一阶段只做抽象场。写三维正弦场并取长度生成连续 blob，输出距离值、命中点、步数和法线，确认它是抽象数值场，不是明确物体建模。
- 第二阶段加入路径引导。用 `camPath` 同时控制相机位置和距离场偏移，输出相机路径、最近距离和穿模风险区域。学习相机路径和场景中心线共享同一函数如何减少空洞和穿模。
- 第三阶段实现近表面 glow。raymarch 每步在 `abs(h)<threshold` 时累积接近度，和真正体积密度积分做概念对照。记录它只能表达“射线经过很多近表面区域会发热”。
- 第四阶段搭假玻璃材质。用三平面纹理 bump 扰动法线，加入环境反射、折射方向采样、Fresnel 混合、软阴影和接触遮蔽。先得到实时可信玻璃，再讨论物理缺口。
- 第五阶段逐层开关视觉线索。分别关闭 bump、反射、折射、Fresnel、glow、bloom 和调色，对比玻璃感到底由哪些层共同组成。
- 第六阶段测试环境依赖。替换不同环境纹理、曝光、后处理和色彩曲线，记录玻璃感变化。迁移时优先固定环境贴图和曝光，再调整场函数。
- 第七阶段和 Spectral Path Tracer、simple refraction test 做对照：前者偏物理路径，后者偏透明路径结构，本例偏实时视觉近似材质。
- 第八阶段文档中标注它是路径引导 SDF blob + 假玻璃反射折射 + 近表面 glow，不是流体模拟、体积云或物理玻璃。

### 学习拆解与前端展示补充

- 增加 path-guided blob field viewer。显示 `camPath` 中心线、相机位置、场景偏移、三维正弦场、`mod/cos/sin` 组合和最终 blob 距离值。
- 做 near-surface glow trace。沿射线展示每步距离、`abs(h)<threshold` 的接近度、`accum` 累积和最终橙红 glow，区分它与真实体积积分。
- 建 fake-glass material stack。分层显示三平面 bump、反射方向、折射方向、环境纹理采样、Fresnel 混合、AO/soft shadow 和边缘高光。
- 做 physical-gap comparison。和 path traced glass、普通透明折射测试、无 glow 版本并排说明：本例目标是实时可信近似，不是多次折射/吸收的物理模型。
- 前端展示建议：提供 camPath/field alignment overlay、raymarch glow accumulator、reflection/refraction/Fresnel split、env-texture dependency panel、visual-layer toggles、fake-vs-physical glass comparison、license-unknown badge 和“实时假玻璃材质非流体/物理折射模拟”提示。

## 其他信息

### 可复用技巧

- 三维正弦场取长度可以快速生成连续 blob 结构。
- raymarch 中的接近度累积能廉价模拟内部发光。
- 相机路径与距离场共用同一 `camPath`，能避免穿模并引导镜头穿过结构。

### 局限

- 玻璃和折射是视觉近似，不是物理光线多次折射。
- 形体语义抽象，不能拆成明确对象。
- 高度依赖纹理环境映射和强后处理，换输入纹理会明显改变质感。

### 二次复查记录

这篇应放在“视觉近似材质 / 假玻璃与内部发光”的学习节点。它最有价值的地方不是物理正确，而是作者很清楚地把廉价手段组合成了玻璃观感：形体是便宜的正弦场，透明感来自反射/折射方向查环境纹理，热感来自 raymarch 接近表面的累积 glow，细节来自三平面纹理 bump。教学时要明确它是一套“看起来像玻璃”的工程技巧，而不是可迁移到精确折射的光学模型。

`camPath(t)` 同时控制相机和场景中心线，`map(p)` 先把 `p.xy` 减去当前 z 位置的路径偏移，再用 `cos(mod(... + sin(...)))` 生成三维周期场，最后取 `length(p)` 得到球化 blob。这样镜头沿路径前进时，物体也围绕路径分布，减少穿模和空洞。`trace()` 做 128 步 sphere tracing，但在距离表面 `abs(h)<.35` 时把接近度加到全局 `accum`，这不是体积积分，却能把“射线穿过很多近表面区域”转成发热感。

表面阶段的假玻璃链路很完整：`db()` 用四次三平面查纹理做 bump normal，`cao()` 和 `sha()` 提供接触遮蔽和软阴影，`envMap()` 再用反射/折射方向去查同一类三平面环境纹理。`refCol = mix(refr, refl, pow(fr,5.))` 用 Fresnel 近似控制边缘反射，`col = mix(col.xzy, col, di*.85+.15)` 则用漫反射强度做轻微变色，暗示 Beer-Lambert 吸收但没有真实路径长度。最后 `accum` 被映射成橙红 glow 乘回表面，形成“内部充满热液体”的印象。

它的独特亮点是非常诚实的“低预算伪科学”组合：没有二次折射 raymarch，没有内部散射，没有透明排序，但每个视觉线索都服务同一个目标。学习者可以从它抽出三件可复用东西：路径引导的抽象距离场、近表面累积 glow、反射/折射向量查环境纹理的假玻璃材质。与真正 path traced glass 对照时，它能说明为什么游戏/实时 shader 经常先做可信近似，而不是一开始追物理完整。

### 质量审计记录

审计日期：2026-07-08

主分类应归入“材质与物体 / 玻璃_水晶_宝石”或抽象玻璃材质，而不是“液体_黏液_凝胶”。源码注释虽然说 fluid filled glass look，但实现没有流体状态、速度场、压力或液面演化；它是路径引导 SDF blob + 假玻璃反射折射 + 近表面 glow。

技术标签保留“SDF_Raymarching”“反射_折射_Fresnel”“法线_阴影_AO”“纹理采样”“Cubemap/环境映射”“Bloom_Glow / glow”。移除 path tracing、fluid/流体模拟和 volumetric-clouds 误判：`trace()` 是 sphere tracing，`accum` 是接近表面的廉价 glow，不是体积密度积分、流体状态或 Monte Carlo path tracing。

教学定位：它适合放在“实时假玻璃 / 视觉近似材质”节点，用来和 Spectral Path Tracer 这类物理路径追踪玻璃对照。一个讲真实光谱折射，一个讲实时工程里如何用环境映射、Fresnel、bump 和 glow 拼出可信玻璃感。
