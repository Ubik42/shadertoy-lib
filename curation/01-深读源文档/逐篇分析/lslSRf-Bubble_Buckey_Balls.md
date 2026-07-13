# Bubble Buckey Balls

```yaml
id: lslSRf
name: Bubble Buckey Balls
author: mplanck
source_url: https://www.shadertoy.com/view/lslSRf
local_folder: assets/love-top-1000/000125-lslSRf-Bubble_Buckey_Balls
thumbnail: assets/love-top-1000/000125-lslSRf-Bubble_Buckey_Balls/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_buckyball_sdf_plausible_shading_deep
```

## 简介

Bubble Buckey Balls 是一个重复 buckyball SDF 场景，亮点在“几何对称构造 + 相对完整的材质光照”。它用黄金比例坐标、球 SDF 和线段 SDF 生成球/杆笼状结构，再通过空间重复制造大量泡泡团；材质层使用 roughness、metallic、Fresnel、GGX-like specular、cubemap 环境采样、AO 和软阴影，让粉紫泡泡具有反射和软糖感。

## 视觉理解

画面是粉紫色透明泡泡质感的 buckyball/分子结构：前景有由球和细杆组成的笼状结构，周围重复漂浮着一团团泡泡球簇，背景为深紫色空间。视觉重点是“软糖/泡泡”材质和环境反射，而不只是几何形状。

这个案例适合学习 SDF 几何和相对完整的微表面光照如何配合：距离场负责球、杆和重复空间，材质系统负责粗糙度、金属度、环境采样、软阴影和 AO。

原始标签包括：distancemarching, buckey, plausibleshading。

原始描述线索：Smells like bubble gum. In need of some optimization...

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，依赖两套 cubemap，用于环境反射和不同粗糙度的环境光。代码不是简单 Lambert，而写了较完整的 BRDF 近似。

- GLSL 行数：609
- GLSL 字节数：18389
- 主要函数名：`buckeyballsobj`, `segmentdf`, `spheredf`, `chamberobj`, `scenedf`, `distmarch`, `calcNormal`, `calcAO`, `calcSoftShadow`, `material`, `integrateDirLight`, `integrateEnvLight`, `shadeSurface`
- 关键技术：SDF sphere/segment、golden ratio buckyball 坐标、空间重复、材质 ID、GGX-like specular、Fresnel、environment lighting、AO/soft shadow

### buckyball 几何

`buckeyballsobj(p, mr)` 用黄金比例相关坐标手写出一组顶点。代码先对位置取 `abs(p)`，利用八象限对称减少显式点数量。球体由 `spheredf(ap - point, mr)` 生成；杆件由 `segmentdf(ap, a, b, br)` 生成。

返回值是 `vec2(distance, materialId)`，球和杆使用不同材质 ID。这样场景不是只知道“离表面多远”，还知道命中的是泡泡球还是连接杆。

### 重复空间和动画半径

`scenedf` 把空间平移后按 6 单位重复：`mod(mp, vec3(6)) - vec3(3)`。每个重复单元中的 buckyball 半径会随时间、y 位置和 cell id 轻微变化，所以画面中球簇像在呼吸。

此外还有一个大 `chamberobj`，本质是包围空间/内壁，让背景不完全空。

### distance marching

`distmarch` 最多 60 步，沿 ray 用 `scenedf` 前进，命中时返回距离和材质 ID。超出最大距离时 material 设为 -1。

普通 SDF 部分并不特殊，特殊的是材质和光照写得比较完整。

### 材质与光照

`material` 给三类表面设置 basecolor、roughness 和 metallic：

- 球：粉色、高 metallic、半粗糙。
- chamber：黑色粗糙背景。
- bond：深色细杆，粗糙度低。

`integrateDirLight` 使用微表面结构：diffuse、GGX-like D、Schlick Fresnel、Smith-like G，并乘软阴影。环境光通过反射方向采样 cubemap，并按 roughness 混合两套环境图。AO 抑制缝隙和内侧亮度。

这就是它“plausible shading”的核心：几何可能是幻想泡泡，但光照组织接近 PBR 思路。

### 教学拆解

1. 先用 `vec2(distance, materialId)` 返回距离和材质。
2. 用对称性减少 buckyball 顶点和杆件的显式数量。
3. 用 sphere SDF 做节点，用 segment SDF 做连接杆。
4. 用 mod 重复空间，并让每个 cell 有轻微动画差异。
5. 为不同材质设置 roughness/metallic/basecolor。
6. 用环境 cubemap、Fresnel、AO 和软阴影提升可信度。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

Bubble Buckey Balls 是一个重复 buckyball SDF 场景，亮点在“几何对称构造 + 相对完整的材质光照”。它用黄金比例坐标、球 SDF 和线段 SDF 生成球/杆笼状结构，再通过空间重复制造大量泡泡团；材质层使用 roughness、metallic、Fresnel、GGX-like specular、cubemap 环境采样、AO 和软阴影，让粉紫泡泡具有反射和软糖感。

学习要点：
- 对称结构优先用 abs(p) 折到一个象限，减少代码量。
- 复杂 SDF 场景应尽早引入 material ID。
- 分子、网格、骨架类形体可由 sphere + segment 组合。
- fantasy 材质也可以借用 PBR 的 roughness/metallic/Fresnel 组织方式。

练习方向：
- 第一阶段只做 buckyball 几何骨架。让 `buckeyballsobj()` 先只返回节点球，用 `abs(p)` 折叠对称空间，减少需要显式写出的点数量。把黄金比例相关点、折叠后的坐标和节点球距离分别可视化，理解对称结构如何降低代码复杂度。
- 第二阶段加入连接杆。用 `segmentdf()` 在节点之间生成 bond，并让距离函数返回 `vec2(distance, materialId)`，区分球节点、连接杆和背景 chamber。建议用材质 ID 调试色先确认杆不会抢节点、节点不会被 smooth 合并吞掉，再进入 PBR-like 着色。
- 第三阶段把单个 buckyball 放入重复空间。`scenedf()` 中加入 6 单位 cell repeat，再让每个 cell 的半径、位置或相位随时间和 cell id 轻微变化，观察泡泡团簇的呼吸感。这里要检查重复边界是否出现突然跳变。
- 第四阶段按 material id 建立材质。为节点、bond、chamber 分别设置 basecolor、roughness、metallic 和 specular 权重，然后逐步打开 GGX-like specular、Schlick Fresnel、Smith-like 几何项、AO 和 soft shadow。每层都用开关对比，看“泡泡感”如何由反射和高光堆出来。
- 第五阶段练习环境反射。准备两套 cubemap 或环境颜色，按 roughness 混合采样，比较光滑节点、粗糙杆件和黑色 chamber 对环境的响应差异。再把它和真正多层折射泡泡对比，记录本例的透明感主要来自 Fresnel/metallic/环境反射，不是物理折射。
- 最后把“距离 + 材质 ID”作为复杂 SDF shading 的核心模式写进笔记。这个结构可迁移到分子模型、晶格网格、骨架灯带、泡泡团簇和科幻装置；如果要扩展成数据驱动拓扑，应把手写黄金比例点替换成可遍历的节点/边列表。

### 学习拆解与前端展示补充

- 学习入口应是“分子骨架 SDF + material-id plausible shading”。这篇不是真折射泡泡，而是 sphere 节点、segment 杆、重复空间和 Fresnel/环境反射共同制造粉紫泡泡感。
- 前端应提供几何/材质双检查器：节点球、连接杆、buckyball 对称折叠、重复 cell、material id、roughness、metallic、Fresnel、cubemap specular、AO、soft shadow 和最终图。
- 调试图建议包括黄金比例点位、`abs(p)` 折叠坐标、segment distance、cell id、半径动画、matID 调试色、dir light、env light、roughness 混合 cubemap 和真正透明折射对照。
- 可交互参数建议包括节点半径、杆半径、repeat 尺寸、cell 呼吸强度、球/杆材质参数、Fresnel、roughness、AO、softshadow 和 cubemap 切换。应提供“关闭环境反射后泡泡感消失”的对照。
- 前端展示建议：详情页做“骨架几何 / 泡泡材质”两栏，左栏显示 buckyball 拓扑和材质 ID，右栏逐层打开 GGX-like specular、Fresnel 和环境采样，强调距离场返回材质 ID 的价值。

## 其他信息

### 可复用技巧

- 对称结构优先用 `abs(p)` 折到一个象限，减少代码量。
- 复杂 SDF 场景应尽早引入 material ID。
- 分子、网格、骨架类形体可由 sphere + segment 组合。
- fantasy 材质也可以借用 PBR 的 roughness/metallic/Fresnel 组织方式。
- 重复空间加每格轻微半径变化，能快速制造群体动画。

### 局限

- 作者也指出需要优化；几何和光照都偏重，移动端压力较大。
- buckyball 点和杆是手写坐标，换拓扑不方便。
- 透明泡泡感主要来自颜色和环境反射，不是真正多层折射。
- 依赖 cubemap 输入，环境资源会显著影响最终材质观感。

### 二次复查记录

### 学习定位

这个 shader 应该放在“分子骨架 SDF / 材质 ID 与 plausible shading”这一类。它的几何是 sphere node 加 segment bond 的 buckyball 结构，真正让画面成立的是材质系统：roughness、metallic、Fresnel、环境采样、AO 和软阴影。

### 源码确认

`buckeyballsobj(p,mr)` 使用 `abs(p)` 折叠对称空间，再用一组黄金比例相关点构造球节点和连接杆。球由 `spheredf`，杆由 `segmentdf`，返回 `vec2(distance, materialId)`。`scenedf` 把空间按 6 单位 repeat，每个 cell 的半径会随时间、y 位置和 cell id 轻微变化，再与 `chamberobj` 合并。

`distmarch` 最多 60 步，命中后根据 material id 调 `material`。球体材质是粉色、高 metallic、半粗糙；chamber 是黑色粗糙背景；bond 是深色低粗糙细杆。`integrateDirLight` 使用 GGX-like specular、Schlick Fresnel 和 Smith-like 几何项，并乘软阴影；`integrateEnvLight` 按 roughness 混合两套 cubemap。`shadeSurface` 再叠 AO 和环境光。

### 和相邻案例的区别

它和纯 buckyball 几何示例不同，重点是 material id 驱动 shading；和真正透明泡泡不同，它没有多层折射，泡泡感主要来自粉色 basecolor、metallic/Fresnel 和 cubemap 反射。

### 学习建议

读它时先只看 `buckeyballsobj` 的 sphere/segment 组合，再看 `material` 和 `shadeSurface`。复用时可以把“节点球 + 连接杆 + material id”作为分子、网格、骨架类 SDF 模板，把当前手写坐标替换成数据驱动结构。

### 质量审计记录

审计结论：这是 sphere-node + segment-bond 的 buckyball SDF 与 plausible shading 案例，应放在 material.reflection-refraction-fresnel / material-id-driven plausible shading 节点。几何本身是分子骨架，真正的学习价值在 material id、roughness/metallic/Fresnel、环境光和 AO/soft shadow 共同塑造泡泡感。

教学拆解应先讲几何：`buckeyballsobj()` 用 `abs(p)` 折叠对称空间，黄金比例相关点生成节点球，`segmentdf` 生成连接杆，并返回 `vec2(distance, materialId)`；`scenedf()` 用 `mod` 重复空间，让每个 cell 的半径随时间和 cell id 微变。再讲材质：`material()` 按 id 设置 basecolor/roughness/metallic，`integrateDirLight()` 用 GGX-like specular、Schlick Fresnel 和几何项，`integrateEnvLight()` 按 roughness 混合两套 cubemap，最后叠 AO 和软阴影。

质量边界：透明泡泡感主要来自反射和材质参数，不是真正多层折射；手写 buckyball 拓扑也不易扩展。手册中应把“距离 + 材质 id”作为复杂 SDF shading 的关键模式。
