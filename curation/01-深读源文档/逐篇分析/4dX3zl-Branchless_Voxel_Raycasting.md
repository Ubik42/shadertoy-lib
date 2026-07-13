# Branchless Voxel Raycasting

```yaml
id: 4dX3zl
name: Branchless Voxel Raycasting
author: fb39ca4
source_url: https://www.shadertoy.com/view/4dX3zl
local_folder: assets/love-top-1000/000188-4dX3zl-Branchless_Voxel_Raycasting
render_sample: artifacts/render-samples/4dX3zl-Branchless_Voxel_Raycasting.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 branchless DDA 体素 raycaster。它把体素遍历中的“选择下一个轴”改写成向量 mask 运算，减少 GPU 上的分支分歧，并用程序体素场渲染灰白方块通道。

## 视觉理解

截图是灰白色体素房间/通道，墙面、地板和天花板由方块台阶组成。画面没有材质纹理，主要用明暗和体素边界展示 raycasting 算法。

这是典型 DDA voxel traversal 的可视化示例，视觉朴素但结构清楚。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。`mainImage` 构造相机射线，计算 `mapPos`、`deltaDist`、`rayStep` 和 `sideDist`，随后进入最多 `MAX_RAY_STEPS` 的体素遍历。`getVoxel` 用程序函数决定当前体素是否占用。

关键点是分支消除：传统 DDA 用 if 判断下一步沿 x/y/z 哪个轴推进，这里用 `mask = lessThanEqual(sideDist.xyz, min(sideDist.yzx, sideDist.zxy))` 之类的向量比较选出最小轴，再用 mask 同时更新 `sideDist` 和 `mapPos`。

### 教学拆解建议

- 标签建议：voxel raycasting、DDA、branchless mask、离散网格、axis face shading、SDF 对照。
- 手册中应画出 `sideDist.x/y/z` 哪个最小就跨哪个网格面的示意。
- 可补充一个传统 if DDA 伪代码，再映射到 mask 写法，降低理解门槛。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：相机射线与解析几何求交、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：核心样本。

学习说明：

一个 branchless DDA 体素 raycaster。它把体素遍历中的“选择下一个轴”改写成向量 mask 运算，减少 GPU 上的分支分歧，并用程序体素场渲染灰白方块通道。

学习要点：
- 这篇是离散体素 DDA traversal 的基础对照条目，重点不是材质，而是格子状态如何推进。
- DDA 状态由 `mapPos`、`deltaDist`、`rayStep`、`sideDist` 组成：当前格、每轴格距、步进方向和到下一网格面的距离。
- 传统 DDA 用 if 选择最小 `sideDist`，这里用 `lessThanEqual(... min(...))` 生成 mask 来无分支选择轴。
- `sideDist += mask*deltaDist` 与 `mapPos += mask*rayStep` 同时完成边界距离更新和格子移动。
- 源码注释中“largest component”按表达式应理解为最小 side distance 轴；教学时要纠正这一点。
- 命中后 `continue` 的写法相当于冻结 traversal 状态，初学应先读传统 `break` 版本再看 branchless 版本。
- 它适合和 SDF raymarch 对比：DDA 每步跨离散边界，SDF 每步走连续距离估计。

练习方向：
- 先写传统 if 版 2D DDA，用颜色显示每步跨过的是 x 轴还是 y 轴边界，并在屏幕角落输出当前 cell、`sideDist` 和 `deltaDist`。这个版本要足够直观，作为后续 branchless 改写的对照基准。
- 扩展到 3D，输出 `sideDist.x/y/z` 中最小轴对应的法线颜色，确认命中面方向、步进方向和当前体素坐标都一致。先用简单平面或盒子体素场验证，不急着写复杂迷宫。
- 把 if 选择改成 vector mask 写法，并和传统版本逐步对照输出：同一条射线每一步的 cell、mask、side distance 都应完全一致。这个练习用于把 `lessThanEqual(... min(...))` 从“看不懂的向量表达式”还原成最小轴选择。
- 做一个简单 `getVoxel(mapPos)` 占用函数，例如周期墙体、台阶或中心房间，只验证命中控制流和最终 face shading。先用传统 `break` 版本讲清命中，再读源码里命中后冻结状态的短写法。
- 加一个对照页说明 voxel DDA 与 SDF raymarch 的状态变量、步长含义和适用场景差异：DDA 跨离散格子边界，SDF 走连续距离估计。用同一个盒子场景各实现一版，比较步数和边界稳定性。
- 最后增加一个小型性能/可读性实验：传统 if、branchless mask、混合写法三者并排保留。记录 branchless 可能减少分支分歧，但可读性和实际收益都需要结合硬件 profiling 判断。
- 增加 DDA state inspector。逐步显示 `mapPos`、`deltaDist`、`rayStep`、`sideDist`、选中 axis mask、当前 voxel 占用和最终 face normal。
- 做 if-vs-mask 对照。传统 if 选择最小 `sideDist`、branchless `lessThanEqual` mask、混合写法三版逐步输出同一条 ray 的 cell 序列。
- 建命中控制流面板。传统 `break` 命中、源码 `continue` 冻结状态、最终 axis mask 上色和 face shading 逐项解释，避免初学者误读。
- 做 DDA/SDF 步长比较。同一盒子/墙体场景中显示 DDA 每步跨网格边界、SDF 每步走距离估计、步数、漏检风险和适用结构。
- 前端展示建议：提供 voxel-DDA stepper、sideDist axis graph、branchless-mask visualizer、hit-flow compare、DDA-vs-SDF lesson card 和“最小 side distance 轴/注释纠偏”提示。

## 其他信息

### 可复用技巧

- DDA 的状态核心是当前格子、每轴步长、每轴到边界距离和步进方向。
- 用向量 mask 代替 if，可以让三轴选择更适合 SIMD/GPU 执行。
- 灰模体素场适合单独验证 traversal，再逐步加材质和光照。
- 这个条目可作为 voxel raycasting 与 SDF raymarching 的对照。

### 局限

- 当前示例只展示占用体素，没有纹理、AO 或复杂光照。
- branchless 写法可读性低于传统 if DDA。
- 性能收益依赖硬件和编译器，实际项目中仍需 profiling。

### 二次复查记录

这条应作为“体素 DDA traversal”与 SDF raymarch 的对照案例。它不使用距离场步进，而是维护当前体素 `mapPos`、每轴穿过一个格子的距离 `deltaDist`、射线步进方向 `rayStep`、以及到下一条 x/y/z 网格边界的距离 `sideDist`。每一步只跨到最近的下一个体素边界，因此适合离散网格世界。

branchless 部分的核心是 `lessThanEqual(sideDist.xyz, min(sideDist.yzx, sideDist.zxy))`。这个 mask 选出当前最小的 side distance，也就是射线下一次撞到的轴向网格面，然后用向量乘法同时更新 `sideDist` 和 `mapPos`。源码注释中有一句把它说成 largest component，这里按实际表达式应理解为最小轴选择。

命中逻辑也值得说明：`getVoxel(mapPos)` 为真时循环 `continue`，没有立即 `break`，相当于命中后冻结 traversal 状态，保留进入该体素前的 axis mask，最后用 mask 给可见面上色。这个写法很短，但教学中最好改写成传统 `break` 版本和 branchless 版本并列，读者更容易理解状态更新顺序。

### 质量审计记录

审计结论：这篇应归入 branchless voxel DDA traversal / discrete-grid raycasting / SDF raymarch contrast。它画面朴素，但非常适合解释“离散体素 traversal”和“连续 SDF sphere tracing”的不同。

教学手册中建议按 DDA 状态变量讲：`mapPos` 是当前体素格，`deltaDist` 是穿过一个体素在各轴上的射线长度，`rayStep` 是每轴正负方向，`sideDist` 是到下一条网格边界的距离。传统 DDA 用 if 选最小 `sideDist`；这里用 `mask = lessThanEqual(sideDist.xyz, min(sideDist.yzx, sideDist.zxy))` 选轴，再通过 `sideDist += vec3(mask)*deltaDist` 和 `mapPos += ivec3(mask)*rayStep` 完成无分支推进。

质量边界：源码注释把选中的轴称为 largest component，但实际表达式选择的是最小 side distance。循环里 `if (getVoxel(mapPos)) continue` 的写法等价于命中后冻结 traversal 状态，教学书中最好同时给出传统 `break` 版本，避免读者误解命中控制流。源码未见明确许可证，适合概念学习。
