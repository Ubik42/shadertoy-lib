# 2d signed distance functions

```yaml
id: 4dfXDn
name: 2d signed distance functions
author: Maarten
source_url: https://www.shadertoy.com/view/4dfXDn
local_folder: assets/love-top-1000/000440-4dfXDn-2d_signed_distance_functions
render_sample: artifacts/render-samples/4dfXDn-2d_signed_distance_functions.png
deep_status: reviewed_visual_and_code_2d_sdf_soft_shadow_playground_quality
```

## 简介

一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。

## 视觉理解

截图是一张 2D SDF playground：灰色背景上摆着圆、盒子、圆角盒、线段、三角形、布尔组合形状，橙色填充带黑边，并有多个光源投下软阴影。它不是单一作品，而是距离函数和 2D 光照实验台。

## 代码理解与教学拆解

### 当前代码阅读

代码分得很清楚：先定义 smooth merge、union、subtract、intersect 等组合函数，再定义圆、三角、半圆、盒、线段等距离函数。`sceneDist` 把多个形状组合成测试场景，`sceneSmooth` 对周围采样做粗糙平滑，用于 AO。

`shadow` 是 2D cone marching：从像素向光源方向推进，用距离场估计遮挡和半影。`drawLight` 结合光源距离衰减、软阴影和光源实体圆。主函数先画背景/grid/AO，再叠加三盏光，最后根据距离场填充橙色物体。

### 教学拆解建议

- 可抽一页 2D SDF 组合表：union/subtract/intersect/smooth merge。
- 可为 `shadow()` 画出 cone marching 示意。
- 前端源码重点跳转 `sceneDist()`、`shadow()`、`drawLight()`。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照。难度 2，定位：教程样本。

学习说明：

一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。

学习要点：
- 2D SDF 的价值在统一表示：圆、盒、线段、三角形都返回 signed distance，布尔组合只需要操作距离值。
- 同一个 `sceneDist` 可以同时服务填充、边框、AO、软阴影和光源遮挡，这是它比普通 mask 集合更适合作基础库的原因。
- `shadow()` 从像素朝光源 cone marching，用距离场作为安全步长并估计半影宽度，不需要阴影贴图。
- `sceneSmooth()` 周围采样距离可近似 2D AO，让扁平图标或小游戏物件有接触暗部和厚度感。
- 它是 playground 不是单一作品，学习重点应是函数库、组合表和调试视图，而不是最终画面美术。

练习方向：
- 第一阶段建最小 2D SDF 形状库。实现 circle、box、rounded box、segment、triangle，每个函数都画距离热力图、0 等值线、抗锯齿填充和描边；先让 signed distance 的数值可见。
- 第二阶段实现基础组合。写 union、subtract、intersect、smooth merge 四类操作，并用同一组形状做组合对照；观察距离值如何决定填充区域、边框区域和形状接触关系。
- 第三阶段让 `sceneDist` 多处复用。把组合后的场同时用于填充、描边、内阴影、调试网格、鼠标拾取和碰撞提示；理解 2D SDF 比一堆 bitmap mask 更适合作为 UI/小游戏基础库。
- 第四阶段实现 cone-marched soft shadow。从像素朝光源方向前进，用距离场作为安全步长，并用 `sd/dt` 估计遮挡锥宽度；逐步调试步数、半影半径、提前遮挡条件和硬/软阴影过渡。
- 第五阶段加入简化 AO。围绕像素多方向采样距离，观察凹角、接触边和形状重叠处如何变暗；再把 AO 与三盏动态光合成，形成有厚度感的扁平图形。
- 第六阶段做响应式 UI 测试。把同一组 SDF primitive 迁移到按钮、图标、进度环或小游戏物体上，检查不同分辨率、坐标归一化、线宽、阴影步数和触摸区域是否稳定。
- 第七阶段记录性能边界。soft shadow 每个像素要 march，多光源会放大成本；测试单光、多光、移动光、复杂 sceneDist 下的帧率，决定 UI 中哪些元素适合动态阴影。
- 最后把它作为 2D 图形基础章节：坐标、smoothstep、SDF 形状、布尔组合、阴影/AO、UI/小游戏迁移依次学习，比直接做复杂插画更稳。

- 增加 2D SDF 形状库面板。显示 circle、box、rounded box、segment、triangle 的 signed distance 热力图、0 等值线、填充、描边和抗锯齿结果。
- 做布尔组合调试。分别展示 union、subtract、intersect、smooth merge 的距离值变化、接触区域、边界过渡和同一 `sceneDist` 的复用路径。
- 建 cone shadow stepper。沿像素到光源方向显示每步位置、`sceneDist`、安全步长、遮挡半影估计、提前终止和软/硬阴影对照。
- 做 2D AO/灯光拆层。显示 `sceneSmooth` 周围采样、AO、三盏光贡献、光源实体、背景 grid、橙色填充和最终 playground。
- 前端展示建议：提供 SDF primitive library cards、boolean-composition explorer、cone-marched shadow visualizer、AO/light layer toggles、performance step-count table 和“2D SDF 基础实验台非单一美术作品”提示。

## 其他信息

### 可复用技巧

- 2D soft shadow 可以用距离场沿光线 cone marching，不需要贴图阴影。
- 同一个 `sceneDist` 可同时服务填充、边框、AO 和阴影。
- 形状库和组合函数非常适合作为知识库基础条目。

### 局限

- 这是 playground，视觉目标不是单一完整作品。
- 像素坐标写死较多，响应式构图需要改造。
- 软阴影步数固定，复杂场景会有性能和精度取舍。

### 二次复查记录

这篇适合放在“2D SDF 基础库 / UI 与小游戏光照”的章节。它不是一个完整美术作品，而是把 2D 距离函数从形状、布尔组合、mask、AO 到软阴影完整串了一遍，是理解后面 2D 图案、文字、图标和小游戏 shader 的基础样本。

结构上先定义形状和组合，再定义场景。`circleDist()`、盒子、圆角盒、线段、三角形等函数返回 signed distance；`union`、`subtract`、`intersect`、`smoothMerge` 等函数只操作距离值。`sceneDist(p)` 把这些基本件摆成 playground，所以同一份距离场可以被后面的填充、边框、AO 和阴影反复使用。

`shadow()` 是教学重点。它从当前像素朝光源方向推进，每步查询 `sceneDist(p + dir*dt)`，用距离与前进距离的比例估计 cone shadow 的半影宽度。遇到 `sd < -radius` 时可以提前判定完全遮挡。这个算法说明 2D soft shadow 不一定需要阴影贴图，距离场本身就能给出安全步长和遮挡信息。

`sceneSmooth()` 和 AO 说明另一个复用点：对当前点周围若干方向采样距离，可以估计凹陷和接触暗部。虽然这个 AO 很粗糙，但对于 2D UI、图标、卡牌、小游戏物件，足以提供“贴地”和“有厚度”的感觉。

手册中应把它放在 `GLSL 2D Tutorials` 之后。前者讲坐标、mask 和 smoothstep；本篇则进入“距离函数统一表示形状”的阶段，并为后续 `Voronoi - distances`、Truchet、文字系统和 2D 游戏条目打基础。

### 质量审计记录

这篇应归到“2D SDF 基础库 / 软阴影 playground”。它不是单个完成作品，而是一张把基础形状、布尔组合、mask、AO 和动态光源串起来的教学实验台。对于学习路径来说，它应承接坐标与 `smoothstep`，再引出 2D 游戏、UI 图形、图标和文字效果。

源码分层很适合教学：先是 `smoothMerge()`、`merge()`、`substract()`、`intersect()` 等距离组合函数；然后是 `circleDist()`、`boxDist()`、`lineDist()`、`triangleDist()` 等形状函数；`sceneDist()` 把这些形状摆成 playground；同一个距离场再被填充、内描边、AO、灯光和阴影复用。

`shadow()` 是核心技术点。它从像素到光源方向 cone marching，使用 `sceneDist(p + dir*dt)` 推进，并用 `sd/dt` 估计遮挡锥宽度；`drawLight()` 再结合距离衰减、软阴影和光源圆形实体。源码没有明确标准许可证声明，知识库中可学习算法分层和 2D 光照组织方式，复用代码时应谨慎处理来源。
