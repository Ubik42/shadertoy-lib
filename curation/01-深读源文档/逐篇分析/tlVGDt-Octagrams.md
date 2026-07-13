# Octagrams

```yaml
id: tlVGDt
name: Octagrams
author: whisky_shusuky
source_url: https://www.shadertoy.com/view/tlVGDt
local_folder: assets/love-top-1000/000535-tlVGDt-Octagrams
render_sample: artifacts/render-samples/tlVGDt-Octagrams.png
deep_status: reviewed_visual_and_code_periodic_sdf_glow_octagram_quality
```

## 简介

一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow raymarch。

## 视觉理解

本地截图可信。画面是蓝紫色发光的对称八角/星形晶体阵列，像阿拉伯纹样与体积发光方块混合。中心有同心星形，四周由重复的方块/八角结构延展。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无输入，代码很短。`box` 用 `sdBox` 生成扁平方盒，并在局部坐标里旋转/缩放；`box_set` 把同一盒子向上下左右和中心重复，随 `sin(gTime*0.4)` 改变位置和缩放；`map` 返回这个组合距离。

主函数沿 z 方向前进，空间用 `mod(pos-2.,4.)-2.` 重复成周期 cell。raymarch 中不只找命中，而是把 `exp(-d*23.)` 累加到 `ac`，因此图像是发光体积/距离场密度，而不是硬表面。

### 教学拆解建议

- 和 `fractal pyramid` 共用“非表面式 raymarch”术语。
- 可补一个 `mod` 周期 cell 的教学示意。
- 前端源码重点跳到 `box_set()` 和主循环的 `ac += exp(-d*23.)`。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线。难度 3，定位：核心样本。

学习说明：

一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow raymarch。

学习要点：
- 复杂 octagram 纹样只来自一个扁平 `sdBox`、局部旋转/缩放和 `box_set` 的中心/四向重复，几何积木非常少。
- `mod(pos-2.,4.)-2.` 把世界折回周期 cell，相机沿 z 走时会穿过无限重复的局部纹样。
- 主循环不等到表面命中，而是用 `ac += exp(-d*23.)` 把距离场当作发光密度累积。
- `sin(gTime*.4)` 改变 cell 内 offset/scale，让图案呼吸展开；动画发生在局部图案，不必移动大场景。
- 它适合学习“周期 cell + 局部 SDF 组合 + 非表面 glow”路线，而不是材质、阴影或真实体积光。

练习方向：
- 第一阶段只做局部图案。用一个扁平 box SDF 画出中心方块，再把同一个 box 复制到上下左右形成 `box_set`，输出每个 box 分支的距离调试色。学习重点是确认复杂纹样可以先由非常少的 SDF 基元搭出来，而不是一开始就写分形。
- 第二阶段加入旋转组合。把局部坐标旋转 45 度并叠加第二组 box，观察方块如何形成 octagram/arabesque 轮廓；随后改变缩放、offset 和 box 厚度，记录八角星从稀疏线框到密集晶格的过渡。这个阶段要把“局部坐标变换”作为主要概念。
- 第三阶段把局部图案放入周期空间。用 `mod(pos-2.,4.)-2.` 或等价形式把世界坐标折回固定 cell，比较单个图案、二维平铺和沿 z 方向无限重复的视觉差异。建议把 cell 边界画出来，帮助理解相机前进时为什么会穿过一串相似图案。
- 第四阶段改变 raymarch 的解释方式。不要等待真正表面命中，而是把距离场转成 `exp(-distance*k)` 的发光密度沿射线累积。比较 surface hit、线性密度、指数密度三种版本，观察同一个 SDF 如何从硬几何变成蓝紫色体积晶格。
- 第五阶段加入动画。用时间改变 cell 内 offset、scale 或旋转角，而不是直接移动整个大场景；再和相机 z 向推进组合，分辨“图案自身呼吸”和“镜头穿越空间”两种动效来源。
- 最后把它归档为周期 cell + 局部 SDF 组合 + 非表面 glow 累积。复用时适合做抽象能量纹样、程序屏保、隧道背景和发光几何练习，不要按真实材质、阴影、物理体积光或复杂分形来学习。
- 增加局部 SDF 图案树。展示单个扁平 box、四向复制、中心盒、旋转组、max/union 组合和最终 `box_set` 距离场。
- 做周期 cell viewer。世界坐标、`mod(pos-2.,4.)-2.` 折回坐标、cell 边界、相机 z 向穿越路径和重复单元 id 可视化。
- 建 glow 累积对照。surface hit、线性密度、`exp(-d*k)` 指数密度、不同 k 值和累计 `ac` 曲线并排。
- 做动画来源拆分。仅 offset/scale 呼吸、仅相机推进、二者叠加三版对比，说明图案动画发生在局部 cell。
- 前端展示建议：提供 SDF-pattern tree、periodic-cell viewer、glow-density accumulation graph、animation-source compare、distance-k slider 和“距离场发光非硬表面材质”提示。

## 其他信息

### 可复用技巧

- SDF box 经过旋转、重复和对称排列，可以形成复杂纹样。
- `mod` 周期空间非常适合走廊/花纹/晶格。
- 距离指数累积能让硬几何变成发光体。
- 动画可通过改变重复单元内的 scale/offset，而不是移动相机。

### 局限

- 没有材质、阴影或真实表面光照。
- 结构语义抽象，主要用于纹样/视觉氛围。
- 距离估计和 alpha 不追求物理准确。

### 二次复查记录

这篇适合放在“周期空间 / SDF 图案发光”的入门案例。它用的是非常少的几何积木：一个 `sdBox()`，一个把盒子上下左右和中心重复的 `box_set()`，再加上 `mod()` 周期空间。最终画面像复杂八角纹样，但结构上并不复杂。

`box()` 先把局部坐标缩放，再用 `sdBox(pos, vec3(.4,.4,.1))` 得到扁平方盒距离；后续局部旋转、缩放和符号反转把它变成一个可参与 max 组合的形状块。`box_set()` 分别把形状沿 x/y 正负方向偏移，再叠加中心两个盒子，并用 `sin(gTime*.4)` 改变 offset 和 scale，形成呼吸式展开。

空间重复发生在 raymarch 循环内部：`pos = mod(pos-2.,4.)-2.` 把世界坐标折回 4 单位大小的 cell。相机沿 z 方向前进，所以射线会穿过一连串相似的发光单元。它不是先建一个大场景，而是让任意远处的空间都映射到同一个局部图案。

着色方式和普通 SDF 表面不同。循环里 `d = max(abs(d), 0.01)` 后并不等待命中，而是 `ac += exp(-d*23.)`，距离越接近形状边界，发光密度越高。这样硬盒子会变成蓝紫色体积光纹，而不是金属或塑料表面。

手册中可把它放在 `fractal pyramid` 旁边，但学习重点不同：`fractal pyramid` 是迭代折叠制造复杂度，`Octagrams` 是周期 cell + 局部 SDF 组合制造复杂度。它适合解释 abstract shader 中常见的“距离场作为雾密度”套路。

### 质量审计记录

本轮复核把它稳定归入“周期空间 / SDF 图案发光”。本地样张显示蓝紫色八角纹样和重复方块晶格；源码也只使用 `sdBox()`、`box_set()`、`mod(pos-2.,4.)-2.` 和距离指数累积构成画面。

它的教学价值不是建模复杂度，而是“简单局部图案如何通过周期空间变成大场景”。`box_set()` 把同一个扁平方盒沿中心和四向重复，再用时间控制 offset/scale；主循环把世界坐标折回 4 单位 cell，沿 z 穿过一串重复图案。`ac += exp(-d*23.)` 把距离场当作发光密度，因此画面看起来像体积晶格，而不是硬表面渲染。

本地源码未见明确开源许可文本；知识库中按学习分析归档。适合抽取的概念是周期 cell、局部 SDF 组合和非表面式 glow 累积。
