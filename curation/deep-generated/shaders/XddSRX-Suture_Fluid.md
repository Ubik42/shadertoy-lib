# Suture Fluid

```yaml
id: XddSRX
name: Suture Fluid
author: cornusammonis
source_url: https://www.shadertoy.com/view/XddSRX
local_folder: assets/love-top-1000/000363-XddSRX-Suture_Fluid
render_sample: artifacts/render-samples/XddSRX-Suture_Fluid.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝、橙、黄交织的假流体纹理，边界像被缝合或拉扯出的褶皱。它不是一池真实液体，而是一个二维状态场在持续旋转、扩散、挤压后形成的 viscous-fingering 风格图案。

## 代码理解

两 pass 反馈系统。Buffer A 保存核心状态，Image pass 只负责把状态可视化。状态向量里 `uv.x` 和 `uv.y` 是二维方向/速度分量，`uv.z` 是 divergence。`advect` 做反向平流，并用 3x3 高斯权重取邻域，避免直接采样造成的粗糙跳变。

Buffer A 的 `mainImage` 对九邻域计算 laplacian、curl 和 divergence。curl 被转换成旋转角 `sc`，laplacian 和 divergence 控制扩散、压力/散度修正与自放大，再把 advected 结果旋转更新。鼠标会向状态场注入局部方向扰动，前 10 帧或按空格时用噪声重置。Image pass 把三维状态归一化后用 cross product 映射成彩色，同时用 `norm.z` 给散度区域加亮。

## 重写简介

一个二维反馈状态场的假流体系统。它在 Buffer A 中保存方向和散度，反向平流历史状态，并用 laplacian、curl、divergence、旋转和自放大规则让边界持续卷曲、分叉和缝合；最终 Image pass 将状态向量映射成蓝橙色的粘性指进图案。

## 可复用技巧

- 自定义状态场可以用 `xy` 表示方向、`z` 表示散度，不必模拟完整速度/压力场。
- 反向平流 + 邻域模糊是稳定反馈纹理的基础结构。
- curl 转角度再旋转状态，是制造缝合边界和卷曲流线的有效技巧。

## 局限

- 作者明确称为 fake fluid，不是严格流体力学求解器。
- 视觉依赖历史演化；短时间预览不一定出现最复杂的缝合纹理。
- Image pass 是状态可视化，真正的效果解释必须看 Buffer A。

