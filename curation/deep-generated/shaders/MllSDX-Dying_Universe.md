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

## 视觉判断

截图是黑暗宇宙中的星点和反射地面。白色小星从地平线附近弹起/坠落，地面有微弱镜面反光，画面很暗，像恒星燃尽后的稀疏粒子舞台。

## 代码理解

单 Image pass，主体不是 SDF 场景，而是 ray 与程序化星点的解析距离。代码定义 100 个 star，每个 star 由 seed 决定位置、颜色、大小和 bounce 时间。`BounceNorm` 根据衰减参数构造多次弹跳曲线，`CalcStarPos(i)` 把星点放在 `x/z` 随机、`y` 按 bounce 高度变化的位置上，并返回 fade。

`Star(ray, seed)` 对每颗星求 ray 上最近点 `ClosestPoint(r,sparkPos)`，用最近距离平方的倒数得到亮度。`Stars(ray)` 遍历 `NUM_STARS=100` 叠加所有星光。颜色在 `COOLCOLOR`、`HOTCOLOR`、`MIDCOLOR` 之间随时间和 fade 变化，`HOTCOLOR` 还会周期性混向白色。

`Ground(ray)` 处理地面。若 ray 向下，先求与 y=0 平面的交点，然后对每颗星计算到地面点的方向和距离，叠加弱 diffuse light；开启 `FLOOR_REFLECT` 时还用反射方向与星光方向的高次幂做细长 specular，并用 fresnel 加强低角度反光。

相机围绕原点旋转，`camHeight` 用 `PeriodicPulse` 在高处和近地之间变化。最终输出就是 `Ground(cam.ray) + Stars(cam.ray)`，没有后期 tone mapping，所以画面保持暗背景和稀疏高亮点。

## 重写简介

一个解析星点和反射地面的宇宙粒子 shader。它用 bounce 曲线让 100 个星点反复升降，沿相机 ray 计算到每颗星的最近距离生成亮度，并在地面上叠加漫反射和高光反射。

## 可复用技巧

- 点光/星点可用 ray 到点的最近距离直接渲染，不必建 SDF 球。
- Bounce 曲线函数适合做粒子出生、弹跳和衰减动画。
- 地面反射可以只对点光方向做 specular 估计，成本比反射场景低很多。
- 颜色 ramp 随时间改写全局冷热色，可让简单粒子场有音乐可视化感。

## 局限

- 星点数量固定为 100，密度和亮度主要靠手调。
- 缺少真实曝光控制，静态截图可能显得偏暗。
- 推荐搭配音乐/暗环境观看，本地截图只保留视觉结构。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 missing musicstream、rights-risk-review、暗画面预览、解析粒子/反射地面技术和 CC BY-NC-SA 标注；需要确认音乐是否参与 shader 计算。
- Pass / 状态结构：单 Image pass。`Star` 用 seed 生成 100 个星点的位置、颜色、大小和 bounce fade，`ClosestPoint` 计算 camera ray 到星点的最近点并用距离平方倒数得到亮度；`CalcStarPos` 给 `Ground` 复用同一批星点位置。`Ground` 与 y=0 平面求交后，对每颗星做弱 diffuse 和 `FLOOR_REFLECT` specular/fresnel，最终加上 `Stars(cam.ray)`。
- 资源判断：没有模型资源、外部图片资源或真实音频采样参与画面。shader.json 声明了外部 musicstream ch0，但源码没有采样 `iChannel0`，音乐只是作品说明/观看语境，不是视觉依赖。
- 当前预览问题：静帧偏暗属于效果风格和缺少曝光校正共同造成；真正需要补的是多时间点粒子弹跳和地面反射变化。
- 后续排查动作：导出高/低相机高度和星点弹跳峰值三帧；知识库拆“ray-to-point star rendering”“normalized bounce animation”“cheap reflective ground for point lights”三个条目。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为解析粒子/点光渲染与低成本反射地面案例，而不是音频响应或常规 SDF 场景。缩略图和本地帧都显示黑暗地平面、稀疏亮点和拉长反射，视觉重点是“少量数学点光构成宇宙舞台”。
- 技术定位：`NUM_STARS=100`，`Star()` 用 ray 到点的最近距离生成亮度，`BounceNorm()` 控制星点弹跳和 fade，`CalcStarPos()` 复用同一批星点位置给 `Ground()`；地面通过 y=0 平面求交、点光 diffuse、`FLOOR_REFLECT` specular 与 Fresnel 做廉价反射。
- 运行依赖判断：没有模型资源、外部图片资源或音频采样；musicstream 只是作品配乐语境。源码标注 CC BY-NC-SA，复用和再发布需要按非商业/相同方式共享约束处理。
- 学习拆解建议：分别输出 star-only、ground diffuse-only、specular reflection-only 和最终合成；再调 `NUM_STARS`、`STARSIZE`、`BounceNorm` decay 与相机高度，观察暗画面中亮度密度和反射长度如何变化。
