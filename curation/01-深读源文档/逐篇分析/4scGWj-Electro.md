# Electro

```yaml
id: 4scGWj
name: Electro
author: sqrt_1
source_url: https://www.shadertoy.com/view/4scGWj
local_folder: assets/love-top-1000/000150-4scGWj-Electro
thumbnail: assets/love-top-1000/000150-4scGWj-Electro/thumbnail.jpg
render_sample: artifacts/render-samples/4scGWj-Electro.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3
```

## 简介

Electro 是一个横向电弧 glow shader。它用 3D simplex fBM 生成随时间变化的线条扰动，把像素到噪声中心线的距离转成 glow falloff，再用高次颜色压缩得到紫色电流高光。适合学习闪电、电流、能量束和 UI 能量线的低成本做法。

## 视觉理解

本地截图显示黑色背景中一条横向紫色电弧。电弧中心是高亮粉紫白线，周围有模糊的紫色辉光和烟雾状扰动，整体像横穿画面的电流束。它不是建筑/城市效果，应归入 space-energy、procedural-noise、postprocessing 和 visual-composition。

这个 shader 是 Humus Electro demo 的 Shadertoy 移植版，适合作为“用噪声扰动一条中心线，再用幂函数制造 glow falloff”的能量效果参考。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。源码包含 3D simplex noise 实现和一个四层加权 `noise(vec3)`，第三维使用 `iTime*0.4` 让电弧沿时间变化。

`mainImage` 先把屏幕坐标归一化到 `uv` 和 `p`。`p3 = vec3(p, iTime*0.4)` 进入噪声，`intensity = noise(p3*12.0+12.0)` 作为电弧位移。`t = clamp((uv.x * -uv.x * 0.16) + 0.15, 0., 1.)` 给画面中心附近一个横向 envelope，`y = abs(intensity * -t + uv.y)` 计算当前像素到被噪声扰动后的电弧中心线距离。

`g = pow(y, 0.2)` 把距离压成很宽的 falloff，随后用紫白色 `col` 做 `col = col * -g + col`，再连续平方两次。这会让中心线变得非常亮，远处快速变暗，同时保留柔和辉光。

### 教学拆解建议

- 做一张“基准线 -> 噪声偏移 -> 距离 -> glow”的流程示意。
- 和 `GLOW TUTORIAL` 对比点光源 glow，与 `Buffer pass bloom` 对比后处理 bloom。
- 后续可记录如何添加分叉和端点交互，让它从单线电弧扩展为闪电系统。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。

学习说明：

Electro 是一个横向电弧 glow shader。它用 3D simplex fBM 生成随时间变化的线条扰动，把像素到噪声中心线的距离转成 glow falloff，再用高次颜色压缩得到紫色电流高光。适合学习闪电、电流、能量束和 UI 能量线的低成本做法。

学习要点：
- 这条是单线电弧的解析 glow 案例，适合做闪电/能量束章节的基础样本。
- 先定义横向基准线，再用 3D simplex fBM 随时间扰动线的位置，比整屏噪声更可控。
- `abs(noiseOffset + uv.y)` 把像素到扰动中心线的距离转成一维距离场。
- 横向 envelope 让电弧中段更活跃、两端更平稳，是能量线形态控制的关键。
- 低次幂 falloff 和连续平方调色制造紫色中心高光与外侧辉光，但这不是后处理 bloom。

练习方向：
- 第一阶段画一条水平基准线，再用随时间变化的 3D 噪声扰动 y 坐标形成单线电弧。确认扰动只移动中心线，而不是让整屏随机发光。
- 第二阶段单独输出横向 envelope、噪声偏移、像素到中心线的距离场和最终 glow 四张调试图。重点理解中段活跃、两端稳定的形态控制。
- 第三阶段调整 falloff 指数、中心线宽度、颜色平方次数和紫白色配比，记录中心亮度、外圈辉光、过曝边界和暗部噪声。这些参数决定电弧是细亮线还是宽霓虹带。
- 第四阶段加入时间相位扫描：低速像稳定能量线，高速像电流抖动，过快会变成噪声闪烁。电弧速度需要与线宽和曝光一起调。
- 第五阶段添加 2 到 3 条弱分叉线、端点闪烁或沿线小火花，把单线电弧扩展成简单闪电系统，同时保持主线仍然可读。
- 第六阶段做 UI 能量条改写：把中心线约束到按钮边缘、进度条或卡牌边框上，观察同样的距离 glow 如何迁移到产品界面效果。
- 第七阶段与点光解析 glow、SDF 线段 glow 和 buffer bloom 对照，写清三种辉光来源的不同：解析距离、电弧中心线、亮部扩散。这样能避免把所有发光效果都混成“bloom”。
- 第八阶段保留 CC BY-NC-SA 约束说明，并标注它没有真实分叉传播、物体交互、后处理 bloom 或电磁物理；它是低成本能量线基础样本。
- 做电弧控制面板：基准线位置、噪声频率、扰动幅度、envelope 宽度、falloff 指数、核心颜色和外圈颜色分别调节。这个条目适合成为能量线参数化练习。
- 增加端点约束实验：让电弧连接两个可移动点，并用 envelope 在端点处收窄。闪电/电流在实际项目中通常要连接目标点，不能只横穿屏幕。
- 做过曝与色带检查：在线性空间和 gamma 空间下分别平方颜色，记录中心高光是否断层、暗部是否发灰。经验化 glow 也要关注色彩空间。
- 增加 electric-line inspector。显示基准线、3D simplex fBM 偏移、横向 envelope、扰动中心线、像素到中心线距离和最终 glow falloff。
- 做能量线参数面板。开放噪声频率、扰动幅度、时间速度、envelope 宽度、线芯宽度、falloff 指数、核心色和外圈色。
- 建 glow 来源对照。并排比较解析距离 glow、SDF 线段 glow、点光 glow、buffer bloom、颜色平方和 tone mapping 差异。
- 做端点/分叉扩展实验。让电弧连接两个可移动点，加入弱分叉、端点闪烁、沿线火花和 UI 边框约束，展示从单线 demo 到项目特效的路线。
- 前端展示建议：提供 electric-centerline viewer、noise/envelope controls、glow-source comparison、endpoint/branch editor、overexposure/color-space check、CC BY-NC-SA badge 和“单线能量 glow 非完整闪电/物理电弧系统”提示。

## 其他信息

### 可复用技巧

- 先定义一条基准线，再用噪声扰动线的位置，比直接画整屏噪声更可控。
- `abs(noiseOffset + uv.y)` 可以快速得到到曲线的距离。
- 横向 envelope 控制扰动强度，能让电弧中心更活跃、两端更平稳。
- 对颜色连续平方能制造强中心高光和柔和 glow，但要注意过曝。
- 旧 fixed-function/ARB fragment demo 可以翻译成现代 GLSL，保留“turbulence + glow falloff”的结构。

### 局限

- 电弧只有一条主线，没有分叉、打击点或场景交互。
- 使用的 simplex noise 片段带 CC BY-NC-SA 3.0 限制，后续复用要保留 attribution 并注意非商业/同协议要求。
- 亮度控制偏经验化，不是物理发光或 bloom pipeline。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/4scGWj-Electro.png`
- 本地源码：`assets/love-top-1000/000150-4scGWj-Electro/image.glsl`
- Pass：single image pass，无外部输入。

### 二次复查记录

这篇适合放在“能量线/电弧 glow”的基础案例。它不是完整闪电系统，而是从一条横向基准线开始，用 3D simplex fBM 给线的位置加时间扰动，再把像素到这条扰动中心线的距离变成辉光强度。结构非常清楚：中心线、噪声偏移、横向 envelope、距离场、颜色幂次。

`t = clamp((uv.x * -uv.x * 0.16) + 0.15, 0., 1.)` 是一个简单但重要的 envelope，让电弧中段更活跃、两端更稳定；`y = abs(intensity * -t + uv.y)` 得到到噪声线的距离；`pow(y, 0.2)` 把距离展开成很宽的 glow falloff。随后颜色连续平方强化中心高光。这是 UI 能量束、法术线、科幻电流非常实用的低成本结构。

教学时应把它和 bloom 区分开：这里的 glow 是解析距离衰减，不是从亮图做模糊扩散。它可以作为后续分叉闪电、打击点、粒子火花和屏幕后处理 bloom 的前置小案例。

### 质量审计记录

审计结论：这是单线电弧的解析距离 glow 案例，源码标注 CC BY-NC-SA 3.0。它适合作为闪电/能量束章节的基础样本，先讲可控中心线再讲分叉系统。

教学拆解应按流程展开：定义横向基准线，用 3D simplex fBM 随时间扰动线的位置，横向 envelope 控制中段活跃度，`abs(noiseOffset + uv.y)` 得到到曲线的距离，再用低次幂 falloff 和连续平方调色形成紫色中心高光与外侧辉光。

质量边界：没有分叉、端点、物体交互和真实 bloom；亮度完全经验化。手册中应把它和点 glow、后处理 bloom 做对比，说明三者的 glow 来源不同。
