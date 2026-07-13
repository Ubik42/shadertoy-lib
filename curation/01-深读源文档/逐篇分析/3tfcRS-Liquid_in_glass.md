# Liquid in glass

```yaml
id: 3tfcRS
name: Liquid in glass
author: tmst
source_url: https://www.shadertoy.com/view/3tfcRS
local_folder: assets/love-top-1000/000179-3tfcRS-Liquid_in_glass
render_sample: artifacts/render-samples/3tfcRS-Liquid_in_glass.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、透明度和调试视图。

## 视觉理解

截图是一个透明玻璃容器和内部液体，背景被折射和模糊成暖色块。玻璃边缘、液体界面和内部反射都比较明显，像一个可拖动晃动的 potion/glass SDF demo。

## 代码理解与教学拆解

### 当前代码阅读

两 pass：Image 直接复制 Buffer A；Buffer A 同时负责物理状态、raymarch 和最终颜色。它在 buffer 前几个 texel 存 `state`：容器位置 `p`、鼠标目标 `q`、液体法线/pendulum bob `v`、角动量 `L` 和容器旋转四元数 `pr`。`updateState` 用鼠标在地面上的投影驱动目标点，用简化 pendulum torque 更新液面方向，并用 slerp 让容器周期旋转。

几何由三个 SDF 组成：`sdfContainer` 是 superellipse 外形减去内部圆柱，`sdfWater` 是容器内被液面平面切出的水体，`sdfGlass` 是容器 SDF 的壳层 interval。`march` 维护当前 ray 所处介质：air、glass、water。进入/离开界面时计算法线、specular、Schlick 反射和 `refractFix` 折射，介质内部按厚度叠加 glass/water opacity，最后用 cubemap skybox 作为背景和反射源。键盘 ASDF 分别控制 opacity、refraction、steps、normal debug。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、流体、粒子、反应扩散与元胞自动机。难度 5，定位：参考样本。

学习说明：

一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、透明度和调试视图。

学习要点：
- 交互物理状态可以和渲染结果共用一个 buffer，只要固定保留前几个 texel。
- 折射 marcher 要显式维护当前介质，不能只看最近 SDF。
- refractFix 用全反射替代 GLSL refract 的零向量，能避免黑斑。
- 容器 SDF 和液体平面分离后，替换瓶子形状很容易。

练习方向：
- 用前几个 texel 保存 `p/q/v/L/pr` 交互状态，并做调试视图显示容器位置、目标、液面法线、角动量和四元数。这个 shader 的特殊点是交互物理状态和渲染结果共用一个 feedback buffer；固定 texel 的语义必须先画清楚，否则透明渲染错误很难定位。
- 用鼠标投影更新目标点 `q`，再通过简化 torque 更新 `L` 和液面方向 `v`，明确液体是摆锤式平面晃动。它不是自由表面流体，也没有粒子或压力投影；液面近似为会随容器运动倾斜的平面，适合展示杯中液体晃动的视觉。
- 把容器 SDF、玻璃壳 interval 和液面平面裁切分成三个函数，方便替换杯子/瓶子外形。容器形状决定玻璃外壳，interval 决定厚度，液面平面决定水体截断。三者拆开后，可以把杯子换成瓶子、球罐或异形容器。
- 在 marcher 中显式维护 air/glass/water 介质状态，界面处处理 Schlick、`refractFix`、全反射和厚度 opacity。透明介质不能只找最近 SDF；射线进入玻璃、进入水、离开水、离开玻璃时，每一步的折射率和反射权重都不同。`refractFix` 用全反射替代零向量，能避免黑斑。
- 用 A/S/D/F 或 UI 开关显示 opacity、refraction、step debug、normal debug，排查透明介质状态机的错误。透明 shader 的 bug 往往表现为黑块、错误穿透或边界闪烁；调试视图要长期保留，方便区分是几何 interval、介质状态还是折射方向出了问题。
- 增加状态 texel viewer。把前 5 个 texel 解码成 `p/q/v/L/pr`，显示数值、向量箭头和上一帧/当前帧差值，方便定位 feedback buffer 初始化或采样错误。
- 做介质路径追踪。沿选定 ray 列出 air -> glass -> water -> glass -> air 的界面事件、法线、折射率、Schlick 权重、厚度 opacity 和全反射状态。
- 建几何层剥离。container outer SDF、inner cavity、glass interval、水体平面裁切、最终最近界面五栏显示，帮助替换瓶子形状。
- 做调试键前端化。A/S/D/F 对应 opacity、refraction、step、normal 的状态直接显示在 UI 上，并提供鼠标拖动/固定姿态两种重放。
- 前端展示建议：提供 state texel inspector、medium event log、geometry layer toggles、slosh replay、keyboard debug badges 和 cubemap dependency 提示。

## 其他信息

### 可复用技巧

- 交互物理状态可以和渲染结果共用一个 buffer，只要固定保留前几个 texel。
- 折射 marcher 要显式维护当前介质，不能只看最近 SDF。
- `refractFix` 用全反射替代 GLSL `refract` 的零向量，能避免黑斑。
- 容器 SDF 和液体平面分离后，替换瓶子形状很容易。

### 局限

- 液体只是 pendulum-like 平面晃动，不是真正流体模拟。
- 透明折射依赖 cubemap 背景，缺少真实场景物体的多次折射。
- 所有状态写在同一个 buffer，改分辨率、清空或采样器设置错误都会影响交互连续性。

### 二次复查记录

复查日期：2026-07-03

复查结论保持：这是“交互状态 + SDF 玻璃/液体折射”的工程型 shader，而不是真实流体。Buffer A 同时承担状态持久化、物理更新、raymarch 和最终颜色，Image pass 只是复制 Buffer A。

补充源码依据：

- `state` 结构把 `p/q/v/L/pr` 写在前 5 个 texel，分别表示容器位置、鼠标目标、液体法线/摆锤、角动量和容器四元数。
- `updateState()` 用鼠标投影驱动 `q`，再用简化 torque 更新 `L` 和液面方向 `v`。
- `sdfContainer()` 用 superellipse 外形减去内部圆柱，`sdfWater()` 用液面平面裁切容器内部，`sdfGlass()` 用 interval 生成玻璃厚度。
- `march()` 显式维护 air/glass/water 三种介质，界面处计算 Schlick 反射、`refractFix()` 折射和厚度 opacity。
- A/S/D/F 键分别控制 opacity、refraction、step debug、normal debug。

学习价值：

- 适合放进“透明介质 raymarch 状态机”主题。
- 这种少量 texel 存交互状态的写法，适合作为固定视角/可拖拽容器类 shader 的模板。
- 本地预览若键盘 sampler 或 self-buffer 失效，会直接破坏调试和晃动状态。

### 质量审计记录

审计结论：这篇应归入 interactive transparent-medium state machine / SDF glass-liquid refraction / feedback-buffer slosh state。它是工程型透明介质 demo，不是真实流体模拟。

教学手册中建议按状态和介质两条线讲：前 5 个 texel 保存 `p/q/v/L/pr`，用于容器位置、鼠标目标、液面法线/摆锤、角动量和四元数旋转；`updateState` 用鼠标投影和简化 torque 更新液面方向。几何上 `sdfContainer` 定义容器，`sdfGlass` 由 interval 生成厚玻璃壳，`sdfWater` 用液面平面裁切容器内部。`march` 显式维护 air/glass/water 三种介质，界面处用 Schlick、`reflect`、`refractFix`、厚度 opacity 和 cubemap skybox 合成透明结果。

质量边界：源码未见明确许可证，并依赖 self-buffer、cubemap 和 keyboard。液面只是 pendulum-like 平面晃动，没有 Navier-Stokes、自由表面破碎或真实多次折射；但它非常适合教学“透明 raymarch 不能只找最近 SDF，必须维护当前介质状态”。
