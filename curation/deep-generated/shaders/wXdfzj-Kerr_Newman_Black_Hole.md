# Kerr Newman Black Hole

```yaml
id: wXdfzj
name: Kerr Newman Black Hole
author: baopinsui
source_url: https://www.shadertoy.com/view/wXdfzj
local_folder: assets/love-top-1000/000240-wXdfzj-Kerr_Newman_Black_Hole
render_sample: artifacts/render-samples/wXdfzj-Kerr_Newman_Black_Hole.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个高质量黑洞吸积盘场景：明亮蓝白吸积盘被引力透镜拉成上下弯曲结构，中心有黑洞阴影，周围有星空、橙色粒子轨迹和右上角的小型控制/状态面板。它比普通“黑洞外观”shader 复杂得多。

## 代码理解

Buffer A 是核心，接近 1800 行。它声明自己是 Kerr-Newman 时空实时广义相对论渲染器，参数包含自旋、电荷、吸积盘内外半径、厚度、吸积率、红化、饱和度、喷流和相机速度等。几何部分实现 Kerr-Schild 半径、ZAMO 角速度、指标升降、初始动量和解析导数。

光线不是欧式直线 raymarch，而是在 `TraceRay` 中用 `StepGeodesicRK4_Optimized` 对测地线做 RK4 积分，并在接近事件视界/内视界、径向转折、远边界时处理终止和宇宙符号切换。沿途如果穿过吸积盘区域，`DiskColor` 会按盘厚度、Kepler 角速度、噪声扰动、黑体温度、Doppler/引力红移和光子环 boost 累积颜色与透明度；还可加入喷流、网格和背景采样。

Buffer B 一方面保存相机/键盘状态，另一方面沿用 Sonic Ether 的 bloom/mipmap 逻辑；Buffer C/D 做水平和垂直高斯模糊；Image pass 把 Buffer A 的 HDR 结果和多层 bloom 重建到最终画面。

## 重写简介

一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、Doppler/引力红移、光子环增强、星空背景和 HDR bloom，生成接近物理解释的旋转带电黑洞画面。

## 可复用技巧

- 高复杂物理 shader 应把“核心渲染、相机状态、blur/bloom、最终合成”分成多个 pass。
- 对测地线积分这类过程，必须记录状态、终止条件和异常保护，否则很难调试。
- 吸积盘不是一张贴图，而是沿光线路径体积采样噪声、温度和红移。
- 右上角状态面板说明它也承担教学/调参工具功能，不只是静态作品。

## 局限

- 这是超复杂物理/数值 shader，后续值得单独写一篇“黑洞渲染管线”长文，不适合只抽成简单技巧。
- Buffer B/C/D 和 Image 注释说明改编自 Sonic Ether 的 `Gargantua With HDR Bloom`，复用需要追溯其授权。
- 本地截图能验证视觉输出，但没有验证所有键盘控制、白洞/裸奇点/网格等模式。

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 complex-technique、interaction-audit、multi-pass feedback 和 preview-capability-gap；需要把 GR 核心、交互状态和 bloom 后处理链路分开归档。
- Pass / 状态结构：Buffer A 是核心 Kerr-Newman 测地线渲染，读取 keyboard/相机状态/历史 buffer；Buffer B 读取 keyboard 与 Buffer A/B，保存相机向量、位置、时间等状态，同时执行 Sonic Ether 风格 mip/bloom 预处理；Buffer C/D 做水平/垂直高斯模糊；Image 重建 HDR bloom 并合成最终画面。
- 核心算法：Buffer A 实现 Kerr-Schild 半径、Kerr geometry scalar/gradient、指标升降、`StepGeodesicRK4_Optimized()` 测地线 RK4 积分和 `TraceRay()` 终止/宇宙符号切换。`DiskColor()` 沿光线路径采样吸积盘，结合 Kepler 角速度、黑体温度、Doppler/引力红移、光子环 boost、喷流和噪声扰动累积颜色。
- 资源判断：没有模型、贴图、视频、musicstream、sound 或 volume；复杂度来自纯 GLSL 数值物理和多 buffer 状态。后处理代码有 Sonic Ether 来源，需要追溯授权。
- 当前预览问题：默认截图只覆盖一个参数状态；键盘参数调整、白洞/裸奇点/网格/喷流等模式未被自动验证。它需要单独长文和多状态截图。
- 知识库用途：适合作为“Kerr-Newman spacetime renderer”“geodesic RK4 in GLSL”“relativistic accretion disk shading”“HDR bloom pipeline with state buffer”的高阶物理渲染案例。

## 质量审计记录

审计结论：这篇应作为独立高阶物理渲染长文，而不是普通 black-hole shader。它的核心是 Kerr-Newman 时空中的光线测地线积分、吸积盘体积采样、相机状态缓存和 HDR bloom 后处理链路，复杂度已经超过一般 Shadertoy 技法条目。

教学手册中建议拆成四章：Buffer A 讲 Kerr-Schild 半径、指标升降、`StepGeodesicRK4_Optimized` 与 `TraceRay` 的终止条件；`DiskColor` 讲吸积盘厚度、Kepler 运动、黑体温度、Doppler/引力红移和光子环增强；Buffer B 讲键盘/鼠标相机状态如何写入纹理底行；Buffer C/D/Image 讲高斯模糊、mip/bloom 和最终合成。右上角拓扑/状态面板也应作为教学调参 UI 记录。

质量边界：本地截图只验证了默认状态，没有覆盖键盘移动、白洞/裸奇点、喷流、网格和不同参数组合；后处理代码还带 Sonic Ether bloom 来源，复用前要追溯授权。学习书中应把它标为 capstone/reference，不要把它压缩成“一页黑洞效果教程”。
