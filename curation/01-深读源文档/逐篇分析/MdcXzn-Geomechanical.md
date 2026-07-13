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

## 简介

一个工程化的距离场六边形柱阵。它以圆角 hex prism 为基础 primitive，组合 raymarch、DFAO/DFSS、塑料 PBR 和雾化后期，生成密集的 geomechanical 地表。

## 视觉理解

本地截图是一大片白灰色六边形柱阵，近处柱体高低错落，远处逐渐被雾和景深吞没。画面不像原报告自动归类的火焰/云，更准确地说是平滑倒角六棱柱构成的程序机械地貌。

材质是干净的塑料/陶瓷质感：漫反射占主导，边缘有柔和高光，阴影和雾化把密集柱阵压进空间深度。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，但工程化程度很高，713 行。`DF_RoundedHex` 定义圆角六棱柱距离场，`TRACE_zprime`/`TRACE_main` 组织场景，`RAYMARCH_isosurface` 负责等值面求交，`RAYMARCH_DFAO` 和 `RAYMARCH_DFSS` 分别做距离场 AO 与软阴影。

着色使用完整的 PBR 风格函数：`PBR_Fresnel_Schlick_Dielectric`、`PBR_ABL_Equation`、`MAT_Plastic` 组合出塑料材质，`MAT_addFog` 添加大气深度，`POST_ProcessFX` 做后期。`ANIM_main` 负责把时间驱动的参数写入全局动画状态。

### 教学拆解建议

- 标签建议：复杂 SDF 工程、六边形重复、圆角棱柱、DFAO、距离场软阴影、PBR 近似、Catmull-Rom 相机。
- 手册中应把它作为“单 pass 工程化组织”示例，重点讲模块边界和调试枚举。
- 可补一个结构图，把 `DF_composition -> TRACE_geometry -> MAT_apply -> POST_ProcessFX` 串起来。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 4，定位：参考样本。

学习说明：

一个工程化的距离场六边形柱阵。它以圆角 hex prism 为基础 primitive，组合 raymarch、DFAO/DFSS、塑料 PBR 和雾化后期，生成密集的 geomechanical 地表。

学习要点：
- 把 camera、trace、material、postprocess 分层，是复杂单 pass shader 可维护的关键。
- 圆角六边形柱体适合构造蜂窝、机械地貌和 sci-fi 地板。
- DFAO/DFSS 可以在没有 shadow map 的 SDF 场景中提供扎实接触阴影。
- PBR 函数即使用简化灯光，也能让程序几何避免“纯 demo 灰模”。

练习方向：
- 第一阶段实现六边形 primitive。写 `DF_repeatHex()` 和 `DF_RoundedHex()`，用单个圆角六棱柱显示局部坐标、anchor、边缘圆角、顶面/侧面距离。
- 第二阶段组合机械地表。在 `DF_composition()` 中叠两组错位六边形重复层，用高度动画、层级 id 和间隙控制生成 geomechanical 起伏，并输出对象 id 调试图。
- 第三阶段优化追踪入口。用 `TRACE_zprime()` 先与几何上界平面求交，再进入 `RAYMARCH_isosurface()`；对比无裁剪、有裁剪、过冲补偿三版的步数和漏命中。
- 第四阶段拆阴影与 AO。分别打开 `RAYMARCH_DFAO()`、`RAYMARCH_DFSS()`、jitter 和软阴影半径，观察接触阴影、缝隙暗部和机械厚重感的来源。
- 第五阶段恢复材质与镜头。加入 `MAT_Plastic()`、高光粗糙度、雾、vignette/gamma 和 Catmull-Rom 相机路径，把灰模推进到塑料/陶瓷机械地貌。
- 第六阶段写架构边界。按 camera、trace、distance field、material、postprocess 分层记录单 pass 大型 SDF 工程结构；源码含 NC 授权，复用或商业化需避开限制。
- 做模块调用图：从 `ANIM_main/CAM_*` 到 `TRACE_zprime/TRACE_main`，再到 `DF_composition`、`MAT_Plastic` 和 `POST_ProcessFX`。这篇的学习重点之一是单文件如何维持工程边界。
- 建立六边形重复调试页：显示世界坐标、hex cell anchor、局部坐标、两组错位重复层和最终高度。重复空间中保留对象身份，是它区别于普通 `mod` 平铺的关键。
- 做 raymarch 成本表：无上界裁剪、`TRACE_zprime` 裁剪、过冲补偿、开启 AO、开启软阴影五种模式分别记录步数和画面差异。机械地貌的厚重感和成本绑定很紧。
- 输出材质贡献图：基础 diffuse、Fresnel、高光、DFAO、DFSS、fog 和 postprocess 分开显示。PBR 近似要说明每一层如何把灰色柱阵变成陶瓷/塑料质感。
- 前端学习视图建议提供“几何重复、trace 诊断、AO/阴影、材质、最终镜头”五个 tab，避免只把它当作一张六边形图案看。

### 学习拆解与前端展示补充

- 这篇应作为复杂单 pass SDF 工程架构案例。前端要按 camera/animation、trace、distance field、material、postprocess 五个 tab 组织，而不是只显示六边形柱阵截图。
- 几何调试应覆盖 `DF_repeatHex`、hex cell anchor、局部坐标、两组错位重复层、`DF_RoundedHex` 边缘圆角和最终 height/id。重复空间中保留对象身份是它区别普通 `mod` 平铺的关键。
- trace 诊断要有成本表：无上界裁剪、`TRACE_zprime` 裁剪、过冲补偿、开启 DFAO、开启 DFSS 五种模式的步数和画面差异。复杂机械地貌的画质与成本绑定紧密。
- 材质贡献要分层显示：基础 diffuse、Fresnel、高光、DFAO、DFSS、fog、vignette/gamma。这样用户能看到 PBR 近似如何把灰色柱阵变成陶瓷/塑料机械感。
- 前端展示建议：做成“Geomechanical SDF 工程拆解台”，包含模块调用图、六边形重复调试、trace 成本诊断、AO/软阴影、PBR 材质分层、相机路径和 NC 授权提示。

## 其他信息

### 可复用技巧

- 把 camera、trace、material、postprocess 分层，是复杂单 pass shader 可维护的关键。
- 圆角六边形柱体适合构造蜂窝、机械地貌和 sci-fi 地板。
- DFAO/DFSS 可以在没有 shadow map 的 SDF 场景中提供扎实接触阴影。
- PBR 函数即使用简化灯光，也能让程序几何避免“纯 demo 灰模”。

### 局限

- 单文件全局状态较多，抽出到引擎项目时需要重新梳理数据流。
- 70 步级别 raymarch 加 AO/阴影采样，成本明显高于普通几何 demo。
- 权利标记含 creative commons/commercial restriction，训练或再分发要单独过滤。

### 二次复查记录

这条应作为“复杂 SDF 单文件工程架构”的重点样例。它不是单个漂亮 primitive，而是把距离场、raymarch、材质、动画、相机和后期拆成了清晰模块：`DF_*` 负责几何，`RAYMARCH_*` 负责求交、AO 和软阴影，`MAT_*` 负责塑料材质与雾化，`ANIM_main` 和 `CAM_*` 负责时间驱动的镜头路径。

几何核心是重复六边形柱阵。`DF_repeatHex` 把世界坐标折回周期单元，同时记录 anchor 位置；`DF_RoundedHex` 在普通六棱柱基础上加入竖边圆滑，解决蜂窝柱体在 60 度边缘处过硬的问题；`DF_composition` 再用两组错位六边形重复层填补图案。这套结构比单纯 `mod` 重复更适合讲“重复空间中如何保留对象身份和局部动画”。

着色层也有教学价值。它使用两路距离场软阴影、两次带 jitter 的 DFAO，以及简化 Cook-Torrance 风格高光来塑造陶瓷/塑料感。`TRACE_zprime` 先与几何上界平面求交，减少从远处天空一路 march 的浪费；`RAYMARCH_isosurface` 还做了过冲补偿，应结合周期距离场容易 overstep 的问题讲解。源码标注为 Creative Commons Non-commercial，手册中保留学习分析即可。

### 质量审计记录

审计结论：这篇应归入 engineered SDF scene architecture / rounded-hex prism repetition / NC PBR material reference。它不是单个 primitive 展示，而是适合讲复杂单 pass 如何模块化组织的工程样本。

教学手册中建议按模块边界讲：`DF_repeatHex` 把世界坐标折回六角周期单元并记录 anchor，高度变化来自动画通道；`DF_RoundedHex` 在普通六棱柱边界上加入 smooth radius，解决机械蜂窝柱体竖边过硬的问题；`DF_composition` 用两组错位重复层填满地表。追踪阶段 `TRACE_zprime` 先与几何上界平面求交，减少空域 march；`RAYMARCH_isosurface` 做过冲补偿；命中后再取 material/objectPos/normal。材质阶段用两路 `RAYMARCH_DFSS`、两次带 jitter 的 `RAYMARCH_DFAO` 和 `MAT_Plastic` 的简化 Cook-Torrance/PBR 高光塑造陶瓷塑料质感，最后雾和 vignette/gamma 统一画面。

质量边界：源码标注 Creative Commons Non-commercial license，并引用 IQ 距离函数、sphere tracing 和 Catmull-Rom 资料。学习书中可重点讲“复杂 SDF 单文件工程架构”，但复用或商业化要避开 NC 授权。
