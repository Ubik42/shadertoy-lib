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

## 视觉判断

截图是蓝色背景中的 DNA 双螺旋断裂/分离场景。前景由大量彩色原子球组成，双链沿画面对角方向延伸，后方还有模糊的同类结构，像在分子尺度穿过正在拆开的 DNA。

## 代码理解

单 Image pass，但规模接近小型分子 SDF renderer。源码为每类原子定义半径和颜色：氢白、氮蓝、碳黑、氧红、磷黄。`Adenine`、`Thymine`、`Cytosine`、`Guanine` 和 `Backbone` 都由大量 `sdSphere` 原子位置构成，并用 `smin`/`smin2` 平滑合并，`getColor` 开关控制是只取距离还是同时混材质颜色。

每个碱基函数外层都有 bounding sphere。若点在 bounding sphere 外，直接返回背景色和球距离；进入范围后才计算完整原子集合。作者注释里也提到尝试过 raytracing、bounding volumes、一次性计算颜色、跳到下一 strand 等优化，这份代码最终结合了 bounding sphere 和网格重复跳步。

`map(p,id,spread,getColor)` 组合 backbone 与碱基对。它先镜像/翻转左右 backbone，再用 cell hash 决定当前 base pair 是 C-G 还是 A-T，以及是否翻转方向。`spread` 让两条链在某些区域分离。`castRay` 在 `STRANDS` 模式下把空间按 `grid=vec3(180,180,11.331)` 重复，沿 raymarch 的同时计算当前重复 cell，并在离 strand 远且射线背离时跳到下一个 cell boundary。随后对 cell 内坐标施加螺旋旋转，调用 `map` 追踪原子 SDF。

命中后 `GetSurfaceProps` 重新调用 `map(..., getColor=1)` 取材质色并用差分计算法线。`AtomMat` 用背景反射、fresnel、垂直方向衰减和远雾混合输出最终分子材质。相机在 `STRANDS` 模式下围绕大量重复 DNA 链飞行，鼠标可轻微调整视角。

## 重写简介

一个原子级 DNA 双螺旋 SDF shader。它用球体集合建模 A/T/C/G 碱基和糖磷酸骨架，通过重复 cell、hash 选择碱基对、螺旋旋转和链间 spread 形成正在分裂的 DNA 场景。

## 可复用技巧

- 复杂分子可先拆成原子球集合，再用平滑并集得到连续球棍风格。
- 对重复结构，cell id 既可做空间加速，也可驱动随机碱基组合。
- raymarch 中检测射线远离当前 strand 后跳到 cell boundary，能明显减少空场步进。
- 距离查询和颜色查询可分开，先快速求距离，命中后再算材质。

## 局限

- 原子坐标来自作者手工整理，源码也提示化学结构可能存在误差。
- SDF 原子数量多，仍然偏慢；画面规模依赖多重优化。
- 材质是视觉化分子球，不是化学键半径和真实光学模型。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 missing musicstream、rights-risk-review、Top 技术复杂度、原子级 SDF 分子建模和路径/体积类主题；需要确认外部音频是否参与画面，以及复用边界。
- Pass / 状态结构：单 Image pass。A/T/C/G 和 Backbone 都由大量原子 `sdSphere` 组合，bounding sphere 先做粗排除，命中附近才展开原子集合；`map(p,id,spread,getColor)` 用 cell hash 决定碱基对、翻转方向和两条链的 spread，`STRANDS` 模式把空间按 grid 重复并在远离 strand 时跳到 cell boundary；命中后 `GetSurfaceProps` 再走一次带颜色查询，`AtomMat` 用材质色、Fresnel、背景反射和远雾做分子球材质。
- 资源判断：`shader.json` 声明外部 musicstream ch0，但源码没有采样 `iChannel0`；音乐是观看语境，不是视觉依赖。没有模型或贴图资源。
- 当前预览问题：截图可信，但外部音频缺口和 CC BY-NC-SA 权限需要在知识库中标为 restricted-learning，不进入可直接复用代码库。
- 后续排查动作：导出 spread 强弱、不同 cell/base-pair 的截图；知识库拆“atom sphere molecule SDF”“repeated strand cell skip acceleration”“material query separated from distance query”三个条目。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的原子级 DNA SDF 案例，musicstream 未被源码采样，视觉主体完全由原子球集合和重复螺旋结构生成。它适合做 restricted-learning 的分子建模案例。

教学拆解应分三层：A/T/C/G 与 Backbone 的原子球集合和 bounding sphere 粗排除；`map` 用 cell hash 选择碱基对、翻转方向和链间 spread；`castRay` 在重复 grid 中远离 strand 时跳到 cell boundary，减少空场步进。命中后再调用带颜色查询的 `map`，体现距离查询与材质查询分离。

质量边界：原子位置和化学精确度不能保证，SDF 原子集合仍然很重；授权和分子/音乐语境需要保留。手册中应强调这是视觉化分子 renderer，而不是科学分子可视化工具。
