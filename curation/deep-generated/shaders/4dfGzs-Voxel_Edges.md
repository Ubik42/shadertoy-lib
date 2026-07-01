# Voxel Edges

```yaml
id: 4dfGzs
name: Voxel Edges
author: iq
source_url: https://www.shadertoy.com/view/4dfGzs
local_folder: assets/love-top-1000/000772-4dfGzs-Voxel_Edges
render_sample: artifacts/render-samples/4dfGzs-Voxel_Edges.png
deep_status: reviewed_visual_and_code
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

