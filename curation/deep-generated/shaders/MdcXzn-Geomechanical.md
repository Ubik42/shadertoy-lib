# Geomechanical

```yaml
id: MdcXzn
name: Geomechanical
author: Bers
source_url: https://www.shadertoy.com/view/MdcXzn
local_folder: assets/love-top-1000/000192-MdcXzn-Geomechanical
render_sample: artifacts/render-samples/MdcXzn-Geomechanical.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图是一大片白灰色六边形柱阵，近处柱体高低错落，远处逐渐被雾和景深吞没。画面不像原报告自动归类的火焰/云，更准确地说是平滑倒角六棱柱构成的程序机械地貌。

材质是干净的塑料/陶瓷质感：漫反射占主导，边缘有柔和高光，阴影和雾化把密集柱阵压进空间深度。

## 代码理解

单 Image pass，但工程化程度很高，713 行。`DF_RoundedHex` 定义圆角六棱柱距离场，`TRACE_zprime`/`TRACE_main` 组织场景，`RAYMARCH_isosurface` 负责等值面求交，`RAYMARCH_DFAO` 和 `RAYMARCH_DFSS` 分别做距离场 AO 与软阴影。

着色使用完整的 PBR 风格函数：`PBR_Fresnel_Schlick_Dielectric`、`PBR_ABL_Equation`、`MAT_Plastic` 组合出塑料材质，`MAT_addFog` 添加大气深度，`POST_ProcessFX` 做后期。`ANIM_main` 负责把时间驱动的参数写入全局动画状态。

## 重写简介

一个工程化的距离场六边形柱阵。它以圆角 hex prism 为基础 primitive，组合 raymarch、DFAO/DFSS、塑料 PBR 和雾化后期，生成密集的 geomechanical 地表。

## 可复用技巧

- 把 camera、trace、material、postprocess 分层，是复杂单 pass shader 可维护的关键。
- 圆角六边形柱体适合构造蜂窝、机械地貌和 sci-fi 地板。
- DFAO/DFSS 可以在没有 shadow map 的 SDF 场景中提供扎实接触阴影。
- PBR 函数即使用简化灯光，也能让程序几何避免“纯 demo 灰模”。

## 局限

- 单文件全局状态较多，抽出到引擎项目时需要重新梳理数据流。
- 70 步级别 raymarch 加 AO/阴影采样，成本明显高于普通几何 demo。
- 权利标记含 creative commons/commercial restriction，训练或再分发要单独过滤。
