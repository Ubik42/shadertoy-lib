# Dying Universe

```yaml
id: MllSDX
name: Dying Universe
author: BigWIngs
source_url: https://www.shadertoy.com/view/MllSDX
local_folder: assets/love-top-1000/000157-MllSDX-Dying_Universe
render_sample: artifacts/render-samples/MllSDX-Dying_Universe.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 简介

一个解析星点和反射地面的宇宙粒子 shader。它用 bounce 曲线让 100 个星点反复升降，沿相机 ray 计算到每颗星的最近距离生成亮度，并在地面上叠加漫反射和高光反射。

## 视觉理解

截图是黑暗宇宙中的星点和反射地面。白色小星从地平线附近弹起/坠落，地面有微弱镜面反光，画面很暗，像恒星燃尽后的稀疏粒子舞台。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，主体不是 SDF 场景，而是 ray 与程序化星点的解析距离。代码定义 100 个 star，每个 star 由 seed 决定位置、颜色、大小和 bounce 时间。`BounceNorm` 根据衰减参数构造多次弹跳曲线，`CalcStarPos(i)` 把星点放在 `x/z` 随机、`y` 按 bounce 高度变化的位置上，并返回 fade。

`Star(ray, seed)` 对每颗星求 ray 上最近点 `ClosestPoint(r,sparkPos)`，用最近距离平方的倒数得到亮度。`Stars(ray)` 遍历 `NUM_STARS=100` 叠加所有星光。颜色在 `COOLCOLOR`、`HOTCOLOR`、`MIDCOLOR` 之间随时间和 fade 变化，`HOTCOLOR` 还会周期性混向白色。

`Ground(ray)` 处理地面。若 ray 向下，先求与 y=0 平面的交点，然后对每颗星计算到地面点的方向和距离，叠加弱 diffuse light；开启 `FLOOR_REFLECT` 时还用反射方向与星光方向的高次幂做细长 specular，并用 fresnel 加强低角度反光。

相机围绕原点旋转，`camHeight` 用 `PeriodicPulse` 在高处和近地之间变化。最终输出就是 `Ground(cam.ray) + Stars(cam.ray)`，没有后期 tone mapping，所以画面保持暗背景和稀疏高亮点。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：相机射线与解析几何求交、音频、鼠标、键盘与交互控制。难度 3，定位：案例样本。

学习说明：

一个解析星点和反射地面的宇宙粒子 shader。它用 bounce 曲线让 100 个星点反复升降，沿相机 ray 计算到每颗星的最近距离生成亮度，并在地面上叠加漫反射和高光反射。

学习要点：
- 这条是解析粒子/点光舞台，不是 SDF 场景，也没有真实采样 musicstream。
- 100 个星点由 seed 决定位置、颜色、大小和 bounce 时间，主体亮度来自 ray 到点的最近距离。
- `BounceNorm` 控制星点弹起、下落和 fade，适合讲非物理但可控的粒子节奏曲线。
- `Ground` 只对 y=0 平面求交，再对每颗星做 diffuse、specular 和 Fresnel 近似，得到廉价反射地面。
- 暗画面依赖亮点密度、星点大小、相机高度和反射长度共同平衡，缺少曝光控制时截图容易偏黑。

练习方向：
- 第一阶段实现解析点光。写 ray 到点的最近距离亮度函数，用 10 个程序点光画最小星点场，确认它不需要 SDF 球体、真实粒子 mesh 或体积采样。
- 第二阶段加入种子参数。给每个点分配 seed 位置、大小、颜色、相位和 `BounceNorm` 动画，观察弹跳、出生、fade 和全局冷热色 ramp 的时间曲线。
- 第三阶段做反射地面。先用 y=0 平面求交，只计算点光 diffuse；再加入细长 specular、Fresnel、粗糙度衰减和距离衰减，形成廉价舞台反射。
- 第四阶段拆合成调试图。分别输出 star-only、ground diffuse-only、specular-only、Fresnel-only、reflection length 和最终合成，确认暗场景中每层亮度来源。
- 第五阶段调暗画面可读性。调整 `NUM_STARS`、`STARSIZE`、bounce decay、反射长度、相机高度和色调映射，记录缺少真实曝光控制时如何保持亮点密度。
- 第六阶段做视觉变体。保持解析点光逻辑不变，把地面换成湿地、黑镜舞台或星际水平面，观察反射平面如何决定宇宙舞台感。
- 第七阶段写运行与授权边界。标注 musicstream 只是观看语境，源码没有采样音频；复用时按 CC BY-NC-SA 处理，并归入解析点光/反射地面案例。
- 增加单颗星轨迹检查器。选择一个 seed，显示其 x/z 位置、bounce 相位、高度、fade、颜色和大小，说明 100 个星点不是粒子系统状态，而是可重复的解析函数。
- 做 ray-to-point 几何图。显示相机 ray、星点位置、最近点参数、最近距离平方和最终亮度，帮助学习者理解为什么不用 SDF 球也能画出点光。
- 做反射近似拆解。分别显示地面交点到星点方向、diffuse 权重、specular 高次幂、Fresnel 和距离衰减，解释廉价反射地面如何支撑暗场景空间感。
- 做 musicstream 依赖核查表。列出 shader.json 的 musicstream 声明、源码采样情况、实际画面输入和教学结论，避免把它误归为音频响应 shader。
- 前端学习页建议提供时间轴滑块和星点选择器，能看单颗星的 bounce 曲线、地面反射贡献和最终合成，比静态暗截图更容易学到解析粒子做法。

### 学习拆解与前端展示补充

- 这篇应作为解析点光和廉价反射地面案例。前端要标明 shader.json 有 musicstream 语境，但源码没有采样音频。
- 单颗星检查器要可用：seed、x/z 位置、bounce 相位、高度、fade、颜色、大小、ray-to-point 最近距离和亮度贡献。
- 地面反射要拆：y=0 平面交点、到星点方向、diffuse、specular 高次幂、Fresnel、距离衰减和最终反射长度。
- 暗画面调试要提供：star-only、ground diffuse-only、specular-only、Fresnel-only、final，另加相机高度、星点大小、数量和曝光/色调映射对照。
- 前端展示建议：做成“Dying Universe 解析粒子舞台页”，包含 ray-to-point 几何图、星点时间轴、反射地面分解、musicstream 核查表、暗画面可读性调参和 CC BY-NC-SA 提示。

## 其他信息

### 可复用技巧

- 点光/星点可用 ray 到点的最近距离直接渲染，不必建 SDF 球。
- Bounce 曲线函数适合做粒子出生、弹跳和衰减动画。
- 地面反射可以只对点光方向做 specular 估计，成本比反射场景低很多。
- 颜色 ramp 随时间改写全局冷热色，可让简单粒子场有音乐可视化感。

### 局限

- 星点数量固定为 100，密度和亮度主要靠手调。
- 缺少真实曝光控制，静态截图可能显得偏暗。
- 推荐搭配音乐/暗环境观看，本地截图只保留视觉结构。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括缺少音乐流、授权风险复核、暗画面预览、解析粒子/反射地面技术和 CC BY-NC-SA 标注；需要确认音乐是否参与 shader 计算。
- Pass / 状态结构：单 Image pass。`Star` 用 seed 生成 100 个星点的位置、颜色、大小和 bounce fade，`ClosestPoint` 计算 camera ray 到星点的最近点并用距离平方倒数得到亮度；`CalcStarPos` 给 `Ground` 复用同一批星点位置。`Ground` 与 y=0 平面求交后，对每颗星做弱 diffuse 和 `FLOOR_REFLECT` specular/fresnel，最终加上 `Stars(cam.ray)`。
- 资源判断：没有模型资源、外部图片资源或真实音频采样参与画面。shader.json 声明了外部 musicstream ch0，但源码没有采样 `iChannel0`，音乐只是作品说明/观看语境，不是视觉依赖。
- 预览边界：静帧偏暗属于效果风格和缺少曝光校正共同造成；真正需要补的是多时间点粒子弹跳和地面反射变化。
- 调试建议：导出高/低相机高度和星点弹跳峰值三帧；知识库拆“ray-to-point star rendering”“normalized bounce animation”“cheap reflective ground for point lights”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为解析粒子/点光渲染与低成本反射地面案例，而不是音频响应或常规 SDF 场景。缩略图和本地帧都显示黑暗地平面、稀疏亮点和拉长反射，视觉重点是“少量数学点光构成宇宙舞台”。
- 技术定位：`NUM_STARS=100`，`Star()` 用 ray 到点的最近距离生成亮度，`BounceNorm()` 控制星点弹跳和 fade，`CalcStarPos()` 复用同一批星点位置给 `Ground()`；地面通过 y=0 平面求交、点光 diffuse、`FLOOR_REFLECT` specular 与 Fresnel 做廉价反射。
- 运行依赖判断：没有模型资源、外部图片资源或音频采样；musicstream 只是作品配乐语境。源码标注 CC BY-NC-SA，复用和再发布需要按非商业/相同方式共享约束处理。
- 学习拆解建议：分别输出 star-only、ground diffuse-only、specular reflection-only 和最终合成；再调 `NUM_STARS`、`STARSIZE`、`BounceNorm` decay 与相机高度，观察暗画面中亮度密度和反射长度如何变化。
