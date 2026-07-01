# Hex Glitch

```yaml
id: lfscD7
name: Hex Glitch
author: igneus
source_url: https://www.shadertoy.com/view/lfscD7
local_folder: assets/love-top-1000/000573-lfscD7-Hex_Glitch
render_sample: artifacts/render-samples/lfscD7-Hex_Glitch.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是灰色背景中的半透明六边形/球状扰动，边缘有 RGB 分离和彩色偏移，像视频信号损坏或折射故障效果。它不是简单贴图偏移，而是较复杂的六边形坐标变换和 bloom 管线。

## 代码理解

结构是 Common + Buffer A + Buffer B + Image。Common 很大，包含坐标变换、六边形 tiling、反立体投影、随机/PCG、颜色空间、blend mode、光谱采样和 separable blur。

Buffer A 的 `Render` 是主效果：把屏幕坐标转到 view 空间，执行 `Cartesian2DToHexagonalTiling`，再用 `morph`、`phase`、ripple、zoom 和 stereographic-like 变形产生六边形故障体。`Interfere` 叠加静电噪声、水平/垂直位移和色彩 tint，形成信号干扰。Buffer B 对 Buffer A 做 bloom downsample；Image 再把 bloom upsample 回来、加 vignette。

## 重写简介

一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障和 shader 内 bloom 管线。

## 可复用技巧

- 把 hex 坐标转换和干扰后期拆到 Common，后续效果可复用。
- RGB tint、静电、水平/垂直位移组合，比单一位移更像真实 glitch。
- bloom 可以在 shader 多 buffer 中手写 down/up 采样。
- phase/morph 参数让抽象形体有阶段性动画，而非随机噪声跳动。

## 局限

- Common 体量大，复用前最好拆分成坐标、随机、后期三个模块。
- 视觉语义抽象，难以直接指定具体物体。
- 自动截图只记录某个动画瞬间，不代表完整 morph 周期。
