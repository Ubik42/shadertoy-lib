# Grid of Cylinders

```yaml
id: 4dSGW1
name: Grid of Cylinders
author: iq
source_url: https://www.shadertoy.com/view/4dSGW1
local_folder: assets/love-top-1000/000241-4dSGW1-Grid_of_Cylinders
render_sample: artifacts/render-samples/4dSGW1-Grid_of_Cylinders.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 2D regular grid 作为加速结构的无限圆柱地形 raytracer。它沿射线在 xz 网格中 DDA 前进，每格只与当前柱体求交，首次命中即停止，从而高效渲染大量高度不同的圆柱阵列。

## 视觉理解

截图是一片由无数圆柱构成的地形，像木桩/蜂巢/柱状山谷。每个柱子有不同高度和纹理色，远处形成连绵起伏的地貌，画面有清晰光照、阴影、景深/抗锯齿和雾化。

## 代码理解与教学拆解

### 当前代码阅读

这不是对所有圆柱逐个 brute force。`map(vec2 p)` 从纹理高度图和噪声纹理得到当前网格单元的柱高。`raycast(ro, rd)` 先在 xz 平面上做 DDA 网格遍历，每到一个 cell，只测试这个 cell 内的 capped cylinder：侧面用圆柱二次方程相交，顶盖用平面相交。找到第一个有效命中后立即停止。

阴影 `castShadowRay` 也用同样的 2D 网格遍历，只是步数更少。`render` 根据命中是侧面还是顶盖计算法线，用 `texcyl` 做圆柱纹理投影，再用邻近柱高估计 occlusion、直射光、背光、rim 和雾。相机沿 `cameraPath` 在无限柱阵上方飞行。

### 教学拆解建议

- 作为“DDA traversal / regular grid acceleration”章节样本，与 SDF sphere tracing 分开讲。
- 保留 restricted 标记，只总结算法结构，不生成可复制源码。
- 可补图：ray 在 xz 网格穿格，每格只测试一个 capped cylinder。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：相机射线与解析几何求交、地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。

学习说明：

一个用 2D regular grid 作为加速结构的无限圆柱地形 raytracer。它沿射线在 xz 网格中 DDA 前进，每格只与当前柱体求交，首次命中即停止，从而高效渲染大量高度不同的圆柱阵列。

学习要点：
- 这篇不是 SDF sphere tracing，而是把 xz 平面的 regular grid 当作天然加速结构。
- 主射线用 DDA 逐格前进，每进入一个 cell 只测试该 cell 的 capped cylinder 侧面二次方程和顶盖平面。
- `map(vec2)` 为每个 cell 提供柱高，命中类型 `res.y` 决定顶盖/侧面法线、材质和纹理投影。
- `castShadowRay` 复用同一套 DDA 遍历做阴影，说明主可见性和遮挡查询可以共享加速逻辑。
- 邻近 cell 高度差提供便宜的局部 occlusion，让离散柱阵读成连续地貌；本条只做算法学习说明，需保留严格授权边界。

练习方向：
- 写一个原创 xz 平面 DDA 穿格遍历，并输出每一步进入的 cell、穿格距离和步进方向调试色。这个案例的核心不是 SDF，而是 regular grid acceleration：射线只需要检查自己穿过的网格 cell，不需要对整片无限柱阵做全局搜索。
- 为 cell 生成简单高度值，在局部坐标内只测试一个 capped cylinder 的侧面二次方程和顶盖平面交点。每格只有一个圆柱，因此求交可以写成解析几何：侧面用二次方程，顶盖用平面交点和半径检查。这样比 sphere tracing 更明确也更便宜。
- 用命中类型分别显示顶盖/侧面法线，再加入基础漫反射、纹理投影和雾，确认解析求交不是 SDF sphere tracing。顶盖法线和侧面法线来自不同公式，命中类型会影响材质、纹理坐标和光照；这也是解析求交结构比单距离返回更适合这种离散柱阵的原因。
- 复用同一套遍历做阴影射线，比较主射线和 shadow ray 的最大步数、早停条件和性能差异。主射线需要最近可见命中，阴影射线只要找到遮挡即可早停；二者共享 DDA 框架，但停止条件和步数预算不同。
- 用邻近 cell 高度差估算局部 AO，并把这个结构迁移到原创规则柱阵/体素柱地貌中。邻居高度差能提供便宜的接缝暗化和地貌层次，让柱阵不只是孤立圆柱。复用时应只迁移算法思想，重新写原创实现。
- 保留严格 restricted 边界：只总结 DDA/解析柱体算法结构，不生成可复制源码，也不把它当作可复用资产。知识库中应标明它是受限学习条目，前端展示也要区别于可复用工具库。
- 增加 xz-DDA traverser。显示 ray 进入的 cell 序列、穿格距离、step 方向、当前 cell 高度和首次命中停止点。
- 做解析圆柱求交面板。侧面二次方程、顶盖平面交点、半径检查、命中类型和局部法线分别显示，明确它不是 sphere tracing。
- 建主射线/阴影射线对照。最大步数、早停条件、遮挡命中、遍历 cell 数和成本估计同屏比较。
- 做邻居高度 AO 视图。当前 cell 与四邻高度、接缝暗化、局部遮蔽和最终地貌连续感逐层显示。
- 前端展示建议：提供 DDA-cell traversal viewer、analytic-cylinder intersection panel、main-vs-shadow traversal compare、neighbor-AO inspector、restricted educational badge 和“算法结构学习/不生成派生源码”提示。

## 其他信息

### 可复用技巧

- 对规则重复物体，可先在 2D 网格中遍历 cell，再只测试当前 cell 的局部几何。
- 顶盖/侧面命中类型可以直接驱动法线和材质差异。
- 邻近高度差能便宜地估算柱阵的局部遮蔽。
- 同一加速结构可复用于主射线和阴影射线。

### 局限

- 源码有非常严格的作者声明：不能托管、分发、商用或非商用项目使用，也不能用于训练 AI 模型；本记录只做本地理解和技法说明。
- 适用于规则网格里的局部几何，不适合任意散乱物体。
- 高度来自纹理输入，换数据后画面语义会完全变化。

### 二次复查记录

Grid of Cylinders 应作为“规则网格加速结构”的重点案例，而不是普通圆柱阵列。它的难点不是圆柱求交本身，而是如何在无限重复场景中避免测试所有圆柱。作者把 xz 平面看成 regular grid，射线沿网格 DDA 前进，每进入一个 cell 只测试该 cell 的 capped cylinder。

`map(vec2 p)` 从纹理和噪声得到当前 cell 的柱高。`raycast` 在 2D 网格中最多走 200 个 cell，每格根据局部坐标测试圆柱侧面二次方程和顶盖平面，找到最近有效命中后立即停止。`castShadowRay` 复用同样的遍历逻辑做阴影，只是步数更少。这个结构非常适合规则城市、柱阵、体素柱、高度离散地貌等场景。

材质阶段用命中类型区分顶盖与侧面法线，`texcyl` 做圆柱投影，邻近四个 cell 的高度差估算局部 occlusion。相机沿 `cameraPath` 在阵列上方飞行，雾和景深把无限柱阵变成地貌。教学上应强调：这里的“多物体”不是靠 BVH，而是靠规则网格天然索引。

### 质量审计记录

审计结论：这篇应归入 regular grid acceleration / analytic ray intersection，而不是 SDF raymarch。它的教学价值在于用 xz 平面的 DDA 穿格遍历来高效追踪无限圆柱阵列，每个 cell 只测试一个 capped cylinder，首次命中即可停止。

教学手册中建议把它放在“不是所有 shader 都要 sphere tracing”的章节：`map(vec2)` 给当前网格 cell 的柱高；`raycast` 根据射线方向维护 `dis/ris/pos`，每步进入一个 cell 后分别解侧面二次方程和顶盖平面；`castShadowRay` 复用同一结构做阴影。命中类型 `res.y` 直接决定顶盖/侧面法线，邻近 cell 高度差再估算局部 occlusion。

质量边界：源码头部版权声明非常严格，明确限制托管、分发、商用/非商用项目使用、NFT 和 AI 训练；知识库只能做算法结构说明和链接式学习，不应生成可复制源码或工程派生实现。前端应保留 restricted/educational-only 标记。
