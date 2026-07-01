# Tileable Water Caustic

```yaml
id: MdlXz8
name: Tileable Water Caustic
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/MdlXz8
local_folder: assets/love-top-1000/000505-MdlXz8-Tileable_Water_Caustic
render_sample: artifacts/render-samples/MdlXz8-Tileable_Water_Caustic.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是蓝色水底焦散纹理：明亮线条在水面般的扭曲区域交汇，整体可作为循环纹理。

## 代码理解

单 Image pass，无输入。代码来自 GLSL sandbox 水波扰动思路，作者改成 tileable。关键是把 uv 映射到 `mod(uv*TAU, TAU)-250.0`，在周期域内进行 5 次迭代。每次用当前 `i` 的 sin/cos 更新扰动坐标，再把距离倒数累加到 `c`。最后 `1.17 - pow(c,1.4)` 反转并增强对比，`pow(abs(c),8.0)` 产生细亮焦散线。

`SHOW_TILING` 宏可以把 uv 放大到 2x2 并闪烁 tile 边界，用来验证无缝性。

## 重写简介

一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。

## 可复用技巧

- 周期域 `mod(uv*TAU, TAU)` 是做无缝动画纹理的关键。
- 少量 sin/cos 迭代就能产生类似水面折射聚焦的线条。
- 高次幂压暗底色、突出亮线，非常适合焦散。
- 加 tile 边界调试宏可以快速验证是否真正无缝。

## 局限

- 不是物理光线焦散模拟，没有真实水面法线/折射。
- 只有 2D 纹理效果，不包含水体深度。
- 参数少但风格固定，变化范围有限。
