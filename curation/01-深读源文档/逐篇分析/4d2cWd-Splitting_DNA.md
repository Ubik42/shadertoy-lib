# Splitting DNA

```yaml
id: 4d2cWd
name: Splitting DNA
author: BigWIngs
source_url: https://www.shadertoy.com/view/4d2cWd
local_folder: assets/love-top-1000/000158-4d2cWd-Splitting_DNA
render_sample: artifacts/render-samples/4d2cWd-Splitting_DNA.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 简介

一个原子级 DNA 双螺旋 SDF shader。它用球体集合建模 A/T/C/G 碱基和糖磷酸骨架，通过重复 cell、hash 选择碱基对、螺旋旋转和链间 spread 形成正在分裂的 DNA 场景。

## 视觉理解

截图是蓝色背景中的 DNA 双螺旋断裂/分离场景。前景由大量彩色原子球组成，双链沿画面对角方向延伸，后方还有模糊的同类结构，像在分子尺度穿过正在拆开的 DNA。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，但规模接近小型分子 SDF renderer。源码为每类原子定义半径和颜色：氢白、氮蓝、碳黑、氧红、磷黄。`Adenine`、`Thymine`、`Cytosine`、`Guanine` 和 `Backbone` 都由大量 `sdSphere` 原子位置构成，并用 `smin`/`smin2` 平滑合并，`getColor` 开关控制是只取距离还是同时混材质颜色。

每个碱基函数外层都有 bounding sphere。若点在 bounding sphere 外，直接返回背景色和球距离；进入范围后才计算完整原子集合。作者注释里也提到尝试过 raytracing、bounding volumes、一次性计算颜色、跳到下一 strand 等优化，这份代码最终结合了 bounding sphere 和网格重复跳步。

`map(p,id,spread,getColor)` 组合 backbone 与碱基对。它先镜像/翻转左右 backbone，再用 cell hash 决定当前 base pair 是 C-G 还是 A-T，以及是否翻转方向。`spread` 让两条链在某些区域分离。`castRay` 在 `STRANDS` 模式下把空间按 `grid=vec3(180,180,11.331)` 重复，沿 raymarch 的同时计算当前重复 cell，并在离 strand 远且射线背离时跳到下一个 cell boundary。随后对 cell 内坐标施加螺旋旋转，调用 `map` 追踪原子 SDF。

命中后 `GetSurfaceProps` 重新调用 `map(..., getColor=1)` 取材质色并用差分计算法线。`AtomMat` 用背景反射、fresnel、垂直方向衰减和远雾混合输出最终分子材质。相机在 `STRANDS` 模式下围绕大量重复 DNA 链飞行，鼠标可轻微调整视角。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制。难度 5，定位：参考样本。

学习说明：

一个原子级 DNA 双螺旋 SDF shader。它用球体集合建模 A/T/C/G 碱基和糖磷酸骨架，通过重复 cell、hash 选择碱基对、螺旋旋转和链间 spread 形成正在分裂的 DNA 场景。

学习要点：
- 复杂分子可先拆成原子球集合，再用平滑并集得到连续球棍风格。
- 对重复结构，cell id 既可做空间加速，也可驱动随机碱基组合。
- raymarch 中检测射线远离当前 strand 后跳到 cell boundary，能明显减少空场步进。
- 距离查询和颜色查询可分开，先快速求距离，命中后再算材质。

练习方向：
- 第一阶段搭原子球模块。用少量球体构造简化 A/T/C/G 碱基，把氢、氮、碳、氧、磷分别赋予半径和颜色 ID；先只渲一个碱基，确认球体集合和平滑并集可读。
- 第二阶段加入糖磷酸骨架。把碱基、连接杆和 backbone 分成独立函数，先做一对 base pair，再做两三对连续结构，检查原子尺度、杆宽和颜色是否能让分子形态读出来。
- 第三阶段加 bounding sphere 粗排除。每个碱基模块先返回粗包围球距离，只有进入范围后才展开完整原子集合，记录展开前后的 raymarch 步数和函数调用压力。
- 第四阶段拆距离与颜色查询。marching 时只算距离，命中后再调用带颜色开关的 `map` 取材质色；对比“每步都算颜色”和“命中后算颜色”的成本差异。
- 第五阶段构建重复螺旋 cell。用 cell id hash 选择 C-G 或 A-T、翻转方向和链间 spread；先固定一条链，再打开双链螺旋和分裂动画，输出 cell id 与 base-pair id 调试色。
- 第六阶段实现空场跳跃。远离 strand 时跳到下一个 cell boundary，显示 skip 触发区域和实际步长，理解重复结构中空间加速比单纯提高最大步数更重要。
- 第七阶段写科学可视化边界。注明原子位置和化学精度不能保证，它是球棍风格视觉化分子 renderer，适合学习复杂重复 SDF 组织，不适合当作科学分子工具。
- 增加分子部件解剖面板。A/T/C/G、Backbone、左右链、base pair、spread 区域分别输出距离和材质色，帮助读者先理解 DNA 结构层级再看完整场景。
- 做 bounding sphere 成本对照。显示每个碱基粗包围球、是否展开完整原子集合、展开次数和 raymarch 步数，量化复杂分子 SDF 的加速收益。
- 建 cell skip inspector。记录当前 grid cell、strand 距离、射线方向、跳到 cell boundary 的 t 值和跳过数量，解释重复螺旋场景如何减少空场开销。
- 做距离/颜色查询分离图。march 期间只算距离、命中后再算颜色的调用路径，与每步算颜色的成本和材质一致性对照。
- 前端展示建议：提供 base-pair toggles、atom color map、bounding-volume heatmap、cell-skip trace、distance/color query split 和 science-accuracy/CC 授权提示。

## 其他信息

### 可复用技巧

- 复杂分子可先拆成原子球集合，再用平滑并集得到连续球棍风格。
- 对重复结构，cell id 既可做空间加速，也可驱动随机碱基组合。
- raymarch 中检测射线远离当前 strand 后跳到 cell boundary，能明显减少空场步进。
- 距离查询和颜色查询可分开，先快速求距离，命中后再算材质。

### 局限

- 原子坐标来自作者手工整理，源码也提示化学结构可能存在误差。
- SDF 原子数量多，仍然偏慢；画面规模依赖多重优化。
- 材质是视觉化分子球，不是化学键半径和真实光学模型。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括缺少音乐流、授权风险复核、Top 技术复杂度、原子级 SDF 分子建模和路径/体积类主题；需要确认外部音频是否参与画面，以及复用边界。
- Pass / 状态结构：单 Image pass。A/T/C/G 和 Backbone 都由大量原子 `sdSphere` 组合，bounding sphere 先做粗排除，命中附近才展开原子集合；`map(p,id,spread,getColor)` 用 cell hash 决定碱基对、翻转方向和两条链的 spread，`STRANDS` 模式把空间按 grid 重复并在远离 strand 时跳到 cell boundary；命中后 `GetSurfaceProps` 再走一次带颜色查询，`AtomMat` 用材质色、Fresnel、背景反射和远雾做分子球材质。
- 资源判断：`shader.json` 声明外部 musicstream ch0，但源码没有采样 `iChannel0`；音乐是观看语境，不是视觉依赖。没有模型或贴图资源。
- 预览边界：截图可信，但外部音频缺口和 CC BY-NC-SA 权限需要在知识库中标为 restricted-learning，不进入可直接复用代码库。
- 调试建议：导出 spread 强弱、不同 cell/base-pair 的截图；知识库拆“atom sphere molecule SDF”“repeated strand cell skip acceleration”“material query separated from distance query”三个条目。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的原子级 DNA SDF 案例，musicstream 未被源码采样，视觉主体完全由原子球集合和重复螺旋结构生成。它适合做 restricted-learning 的分子建模案例。

教学拆解应分三层：A/T/C/G 与 Backbone 的原子球集合和 bounding sphere 粗排除；`map` 用 cell hash 选择碱基对、翻转方向和链间 spread；`castRay` 在重复 grid 中远离 strand 时跳到 cell boundary，减少空场步进。命中后再调用带颜色查询的 `map`，体现距离查询与材质查询分离。

质量边界：原子位置和化学精确度不能保证，SDF 原子集合仍然很重；授权和分子/音乐语境需要保留。手册中应强调这是视觉化分子 renderer，而不是科学分子可视化工具。
