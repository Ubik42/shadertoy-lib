# Raymarching - Primitives

```yaml
id: Xds3zN
name: Raymarching - Primitives
author: iq
source_url: https://www.shadertoy.com/view/Xds3zN
local_folder: assets/love-top-1000/001671-Xds3zN-Raymarching_-_Primitives
render_sample: artifacts/render-samples/Xds3zN-Raymarching_-_Primitives.png
deep_status: reviewed_visual_and_code_quality_sdf_reference
```

## 简介

一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。

## 视觉理解

截图是一个灰色棋盘地面上的 SDF 几何陈列柜：球、盒、圆锥、圆柱、胶囊体、马蹄、U 形管、盒框、棱柱、金字塔、八面体等依次排开。每个物体带不同颜色、软阴影和接触阴影。

它不是艺术场景，而是“距离函数库”的可视化展示。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。源码前半部分几乎就是一套 3D SDF 基元函数：

- `sdSphere`
- `sdBox`
- `sdBoxFrame`
- `sdEllipsoid`
- `sdTorus`
- `sdCappedTorus`
- `sdCapsule`
- `sdCone`
- `sdPyramid`
- `sdHorseshoe`
- `sdU`

`map` 把这些对象摆到不同位置，用 `opU` 取最近距离，同时返回材质 id。`raycast` 做 sphere tracing，`calcNormal` 从距离场估算法线，`calcSoftshadow` 和 `calcAO` 增加阴影与环境遮蔽。棋盘地面用了过滤函数，避免远处格子严重闪烁。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照。难度 2，定位：参考样本。

学习说明：

一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。

学习要点：
- 写新 SDF 场景时，可以直接借鉴“距离 + 材质 id”的 map 结构。
- 基元单独写函数，组合时用 union/min 逻辑。
- 软阴影、AO、法线估计和棋盘过滤是 SDF 场景的基础配套。
- 这是很适合作为 AI 学习“几何词汇表”的样本：每个函数都对应一个明确形体。

练习方向：
- 第一阶段建立 primitive 词汇表。分别抽出 `sdSphere`、`sdBox`、`sdCapsule`、`sdTorus`、`sdCone`、`sdCylinder` 等最小示例，单独调位置、尺度、局部坐标和符号方向；每个函数都输出距离热力图、0 等值线和最终渲染。
- 第二阶段理解 signed distance 的符号。把相机切到剖面或用切片平面显示内外区域，观察距离为负、为零、为正时分别代表什么；这能帮助后续理解 subtract、intersect 和 shell。
- 第三阶段对比精确距离和近似距离。把 capsule、capped cone、box frame、ellipsoid 等函数参数推到极端值，观察 sphere tracing 步长、表面穿透、边缘抖动和法线稳定性。
- 第四阶段学习 `vec2(distance, id)` map 协议。用 `opU` 组合小型陈列场景，让距离负责几何最近命中，id 负责材质分派；这套结构是后续所有中大型 SDF 场景的基础。
- 第五阶段加入布尔与平滑组合。对两个 primitive 做 union、subtract、intersect、smooth union，并对比轮廓、法线和材质 id 过渡；不要只记公式，要观察它们如何改变形体语义。
- 第六阶段加入基础渲染骨架。在同一场景上补四面体法线、soft shadow、AO、接触阴影、环境光、specular 和过滤棋盘地面；让 primitive 库从数学图鉴变成可读场景。
- 第七阶段做 bounding 与组织练习。给每组 primitive 加简单空间裁剪或包围体 early-out，记录评估次数和性能变化；复杂 SDF 场景常见瓶颈就是每步评估所有形状。
- 最后把它设为 SDF 学习入口索引：角色、建筑、机械、洞穴、透明物、抽象几何都应能回链到这里，解释它们用到了哪些基础距离词汇和组合规则。

## 其他信息

### 可复用技巧

- 写新 SDF 场景时，可以直接借鉴“距离 + 材质 id”的 `map` 结构。
- 基元单独写函数，组合时用 union/min 逻辑。
- 软阴影、AO、法线估计和棋盘过滤是 SDF 场景的基础配套。
- 这是很适合作为 AI 学习“几何词汇表”的样本：每个函数都对应一个明确形体。

### 局限

- 画面是静态教学陈列，不提供复杂构图或叙事场景。
- SDF 组合主要是并集展示，没有深入演示平滑布尔、形变或材质系统。

### 二次复查记录

这篇是 SDF 学习地图里的“几何词典 + 标准渲染骨架”。它的重点不是最终画面，而是把常用距离函数、raycast、法线、软阴影、AO、材质 id 和地面过滤放在同一个可运行样例中。学习者如果想从零写 SDF 场景，应先理解这篇的结构，再去看更复杂的角色、建筑或有机体。

源码开头的注释说明了一个关键原则：许多 primitive 函数返回的是精确欧氏距离，而不是通过无限体裁切或布尔组合硬拼出来的近似距离。`sdCapsule`、任意方向 `sdCylinder`、`sdCappedCone`、`sdRoundCone`、`sdOctahedron` 等函数都在局部坐标中直接计算到形体表面的距离。精确距离让 sphere tracing 步长更可靠，边缘也更干净。

`map(pos)` 的组织方式也很适合教学。它先把地面 `pos.y` 作为默认结果，再用 `opU` 按最近距离合并对象，并把第二分量作为材质 id。每组物体外面有 `sdBox` bounding check：射线采样点如果不在某组展示区附近，就跳过这一组函数。这个小优化解释了复杂 SDF 场景常用的层级裁剪思路。

渲染骨架比旧摘要里列出的函数更多。`raycast()` 先和地面求交，再用一个大包围盒限制 primitive marching 范围；`calcNormal()` 用四方向 tetrahedral 采样估算法线，并用循环写法避免编译器把 `map()` 展开成过大的代码；`calcSoftshadow()` 和 `calcAO()` 是 SDF 场景常见的近似阴影/遮蔽；地面棋盘通过 `checkersGradBox()` 使用 ray differentials 过滤，避免远处闪烁。

手册中应把它作为后续条目的索引入口：看到 `Snail` 的壳、`ED-209` 的机甲、`Raymarched Hexagonal Truchet` 的管道，都可以回到这里找 primitive 基础。它不是完整艺术作品，但它把“距离函数如何变成可见形体”的最小闭环讲得非常清楚。

### 质量审计记录

本条应作为 SDF/raymarching 学习路线的基础索引，不需要强行归入某个视觉题材。它的价值是把常见 3D 距离函数、`map(pos)` 的“距离 + 材质 id”协议、sphere tracing、法线估计、软阴影、AO 和地面过滤放进同一个最小可读场景。

教学书中应给它高优先级：后续所有 SDF 角色、建筑、机械、透明物、洞穴、管道和抽象几何，都可以回链到这里解释 primitive 词汇。读者先学会 `sdSphere/sdBox/sdCapsule/sdTorus/sdCone` 等函数，再看 `opU` 如何选择最近对象，就能理解大型 SDF 场景的骨架。

它的局限同样要明说：这是几何词典，不是构图范例；它展示的是并列基元和标准着色框架，不深入讲平滑布尔、空间折叠、材质层次或场景叙事。学习任务应是“抽出一个 primitive，改参数、改位置、加材质”，而不是直接复制整幅陈列柜。

授权是 MIT，可作为可复用函数库入口，但工程引用时仍应保留原许可声明和作者信息。
