# Dynamism

```yaml
id: MtKSWW
name: Dynamism
author: nimitz
source_url: https://www.shadertoy.com/view/MtKSWW
local_folder: assets/love-top-1000/000244-MtKSWW-Dynamism
render_sample: artifacts/render-samples/MtKSWW-Dynamism.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红蓝白电流状网络从中心向外爆发，线条像 DLA/闪电/神经网络，带明显径向模糊和速度感。它不是普通 fbm 云，而是更尖锐的分叉纹理。

## 代码理解

作者说明已经点明核心：先生成高衰减 fbm，再计算噪声梯度，最后对梯度求散度，得到这种 DLA 感图案。Buffer A 和 Buffer B 分别生成四组不同时间/相位的梯度场；`grdf` 用有限差分取 fbm 梯度并归一化。

Buffer C 的 `div` 对梯度纹理做邻域差分，得到正负散度，并按时间相位给不同通道着色。Image pass 对 Buffer C 做径向采样模糊，权重由 `wcurve` 控制，同时用时间导数调整位移强度，形成向中心/外侧拉伸的爆发感。

## 重写简介

一个“噪声梯度的散度”可视化 shader。它把 fbm 先变成梯度场，再对梯度求散度，得到类似 DLA 的尖锐分叉纹理，最后通过多相位着色和径向模糊做成红蓝电流爆发画面。

## 可复用技巧

- 对 fbm 求梯度再求散度，是从普通噪声得到分叉/裂纹图案的强技巧。
- 多个相位的梯度场放在 RGBA 中，可在后续 pass 混合出复杂颜色层。
- 径向 blur 不只是后期，它能把散度图案变成速度/爆发感。
- 作者认为方法可扩展到 3D，适合后续做体积裂纹或能量云实验。

## 局限

- 源码标注 CC BY-NC-SA 3.0。
- 多 buffer 结构对单 pass 迁移不友好。
- 画面抽象，不能直接给出具体物体语义。
