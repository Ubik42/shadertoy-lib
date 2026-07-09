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

## 二次复查记录

这条应作为“复杂 SDF 单文件工程架构”的重点样例。它不是单个漂亮 primitive，而是把距离场、raymarch、材质、动画、相机和后期拆成了清晰模块：`DF_*` 负责几何，`RAYMARCH_*` 负责求交、AO 和软阴影，`MAT_*` 负责塑料材质与雾化，`ANIM_main` 和 `CAM_*` 负责时间驱动的镜头路径。

几何核心是重复六边形柱阵。`DF_repeatHex` 把世界坐标折回周期单元，同时记录 anchor 位置；`DF_RoundedHex` 在普通六棱柱基础上加入竖边圆滑，解决蜂窝柱体在 60 度边缘处过硬的问题；`DF_composition` 再用两组错位六边形重复层填补图案。这套结构比单纯 `mod` 重复更适合讲“重复空间中如何保留对象身份和局部动画”。

着色层也有教学价值。它使用两路距离场软阴影、两次带 jitter 的 DFAO，以及简化 Cook-Torrance 风格高光来塑造陶瓷/塑料感。`TRACE_zprime` 先与几何上界平面求交，减少从远处天空一路 march 的浪费；`RAYMARCH_isosurface` 还做了过冲补偿，应结合周期距离场容易 overstep 的问题讲解。源码标注为 Creative Commons Non-commercial，手册中保留学习分析即可。

## 后续复查重点

- 标签建议：复杂 SDF 工程、六边形重复、圆角棱柱、DFAO、距离场软阴影、PBR 近似、Catmull-Rom 相机。
- 手册中应把它作为“单 pass 工程化组织”示例，重点讲模块边界和调试枚举。
- 可补一个结构图，把 `DF_composition -> TRACE_geometry -> MAT_apply -> POST_ProcessFX` 串起来。

## 质量审计记录

审计结论：这篇应归入 engineered SDF scene architecture / rounded-hex prism repetition / NC PBR material reference。它不是单个 primitive 展示，而是适合讲复杂单 pass 如何模块化组织的工程样本。

教学手册中建议按模块边界讲：`DF_repeatHex` 把世界坐标折回六角周期单元并记录 anchor，高度变化来自动画通道；`DF_RoundedHex` 在普通六棱柱边界上加入 smooth radius，解决机械蜂窝柱体竖边过硬的问题；`DF_composition` 用两组错位重复层填满地表。追踪阶段 `TRACE_zprime` 先与几何上界平面求交，减少空域 march；`RAYMARCH_isosurface` 做过冲补偿；命中后再取 material/objectPos/normal。材质阶段用两路 `RAYMARCH_DFSS`、两次带 jitter 的 `RAYMARCH_DFAO` 和 `MAT_Plastic` 的简化 Cook-Torrance/PBR 高光塑造陶瓷塑料质感，最后雾和 vignette/gamma 统一画面。

质量边界：源码标注 Creative Commons Non-commercial license，并引用 IQ 距离函数、sphere tracing 和 Catmull-Rom 资料。学习书中可重点讲“复杂 SDF 单文件工程架构”，但复用或商业化要避开 NC 授权。
