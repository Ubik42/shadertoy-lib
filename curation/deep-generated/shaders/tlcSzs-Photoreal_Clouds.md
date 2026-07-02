# Photoreal Clouds

```yaml
id: tlcSzs
name: Photoreal Clouds
author: TekF
source_url: https://www.shadertoy.com/view/tlcSzs
local_folder: assets/love-top-1000/000181-tlcSzs-Photoreal_Clouds
render_sample: artifacts/render-samples/tlcSzs-Photoreal_Clouds.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个逐帧累积中的云层光传输场景：蓝天与白云占据主体，前景有棕色实心球/巨型环面遮挡，底部是绿色地面和地平线。画面有明显 Monte Carlo 噪声，但云体的逆光、阴影和地面反照已经能看出多次散射的目标。

## 代码理解

三 pass：Common 放随机哈希、连续 3D noise 和 Catmull-Rom 采样；Buffer A 做随机介质 marcher 并自反馈累积；Image 对累积 HDR buffer 做 tone mapping。

核心抽象是 `ScatterData`，把每个空间点的介质写成 `scatter`、`tint`、`emission`、`scatterTint`、`eccentricity`。`SampleMedia` 用多层 `Noise` 生成云的 SDF，叠加地面和测试物体/环面，把空气、云、地面和物体都看作不同密度的介质。Buffer A 对每个像素跑多个随机 pass，每条 ray 最多 march 150 步；遇到散射事件时，一部分概率直接采样太阳方向并进入 shadow loop，另一部分用 `SphereMap` 生成随机散射方向并按 eccentricity 偏置。最后把 emission 写回 buffer，并在鼠标未按下时和上一帧累积。

Image pass 把 `fragColour.rgb / fragColour.a` 的平均辐射做自定义 HDR-to-LDR 曲线，支持低样本 mosaic preview 和降分辨率时的 Catmull-Rom 重建。

## 重写简介

一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 buffer 逐帧收敛。

## 可复用技巧

- 把体积、地面和固体统一成 `ScatterData`，能让材质切换只发生在采样函数里。
- 多次散射可以写成随机方向改变，而不是显式 bounce 树。
- Shadertoy 中昂贵的随机积分适合用 self-feedback buffer 保存样本均值。
- 低样本预览可以单独做 mosaic/重建，最终色调映射保持在 Image pass。

## 局限

- 收敛高度依赖帧数；单张截图天然有噪声。
- 作者注释也提到 `directLightProportion` 改变亮度的能量守恒问题。
- 100 pass 上限和 150 步 marching 对离线批量渲染很重，预览需要降低分辨率或等待更多帧。
