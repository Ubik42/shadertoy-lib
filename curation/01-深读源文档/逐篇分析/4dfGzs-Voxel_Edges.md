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

## 简介

一个体素边缘检测 shader。它用 DDA 风格 raycast 穿过程序体素地形，并在命中体素后判断局部位置是否处在边/角附近，从而给体素块描出稳定的橙色发光轮廓。适合学习 voxel traversal、体素 AO 和非后处理式边缘检测。

## 视觉理解

截图是体素地形/建筑群，灰色方块表面被橙黄色发光边线勾出。画面重点是边缘识别：所有体素块的轮廓、台阶和孔洞都被精确描亮。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，依赖一张纹理。源码注释指向 voxel lines 技术。`mapTerrain` 用噪声定义体素分布，`raycast` 使用 DDA 风格体素遍历。`isEdge` 判断当前命中位置是否靠近体素边，渲染时把边缘单独增强。

这不是 SDF 场景，而是体素网格遍历 + 精确边线着色。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。

学习说明：

一个体素边缘检测 shader。它用 DDA 风格 raycast 穿过程序体素地形，并在命中体素后判断局部位置是否处在边/角附近，从而给体素块描出稳定的橙色发光轮廓。适合学习 voxel traversal、体素 AO 和非后处理式边缘检测。

学习要点：
- 这篇的线条来自体素拓扑，不是屏幕空间 depth/normal 后处理；命中体素后查询邻居，才能稳定判断真正暴露的边和角。
- DDA traversal 从当前 cell 出发，按射线到下一个 x/y/z 网格面的距离逐格前进，比固定步长或 SDF 更适合方块世界。
- `raycast` 不只返回距离，还要返回体素坐标、入射面方向和局部命中位置，这些信息是后续边线判断的基础。
- `isEdge` 在命中面内用 `uv` 接近边/角的程度，加上邻接体素占用关系，决定某条边是否应该显示。
- 发光边线把低复杂度体素地形的轮廓、台阶和孔洞全部读出来，适合体素编辑器、扫描可视化和方块世界高亮。

练习方向：
- 第一阶段实现 DDA 命中。找到命中的 voxel cell，并返回命中距离、命中面、体素坐标、入射方向和局部命中位置；这些返回值比最终颜色更重要。
- 第二阶段输出 traversal 调试。用颜色显示访问过的 cell、跨轴顺序、命中面和步数，确认 traversal 是逐格穿行，而不是固定步长 march。
- 第三阶段画候选边线。在命中面内计算局部 `uv`，先只按接近边/角程度画出候选边线，保留内部边也被画出的反例。
- 第四阶段查询邻接拓扑。查询四边、四角和相邻体素占用，判断哪些边真正暴露，避免相邻方块遮住的内部边发光。
- 第五阶段构造测试场景。做台阶、孔洞、内凹角、悬空块四种体素结构，专门检查边、角和内凹处的判断。
- 第六阶段加入 orange glow。把拓扑边线转成发光轮廓，分别叠加到地形、孔洞和台阶处，并和无 glow 版本对比，观察线条如何帮助读取方块结构。
- 第七阶段和屏幕空间边缘对比。用 depth/normal edge detect 作参照，记录拓扑边线在相机运动、缩放、遮挡变化和远距离显示中的稳定性。
- 第八阶段写复用边界。提炼 DDA 命中后查询邻居的算法思路，但不直接抽取受限制源码；适合体素编辑器、方块世界轮廓和扫描可视化。
- 第九阶段做数据结构迁移。把程序 occupancy 换成小型 3D texture、稀疏块表或 chunk 函数，比较邻居查询成本和边线稳定性，明确算法核心依赖的是“可快速查相邻体素”。
- 第十阶段做交互选择版。给一个被鼠标选中的 voxel 或一组区域叠加更强边线，区分拓扑轮廓、选中高亮和扫描 glow，方便迁移到编辑器/调试器场景。

- 增加 DDA traversal viewer。显示当前 cell、到下一个 x/y/z 网格面的距离、跨轴顺序、访问 cell 序列、命中面、局部命中位置和步数。
- 做拓扑边线 inspector。显示命中面内 `uv`、四条边、四个角、邻接体素占用、内部边反例和真正暴露边判断。
- 建屏幕描边对照。并排显示拓扑边线、depth/normal edge detect、相机运动下的稳定性、远距离线宽和遮挡边缘表现。
- 做体素数据迁移面板。比较程序 occupancy、3D texture、小型 chunk 函数、选中体素高亮、扫描 glow 和 orange lineglow 合成。
- 前端展示建议：提供 voxel-DDA stepper、neighbor-topology edge inspector、edge-detect comparison、occupancy-source switcher、selection/scanning presets、restricted-source badge 和“体素拓扑边线非后处理描边”提示。

## 其他信息

### 可复用技巧

- 体素边线最好在三维相交信息里判断，而不是只做屏幕空间 edge detect。
- DDA traversal 适合方块世界，比 SDF 更贴合 voxel 数据。
- 发光边线能把低几何复杂度体素场景变得清晰。

### 局限

- 适合轴对齐体素，不适合任意网格。
- 视觉依赖边线风格，去掉边线后场景会普通很多。

### 二次复查记录

这篇应放在“体素遍历 + 几何边线着色”的章节。它的核心不是屏幕空间描边，而是射线真正命中体素面以后，在体素网格拓扑里判断边和角是否暴露。这个区别很重要：屏幕空间 edge detect 只能看深度/法线断裂，容易受分辨率和后处理影响；本篇的线条来自 voxel cell 邻接关系，所以边缘稳定、厚度一致、拓扑信息清楚。

场景数据由 `mapTerrain()` 和 `map(c)` 给出。`mapTerrain()` 用纹理噪声叠三层高度/密度，随时间做阶梯式平滑变化；`map()` 把连续点转成体素格坐标附近的占用判断，并用 `gro` 在相机附近清出空间，避免镜头立刻撞进实体。这里的数据不是 SDF，而是 0/1 占用体素，因此后续追踪选择 DDA 是合理的。

`raycast()` 从 `floor(ro)` 所在体素开始，计算射线到下一个 x/y/z 网格面的距离 `dis`，每轮用 `mm = step(dis.xyz, dis.yzx) * step(dis.xyz, dis.zxy)` 选出最先穿过的轴，然后移动到相邻体素。命中占用体素后，再反算射线与当前 cube 入射面的精确交点，并返回命中体素 `vos` 与入射方向 `dir`。这就是典型 voxel traversal，比固定步长 marching 更适合方块世界。

边线判断是本篇的亮点。命中后根据当前面的两个切向方向，查询当前体素四条边、四个角和邻接体素的占用关系：`va/vb/vc/vd` 分别描述边、角、面外侧的邻居状态。`isEdge()` 用命中点在当前面内的 `uv` 判断是否靠近边/角，并结合邻居是否存在决定该边是否应显示。后面的 `lineglow` 再对这些真实暴露边叠加橙色发光。

手册中可把它和 `Hexagonal Grid Traversal - 3D` 对照：二者都不是通用 SDF，而是规则格子的解析遍历；区别在于本篇处理立方体体素和边线拓扑，`Hexagonal Grid Traversal` 处理六棱柱 cell 的逐格穿越。复用到 Minecraft 风格地形、编辑器选择框、体素扫描可视化时，这种“命中后查询邻居”的方法比后期描边更可靠。

### 质量审计记录

这篇的主分类应是“几何/体素网格”，不是后处理描边。预览里的橙色轮廓看起来像 edge detect，但源码确认线条来自三维体素邻接关系：射线先通过 DDA 找到命中的 voxel cell，再在命中面上查询四边、四角和邻居占用，决定哪些边真正暴露。

教学重点应围绕 `raycast`、`isEdge` 和 `lineglow` 三层展开。`raycast` 用 `floor(ro)` 起步，按到下一个 x/y/z 网格面的距离逐 cell 前进；`isEdge` 使用面内 `uv` 与邻接体素 `va/vb/vc/vd` 判断边角是否应该显示；`lineglow` 再把这些拓扑边转成橙色发光。这比屏幕空间深度/法线描边更稳定，也更适合体素编辑器、方块世界和扫描可视化。

授权是 iq 严格用途声明，禁止复用分发和训练 AI 模型。手册中应提炼“DDA 命中后查询邻居”的算法思路，不直接抽取代码。分类上它可以和 `Hash without Sine`、`Hexagonal Grid Traversal` 一起构成“离散格子世界”的学习分支。
