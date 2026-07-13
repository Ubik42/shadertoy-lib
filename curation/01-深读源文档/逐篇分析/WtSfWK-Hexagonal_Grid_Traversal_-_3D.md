# Hexagonal Grid Traversal - 3D

```yaml
id: WtSfWK
name: Hexagonal Grid Traversal - 3D
author: iq
source_url: https://www.shadertoy.com/view/WtSfWK
local_folder: assets/love-top-1000/000271-WtSfWK-Hexagonal_Grid_Traversal_-_3D
render_sample: artifacts/render-samples/WtSfWK-Hexagonal_Grid_Traversal_-_3D.png
deep_status: reviewed_visual_and_code
```

## 简介

一个展示 3D 六边形网格 ray traversal 的 shader。它把场景看成高度不同的六棱柱阵列，射线按出口面逐格穿过 hex cell，并用解析环境遮蔽给柱体接缝和高度差增加立体感。

## 视觉理解

截图是一片六边形柱体地形，像木质蜂窝棋盘。每个六边形格子有不同高度和材质明暗，局部有红色、黑色和木纹色块；镜头贴近地面，远处有景深模糊，强调六边形柱阵的空间层次。

## 代码理解与教学拆解

### 当前代码阅读

这个 shader 的核心不是“画六边形”，而是 3D 六边形网格的高效遍历。`hexagonID` 和 `hexagonCenFromID` 在整数坐标里定位当前 hex cell，`map` 给每个 cell 一个随时间变化的高度。`castRay` 从射线起点所在 hex cell 开始，预先计算三组侧面法线和顶部方向的交点参数，然后每次只检查当前六棱柱；如果没命中，就根据最近的出口面把 cell ID 移到下一个六边形。

这样每个格子只访问一次，而且顺序正确，比在整个空间做普通 raymarch 稳定。着色阶段还有 `calcOcclusion`：它用周围面片对当前点的 solid angle 贡献近似解析 AO，`castShadowRay` 用同样思路做简化阴影。最终材质只是在这个遍历算法上附加木纹、随机色块、镜面和雾化。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：相机射线与解析几何求交、2D 形状函数、mask 与抗锯齿、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。

学习说明：

一个展示 3D 六边形网格 ray traversal 的 shader。它把场景看成高度不同的六棱柱阵列，射线按出口面逐格穿过 hex cell，并用解析环境遮蔽给柱体接缝和高度差增加立体感。

学习要点：
- 这篇核心是规则六棱柱阵列的解析 traversal，不是 SDF 画 hex 图案。
- `hexagonID` 把当前位置映射到整数 hex cell，`hexagonCenFromID` 再反查 cell 中心，形成可遍历的离散坐标系统。
- `castRay` 预计算顶部、底部和三组侧面交点；未命中当前柱体时，选择最近出口面并跳到相邻 cell。
- 每个六棱柱只访问一次且顺序正确，比固定步长 raymarch 更稳定，也更适合规则战棋/蜂窝地形。
- `map(center,time)` 只负责给当前 cell 高度，遍历逻辑和地形函数是分开的。
- `calcOcclusion` 用周围面片 solid angle 做解析 AO，说明规则网格可以不用随机采样也得到稳定遮蔽。
- 源码许可 restricted，知识库只保留概念说明；工程复用需自行实现 traversal 思路。

练习方向：
- 第一阶段实现 2D hex 坐标。写 hex cell ID、cell 中心反查和相邻 cell 步进，用颜色显示 traversal 顺序。
- 第二阶段测试邻接正确性。从不同起点/方向穿过蜂窝格，输出访问 cell 序列和出口边，确认能进入正确邻居。
- 第三阶段扩展成六棱柱。给每个 cell 一个高度，只测试当前 cell 顶面、底面和三组侧面交点，输出 face id、primitive id 和法线。
- 第四阶段实现最近出口面跳转。未命中当前柱体时跳到最近出口对应的相邻 cell，用访问数量和命中顺序调试图说明解析 traversal 的稳定性。
- 第五阶段和固定步长对比。对比普通 raymarch 是否漏掉细柱边界、访问过多空区域或产生高度边缘闪烁。
- 第六阶段解耦材质和遍历。加入 cell hash 材质色块、高度动画和木纹/随机色块，确认遍历只负责找到正确 cell，视觉由 `map(center,time)` 与 shading 处理。
- 第七阶段实现解析 AO。用周围柱面/顶面对当前点的 solid angle 近似，比较解析 AO、无 AO 和随机采样 AO 的接缝读感。
- 第八阶段写 restricted 边界。教学只讲 hex traversal、柱体交点和解析 AO 思路；工程复用需自写，不能抽取受限源码。
- 做 cell 访问序列表：每条测试 ray 列出起始 cell、出口面、下一个 cell、当前柱高和是否命中。解析 traversal 的优势是顺序确定，表格最能说明问题。
- 建立 face id 调试图：顶面、底面、三组侧面分别着色，记录法线和相邻 cell 方向。六棱柱 traversal 难点在面和邻居的对应关系。
- 做高度函数替换实验：常量高度、随机高度、波动高度、外部高度图四种输入下保持 traversal 不变。这样能说明算法和内容数据解耦。
- 对比 voxel DDA 与 hex traversal：同样相机下列出 square voxel、hex prism 的邻接数量、出口面计算和适用场景。它属于离散空间遍历，但不是普通方格 DDA。
- 前端学习页建议只展示概念重写和调试图，不提供源码复用入口；restricted 条目仍可教思路，但要避免误导成可拿来用的模板。

## 其他信息

### 可复用技巧

- 六边形网格可在整数 ID 空间中遍历，避免固定步长 raymarch。
- 对规则棱柱，直接求入口/出口面比 SDF marching 更快。
- 相邻格子的顶面和侧面可用于解析 AO，移动端也能保持稳定。
- 材质随机色块可以由 cell ID hash 派生，不需要额外纹理表。

### 局限

- 源码头部明确禁止托管、再分发、商业/非商业项目使用和 AI 训练；这里只能作为本地理解资料，后续训练或发布必须排除。
- 算法服务规则六边形柱网，不适用于任意网格。
- 高度函数是示范用程序波形，不是外部地形数据。

### 二次复查记录

这篇适合放在“解析网格遍历/ray traversal”的章节。它不是用 SDF 步进画六边形，而是把世界划分成规则六棱柱 cell，射线按出口面逐格穿越。这个思路比 raymarch 更像 voxel traversal：每个 cell 只访问一次，顺序正确，且不会因为固定步长漏掉细柱边界。

`hexagonID(p.xz)` 把当前位置映射到整数 hex cell，`hexagonCenFromID(id)` 反查 cell 中心，`map(center,time)` 给当前柱子高度。`castRay()` 从射线起点所在 cell 开始，预先计算与顶部、底部和三组侧面方向的交点参数；如果当前六棱柱未命中，就选择最近的出口面，把 cell ID 移动到相邻六边形继续检查。命中时同时返回法线、primitive ID 和 face ID。

阴影和 AO 也复用规则结构。`castShadowRay()` 是简化版逐格遍历，只判断阴影方向是否被柱体挡住。`calcOcclusion()` 根据当前面片和周围柱体的顶面/侧面顶点计算 solid angle 贡献，给接缝和高度差稳定的解析遮蔽。这比屏幕空间 AO 或随机采样更适合规则柱阵。

手册中应把它和 `Neon Lit Hexagons` 对照：后者用 SDF/raymarch 生成发光 hex 地面，本篇演示规则 hex cell 的解析遍历。复用到棋盘、蜂窝地形、战棋地图或体素柱阵时，这种遍历比普通 SDF 更可控；但它只适用于规则网格，不适合自由曲面。

### 质量审计记录

审计结论：这篇是规则六边形柱阵的解析 traversal 案例，应放在 voxel/grid traversal 高级章节。截图像木质蜂窝地形，但真正核心不是材质，而是 `castRay` 按出口面逐格访问 hex cell，保证每个六棱柱只检查一次且顺序正确。

教学手册里应突出它和普通 raymarch 的区别：`hexagonID` 把当前位置落到整数 hex 坐标，`hexagonCenFromID` 还原中心，`map` 给当前柱高；`castRay` 预计算三组侧面和上下方向的交点参数，没命中就移动到最近出口对应的相邻 cell。阴影和 AO 也复用同一规则结构，`calcOcclusion` 通过周围面片 solid angle 做解析遮蔽。

许可边界必须标 restricted：源码明确禁止托管、分发、改作、商业/非商业项目和 AI 训练。教学库只能做概念说明与链接引用；若要工程复用，应自行实现 hex ID、邻接步进、柱体交点和解析 AO 思路。
