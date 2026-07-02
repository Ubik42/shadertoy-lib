# Reprojection II

```yaml
id: Msf3z4
name: Reprojection II
author: P_Malin
source_url: https://www.shadertoy.com/view/Msf3z4
local_folder: assets/love-top-1000/000195-Msf3z4-Reprojection_II
render_sample: artifacts/render-samples/Msf3z4-Reprojection_II.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一座灰白色室内庭院或长廊，柱子、拱窗、楼层边框和远处建筑都来自 cubemap 投影，整体带强烈景深/模糊反射感。右侧柱廊局部几何比较硬，说明 shader 是把环境图重新投射到程序几何上，而不是原始照片直接展示。

## 代码理解

核心是把 cubemap 当作场景材质与反射来源。`TraceFloor`、`TraceColumn`、`TracePillar`、`TraceBuildingSide`、`TraceScene` 用解析几何追踪地面、柱体、楼板和建筑面；`Project` 与 `SceneColor` 把 cubemap 图像投射到命中的 3D 表面，再用另一张模糊 cubemap 做反射或近似环境光。

这类作品的重点不是生成新几何，而是“把已有全景图变成可移动相机下的近似 3D 场景”。点击显示网格的功能也说明作者关心投影误差和几何对齐。

## 重写简介

一个 cubemap 重投影实验。它用解析几何搭出室内庭院的柱子、楼层和地面，再把 cubemap 投射回这些表面，并用模糊环境图做反射，让一张环境图获得近似 3D 视差。

## 可复用技巧

- 对照片或 cubemap 做粗几何代理，可以得到比平面贴图更强的空间感。
- 解析 trace 比通用 SDF 更适合柱子、地面、墙面这类规则建筑。
- 一张清晰 cubemap 负责投影材质，另一张模糊 cubemap 负责反射/环境。
- 调试网格对重投影类 shader 很重要，可以暴露投影拉伸和接缝。

## 局限

- 真实几何只是近似代理，视角变化太大时会露出错位。
- 依赖 cubemap 资源，不是完全程序生成。
- 本地截图中部分柱廊较暗，细节仍受输入贴图质量限制。
