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

## 视觉判断

截图是灰白色体素房间/通道，墙面、地板和天花板由方块台阶组成。画面没有材质纹理，主要用明暗和体素边界展示 raycasting 算法。

这是典型 DDA voxel traversal 的可视化示例，视觉朴素但结构清楚。

## 代码理解

单 Image pass，无外部资源。`mainImage` 构造相机射线，计算 `mapPos`、`deltaDist`、`rayStep` 和 `sideDist`，随后进入最多 `MAX_RAY_STEPS` 的体素遍历。`getVoxel` 用程序函数决定当前体素是否占用。

关键点是分支消除：传统 DDA 用 if 判断下一步沿 x/y/z 哪个轴推进，这里用 `mask = lessThanEqual(sideDist.xyz, min(sideDist.yzx, sideDist.zxy))` 之类的向量比较选出最小轴，再用 mask 同时更新 `sideDist` 和 `mapPos`。

## 重写简介

一个 branchless DDA 体素 raycaster。它把体素遍历中的“选择下一个轴”改写成向量 mask 运算，减少 GPU 上的分支分歧，并用程序体素场渲染灰白方块通道。

## 可复用技巧

- DDA 的状态核心是当前格子、每轴步长、每轴到边界距离和步进方向。
- 用向量 mask 代替 if，可以让三轴选择更适合 SIMD/GPU 执行。
- 灰模体素场适合单独验证 traversal，再逐步加材质和光照。
- 这个条目可作为 voxel raycasting 与 SDF raymarching 的对照。

## 局限

- 当前示例只展示占用体素，没有纹理、AO 或复杂光照。
- branchless 写法可读性低于传统 if DDA。
- 性能收益依赖硬件和编译器，实际项目中仍需 profiling。

## 二次复查记录

这条应作为“体素 DDA traversal”与 SDF raymarch 的对照案例。它不使用距离场步进，而是维护当前体素 `mapPos`、每轴穿过一个格子的距离 `deltaDist`、射线步进方向 `rayStep`、以及到下一条 x/y/z 网格边界的距离 `sideDist`。每一步只跨到最近的下一个体素边界，因此适合离散网格世界。

branchless 部分的核心是 `lessThanEqual(sideDist.xyz, min(sideDist.yzx, sideDist.zxy))`。这个 mask 选出当前最小的 side distance，也就是射线下一次撞到的轴向网格面，然后用向量乘法同时更新 `sideDist` 和 `mapPos`。源码注释中有一句把它说成 largest component，这里按实际表达式应理解为最小轴选择。

命中逻辑也值得说明：`getVoxel(mapPos)` 为真时循环 `continue`，没有立即 `break`，相当于命中后冻结 traversal 状态，保留进入该体素前的 axis mask，最后用 mask 给可见面上色。这个写法很短，但教学中最好改写成传统 `break` 版本和 branchless 版本并列，读者更容易理解状态更新顺序。

## 后续复查重点

- 标签建议：voxel raycasting、DDA、branchless mask、离散网格、axis face shading、SDF 对照。
- 手册中应画出 `sideDist.x/y/z` 哪个最小就跨哪个网格面的示意。
- 可补充一个传统 if DDA 伪代码，再映射到 mask 写法，降低理解门槛。

## 质量审计记录

审计结论：这篇应归入 branchless voxel DDA traversal / discrete-grid raycasting / SDF raymarch contrast。它画面朴素，但非常适合解释“离散体素 traversal”和“连续 SDF sphere tracing”的不同。

教学手册中建议按 DDA 状态变量讲：`mapPos` 是当前体素格，`deltaDist` 是穿过一个体素在各轴上的射线长度，`rayStep` 是每轴正负方向，`sideDist` 是到下一条网格边界的距离。传统 DDA 用 if 选最小 `sideDist`；这里用 `mask = lessThanEqual(sideDist.xyz, min(sideDist.yzx, sideDist.zxy))` 选轴，再通过 `sideDist += vec3(mask)*deltaDist` 和 `mapPos += ivec3(mask)*rayStep` 完成无分支推进。

质量边界：源码注释把选中的轴称为 largest component，但实际表达式选择的是最小 side distance。循环里 `if (getVoxel(mapPos)) continue` 的写法等价于命中后冻结 traversal 状态，教学书中最好同时给出传统 `break` 版本，避免读者误解命中控制流。源码未见明确许可证，适合概念学习。
