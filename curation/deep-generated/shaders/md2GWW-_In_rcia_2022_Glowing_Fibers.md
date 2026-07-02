# [Inércia 2022] Glowing Fibers

```yaml
id: md2GWW
name: "[Inércia 2022] Glowing Fibers"
author: Kamoshika
source_url: https://www.shadertoy.com/view/md2GWW
local_folder: assets/love-top-1000/000184-md2GWW-_In_rcia_2022_Glowing_Fibers
render_sample: artifacts/render-samples/md2GWW-_In_rcia_2022_Glowing_Fibers.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白灰的发光纤维场：大量细管状线条在画面中心交错、伸展和散焦，亮部像霓虹丝线或高速摄影下的光纤束。画面带明显颗粒、运动模糊和景深采样痕迹，符合 live coding / demoparty shader 的审美。

## 代码理解

Image pass 引入 music 输入，但主图像代码主要使用 `iTime`、BPM 修正时间和随机种子驱动，没有直接采样音频频谱。`hash12`、`perlin1d`、`stepNoise` 和 `fiberShape` 负责生成纤维沿长度方向的周期性弯曲轮廓。

核心循环分两层：外层 `nS` 次采样用于 motion blur 和 DOF，内层最多 50 次把空间切成一系列纤维平面并做 raycasting。命中后根据 `fiberShape` 的梯度调整法线，用视线、伪光照、随机 ID 和沿线滚动的亮点叠加强发光。`common.glsl` 中保留了相近的 live coding 版本，`image.glsl` 是整理后的主实现。

## 重写简介

一个 live coding 风格的发光纤维 raycasting shader。它把空间中的许多局部平面当作纤维截面，沿时间函数弯曲纤维曲线，并用多次时间/焦距采样制造运动模糊和景深，最终得到灰阶发光丝束。

## 可复用技巧

- 纤维/管线不一定要建真实圆柱，可以用“平面命中 + 曲线截面”近似。
- 把 motion blur 与 DOF 放在同一个外层采样循环里，适合 demoscene 快速出效果。
- 用曲线函数差分得到局部梯度，可为非 SDF 形状补一个可用法线。
- live coding 作品整理时应区分 common 中的草稿/备份和 image 中的最终主逻辑。

## 局限

- 50 个平面乘多次采样成本较高，画质强依赖采样数。
- 图像 pass 虽有 music 输入元数据，但当前源码没有明确 FFT 驱动，不能当作音频响应 shader 归类。
- 灰阶强噪声是风格的一部分，批量截图的单帧不一定代表动效最佳时刻。
