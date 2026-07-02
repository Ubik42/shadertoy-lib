# Segmented spiral whirlpool

```yaml
id: 4ctcRl
name: Segmented spiral whirlpool
author: ChunderFPV
source_url: https://www.shadertoy.com/view/4ctcRl
local_folder: assets/love-top-1000/000189-4ctcRl-Segmented_spiral_whirlpool
render_sample: artifacts/render-samples/4ctcRl-Segmented_spiral_whirlpool.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上由大量发光小方块/点阵构成的漩涡地表。蓝紫色和黄白色点列沿螺旋线排布，近处点块较大，远处密集收束，形成一个向中心旋入的 whirlpool。

它不是粒子系统，而是 raymarch 出来的程序几何阵列：每个发光段都有稳定的空间位置和透视尺度。

## 代码理解

单 Image pass，无外部资源。`map` 先把 `u.xy` 转为极坐标：角度和半径组成新的平面坐标；随后用循环分段 `y` 行、对角度 `x` 做 `2*pi` 重复，并用 `sdRoundBox` 生成每个发光段的圆角盒距离。

`mainImage` 用相机射线做短 raymarch，命中后根据步进距离、法线近似和距离场值调色。核心技巧是“极坐标展开 + 行列分段”：普通网格在极坐标下变成旋涡。

## 重写简介

一个短小的极坐标分段 SDF 漩涡。它把空间坐标映射为角度/半径，再沿角度和半径重复圆角盒，raymarch 后得到发光点阵般的螺旋 whirlpool。

## 可复用技巧

- 极坐标变换适合把线性重复图案弯成漩涡、隧道或旋臂。
- `round` 分段比 `mod` 更容易做居中重复块。
- 小体块用 `sdRoundBox` 能自然形成发光牌/灯珠效果。
- 这类 shader 可以先拆成 `polar transform -> repetition -> primitive` 三步讲解。

## 局限

- 结构主要是规则重复，长时间观看会暴露周期性。
- 几何和调色耦合在短代码里，改色时容易影响明暗层次。
- 无外部资源和交互，视觉变化主要依赖时间驱动。
