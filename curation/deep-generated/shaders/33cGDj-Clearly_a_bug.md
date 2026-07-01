# Clearly a bug

```yaml
id: 33cGDj
name: Clearly a bug
author: mrange
source_url: https://www.shadertoy.com/view/33cGDj
local_folder: assets/love-top-1000/000235-33cGDj-Clearly_a_bug
render_sample: artifacts/render-samples/33cGDj-Clearly_a_bug.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一个暗色抽象隧道或机械眼。中心是橙红色发光漩涡，周围有紫、蓝、深黑的弯曲片状结构，光线沿着折叠表面滑动，整体有强烈的“意外生成的科幻核心”质感。

## 代码理解

源码本身把它称为 “Happy Accident”。主循环把屏幕像素转换成 3D 射线，用 `z += .6*d` 按距离推进。每一步里，`p.xy` 先用一个依赖时间和深度的 `mat2(cos(...))` 旋转，接着又使用一个作者承认来自错误矩阵计算的变换。这一处“错误”让空间折叠出更复杂的卷曲图案。

之后 `p = abs(fract(p)-.5)` 做无限重复，距离场把一个圆柱距离 `length(p.xy)-.125` 和两片近似平面/盒面组合起来。颜色来自位置、相位和空间扭曲的正弦调色，再按 `1/d` 累积近表面亮度。最后 `tanh(o/2e4)` 做 HDR 压缩，所以中心很亮但不会直接炸白。

## 重写简介

一个由 raymarch 中的矩阵错误演化出来的抽象发光隧道。它把重复空间、圆柱/平面距离场、两层旋转折叠和正弦调色叠加起来，再用亮度累积与 tanh 压缩形成暗色外壳包围橙红核心的画面。

## 可复用技巧

- 有意保留“错误”的空间变换，可能得到比规则构型更有生命力的抽象形态。
- `fract` 重复加 `abs` 折叠是短代码生成无限结构的高效组合。
- 亮度按距离倒数累积，再用 `tanh` 压缩，适合做发光体和体积感隧道。
- 在射线初值加入小随机量可以减轻 banding。

## 局限

- 源码标注 CC0。
- 作者注释是教学式说明，但效果本身缺少明确具象语义。
- 适合归入 accidental abstract raymarch / glowing tunnel，而不是具体物体建模。
