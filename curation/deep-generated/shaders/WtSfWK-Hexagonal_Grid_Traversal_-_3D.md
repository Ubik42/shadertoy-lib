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

## 视觉判断

截图是一片六边形柱体地形，像木质蜂窝棋盘。每个六边形格子有不同高度和材质明暗，局部有红色、黑色和木纹色块；镜头贴近地面，远处有景深模糊，强调六边形柱阵的空间层次。

## 代码理解

这个 shader 的核心不是“画六边形”，而是 3D 六边形网格的高效遍历。`hexagonID` 和 `hexagonCenFromID` 在整数坐标里定位当前 hex cell，`map` 给每个 cell 一个随时间变化的高度。`castRay` 从射线起点所在 hex cell 开始，预先计算三组侧面法线和顶部方向的交点参数，然后每次只检查当前六棱柱；如果没命中，就根据最近的出口面把 cell ID 移到下一个六边形。

这样每个格子只访问一次，而且顺序正确，比在整个空间做普通 raymarch 稳定。着色阶段还有 `calcOcclusion`：它用周围面片对当前点的 solid angle 贡献近似解析 AO，`castShadowRay` 用同样思路做简化阴影。最终材质只是在这个遍历算法上附加木纹、随机色块、镜面和雾化。

## 重写简介

一个展示 3D 六边形网格 ray traversal 的 shader。它把场景看成高度不同的六棱柱阵列，射线按出口面逐格穿过 hex cell，并用解析环境遮蔽给柱体接缝和高度差增加立体感。

## 可复用技巧

- 六边形网格可在整数 ID 空间中遍历，避免固定步长 raymarch。
- 对规则棱柱，直接求入口/出口面比 SDF marching 更快。
- 相邻格子的顶面和侧面可用于解析 AO，移动端也能保持稳定。
- 材质随机色块可以由 cell ID hash 派生，不需要额外纹理表。

## 局限

- 源码头部明确禁止托管、再分发、商业/非商业项目使用和 AI 训练；这里只能作为本地理解资料，后续训练或发布必须排除。
- 算法服务规则六边形柱网，不适用于任意网格。
- 高度函数是示范用程序波形，不是外部地形数据。

