# Annotated Ray Tracing

```yaml
id: 4ljGRd
name: Annotated Ray Tracing
author: Polytonic
source_url: https://www.shadertoy.com/view/4ljGRd
local_folder: assets/love-top-1000/000147-4ljGRd-Annotated_Ray_Tracing
thumbnail: assets/love-top-1000/000147-4ljGRd-Annotated_Ray_Tracing/thumbnail.jpg
render_sample: artifacts/render-samples/4ljGRd-Annotated_Ray_Tracing.png
deep_status: reviewed_visual_and_code_ray_tracing_tutorial
```

## 简介

带大量注释的基础 ray tracing 教学 shader。它用 sphere/plane intersection、shadow ray、镜面反射 bounce、diffuse/specular 材质和 epsilon 偏移构建三球一地面的教学场景，适合作为实时 ray tracer 入门代码。

## 视觉理解

本地截图是一个基础 ray tracing 教学场景：灰色地面上有三个球体，分别是洋红小球、蓝色大球和白色小球；地面有镜面反射，球体投下硬阴影，背景是浅灰蓝色。画面构成简单，但反射、阴影、specular 和 diffuse 的差异很清楚，适合做入门教学。

原始描述指向一篇 annotated realtime raytracing 博文，源码本身也包含大量英文讲解注释。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass 的基础 ray tracer，不是 Monte Carlo path tracer。代码用显式 `struct` 定义 ray、light、material、intersection、sphere 和 plane，然后手写 sphere/plane intersection 与多次镜面反射。

关键路径：

- `struct Ray`、`Light`、`Material`、`Intersect`、`Sphere`、`Plane` 把教学概念拆得很清楚，适合初学者阅读。
- `intersect(Ray, Sphere)` 使用 ray-sphere 求交，返回距离、法线和材质；`intersect(Ray, Plane)` 使用 ray-plane 求交。
- `trace(ray)` 构造 3 个球和 1 个平面，按距离选择最近命中。球体位置会随 `iTime` 轻微运动。
- `radiance(ray)` 最多循环 `max_bounces` 次；每次命中后先计算 shadow ray，如果到光源方向无遮挡就加 diffuse 光照。
- 材质的 `specular` 决定 `mask` 保留多少反射能量，之后用 `reflect(ray.direction, hit.normal)` 生成下一条镜面反射 ray。
- miss 时返回 ambient 和一个硬编码 spotlight 高光，最后在 `mainImage()` 里做曝光和 gamma。

这个样本适合学习“ray tracing 基础数据结构与控制流”，比复杂 path tracer 更适合解释 intersection、shadow ray、reflection bounce 和 self-intersection epsilon。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

### 教学拆解建议

- 把它和 `Basic Montecarlo`、`GLSL smallpt`、`Path Tracing (Disney BSDF)` 组成 ray tracing 学习阶梯。
- 抽出最小 “sphere + plane + shadow ray + reflection” 教程模板。
- 在知识库里给它标注为“教学结构优先”。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：法线、阴影、AO 与基础光照。难度 2，定位：教程样本。

学习说明：

带大量注释的基础 ray tracing 教学 shader。它用 sphere/plane intersection、shadow ray、镜面反射 bounce、diffuse/specular 材质和 epsilon 偏移构建三球一地面的教学场景，适合作为实时 ray tracer 入门代码。

学习要点：
- 把 Ray、Material、Intersect、primitive 分成结构体，有助于把 ray tracing 教程写清楚。
- shadow ray 是最小直接光照遮挡模型：从命中点沿光源方向再 trace 一次即可。
- 镜面反射可先用固定 bounce 循环实现，再逐步扩展到随机采样 path tracing。
- 每次生成新 ray 时用 epsilon 沿方向挪开，能避免 self-intersection 黑斑。

练习方向：
- 第一阶段照着概念建结构体。定义 `Ray`、`Light`、`Material`、`Intersect`、`Sphere`、`Plane`，并给每个字段写一行用途说明。这个练习的重点是让“射线、命中、材质、几何”在代码里有稳定位置，先建立 deterministic ray tracer 的骨架。
- 第二阶段实现解析求交。先只做 sphere intersection，显示命中距离、法线和 hit/miss；再加入 plane，检查最近命中选择和负距离过滤。建议提供 normal 色、材质 id 色、t 值灰度三个调试模式，避免把求交错误藏到光照里。
- 第三阶段加入最小直接光照。命中点沿光源方向发一条 shadow ray，返回是否被遮挡，再叠加 Lambert diffuse 和一个简单 specular。专门调试 epsilon 偏移：过小会 self-intersection 黑斑，过大会让接触阴影漂浮。
- 第四阶段加入固定 bounce 镜面反射。用 `reflect` 生成下一条 ray，用 `mask` 或 throughput 逐跳衰减能量，分别测试 0/1/2/3 bounce 的画面差异。这里要强调它仍是确定性反射，不是随机 path tracing。
- 第五阶段把材质拆成几类：漫反射、镜面、混合材质、纯色地面。通过同一组球体测试不同材质，观察 shadow ray、反射 ray 和直接光如何共同形成画面，而不是把“材质”只理解成一个颜色。
- 第六阶段补完展示层：miss 背景、spotlight 高光、曝光、gamma、轻微暗角。最后把这个样本和 Monte Carlo/path tracing 案例放成递进关系：本例负责解析求交、阴影和固定反射，后续再引入随机采样、BRDF 和全局光。
- 增加 ray-control-flow inspector。显示当前 ray、sphere/plane 求交候选、最近命中、normal、material、shadow ray、reflection ray 和 bounce 序号。
- 做解析求交调试。分别输出 sphere hit/miss、plane hit/miss、t 值灰度、normal 色、material id 色和 epsilon 偏移后的新 ray origin。
- 建光照/反射分层面板。并排展示 diffuse、specular、shadow、reflection contribution、miss background、exposure/gamma 和最终色。
- 做学习阶梯对照。把 deterministic ray tracing、Monte Carlo、smallpt path tracing、MIS path tracing 的差异列成表，说明这篇负责入门控制流。
- 前端展示建议：提供 ray-bounce stepper、primitive-intersection debugger、shadow-ray visibility view、reflection-throughput timeline、material-lighting split 和“确定性 ray tracer 入门非 path tracing/GI”提示。

## 其他信息

### 可复用技巧

- 把 `Ray`、`Material`、`Intersect`、primitive 分成结构体，有助于把 ray tracing 教程写清楚。
- shadow ray 是最小直接光照遮挡模型：从命中点沿光源方向再 trace 一次即可。
- 镜面反射可先用固定 bounce 循环实现，再逐步扩展到随机采样 path tracing。
- 每次生成新 ray 时用 epsilon 沿方向挪开，能避免 self-intersection 黑斑。

### 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面或博文确认授权。
- 这是确定性 ray tracing，不含真实全局光、随机积分、BRDF 采样或降噪。
- 几何只覆盖 sphere 和 plane，材质也只有简单 diffuse/specular 混合。
- 画面反射和阴影适合教学，不适合作为高质量渲染参考。

### 二次复查记录

这篇应作为“ray tracing 入门控制流”的标准案例。它的画面很简单，但代码结构非常适合教学：Ray、Material、Intersect、Sphere、Plane 都用结构体表达，`trace` 只负责找最近交点，`radiance` 负责光照、shadow ray 和反射 bounce。这种分层比很多短小 ray tracer 更适合初学者。

核心学习顺序应该是：先看 sphere/plane intersection，理解命中距离和法线；再看 shadow ray，理解为什么从命中点沿光源方向再 trace 一次能得到硬阴影；最后看 `reflect` 和固定 bounce loop，理解镜面反射如何递归地“继续追光线”。它不是 path tracing，也没有随机采样，因此更像 deterministic ray tracer 课。

它的独特价值是注释密度高、概念名清晰。手册里可以把它作为 raymarch/SDF 之外的另一条基础线：解析求交、显式 primitive、shadow ray、reflection bounce。

### 质量审计记录

审计结论：这是带高密度注释的确定性 ray tracing 入门案例，源码没有明确统一许可证。它应作为 ray tracing 学习阶梯的起点，用来讲解析求交、shadow ray 和固定镜面 bounce，而不是 path tracing。

教学拆解应按控制流走：`Ray/Material/Intersect/Sphere/Plane` 建立概念结构，`trace` 在 sphere/plane 中找最近命中，`radiance` 对命中点发 shadow ray 判断硬阴影，再用 diffuse/specular 和 `reflect` 生成下一条镜面反射 ray。每次 ray origin 的 epsilon 偏移也应作为 self-intersection 基础知识讲。

质量边界：没有随机积分、GI、BRDF 采样或复杂几何；反射和阴影服务教学清晰度。手册中应把它与 Monte Carlo、小型 path tracer、Disney BSDF 样本串成递进路线。
