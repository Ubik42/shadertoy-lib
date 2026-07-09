# Voxel Edges

```yaml
id: 4dfGzs
name: Voxel Edges
author: iq
source_url: https://www.shadertoy.com/view/4dfGzs
local_folder: assets/love-top-1000/000772-4dfGzs-Voxel_Edges
render_sample: artifacts/render-samples/4dfGzs-Voxel_Edges.png
deep_status: reviewed_visual_and_code_restricted_voxel_dda_edge_topology_quality
```

## 视觉判断

截图是体素地形/建筑群，灰色方块表面被橙黄色发光边线勾出。画面重点是边缘识别：所有体素块的轮廓、台阶和孔洞都被精确描亮。

## 代码理解

单 Image pass，依赖一张纹理。源码注释指向 voxel lines 技术。`mapTerrain` 用噪声定义体素分布，`raycast` 使用 DDA 风格体素遍历。`isEdge` 判断当前命中位置是否靠近体素边，渲染时把边缘单独增强。

这不是 SDF 场景，而是体素网格遍历 + 精确边线着色。

## 重写简介

一个体素边缘检测 shader。它用 DDA 风格 raycast 穿过程序体素地形，并在命中体素后判断局部位置是否处在边/角附近，从而给体素块描出稳定的橙色发光轮廓。适合学习 voxel traversal、体素 AO 和非后处理式边缘检测。

## 可复用技巧

- 体素边线最好在三维相交信息里判断，而不是只做屏幕空间 edge detect。
- DDA traversal 适合方块世界，比 SDF 更贴合 voxel 数据。
- 发光边线能把低几何复杂度体素场景变得清晰。

## 局限

- 适合轴对齐体素，不适合任意网格。
- 视觉依赖边线风格，去掉边线后场景会普通很多。

## 二次复查记录

这篇应放在“体素遍历 + 几何边线着色”的章节。它的核心不是屏幕空间描边，而是射线真正命中体素面以后，在体素网格拓扑里判断边和角是否暴露。这个区别很重要：屏幕空间 edge detect 只能看深度/法线断裂，容易受分辨率和后处理影响；本篇的线条来自 voxel cell 邻接关系，所以边缘稳定、厚度一致、拓扑信息清楚。

场景数据由 `mapTerrain()` 和 `map(c)` 给出。`mapTerrain()` 用纹理噪声叠三层高度/密度，随时间做阶梯式平滑变化；`map()` 把连续点转成体素格坐标附近的占用判断，并用 `gro` 在相机附近清出空间，避免镜头立刻撞进实体。这里的数据不是 SDF，而是 0/1 占用体素，因此后续追踪选择 DDA 是合理的。

`raycast()` 从 `floor(ro)` 所在体素开始，计算射线到下一个 x/y/z 网格面的距离 `dis`，每轮用 `mm = step(dis.xyz, dis.yzx) * step(dis.xyz, dis.zxy)` 选出最先穿过的轴，然后移动到相邻体素。命中占用体素后，再反算射线与当前 cube 入射面的精确交点，并返回命中体素 `vos` 与入射方向 `dir`。这就是典型 voxel traversal，比固定步长 marching 更适合方块世界。

边线判断是本篇的亮点。命中后根据当前面的两个切向方向，查询当前体素四条边、四个角和邻接体素的占用关系：`va/vb/vc/vd` 分别描述边、角、面外侧的邻居状态。`isEdge()` 用命中点在当前面内的 `uv` 判断是否靠近边/角，并结合邻居是否存在决定该边是否应显示。后面的 `lineglow` 再对这些真实暴露边叠加橙色发光。

手册中可把它和 `Hexagonal Grid Traversal - 3D` 对照：二者都不是通用 SDF，而是规则格子的解析遍历；区别在于本篇处理立方体体素和边线拓扑，`Hexagonal Grid Traversal` 处理六棱柱 cell 的逐格穿越。复用到 Minecraft 风格地形、编辑器选择框、体素扫描可视化时，这种“命中后查询邻居”的方法比后期描边更可靠。

## 质量审计记录

这篇的主分类应是“几何/体素网格”，不是后处理描边。预览里的橙色轮廓看起来像 edge detect，但源码确认线条来自三维体素邻接关系：射线先通过 DDA 找到命中的 voxel cell，再在命中面上查询四边、四角和邻居占用，决定哪些边真正暴露。

教学重点应围绕 `raycast`、`isEdge` 和 `lineglow` 三层展开。`raycast` 用 `floor(ro)` 起步，按到下一个 x/y/z 网格面的距离逐 cell 前进；`isEdge` 使用面内 `uv` 与邻接体素 `va/vb/vc/vd` 判断边角是否应该显示；`lineglow` 再把这些拓扑边转成橙色发光。这比屏幕空间深度/法线描边更稳定，也更适合体素编辑器、方块世界和扫描可视化。

授权是 iq 严格用途声明，禁止复用分发和训练 AI 模型。手册中应提炼“DDA 命中后查询邻居”的算法思路，不直接抽取代码。分类上它可以和 `Hash without Sine`、`Hexagonal Grid Traversal` 一起构成“离散格子世界”的学习分支。
