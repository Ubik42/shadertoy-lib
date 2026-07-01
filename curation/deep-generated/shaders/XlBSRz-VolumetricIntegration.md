# VolumetricIntegration

```yaml
id: XlBSRz
name: VolumetricIntegration
author: SebH
source_url: https://www.shadertoy.com/view/XlBSRz
local_folder: assets/love-top-1000/000564-XlBSRz-VolumetricIntegration
render_sample: artifacts/render-samples/XlBSRz-VolumetricIntegration.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是一个雾中的球体、太阳和远处墙/地面，左右可能隐约分割出不同积分方式。整体刻意朴素，因为它主要是参与介质积分演示，而不是艺术场景。

## 代码理解

单 Image pass，输入噪声纹理。文件顶部说明它展示一种 improved scattering integration，来自作者 SIGGRAPH 2015 分享：在高 scattering 参与介质中，每一步不是简单 `S * transmittance * dd`，而是解析积分当前步长内的散射：

`Sint = (S - S * exp(-sigmaE * dd)) / sigmaE`

并用 transmittance 累积。

`getClosestDistance` 定义场景 SDF：球体、地面/墙面和可选噪声细节；`getParticipatingMedia` 根据高度和噪声给出 `sigmaS`、`sigmaE`；`volumetricShadow` 从采样点到光源做 shadow march；`traceScene` 同时推进表面距离和体积散射。`mainImage` 通过 `fragCoord.x > iResolution.x/2.0` 控制是否展示 improved scattering。

## 重写简介

一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmittance、single scattering、体积阴影和能量更稳定的步内积分。

## 可复用技巧

- 体积积分可以和 SDF sphere tracing 合并在一个 trace 循环里。
- 高散射介质中，用解析步长积分比简单欧拉累加更稳定。
- `sigmaS` 和 `sigmaE` 分开建模，方便控制散射与消光。
- 体积阴影可通过从采样点到光源的短 march 估计。

## 局限

- 场景故意简单，重点是积分公式而非美术效果。
- 只做单次散射近似，没有多重散射。
- 左右对比模式在静态截图里不如源码说明清晰。
