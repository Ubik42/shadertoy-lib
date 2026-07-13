# Sparse grid marching

```yaml
id: XlfGDs
name: Sparse grid marching
author: nimitz
source_url: https://www.shadertoy.com/view/XlfGDs
local_folder: assets/love-top-1000/000117-XlfGDs-Sparse_grid_marching
thumbnail: assets/love-top-1000/000117-XlfGDs-Sparse_grid_marching/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sparse_grid_cell_exit_marching_deep
```

## 简介

Sparse grid marching 是一个稀疏重复网格 marching 技术示例。它把空间划成 cell，绝大多数 cell 为空；空 cell 返回当前射线到 cell 边界的退出距离，少数 cell 才返回球、四面体或盒形物体的 SDF。它的核心学习价值是：在程序 SDF 场景中，空间划分和空区域跳跃往往比单个距离函数更重要。

## 视觉理解

画面是一个向前穿越的抽象 3D 空间：巨大斜柱穿过镜头，背景里散布着小球、立方体、四面体和三角轮廓。整体不是密集 SDF 场景，而是一个稀疏重复网格：很多 cell 为空，少数 cell 中放着小物体，另有大柱体作为独立结构。

这个案例非常适合学习 raymarch 优化思想。它的重点不是某个漂亮物体，而是“空网格格子如何快速退出”，避免在空空间中用很小步长慢慢走。

原始标签包括：3d, raymarching, grid, technique。

原始描述线索：Somewhat efficient raymarching through a sparse grid... Empty cells are exited by ray-box intersect.

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，无外部媒体依赖。源码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。

- GLSL 行数：280
- GLSL 字节数：6861
- 主要函数名：`dBox`, `tetra`, `map`, `march`, `normal`, `shade`, `bump`, `cells`, `bg`, `flare`
- 关键技术：sparse repeated grid、ray-box cell exit、procedural object selection、SDF primitives、columns、bump/noise shading、fog/flare

### 稀疏格子的核心

场景用重复因子 `c = 2.6` 划分 3D 网格。对任意点 `p`，代码计算：

- `iq = floor(p / c)`：当前 cell 的整数 id。
- `q = fract(p / c) * c - c/2`：cell 内局部坐标。
- `rn = hash13(iq)`：这个 cell 是否有物体、放哪种物体。

`scr = 0.98` 表示物体很稀少。绝大多数 cell 都是空的。

### 空 cell 如何快速退出

`dBox(q)` 不是普通物体距离，而是“当前射线到 cell 边界的退出距离”。当一个 cell 没有物体时，`map` 返回这个 cell exit distance，raymarch 下一步就能直接跳到 cell 外，而不是在空 cell 内慢慢小步前进。

这就是标题里的 sparse grid marching。它介于纯 sphere tracing 和 voxel DDA 之间：仍然用 SDF 风格接口返回距离，但空格子的距离来自 ray-box intersection。

### 有物体的 cell

如果随机数超过不同 scarcity 阈值，cell 内会放入不同物体：

- 球：`length(q) - sz`
- 四面体/折叠结构：`tetra(q, sz)`
- 八面体/菱形感物体：`dot(abs(q), vec3(0.57735)) - sz`

物体会随时间旋转，且位置还经过基于 hash 的 z/y 方向运动偏移。画面中漂浮的小几何体就是这些稀疏 cell。

### 大柱体不是 sparse grid 的一部分

代码还额外生成了大柱体：先对全局坐标分 20 单位重复，再用 `slength(g.zx) - 2` 得到方柱/带状结构。这些柱体和小物体一起取 min，但作者描述中也明确“floating objects not the columns are only a single grid”。

也就是说，画面由两套结构混合：稀疏格小物体 + 大尺度柱体。

### 着色和后期

命中后用四面体差分估计法线，再根据 `matid` 选择颜色。`bump` 对不同坐标映射做细噪声扰动，背景由 `cells` 函数生成抽象图案。最终加点光源 flare、远处雾化、噪声、暗角和色彩校正。

### 教学拆解

1. 把世界空间拆成重复网格 cell。
2. 用 cell id 做 hash，决定该 cell 是否有物体。
3. 在 cell 局部坐标里定义小物体 SDF。
4. 如果 cell 为空，返回射线到 cell 边界的距离。
5. 如果 cell 有物体，返回 cell exit 和物体 SDF 的较小值。
6. 在全局层再叠加柱体、背景、光照和后处理。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、空间重复、镜像、折叠与分形距离估计。难度 3，定位：教程样本。

学习说明：

Sparse grid marching 是一个稀疏重复网格 marching 技术示例。它把空间划成 cell，绝大多数 cell 为空；空 cell 返回当前射线到 cell 边界的退出距离，少数 cell 才返回球、四面体或盒形物体的 SDF。它的核心学习价值是：在程序 SDF 场景中，空间划分和空区域跳跃往往比单个距离函数更重要。

学习要点：
- 它的 `map` 依赖全局射线方向 `rd`，因此不是纯位置 SDF；空 cell 返回的是沿当前射线离开 cell 的距离。
- `iq = floor(p/c)` 给出 cell id，`q = fract(p/c)*c-c/2` 给出局部坐标，`hash13(iq)` 决定这个 cell 是否存在球、四面体或八面体小物体。
- 有物体的 cell 继续使用局部 SDF，空 cell 使用 ray-box exit，这让 SDF march 和网格遍历在同一个步长接口里协作。
- 大柱体是全局重复层，不属于稀疏小物体 grid；分层组织能让画面同时有远景结构和局部漂浮物。
- 这篇适合和 DDA、Quadtree Prisms、普通 repeated SDF 对照，理解“跳过空空间”在不同表示里的实现方式。

练习方向：
- 第一阶段只做坐标网格。输出 `iq=floor(p/c)`、`q=fract(p/c)*c-c/2`、cell hash、局部坐标轴和 cell 边界线，确认世界坐标到局部 cell 坐标的转换在相机移动时不会跳变。这个调试图是后续所有稀疏 marching 的基础。
- 第二阶段实现空 cell 的 ray-box exit。给定当前 ray direction，计算射线离开当前 cell 的距离，并把跨越边界的位置、退出距离、跨越轴和下一格 id 画成颜色。这里要明确 `map` 已经依赖 `rd`，它不是传统只依赖位置的纯 SDF。
- 第三阶段做最小稀疏场景。只在少量 hash 选中的 cell 里放球体，空 cell 返回 exit distance；对比关闭和开启 cell exit 时的步数热力图、空空间耗时、命中误差和最大步数。目标是用数据证明稀疏网格加速的价值。
- 第四阶段测试安全性。让球体贴近 cell 边界、跨越局部中心和快速旋转，检查返回 `min(objectDistance, cellExit)` 是否会跳过小物体。把失败像素高亮出来，说明这种技术把 SDF marching 和网格 traversal 混在一起后需要额外小心。
- 第五阶段增加局部物体多样性。在 hash cell 中随机切换球、四面体、八面体、盒子和旋转动画，但保持每个 cell 的局部坐标和退出逻辑一致。学习者应看到结构复杂度来自 per-cell 内容，而加速逻辑仍然是统一的。
- 第六阶段加入全局大结构。单独打开/关闭全局柱体层、稀疏小物体层和背景雾，观察大尺度重复结构与局部漂浮物如何分层组织。这个练习能解释为什么同一画面里可以同时有远景秩序和近景随机细节。
- 第七阶段和 DDA 对照。实现一个简化体素 DDA 或参考 DDA 伪代码，对比它与本例“在 SDF 距离接口中返回 cell exit”的差异。DDA 是显式走格子，本例仍包在 sphere tracing 风格的步进循环里。
- 第八阶段整理迁移原则。适合迁移到稀疏漂浮物、星云碎片、程序建筑窗格、粒子障碍场等场景；不适合需要严格最近距离、布尔组合很复杂或物体跨 cell 大量重叠的场景。

## 其他信息

### 可复用技巧

- 稀疏 SDF 场景应尽量跳过空空间，而不是只靠普通 sphere tracing。
- cell id hash 可以生成可重复的随机物体分布。
- cell exit distance 能和 SDF 统一在 `map` 返回值里使用。
- 大结构和稀疏小物体可以分层组合，不必都放进同一个 grid。
- 技术 demo 也要做基础光照和雾，否则优化结构不容易被读懂。

### 局限

- 这是稀疏重复网格技术演示，不是完整通用加速结构。
- 空 cell exit 依赖当前全局 `rd`，`map` 不再是纯位置函数。
- 物体随机分布和运动是 hash 驱动，导演性较弱。
- 授权为 CC BY-NC-SA 3.0，工程复用需要遵守非商业和相同方式共享限制。

### 二次复查记录

### 学习定位

这个 shader 应该放在“稀疏空间加速 / 空 cell 跳跃”这一类，而不是只归到普通 SDF raymarch。它的画面可读性来自飞过小几何体和大柱体的抽象空间，但真正值得学习的是：当场景只有少数网格 cell 有内容时，march 步长可以由“离开当前 cell 的距离”来提供，而不是始终依赖最近物体 SDF。

### 源码确认

源码里 `map` 明确依赖全局射线方向 `rd`。这一点很关键：它已经不是严格的纯位置距离场函数。`iq = floor(p / c)` 负责得到当前 cell id，`q = fract(p / c) * c - c/2` 负责得到 cell 内局部坐标，`hash13(iq)` 决定这个 cell 是否生成球、四面体或八面体式小物体。大量空 cell 会返回 `dBox(q)`，而 `dBox` 实际计算的是当前射线从 cell 内部走到 cell 边界所需的距离。

所以它把两套思想揉在一起：有物体的 cell 仍然像 SDF 一样返回物体距离，空 cell 则像空间遍历一样直接跳到格子边界。大柱体是另一个全局重复层，不属于这个稀疏小物体 grid，这让画面既有局部漂浮物，也有穿透镜头的大结构。

### 和相邻案例的区别

它和 `Glow City` 都在做“只访问射线经过的网格”，但城市案例是更典型的 grid DDA：每次跨到下一个街区，再做解析 box 求交。这个 shader 保留了 sphere tracing 的接口和小物体 SDF，因此更适合学习“如何在 SDF 管线中插入空间加速”。它也不同于纯 voxel DDA，因为 cell 内不是体素占用，而是继续放入可旋转、可取 min 的解析 SDF primitive。

### 学习建议

读这个案例时不要先纠结画面里的每个漂浮物是什么形状。更有效的顺序是先读 `dBox`，确认它为什么需要 `rd`；再读 `map` 里空 cell 和有物体 cell 的不同返回；最后再看 `march` 如何把这些返回值统一当作步长使用。理解这一点后，再回到球、四面体、柱体和背景 flare，画面组织就清楚很多。

### 质量审计记录

- 分类确认：应归入体素网格/稀疏空间加速章节。它不是普通 SDF 场景，而是在 SDF 接口中混入 cell exit traversal 的技术示例。
- 技术可信度：现有分析准确说明 cell id/local coord、hash 稀疏物体、空 cell 的 `dBox(q)` 退出距离、`map` 依赖全局 `rd`、大柱体分层和 CC BY-NC-SA 授权。需要强调 `map` 非纯位置函数。
- 学习价值：适合讲 SDF 管线如何跳过空空间。读者能理解空间划分和最近距离函数可以协同，而不是只能盲目 sphere tracing。
- 对照关系：可与 Quadtree Prisms、Voxel DDA、Glow City 和普通 repeated SDF 场景对照；本例代表稀疏 cell exit 加速。
