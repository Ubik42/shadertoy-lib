# VolumetricIntegration

```yaml
id: XlBSRz
name: VolumetricIntegration
author: SebH
source_url: https://www.shadertoy.com/view/XlBSRz
local_folder: assets/love-top-1000/000564-XlBSRz-VolumetricIntegration
render_sample: artifacts/render-samples/XlBSRz-VolumetricIntegration.png
deep_status: reviewed_visual_and_code_volumetric_integration_formula_quality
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

## 二次复查记录

这篇应放在“参与介质积分基础”的核心章节。它不是为了画好看的雾，而是用最小场景解释高 extinction / high scattering 情况下，为什么普通欧拉式体积累加会不稳定。手册里要把它当公式课，而不是自然场景案例。

`getClosestDistance()` 提供球体、地面和墙面的 SDF；`getParticipatingMedia()` 返回 `sigmaS` 和 `sigmaE`，其中 `sigmaS` 是散射系数，`sigmaE=sigmaA+sigmaS` 是消光系数。`volumetricShadow(p, lightPos)` 从采样点向光源短 march，沿途累乘 `exp(-sigmaE*dd)`，得到单次散射下的体积阴影。

关键在 `traceScene(improvedScattering, ...)`。普通路径里先更新或使用 transmittance，然后用 `sigmaS * incomingLight * transmittance * dd` 近似当前步贡献；当介质很厚或步长较大时，这相当于把整段当成一个点，会产生能量误差。改进路径先计算当前步内的入射散射 `S`，再用 `Sint=(S-S*exp(-sigmaE*dd))/sigmaE` 解析积分整个 segment，然后乘以前面所有步累计的 transmittance。

主函数用屏幕左右半边切换 improved scattering，方便比较。教学时可把它和云/雾 shader 连接起来：`Cloud Ten`、`Protean clouds` 更偏视觉体积，而这篇解释体积积分的数值基础。复用时最该记住的是：步内散射积分、transmittance 累积、`sigmaS/sigmaE` 分离和体积阴影是四个独立概念。

## 质量审计记录

本轮复核把它稳定归入“参与介质积分 / 公式教学”。本地样张朴素，画面主体是雾中球体、墙面和光源；源码也明确指向 SIGGRAPH 2015/Frostbite 体积系统里的 improved scattering integration，而不是完整自然云雾美术。

学习价值集中在 `traceScene()` 的数值结构：SDF surface marching 和体积积分共用一个推进循环，`getParticipatingMedia()` 分离 `sigmaS` 与 `sigmaE`，`volumetricShadow()` 从采样点向光源累积 transmittance，改进路径用 `Sint=(S-S*exp(-sigmaE*dd))/sigmaE` 对当前步长内散射做解析积分。它应作为体积渲染章节的基础公式课，先于复杂云海和雾场案例。

本地源码未见明确开源许可文本；知识库中按学习分析归档。可复用的是积分思路和变量组织方式，不把整段源码标为开放素材。
