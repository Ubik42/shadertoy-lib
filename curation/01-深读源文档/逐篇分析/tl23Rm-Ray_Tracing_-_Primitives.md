# Ray Tracing - Primitives

```yaml
id: tl23Rm
name: Ray Tracing - Primitives
author: reinder
source_url: https://www.shadertoy.com/view/tl23Rm
local_folder: assets/love-top-1000/000218-tl23Rm-Ray_Tracing_-_Primitives
render_sample: artifacts/render-samples/tl23Rm-Ray_Tracing_-_Primitives.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示这些函数在真实 ray tracing 流程中的用法。

## 视觉理解

截图是一张路径追踪式的 primitive 陈列场：棋盘地面上放着球、盒子、圆柱、圆锥、胶囊、环面、透明形体、四面体和若干高阶曲面。景深、反射、折射和逐帧噪点说明它不是简单 raster 展示，而是用 ray tracer 去验证这些相交函数。

## 代码理解与教学拆解

### 当前代码阅读

Common tab 是核心资产，收集了 ray-primitive intersection 例程：plane、sphere、box、capped cylinder、torus、capsule、capped cone、ellipsoid、rounded cone、triangle、sphere4、Goursat、rounded box 等。每个函数接收 ray origin/direction、距离范围和 normal 输出，返回区间内最近命中距离，未命中返回 `MAX_DIST`。

Buffer A 用这些函数搭场景。`worldhit` 逐个调用 intersection 并用 `opU` 保留最近物体，同时写 material id。`render` 最多追踪 12 段路径，按 Lambertian、metal、dielectric 三类材质选择漫反射、粗糙反射或折射，并使用随机采样、Fresnel、DOF 和逐帧累积。Image pass 只是把 buffer 的累计颜色除以样本数并做 tone mapping。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。

学习说明：

一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示这些函数在真实 ray tracing 流程中的用法。

学习要点：
- Common tab 是几何相交参考库，核心价值在统一函数签名、t 区间处理、normal 输出和未命中约定。
- 解析求交和 SDF marching 是两条路线：前者直接求精确交点和法线，后者擅长布尔、变形和程序雕刻。
- `worldhit` 枚举 primitive intersector，并用 `opU` 保留最近命中和 material id，形成最小场景组织协议。
- Buffer A 的 path tracer 用 Lambertian、metal、dielectric、Fresnel、DOF 和逐帧累积检验相交函数质量。
- 法线方向、内外侧、有效距离区间和折射场景最容易暴露 intersector 边界错误。

练习方向：
- 先为 sphere 和 plane 写统一接口：输入 `ro/rd/tMin/tMax`，输出是否命中、最近 `t`、normal 和 primitive id，保证后续所有解析体都能接入同一条 ray tracing 管线。
- 逐个增加 box、capped cylinder、capsule、cone、torus 或 triangle，每加一个就做单物体 normal、t 区间、内外侧、背面命中调试图，不急着放进复杂场景。
- 写 `worldhit` 最近命中选择、`opU` 合并和 material id 输出，搭一个 primitive 陈列柜，用颜色直接显示 id，确认遮挡关系和最近交点选择没有被后加入的物体破坏。
- 接入简化 path tracer：漫反射、金属反射、玻璃折射各一个材质，再加 Fresnel、Russian roulette、DOF 和帧累积，专门观察玻璃物体边界、法线翻转和自相交偏移。
- 做 SDF 对照。用相同 sphere/box/capsule 场景各写一个 SDF raymarch 版本，对比解析求交和 SDF 在精度、布尔组合、变形、软阴影和代码组织上的差异。这个对照能明确两条技术路线各自适用场景。
- 为每个 primitive 写一个“最容易错的测试角度”，记录 grazing ray、inside ray、tMin/tMax 裁剪、normal 方向四类边界案例。玻璃折射和内外侧 normal 是最容易暴露 intersector bug 的地方。
- 把这篇当作解析几何 reference library 学习。迁移时保留 MIT 与来源说明，并为每个 primitive 建单元测试，不能只凭展示场景看起来正常就认为函数可靠。

## 其他信息

### 可复用技巧

- 这种条目应当归为“几何相交参考库”，训练价值在函数签名和边界处理。
- 解析相交和 SDF march 是两条不同路线，前者能给出精确距离和法线。
- 用 path tracer 可视化基础函数，比单独画法线/距离更容易暴露错误。

### 局限

- 源码标注 MIT License，并注明大量例程来自 Inigo Quilez 的 intersectors 文章。
- 截图只是一帧累计结果，长时间运行会更干净。

### 二次复查记录

这是解析几何相交路线的关键参考，不应和普通 SDF raymarch 展示混在一起。SDF 的思路是反复沿距离场推进，优点是组合和变形方便；这里的解析 ray tracing 则直接求射线与 primitive 的第一个交点，优点是命中距离精确、法线明确、步数不随距离场细节增加。对学习者来说，它适合放在“几何求交库”和“路径追踪基础”之间。

Common tab 是真正的知识资产。每个 intersector 都遵循类似接口：输入 ray origin、ray direction、有效距离区间和 normal 输出；命中就返回区间内最近距离，未命中返回 `MAX_DIST`。这套签名让 `worldhit()` 可以像搭积木一样枚举 plane、box、sphere、cylinder、torus、capsule、cone、rounded box、ellipsoid、triangle mesh、Goursat、sphere4 等对象，再用 `opU()` 保留当前最近命中并记录 material id。它不是 CSG 建模系统，但已经具备“统一命中协议”的函数库形态。

Buffer A 的 path tracer 让这些相交函数接受更真实的检验。`render()` 每次命中后根据 material id 生成 Lambertian、metal、dielectric 三类材质，分别走半球漫反射、粗糙反射或折射/Fresnel 分支；没有命中时返回天空色。主函数还加入抗锯齿、景深、焦平面缓存、鼠标改变视角后的累积重置。这说明 primitive intersector 的质量不能只看是否画出轮廓，还要看法线、内外侧判断、t 范围和折射时的 normal 翻转是否经得住多 bounce 采样。

它的独特亮点是把“公式级几何”放进了完整渲染闭环：求交、最近命中选择、材质分派、随机采样、逐帧累积和 tone mapping 都在同一个可运行 shader 里。迁移到别的项目时，可以先把 Common tab 当参考库，用单物体测试验证每个 intersector，再接入自己的场景组织和材质系统；如果目标是高度变形、布尔混合或程序雕刻，则仍然需要 SDF 或 mesh 方案配合。

### 质量审计记录

审计结论：这篇应归入 analytic ray-primitive intersectors / reference library / MIT path-traced validation scene。它不是 SDF primitives 展示，而是解析求交函数库加 path tracer 验证场景。

教学手册中建议把 Common tab 当核心资产：每个 `iSphere/iBox/iTorus/iCapsule/iCone/...` 都接受 ray、距离区间和 normal 输出，未命中返回 `MAX_DIST`；Buffer A 的 `worldhit` 用 `opU` 统一最近命中和 material id，再交给 `render` 做 Lambertian、metal、dielectric、Fresnel、DOF 和逐帧累积。它很适合放在“解析求交 vs SDF marching”的对照章节。

质量边界：源码明确 MIT License，并说明大量例程来自 Inigo Quilez intersectors。可作为可复用参考库，但迁移时应为每个 primitive 建单元测试，特别是内外侧 normal、t 区间和折射场景。
