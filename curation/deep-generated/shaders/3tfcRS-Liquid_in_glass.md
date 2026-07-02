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

## 视觉判断

截图是一个透明玻璃容器和内部液体，背景被折射和模糊成暖色块。玻璃边缘、液体界面和内部反射都比较明显，像一个可拖动晃动的 potion/glass SDF demo。

## 代码理解

两 pass：Image 直接复制 Buffer A；Buffer A 同时负责物理状态、raymarch 和最终颜色。它在 buffer 前几个 texel 存 `state`：容器位置 `p`、鼠标目标 `q`、液体法线/pendulum bob `v`、角动量 `L` 和容器旋转四元数 `pr`。`updateState` 用鼠标在地面上的投影驱动目标点，用简化 pendulum torque 更新液面方向，并用 slerp 让容器周期旋转。

几何由三个 SDF 组成：`sdfContainer` 是 superellipse 外形减去内部圆柱，`sdfWater` 是容器内被液面平面切出的水体，`sdfGlass` 是容器 SDF 的壳层 interval。`march` 维护当前 ray 所处介质：air、glass、water。进入/离开界面时计算法线、specular、Schlick 反射和 `refractFix` 折射，介质内部按厚度叠加 glass/water opacity，最后用 cubemap skybox 作为背景和反射源。键盘 ASDF 分别控制 opacity、refraction、steps、normal debug。

## 重写简介

一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、透明度和调试视图。

## 可复用技巧

- 交互物理状态可以和渲染结果共用一个 buffer，只要固定保留前几个 texel。
- 折射 marcher 要显式维护当前介质，不能只看最近 SDF。
- `refractFix` 用全反射替代 GLSL `refract` 的零向量，能避免黑斑。
- 容器 SDF 和液体平面分离后，替换瓶子形状很容易。

## 局限

- 液体只是 pendulum-like 平面晃动，不是真正流体模拟。
- 透明折射依赖 cubemap 背景，缺少真实场景物体的多次折射。
- 所有状态写在同一个 buffer，改分辨率、清空或采样器设置错误都会影响交互连续性。
